import { randomUUID } from 'node:crypto'
import { lstat, realpath, readdir, rename, unlink, rmdir, stat } from 'node:fs/promises'
import { basename, dirname, join, resolve } from 'node:path'
import { homedir } from 'node:os'
import { isDeepStrictEqual } from 'node:util'
import { recycleBin } from './recycle.js'
import { decode, encode, seedOf, titleOf, transcript } from './formats.js'

const logName = /^session(?:\.v[1-9]\d*)?\.jsonl(?:\.zstd)?$/
const stale = '会话已变化，请刷新后重新确认'
const locked = 'DSH 已打开此会话。可先复制，或重启 DSH 后从其他会话进入管理，再执行迁移或删除。'
const requireTitle = value => {
  const title = titleOf(value)
  if (!title) throw Error('请填写会话名称')
  return title
}

// A path may only come from the JSONL backend, never from the request.
// Refuse unknown artifacts instead of recursively removing an entire tree.
async function deletionPlan(root, snapshot) {
  const {header:{id},location} = snapshot
  if (location?.kind !== 'jsonl' || !logName.test(basename(location.path))) throw Error('仅支持本机 DSH JSONL 存储')
  const dir = dirname(resolve(location.path))
  const project = dirname(dir)
  if (!/^[\w.-]+$/.test(id) || basename(dir) !== id || dirname(project) !== root ||
      !/^(--.+--|_no-cwd)$/.test(basename(project))) throw Error('会话路径与 DSH 存储根目录不匹配')
  for (const p of [root,project,dir]) {
    if (!(await lstat(p)).isDirectory() || await realpath(p) !== p) throw Error('拒绝操作链接目录')
  }
  const entries = await readdir(dir,{withFileTypes:true})
  if (!entries.some(f=>f.name === basename(location.path)) ||
      entries.some(f=>!f.isFile() || (!logName.test(f.name) && f.name !== 'session.lock')))
    throw Error('会话目录中有额外文件，已停止删除')
  return {dir, files:entries.map(f=>f.name)}
}

export function manager(ctx, root = resolve(process.env.DSH_HOME || join(homedir(),'.dsh'),'sessions')) {
  const db = ctx.sessionPersistence
  const registry = ctx.workspaceRegistry
  const sessions = ctx.sessions
  const busy = new Set()
  const bin = recycleBin(ctx,root)
  const workspace = id => {
    const w = registry.list().find(w=>w.id === id)
    if (!w) throw Error('请选择已添加到 DSH 的目标项目')
    return w
  }
  async function list() {
    const groups = ctx.get('projectWorkspace')
    const projects = registry.list().map(({id,title,path})=>{
      const group = groups?.resolve(id)
      return {id,title,path,...(group && {groupId:group.id,group:group.name,primary:group.primary===id})}
    })
    const members = new Map(registry.list().flatMap(w=>w.sessionIds.map(id=>[id,w.id])))
    const archived = new Set(registry.archivedSessionIds)
    const pinned = new Set(registry.pinnedSessionIds)
    const entries = await db.list()
    const parents = new Set(entries.map(r=>r.header.parentSession).filter(Boolean))
    const rows = entries.filter(r=>!r.header.parentSession && r.header.origin !== 'subagent' && r.header.cwd)
      .map(({header:h,revision})=>({id:h.id,project:members.get(h.id),cwd:h.cwd,created:h.createdAt,
        revision,archived:archived.has(h.id),pinned:pinned.has(h.id),live:!!sessions.get(h.id),children:parents.has(h.id)}))
    return {projects,rows}
  }

  async function read(id,access,fn) {
    const h = await db.open(id,access)
    try { return await fn(h,(await h.read()).events) } finally { await h.close() }
  }

  async function create(target,{chat,source,title}) {
    if (!(await stat(target.path)).isDirectory() || await realpath(target.path) !== target.path) throw Error('目标项目目录不可用')
    const id = 'session-'+randomUUID()
    let data
    if (chat) {
      const preset = await ctx.get('agentPresets')?.resolve()
      const meta = {cwd:target.path,createdAt:chat.messages[0].time,...(preset?.id?{agentPreset:preset.id}:{})}
      data = await ctx.sessionData.create(id,meta,{seed:seedOf({...chat,title:requireTitle(title || chat.title)},id)})
    } else {
      const meta = {...source.header,id,cwd:target.path}
      // A previous local/remote root override takes precedence over header.cwd.
      const seed = [...source.events]
      if (seed.some(e=>e.type==='workspace-root/change')) {
        seed.push({type:'workspace-root/change',data:{cwd:target.path},seq:seed.length,time:Date.now()})
      }
      data = await ctx.sessionData.create(meta,{seed,inheritedEventCount:source.inheritedEventCount})
    }
    let prepared, events
    try {
      prepared = sessions.prepare(data,{mode:'create'})
      events = prepared.snapshotEvents()
      if (source && !isDeepStrictEqual(events.slice(0,source.events.length),source.events))
        throw Error('目标会话未保留全部原始事件')
      await data.flush()
    } finally { await data.close() }
    try {
      await read(id,'read',(copy,saved)=>{
        if (!isDeepStrictEqual({delegationDepth:0,...copy.header},{delegationDepth:0,...prepared.header}) ||
            copy.inheritedEventCount !== prepared.inheritedEventCount || !isDeepStrictEqual(saved,events))
          throw Error('回读的会话与原记录不一致')
      })
      await target.attachSession(id)
      if (!target.sessionIds.includes(id)) throw Error('目标项目没有接收会话')
      if (source) {
        if (registry.pinnedSessionIds.includes(source.header.id)) await registry.pinSession(id)
        if (registry.archivedSessionIds.includes(source.header.id)) await registry.archiveSession(id)
      }
    } catch (e) {
      throw Error('新记录 '+id+' 已写入，原会话未删除。'+e.message)
    }
    return {id}
  }

  async function checkIdle(id) {
    if (sessions.get(id)) throw Error(locked)
    if ((await db.list()).some(s=>s.header.parentSession === id)) throw Error('包含子会话，仅允许复制')
    if ((await ctx.waterfall('workspace/session-activity',{sessionId:id},async()=>[])).length) throw Error('会话仍有活动任务')
  }

  async function erase(snapshot,plan) {
    const {id} = snapshot.header
    const now = await db.stat(id)
    if (!now || now.revision !== snapshot.revision || sessions.get(id)) throw Error(stale)
    const second = await deletionPlan(root,now)
    if (second.dir !== plan.dir || !isDeepStrictEqual(second.files.sort(),plan.files.sort())) throw Error(stale)
    await checkIdle(id)
    const staging = join(dirname(root),'.dsh-removing-'+randomUUID())
    // Move out of the catalog atomically while still holding DSH's exclusive writer lease.
    await rename(plan.dir,staging)
    const warnings = []
    try {
      for (const file of plan.files) await unlink(join(staging,file))
      await rmdir(staging)
    } catch { warnings.push('部分文件清理失败，残留位置 '+staging) }
    return detach(id,warnings)
  }

  async function detach(id,warnings=[]) {
    const clean = async op => { try { await op() } catch (e) { warnings.push('清理索引失败 '+e.message) } }
    for (const w of registry.list()) if (w.sessionIds.includes(id)) await clean(()=>w.detachSession(id))
    if (registry.archivedSessionIds.includes(id)) await clean(()=>registry.unarchiveSession(id))
    if (registry.pinnedSessionIds.includes(id)) await clean(()=>registry.unpinSession(id))
    await clean(()=>ctx.emit('api-session/removed',id))
    return {warning:warnings.join(' · ')}
  }

  async function act(req) {
    const {action,id,project,title,format} = req
    if (action === 'list') return list()
    if (action === 'trashList') return bin.listTrash()
    if (action === 'recover') {
      if (busy.has(req.key)) throw Error('正在恢复')
      busy.add(req.key)
      try { return await bin.restore(req.key) } finally { busy.delete(req.key) }
    }
    if (action === 'preview' || action === 'import') {
      const chat = decode(req.raw)
      if (action === 'preview') return {title:chat.title,cwd:chat.cwd,format:chat.format,count:chat.messages.length,
        first:chat.messages[0].text.slice(0,240),skipped:chat.skipped}
      return create(workspace(project),{chat,title})
    }
    if (typeof id !== 'string' || !/^[\w.-]{1,256}$/.test(id) || id === '.' || id === '..') throw Error('无效会话')
    if (busy.has(id)) throw Error('会话正在处理中')
    busy.add(id)
    try {
      const live = sessions.get(id)
      const before = await db.stat(id)
      if (!before || before.header.parentSession || before.header.origin === 'subagent') throw Error('找不到主会话')
      if (action === 'export') {
        const chat = live ? transcript(live.header,live.snapshotEvents()) :
          await read(id,'read',(h,e)=>transcript(h.header,e))
        return encode(chat,format)
      }
      if (action === 'archive' || action === 'restore') {
        await (action === 'archive' ? registry.archiveSession(id) : registry.unarchiveSession(id))
        return {}
      }
      if (action === 'rename' && live) {
        ctx.sessionTitle.rename(live,requireTitle(title))
        await sessions.flush(live)
        return {}
      }
      if (action === 'copy') {
        const source = live ? {header:live.header,events:live.snapshotEvents(),inheritedEventCount:live.inheritedEventCount}
          : await read(id,'read',(h,events)=>({header:h.header,events,inheritedEventCount:h.inheritedEventCount}))
        return create(workspace(project),{source})
      }
      if (!['move','delete','trash','rename'].includes(action)) throw Error('未知操作')
      if (live) throw Error(locked)
      if (before.revision !== req.revision) throw Error(stale)
      if (action === 'delete' && req.confirm !== id.slice(-6)) throw Error('删除确认码不匹配')
      const owner = registry.list().find(w=>w.sessionIds.includes(id))
      if (action === 'move' && (owner ? workspace(project).id === owner.id : workspace(project).path === before.header.cwd))
        throw Error('会话已在此工作区')
      if (action !== 'rename') await checkIdle(id)
      return await read(id,'write',async (h,events)=>{
        const current = await db.stat(id)
        if (!current || (current.revision !== before.revision && before.formatStatus !== 'migration-required')) throw Error(stale)
        if (action === 'rename') {
          await h.append([{type:'session/title',seq:events.length,time:Date.now(),
            data:{title:requireTitle(title),messageSeqs:[],source:{kind:'user'}}}])
          await h.flush()
          return {}
        }
        if (action === 'delete') return erase(current,await deletionPlan(root,current))
        if (current.location?.kind !== 'jsonl') throw Error('仅支持本机 DSH JSONL 存储')
        const source = {header:h.header,events,inheritedEventCount:h.inheritedEventCount}
        const dest = action === 'move' ? await create(workspace(project),{source}) : null
        const name = events.findLast(e=>e.type==='session/title')?.data.title || titleOf(title) || id
        try {
          const key = await bin.put(current,owner,name,dest?.id,async()=>{
            await checkIdle(id)
            if ((await db.stat(id))?.revision !== current.revision) throw Error(stale)
          })
          return {...dest,key,...await detach(id)}
        } catch (e) {
          if (dest) throw Error('目标副本已保存，原会话未移除。'+e.message)
          throw e
        }
      })
    } finally { busy.delete(id) }
  }
  return act
}
