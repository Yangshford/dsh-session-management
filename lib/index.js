import manifest from '../package.json' with { type: 'json' }
import { manager } from './manager.js'
import { limit } from './formats.js'
import { catalog } from './sources.js'

export const name = manifest.name
export const inject = ['webServer','workspaceRegistry','sessionPersistence','sessionData','sessions','sessionTitle']

export function endpoint(dispatch) {
  return async (req,res,peer)=>{
    const reply = (status,value)=>{
      res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
      res.end(JSON.stringify(value))
    }
    if (peer?.principal?.kind !== 'owner' || req.method !== 'POST' ||
        req.headers['x-dsh-sessions'] !== '1' || !/^application\/json\b/.test(req.headers['content-type'] || '') ||
        (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin'))
      return reply(403,{error:'仅限已登录的 DSH 所有者使用'})
    try {
      if (req.headers.origin && new URL(req.headers.origin).host !== req.headers.host)
        return reply(403,{error:'请求来源不匹配'})
      let size = 0
      const chunks = []
      for await (const part of req) {
        size += part.length
        if (size > 2*limit+8192) return reply(413,{error:'请求过大'})
        chunks.push(part)
      }
      let body
      try {body = JSON.parse(Buffer.concat(chunks).toString('utf8'))} catch { throw Error('无效请求') }
      return reply(200,await dispatch(body))
    } catch (e) {
      return reply(400,{error:e.message || '操作失败'})
    }
  }
}

export function apply(ctx) {
  const act = manager(ctx)
  const local = catalog()
  ctx.effect(()=>ctx.webServer.register({
    kind:'exact',path:'/api/dsh-session-management',auth:'required',
    handler:endpoint(async body=>{
      if (body.action === 'discover') return local.list(body.format)
      if (body.key && ['preview','import'].includes(body.action)) body.raw = await local.read(body.key)
      return act(body)
    })
  }))
}
