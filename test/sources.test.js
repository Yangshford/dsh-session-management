import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,rm,mkdir,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {DatabaseSync} from 'node:sqlite'
import {Readable} from 'node:stream'
import {catalog} from '../lib/sources.js'
import {endpoint} from '../lib/index.js'
import {decode} from '../lib/formats.js'

test('owner and same-origin required for all operations',async()=>{
  const handler=endpoint(async body=>body)
  const owner={principal:{kind:'owner'}}
  async function call(peer,origin){
    const req=Readable.from([Buffer.from('{"action":"list"}')])
    req.method='POST'
    req.headers={'x-dsh-sessions':'1','content-type':'application/json',host:'localhost',origin}
    let code
    await handler(req,{writeHead(n){code=n},end(){}},peer)
    return code
  }
  assert.equal(await call(null),403)
  assert.equal(await call({principal:{kind:'guest'}}),403)
  assert.equal(await call(owner,'https://elsewhere.example'),403)
  assert.equal(await call(owner,'http://localhost'),200)
})
test('local Qoder and both OpenCode schemas; no arbitrary path reads',async t=>{
  const dir=await mkdtemp(join(tmpdir(),'dsh-fixture-'))
  t.after(()=>rm(dir,{recursive:true,force:true}))
  const path=join(dir,'.qoder','projects','-project')
  await mkdir(path,{recursive:true})
  const file=join(path,'sample.jsonl')
  await writeFile(file,'{"message":{"role":"user","content":"测试"}}')
  const dbPath=join(dir,'opencode.db')
  process.env.OPENCODE_DB=dbPath
  const db=new DatabaseSync(dbPath)
  db.exec('CREATE TABLE session (id,title,directory,time_created); CREATE TABLE session_v2 (id,title,directory,time_created); CREATE TABLE message(id,session_id,time_created,data); CREATE TABLE part(id,message_id,session_id,time_created,data); CREATE TABLE session_message(session_id,type,seq,time_created,data)')
  db.exec("INSERT INTO session VALUES ('old','Old','/a',1); INSERT INTO session_v2 VALUES ('new','New','/b',2)")
  db.prepare('INSERT INTO message VALUES (?,?,?,?)').run('m','old',1,'{"role":"user"}')
  db.prepare('INSERT INTO part VALUES (?,?,?,?,?)').run('p','m','old',1,'{"type":"text","text":"旧版"}')
  db.prepare('INSERT INTO session_message VALUES (?,?,?,?,?)').run('new','user',0,2,'{"text":"新版"}')
  db.close()
  const local=catalog(dir)
  await assert.rejects(local.read(file))
  const {rows}=await local.list('opencode')
  assert.equal(decode(await local.read(rows[0].key)).messages[0].text,'新版')
  assert.equal(decode(await local.read(rows[1].key)).messages[0].text,'旧版')
  const q=(await local.list('qoder')).rows[0]
  assert.equal(decode(await local.read(q.key)).messages[0].text,'测试')
  await writeFile(file,'changed')
  await assert.rejects(local.read(q.key))
})
test('Codex context and tool output do not become user prompts',()=>{
  const row=(role,text)=>({type:'response_item',payload:{type:'message',role,content:[{type:'input_text',text}]}})
  const rows=[row('developer','ignore'),row('user','<environment_context>hidden'),row('user','question'),{type:'response_item',payload:{type:'function_call_output',output:'hidden'}},row('assistant','answer')]
  assert.deepEqual(decode(rows.map(x=>JSON.stringify(x)).join('\n')).messages.map(m=>m.text),['question','answer'])
  assert.throws(()=>decode('{"bad":\n'),/第 1 行/)
})
