# 测试说明

这些测试不参与游戏构建（`run_game.bat/.command` 只编译根目录的 `*.java`，依赖经 `-sourcepath .` 自动编入），
需要手动编译运行。

## 构建游戏

```powershell
cd <repo-root>
javac -encoding UTF-8 -sourcepath . -d build *.java
```

## 冒烟 + 纯逻辑测试（无需图形界面）

```powershell
javac -encoding UTF-8 -sourcepath . -d build *.java
$smoke = Join-Path $env:TEMP 'mg_smoke'
$homeDir = Join-Path $env:TEMP 'mg_smoke_home'
javac -encoding UTF-8 -cp build -d $smoke tests\mysteriousgame\RefactorSmokeTest.java tests\mysteriousgame\PureLogicTest.java
java "-Duser.home=$homeDir" -cp "build;$smoke" mysteriousgame.RefactorSmokeTest $homeDir
java "-Duser.home=$homeDir" -cp "build;$smoke" mysteriousgame.PureLogicTest
```

覆盖内容：ConsoleUI 旧输入语义、自定义 GameUI 接管输出/输入、手动存档回调、
`GameStorage` 抽象下的完整状态往返（时钟 + player + 每日/未来事件列表 + startskipdate）、
`FileGameStorage` 文件后端、version=2 旧 JSON 兼容、`SkipException.targetDate`（UI 不改日期，编排层跳日）、
以及 `PureLogicTest`（CalendarMath / AP·托福·SAT·申请分 / 目录加载）。

## Web

```powershell
cd web
npm test
```

## 旧的临时测试

历史测试位于 `%TEMP%\mg_*_test`（例如 `mg_adm_test`、`mg_research_test`、`mg_feat_test`），
编译方式：

```powershell
javac -encoding UTF-8 -cp build -d %TEMP%\mg_test_out %TEMP%\mg_adm_test\mysteriousgame\AdmissionTest.java
java "-Duser.home=%TEMP%\mg_test_home" -cp "build;%TEMP%\mg_test_out" mysteriousgame.AdmissionTest
```

注意：务必用独立的 `-Duser.home`（PowerShell 请给整段加引号），否则测试会写入真实存档目录 `~/.mysteriousgame`。
其中 `mg_json_test` 里断言 JSON `"version": 2` 的一条检查需要改成 `3`（存档格式升级是有意的）。
`GuiTest` 原本是按“快速构建”写的，可用 `-Dmysteriousgame.ui.charDelayMs=0` 关闭逐字延时后运行。
