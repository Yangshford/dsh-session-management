import css from './style.css'
import {name as id} from '../package.json'
const paths = {
  check:'M4 12l5 5L20 6', trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15',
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
const labels = {import:'导入会话',move:'迁移会话',trash:'移入回收站',trashList:'会话回收站',rename:'重命名',copy:'复制会话',export:'导出会话',delete:'永久删除',archive:'归档',restore:'取消归档'}
const formats = {codex:'Codex',opencode:'OpenCode',qoder:'Qoder CLI',dsh:'DSH 文本包',markdown:'Markdown'}
async function api(body,signal) {
  const res = await fetch('/api/dsh-session-management',{signal,method:'POST',headers:{'Content-Type':'application/json','X-DSH-Sessions':'1'},body:JSON.stringify(body)})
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
  function Destinations({projects,group,preferred,exclude,value,change}) {
    const [query,search] = useState('')
    const groups = new Map()
    for (const w of projects) {
      if (exclude.has(w.id) || (group && group!==w.groupId)) continue
      if (![w.group,w.title,w.path].join(' ').toLowerCase().includes(query.trim().toLowerCase())) continue
      const key = w.groupId || ''
      if (!groups.has(key)) groups.set(key,[])
      groups.get(key).push(w)
    }
    const chosen = projects.find(w=>w.id===value)
    return <div className="destinations">
      <label className="search"><Icon name="search"/><input type="search" aria-label="搜索目标工作区"
        placeholder="搜索项目、文件夹或路径" value={query} onKeyDown={e=>{if(e.key==='Enter')e.preventDefault()}}
        onChange={e=>{search(e.target.value);change('')}}/></label>
      <div className="targets" role="group" aria-label="目标工作区">
        {[...groups].sort(([a],[b])=>Number(b===preferred)-Number(a===preferred)).map(([key,items])=><div key={key}>
          <div className="group">{items[0].group || '独立工作区'}</div>
          {items.map(w=><button key={w.id} type="button" className="destination" title={w.path}
            aria-pressed={w.id===value} onClick={()=>change(w.id)}>
            <Icon name="folder"/><span><b>{w.title}</b>{w.primary && <em>主目录</em>}<small>{w.path}</small></span>
            {w.id===value && <Icon name="check"/>}
          </button>)}
        </div>)}
        {!groups.size && <p>{query?'没有匹配的工作区':'没有其他可用目录，请先在 DSH 添加工作区。'}</p>}
      </div>
      {chosen && <small className="chosen">目标目录 · {chosen.path}</small>}
    </div>
  }

  function Panel({close,request}) {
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
    const [selected,select] = useState(new Set())
    const [batch,setBatch] = useState([])
    const [group,setGroup] = useState('')
    const [trash,setTrash] = useState([])
    const [progress,setProgress] = useState('')
    const [issues,setIssues] = useState([])
    const [drag,setDrag] = useState('')
    const pointer = useRef()
    const suppress = useRef(false)
    function start(e,r) {
      suppress.current=false
      if (busy || e.button!==0 || e.pointerType==='touch') return
      pointer.current={items:selected.has(r.id)?checked:[r],x:e.clientX,y:e.clientY}
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    function track(e,finish=false) {
      const state=pointer.current
      if (!state) return
      if (finish) pointer.current=null
      if (!state.dragging && Math.hypot(e.clientX-state.x,e.clientY-state.y)<6) return
      state.dragging=true
      const key=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-dsm-target]')?.dataset.dsmTarget
      const {items}=state
      const nav=dialog.current.querySelector('nav')
      const bounds=nav.getBoundingClientRect()
      if (e.clientX>=bounds.left && e.clientX<=bounds.right) {
        if (e.clientY<bounds.top+22) nav.scrollTop-=12
        if (e.clientY>bounds.bottom-22) nav.scrollTop+=12
      }
      const valid=key && items.some(item=>item.project!==key)
      setDrag(!finish && valid?key:'')
      if (finish) {
        suppress.current=true
        if (valid) perform(()=>transfer('move',key,items))
      }
    }
    const [created,setCreated] = useState('')
    const input = useRef()
    const source = useRef()
    const {projects} = data
    const [titles,setTitles] = useState({})
    const rows = data.rows.map(r=>titles[r.id]?{...r,title:titles[r.id]}:r)
    const service = ()=>ctx.get('sessions')
    const workspaces = new Map(projects.map(w=>[w.id,w]))
    const projectName = r=>{
      const w = workspaces.get(r.project)
      return w ? [w.group,w.title].filter(Boolean).join(' / ') : r.cwd
    }
    const unlocked = row && !row.live && !row.childLive
    async function perform(fn) {
      if (busy) return
      setBusy(true);setIssues([]);setError('');setNotice('');setCreated('')
      try { await fn() } catch(e){ setError(e.message) } finally {setBusy(false);setProgress('')}
    }
    // The native sidebar only requests titles for visible conversations.
    // Fetch missing projections in small groups without opening sessions.
    useEffect(()=>{
      const sessions = service()
      if (page || !sessions?.refreshProjections) return
      const missing = data.rows.filter(r=>!sessions.list.getSnapshot().byId[r.id]?.title)
      let cancelled = false
      async function loadTitles() {
        for (let i=0; i<missing.length && !cancelled; i+=6) {
          const group = missing.slice(i,i+6)
          await Promise.allSettled(group.map(r=>sessions.refreshProjections(r.id)))
          if (cancelled) return
          const known = sessions.list.getSnapshot().byId
          const extra = Object.fromEntries(group.map(r=>[r.id,known[r.id]?.title]).filter(([,title])=>title))
          if (Object.keys(extra).length) setTitles(prev=>({...prev,...extra}))
        }
      }
      loadTitles()
      return ()=>{ cancelled=true }
    },[data,page])
    async function reload(focusId) {
      const result = await api({action:'list'})
      await service()?.refresh?.()
      if (focusId) await service()?.refreshProjections?.(focusId)
      const known = service()?.list.getSnapshot().byId || {}
      for (const r of result.rows) {
        const s = known[r.id]
        r.title = s?.title || (s?.blank?'新会话':r.id)
        r.time = s?.updatedAt || r.created
      }
      result.rows.sort((a,b)=>Number(b.pinned)-Number(a.pinned) || b.time-a.time)
      result.projects.sort((a,b)=>(a.group||'￿').localeCompare(b.group||'￿','zh-CN') ||
        (a.groupId||'').localeCompare(b.groupId||'') || Number(b.primary)-Number(a.primary))
      select(new Set())
      setTitles({})
      setData(result)
      return result
    }
    useEffect(()=>{
      dialog.current.showModal()
      perform(async()=>{
        if (request.action==='trashList') {
          setPage('trashList')
          setTrash(await api({action:'trashList'}))
          return
        }
        const result = await reload(request.id)
        if (!request.id) return
        const item = result.rows.find(r=>r.id===request.id)
        if (!item) throw Error('会话已变化，请刷新后重试')
        choose(request.action,item,request.target)
        setGroup(request.group || '')
      })
      return ()=>dialog.current?.close()
    },[])
    function choose(action='',r=null,to='',items=r?[r]:[]) {
      setIssues([]);setBatch(items);setGroup('')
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
    async function transfer(action=page,destination=project,items=batch) {
      const ready = eligibleFor(action,destination,items)
      if (!ready.length) throw Error('已打开的会话或子会话暂时无法迁移')
      const failures = [], warnings = []
      let last
      for (const [index,item] of ready.entries()) {
        setProgress('正在处理 '+(index+1)+' / '+ready.length)
        try {
          last = await api({action,id:item.id,revision:item.revision,tree:item.tree,project:destination,title:item.title})
          if (last.warning) warnings.push(item.title+' · '+last.warning)
        } catch(e) { failures.push(item.title+' · '+e.message) }
      }
      choose()
      setIssues([...failures,...warnings])
      const skipped = items.length-ready.length
      setNotice(labels[action]+'成功 '+(ready.length-failures.length)+' 条'+
        (skipped?'，跳过 '+skipped+' 条':'')+(failures.length?'，失败 '+failures.length+' 条':''))
      if (last?.id && items.length===1 && !items[0].archived) setCreated(last.id)
      if (action!=='trash' && !failures.length) {setFilter(items.every(r=>r.archived)?'archived':destination);setSearch('')}
      try {await reload()} catch {setError('操作已结束，请刷新会话列表')}
    }
    function recover(key) {
      perform(async()=>{
        await api({action:'recover',key})
        setTrash(await api({action:'trashList'}))
        await reload()
        setNotice('已恢复到原工作区')
      })
    }
    function submit() {
      perform(async()=>{
        if (transferring) return transfer()
        const out = await api({action:page,id:row?.id,revision:row?.revision,tree:row?.tree,project,title,confirm,format,...source.current})
        if (page==='export') {save(out);setNotice('已请求下载 '+out.name);return}
        choose()
        if(page==='import'){setFilter(project);setSearch('')}
        setNotice(out.warning || labels[page]+'成功')
        if(out.id && !row?.archived) setCreated(out.id)
        try {await reload()} catch {setError('操作已完成，请刷新会话列表')}
      })
    }
    const visible = rows.filter(r=>(filter==='archived'?r.archived:!r.archived && (filter==='all'||r.project===filter))
      && (r.title+' '+projectName(r)+' '+r.cwd+' '+r.id).toLowerCase().includes(search.trim().toLowerCase()))
    const checked = visible.filter(r=>selected.has(r.id))
    const transferring = ['move','copy','trash'].includes(page)
    const movable = batch.filter(r=>!r.live && !r.childLive)
    function eligibleFor(action,target,items) {
      return action==='copy'?items:items.filter(r=>!r.live && !r.childLive &&
        (action!=='move'||!target||r.project!==target))
    }
    const eligible = eligibleFor(page,project,batch)
    const descendants = (page==='delete'?[row]:eligible).reduce((count,r)=>count+(r?.children || 0),0)
    const occupied = row?.childLive?'子会话仍由 DSH 占用，暂时无法整组操作。':'DSH 仍占用此会话，请重启后从其他会话进入管理。'
    const eligibleIds = new Set(eligible.map(item=>item.id))
    const exclude = new Set(page==='move' && movable.length && movable.every(r=>r.project===movable[0].project)
      ? [movable[0].project] : [])
    function toggle(r) {
      const next = new Set(selected)
      if (next.has(r.id)) next.delete(r.id)
      else next.add(r.id)
      select(next)
    }
    const nav = (key,name,icon,count)=><button key={key} title={projects.find(w=>w.id===key)?.path} className={drag===key?'over':filter===key?'active':''} onClick={()=>{setFilter(key);select(new Set())}}
      data-dsm-target={icon==='folder'?key:undefined}><Icon name={icon}/><span>{name}</span><small>{count}</small></button>
    const target = projects.find(w=>w.id===project)
    const needsProject = ['move','copy','import'].includes(page)
    const needsTitle = page==='rename'||page==='import'
    const disabled = busy || (needsProject && !target) || (needsTitle && !title.trim()) ||
      (page==='delete' && (!unlocked || confirm!==row.id.slice(-6))) || (transferring && !eligible.length)
    function back() {
      if (page==='trashList' || (request.id && page)) close()
      else if (page) choose()
      else close()
    }
    return <dialog ref={dialog} className={transferring?"dsm transfer":"dsm"} aria-label="会话管理" onCancel={e=>{e.preventDefault();if(!busy)back()}}>
      <header>{page && page!=='trashList' && !request.id && <Button name="back" hint="返回" disabled={busy} onClick={()=>choose()}/>}
        <strong>{labels[page] || (page?'会话操作':'会话管理')}</strong>
        {!page && <><Button name="refresh" hint="刷新" disabled={busy} onClick={()=>perform(reload)}/><Button name="import" className="primary" disabled={busy} onClick={()=>choose('import')}>导入会话</Button></>}
        <Button name="close" hint="关闭" disabled={busy} onClick={close}/>
      </header>
      {(error||notice||busy) && <div role="status" className={error?'status danger':'status'}>{error || (busy?(progress||'正在处理…'):notice)}{created && <button onClick={()=>open(created)}>继续对话 →</button>}</div>}
      {!!issues.length && <div className="issues" role="alert">{issues.map((message,i)=><div key={i}>{message}</div>)}</div>}
      {page==='trashList' ? <div className="bin">
        <p>恢复到原工作区。迁移时创建的目标副本会保留。</p>
        {!busy && !trash.length && !error && <p className="empty">回收站为空</p>}
        {trash.map(item=><div className="row" key={item.key}>
          <div className="entry"><span>{item.title}</span><small title={item.cwd}>{date(item.time)}{item.children?.length?' · 含 '+item.children.length+' 条子会话':''} · {item.cwd}</small></div>
          <Button name="restore" hint="恢复会话" disabled={busy} onClick={()=>recover(item.key)}>恢复</Button>
        </div>)}
      </div> : !page ? <div className="body">
        <nav>{nav('all','全部会话','manage',rows.filter(r=>!r.archived).length)}
          {nav('archived','已归档','archive',rows.filter(r=>r.archived).length)}
          {projects.map((w,i)=><React.Fragment key={w.id}>
            {(!i || w.groupId!==projects[i-1].groupId) && <p>{w.group || '独立工作区'}</p>}
            {nav(w.id,w.title,'folder',rows.filter(r=>!r.archived&&r.project===w.id).length)}
          </React.Fragment>)}
        </nav>
        <section><label className="search"><Icon name="search"/><input type="search" placeholder="搜索会话或项目路径" value={search} onChange={e=>{setSearch(e.target.value);select(new Set())}}/></label>
          {!!visible.length && <div className="batch">
            <label><input type="checkbox" disabled={busy} checked={checked.length===visible.length}
              onChange={e=>select(new Set(e.target.checked?visible.map(r=>r.id):[]))}/>全选</label>
            <small>{checked.length?'已选 '+checked.length+' 条':'共 '+visible.length+' 条'}</small>
            {!!checked.length && <>
              <Button name="move" hint="批量迁移" disabled={busy} onClick={()=>choose('move',null,'',checked)}>迁移</Button>
              <Button name="trash" hint="批量删除" className="danger" disabled={busy} onClick={()=>choose('trash',null,'',checked)}>删除</Button>
            </>}
          </div>}
          <div className="list">{visible.map(r=><div className="row" data-checked={selected.has(r.id)} key={r.id}>
            <input type="checkbox" aria-label={'选择 '+r.title} disabled={busy} checked={selected.has(r.id)} onChange={()=>toggle(r)}/>
            <button className="entry" disabled={busy} onPointerDown={e=>start(e,r)} onPointerMove={e=>track(e)} onPointerUp={e=>track(e,true)}
              onPointerCancel={()=>{pointer.current=null;setDrag('')}} onClick={e=>{if(!e.detail||!suppress.current)r.archived?choose('actions',r):open(r.id)}} title={r.title+'\n'+r.cwd}>
              <span>{r.title}</span><small>{r.pinned?'置顶 · ':''}{projectName(r)} · {date(r.time)}{r.children?' · '+r.children+' 条子会话':''}{r.live?' · 已打开':r.childLive?' · 子会话已打开':''}</small>
            </button>
            <div className="quick"><Button disabled={busy} name="rename" onClick={()=>choose('rename',r)}/><Button disabled={busy} name={r.live||r.childLive?'copy':'move'} onClick={()=>choose(r.live||r.childLive?'copy':'move',r)}/><Button disabled={busy} name="export" onClick={()=>choose('export',r)}/></div>
            <Button name="more" hint="更多操作" disabled={busy} onClick={()=>choose('actions',r)}/>
          </div>)}
          {!visible.length&&!busy&&<p className="empty">{search?'没有匹配的会话':'暂无会话'}</p>}</div>
          <footer>拖到左侧文件夹以迁移 · 子会话随主会话一起迁移</footer>
        </section>
      </div>:<form onSubmit={e=>{e.preventDefault();if(!disabled && page!=='actions')submit()}}>
        {transferring && !row && <details className="summary"><summary>已选择 {batch.length} 条会话 · 将处理 {eligible.length} 条</summary>
          {batch.map(r=><small key={r.id}>{r.title} · {projectName(r)}{r.children?' · 含 '+r.children+' 条子会话':''}{!eligibleIds.has(r.id)?' · 跳过':''}</small>)}
        </details>}
        {row && <div className="summary"><b>{row.title}</b><small>{row.cwd}</small></div>}
        {page==='actions' && <div className="options">{['rename','move','copy','export',row.archived?'restore':'archive','trash','delete'].map(k=><Button key={k} name={k} className={k==='delete'?'danger':''} onClick={()=>choose(k,row)}>{labels[k]}</Button>)}</div>}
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
        {needsProject && (page!=='import'||preview) && (page!=='move'||!!movable.length) &&
          <Destinations key={page} projects={projects} group={group} preferred={workspaces.get(batch[0]?.project)?.groupId} exclude={exclude} value={project} change={setProject}/>}
        {page==='export' && <><label>导出格式<select value={format} onChange={e=>setFormat(e.target.value)}>{Object.keys(formats).map(k=><option key={k} value={k}>{formats[k]}</option>)}</select></label>
          <p>{{codex:'将文件放入 CODEX_HOME/sessions/年/月/日，使用 codex resume 和文件名中的 UUID 续聊。',qoder:'将 JSONL 放入 ~/.qoder/projects/ 对应项目目录，使用文件名中的 ID 恢复。',opencode:'在目标项目中执行 opencode import 文件路径。',dsh:'可用本插件重新导入。',markdown:'适合阅读和分享。'}[format]}</p></>}
        {(page==='export'||preview)&&<p>只转换用户与助手的文本。工具、推理、附件及环境指令不会转移。请留意正文中的敏感信息。</p>}
        {(transferring||page==='delete') && descendants>0 &&
          <p className={['trash','delete'].includes(page)?'danger':''}>所有层级的 {descendants} 条子会话将一并{{move:'迁移',copy:'复制',trash:'移入回收站',delete:'永久删除'}[page]}。</p>}
        {page==='move' && !!movable.length && <p>迁移使用新 ID。核对副本后，原记录移入回收站，项目文件保持原位。</p>}
        {page==='trash' && <p>删除的会话可从「设置 → 会话管理 → 会话回收站」恢复，磁盘上的项目文件会保留。</p>}
        {['move','trash'].includes(page) && eligible.length<batch.length && <p className="danger">
          {row ? occupied :
            '跳过 '+(batch.length-eligible.length)+' 条主会话或子会话已打开、或已在目标目录的记录。'}
          {page==='move' && movable.length<batch.length && <button type="button" disabled={busy}
            onClick={()=>choose('copy',row,project,batch)}>改为复制</button>}
        </p>}
        {page==='copy' && <p>保留原会话，在目标目录建立独立副本。</p>}
        {page==='archive' && <p>会话移至「已归档」，可以随时恢复。</p>}
        {page==='restore' && <p>会话将重新出现在项目列表中。</p>}
        {page==='delete'&&!unlocked&&<p className="danger">{occupied}</p>}
        {page==='delete'&&unlocked&&<label><p className="danger">永久删除该会话的本地日志，无法撤销。项目文件、外部源会话及独立附件不受影响。</p>
          输入会话 ID 的末 6 位「{row.id.slice(-6)}」确认<input autoComplete="off" value={confirm} onChange={e=>setConfirm(e.target.value)}/></label>}
        {page!=='actions'&&(page!=='import'||preview)&&<div className="bottom"><button type="button" disabled={busy} onClick={back}>取消</button><button type="submit" disabled={disabled} className={['delete','trash'].includes(page)?'remove':'primary'}>{labels[page]}{batch.length>1?' · '+eligible.length:''}</button></div>}
      </form>}
    </dialog>
  }
  // Sidebar commands bypass the batch manager. The server still requires the
  // revision and tree fingerprint and owns all lock and activity checks.
  const pending = new Set()
  async function direct({action,id,target,from,title,key},notify) {
    const token = key || id
    if (pending.has(token)) return
    pending.add(token)
    const verb = {move:'迁移',copy:'复制',trash:'移入回收站',recover:'恢复'}[action]
    const timer = setTimeout(()=>notify({text:'正在'+verb+'…',pending:true}),350)
    try {
      let out, text
      if (action==='recover') {
        out = await api({action,key})
        text = '已恢复到原工作区'
      } else {
        const {rows,projects} = await api({action:'list'})
        const item = rows.find(r=>r.id===id)
        if (!item || (from && from!==item.project)) throw Error('会话归属已变化，请刷新后重试')
        const dest = projects.find(p=>p.id===target)
        if (action!=='trash' && !dest) throw Error('目标工作区已不可用')
        if (action==='move' && item.project===target) throw Error('会话已在此工作区')
        out = await api({action,id,project:target,title,revision:item.revision,tree:item.tree})
        text = action==='trash'?'已移入回收站':(action==='move'?'已迁移到「':'已复制到「')+dest.title+'」'
        if (item.children) text += ' · 含 '+item.children+' 条子会话'
      }
      let detail = out.warning
      try { await ctx.get('sessions')?.refresh?.() }
      catch { detail = [detail,'列表刷新失败，请手动刷新'].filter(Boolean).join(' · ') }
      notify({text,detail,recover:out.key,action})
    } catch(e) {
      const reason = e.message || '请稍后重试'
      notify({text:verb+'失败'+(reason.length>72?'':' · '+reason),error:true,detail:reason.length>72?reason:null})
    } finally { clearTimeout(timer); pending.delete(token) }
  }

  function Overlay(){
    const [request,setRequest] = useState(null)
    const [notice,notify] = useState(null)
    function report(value) {
      const menus = ctx.get('contextMenus')
      if (!menus?.notify || value.pending || value.detail) return notify(value)
      notify(null)
      const recovery = value.recover ? {
        label:value.action==='move'?'恢复原会话':'撤销',
        failureLabel:'恢复失败，请从会话回收站重试',
        run:()=>direct({action:'recover',key:value.recover},report),
      } : undefined
      try { menus.notify(value.text,!value.error,recovery) }
      catch { notify(value) }
    }
    useEffect(()=>{
      launch=(value={})=>{
        if (value.id && (value.action==='trash' || (value.target && ['move','copy'].includes(value.action)))) {
          return direct(value,report)
        }
        setRequest(value)
      }
      return ()=>{launch=null}
    },[])
    useEffect(()=>{
      if (!notice || notice.pending || notice.detail) return
      const timer=setTimeout(()=>notify(null),notice.recover||notice.error?7500:3500)
      return ()=>clearTimeout(timer)
    },[notice])
    return <><style>{css}</style>{request&&<Panel request={request} close={()=>setRequest(null)}/>}
      {notice && <div className="dsm-toast" role={notice.error?'alert':'status'}>
        <div><span>{notice.text}</span>
          {notice.detail && <details key={notice.detail}><summary>查看详情</summary>{notice.detail}</details>}
        </div>
        {notice.recover && <button type="button" title={notice.action==='move'?'恢复原会话，保留目标副本':'撤销移入回收站'}
          onClick={()=>{notify(null);direct({action:'recover',key:notice.recover},notify)}}>
          {notice.action==='move'?'恢复原会话':'撤销'}</button>}
        <Button name="close" hint="关闭提示" onClick={()=>notify(null)}/>
      </div>}
    </>
  }
  const Launcher = ()=> <Button name="manage" hint="会话管理" className="dsm-launch" onClick={()=>launch?.()}/>
  const Settings = ()=> <div className="dsm-settings"><h2>会话管理</h2>
    {[['manage','打开会话管理','导入、导出或批量整理会话'],['trash','会话回收站','恢复已删除或迁移前的会话']].map(([icon,label,hint])=>
      <button type="button" aria-label={label} key={icon} className="dsm-launch" onClick={()=>launch?.(icon==='trash'?{action:'trashList'}:{})}>
        <Icon name={icon} size={19}/><span>{label}<small>{hint}</small></span><Icon name="move"/>
      </button>)}
  </div>
  return {inject:['slots'],apply(context){
    ctx=context
    ctx.provide('sessionManagement',{open:request=>launch?.(request)})
    ctx.inject(['contextMenus'], scope=>scope.effect(()=>scope.contextMenus.register({
      id:'dsm.transfer', target:'session', order:400,
      async resolve({sessionId,displayTitle},signal) {
        // Opening a context menu shouldn't scan every stored conversation.
        const {projects,project} = await api({action:'destinations',id:sessionId},signal)
        if (signal?.aborted) return []
        const run = (action,target)=>launch?.({action,target,id:sessionId,title:displayTitle,from:project})
        const destinations = (action,label)=>{
          const choices = projects.filter(w=>action==='copy'||w.id!==project)
          const children = choices.map(w=>{
            const name = [w.group,w.title].filter(Boolean).join(' / ')
            const duplicate = choices.some(other=>other.id!==w.id && other.title===w.title && other.group===w.group)
            return {id:'dsm.'+action+'.'+w.id,label:duplicate?name+' · '+w.path:name,run:()=>run(action,w.id)}
          })
          return {id:'dsm.'+action,label,children,disabled:!children.length,separatorBefore:action==='copy'}
        }
        return [destinations('copy','复制到工作区'),destinations('move','迁移到工作区'),
          {id:'dsm.trash',label:'移入回收站',danger:true,run:()=>run('trash')}]
      },
    })))
    function register(name,component,extra={}) {
      ctx.slots.inject(name,()=>ctx.slots.register({name,id,registrant:id,order:30,...extra},component))
    }
    register('shell.overlay',Overlay)
    register('conversation.session.header.utilities',Launcher)
    register('settings.section',Settings,{label:()=> '会话管理'})
  }}
}})
