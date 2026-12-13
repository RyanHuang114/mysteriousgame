@echo off
chcp 65001 >nul
setlocal EnableExtensions
cd /d "%~dp0"

set "VERSION_URL=https://raw.githubusercontent.com/RyanHuang114/mysteriousgame/main/version.txt"
set "ZIP_URL=https://github.com/RyanHuang114/mysteriousgame/archive/refs/heads/main.zip"

set "REMOTE="
for /f "usebackq delims=" %%v in (`curl -fsSL --max-time 10 "%VERSION_URL%" 2^>nul`) do set "REMOTE=%%v"

set "LOCAL="
if exist version.txt set /p LOCAL=<version.txt

if not "%REMOTE%"=="" if not "%REMOTE%"=="%LOCAL%" (
    echo 发现新版本：%LOCAL% -^> %REMOTE%，正在更新...
    curl -fsSL --max-time 60 "%ZIP_URL%" -o update.zip
    if exist update_tmp rmdir /s /q update_tmp
    mkdir update_tmp
    tar -xf update.zip -C update_tmp
    set "SRC="
    for /d %%d in (update_tmp\*) do set "SRC=%%d"
    if not "%SRC%"=="" (
        set "BACKUP=backup_%DATE:/=%_%TIME::=%"
        set "BACKUP=%BACKUP: =%"
        mkdir "%BACKUP%"
        copy /y *.java "%BACKUP%" >nul 2>nul
        if exist mysteriousgame xcopy /e /i /y mysteriousgame\* "%BACKUP%\mysteriousgame" >nul 2>nul
        if exist data xcopy /e /i /y data\* "%BACKUP%\data" >nul 2>nul
        copy /y version.txt start.txt 框架.txt run_game.command run_game.bat MODULARIZATION.md "%BACKUP%" >nul 2>nul
        copy /y "%SRC%\*.java" . >nul 2>nul
        if not exist mysteriousgame mkdir mysteriousgame
        if exist "%SRC%\mysteriousgame" xcopy /e /i /y "%SRC%\mysteriousgame\*" "mysteriousgame" >nul 2>nul
        if exist "%SRC%\data" (
            if not exist data mkdir data
            xcopy /e /i /y "%SRC%\data\*" "data" >nul 2>nul
        )
        copy /y "%SRC%\version.txt" . >nul 2>nul
        copy /y "%SRC%\start.txt" . >nul 2>nul
        copy /y "%SRC%\框架.txt" . >nul 2>nul
        copy /y "%SRC%\run_game.command" . >nul 2>nul
        copy /y "%SRC%\run_game.bat" . >nul 2>nul
        if exist "%SRC%\MODULARIZATION.md" copy /y "%SRC%\MODULARIZATION.md" . >nul 2>nul
        echo 源码已更新，旧文件备份在 %BACKUP%
    )
    rmdir /s /q update_tmp
    del /q update.zip
)

if not exist build mkdir build
echo 正在编译...
javac -encoding UTF-8 -sourcepath . -d build *.java
if errorlevel 1 (
    echo 编译失败。如果刚更新过，可以从 backup_* 目录恢复旧源码。
    pause
    exit /b 1
)

echo 启动 Mysterious Game...
java -cp build mysteriousgame.main
pause
