import { randomUUID } from 'node:crypto'
import { lstat, mkdir, readdir, readFile, realpath, unlink, rmdir, writeFile } from 'node:fs/promises'
import { basename, dirname, join, isAbsolute } from 'node:path'

import { mainDirectory, restoreTarget } from './workspace.js'
import { absent, relocate } from './tree.js'

const validId = /^(?!\.{1,2}$)[\w.-]{1,256}$/
const bucket = /^(--[^/\\]+--|_no-cwd)$/
const receiptId = /^(?:project|tree)-[0-9a-f-]{36}$/
const stale = '会话已变化，请重新打开菜单'

async function directory(path) {
  if (!(await lstat(path)).isDirectory() || await realpath(path) !== path) throw Error('存储目录含有链接')
}

// Keep single-session receipts compatible. Older plugins must not consume
// a multi-session receipt and silently restore only its root.
export function recycleBin(ctx, root) {
  const { workspaceRegistry: registry, sessions, sessionPersistence: db } = ctx
  const trash = join(dirname(root), 'trash')

  async function put(items, title, dest, verify) {
    const records = []
    const pairs = []
    const key = (items.length>1?'tree-':'project-') + randomUUID()
    const folder = join(trash,key)
    for (const {header:{id,cwd,parentSession},location} of items) {
      if (location?.kind !== 'jsonl' || !validId.test(id)) throw Error('仅支持本机 DSH JSONL 存储')
      const dir = dirname(location.path)
      const group = basename(dirname(dir))
      if (basename(dir) !== id || dirname(dirname(dir)) !== root || !bucket.test(group)) throw Error('存储位置无效')
      for (const path of [root, dirname(dir), dir]) await directory(path)
      const owner = registry.list().find(w=>w.sessionIds.includes(id))
      records.push({id,parentSession,bucket:group,workspaceId:owner?.id,cwd:owner ? mainDirectory(registry,owner) : cwd,
        pinned:registry.pinnedSessionIds.includes(id),archived:registry.archivedSessionIds.includes(id)})
      pairs.push([dir,join(folder,id)])
    }
    await mkdir(trash, { recursive: true, mode: 0o700 })
    await directory(trash)
    await mkdir(folder, { mode: 0o700 })
    const item = {...records[0],title,time:Date.now(),dest,...(items.length>1 && {children:records.slice(1)})}
    const file = join(folder,'receipt.json')
    await writeFile(file,JSON.stringify(item),{flag:'wx',mode:0o600})
    try {
      await verify()
      for (const r of records) {
        if (registry.list().find(w=>w.sessionIds.includes(r.id))?.id !== r.workspaceId) throw Error(stale)
      }
      await relocate(pairs.reverse())
    } catch (error) {
      // Keep the recovery manifest if any member could not be rolled back.
      if ((await readdir(folder)).length===1) { await unlink(file); await rmdir(folder) }
      throw error
    }
    return key
  }

  async function receipt(key) {
    if (typeof key!=='string' || !receiptId.test(key)) throw Error('回收记录无效')
    const folder = join(trash, key)
    await directory(trash)
    await directory(folder)
    const file = join(folder, 'receipt.json')
    if (!(await lstat(file)).isFile()) throw Error('回收记录无效')
    const item = JSON.parse(await readFile(file, 'utf8'))
    if (key.startsWith('tree-') ? !Array.isArray(item.children) || !item.children.length : item.children!==undefined)
      throw Error('回收记录无效')
    const seen = new Set()
    for (const r of [item,...(item.children || [])]) {
      if (typeof r.id!=='string' || !validId.test(r.id) || seen.has(r.id) ||
          typeof r.bucket!=='string' || !bucket.test(r.bucket) ||
          (seen.size ? !seen.has(r.parentSession) : r.parentSession!==undefined)) throw Error('回收记录无效')
      seen.add(r.id)
      await directory(join(folder,r.id))
    }
    return { ...item, key }
  }

  async function listTrash() {
    const items = []
    let keys
    try { keys = await readdir(trash) } catch (e) { if (e.code === 'ENOENT') return []; throw e }
    for (const key of keys.filter(k => receiptId.test(k))) {
      try { items.push(await receipt(key)) }
      catch (e) { if (e.code !== 'ENOENT') ctx.logger.warn('回收记录不可用', key, e) }
    }
    return items.sort((a, b) => b.time - a.time)
  }

  async function restore(key) {
    const item = await receipt(key)
    const pairs = [], links = []
    await directory(root)
    for (const r of [item,...(item.children || [])]) {
      // Subagents typically have no workspace membership of their own.
      const target = r===item || r.workspaceId ? restoreTarget(registry,r) : undefined
      if (r===item || r.workspaceId) {
        const path = target && mainDirectory(registry,target)
        if (!path || !isAbsolute(path)) throw Error('请先重新连接原工作区')
        await directory(path)
      }
      const parent = join(root,r.bucket)
      await mkdir(parent,{recursive:true})
      await directory(parent)
      const path = join(parent,r.id)
      if (sessions.get(r.id) || await db.stat(r.id)) throw Error('会话已存在')
      await absent(path)
      pairs.push([join(trash,key,r.id),path])
      links.push({target,r})
    }
    await relocate(pairs)
    const undo = []
    try {
      for (const {target,r} of links) {
        if (target) {
          await target.attachSession(r.id)
          undo.push(()=>target.detachSession(r.id))
          if (!target.sessionIds.includes(r.id)) throw Error('工作区未接收会话')
        }
        if (r.pinned) { await registry.pinSession(r.id); undo.push(()=>registry.unpinSession(r.id)) }
        if (r.archived) { await registry.archiveSession(r.id); undo.push(()=>registry.unarchiveSession(r.id)) }
      }
    } catch (error) {
      if (links.some(({r})=>sessions.get(r.id))) throw Error('记录已恢复，工作区索引未完全恢复。'+error.message)
      for (const revert of undo.reverse()) await revert()
      await relocate(pairs.reverse().map(([from,to])=>[to,from]))
      throw error
    }
    return {id:item.id,archived:item.archived}
  }

  return { put, listTrash, restore }
}
