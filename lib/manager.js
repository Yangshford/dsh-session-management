import { randomUUID } from 'node:crypto'
import { lstat, realpath, readdir, mkdir, unlink, rmdir, stat } from 'node:fs/promises'
import { basename, dirname, join, resolve } from 'node:path'
import { homedir } from 'node:os'
import { isDeepStrictEqual } from 'node:util'
import { forest, fingerprint, remapEvent, relocate } from './tree.js'
import { mainDirectory } from './workspace.js'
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
    return { id, path:mainDirectory(registry,w), environmentId:w.defaultEnvironmentId, record:w }
  }
  function verifyTarget(target) {
    const current = workspace(target.id)
    if (current.environmentId !== target.environmentId || current.path !== target.path)
      throw Error('目标工作区已更改，请刷新后重试')
  }
  function destinations() {
    const groups = ctx.get('projectWorkspace')
    return registry.list().map(w=>{
      const {id,title} = w
      const path = mainDirectory(registry,w)
      const group = groups?.resolve(id)
      return {id,title,path,...(group && {groupId:group.id,group:group.name,primary:group.primary===id})}
    })
  }
  async function list() {
    const projects = destinations()
    const members = new Map(registry.list().flatMap(w=>w.sessionIds.map(id=>[id,w.id])))
    const archived = new Set(registry.archivedSessionIds)
    const pinned = new Set(registry.pinnedSessionIds)
    const entries = await db.list()
    const tree = forest(entries)
    const rows = entries.filter(r=>!r.header.parentSession && r.header.origin !== 'subagent' && r.header.cwd)
      .map(({header:h,revision})=>{
        const items = tree(h.id)
        return {id:h.id,project:members.get(h.id),cwd:h.cwd,created:h.createdAt,revision,
          archived:archived.has(h.id),pinned:pinned.has(h.id),live:!!sessions.get(h.id),
          children:items.length-1,tree:fingerprint(items),
          childLive:items.slice(1).some(item=>sessions.get(item.header.id))}
      })
    return {projects,rows}
  }

  async function read(id,access,fn) {
    const h = await db.open(id,access)
    try { return await fn(h,(await h.read()).events) } finally { await h.close() }
  }

  async function create(target,{chat,source,title,ids}) {
    verifyTarget(target)
    if (!(await stat(target.path)).isDirectory() || await realpath(target.path) !== target.path) throw Error('目标项目目录不可用')
    const id = source ? ids.get(source.header.id) : 'session-'+randomUUID()
    let data, expected
    if (chat) {
      const preset = await ctx.get('agentPresets')?.resolve()
      const meta = {cwd:target.path,createdAt:chat.messages[0].time,...(preset?.id?{agentPreset:preset.id}:{})}
      data = await ctx.sessionData.create(id,meta,{seed:seedOf({...chat,title:requireTitle(title || chat.title)},id)})
    } else {
      const meta = {...source.header,id,cwd:target.path}
      if (meta.parentSession) meta.parentSession = ids.get(meta.parentSession)
      // A previous local/remote root override takes precedence over header.cwd.
      const seed = source.events.map(e=>remapEvent(e,ids,source))
      expected = seed
      if (seed.some(e=>e.type==='workspace-root/change')) {
        seed.push({type:'workspace-root/change',data:{cwd:target.path},seq:seed.length,time:Date.now()})
      }
      // Preserve historical events, including inherited prefixes. DSH follows
      // the last recorded environment even after the session changes workspace.
      if (target.environmentId != null &&
          seed.findLast(e=>e.type==='environment/change')?.data.id !== target.environmentId) {
        seed.push({type:'environment/change',data:{id:target.environmentId},seq:seed.length,time:Date.now()})
      }
      data = await ctx.sessionData.create(meta,{seed,inheritedEventCount:source.inheritedEventCount})
    }
    let prepared, events
    try {
      prepared = sessions.prepare(data,{mode:'create'})
      events = prepared.snapshotEvents()
      if (source && (!isDeepStrictEqual(events.slice(0,expected.length),expected) ||
          prepared.header.parentSession!==ids.get(source.header.parentSession) ||
          prepared.inheritedEventCount!==source.inheritedEventCount))
        throw Error('目标会话未保留全部原始事件')
      await data.flush()
    } finally { await data.close() }
    try {
      await read(id,'read',(copy,saved)=>{
        if (!isDeepStrictEqual({delegationDepth:0,...copy.header},{delegationDepth:0,...prepared.header}) ||
            copy.inheritedEventCount !== prepared.inheritedEventCount || !isDeepStrictEqual(saved,events))
          throw Error('回读的会话与原记录不一致')
      })
      if (!source) await attach(target,id)
    } catch (e) {
      throw Error('新记录 '+id+' 已写入，原会话未删除。'+e.message)
    }
    return {id}
  }

  async function attach(target,id) {
    verifyTarget(target)
    await target.record.attachSession(id)
    verifyTarget(target)
    if (!target.record.sessionIds.includes(id)) throw Error('目标项目没有接收会话')
  }

  async function duplicate(target,items,handles) {
    const ids = new Map(items.map(({header})=>[header.id,'session-'+randomUUID()]))
    const id = ids.get(items[0].header.id)
    try {
      for (const {header} of items) {
        const live = sessions.get(header.id)
        const handle = handles?.get(header.id)
        const source = handle ? {header:handle.header,events:(await handle.read()).events,inheritedEventCount:handle.inheritedEventCount}
          : live ? {header:live.header,events:live.snapshotEvents(),inheritedEventCount:live.inheritedEventCount}
          : await read(header.id,'read',(h,events)=>({header:h.header,events,inheritedEventCount:h.inheritedEventCount}))
        await create(target,{source,ids})
      }
      // Only expose the group in the workspace after every log passed read-back.
      for (const {header} of items) {
        const next = ids.get(header.id)
        if (!header.parentSession || header.origin==='side' || registry.list().some(w=>w.sessionIds.includes(header.id)))
          await attach(target,next)
        if (registry.pinnedSessionIds.includes(header.id)) await registry.pinSession(next)
        if (registry.archivedSessionIds.includes(header.id)) await registry.archiveSession(next)
      }
    } catch (error) {
      throw Error('原会话已保留，目标可能有未完成的副本 '+id+'。'+error.message)
    }
    return {id}
  }

  async function checkIdle(items) {
    for (const {header:{id,parentSession}} of items) {
      if (sessions.get(id)) throw Error(parentSession?'DSH 仍占用子会话，已停止整组操作':locked)
      if ((await ctx.waterfall('workspace/session-activity',{sessionId:id},async()=>[])).length)
        throw Error((parentSession?'子会话':'会话')+'仍有活动任务')
    }
  }

  async function removeGroup(req,before,owner) {
    const {id,action,project,title} = req
    const items = forest(await db.list())(id)
    if (items[0].revision!==before.revision || fingerprint(items)!==req.tree) throw Error(stale)
    await checkIdle(items)
    const handles = new Map()
    try {
      for (const [index,item] of items.entries()) {
        const key = item.header.id
        const h = await db.open(key,'write')
        handles.set(key,h)
        const current = await db.stat(key)
        if (!current || current.header.parentSession!==item.header.parentSession ||
            (current.revision!==item.revision && item.formatStatus!=='migration-required')) throw Error(stale)
        if (action!=='move') await h.read()
        if (current.location?.kind!=='jsonl') throw Error('仅支持本机 DSH JSONL 存储')
        items[index]=current
      }
      const verify = async()=>{
        await checkIdle(items)
        const now = forest(await db.list())(id)
        if (now[0].revision!==items[0].revision || fingerprint(now)!==fingerprint(items)) throw Error(stale)
        if (registry.list().find(w=>w.sessionIds.includes(id))?.id!==owner?.id) throw Error(stale)
      }
      await verify()
      let result = {}
      const warnings = []
      if (action==='delete') {
        const plans = []
        for (const item of items) plans.push(await deletionPlan(root,item))
        for (const [i,item] of items.entries()) {
          const second = await deletionPlan(root,item)
          if (second.dir!==plans[i].dir || !isDeepStrictEqual(second.files.sort(),plans[i].files.sort())) throw Error(stale)
        }
        await verify()
        const staging = join(dirname(root),'.dsh-removing-'+randomUUID())
        await mkdir(staging,{mode:0o700})
        const pairs = plans.map(({dir})=>[dir,join(staging,basename(dir))])
        try { await relocate([...pairs].reverse()) }
        catch (error) {
          await rmdir(staging).catch(()=>{}) // Keep any directories that failed rollback.
          throw error
        }
        try {
          for (const [i,[,dir]] of pairs.entries()) {
            for (const file of plans[i].files) await unlink(join(dir,file))
            await rmdir(dir)
          }
          await rmdir(staging)
        } catch { warnings.push('部分文件清理失败，残留位置 '+staging) }
      } else {
        const events = (await handles.get(id).read()).events
        const name = events.findLast(e=>e.type==='session/title')?.data.title || titleOf(title) || id
        if (action==='move') {
          const target = workspace(project)
          result = await duplicate(target,items,handles)
          verifyTarget(target)
        }
        try { result.key = await bin.put(items,name,result.id,verify) }
        catch (e) {
          if (result.id) throw Error('目标副本已保存。'+e.message)
          throw e
        }
      }
      for (const item of items.reverse()) await detach(item.header.id,warnings)
      return {...result,warning:warnings.join(' · ')}
    } finally {
      const closed = await Promise.allSettled([...handles.values()].map(h=>h.close()))
      const failure = closed.find(r=>r.status==='rejected')
      if (failure) throw failure.reason
    }
  }

  async function detach(id,warnings=[]) {
    const clean = async op => { try { await op() } catch (e) { warnings.push('清理索引失败 '+e.message) } }
    for (const w of registry.list()) if (w.sessionIds.includes(id)) await clean(()=>w.detachSession(id))
    if (registry.archivedSessionIds.includes(id)) await clean(()=>registry.unarchiveSession(id))
    if (registry.pinnedSessionIds.includes(id)) await clean(()=>registry.unpinSession(id))
    await clean(()=>ctx.emit('api-session/removed',id))
  }

  async function act(req) {
    const {action,id,project,title,format} = req
    if (action === 'list') return list()
    if (action === 'destinations') {
      const owner = registry.list().find(w=>w.sessionIds.includes(id))
      return {project:owner?.id,projects:destinations()}
    }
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
      if (action === 'copy') return await duplicate(workspace(project),forest(await db.list())(id))
      if (!['move','delete','trash','rename'].includes(action)) throw Error('未知操作')
      if (live) throw Error(locked)
      if (before.revision !== req.revision) throw Error(stale)
      if (action === 'delete' && req.confirm !== id.slice(-6)) throw Error('删除确认码不匹配')
      const owner = registry.list().find(w=>w.sessionIds.includes(id))
      if (action === 'move' && (owner ? workspace(project).id === owner.id : workspace(project).path === before.header.cwd))
        throw Error('会话已在此工作区')
      if (action !== 'rename') return await removeGroup(req,before,owner)
      return await read(id,'write',async (h,events)=>{
        const current = await db.stat(id)
        if (!current || (current.revision !== before.revision && before.formatStatus !== 'migration-required')) throw Error(stale)
        await h.append([{type:'session/title',seq:events.length,time:Date.now(),
          data:{title:requireTitle(title),messageSeqs:[],source:{kind:'user'}}}])
        await h.flush()
        return {}
      })
    } finally { busy.delete(id) }
  }
  return act
}
