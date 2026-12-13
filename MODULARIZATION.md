# Modularization

Java 游戏按下面几层拆开。行为与中文文案保持原样；根目录的 `mainline` 和 `research` 仍是原来的类名，只负责把调用转给新类。

## 布局

- `mysteriousgame/core/GameSession`：原 `main` 上的时钟、事件列表、`loadedgame`、`startskipdate`、`currentplayer`。
- `mysteriousgame/core/GameIO`：文本端口。`print` / `println` / `newline` / `printOptions` / `delay` 和 `getInput()` 都转到当前 `GameUI`。`main.print` 仍可用，内部转给 `GameIO`。
- `mysteriousgame/core/CalendarMath`：纯日期计算（2 月固定 28 天，2025-09-01 为星期一）。不读 `GameSession`。
- `mysteriousgame/systems/`：从 `mainline` 和 `research` 拆出的实现。
  - `CalendarSystem`：考试日、校历、上学日、假期、skip。日期函数转给 `CalendarMath`。
  - `AcademicsSystem`：上课、遗忘、精力、体育、期中期末、GPA、AP、每日考试流程入口。
  - `StandardizedSystem`：SAT / 托福。
  - `ContestSystem`：竞赛日程与成绩。
  - `AdmissionsSystem`：选校、文书、录取分和早申/RD。
  - `ResearchCatalog`、`ResearchProgress`、`ResearchSubmissionPipeline`：主题、每日推进、投稿时间线。
- `mysteriousgame/domain/`：`player` 的视图。存档仍是 v3 的平铺字段，见 `mysteriousgame/domain/README.md`。
- `data/`：学校、专业、竞赛、科研主题。缺失时用各类里的嵌入默认值，因此只带着 `build/` 也能跑。
- `club` / `activity`：仍是占位类，已标 `@Deprecated`。

跳过日期时，界面只抛出带 `targetDate` 的 `SkipException`。`main.game` 再调用 `skipsetdate`。

## Web

Web 端按同样的边界拆开：`web/js/engine/session.js`、`calendarMath.js`、`systems/`，`mainline.js` 和 `research.js` 只转发。`domain/` 是 player 的视图，不进 v3 存档。

GitHub Pages 只发布 `web/`。目录 JSON 的源文件在仓库根 `data/`，`web/data/` 是同一份副本。`systems/catalogs.js` 在 Node 里先读仓库根 `data/`，在浏览器里先读 `web/data/`，都没有或解析失败时用代码里的默认数据。改学校、专业、竞赛或科研主题时，两处 JSON 要一起改。

## SoftField 与界面分区

- `mysteriousgame/core/SoftField.java` 与 `web/js/engine/softField.js`：固定权重软激活，调制特殊事件/上课/竞赛，期望仍贴近原常数。
- Web UI：顶栏工具 + **状态栏**（含张力）+ **叙事区** + **选项面板** + 输入行；引擎经 `io.status` 推送结构化 HUD。
