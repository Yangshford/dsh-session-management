(() => {
  // src/style.css
  var style_default = ".dsm,.dsm-launch {\n  --ink:var(--dsw-alias-label-primary, light-dark(#24262a,#efeff0));\n  --muted:var(--dsw-alias-label-secondary, light-dark(#71757e,#aaaeb7));\n  --line:var(--dsw-alias-border-l4, light-dark(#e6e7eb,#3c3d41));\n  --hover:var(--dsw-alias-interactive-bg-hover,light-dark(#f1f2f5,#353639));\n  --accent:var(--dsw-alias-state-business-primary,#4d6bfe);\n  --red:var(--dsw-alias-state-error-primary,#d74141);\n  color:var(--ink);font:inherit;font-size:14px;line-height:1.5;\n  -webkit-app-region:no-drag;\n}\n.dsm{width:min(820px,94vw);height:min(558px,85vh);padding:0;border:1px solid var(--line);border-radius:18px;background:var(--dsw-alias-bg-layer-3,light-dark(white,#212224));box-shadow:0 20px 70px #0002;margin:auto;overflow:hidden}\n.dsm[open]{display:flex;flex-direction:column}\n.dsm::backdrop{background:#10162850}\n.dsm *{box-sizing:border-box}\n.dsm button,.dsm-launch{display:inline-flex;align-items:center;justify-content:center;gap:7px;font:inherit;color:inherit;cursor:pointer;background:transparent;border:0;border-radius:var(--dsw-radius-md,8px);padding:7px;min-height:30px;transition:background .12s}\n.dsm button:hover:not(:disabled),.dsm-launch:hover,.dsm .row:hover,.dsm .row:focus-within{background:var(--hover)}\n.dsm .row:hover button:hover{background:color-mix(in srgb,var(--ink) 8%,transparent)}\n.dsm svg{flex:none}\n.dsm button:disabled{cursor:default;opacity:.45}\n.dsm :focus-visible,.dsm-launch:focus-visible,.dsm .search:focus-within{outline:2px solid var(--accent);outline-offset:-2px}\n.dsm header,.dsm .bottom,.dsm .options,.dsm .body,.dsm .search,.dsm .row,.dsm .status{display:flex;align-items:center;gap:8px}\n.dsm header{padding:14px 18px 14px 22px;border-bottom:1px solid var(--line)}\n.dsm strong{flex:1;font-weight:600;font-size:16px}\n.dsm .primary,.dsm .remove{background:var(--accent);color:white;padding:7px 14px;font-weight:500}\n.dsm .remove{background:var(--red)}\n.dsm button.primary:hover:not(:disabled),.dsm button.remove:hover:not(:disabled){background:var(--accent);filter:brightness(.93)}\n.dsm button.remove:hover:not(:disabled){background:var(--red)}\n.dsm .body{flex:1;align-items:stretch;min-height:0;gap:0}\n.dsm nav{background:var(--dsw-specific-sidebar-fill,light-dark(#f8f9fb,#1e1f21));width:27%;padding:14px 10px;overflow:auto;border-right:1px solid var(--line)}\n.dsm nav button{display:flex;width:100%;padding:9px 11px;gap:9px;text-align:left;margin-bottom:3px}\n.dsm nav span{flex:1}\n.dsm nav .active,.dsm nav .over{background:color-mix(in srgb,var(--accent) 10%,transparent);color:var(--accent)}\n.dsm nav .over{outline:1px dashed var(--accent)}\n.dsm nav p{font-size:12px;margin:21px 10px 7px}\n.dsm section{min-width:0;flex:1;display:flex;flex-direction:column;padding:16px 14px 0}\n.dsm .search,.dsm input:not([hidden]),.dsm select{color:inherit;background:transparent;padding:9px 12px;border:1px solid var(--line);border-radius:10px;width:100%;font:inherit}\n.dsm select option{background:var(--dsw-alias-bg-layer-3,Canvas);color:var(--ink)}\n.dsm .search{color:var(--muted);padding:8px 11px;margin-bottom:10px}\n.dsm .search input:not([hidden]){padding:0;border:0;outline:0;color:var(--ink)}\n.dsm .list{flex:1;min-height:0;overflow:auto}\n.dsm .row{border-radius:10px;padding:2px 6px 2px 0;gap:0}\n.dsm .row .entry:active{cursor:grabbing;user-select:none;background:var(--hover)}\n.dsm .entry{flex:1;display:flex;flex-direction:column;min-width:0;align-items:stretch;text-align:left;gap:3px;padding:9px 10px}\n.dsm .entry span,.dsm nav span,.dsm .entry small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.dsm small,.dsm footer,.dsm p{color:var(--muted);font-size:13px}\n.dsm footer,.dsm small{font-size:12px}\n.dsm footer{padding:11px;border-top:1px solid var(--line)}\n.dsm .quick{display:flex;opacity:0}\n.dsm .row:hover .quick,.dsm .row:focus-within .quick{opacity:1}\n.dsm form{overflow:auto;width:min(100%,570px);padding:26px;margin:0 auto}\n.dsm form label,.dsm .summary,.dsm .drop{display:flex;flex-direction:column;gap:8px;margin-bottom:18px;overflow-wrap:anywhere}\n.dsm .summary{padding:14px 16px;background:var(--hover);border-radius:12px;white-space:pre-wrap}\n.dsm .bottom{justify-content:flex-end;margin-top:28px}\n.dsm .options{flex-wrap:wrap;gap:10px}\n.dsm .options button,.dsm .bottom button:not([type=submit]){border:1px solid var(--line);padding:9px 16px}\n.dsm .options button{flex:1 0 29%}\n.dsm .choices{margin-top:12px}\n.dsm .choices button{width:100%}\n.dsm .drop{width:100%;padding:32px 12px;color:var(--accent);border:1px dashed var(--line);background:color-mix(in srgb,var(--accent) 4%,transparent)}\n.dsm .status{font-size:13px;padding:9px 20px;overflow-wrap:anywhere;background:var(--hover)}\n.dsm .status button{color:var(--accent)}\n.dsm .danger{color:var(--red)}\n.dsm .empty{text-align:center;margin-top:20%}\n@media(max-width:650px){\n  .dsm .body{flex-direction:column}\n  .dsm nav{display:flex;flex:none;width:100%;padding:5px;gap:5px;border:none}\n  .dsm nav button{max-width:190px;flex:none;width:auto;margin:0}\n  .dsm nav p,.dsm .quick,.dsm footer{display:none}\n  .dsm section{min-height:0;padding:10px}\n  .dsm header{padding:11px;gap:3px}\n  .dsm .options button{flex-basis:42%}\n}\n";

  // src/client.jsx
  var id = "dsh-session-management";
  var paths = {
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
  var labels = { import: "导入会话", move: "迁移到项目", rename: "重命名", copy: "复制到项目", export: "导出会话", delete: "永久删除", archive: "归档", restore: "取消归档" };
  var formats = { codex: "Codex", opencode: "OpenCode", qoder: "Qoder CLI", dsh: "DSH 文本包", markdown: "Markdown" };
  async function api(body) {
    const res = await fetch("/api/dsh-session-management", { method: "POST", headers: { "Content-Type": "application/json", "X-DSH-Sessions": "1" }, body: JSON.stringify(body) });
    const json = await res.json().catch(() => ({ error: "请确认 DSH 服务已启动且登录有效" }));
    if (!res.ok || json.error) throw Error(json.error || "请求失败");
    return json;
  }
  function save({ data, name }) {
    const href = URL.createObjectURL(new Blob([data], { type: "application/octet-stream" }));
    const a = document.createElement("a");
    a.href = href;
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(href), 6e4);
  }
  function date(ms) {
    return new Date(ms).toLocaleString("zh-CN", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" });
  }
  window.__ModuleLoader__.load({ id, factory(require2) {
    const React = require2("react");
    const { useState, useEffect, useRef } = React;
    let ctx, launch;
    function Icon({ name, size = 16 }) {
      return /* @__PURE__ */ React.createElement("svg", { "aria-hidden": "true", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: name === "more" ? 3.5 : 1.7, strokeLinecap: "round", strokeLinejoin: "round" }, /* @__PURE__ */ React.createElement("path", { d: paths[name] }));
    }
    function Button({ name, hint = labels[name], children, ...props }) {
      return /* @__PURE__ */ React.createElement("button", { type: "button", "aria-label": hint, title: hint, ...props }, /* @__PURE__ */ React.createElement(Icon, { name }), children);
    }
    function Panel({ close }) {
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
      const [drag, setDrag] = useState("");
      const pointer = useRef();
      const suppress = useRef(false);
      function start(e, r) {
        suppress.current = false;
        if (busy || e.button !== 0 || e.pointerType === "touch") return;
        pointer.current = { r, x: e.clientX, y: e.clientY };
        e.currentTarget.setPointerCapture(e.pointerId);
      }
      function track(e, finish = false) {
        const state = pointer.current;
        if (!state) return;
        if (finish) pointer.current = null;
        if (!state.dragging && Math.hypot(e.clientX - state.x, e.clientY - state.y) < 6) return;
        state.dragging = true;
        const key = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-dsm-target]")?.dataset.dsmTarget;
        const { r } = state;
        const valid = key && key !== r.project;
        setDrag(!finish && valid ? key : "");
        if (finish) {
          suppress.current = true;
          if (valid) choose(r.live || r.children ? "copy" : "move", r, key);
        }
      }
      const [created, setCreated] = useState("");
      const input = useRef();
      const source = useRef();
      const { rows, projects } = data;
      const service = () => ctx.get("sessions");
      const projectName = (r) => projects.find((w) => w.id === r.project)?.title || r.cwd;
      const unlocked = row && !row.live && !row.children;
      async function perform(fn) {
        if (busy) return;
        setBusy(true);
        setError("");
        setNotice("");
        setCreated("");
        try {
          await fn();
        } catch (e) {
          setError(e.message);
        } finally {
          setBusy(false);
        }
      }
      async function reload() {
        const result = await api({ action: "list" });
        await service()?.refresh?.();
        const known = service()?.list.getSnapshot().byId || {};
        for (const r of result.rows) {
          const s = known[r.id];
          r.title = s?.title || s?.displayTitle || r.id;
          r.time = s?.updatedAt || r.created;
        }
        result.rows.sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.time - a.time);
        setData(result);
      }
      useEffect(() => {
        dialog.current.showModal();
        perform(reload);
        return () => dialog.current?.close();
      }, []);
      function choose(action = "", r = null, to = "") {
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
      function submit() {
        perform(async () => {
          const out = await api({ action: page, id: row?.id, revision: row?.revision, project, title, confirm, format, ...source.current });
          if (page === "export") {
            save(out);
            setNotice("已请求下载 " + out.name);
            return;
          }
          const next = page === "import" || page === "move" || page === "copy";
          choose();
          if (next) {
            setFilter(row?.archived ? "archived" : project);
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
      const visible = rows.filter((r) => (filter === "archived" ? r.archived : !r.archived && (filter === "all" || r.project === filter)) && (r.title + " " + r.cwd + " " + r.id).toLowerCase().includes(search.trim().toLowerCase()));
      const nav = (key, name, icon, count) => /* @__PURE__ */ React.createElement(
        "button",
        {
          key,
          title: projects.find((w) => w.id === key)?.path,
          className: drag === key ? "over" : filter === key ? "active" : "",
          onClick: () => setFilter(key),
          "data-dsm-target": icon === "folder" ? key : void 0
        },
        /* @__PURE__ */ React.createElement(Icon, { name: icon }),
        /* @__PURE__ */ React.createElement("span", null, name),
        /* @__PURE__ */ React.createElement("small", null, count)
      );
      const target = projects.find((w) => w.id === project);
      const needsProject = ["move", "copy", "import"].includes(page);
      const needsTitle = page === "rename" || page === "import";
      const disabled = busy || needsProject && !target || needsTitle && !title.trim() || page === "delete" && (!unlocked || confirm !== row.id.slice(-6)) || page === "move" && !unlocked;
      return /* @__PURE__ */ React.createElement("dialog", { ref: dialog, className: "dsm", "aria-label": "会话管理", onCancel: (e) => {
        e.preventDefault();
        if (!busy) page ? choose() : close();
      } }, /* @__PURE__ */ React.createElement("header", null, page && /* @__PURE__ */ React.createElement(Button, { name: "back", hint: "返回", disabled: busy, onClick: () => choose() }), /* @__PURE__ */ React.createElement("strong", null, labels[page] || (page ? "会话操作" : "会话管理")), !page && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Button, { name: "refresh", hint: "刷新", disabled: busy, onClick: () => perform(reload) }), /* @__PURE__ */ React.createElement(Button, { name: "import", className: "primary", disabled: busy, onClick: () => choose("import") }, "导入会话")), /* @__PURE__ */ React.createElement(Button, { name: "close", hint: "关闭", disabled: busy, onClick: close })), (error || notice || busy) && /* @__PURE__ */ React.createElement("div", { role: "status", className: error ? "status danger" : "status" }, error || (busy ? "正在处理…" : notice), created && /* @__PURE__ */ React.createElement("button", { onClick: () => open(created) }, "继续对话 →")), !page ? /* @__PURE__ */ React.createElement("div", { className: "body" }, /* @__PURE__ */ React.createElement("nav", null, nav("all", "全部会话", "manage", rows.filter((r) => !r.archived).length), nav("archived", "已归档", "archive", rows.filter((r) => r.archived).length), /* @__PURE__ */ React.createElement("p", null, "项目"), projects.map((w) => nav(w.id, w.title, "folder", rows.filter((r) => !r.archived && r.project === w.id).length))), /* @__PURE__ */ React.createElement("section", null, /* @__PURE__ */ React.createElement("label", { className: "search" }, /* @__PURE__ */ React.createElement(Icon, { name: "search" }), /* @__PURE__ */ React.createElement("input", { type: "search", placeholder: "搜索会话或项目路径", value: search, onChange: (e) => setSearch(e.target.value) })), /* @__PURE__ */ React.createElement("div", { className: "list" }, visible.map((r) => /* @__PURE__ */ React.createElement("div", { className: "row", key: r.id }, /* @__PURE__ */ React.createElement(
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
        /* @__PURE__ */ React.createElement("small", null, r.pinned ? "置顶 · " : "", projectName(r), " · ", date(r.time), r.live ? " · 已打开" : "")
      ), /* @__PURE__ */ React.createElement("div", { className: "quick" }, /* @__PURE__ */ React.createElement(Button, { disabled: busy, name: "rename", onClick: () => choose("rename", r) }), /* @__PURE__ */ React.createElement(Button, { disabled: busy, name: r.live || r.children ? "copy" : "move", onClick: () => choose(r.live || r.children ? "copy" : "move", r) }), /* @__PURE__ */ React.createElement(Button, { disabled: busy, name: "export", onClick: () => choose("export", r) })), /* @__PURE__ */ React.createElement(Button, { name: "more", hint: "更多操作", disabled: busy, onClick: () => choose("actions", r) }))), !visible.length && !busy && /* @__PURE__ */ React.createElement("p", { className: "empty" }, search ? "没有匹配的会话" : "暂无会话")), /* @__PURE__ */ React.createElement("footer", null, "拖到左侧项目以迁移 · 已打开或含子会话的记录可复制"))) : /* @__PURE__ */ React.createElement("form", { onSubmit: (e) => {
        e.preventDefault();
        if (!disabled && page !== "actions") submit();
      } }, row && /* @__PURE__ */ React.createElement("div", { className: "summary" }, /* @__PURE__ */ React.createElement("b", null, row.title), /* @__PURE__ */ React.createElement("small", null, row.cwd)), page === "actions" && /* @__PURE__ */ React.createElement("div", { className: "options" }, ["rename", "move", "copy", "export", row.archived ? "restore" : "archive", "delete"].map((k) => /* @__PURE__ */ React.createElement(Button, { key: k, name: k, className: k === "delete" ? "danger" : "", onClick: () => choose(k, row) }, labels[k]))), page === "import" && !preview && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("button", { className: "drop", type: "button", disabled: busy, onClick: () => input.current.click(), onDragOver: (e) => e.preventDefault(), onDrop: (e) => {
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
      }) }, formats[k]))), /* @__PURE__ */ React.createElement("div", { className: "choices" }, choices.map((c) => /* @__PURE__ */ React.createElement("button", { disabled: busy, type: "button", className: "entry", key: c.key, onClick: () => inspect(c) }, /* @__PURE__ */ React.createElement("span", null, c.title), /* @__PURE__ */ React.createElement("small", null, c.detail, " · ", date(c.time)))))), preview && /* @__PURE__ */ React.createElement("div", { className: "summary" }, preview.format, " · ", preview.count, " 条文本消息", /* @__PURE__ */ React.createElement("small", null, preview.first)), needsTitle && (page !== "import" || preview) && /* @__PURE__ */ React.createElement("label", null, "会话名称", /* @__PURE__ */ React.createElement("input", { required: true, maxLength: 120, value: title, onChange: (e) => setTitle(e.target.value) })), needsProject && (page !== "import" || preview) && /* @__PURE__ */ React.createElement("label", null, "目标项目", /* @__PURE__ */ React.createElement("select", { value: project, onChange: (e) => setProject(e.target.value) }, /* @__PURE__ */ React.createElement("option", { value: "" }, "选择项目"), projects.filter((w) => page !== "move" || w.path !== row.cwd).map((w) => /* @__PURE__ */ React.createElement("option", { key: w.id, value: w.id }, w.title, " · ", w.path))), !projects.length && /* @__PURE__ */ React.createElement("small", null, "请先在 DSH 侧栏添加项目。")), page === "export" && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("label", null, "导出格式", /* @__PURE__ */ React.createElement("select", { value: format, onChange: (e) => setFormat(e.target.value) }, Object.keys(formats).map((k) => /* @__PURE__ */ React.createElement("option", { key: k, value: k }, formats[k])))), /* @__PURE__ */ React.createElement("p", null, { codex: "将文件放入 CODEX_HOME/sessions/年/月/日，使用 codex resume 和文件名中的 UUID 续聊。", qoder: "将 JSONL 放入 ~/.qoder/projects/ 对应项目目录，使用文件名中的 ID 恢复。", opencode: "在目标项目中执行 opencode import 文件路径。", dsh: "可用本插件重新导入。", markdown: "适合阅读和分享。" }[format])), (page === "export" || preview) && /* @__PURE__ */ React.createElement("p", null, "只转换用户与助手的文本。工具、推理、附件及环境指令不会转移。请留意正文中的敏感信息。"), page === "move" && /* @__PURE__ */ React.createElement("p", null, "目标会话将使用新项目的工作目录和新 ID。校验通过后移除原会话。项目文件和历史消息中的路径保持原样。"), page === "copy" && /* @__PURE__ */ React.createElement("p", null, "保留原会话，在目标目录建立独立副本。", !unlocked && "如需迁移已打开的会话，请重启 DSH 后从其他会话进入管理。"), page === "archive" && /* @__PURE__ */ React.createElement("p", null, "会话移至「已归档」，可以随时恢复。"), page === "restore" && /* @__PURE__ */ React.createElement("p", null, "会话将重新出现在项目列表中。"), ["delete", "move"].includes(page) && !unlocked && /* @__PURE__ */ React.createElement("p", { className: "danger" }, row.children ? "含有子会话，当前仅允许复制。" : "此会话仍由 DSH 持有，请重启后从其他会话进入管理。"), page === "delete" && unlocked && /* @__PURE__ */ React.createElement("label", null, /* @__PURE__ */ React.createElement("p", { className: "danger" }, "永久删除该会话的本地日志，无法撤销。项目文件、外部源会话及独立附件不受影响。"), "输入会话 ID 的末 6 位「", row.id.slice(-6), "」确认", /* @__PURE__ */ React.createElement("input", { autoComplete: "off", value: confirm, onChange: (e) => setConfirm(e.target.value) })), page !== "actions" && (page !== "import" || preview) && /* @__PURE__ */ React.createElement("div", { className: "bottom" }, /* @__PURE__ */ React.createElement("button", { type: "button", disabled: busy, onClick: () => choose() }, "取消"), /* @__PURE__ */ React.createElement("button", { type: "submit", disabled, className: page === "delete" ? "remove" : "primary" }, labels[page]))));
    }
    function Overlay() {
      const [shown, setShown] = useState(false);
      useEffect(() => {
        launch = () => setShown(true);
        return () => {
          launch = null;
        };
      }, []);
      return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("style", null, style_default), shown && /* @__PURE__ */ React.createElement(Panel, { close: () => setShown(false) }));
    }
    const Launcher = () => /* @__PURE__ */ React.createElement(Button, { name: "manage", hint: "会话管理", className: "dsm-launch", onClick: () => launch?.() });
    const Settings = () => /* @__PURE__ */ React.createElement("button", { className: "dsm-launch", onClick: () => launch?.() }, /* @__PURE__ */ React.createElement(Icon, { name: "manage" }), "打开会话管理");
    return { inject: ["slots"], apply(context) {
      ctx = context;
      function register(name, component, extra = {}) {
        ctx.slots.inject(name, () => ctx.slots.register({ name, id, registrant: id, order: 30, ...extra }, component));
      }
      register("shell.overlay", Overlay);
      register("conversation.session.header.utilities", Launcher);
      register("settings.section", Settings, { label: "会话管理" });
    } };
  } });
})();
