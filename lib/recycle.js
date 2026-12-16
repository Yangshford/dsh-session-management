import { randomUUID } from 'node:crypto'
import { lstat, mkdir, readdir, readFile, realpath, rename, writeFile } from 'node:fs/promises'
import { basename, dirname, join, isAbsolute } from 'node:path'

const validId = /^(?!\.{1,2}$)[\w.-]{1,256}$/
const bucket = /^(--[^/\\]+--|_no-cwd)$/
const receiptId = /^project-[0-9a-f-]{36}$/
const stale = '会话已变化，请重新打开菜单'

async function directory(path) {
  if (!(await lstat(path)).isDirectory() || await realpath(path) !== path) throw Error('存储目录含有链接')
}

async function absent(path) {
  try { await lstat(path) } catch (e) { if (e.code === 'ENOENT') return; throw e }
  throw Error('目标位置已有同名记录，已停止恢复')
}


// Keep the project-workspace 0.2 receipt format, including the original session ID.
export function recycleBin(ctx, root) {
  const { workspaceRegistry: registry, sessions, sessionPersistence: db } = ctx
  const trash = join(dirname(root), 'trash')

  async function put(snapshot, owner, title, dest, verify) {
    const { header: { id }, location } = snapshot
    if (location?.kind !== 'jsonl' || !validId.test(id)) throw Error('仅支持本机 DSH JSONL 存储')
    const dir = dirname(location.path)
    const group = basename(dirname(dir))
    if (basename(dir) !== id || dirname(dirname(dir)) !== root || !bucket.test(group)) throw Error('存储位置无效')
    for (const path of [root, dirname(dir), dir]) await directory(path)
    await mkdir(trash, { recursive: true, mode: 0o700 })
    await directory(trash)
    const key = 'project-' + randomUUID()
    const folder = join(trash, key)
    await mkdir(folder, { mode: 0o700 })
    const item = { id, title, bucket: group, workspaceId: owner?.id, cwd: owner?.path ?? snapshot.header.cwd,
      pinned: registry.pinnedSessionIds.includes(id), archived: registry.archivedSessionIds.includes(id),
      time: Date.now(), dest }
    await writeFile(join(folder, 'receipt.json'), JSON.stringify(item), { flag: 'wx', mode: 0o600 })
    await verify()
    if (owner && !registry.list().some(w => w.id === owner.id && w.sessionIds.includes(id))) throw Error(stale)
    await rename(dir, join(folder, id))
    return key
  }

  async function receipt(key) {
    if (!receiptId.test(key)) throw Error('回收记录无效')
    const folder = join(trash, key)
    await directory(trash)
    await directory(folder)
    const file = join(folder, 'receipt.json')
    if (!(await lstat(file)).isFile()) throw Error('回收记录无效')
    const item = JSON.parse(await readFile(file, 'utf8'))
    if (typeof item.id !== 'string' || !validId.test(item.id) || typeof item.bucket !== 'string' ||
        !bucket.test(item.bucket)) throw Error('回收记录无效')
    await directory(join(folder, item.id))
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
    const target = registry.list().find(w => w.path === item.cwd)
    if (!target || !isAbsolute(target.path)) throw Error('请先重新连接原工作区')
    await directory(target.path)
    await directory(root)
    const parent = join(root, item.bucket)
    await mkdir(parent, { recursive: true })
    await directory(parent)
    const path = join(parent, item.id)
    if (sessions.get(item.id) || await db.stat(item.id)) throw Error('会话已存在')
    await absent(path)
    const original = join(trash, key, item.id)
    await rename(original, path)
    try {
      await target.attachSession(item.id)
      if (!target.sessionIds.includes(item.id)) throw Error('工作区未接收会话')
      if (item.pinned) await registry.pinSession(item.id)
      if (item.archived) await registry.archiveSession(item.id)
    } catch (error) {
      if (!target.sessionIds.includes(item.id) && !sessions.get(item.id)) await rename(path, original)
      throw error
    }
    return { id: item.id, archived: item.archived }
  }

  return { put, listTrash, restore }
}
