import { createHash } from 'node:crypto'
import { lstat, rename } from 'node:fs/promises'

// Each operation takes one catalog snapshot. Traverse iteratively, parent first.
export function forest(entries) {
  const children = new Map()
  const nodes = new Map()
  for (const item of entries) {
    const {id,parentSession} = item.header
    if (nodes.has(id)) throw Error('存在重复的会话 ID')
    nodes.set(id,item)
    if (!parentSession) continue
    if (!children.has(parentSession)) children.set(parentSession,[])
    children.get(parentSession).push(item)
  }
  return id => {
    const root = nodes.get(id)
    if (!root || root.header.parentSession || root.header.origin === 'subagent') throw Error('找不到主会话')
    const items = [root]
    for (const item of items) {
      for (const child of children.get(item.header.id) || []) items.push(child)
    }
    return items
  }
}

// Bind confirmation to the full set of IDs, parent links and log revisions.
export function fingerprint(items) {
  if (items.length===1) return undefined
  const records = items.map(({header:h,revision})=>[h.id,h.parentSession,revision])
  records.sort(([a],[b])=>a<b?-1:a>b?1:0)
  return createHash('sha256').update(JSON.stringify(records)).digest('hex')
}

// DSH uses the catalog for continuation and message sources for attribution.
// Never search-and-replace in free text, tool arguments or third-party data.
export function remapEvent(event,ids,source) {
  const {type,data} = event
  if (type==='subagent/catalog' && data.mode!=='external' && ids.has(data.childId))
    return {...event,data:{...data,childId:ids.get(data.childId)}}
  // Only current-generation markers outside the fork prefix belong to this log.
  if (type==='session-log-deepseek/delivery-accepted' &&
      event.seq>=source.inheritedEventCount && data.sessionFormatVersion===source.header.version &&
      data.sessionId===source.header.id)
    return {...event,data:{...data,sessionId:ids.get(source.header.id)}}
  const sender = data?.source
  if (['agent-message','subagent-settled'].includes(sender?.kind) && ids.has(sender.senderSessionId))
    return {...event,data:{...data,source:{...sender,senderSessionId:ids.get(sender.senderSessionId)}}}
  return event
}

export async function absent(path) {
  try { await lstat(path) } catch (e) { if (e.code === 'ENOENT') return; throw e }
  throw Error('目标位置已有同名记录，已停止操作')
}

// All sources are staged before removing any bytes. Reverse on a rename failure.
export async function relocate(pairs) {
  const moved = []
  try {
    for (const [from,to] of pairs) {
      await absent(to)
      await rename(from,to)
      moved.push([from,to])
    }
  } catch (error) {
    const failed = []
    for (const [from,to] of moved.reverse()) {
      try { await absent(from); await rename(to,from) } catch { failed.push(to) }
    }
    if (failed.length) throw Error(error.message+'，部分目录未能回滚，请保留 '+failed.join('、'))
    throw error
  }
}
