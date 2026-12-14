import css from './style.css'
const id = 'dsh-session-management'
const paths = {
  manage:'M4 4h16v12H9l-5 4z M8 8h8m-8 4h5',
  close:'M6 6l12 12M6 18 18 6', back:'M19 12H5m7-7-7 7 7 7',
  folder:'M3 6a2 2 0 0 1 2-2h5l3 3h6a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  archive:'M3 4h18v5H3z M5 9v11h14V9 M10 13h4',
  move:'M4 12h16m-6-6 6 6-6 6', import:'M12 3v12m-5-5 5 5 5-5 M4 15v5h16v-5',
  refresh:'M20 11a8 8 0 1 0-2 7 M20 4v7h-7',
  export:'M12 15V3m-5 5 5-5 5 5 M4 15v5h16v-5',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0 M15 15l6 6',
  delete:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  rename:'M4 16 16 4l4 4L8 20H4z M13 7l4 4',
  copy:'M9 9h11v12H9z M15 6V3H3v12h3', more:'M5 12h.2M12 12h.2M19 12h.2',
  restore:'M4 10a8 8 0 1 1 1 7 M4 4v6h6',
}
const labels = {import:'导入会话',move:'迁移到项目',rename:'重命名',copy:'复制到项目',export:'导出会话',delete:'永久删除',archive:'归档',restore:'取消归档'}
const formats = {codex:'Codex',opencode:'OpenCode',qoder:'Qoder CLI',dsh:'DSH 文本包',markdown:'Markdown'}
async function api(body) {
  const res = await fetch('/api/dsh-session-management',{method:'POST',headers:{'Content-Type':'application/json','X-DSH-Sessions':'1'},body:JSON.stringify(body)})
  const json = await res.json().catch(()=>({error:'请确认 DSH 服务已启动且登录有效'}))
  if (!res.ok || json.error) throw Error(json.error || '请求失败')
  return json
}
function save({data,name}) {
  const href = URL.createObjectURL(new Blob([data],{type:'application/octet-stream'}))
  const a = document.createElement('a')
  a.href = href
  a.download = name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(()=>URL.revokeObjectURL(href),60000)
}
function date(ms) {
  return new Date(ms).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})
}

window.__ModuleLoader__.load({id,factory(require){
  const React = require('react')
  const {useState,useEffect,useRef} = React
  let ctx, launch
  function Icon({name,size=16}) {
    return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={name==='more'?3.5:1.7} strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>
  }
  function Button({name,hint=labels[name],children,...props}) {
    return <button type="button" aria-label={hint} title={hint} {...props}><Icon name={name}/>{children}</button>
  }
  function Panel({close}) {
    const dialog = useRef()
    const [data,setData] = useState({projects:[],rows:[]})
    const [busy,setBusy] = useState(false)
    const [error,setError] = useState('')
    const [notice,setNotice] = useState('')
    const [filter,setFilter] = useState('all')
    const [search,setSearch] = useState('')
    const [page,setPage] = useState('')
    const [row,setRow] = useState(null)
    const [project,setProject] = useState('')
    const [title,setTitle] = useState('')
    const [confirm,setConfirm] = useState('')
    const [format,setFormat] = useState('codex')
    const [preview,setPreview] = useState(null)
    const [choices,setChoices] = useState([])
    const [drag,setDrag] = useState('')
    const pointer = useRef()
    const suppress = useRef(false)
    function start(e,r) {
      suppress.current=false
      if (busy || e.button!==0 || e.pointerType==='touch') return
      pointer.current={r,x:e.clientX,y:e.clientY}
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    function track(e,finish=false) {
      const state=pointer.current
      if (!state) return
      if (finish) pointer.current=null
      if (!state.dragging && Math.hypot(e.clientX-state.x,e.clientY-state.y)<6) return
      state.dragging=true
      const key=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-dsm-target]')?.dataset.dsmTarget
      const {r}=state
      const valid=key && key!==r.project
      setDrag(!finish && valid?key:'')
      if (finish) {
        suppress.current=true
        if (valid) choose(r.live||r.children?'copy':'move',r,key)
      }
    }
    const [created,setCreated] = useState('')
    const input = useRef()
    const source = useRef()
    const {rows,projects} = data
    const service = ()=>ctx.get('sessions')
    const projectName = r=>projects.find(w=>w.id===r.project)?.title || r.cwd
    const unlocked = row && !row.live && !row.children
    async function perform(fn) {
      if (busy) return
      setBusy(true);setError('');setNotice('');setCreated('')
      try { await fn() } catch(e){ setError(e.message) } finally {setBusy(false)}
    }
    async function reload() {
      const result = await api({action:'list'})
      await service()?.refresh?.()
      const known = service()?.list.getSnapshot().byId || {}
      for (const r of result.rows) {
        const s = known[r.id]
        r.title = s?.title || s?.displayTitle || r.id
        r.time = s?.updatedAt || r.created
      }
      result.rows.sort((a,b)=>Number(b.pinned)-Number(a.pinned) || b.time-a.time)
      setData(result)
    }
    useEffect(()=>{
      dialog.current.showModal()
      perform(reload)
      return ()=>dialog.current?.close()
    },[])
    function choose(action='',r=null,to='') {
      setError('');setNotice('');setCreated('');setPage(action);setRow(r);setTitle(r?.title || '')
      setProject(to || (projects.some(w=>w.id===filter)&&action==='import'?filter:''))
      setConfirm('');setPreview(null);setChoices([]);source.current=null
    }
    function inspect(value) {
      perform(async()=>{
        if (value instanceof File && value.size>33554432) throw Error('文件不能超过 32 MiB')
        const obj = value instanceof File ? {raw:await value.text()} : {key:value.key}
        const info = await api({action:'preview',...obj})
        source.current=obj
        setPreview(info);setTitle(info.title)
        const match = projects.find(w=>w.path===info.cwd)
        if (match && !project) setProject(match.id)
      })
    }
    function open(key) {
      const ui = ctx.get('uiWorkspace')
      if (!ui) return setError('请从 DSH 项目列表打开会话')
      ui.openSession(key);close()
    }
    function submit() {
      perform(async()=>{
        const out = await api({action:page,id:row?.id,revision:row?.revision,project,title,confirm,format,...source.current})
        if (page==='export') {save(out);setNotice('已请求下载 '+out.name);return}
        const next = page==='import'||page==='move'||page==='copy'
        choose()
        if(next){setFilter(row?.archived?'archived':project);setSearch('')}
        setNotice(out.warning || labels[page]+'成功')
        if(out.id && !row?.archived) setCreated(out.id)
        try {await reload()} catch {setError('操作已完成，请刷新会话列表')}
      })
    }
    const visible = rows.filter(r=>(filter==='archived'?r.archived:!r.archived && (filter==='all'||r.project===filter))
      && (r.title+' '+r.cwd+' '+r.id).toLowerCase().includes(search.trim().toLowerCase()))
    const nav = (key,name,icon,count)=><button key={key} title={projects.find(w=>w.id===key)?.path} className={drag===key?'over':filter===key?'active':''} onClick={()=>setFilter(key)}
      data-dsm-target={icon==='folder'?key:undefined}><Icon name={icon}/><span>{name}</span><small>{count}</small></button>
    const target = projects.find(w=>w.id===project)
    const needsProject = ['move','copy','import'].includes(page)
    const needsTitle = page==='rename'||page==='import'
    const disabled = busy || (needsProject && !target) || (needsTitle && !title.trim()) ||
      (page==='delete' && (!unlocked || confirm!==row.id.slice(-6))) || (page==='move' && !unlocked)
    return <dialog ref={dialog} className="dsm" aria-label="会话管理" onCancel={e=>{e.preventDefault();if(!busy)page?choose():close()}}>
      <header>{page && <Button name="back" hint="返回" disabled={busy} onClick={()=>choose()}/>}
        <strong>{labels[page] || (page?'会话操作':'会话管理')}</strong>
        {!page && <><Button name="refresh" hint="刷新" disabled={busy} onClick={()=>perform(reload)}/><Button name="import" className="primary" disabled={busy} onClick={()=>choose('import')}>导入会话</Button></>}
        <Button name="close" hint="关闭" disabled={busy} onClick={close}/>
      </header>
      {(error||notice||busy) && <div role="status" className={error?'status danger':'status'}>{error || (busy?'正在处理…':notice)}{created && <button onClick={()=>open(created)}>继续对话 →</button>}</div>}
      {!page ? <div className="body">
        <nav>{nav('all','全部会话','manage',rows.filter(r=>!r.archived).length)}
          {nav('archived','已归档','archive',rows.filter(r=>r.archived).length)}
          <p>项目</p>{projects.map(w=>nav(w.id,w.title,'folder',rows.filter(r=>!r.archived&&r.project===w.id).length))}
        </nav>
        <section><label className="search"><Icon name="search"/><input type="search" placeholder="搜索会话或项目路径" value={search} onChange={e=>setSearch(e.target.value)}/></label>
          <div className="list">{visible.map(r=><div className="row" key={r.id}>
            <button className="entry" disabled={busy} onPointerDown={e=>start(e,r)} onPointerMove={e=>track(e)} onPointerUp={e=>track(e,true)}
              onPointerCancel={()=>{pointer.current=null;setDrag('')}} onClick={e=>{if(!e.detail||!suppress.current)r.archived?choose('actions',r):open(r.id)}} title={r.title+'\n'+r.cwd}>
              <span>{r.title}</span><small>{r.pinned?'置顶 · ':''}{projectName(r)} · {date(r.time)}{r.live?' · 已打开':''}</small>
            </button>
            <div className="quick"><Button disabled={busy} name="rename" onClick={()=>choose('rename',r)}/><Button disabled={busy} name={r.live||r.children?'copy':'move'} onClick={()=>choose(r.live||r.children?'copy':'move',r)}/><Button disabled={busy} name="export" onClick={()=>choose('export',r)}/></div>
            <Button name="more" hint="更多操作" disabled={busy} onClick={()=>choose('actions',r)}/>
          </div>)}
          {!visible.length&&!busy&&<p className="empty">{search?'没有匹配的会话':'暂无会话'}</p>}</div>
          <footer>拖到左侧项目以迁移 · 已打开或含子会话的记录可复制</footer>
        </section>
      </div>:<form onSubmit={e=>{e.preventDefault();if(!disabled && page!=='actions')submit()}}>
        {row && <div className="summary"><b>{row.title}</b><small>{row.cwd}</small></div>}
        {page==='actions' && <div className="options">{['rename','move','copy','export',row.archived?'restore':'archive','delete'].map(k=><Button key={k} name={k} className={k==='delete'?'danger':''} onClick={()=>choose(k,row)}>{labels[k]}</Button>)}</div>}
        {page==='import' && !preview && <>
          <button className="drop" type="button" disabled={busy} onClick={()=>input.current.click()} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();if(e.dataTransfer.files[0])inspect(e.dataTransfer.files[0])}}>
            <Icon name="import" size={24}/>选择或拖入会话文件<small>JSON / JSONL · 最大 32 MiB</small>
          </button>
          <input hidden ref={input} type="file" accept=".json,.jsonl" onChange={e=>{if(e.target.files[0])inspect(e.target.files[0]);e.target.value=''}}/>
          <p>或从本机读取最近的会话</p><div className="options">{['codex','opencode','qoder'].map(k=><button type="button" key={k} disabled={busy} onClick={()=>perform(async()=>{
            setChoices([])
            const out=await api({action:'discover',format:k})
            if(!out.rows.length) throw Error('没有找到会话，请选择文件导入')
            setChoices(out.rows)
          })}>{formats[k]}</button>)}</div>
          <div className="choices">{choices.map(c=><button disabled={busy} type="button" className="entry" key={c.key} onClick={()=>inspect(c)}><span>{c.title}</span><small>{c.detail} · {date(c.time)}</small></button>)}</div>
        </>}
        {preview && <div className="summary">{preview.format} · {preview.count} 条文本消息<small>{preview.first}</small></div>}
        {needsTitle && (page!=='import'||preview) && <label>会话名称<input required maxLength={120} value={title} onChange={e=>setTitle(e.target.value)}/></label>}
        {needsProject && (page!=='import'||preview) && <label>目标项目<select value={project} onChange={e=>setProject(e.target.value)}><option value="">选择项目</option>{projects.filter(w=>page!=='move'||w.path!==row.cwd).map(w=><option key={w.id} value={w.id}>{w.title} · {w.path}</option>)}</select>
          {!projects.length && <small>请先在 DSH 侧栏添加项目。</small>}</label>}
        {page==='export' && <><label>导出格式<select value={format} onChange={e=>setFormat(e.target.value)}>{Object.keys(formats).map(k=><option key={k} value={k}>{formats[k]}</option>)}</select></label>
          <p>{{codex:'将文件放入 CODEX_HOME/sessions/年/月/日，使用 codex resume 和文件名中的 UUID 续聊。',qoder:'将 JSONL 放入 ~/.qoder/projects/ 对应项目目录，使用文件名中的 ID 恢复。',opencode:'在目标项目中执行 opencode import 文件路径。',dsh:'可用本插件重新导入。',markdown:'适合阅读和分享。'}[format]}</p></>}
        {(page==='export'||preview)&&<p>只转换用户与助手的文本。工具、推理、附件及环境指令不会转移。请留意正文中的敏感信息。</p>}
        {page==='move' && <p>目标会话将使用新项目的工作目录和新 ID。校验通过后移除原会话。项目文件和历史消息中的路径保持原样。</p>}
        {page==='copy' && <p>保留原会话，在目标目录建立独立副本。{!unlocked && '如需迁移已打开的会话，请重启 DSH 后从其他会话进入管理。'}</p>}
        {page==='archive' && <p>会话移至「已归档」，可以随时恢复。</p>}
        {page==='restore' && <p>会话将重新出现在项目列表中。</p>}
        {['delete','move'].includes(page)&&!unlocked&&<p className="danger">{row.children?'含有子会话，当前仅允许复制。':'此会话仍由 DSH 持有，请重启后从其他会话进入管理。'}</p>}
        {page==='delete'&&unlocked&&<label><p className="danger">永久删除该会话的本地日志，无法撤销。项目文件、外部源会话及独立附件不受影响。</p>
          输入会话 ID 的末 6 位「{row.id.slice(-6)}」确认<input autoComplete="off" value={confirm} onChange={e=>setConfirm(e.target.value)}/></label>}
        {page!=='actions'&&(page!=='import'||preview)&&<div className="bottom"><button type="button" disabled={busy} onClick={()=>choose()}>取消</button><button type="submit" disabled={disabled} className={page==='delete'?'remove':'primary'}>{labels[page]}</button></div>}
      </form>}
    </dialog>
  }
  function Overlay(){
    const [shown,setShown] = useState(false)
    useEffect(()=>{launch=()=>setShown(true);return ()=>{launch=null}},[])
    return <><style>{css}</style>{shown&&<Panel close={()=>setShown(false)}/>}</>
  }
  const Launcher = ()=> <Button name="manage" hint="会话管理" className="dsm-launch" onClick={()=>launch?.()}/>
  const Settings = ()=> <button className="dsm-launch" onClick={()=>launch?.()}><Icon name="manage"/>打开会话管理</button>
  return {inject:['slots'],apply(context){
    ctx=context
    function register(name,component,extra={}) {
      ctx.slots.inject(name,()=>ctx.slots.register({name,id,registrant:id,order:30,...extra},component))
    }
    register('shell.overlay',Overlay)
    register('conversation.session.header.utilities',Launcher)
    register('settings.section',Settings,{label:'会话管理'})
  }}
}})
