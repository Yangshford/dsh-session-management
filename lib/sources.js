import { homedir } from 'node:os'
import { join,resolve,basename } from 'node:path'
import { lstat, readFile, readdir, realpath } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import { limit } from './formats.js'

// The UI can only request a short-lived key issued by a scan, never a filesystem path.
export function catalog(home = homedir()) {
  const keys = new Map()
  const codex = resolve(process.env.CODEX_HOME || join(home,'.codex'))
  const dbPath = resolve(process.env.OPENCODE_DB || join(process.env.XDG_DATA_HOME || join(home,'.local','share'),'opencode','opencode.db'))
  const qoder = join(home,'.qoder','projects')
  async function sql(fn) {
    const {DatabaseSync} = await import('node:sqlite')
    const db = new DatabaseSync(dbPath,{readOnly:true})
    try {return fn(db)} finally {db.close()}
  }
  async function list(format) {
    const choices = []
    if (format === 'opencode') {
      await sql(db=>{
        for (const table of ['session','session_v2']) {
          if (!db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name=?").get(table)) continue
          for (const info of db.prepare('SELECT id,title,directory,time_created FROM '+table+' ORDER BY time_created DESC LIMIT 200').all())
            choices.push({title:info.title || info.id,detail:info.directory,time:info.time_created,info,table})
        }
      })
    } else {
      if (!['codex','qoder'].includes(format)) throw Error('未知来源')
      const root = format === 'codex' ? join(codex,'sessions') : qoder
      const names = new Map()
      if (format === 'codex') {
        try {
          for (const line of (await readFile(join(codex,'session_index.jsonl'),'utf8')).split('\n')) {
            try { const {id,thread_name} = JSON.parse(line); if (thread_name) names.set(id,thread_name) } catch {}
          }
        } catch {}
      }
      async function walk(path,depth) {
        for (const row of await readdir(path,{withFileTypes:true})) {
          const file = join(path,row.name)
          if (row.isDirectory() && depth) await walk(file,depth-1)
          else if (row.isFile() && row.name.endsWith('.jsonl') && (format !== 'codex' || row.name.startsWith('rollout-'))) {
            const s = await lstat(file)
            const title = names.get(row.name.slice(-42,-6)) || row.name.replace('.jsonl','')
            choices.push({title,detail:basename(path),time:s.mtimeMs,file,size:s.size})
          }
        }
      }
      await walk(root,format === 'codex'?3:2)
    }
    const rows = choices.sort((a,b)=>b.time-a.time).slice(0,200).map(item=>{
      const key = randomUUID()
      keys.set(key,{...item,until:Date.now()+15*60000})
      return {key,title:item.title,detail:item.detail,time:item.time}
    })
    while (keys.size > 1200) keys.delete(keys.keys().next().value)
    return {rows}
  }
  async function read(key) {
    const entry = keys.get(key)
    if (!entry || entry.until < Date.now()) throw Error('请重新选择来源会话')
    const {file,info,table} = entry
    if (file) {
      const s = await lstat(file)
      if (!s.isFile() || s.size > limit || s.size !== entry.size || s.mtimeMs !== entry.time || await realpath(file) !== file)
        throw Error('来源文件已变化、是链接或大于 32 MiB，请改用文件导入')
      return readFile(file,'utf8')
    }
    return sql(db=>{
      let messages
      if (table === 'session_v2') {
        messages = db.prepare('SELECT type,time_created,data FROM session_message WHERE session_id=? ORDER BY seq').all(info.id)
          .filter(m=>['user','assistant'].includes(m.type)).map(m=>{
            const data = JSON.parse(m.data)
            return {info:{role:m.type,time:{created:m.time_created}},parts:m.type === 'user'?[{type:'text',text:data.text}]:data.content}
          })
      } else {
        const parts = new Map()
        for (const row of db.prepare('SELECT message_id,data FROM part WHERE session_id=? ORDER BY time_created,id').iterate(info.id)) {
          if (!parts.has(row.message_id)) parts.set(row.message_id,[])
          parts.get(row.message_id).push(JSON.parse(row.data))
        }
        messages = db.prepare('SELECT id,data FROM message WHERE session_id=? ORDER BY time_created,id').all(info.id)
          .map(m=>({info:JSON.parse(m.data),parts:parts.get(m.id)}))
      }
      return JSON.stringify({info,messages})
    })
  }
  return {list,read}
}
