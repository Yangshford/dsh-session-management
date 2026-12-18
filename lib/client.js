(() => {
  // src/style.css
  var style_default = ".dsm,.dsm-launch,.dsm-toast {\n  --ink:var(--dsw-alias-label-primary, light-dark(#24262a,#efeff0));\n  --muted:var(--dsw-alias-label-secondary, light-dark(#71757e,#aaaeb7));\n  --line:var(--dsw-alias-border-l4, light-dark(#e6e7eb,#3c3d41));\n  --hover:var(--dsw-alias-interactive-bg-hover,light-dark(#f1f2f5,#353639));\n  --accent:var(--dsw-alias-state-business-primary,#4d6bfe);\n  --red:var(--dsw-alias-state-error-primary,#d74141);\n  color:var(--ink);font:inherit;font-size:14px;line-height:1.5;\n  -webkit-app-region:no-drag;\n}\n.dsm{width:min(820px,94vw);height:min(558px,85vh);padding:0;border:1px solid var(--line);border-radius:18px;background:var(--dsw-alias-bg-layer-3,light-dark(white,#212224));box-shadow:0 20px 70px #0002;margin:auto;overflow:hidden}\n.dsm[open]{display:flex;flex-direction:column}\n.dsm::backdrop{background:#10162850}\n.dsm *{box-sizing:border-box}\n.dsm button,.dsm-launch{display:inline-flex;align-items:center;justify-content:center;gap:7px;font:inherit;color:inherit;cursor:pointer;background:transparent;border:0;border-radius:var(--dsw-radius-md,8px);padding:7px;min-height:30px;transition:background .12s}\n.dsm button:hover:not(:disabled),.dsm-launch:hover,.dsm .row:hover,.dsm .row:focus-within{background:var(--hover)}\n.dsm .row:hover button:hover{background:color-mix(in srgb,var(--ink) 8%,transparent)}\n.dsm svg{flex:none}\n.dsm button:disabled{cursor:default;opacity:.45}\n.dsm :focus-visible,.dsm-launch:focus-visible,.dsm .search:focus-within{outline:2px solid var(--accent);outline-offset:-2px}\n.dsm header,.dsm .bottom,.dsm .options,.dsm .body,.dsm .search,.dsm .row,.dsm .status{display:flex;align-items:center;gap:8px}\n.dsm header{padding:14px 18px 14px 22px;border-bottom:1px solid var(--line)}\n.dsm strong{flex:1;font-weight:600;font-size:16px}\n.dsm .primary,.dsm .remove{background:light-dark(#3859d8,#88b1ff);color:light-dark(white,#101c34);padding:7px 14px;font-weight:500}\n.dsm .remove{background:light-dark(#b83232,#ffa3a3);color:light-dark(white,#390e0e)}\n.dsm button.primary:hover:not(:disabled){background:light-dark(#294aca,#a4c3ff)}\n.dsm button.remove:hover:not(:disabled){background:light-dark(#a62727,#ffb8b8)}\n.dsm .body{flex:1;align-items:stretch;min-height:0;gap:0}\n.dsm nav{background:var(--dsw-specific-sidebar-fill,light-dark(#f8f9fb,#1e1f21));width:27%;padding:14px 10px;overflow:auto;border-right:1px solid var(--line)}\n.dsm nav button{display:flex;width:100%;padding:9px 11px;gap:9px;text-align:left;margin-bottom:3px}\n.dsm nav span{flex:1}\n.dsm nav .active,.dsm nav .over{background:color-mix(in srgb,var(--accent) 10%,transparent);color:var(--accent)}\n.dsm nav .over{outline:1px dashed var(--accent)}\n.dsm nav p{font-size:12px;margin:21px 10px 7px}\n.dsm section{min-width:0;flex:1;display:flex;flex-direction:column;padding:16px 14px 0}\n.dsm .search,.dsm input:not([hidden],[type=checkbox]),.dsm select{color:inherit;background:transparent;padding:9px 12px;border:1px solid var(--line);border-radius:10px;width:100%;font:inherit}\n.dsm select option{background:var(--dsw-alias-bg-layer-3,Canvas);color:var(--ink)}\n.dsm .search{color:var(--muted);padding:8px 11px;margin-bottom:10px}\n.dsm .search input:not([hidden]){padding:0;border:0;outline:0;color:var(--ink)}\n.dsm .list{flex:1;min-height:0;overflow:auto}\n.dsm .row{border-radius:10px;padding:2px 6px 2px 0;gap:0}\n.dsm .row .entry:active{cursor:grabbing;user-select:none;background:var(--hover)}\n.dsm .entry{flex:1;display:flex;flex-direction:column;min-width:0;align-items:stretch;text-align:left;gap:3px;padding:9px 10px}\n.dsm .entry span,.dsm nav span,.dsm .entry small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.dsm small,.dsm footer,.dsm p{color:var(--muted);font-size:13px}\n.dsm footer,.dsm small{font-size:12px}\n.dsm footer{padding:11px;border-top:1px solid var(--line)}\n.dsm .quick{display:flex;opacity:0}\n.dsm .row:hover .quick,.dsm .row:focus-within .quick{opacity:1}\n.dsm form{overflow:auto;width:min(100%,570px);padding:26px;margin:0 auto}\n.dsm form label,.dsm .summary,.dsm .drop{display:flex;flex-direction:column;gap:8px;margin-bottom:18px;overflow-wrap:anywhere}\n.dsm .summary{padding:14px 16px;background:var(--hover);border-radius:12px;white-space:pre-wrap}\n.dsm .bottom{justify-content:flex-end;margin-top:28px}\n.dsm .options{flex-wrap:wrap;gap:10px}\n.dsm .options button,.dsm .bottom button:not([type=submit]){border:1px solid var(--line);padding:9px 16px}\n.dsm .options button{flex:1 0 29%}\n.dsm .choices{margin-top:12px}\n.dsm .choices button{width:100%}\n.dsm .drop{width:100%;padding:32px 12px;color:var(--accent);border:1px dashed var(--line);background:color-mix(in srgb,var(--accent) 4%,transparent)}\n.dsm .status{font-size:13px;padding:9px 20px;overflow-wrap:anywhere;background:var(--hover)}\n.dsm .status button{color:var(--accent)}\n.dsm .danger{color:light-dark(#b83232,#ff9f9f)}\n.dsm .empty{text-align:center;margin-top:20%}\n@media(max-width:650px){\n  .dsm .body{flex-direction:column}\n  .dsm nav{display:flex;flex:none;width:100%;padding:5px;gap:5px;border:none}\n  .dsm nav button{max-width:190px;flex:none;width:auto;margin:0}\n  .dsm nav p,.dsm .quick,.dsm footer{display:none}\n  .dsm section{min-height:0;padding:10px}\n  .dsm header{padding:11px;gap:3px}\n  .dsm .options button{flex-basis:42%}\n}\n\n.dsm-settings{max-width:720px;margin:auto;padding:20px}\n.dsm-settings h2{font-size:20px}\n.dsm-settings .dsm-launch{display:flex;width:100%;border:1px solid var(--line);margin:10px 0;padding:14px 16px;gap:14px;text-align:left;border-radius:12px}\n.dsm-settings .dsm-launch span{flex:1;min-width:0;font-weight:550}\n.dsm-settings .dsm-launch small{display:block;color:var(--muted);font-weight:400;font-size:12px;margin-top:3px}\n.dsm-settings .dsm-launch svg{flex:none;color:var(--muted)}\n.dsm-toast{position:fixed;bottom:26px;left:50%;transform:translateX(-50%);z-index:10000;max-width:min(520px,92vw);box-sizing:border-box;background:var(--dsw-alias-bg-layer-3,light-dark(white,#323337));border:1px solid var(--line);border-radius:13px;box-shadow:0 5px 24px #0002;display:flex;align-items:center;gap:12px;padding:9px 10px 9px 16px;font-size:13px;pointer-events:auto}\n.dsm-toast>div{min-width:0;overflow-wrap:anywhere}\n.dsm-toast[role=alert] span{color:light-dark(#b83232,#ffabab)}\n.dsm-toast button{display:flex;align-items:center;background:none;color:var(--accent);font:inherit;font-weight:550;cursor:pointer;border:0;padding:4px;flex:none}\n.dsm-toast button:last-child{color:var(--muted)}\n.dsm-toast details{font-size:12px;color:var(--muted);overflow:auto;max-height:26vh}\n.dsm-toast summary{cursor:pointer;padding:3px 0}\n.dsm .batch,.dsm .batch label{display:flex;align-items:center;gap:6px;font-size:13px}\n.dsm .batch{min-height:38px;margin:0 0 5px;border-bottom:1px solid var(--line)}\n.dsm .batch small{flex:1}\n.dsm .batch label{cursor:pointer}\n.dsm input[type=checkbox]{appearance:auto;flex:none;width:15px;height:15px;margin:0 2px 0 9px;accent-color:var(--accent);cursor:pointer}\n.dsm .row[data-checked=true],.dsm .destination[aria-pressed=true]{background:color-mix(in srgb,var(--accent) 10%,transparent)}\n.dsm .issues{flex:none;overflow:auto;max-height:95px;font-size:12px;padding:8px 20px;color:var(--red);overflow-wrap:anywhere}\n.dsm .bin{overflow:auto;padding:6px 22px 20px}\n.dsm .bin .row+.row{border-top:1px solid var(--line)}\n.dsm .bin button,.dsm .danger button{color:var(--accent)}\n.dsm form{padding:18px 22px 0;flex:1}\n.dsm form .summary{padding:10px 14px;gap:3px;margin-bottom:12px}\n.dsm details.summary{display:block;max-height:110px;overflow:auto}\n.dsm summary{cursor:pointer}\n.dsm details small{display:block}\n.dsm .destinations .search{flex-direction:row;margin:0;border:0;border-radius:0;border-bottom:1px solid var(--line)}\n.dsm .destinations{overflow:hidden;border:1px solid var(--line);border-radius:12px}\n.dsm .targets{max-height:clamp(124px,24vh,210px);padding:4px 6px;overflow:auto;scrollbar-width:thin}\n.dsm .group,.dsm .targets p{padding:5px 9px;font-size:12px;color:var(--muted)}\n.dsm .destination{width:100%;text-align:left;gap:12px;padding:7px 11px;font-size:13px}\n.dsm .destination b{font-weight:550}\n.dsm .destination em{font-size:11px;font-style:normal;color:var(--muted);margin-left:8px}\n.dsm .destination span{flex:1;min-width:0;overflow-wrap:anywhere}\n.dsm .destination small{display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;direction:rtl;text-align:left;unicode-bidi:plaintext}\n.dsm .destination[aria-pressed=true],.dsm .chosen{color:var(--accent)}\n.dsm .chosen{display:block;border-top:1px solid var(--line);padding:8px 14px;overflow-wrap:anywhere}\n.dsm .bottom{position:sticky;bottom:0;background:var(--dsw-alias-bg-layer-3,light-dark(white,#212224));margin-top:10px;padding:12px 0;border-top:1px solid var(--line)}\n.dsm .status,.dsm header,.dsm .batch{flex:none}\n.dsm nav p{overflow-wrap:anywhere}\n@media(max-width:650px){\n  .dsm .batch button{gap:3px;padding:5px}\n  .dsm form{padding:12px 14px 0}\n  .dsm .batch{gap:3px}\n}\n\n.dsm.transfer{width:min(570px,94vw);height:fit-content;max-height:90dvh}\n.dsm.transfer form{flex:0 1 auto}\n.dsm .targets .group{font-weight:600}\n.dsm .row .entry{user-select:none}\n";

  // package.json
  var name = "@yangyuchen/dsh-session-management";

  // src/client.jsx
  var paths = {
    check: "M4 12l5 5L20 6",
    trash: "M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15",
    manage: "M4 4h16v12H9l-5 4z M8 8h8m-8 4h5",
    close: "M6 6l12 12M6 18 18 6",
    back: "M19 12H5m7-7-7 7 7 7",
    folder: "M3 6a2 2 0 0 1 2-2h5l3 3h6a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
    archive: "M3 4h18v5H3z M5 9v11h14V9 M10 13h4",
    move: "M4 12h16m-6-6 6 6-6 6",
    import: "M12 3v12m-5-5 5 5 5-5 M4 15v5h16v-5",
    refresh: "M20 11a8 8 0 1 0-2 7 M20 4v7h-7",
    export: "M12 15V3m-5 5 5-5 5 5 M4 15v5h16v-5",
    search: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0 M15 15l6 6",
    delete: "M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7",
    rename: "M4 16 16 4l4 4L8 20H4z M13 7l4 4",
    copy: "M9 9h11v12H9z M15 6V3H3v12h3",
    more: "M5 12h.2M12 12h.2M19 12h.2",
    restore: "M4 10a8 8 0 1 1 1 7 M4 4v6h6"
  };
  var labels = { import: "导入会话", move: "迁移会话", trash: "移入回收站", trashList: "会话回收站", rename: "重命名", copy: "复制会话", export: "导出会话", delete: "永久删除", archive: "归档", restore: "取消归档" };
  var formats = { codex: "Codex", opencode: "OpenCode", qoder: "Qoder CLI", dsh: "DSH 文本包", markdown: "Markdown" };
  async function api(body, signal) {
    const res = await fetch("/api/dsh-session-management", { signal, method: "POST", headers: { "Content-Type": "application/json", "X-DSH-Sessions": "1" }, body: JSON.stringify(body) });
    const json = await res.json().catch(() => ({ error: "请确认 DSH 服务已启动且登录有效" }));
    if (!res.ok || json.error) throw Error(json.error || "请求失败");
    return json;
  }
  function save({ data, name: name2 }) {
    const href = URL.createObjectURL(new Blob([data], { type: "application/octet-stream" }));
    const a = document.createElement("a");
    a.href = href;
    a.download = name2;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(href), 6e4);
  }
  function date(ms) {
    return new Date(ms).toLocaleString("zh-CN", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" });
  }
  window.__ModuleLoader__.load({ id: name, factory(require2) {
    const React = require2("react");
    const { useState, useEffect, useRef } = React;
    let ctx, launch;
    function Icon({ name: name2, size = 16 }) {
      return /* @__PURE__ */ React.createElement("svg", { "aria-hidden": "true", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: name2 === "more" ? 3.5 : 1.7, strokeLinecap: "round", strokeLinejoin: "round" }, /* @__PURE__ */ React.createElement("path", { d: paths[name2] }));
    }
    function Button({ name: name2, hint = labels[name2], children, ...props }) {
      return /* @__PURE__ */ React.createElement("button", { type: "button", "aria-label": hint, title: hint, ...props }, /* @__PURE__ */ React.createElement(Icon, { name: name2 }), children);
    }
    function Destinations({ projects, group, preferred, exclude, value, change }) {
      const [query, search] = useState("");
      const groups = /* @__PURE__ */ new Map();
      for (const w of projects) {
        if (exclude.has(w.id) || group && group !== w.groupId) continue;
        if (![w.group, w.title, w.path].join(" ").toLowerCase().includes(query.trim().toLowerCase())) continue;
        const key = w.groupId || "";
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(w);
      }
      const chosen = projects.find((w) => w.id === value);
      return /* @__PURE__ */ React.createElement("div", { className: "destinations" }, /* @__PURE__ */ React.createElement("label", { className: "search" }, /* @__PURE__ */ React.createElement(Icon, { name: "search" }), /* @__PURE__ */ React.createElement(
        "input",
        {
          type: "search",
          "aria-label": "搜索目标工作区",
          placeholder: "搜索项目、文件夹或路径",
          value: query,
          onKeyDown: (e) => {
            if (e.key === "Enter") e.preventDefault();
          },
          onChange: (e) => {
            search(e.target.value);
            change("");
          }
        }
      )), /* @__PURE__ */ React.createElement("div", { className: "targets", role: "group", "aria-label": "目标工作区" }, [...groups].sort(([a], [b]) => Number(b === preferred) - Number(a === preferred)).map(([key, items]) => /* @__PURE__ */ React.createElement("div", { key }, /* @__PURE__ */ React.createElement("div", { className: "group" }, items[0].group || "独立工作区"), items.map((w) => /* @__PURE__ */ React.createElement(
        "button",
        {
          key: w.id,
          type: "button",
          className: "destination",
          title: w.path,
          "aria-pressed": w.id === value,
          onClick: () => change(w.id)
        },
        /* @__PURE__ */ React.createElement(Icon, { name: "folder" }),
        /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("b", null, w.title), w.primary && /* @__PURE__ */ React.createElement("em", null, "主目录"), /* @__PURE__ */ React.createElement("small", null, w.path)),
        w.id === value && /* @__PURE__ */ React.createElement(Icon, { name: "check" })
      )))), !groups.size && /* @__PURE__ */ React.createElement("p", null, query ? "没有匹配的工作区" : "没有其他可用目录，请先在 DSH 添加工作区。")), chosen && /* @__PURE__ */ React.createElement("small", { className: "chosen" }, "目标目录 · ", chosen.path));
    }
    function Panel({ close, request }) {
      const dialog = useRef();
      const [data, setData] = useState({ projects: [], rows: [] });
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState("");
      const [notice, setNotice] = useState("");
      const [filter, setFilter] = useState("all");
      const [search, setSearch] = useState("");
      const [page, setPage] = useState("");
      const [row, setRow] = useState(null);
      const [project, setProject] = useState("");
      const [title, setTitle] = useState("");
      const [confirm, setConfirm] = useState("");
      const [format, setFormat] = useState("codex");
      const [preview, setPreview] = useState(null);
      const [choices, setChoices] = useState([]);
      const [selected, select] = useState(/* @__PURE__ */ new Set());
      const [batch, setBatch] = useState([]);
      const [group, setGroup] = useState("");
      const [trash, setTrash] = useState([]);
      const [progress, setProgress] = useState("");
      const [issues, setIssues] = useState([]);
      const [drag, setDrag] = useState("");
      const pointer = useRef();
      const suppress = useRef(false);
      function start(e, r) {
        suppress.current = false;
        if (busy || e.button !== 0 || e.pointerType === "touch") return;
        pointer.current = { items: selected.has(r.id) ? checked : [r], x: e.clientX, y: e.clientY };
        e.currentTarget.setPointerCapture(e.pointerId);
      }
      function track(e, finish = false) {
        const state = pointer.current;
        if (!state) return;
        if (finish) pointer.current = null;
        if (!state.dragging && Math.hypot(e.clientX - state.x, e.clientY - state.y) < 6) return;
        state.dragging = true;
        const key = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-dsm-target]")?.dataset.dsmTarget;
        const { items } = state;
        const nav2 = dialog.current.querySelector("nav");
        const bounds = nav2.getBoundingClientRect();
        if (e.clientX >= bounds.left && e.clientX <= bounds.right) {
          if (e.clientY < bounds.top + 22) nav2.scrollTop -= 12;
          if (e.clientY > bounds.bottom - 22) nav2.scrollTop += 12;
        }
        const valid = key && items.some((item) => item.project !== key);
        setDrag(!finish && valid ? key : "");
        if (finish) {
          suppress.current = true;
          if (valid) perform(() => transfer("move", key, items));
        }
      }
      const [created, setCreated] = useState("");
      const input = useRef();
      const source = useRef();
      const { projects } = data;
      const [titles, setTitles] = useState({});
      const rows = data.rows.map((r) => titles[r.id] ? { ...r, title: titles[r.id] } : r);
      const service = () => ctx.get("sessions");
      const workspaces = new Map(projects.map((w) => [w.id, w]));
      const projectName = (r) => {
        const w = workspaces.get(r.project);
        return w ? [w.group, w.title].filter(Boolean).join(" / ") : r.cwd;
      };
      const unlocked = row && !row.live && !row.childLive;
      async function perform(fn) {
        if (busy) return;
        setBusy(true);
        setIssues([]);
        setError("");
        setNotice("");
        setCreated("");
        try {
          await fn();
        } catch (e) {
          setError(e.message);
        } finally {
          setBusy(false);
          setProgress("");
        }
      }
      useEffect(() => {
        const sessions = service();
        if (page || !sessions?.refreshProjections) return;
        const missing = data.rows.filter((r) => !sessions.list.getSnapshot().byId[r.id]?.title);
        let cancelled = false;
        async function loadTitles() {
          for (let i = 0; i < missing.length && !cancelled; i += 6) {
            const group2 = missing.slice(i, i + 6);
            await Promise.allSettled(group2.map((r) => sessions.refreshProjections(r.id)));
            if (cancelled) return;
            const known = sessions.list.getSnapshot().byId;
            const extra = Object.fromEntries(group2.map((r) => [r.id, known[r.id]?.title]).filter(([, title2]) => title2));
            if (Object.keys(extra).length) setTitles((prev) => ({ ...prev, ...extra }));
          }
        }
        loadTitles();
        return () => {
          cancelled = true;
        };
      }, [data, page]);
      async function reload(focusId) {
        const result = await api({ action: "list" });
        await service()?.refresh?.();
        if (focusId) await service()?.refreshProjections?.(focusId);
        const known = service()?.list.getSnapshot().byId || {};
        for (const r of result.rows) {
          const s = known[r.id];
          r.title = s?.title || (s?.blank ? "新会话" : r.id);
          r.time = s?.updatedAt || r.created;
        }
        result.rows.sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.time - a.time);
        result.projects.sort((a, b) => (a.group || "￿").localeCompare(b.group || "￿", "zh-CN") || (a.groupId || "").localeCompare(b.groupId || "") || Number(b.primary) - Number(a.primary));
        select(/* @__PURE__ */ new Set());
        setTitles({});
        setData(result);
        return result;
      }
      useEffect(() => {
        dialog.current.showModal();
        perform(async () => {
          if (request.action === "trashList") {
            setPage("trashList");
            setTrash(await api({ action: "trashList" }));
            return;
          }
          const result = await reload(request.id);
          if (!request.id) return;
          const item = result.rows.find((r) => r.id === request.id);
          if (!item) throw Error("会话已变化，请刷新后重试");
          choose(request.action, item, request.target);
          setGroup(request.group || "");
        });
        return () => dialog.current?.close();
      }, []);
      function choose(action = "", r = null, to = "", items = r ? [r] : []) {
        setIssues([]);
        setBatch(items);
        setGroup("");
        setError("");
        setNotice("");
        setCreated("");
        setPage(action);
        setRow(r);
        setTitle(r?.title || "");
        setProject(to || (projects.some((w) => w.id === filter) && action === "import" ? filter : ""));
        setConfirm("");
        setPreview(null);
        setChoices([]);
        source.current = null;
      }
      function inspect(value) {
        perform(async () => {
          if (value instanceof File && value.size > 33554432) throw Error("文件不能超过 32 MiB");
          const obj = value instanceof File ? { raw: await value.text() } : { key: value.key };
          const info = await api({ action: "preview", ...obj });
          source.current = obj;
          setPreview(info);
          setTitle(info.title);
          const match = projects.find((w) => w.path === info.cwd);
          if (match && !project) setProject(match.id);
        });
      }
      function open(key) {
        const ui = ctx.get("uiWorkspace");
        if (!ui) return setError("请从 DSH 项目列表打开会话");
        ui.openSession(key);
        close();
      }
      async function transfer(action = page, destination = project, items = batch) {
        const ready = eligibleFor(action, destination, items);
        if (!ready.length) throw Error("已打开的会话或子会话暂时无法迁移");
        const failures = [], warnings = [];
        let last;
        for (const [index, item] of ready.entries()) {
          setProgress("正在处理 " + (index + 1) + " / " + ready.length);
          try {
            last = await api({ action, id: item.id, revision: item.revision, tree: item.tree, project: destination, title: item.title });
            if (last.warning) warnings.push(item.title + " · " + last.warning);
          } catch (e) {
            failures.push(item.title + " · " + e.message);
          }
        }
        choose();
        setIssues([...failures, ...warnings]);
        const skipped = items.length - ready.length;
        setNotice(labels[action] + "成功 " + (ready.length - failures.length) + " 条" + (skipped ? "，跳过 " + skipped + " 条" : "") + (failures.length ? "，失败 " + failures.length + " 条" : ""));
        if (last?.id && items.length === 1 && !items[0].archived) setCreated(last.id);
        if (action !== "trash" && !failures.length) {
          setFilter(items.every((r) => r.archived) ? "archived" : destination);
          setSearch("");
        }
        try {
          await reload();
        } catch {
          setError("操作已结束，请刷新会话列表");
        }
      }
      function recover(key) {
        perform(async () => {
          await api({ action: "recover", key });
          setTrash(await api({ action: "trashList" }));
          await reload();
          setNotice("已恢复到原工作区");
        });
      }
      function submit() {
        perform(async () => {
          if (transferring) return transfer();
          const out = await api({ action: page, id: row?.id, revision: row?.revision, tree: row?.tree, project, title, confirm, format, ...source.current });
          if (page === "export") {
            save(out);
            setNotice("已请求下载 " + out.name);
            return;
          }
          choose();
          if (page === "import") {
            setFilter(project);
            setSearch("");
          }
          setNotice(out.warning || labels[page] + "成功");
          if (out.id && !row?.archived) setCreated(out.id);
          try {
            await reload();
          } catch {
            setError("操作已完成，请刷新会话列表");
          }
        });
      }
      const visible = rows.filter((r) => (filter === "archived" ? r.archived : !r.archived && (filter === "all" || r.project === filter)) && (r.title + " " + projectName(r) + " " + r.cwd + " " + r.id).toLowerCase().includes(search.trim().toLowerCase()));
      const checked = visible.filter((r) => selected.has(r.id));
      const transferring = ["move", "copy", "trash"].includes(page);
      const movable = batch.filter((r) => !r.live && !r.childLive);
      function eligibleFor(action, target2, items) {
        return action === "copy" ? items : items.filter((r) => !r.live && !r.childLive && (action !== "move" || !target2 || r.project !== target2));
      }
      const eligible = eligibleFor(page, project, batch);
      const descendants = (page === "delete" ? [row] : eligible).reduce((count, r) => count + (r?.children || 0), 0);
      const occupied = row?.childLive ? "子会话仍由 DSH 占用，暂时无法整组操作。" : "DSH 仍占用此会话，请重启后从其他会话进入管理。";
      const eligibleIds = new Set(eligible.map((item) => item.id));
      const exclude = new Set(page === "move" && movable.length && movable.every((r) => r.project === movable[0].project) ? [movable[0].project] : []);
      function toggle(r) {
        const next = new Set(selected);
        if (next.has(r.id)) next.delete(r.id);
        else next.add(r.id);
        select(next);
      }
      const nav = (key, name2, icon, count) => /* @__PURE__ */ React.createElement(
        "button",
        {
          key,
          title: projects.find((w) => w.id === key)?.path,
          className: drag === key ? "over" : filter === key ? "active" : "",
          onClick: () => {
            setFilter(key);
            select(/* @__PURE__ */ new Set());
          },
          "data-dsm-target": icon === "folder" ? key : void 0
        },
        /* @__PURE__ */ React.createElement(Icon, { name: icon }),
        /* @__PURE__ */ React.createElement("span", null, name2),
        /* @__PURE__ */ React.createElement("small", null, count)
      );
      const target = projects.find((w) => w.id === project);
      const needsProject = ["move", "copy", "import"].includes(page);
      const needsTitle = page === "rename" || page === "import";
      const disabled = busy || needsProject && !target || needsTitle && !title.trim() || page === "delete" && (!unlocked || confirm !== row.id.slice(-6)) || transferring && !eligible.length;
      function back() {
        if (page === "trashList" || request.id && page) close();
        else if (page) choose();
        else close();
      }
      return /* @__PURE__ */ React.createElement("dialog", { ref: dialog, className: transferring ? "dsm transfer" : "dsm", "aria-label": "会话管理", onCancel: (e) => {
        e.preventDefault();
        if (!busy) back();
      } }, /* @__PURE__ */ React.createElement("header", null, page && page !== "trashList" && !request.id && /* @__PURE__ */ React.createElement(Button, { name: "back", hint: "返回", disabled: busy, onClick: () => choose() }), /* @__PURE__ */ React.createElement("strong", null, labels[page] || (page ? "会话操作" : "会话管理")), !page && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Button, { name: "refresh", hint: "刷新", disabled: busy, onClick: () => perform(reload) }), /* @__PURE__ */ React.createElement(Button, { name: "import", className: "primary", disabled: busy, onClick: () => choose("import") }, "导入会话")), /* @__PURE__ */ React.createElement(Button, { name: "close", hint: "关闭", disabled: busy, onClick: close })), (error || notice || busy) && /* @__PURE__ */ React.createElement("div", { role: "status", className: error ? "status danger" : "status" }, error || (busy ? progress || "正在处理…" : notice), created && /* @__PURE__ */ React.createElement("button", { onClick: () => open(created) }, "继续对话 →")), !!issues.length && /* @__PURE__ */ React.createElement("div", { className: "issues", role: "alert" }, issues.map((message, i) => /* @__PURE__ */ React.createElement("div", { key: i }, message))), page === "trashList" ? /* @__PURE__ */ React.createElement("div", { className: "bin" }, /* @__PURE__ */ React.createElement("p", null, "恢复到原工作区。迁移时创建的目标副本会保留。"), !busy && !trash.length && !error && /* @__PURE__ */ React.createElement("p", { className: "empty" }, "回收站为空"), trash.map((item) => /* @__PURE__ */ React.createElement("div", { className: "row", key: item.key }, /* @__PURE__ */ React.createElement("div", { className: "entry" }, /* @__PURE__ */ React.createElement("span", null, item.title), /* @__PURE__ */ React.createElement("small", { title: item.cwd }, date(item.time), item.children?.length ? " · 含 " + item.children.length + " 条子会话" : "", " · ", item.cwd)), /* @__PURE__ */ React.createElement(Button, { name: "restore", hint: "恢复会话", disabled: busy, onClick: () => recover(item.key) }, "恢复")))) : !page ? /* @__PURE__ */ React.createElement("div", { className: "body" }, /* @__PURE__ */ React.createElement("nav", null, nav("all", "全部会话", "manage", rows.filter((r) => !r.archived).length), nav("archived", "已归档", "archive", rows.filter((r) => r.archived).length), projects.map((w, i) => /* @__PURE__ */ React.createElement(React.Fragment, { key: w.id }, (!i || w.groupId !== projects[i - 1].groupId) && /* @__PURE__ */ React.createElement("p", null, w.group || "独立工作区"), nav(w.id, w.title, "folder", rows.filter((r) => !r.archived && r.project === w.id).length)))), /* @__PURE__ */ React.createElement("section", null, /* @__PURE__ */ React.createElement("label", { className: "search" }, /* @__PURE__ */ React.createElement(Icon, { name: "search" }), /* @__PURE__ */ React.createElement("input", { type: "search", placeholder: "搜索会话或项目路径", value: search, onChange: (e) => {
        setSearch(e.target.value);
        select(/* @__PURE__ */ new Set());
      } })), !!visible.length && /* @__PURE__ */ React.createElement("div", { className: "batch" }, /* @__PURE__ */ React.createElement("label", null, /* @__PURE__ */ React.createElement(
        "input",
        {
          type: "checkbox",
          disabled: busy,
          checked: checked.length === visible.length,
          onChange: (e) => select(new Set(e.target.checked ? visible.map((r) => r.id) : []))
        }
      ), "全选"), /* @__PURE__ */ React.createElement("small", null, checked.length ? "已选 " + checked.length + " 条" : "共 " + visible.length + " 条"), !!checked.length && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Button, { name: "move", hint: "批量迁移", disabled: busy, onClick: () => choose("move", null, "", checked) }, "迁移"), /* @__PURE__ */ React.createElement(Button, { name: "trash", hint: "批量删除", className: "danger", disabled: busy, onClick: () => choose("trash", null, "", checked) }, "删除"))), /* @__PURE__ */ React.createElement("div", { className: "list" }, visible.map((r) => /* @__PURE__ */ React.createElement("div", { className: "row", "data-checked": selected.has(r.id), key: r.id }, /* @__PURE__ */ React.createElement("input", { type: "checkbox", "aria-label": "选择 " + r.title, disabled: busy, checked: selected.has(r.id), onChange: () => toggle(r) }), /* @__PURE__ */ React.createElement(
        "button",
        {
          className: "entry",
          disabled: busy,
          onPointerDown: (e) => start(e, r),
          onPointerMove: (e) => track(e),
          onPointerUp: (e) => track(e, true),
          onPointerCancel: () => {
            pointer.current = null;
            setDrag("");
          },
          onClick: (e) => {
            if (!e.detail || !suppress.current) r.archived ? choose("actions", r) : open(r.id);
          },
          title: r.title + "\n" + r.cwd
        },
        /* @__PURE__ */ React.createElement("span", null, r.title),
        /* @__PURE__ */ React.createElement("small", null, r.pinned ? "置顶 · " : "", projectName(r), " · ", date(r.time), r.children ? " · " + r.children + " 条子会话" : "", r.live ? " · 已打开" : r.childLive ? " · 子会话已打开" : "")
      ), /* @__PURE__ */ React.createElement("div", { className: "quick" }, /* @__PURE__ */ React.createElement(Button, { disabled: busy, name: "rename", onClick: () => choose("rename", r) }), /* @__PURE__ */ React.createElement(Button, { disabled: busy, name: r.live || r.childLive ? "copy" : "move", onClick: () => choose(r.live || r.childLive ? "copy" : "move", r) }), /* @__PURE__ */ React.createElement(Button, { disabled: busy, name: "export", onClick: () => choose("export", r) })), /* @__PURE__ */ React.createElement(Button, { name: "more", hint: "更多操作", disabled: busy, onClick: () => choose("actions", r) }))), !visible.length && !busy && /* @__PURE__ */ React.createElement("p", { className: "empty" }, search ? "没有匹配的会话" : "暂无会话")), /* @__PURE__ */ React.createElement("footer", null, "拖到左侧文件夹以迁移 · 子会话随主会话一起迁移"))) : /* @__PURE__ */ React.createElement("form", { onSubmit: (e) => {
        e.preventDefault();
        if (!disabled && page !== "actions") submit();
      } }, transferring && !row && /* @__PURE__ */ React.createElement("details", { className: "summary" }, /* @__PURE__ */ React.createElement("summary", null, "已选择 ", batch.length, " 条会话 · 将处理 ", eligible.length, " 条"), batch.map((r) => /* @__PURE__ */ React.createElement("small", { key: r.id }, r.title, " · ", projectName(r), r.children ? " · 含 " + r.children + " 条子会话" : "", !eligibleIds.has(r.id) ? " · 跳过" : ""))), row && /* @__PURE__ */ React.createElement("div", { className: "summary" }, /* @__PURE__ */ React.createElement("b", null, row.title), /* @__PURE__ */ React.createElement("small", null, row.cwd)), page === "actions" && /* @__PURE__ */ React.createElement("div", { className: "options" }, ["rename", "move", "copy", "export", row.archived ? "restore" : "archive", "trash", "delete"].map((k) => /* @__PURE__ */ React.createElement(Button, { key: k, name: k, className: k === "delete" ? "danger" : "", onClick: () => choose(k, row) }, labels[k]))), page === "import" && !preview && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("button", { className: "drop", type: "button", disabled: busy, onClick: () => input.current.click(), onDragOver: (e) => e.preventDefault(), onDrop: (e) => {
        e.preventDefault();
        if (e.dataTransfer.files[0]) inspect(e.dataTransfer.files[0]);
      } }, /* @__PURE__ */ React.createElement(Icon, { name: "import", size: 24 }), "选择或拖入会话文件", /* @__PURE__ */ React.createElement("small", null, "JSON / JSONL · 最大 32 MiB")), /* @__PURE__ */ React.createElement("input", { hidden: true, ref: input, type: "file", accept: ".json,.jsonl", onChange: (e) => {
        if (e.target.files[0]) inspect(e.target.files[0]);
        e.target.value = "";
      } }), /* @__PURE__ */ React.createElement("p", null, "或从本机读取最近的会话"), /* @__PURE__ */ React.createElement("div", { className: "options" }, ["codex", "opencode", "qoder"].map((k) => /* @__PURE__ */ React.createElement("button", { type: "button", key: k, disabled: busy, onClick: () => perform(async () => {
        setChoices([]);
        const out = await api({ action: "discover", format: k });
        if (!out.rows.length) throw Error("没有找到会话，请选择文件导入");
        setChoices(out.rows);
      }) }, formats[k]))), /* @__PURE__ */ React.createElement("div", { className: "choices" }, choices.map((c) => /* @__PURE__ */ React.createElement("button", { disabled: busy, type: "button", className: "entry", key: c.key, onClick: () => inspect(c) }, /* @__PURE__ */ React.createElement("span", null, c.title), /* @__PURE__ */ React.createElement("small", null, c.detail, " · ", date(c.time)))))), preview && /* @__PURE__ */ React.createElement("div", { className: "summary" }, preview.format, " · ", preview.count, " 条文本消息", /* @__PURE__ */ React.createElement("small", null, preview.first)), needsTitle && (page !== "import" || preview) && /* @__PURE__ */ React.createElement("label", null, "会话名称", /* @__PURE__ */ React.createElement("input", { required: true, maxLength: 120, value: title, onChange: (e) => setTitle(e.target.value) })), needsProject && (page !== "import" || preview) && (page !== "move" || !!movable.length) && /* @__PURE__ */ React.createElement(Destinations, { key: page, projects, group, preferred: workspaces.get(batch[0]?.project)?.groupId, exclude, value: project, change: setProject }), page === "export" && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("label", null, "导出格式", /* @__PURE__ */ React.createElement("select", { value: format, onChange: (e) => setFormat(e.target.value) }, Object.keys(formats).map((k) => /* @__PURE__ */ React.createElement("option", { key: k, value: k }, formats[k])))), /* @__PURE__ */ React.createElement("p", null, { codex: "将文件放入 CODEX_HOME/sessions/年/月/日，使用 codex resume 和文件名中的 UUID 续聊。", qoder: "将 JSONL 放入 ~/.qoder/projects/ 对应项目目录，使用文件名中的 ID 恢复。", opencode: "在目标项目中执行 opencode import 文件路径。", dsh: "可用本插件重新导入。", markdown: "适合阅读和分享。" }[format])), (page === "export" || preview) && /* @__PURE__ */ React.createElement("p", null, "只转换用户与助手的文本。工具、推理、附件及环境指令不会转移。请留意正文中的敏感信息。"), (transferring || page === "delete") && descendants > 0 && /* @__PURE__ */ React.createElement("p", { className: ["trash", "delete"].includes(page) ? "danger" : "" }, "所有层级的 ", descendants, " 条子会话将一并", { move: "迁移", copy: "复制", trash: "移入回收站", delete: "永久删除" }[page], "。"), page === "move" && !!movable.length && /* @__PURE__ */ React.createElement("p", null, "迁移使用新 ID。核对副本后，原记录移入回收站，项目文件保持原位。"), page === "trash" && /* @__PURE__ */ React.createElement("p", null, "删除的会话可从「设置 → 会话管理 → 会话回收站」恢复，磁盘上的项目文件会保留。"), ["move", "trash"].includes(page) && eligible.length < batch.length && /* @__PURE__ */ React.createElement("p", { className: "danger" }, row ? occupied : "跳过 " + (batch.length - eligible.length) + " 条主会话或子会话已打开、或已在目标目录的记录。", page === "move" && movable.length < batch.length && /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          disabled: busy,
          onClick: () => choose("copy", row, project, batch)
        },
        "改为复制"
      )), page === "copy" && /* @__PURE__ */ React.createElement("p", null, "保留原会话，在目标目录建立独立副本。"), page === "archive" && /* @__PURE__ */ React.createElement("p", null, "会话移至「已归档」，可以随时恢复。"), page === "restore" && /* @__PURE__ */ React.createElement("p", null, "会话将重新出现在项目列表中。"), page === "delete" && !unlocked && /* @__PURE__ */ React.createElement("p", { className: "danger" }, occupied), page === "delete" && unlocked && /* @__PURE__ */ React.createElement("label", null, /* @__PURE__ */ React.createElement("p", { className: "danger" }, "永久删除该会话的本地日志，无法撤销。项目文件、外部源会话及独立附件不受影响。"), "输入会话 ID 的末 6 位「", row.id.slice(-6), "」确认", /* @__PURE__ */ React.createElement("input", { autoComplete: "off", value: confirm, onChange: (e) => setConfirm(e.target.value) })), page !== "actions" && (page !== "import" || preview) && /* @__PURE__ */ React.createElement("div", { className: "bottom" }, /* @__PURE__ */ React.createElement("button", { type: "button", disabled: busy, onClick: back }, "取消"), /* @__PURE__ */ React.createElement("button", { type: "submit", disabled, className: ["delete", "trash"].includes(page) ? "remove" : "primary" }, labels[page], batch.length > 1 ? " · " + eligible.length : ""))));
    }
    const pending = /* @__PURE__ */ new Set();
    async function direct({ action, id, target, from, title, key }, notify) {
      const token = key || id;
      if (pending.has(token)) return;
      pending.add(token);
      const verb = { move: "迁移", copy: "复制", trash: "移入回收站", recover: "恢复" }[action];
      const timer = setTimeout(() => notify({ text: "正在" + verb + "…", pending: true }), 350);
      try {
        let out, text;
        if (action === "recover") {
          out = await api({ action, key });
          text = "已恢复到原工作区";
        } else {
          const { rows, projects } = await api({ action: "list" });
          const item = rows.find((r) => r.id === id);
          if (!item || from && from !== item.project) throw Error("会话归属已变化，请刷新后重试");
          const dest = projects.find((p) => p.id === target);
          if (action !== "trash" && !dest) throw Error("目标工作区已不可用");
          if (action === "move" && item.project === target) throw Error("会话已在此工作区");
          out = await api({ action, id, project: target, title, revision: item.revision, tree: item.tree });
          text = action === "trash" ? "已移入回收站" : (action === "move" ? "已迁移到「" : "已复制到「") + dest.title + "」";
          if (item.children) text += " · 含 " + item.children + " 条子会话";
        }
        let detail = out.warning;
        try {
          await ctx.get("sessions")?.refresh?.();
        } catch {
          detail = [detail, "列表刷新失败，请手动刷新"].filter(Boolean).join(" · ");
        }
        notify({ text, detail, recover: out.key, action });
      } catch (e) {
        const reason = e.message || "请稍后重试";
        notify({ text: verb + "失败" + (reason.length > 72 ? "" : " · " + reason), error: true, detail: reason.length > 72 ? reason : null });
      } finally {
        clearTimeout(timer);
        pending.delete(token);
      }
    }
    function Overlay() {
      const [request, setRequest] = useState(null);
      const [notice, notify] = useState(null);
      function report(value) {
        const menus = ctx.get("contextMenus");
        if (!menus?.notify || value.pending || value.detail) return notify(value);
        notify(null);
        const recovery = value.recover ? {
          label: value.action === "move" ? "恢复原会话" : "撤销",
          failureLabel: "恢复失败，请从会话回收站重试",
          run: () => direct({ action: "recover", key: value.recover }, report)
        } : void 0;
        try {
          menus.notify(value.text, !value.error, recovery);
        } catch {
          notify(value);
        }
      }
      useEffect(() => {
        launch = (value = {}) => {
          if (value.id && (value.action === "trash" || value.target && ["move", "copy"].includes(value.action))) {
            return direct(value, report);
          }
          setRequest(value);
        };
        return () => {
          launch = null;
        };
      }, []);
      useEffect(() => {
        if (!notice || notice.pending || notice.detail) return;
        const timer = setTimeout(() => notify(null), notice.recover || notice.error ? 7500 : 3500);
        return () => clearTimeout(timer);
      }, [notice]);
      return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("style", null, style_default), request && /* @__PURE__ */ React.createElement(Panel, { request, close: () => setRequest(null) }), notice && /* @__PURE__ */ React.createElement("div", { className: "dsm-toast", role: notice.error ? "alert" : "status" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", null, notice.text), notice.detail && /* @__PURE__ */ React.createElement("details", { key: notice.detail }, /* @__PURE__ */ React.createElement("summary", null, "查看详情"), notice.detail)), notice.recover && /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          title: notice.action === "move" ? "恢复原会话，保留目标副本" : "撤销移入回收站",
          onClick: () => {
            notify(null);
            direct({ action: "recover", key: notice.recover }, notify);
          }
        },
        notice.action === "move" ? "恢复原会话" : "撤销"
      ), /* @__PURE__ */ React.createElement(Button, { name: "close", hint: "关闭提示", onClick: () => notify(null) })));
    }
    const Launcher = () => /* @__PURE__ */ React.createElement(Button, { name: "manage", hint: "会话管理", className: "dsm-launch", onClick: () => launch?.() });
    const Settings = () => /* @__PURE__ */ React.createElement("div", { className: "dsm-settings" }, /* @__PURE__ */ React.createElement("h2", null, "会话管理"), [["manage", "打开会话管理", "导入、导出或批量整理会话"], ["trash", "会话回收站", "恢复已删除或迁移前的会话"]].map(([icon, label, hint]) => /* @__PURE__ */ React.createElement("button", { type: "button", "aria-label": label, key: icon, className: "dsm-launch", onClick: () => launch?.(icon === "trash" ? { action: "trashList" } : {}) }, /* @__PURE__ */ React.createElement(Icon, { name: icon, size: 19 }), /* @__PURE__ */ React.createElement("span", null, label, /* @__PURE__ */ React.createElement("small", null, hint)), /* @__PURE__ */ React.createElement(Icon, { name: "move" }))));
    return { inject: ["slots"], apply(context) {
      ctx = context;
      ctx.provide("sessionManagement", { open: (request) => launch?.(request) });
      ctx.inject(["contextMenus"], (scope) => scope.effect(() => scope.contextMenus.register({
        id: "dsm.transfer",
        target: "session",
        order: 400,
        async resolve({ sessionId, displayTitle }, signal) {
          const { projects, project } = await api({ action: "destinations", id: sessionId }, signal);
          if (signal?.aborted) return [];
          const run = (action, target) => launch?.({ action, target, id: sessionId, title: displayTitle, from: project });
          const destinations = (action, label) => {
            const choices = projects.filter((w) => action === "copy" || w.id !== project);
            const children = choices.map((w) => {
              const name2 = [w.group, w.title].filter(Boolean).join(" / ");
              const duplicate = choices.some((other) => other.id !== w.id && other.title === w.title && other.group === w.group);
              return { id: "dsm." + action + "." + w.id, label: duplicate ? name2 + " · " + w.path : name2, run: () => run(action, w.id) };
            });
            return { id: "dsm." + action, label, children, disabled: !children.length, separatorBefore: action === "copy" };
          };
          return [
            destinations("copy", "复制到工作区"),
            destinations("move", "迁移到工作区"),
            { id: "dsm.trash", label: "移入回收站", danger: true, run: () => run("trash") }
          ];
        }
      })));
      function register(name2, component, extra = {}) {
        ctx.slots.inject(name2, () => ctx.slots.register({ name: name2, id: name, registrant: name, order: 30, ...extra }, component));
      }
      register("shell.overlay", Overlay);
      register("conversation.session.header.utilities", Launcher);
      register("settings.section", Settings, { label: () => "会话管理" });
    } };
  } });
})();
