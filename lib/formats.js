import manifest from '../package.json' with { type: 'json' }
import { randomUUID } from 'node:crypto'

export const limit = 32 * 1024 * 1024
const iso = ms => new Date(ms).toISOString()
const lines = rows => rows.map(row => JSON.stringify(row)).join('\n') + '\n'
const validTime = n => Number.isSafeInteger(n) && n > 0 && n < 8640000000000000
export function titleOf(value) {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, 120) : ''
}

function content(value) {
  if (typeof value === 'string') return value
  if (!Array.isArray(value)) return ''
  return value.filter(p => ['text','input_text','output_text'].includes(p?.type) && !p.synthetic)
    .map(p => p.text ?? p.data?.text).filter(s => typeof s === 'string').join('\n')
}

function parseFile(raw) {
  if (typeof raw !== 'string' || Buffer.byteLength(raw) > limit) throw Error('请使用 32 MiB 以内的会话文件')
  raw = raw.replace(/^\uFEFF/, '').trim()
  try { return JSON.parse(raw) } catch {}
  const rows = []
  for (const [i, line] of raw.split('\n').entries()) {
    if (!line.trim()) continue
    try { rows.push(JSON.parse(line)) } catch { throw Error('第 ' + (i+1) + ' 行 JSON 不完整，请重新导出') }
  }
  return rows
}

// The file boundary only admits visible text. Never deserialize executable DSH events from uploads.
export function decode(raw) {
  const doc = parseFile(raw)
  const rows = Array.isArray(doc) ? doc : [doc]
  const messages = []
  let format, title, cwd, skipped = 0
  function push(role, blocks, stamp) {
    if (role !== 'user' && role !== 'assistant') return
    const text = content(blocks)
    if (!text.trim()) { skipped++; return }
    if (Array.isArray(blocks)) skipped += blocks.filter(p => !content([p])).length
    const ms = typeof stamp === 'string' ? Date.parse(stamp) : stamp
    messages.push({role, text, time: validTime(ms) ? ms : (messages.at(-1)?.time ?? Date.now())})
  }
  if (doc?.info && Array.isArray(doc.messages)) {
    format = 'OpenCode'
    title = doc.info.title
    cwd = doc.info.directory
    for (const m of doc.messages) push(m.info?.role, m.parts, m.info?.time?.created)
  } else if (rows.some(r => ['session_meta','response_item','event_msg'].includes(r?.type))) {
    format = 'Codex'
    const meta = rows.filter(r => r?.type === 'session_meta')
    if (new Set(meta.map(r => r.payload?.id)).size > 1) throw Error('请一次选择一个 Codex 会话')
    cwd = meta[0]?.payload?.cwd
    title = meta[0]?.payload?.title
    const hasItems = rows.some(r => r.type === 'response_item' && r.payload?.type === 'message' && r.payload.role === 'user')
    for (const {type, payload:p, timestamp} of rows) {
      if (hasItems && type === 'response_item') {
        if (p?.type !== 'message') { skipped++; continue }
        if (p.role === 'user' && /^\s*(<environment_context>|<permissions instructions>|<turn_aborted>|# AGENTS\.md instructions for )/i.test(content(p.content))) continue
        push(p.role, p.content, timestamp)
      } else if (!hasItems && type === 'event_msg') {
        if (p?.type === 'user_message') push('user', p.message, timestamp)
        if (p?.type === 'agent_message') push('assistant', p.message, timestamp)
      }
    }
  } else if (rows.some(r => r?.session_id && Array.isArray(r.parts))) {
    format = 'Qoder'
    let previous = ''
    for (const r of rows) {
      if (r.session_id !== rows[0].session_id || (r.parent_id != null && r.parent_id !== previous))
        throw Error('Qoder 文件包含多个会话或分支，请先导出单条分支')
      previous = r.id
      if (!r.is_meta) push(r.role, r.parts, r.created_at)
    }
  } else if (rows.some(r => r?.message?.role)) {
    format = 'Qoder / Claude Code'
    title = rows.findLast(r => r.type === 'ai-title')?.aiTitle
    cwd = rows.find(r => r.cwd)?.cwd
    for (const r of rows) if (!r.isMeta && !r.isSidechain) push(r.message?.role, r.message?.content, r.timestamp)
  } else if (doc?.schema === 'dsh-session-management/text-v1' && Array.isArray(doc.messages)) {
    format = 'DSH'
    title = doc.title
    cwd = doc.cwd
    for (const m of doc.messages) push(m.role, m.text, m.time)
  } else throw Error('未识别的会话文件，请选择 Codex、Qoder 的 JSONL 或 OpenCode、DSH 的 JSON')
  if (!messages.length || messages[0].role !== 'user') throw Error('缺少开头的用户消息，无法安全还原对话')
  return { format, title:titleOf(title) || titleOf(messages[0].text).slice(0,60), cwd:typeof cwd === 'string' ? cwd : '', messages, skipped }
}

export function seedOf(chat, id) {
  const events = []
  let turn = 0, step = 0, time = 0
  function emit(type, data, visible = false) {
    events.push({type, data, time, seq:events.length, ...(visible ? {surfaceOp:'append'} : {})})
  }
  function closeTurn() {
    emit('step/end', {turn,step})
    emit('turn/end', {turn,reason:{kind:'completed'}})
  }
  for (const m of chat.messages) {
    if (m.role === 'user' && turn) closeTurn()
    time = Math.max(time, m.time)
    const message = {id:id+':'+events.length, role:m.role, content:[{type:'text',text:m.text}]}
    if (m.role === 'user') {
      turn++
      step = 1
      emit('turn/start',{turn})
      emit('step/start',{turn,step})
      if (turn === 1) emit('system/message',{turn,step,message:{id:id+':system',role:'system',content:[],source:{kind:'system-prompt'}}},true)
      emit('user/message',{...message,source:{kind:'user'}},true)
    } else {
      if (events.at(-1).type === 'assistant/message') {
        emit('step/end',{turn,step})
        step++
        emit('step/start',{turn,step})
      }
      emit('assistant/message',{turn,step,stream:[],message:{...message,source:{kind:'model',provider:'import',model:chat.format}}},true)
    }
  }
  closeTurn()
  emit('session/title',{title:chat.title,messageSeqs:[],source:{kind:'user'}})
  return events
}

export function transcript(header, events) {
  const messages = []
  for (const e of events) {
    const msg = e.type === 'user/message' ? e.data : e.type === 'assistant/message' ? e.data.message : null
    if (!msg || (msg.role === 'user' && msg.source?.kind !== 'user')) continue
    const text = content(msg.content)
    if (text.trim()) messages.push({role:msg.role,text,time:e.time})
  }
  const title = titleOf(events.findLast(e=>e.type === 'session/title')?.data.title) || titleOf(messages[0]?.text).slice(0,60) || header.id
  return {title,cwd:header.cwd ?? '',messages}
}

export function encode(chat, format) {
  const {title,cwd,messages} = chat
  if (!messages.length || messages[0].role !== 'user') throw Error('没有可导出的完整文本对话')
  const id = randomUUID()
  const created = messages[0].time
  if (format === 'dsh') return {name:id+'.json',data:JSON.stringify({schema:'dsh-session-management/text-v1',title,cwd,messages},null,2)}
  if (format === 'markdown') return {name:id+'.md',data:'# '+title+'\n\n'+messages.map(m=>'## '+(m.role === 'user'?'用户':'助手')+'\n\n'+m.text).join('\n\n')+'\n'}
  if (format === 'codex') {
    const timestamp = iso(created)
    const rows = [{timestamp,type:'session_meta',payload:{timestamp,id,cwd,title,originator:manifest.name,cli_version:manifest.version,source:'cli',model_provider:'openai'}}]
    for (const {role,text,time} of messages) {
      const user = role === 'user'
      rows.push({timestamp:iso(time),type:'response_item',payload:{type:'message',role,content:[{type:user?'input_text':'output_text',text}]}})
      rows.push({timestamp:iso(time),type:'event_msg',payload:{type:user?'user_message':'agent_message',message:text,...(user?{images:[],local_images:[],text_elements:[]}:{})}})
    }
    return {name:'rollout-'+timestamp.slice(0,19).replaceAll(':','-')+'-'+id+'.jsonl',data:lines(rows),id}
  }
  if (format === 'qoder') {
    let parent = ''
    const rows = messages.map(({role,text,time})=>{
      const item = {id:randomUUID(),session_id:id,parent_id:parent,role,parts:[{type:'text',data:{type:'text',text}}],
        created_at:time,updated_at:time,finished_at:time,model:'',provider:'',is_meta:false}
      parent = item.id
      return item
    })
    return {name:id+'.jsonl',data:lines(rows),id}
  }
  if (format !== 'opencode') throw Error('未知导出格式')
  const sessionID = 'ses_'+id.replaceAll('-','')
  const info = {id:sessionID,title,directory:cwd,slug:'dsh-'+id.slice(0,8),version:'1.0.0',projectID:'global',time:{created,updated:messages.at(-1).time}}
  let parentID
  const model = {providerID:'deepseek',modelID:'deepseek-chat'}
  const items = messages.map(({role,time,text},i)=>{
    const suffix = String(i).padStart(8,'0')+id.replaceAll('-','').slice(0,20)
    const messageID = 'msg_'+suffix
    const user = role === 'user'
    if (user) parentID = messageID
    const fields = user ? {model} : {parentID,...model,mode:'build',path:{cwd,root:cwd},cost:0,finish:'stop',
      tokens:{input:0,output:0,reasoning:0,cache:{read:0,write:0}}}
    return {info:{id:messageID,sessionID,role,agent:'build',time:{created:time,...(user?{}:{completed:time})},...fields},
      parts:[{id:'prt_'+suffix,sessionID,messageID,type:'text',text}]}
  })
  return {name:sessionID+'.json',data:JSON.stringify({info,messages:items},null,2)}
}
