# dsh-session-management

面向 DeepSeek Harness 桌面版与 Web 版的会话管理插件。以 **DSH 0.3.0-rc.2** 为开发和测试基线。支持本地会话导入导出、批量迁移、回收站、重命名、归档与永久删除。可以单独安装，无需项目工作区插件。

## 安装

在 DSH 插件管理中添加 `https://github.com/Yangshford/dsh-session-management`。私有仓库需要本机 Git 有读取权限。也可以克隆到本地，在 DSH 插件管理中选择该目录。仓库已包含构建好的 `lib/client.js`，运行时无需安装开发依赖。

重启 DSH 后，点击会话标题栏的对话框图标，或从 **设置 → 会话管理** 打开。只允许已登录的 DSH 所有者使用管理接口。

## 继续其他工具的对话

1. 点击 **导入会话**。拖入一个不超过 32 MiB 的文件，或点选来源，读取 DSH 宿主所在机器上最近的 200 条记录。
2. 核对首条消息与消息数，填写名称，选择已在 DSH 添加的目标项目。
3. 导入后点击 **继续对话**。每次导入都创建独立会话。再次导入会另存一份。

| 来源 | 可读取的记录 | 反向导出后如何使用 |
| --- | --- | --- |
| Codex | `$CODEX_HOME/sessions` 下未压缩的 rollout JSONL，默认目录为 `~/.codex` | 将下载的 rollout 放入 `sessions/YYYY/MM/DD/`，执行 `codex resume <UUID>` |
| OpenCode | `opencode export <ID>` 生成的 JSON，或本机 SQLite 的 session / session_v2 表 | 在目标项目执行 `opencode import <文件路径>`，按需在 OpenCode 中选择可用模型 |
| Qoder CLI | `~/.qoder/projects` 下的 JSONL，支持链式 parts 及 message.content 结构 | 将 JSONL 放到 Qoder CLI 已有的对应项目目录，用文件名中的 ID 恢复 |
| 本插件 | DSH 文本包 JSON | 通过导入会话重新打开，亦可另存 Markdown 用于阅读 |

OpenCode 默认数据库为 `~/.local/share/opencode/opencode.db`，支持绝对路径环境变量 `OPENCODE_DB`。Windows 与 WSL 使用各自的用户目录，跨系统时直接选择文件即可。Qoder IDE 私有数据库及压缩的 Codex 记录未覆盖。

跨工具只转换用户和助手可见的文本。系统指令、工具执行、推理和附件不随文件转移。导入前请确认来源可信，导出前检查正文和工作路径中的隐私信息。反向导出只下载新文件，不会直接改写其他工具的数据。各 CLI 的索引和恢复行为可能随版本变化，跨工具回环测试覆盖格式转换，未在所有目标客户端实机验证。

## 会话管理

- 从「设置 → 会话管理」打开面板。勾选多条或全选当前筛选结果，点击「迁移」「删除」，或将选中的会话拖到左侧文件夹。确认前会显示处理数量，已打开、含子会话或已在目标目录的会话会跳过。操作逐条执行，部分失败时会列出原因。
- 批量删除和「移入回收站」将原记录保存在本机 `$DSH_HOME/trash/project-<uuid>/`。在「设置 → 会话管理 → 会话回收站」中恢复，兼容项目工作区 0.2 的回收记录。若原工作区已移除，请先重新添加同一路径。迁移后的副本会保留。
- 单独安装时按原生工作区选择目录。启用新版 [项目工作区](https://github.com/Yangshford/dsh-project-workspace) 后，可按项目名、文件夹名或路径搜索目标，并在同一项目的不同文件夹间迁移。项目侧栏支持拖动和右键操作。

- 点击会话可打开对话。搜索框支持名称、目录和 ID。悬停可直接重命名、迁移或导出，更多操作在右侧的省略号中。
- 选择目标文件夹并核对路径后确认迁移。DSH 会话头中的 cwd 不可修改，插件用新 ID 和目标目录重建原生事件日志，保留历史和归档、置顶状态。若旧日志曾切换工作根目录，会补记目标根目录。原项目文件、历史中的路径字符串、外部链接和其他插件按旧 ID 保存的状态不会迁移。
- 插件先持有原会话写锁，写入目标，重新读取并核对事件与会话头，再挂接到项目，最后把原记录移入回收站。写入或挂接失败时保留原记录，可能留下一个需要核对的新副本。**复制会话**始终保留原记录。
- 对于 DSH 仍持有的会话，可先复制。要迁移或删除，请完全重启 DSH 后从其他会话进入管理。含有子会话的主会话仅支持复制，子会话不单独展示。
- **已归档** 可恢复。**永久删除** 需要输入会话 ID 末六位，移除标准 DSH JSONL 存储中该会话目录的各代日志及锁文件，无法撤销。路径不匹配、目录含未知文件或会话被占用时会停止。共享附件、缓存、备份、外部工具的原记录和项目文件不在清理范围内。

<img src="docs/batch.png" alt="选择多条会话后迁移或删除" width="670">

<img src="docs/destination.png" alt="按项目分组搜索并确认迁移目标" width="480">

## 开发与验证

使用 Node.js 24 执行 `npm ci`、`npm run build`、`npm test`。测试使用临时目录中的 DSH 原生 Session Store、Session Data、JSONL 和 Zstd 持久化后端，项目注册表使用测试替身。测试不读取个人真实对话。

接口和格式参考 [DeepSeek Harness](https://github.com/deepseek-ai/DeepSeek-Harness/tree/dsh-v0.3.0-rc.2)、[dsh-chat-import](https://github.com/Nwflower/dsh-chat-import)、[Ferry](https://github.com/williamfzc/ferry) 和 [OpenCode CLI](https://opencode.ai/docs/cli/)。
