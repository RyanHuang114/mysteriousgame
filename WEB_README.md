# Mysterious Game — Web Edition

纯前端（HTML + CSS + 原生 JavaScript）的《Mysterious Game》网页版，可直接作为静态站点部署到 GitHub Pages。
**不需要 JVM、Java、WASM、Worker、SharedArrayBuffer、Service Worker 或任何服务端进程。**

预期公开地址：<https://ryanhuang114.github.io/mysteriousgame/>

---

## 目录结构

```
web/
├── index.html                 # 页面骨架（全部使用相对路径，适配 GitHub Pages 子路径）
├── .nojekyll                  # 关闭 GitHub Pages 的 Jekyll 处理
├── css/style.css              # 样式
├── data/                      # 学校、专业、竞赛、科研主题 JSON（与仓库根 data/ 内容相同，供只部署 web/ 的 GitHub Pages 使用）
├── js/
│   ├── engine/                # 纯游戏逻辑层：不依赖 DOM / 浏览器 API
│   │   ├── main.js            # 启动流程、主循环、选课、输出门面（main.java 移植）
│   │   ├── session.js         # 时钟、事件列表、读档标记、当前玩家（GameSession）
│   │   ├── calendarMath.js    # 纯日期计算（2 月固定 28 天，2025-09-01 为星期一）
│   │   ├── mainline.js        # 主线门面，转发到 systems/
│   │   ├── research.js        # 科研门面，转发到 systems/
│   │   ├── systems/           # 校历、学业、标化、竞赛、申请、科研（对应 Java mysteriousgame/systems）
│   │   ├── domain/            # player 子域视图；不写入 v3 存档
│   │   ├── specialevent.js    # 特殊事件（specialevent.java 移植）
│   │   ├── cheatevent.js      # 作弊系统（cheatevent.java 移植）
│   │   ├── achievements.js    # 成就系统（achievements.java 移植）
│   │   ├── result.js          # 结局判定（result.java 移植）
│   │   ├── player.js          # 玩家状态（player.java 移植）
│   │   ├── entities.js        # contest / College / classmate / 科研实体等
│   │   ├── input.js           # 输入校验、Y/N 归一、skip 指令（gameinput.java / GameUI 移植）
│   │   ├── save.js            # 完整状态 JSON 存档 / 读档 / 存档校验
│   │   ├── io.js              # 引擎与 UI 的唯一边界（输出/输入/存档）
│   │   ├── rng.js             # 随机数（java.util.Random 算法，可注入种子）
│   │   └── util.js            # Java 语义辅助（整数除法、String.format 等）
│   └── ui/
│       └── app.js             # 唯一操作 DOM 的文件：文本渲染、选项按钮、输入框、文件存档
├── test/                      # Node 测试（不参与部署，GitHub Pages 不会展示其入口）
└── package.json               # 仅用于 ESM 标记与本地测试脚本（GitHub Pages 忽略）
serve-web.js                   # 可选：本地静态服务器（无任何特殊响应头）
.github/workflows/pages.yml    # GitHub Actions：部署 web/ 到 GitHub Pages
WEB_README.md                  # 本文件
```

---

## 本地运行

需要 Node.js（开发机 v26.13.1 已验证）。**玩家游玩不需要 Node，也不需要 Java。**

```powershell
cd C:\Users\ryanh\Desktop\mysteriousgame
node serve-web.js
```

打开 <http://127.0.0.1:8080/> 即可游玩。服务器只是纯静态文件服务（没有 COOP/COEP 等特殊响应头），
任何静态服务器（`python -m http.server`、`npx serve`、GitHub Pages、Nginx…）都能运行它。

可选参数：`node serve-web.js --port 9000 --host 127.0.0.1`。

> 不建议直接双击 `web/index.html`（`file://` 下浏览器会拦截 ES module 加载），请用静态服务器访问。

---

## 部署到 GitHub Pages

1. 把 `web/` 和 `.github/workflows/pages.yml` 提交并推送到仓库 `main` 分支。
2. 仓库 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。
3. 推送后 Actions 会运行 “Deploy web game to GitHub Pages”：
   `actions/upload-pages-artifact` 上传 `web/`，`actions/deploy-pages` 发布。
4. 站点地址为 `https://<用户名>.github.io/<仓库名>/`（本项目：<https://ryanhuang114.github.io/mysteriousgame/>）。

权限要求已在 workflow 中配置：`contents: read`、`pages: write`、`id-token: write`；触发条件为
`push: branches: [main]` 与 `workflow_dispatch`。

`web/` 内所有资源均为相对路径，`web/.nojekyll` 已包含。学校、专业、竞赛和科研主题的源文件在仓库根目录 `data/`，`web/data/` 是同一份副本，Pages 只上传 `web/` 时仍然能读到。改这些 JSON 时两处一起改。引擎会先按运行环境找其中一份，找不到或解析失败就用代码里的默认数据。

---

## UI 与选项规则

- 顶部：**保存到文件**、**从文件读档**、**清除浏览器备份**、**刷新页面**。
- 中间：游戏文本（与原 Java 版输出文字、顺序一致；`main.print` 行按桌面版 25ms/字逐字显示，`printline`/`printoptions` 行保持即时显示）。
- 选项区：提示给出 **1–6 个编号选项**时显示可点击按钮；**超过 6 个**时显示文字输入框，不再显示额外的黄色提示行；
  Y/N 询问显示「是 / 否」按钮。
- 底部输入框：任何提示都可直接键入后回车（姓名、数字、答题、`skip` 跳日指令等）。

---

## 存档：本地 JSON 文件（主要方式）

**保存到文件**：
- Chromium（Chrome / Edge）在安全上下文（GitHub Pages 的 HTTPS 或 `localhost`）下使用
  **File System Access API** `showSaveFilePicker()`，弹出系统“另存为”对话框；
- 其他浏览器（Firefox / Safari 等）或 API 不可用时，自动回退为 **Blob + `<a download>`** 下载。
- 文件名为 `mysteriousgame-save-YYYYMMDD-HHMM.json`（使用保存时的真实本地时间）。
- 内容是 **带版本号、缩进格式（人类可读）的完整状态 JSON**（`JSON.stringify(state, null, 2)`）。

**从文件读档**：
- Chromium 使用 `showOpenFilePicker()`；其他浏览器回退到 `<input type="file" accept=".json,application/json">`。
- 读入后会**先校验**（JSON 可解析、`version` 为 3 或兼容的 2、日期字段齐全、player 数据完整）；
  校验失败只显示错误状态，**不会影响当前正在进行的游戏**。
- 校验通过后会把文件内容作为下一局的读档来源，按原版启动流程自动选择“读档”并恢复完整状态
  （时钟、年级/学期、player 全部字段、竞赛、科研、同学、活动、申请、事件队列、随机数状态），
  相当于原版的“重新打开游戏 → 读档”。
- **两个按钮都可在游戏等待输入时点击，不会回答/消耗当前提示。**

**localStorage**：仅作为每天结束时的自动崩溃备份（键名 `mysteriousgame.save`），不再是手动存档的主机制；
可在顶部“清除浏览器备份”删除。关闭浏览器后恢复游戏请使用本地 JSON 文件。

### 存档 JSON 结构（version 3 = 完整状态；读档同时兼容 version 2）

```json
{
  "version": 3,
  "year": 2025,
  "month": 9,
  "day": 27,
  "grade": 10,
  "semester": 1,
  "dailyeventlist": [],
  "futureeventlist": [],
  "futureeventtime": [],
  "startskipdate": 0,
  "loadedgame": false,
  "rng": { "main": "…", "shuffle": "…", "schedule": "424242" },
  "player": {
    "name_": "浏览器测试玩家",
    "money": 250,
    "live": 110,
    "mood": 110,
    "subjectlist": ["AP Physics 1 & CM", "AP CSA", "AP Precalculus", "Discrete Mathematics", "Pre-AP Literature", "AP Language", "语文", "历史", "地理"],
    "contests": [ { "__t": "contest", "name": "BPhO", "…": "…" } ],
    "classmates": [ { "__t": "classmate", "name_": "…", "gender_": "男", "favorability_": 5, "relation_": "" } ],
    "…": "（player 全部字段 + 科研/申请/成就等实体与列表）"
  },
  "savedAt": "2026-12-13T01:06:00.000Z"
}
```

实体内用 `__t` 标记类型（`contest` / `college` / `classmate` / `researchproject` / `researchsubmission` / `researchcooldown` / `schoolactivitystate`），
读档时还原为对应 JS 类实例。

---

## 实现说明 / 与原 Java 版的差异

- 事件逻辑、提示语、菜单文字、数值公式均从 Java 源码逐方法移植（以仓库 `main` 分支当前游戏逻辑为准），包括：
  - 每日主循环顺序（show → 结局判定 → 选课/校历 → 事件队列 → 结算 → 时间推进 → 存档）；
  - 课程/期中期末/AP/竞赛/科研/作弊/标化/申请季/成就/结局判定；
  - `gameinput` 的空输入过滤、Y/N 归一、数字范围校验、`skip` 跳日指令。
- **每日精力公式为最新平衡**：`((live / 10) - 1) / 2 + 3`（Java 整数除法语义；live=110→8、100→7、80→6、60→5、40→4、20→3、0→3）。
- 输出文字与 Java 版的差异仅在展示层：
- 原版 Swing 逐字打印 + 点击跳过；网页版 `main.print` 行按 25ms/字逐字显示，`printline`/`printoptions` 等原本非逐字的行即时显示（文字内容与顺序不变）；点击日志区域会立即显示当前行剩余文字，下一行仍然逐字显示。
  - 原版每天结束有 2.5 秒等待；网页版移除该等待。
  - 网页版在日志中回显玩家输入（`> 答案`），与原桌面版回显输入的行为一致。
- 完整状态存档额外保存随机数生成器状态（桌面版不保存），使“完整状态”更完整。
- 原 Java 桌面版的旧版 `save.dat`（Java 序列化）与文件位置的 `save.json` 无法直接在浏览器读取；网页版使用本地 JSON 文件 + localStorage 自动备份。
- 事件列表 `conflicts` / `schoolactivities` 在原版中为空列表，网页版同样为空（保留结构）。

---

## 测试

### 无浏览器引擎测试（Node）

```powershell
cd web
npm test                         # 引擎冒烟 + 存档往返
node test/import-smoke.mjs       # 模块加载、精力公式、日历、skip 不改时钟、目录 JSON
node test/autoplay-smoke.mjs     # 规则玩家自动游玩（冒烟）
node test/save-load-test.mjs     # 两进程模拟“存档 → 关闭重开 → 读档”，逐字段比对完整状态
```

### 浏览器端到端测试（Chrome headless + CDP，无 Playwright 依赖）

```powershell
cd web
node test/browser-test.mjs
```

覆盖（28 项断言，最近一次运行 28/28 通过）：
首页加载与文字输出、Y/N 按钮、≤6 选项按钮、8 选项走文字输入、点按钮提交答案、
**保存到文件**（File System Access 分支 + `<a download>` 回退分支、文件名格式、人类可读 JSON、
保存不消耗待输入提示）、**从文件读档**（游戏等待输入时读档、刷新页面后读档、完整状态逐字段一致）、
坏文件被拒绝且不破坏当前游戏。

> 无头 Chrome 会强制走 `<a download>` / `<input type=file>` 回退分支；File System Access 分支通过
> 伪造 picker（不弹系统对话框）验证了代码路径。真实系统“另存为/打开”对话框需要人工在 Chrome/Edge 中点击验证。

### 与 Java 原版的差分测试（开发期验证，不在部署物中）

移植时构造了“确定性 Java oracle”：把 Java 源码复制到临时目录，仅把随机数、`Thread.sleep`、文件存档等
环境相关部分替换为确定性实现（并应用最新精力公式），用同一串输入同时驱动 Java 与 JS 引擎，逐行比较输出。
结果：两条覆盖完整三年流程的路线（2240 个输入 / 16865 行文本；2202 个输入 / 16889 行文本，包含科研、
AP/托福/SAT、竞赛、申请季、结局等分支）**输出逐行完全一致**。
该 oracle 只存在于开发机临时目录，不属于 `web/` 部署内容，浏览器中不运行任何 Java。

---

## 已知限制

- 需要支持 ES modules 与 `localStorage` 的较新浏览器（Chrome/Edge/Firefox/Safari 近两年版本均可）。
- **File System Access API** 仅 Chromium 系（Chrome/Edge）在安全上下文（HTTPS / localhost）可用；
  Firefox/Safari 使用“下载文件 + 文件选择框”回退，功能等价但交互多一步。
- 隐私模式、清理站点数据后 localStorage 备份会丢失（本地 JSON 文件不受影响）。
- 一局完整游戏约 1.7 万行文本，DOM 行数较多，现代浏览器可正常运行。
- 点击日志区域可立即显示当前行剩余文字（与原 Swing 的点击跳过一致）；逐字打字按 `main.print` 行的 25ms/字显示，非逐字行保持即时显示；属于展示层差异。
