import test from 'node:test'
import assert from 'node:assert/strict'
import { Context } from '@deepseek-ai/cordis'
import SessionStore from '@deepseek-ai/dsh-session-store'
import SessionData from '@deepseek-ai/dsh-session-data-persisted'
import * as Jsonl from '@deepseek-ai/dsh-session-persistence-jsonl'
import { mkdtemp, rm, mkdir, writeFile, access } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join,dirname } from 'node:path'
import { relocate } from '../lib/tree.js'
import { manager } from '../lib/manager.js'
import { decode,encode } from '../lib/formats.js'

const chat = {title:'交接',cwd:'/old',messages:[
  {role:'user',text:'先检查设置',time:1700000000000},
  {role:'assistant',text:'正在检查',time:1700000000123},
  {role:'assistant',text:'设置正常',time:1700000000223},
  {role:'user',text:'下一步呢？',time:1700000000323},
  {role:'assistant',text:'继续开发',time:1700000000423},
]}
const raw = encode(chat,'codex').data

async function fixture(t,compression='zstd') {
  const dir = await mkdtemp(join(tmpdir(),'dsh-test-'))
  const root = join(dir,'sessions')
  const ctx = new Context()
  await ctx.plugin(SessionData)
  const store = await ctx.plugin(SessionStore)
  const db = await ctx.plugin(Jsonl,{root,compression})
  t.after(async()=>{await db.dispose();await store.dispose();await rm(dir,{recursive:true,force:true})})
  const projects = ['one','two'].map(id=>({id,path:join(dir,id),title:id,sessionIds:[],
    attachSession(key){this.sessionIds.push(key)},detachSession(key){this.sessionIds=this.sessionIds.filter(i=>i!==key)}}))
  for (const w of projects) await mkdir(w.path)
  const registry = {list:()=>projects,archivedSessionIds:[],pinnedSessionIds:[],
    archiveSession(id){this.archivedSessionIds.push(id)},unarchiveSession(id){this.archivedSessionIds=this.archivedSessionIds.filter(i=>i!==id)}}
  ctx.provide('workspaceRegistry',registry)
  const run = manager(ctx,root)
  const {id} = await run({action:'import',raw,project:'one'})
  const entry = async()=> (await run({action:'list'})).rows.find(r=>r.id===id)
  return {ctx,projects,run,id,entry,db:ctx.sessionPersistence}
}

for (const format of ['codex','opencode','qoder','dsh']) test(format+' text roundtrip',()=>{
  assert.deepEqual(decode(encode(chat,format).data).messages,chat.messages)
})
for (const compression of ['zstd','none']) test('DSH '+compression+' native restore, new turn, rename, transfer and erase',async t=>{
  const {ctx,projects,run,id,entry,db} = await fixture(t,compression)
  const data = await ctx.sessionData.open(id,{mode:'write'})
  const session = ctx.sessions.prepare(data,{mode:'restore'})
  assert.deepEqual(session.deriveMessages().map(m=>m.content[0].text),chat.messages.map(m=>m.text))
  await data.close()
  const handle = await db.open(id,'write')
  const log = await handle.read()
  await handle.append([{type:'turn/start',seq:log.events.length,time:Date.now(),data:{turn:3}},
    {type:'step/start',seq:log.events.length+1,time:Date.now(),data:{turn:3,step:1}},
    {type:'user/message',seq:log.events.length+2,time:Date.now(),surfaceOp:'append',data:{role:'user',id:'next',source:{kind:'user'},content:[{type:'text',text:'这是一条新消息'}]}},
    {type:'step/end',seq:log.events.length+3,time:Date.now(),data:{turn:3,step:1}},
    {type:'turn/end',seq:log.events.length+4,time:Date.now(),data:{turn:3,reason:{kind:'completed'}}}])
  await handle.flush()
  await handle.close()
  const before = await entry()
  await run({...before,action:'rename',title:'新名称'})
  await assert.rejects(run({...before,action:'delete',confirm:id.slice(-6)}),/刷新/)
  const exported = await run({id,action:'export',format:'dsh'})
  assert.equal(decode(exported.data).title,'新名称')
  assert.equal(decode(exported.data).messages.at(-1).text,'这是一条新消息')
  const path = (await db.stat(id)).location.path
  await run({action:'archive',id})
  const result = await run({...await entry(),action:'move',project:'two'})
  assert.equal(result.warning,'')
  assert.equal(await db.stat(id),undefined)
  await assert.rejects(access(path))
  assert.deepEqual(projects[0].sessionIds,[])
  const moved = (await run({action:'list'})).rows[0]
  assert.equal(moved.archived,true)
  assert.equal(moved.cwd,projects[1].path)
  assert.equal(moved.id,result.id)
  assert.deepEqual((await run({id:result.id,action:'export',format:'dsh'})).data,exported.data.replace(JSON.stringify(projects[0].path),JSON.stringify(projects[1].path)))
  await assert.rejects(run({...moved,action:'delete'}),/确认/)
  await run({...moved,action:'delete',confirm:moved.id.slice(-6)})
  assert.equal((await db.list()).length,0)
})
test('busy, failed attachment and unexpected files protect the original',async t=>{
  const {id,run,entry,projects,db} = await fixture(t)
  const item = await entry()
  const request = {...item,action:'move',project:'two'}
  const writer = await db.open(id,'write')
  await assert.rejects(run(request))
  await writer.close()
  projects[1].attachSession = ()=>{throw Error('attachment failed')}
  await assert.rejects(run(request),/attachment failed/)
  const path = (await db.stat(id)).location.path
  await writeFile(join(dirname(path),'keep.txt'),'keep')
  await assert.rejects(run({...item,action:'delete',confirm:id.slice(-6)}),/额外文件/)
  await access(path)
})

test('same project folders stay distinct, migration is recoverable and preserves the destination',async t=>{
  const {ctx,projects,run,id,entry,db} = await fixture(t)
  assert.equal((await run({action:'list'})).projects[0].group,undefined)
  ctx.provide('projectWorkspace',{resolve:()=>({id:'atlas',name:'Atlas',primary:'one'})})
  const result = await run({action:'list'})
  assert.deepEqual(result.projects.map(w=>[w.group,w.primary]),[['Atlas',true],['Atlas',false]])
  const original = await entry()
  await assert.rejects(run({...original,action:'move',project:'one'}),/已在此工作区/)
  const moved = await run({...original,action:'move',project:'two'})
  const [item] = await run({action:'trashList'})
  assert.equal(item.dest,moved.id)
  assert.equal(item.id,id)
  assert.match(item.key,/^project-/)
  await run({action:'recover',key:item.key})
  assert.equal((await db.stat(id)).header.cwd,projects[0].path)
  assert.equal((await db.stat(moved.id)).header.cwd,projects[1].path)
  assert.deepEqual(await run({action:'trashList'}),[])
  await assert.rejects(run({action:'recover',key:item.key}))
})

test('trash is revision checked, reversible and refuses an unrelated restore location',async t=>{
  const {projects,run,id,entry,db} = await fixture(t,'none')
  const original = await entry()
  await assert.rejects(run({...original,action:'trash',revision:'stale'}),/刷新/)
  await run({action:'archive',id})
  const {key} = await run({...original,action:'trash'})
  assert.equal(await db.stat(id),undefined)
  const old = projects[0].path
  projects[0].path = projects[1].path
  await assert.rejects(run({action:'recover',key}),/原工作区/)
  await assert.rejects(run({action:'recover',key:'../other'}),/无效/)
  projects[0].path = old
  await run({action:'recover',key})
  assert.equal((await entry()).archived,true)
})

test('activity blocks recycling and moving without affecting copies',async t=>{
  const {ctx,run,id,entry,db} = await fixture(t)
  const item = await entry()
  ctx.on('workspace/session-activity',async()=>['running'])
  for (const action of ['move','trash']) {
    await assert.rejects(run({...item,action,project:'two'}),/活动任务/)
  }
  await run({action:'copy',id,project:'two'})
  assert.equal((await db.list()).length,2)
  assert.ok(await db.stat(id))
})

async function logOf(db,id) {
  const h = await db.open(id,'read')
  try { return (await h.read()).events } finally { await h.close() }
}

async function addBranch({db,id,projects,ctx}) {
  const {header} = await db.stat(id)
  const events = await logOf(db,id)
  const child = 'agent-123456', side = 'side-123456', grand = 'grand-123456'
  const catalog = (childId,seq)=>({type:'subagent/catalog',seq,time:Date.now(),
    data:{version:1,mode:'one-shot',childId,childCreatedAt:header.createdAt}})
  const writer = await db.open(id,'write')
  await writer.append([catalog(child,events.length)])
  await writer.flush()
  await writer.close()
  for (const [key,parentSession,origin,depth] of [[child,id,'subagent',1],[grand,child,'subagent',2]]) {
    const h = await db.create({...header,id:key,parentSession,origin,delegationDepth:depth,isSeeded:false})
    const seed = structuredClone(events)
    const user = seed.find(e=>e.type==='user/message')
    user.data.content[0].text = id
    user.data.source = {kind:'agent-message',form:'relay',senderSessionId:parentSession}
    if (key===child) seed.push(catalog(grand,seed.length))
    await h.append(seed)
    await h.flush()
    await h.close()
  }
  const source = await ctx.sessionData.open(id,{mode:'write'})
  try {
    const fork = await source.fork(side,{at:events.length-1,meta:{origin:'side',parentSession:id}})
    await fork.flush()
    await fork.close()
    projects[0].attachSession(side)
  } finally { await source.close() }
  return {child,grand,side}
}

for (const compression of ['none','zstd']) test('nested groups move, restore and erase together '+compression,async t=>{
  const f = await fixture(t,compression)
  const {db,id,run,entry,projects,ctx} = f
  const before = await entry()
  const {child,grand,side} = await addBranch(f)
  const original = await entry()
  assert.equal(original.children,3)
  assert.equal(original.childLive,false)
  await assert.rejects(run({...before,action:'delete',confirm:id.slice(-6)}),/刷新/)
  await run({action:'archive',id})
  const moved = await run({...original,action:'move',project:'two'})
  assert.equal(moved.warning,'')
  const all = await db.list()
  assert.equal(all.length,4)
  assert.ok(all.every(x=>x.header.cwd===projects[1].path))
  const agent = all.find(x=>x.header.delegationDepth===1).header
  const nested = all.find(x=>x.header.delegationDepth===2).header
  const fork = all.find(x=>x.header.origin==='side').header
  assert.equal(agent.parentSession,moved.id)
  assert.equal(nested.parentSession,agent.id)
  assert.equal(fork.parentSession,moved.id)
  assert.deepEqual(projects[0].sessionIds,[])
  assert.deepEqual(projects[1].sessionIds.sort(),[moved.id,fork.id].sort())
  assert.equal((await logOf(db,moved.id)).find(e=>e.type==='subagent/catalog').data.childId,agent.id)
  const agentLog = await logOf(db,agent.id)
  assert.equal(agentLog.find(e=>e.type==='subagent/catalog').data.childId,nested.id)
  const message = agentLog.find(e=>e.type==='user/message').data
  assert.equal(message.source.senderSessionId,moved.id)
  assert.equal(message.content[0].text,id)
  const data = await ctx.sessionData.open(fork.id,{mode:'write'})
  try {
    const restored = ctx.sessions.prepare(data,{mode:'restore'})
    assert.equal(restored.inheritedEventCount,(await logOf(db,fork.id)).findIndex(e=>e.data.inherited===true))
  } finally { await data.close() }
  const [receipt] = await run({action:'trashList'})
  assert.equal(receipt.children.length,3)
  assert.equal(receipt.dest,moved.id)
  await run({action:'recover',key:receipt.key})
  assert.deepEqual(projects[0].sessionIds.sort(),[id,side].sort())
  assert.equal((await db.stat(grand)).header.parentSession,child)
  assert.equal((await entry()).archived,true)
  assert.equal((await db.list()).length,8)
  const movedRow = (await run({action:'list'})).rows.find(r=>r.id===moved.id)
  await run({...movedRow,action:'delete',confirm:moved.id.slice(-6)})
  assert.deepEqual((await db.list()).map(x=>x.header.id).sort(),[id,side,child,grand].sort())
  assert.deepEqual(projects[1].sessionIds,[])
})

test('one occupied child, changed revision or unexpected file protects the whole tree',async t=>{
  const f = await fixture(t)
  const {ctx,db,run,id,entry} = f
  const {grand} = await addBranch(f)
  const item = await entry()
  const data = await ctx.sessionData.open(grand,{mode:'write'})
  const live = ctx.sessions.prepare(data,{mode:'restore'})
  const leave = ctx.sessions.enter(live)
  try {
    assert.equal((await entry()).childLive,true)
    await assert.rejects(run({...item,action:'move',project:'two'}),/占用子会话/)
  } finally { leave(); await data.close() }
  const writer = await db.open(grand,'write')
  await assert.rejects(run({...item,action:'trash'}))
  const log = await writer.read()
  await writer.append([{type:'session/title',seq:log.events.length,time:Date.now(),data:{title:'改变',messageSeqs:[],source:{kind:'user'}}}])
  await writer.flush()
  await writer.close()
  await assert.rejects(run({...item,action:'trash'}),/刷新/)
  const current = await entry()
  const path = (await db.stat(grand)).location.path
  await writeFile(join(dirname(path),'keep.txt'),'keep')
  await assert.rejects(run({...current,action:'delete',confirm:id.slice(-6)}),/额外文件/)
  await access(path)
  ctx.on('workspace/session-activity',async({sessionId},next)=>sessionId===grand?['running']:next())
  await assert.rejects(run({...current,action:'trash'}),/子会话仍有活动任务/)
  assert.equal((await db.list()).length,4)
  assert.deepEqual(await run({action:'trashList'}),[])
  const copy = await run({action:'copy',id,project:'two'})
  assert.ok(copy.id)
  assert.equal((await db.list()).length,8)
})

test('group recovery rolls back failed workspace attachment and can be retried',async t=>{
  const f = await fixture(t)
  const {side} = await addBranch(f)
  const {db,run,projects,entry} = f
  const {key} = await run({...await entry(),action:'trash'})
  const old = projects[0].attachSession
  projects[0].attachSession = function(id) { if (id===side) throw Error('fail side'); old.call(this,id) }
  await assert.rejects(run({action:'recover',key}),/fail side/)
  assert.deepEqual(projects[0].sessionIds,[])
  assert.equal((await db.list()).length,0)
  assert.equal((await run({action:'trashList'})).length,1)
  projects[0].attachSession = old
  await run({action:'recover',key})
  assert.equal((await entry()).children,3)
})

test('a later directory collision rolls back earlier moves and preserves unrelated files',async t=>{
  const dir = await mkdtemp(join(tmpdir(),'dsh-stage-'))
  t.after(()=>rm(dir,{recursive:true,force:true}))
  const [root,child,existing,staged] = ['root','child','existing','staged'].map(name=>join(dir,name))
  for (const path of [root,child,existing]) await mkdir(path)
  for (const path of [root,child,existing]) await writeFile(join(path,'keep'),path)
  await assert.rejects(relocate([[child,staged],[root,existing]]),/同名/)
  for (const path of [root,child,existing]) await access(join(path,'keep'))
  await assert.rejects(access(staged))
})

test('an incomplete receipt cannot restore only the root',async t=>{
  const f = await fixture(t)
  const {grand} = await addBranch(f)
  const {run,entry,projects,db} = f
  const {key} = await run({...await entry(),action:'trash'})
  const folder = join(dirname(projects[0].path),'trash',key)
  await relocate([[join(folder,grand),join(folder,'missing')]])
  await assert.rejects(run({action:'recover',key}))
  assert.equal((await db.list()).length,0)
  await access(join(folder,f.id))
  assert.deepEqual(projects[0].sessionIds,[])
})

for (const compression of ['none','zstd']) test('delivery markers follow the local log, preserving inherited history '+compression,async t=>{
  const f = await fixture(t,compression)
  const {db,run,id,ctx,projects,entry} = f
  async function mark(key) {
    const h = await db.open(key,'write')
    try {
      const seq = (await h.read()).events.length
      await h.append([{type:'session-log-deepseek/delivery-accepted',seq,time:Date.now(),
        data:{sessionId:key,throughSeq:seq-1,sessionFormatVersion:h.header.version}}])
      await h.flush()
    } finally { await h.close() }
  }
  await mark(id)
  const parent = await ctx.sessionData.open(id,{mode:'write'})
  try {
    const side = await parent.fork('side-delivery',{at:parent.seq-1,meta:{origin:'side',parentSession:id}})
    await side.flush()
    await side.close()
  } finally { await parent.close() }
  projects[0].attachSession('side-delivery')
  await mark('side-delivery')
  const markers = async key=>(await logOf(db,key)).filter(e=>e.type==='session-log-deepseek/delivery-accepted').map(e=>e.data.sessionId)
  for (const action of ['copy','move']) {
    const result = await run({...await entry(),action,project:'two'})
    const child = (await db.list()).find(x=>x.header.parentSession===result.id)
    assert.deepEqual(await markers(result.id),[result.id])
    assert.deepEqual(await markers(child.header.id),[id,child.header.id])
    if (action==='move') await run({action:'recover',key:result.key})
    assert.deepEqual(await markers('side-delivery'),[id,'side-delivery'])
  }
})

test('context menu returns workspaces and current owner without session contents',async t=>{
  const {run,id,projects} = await fixture(t)
  const result = await run({action:'destinations',id})
  assert.equal(result.project,projects[0].id)
  assert.deepEqual(result.projects.map(w=>w.id),projects.map(w=>w.id))
  assert.ok(!('rows' in result))
})

test('0.4 moves the session tree to the new environment and restores originals by workspace ID', async t => {
  const f = await fixture(t)
  const {projects,ctx,db,id,entry,run} = f
  const paths = projects.map(w => w.path)
  const registry = ctx.workspaceRegistry
  registry.environments = {mainDirectory:key => paths[key]}
  for (const [i,w] of projects.entries()) {
    w.defaultEnvironmentId = String(i)
    delete w.path
  }
  assert.deepEqual((await run({action:'destinations',id})).projects.map(w=>w.path), paths)
  const writer = await db.open(id,'write')
  try {
    const seq = (await writer.read()).events.length
    await writer.append([{type:'environment/change',seq,time:Date.now(),data:{id:'0'}},
      {type:'workspace-root/change',seq:seq+1,time:Date.now(),data:{cwd:paths[0]}}])
    await writer.flush()
  } finally { await writer.close() }
  await addBranch(f)
  const original = await logOf(db,id)
  const moved = await run({...await entry(),action:'move',project:'two'})
  const records = await db.list()
  assert.equal(records.length,4)
  for (const {header} of records) {
    assert.equal(header.cwd,paths[1])
    const events = await logOf(db,header.id)
    assert.equal(events.findLast(e=>e.type==='environment/change').data.id,'1')
    assert.equal(events.findLast(e=>e.type==='workspace-root/change').data.cwd,paths[1])
  }
  paths[1] = paths[0]
  projects.reverse()
  await run({action:'recover',key:moved.key})
  assert.equal((await entry()).project,'one')
  assert.deepEqual(await logOf(db,id),original)
  const imported = await run({action:'import',raw,project:'two'})
  assert.equal((await db.stat(imported.id)).header.cwd,paths[1])
})
