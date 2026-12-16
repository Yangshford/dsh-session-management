import test from 'node:test'
import assert from 'node:assert/strict'
import { Context } from '@deepseek-ai/cordis'
import SessionStore from '@deepseek-ai/dsh-session-store'
import SessionData from '@deepseek-ai/dsh-session-data-persisted'
import * as Jsonl from '@deepseek-ai/dsh-session-persistence-jsonl'
import { mkdtemp, rm, mkdir, writeFile, access } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join,dirname } from 'node:path'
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
