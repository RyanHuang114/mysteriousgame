#!/bin/bash
# Mysterious Game 源码启动器：检查 GitHub 版本，自动更新源码后编译启动
cd "$(dirname "$0")" || exit 1

VERSION_URL="https://raw.githubusercontent.com/RyanHuang114/mysteriousgame/main/version.txt"
ZIP_URL="https://github.com/RyanHuang114/mysteriousgame/archive/refs/heads/main.zip"

LOCAL_VERSION=""
if [ -f version.txt ]; then
    LOCAL_VERSION="$(tr -d '[:space:]' < version.txt)"
fi

REMOTE_VERSION=""
if command -v curl >/dev/null 2>&1; then
    REMOTE_VERSION="$(curl -fsSL --max-time 10 "$VERSION_URL" 2>/dev/null | tr -d '[:space:]')"
fi

if [ -n "$REMOTE_VERSION" ] && [ "$REMOTE_VERSION" != "$LOCAL_VERSION" ]; then
    echo "发现新版本：${LOCAL_VERSION:-未知} -> $REMOTE_VERSION，正在更新..."
    TMP_DIR="$(mktemp -d)"
    if curl -fsSL --max-time 60 "$ZIP_URL" -o "$TMP_DIR/update.zip"; then
        if command -v unzip >/dev/null 2>&1 && unzip -q "$TMP_DIR/update.zip" -d "$TMP_DIR/extract"; then
            NEW_SRC="$(find "$TMP_DIR/extract" -maxdepth 1 -type d -name 'mysteriousgame-*' | head -n 1)"
            if [ -n "$NEW_SRC" ]; then
                BACKUP_DIR="backup_$(date +%Y%m%d_%H%M%S)"
                mkdir -p "$BACKUP_DIR"
                cp -f *.java "$BACKUP_DIR" 2>/dev/null
                if [ -d mysteriousgame ]; then
                    mkdir -p "$BACKUP_DIR/mysteriousgame"
                    cp -R mysteriousgame/. "$BACKUP_DIR/mysteriousgame/" 2>/dev/null
                fi
                if [ -d data ]; then
                    mkdir -p "$BACKUP_DIR/data"
                    cp -R data/. "$BACKUP_DIR/data/" 2>/dev/null
                fi
                for f in version.txt start.txt 框架.txt run_game.command run_game.bat MODULARIZATION.md; do
                    [ -f "$f" ] && cp -f "$f" "$BACKUP_DIR" 2>/dev/null
                done
                cp -f "$NEW_SRC"/*.java . 2>/dev/null
                if [ -d "$NEW_SRC/mysteriousgame" ]; then
                    mkdir -p mysteriousgame
                    cp -R "$NEW_SRC/mysteriousgame/." mysteriousgame/ 2>/dev/null
                fi
                if [ -d "$NEW_SRC/data" ]; then
                    mkdir -p data
                    cp -R "$NEW_SRC/data/." data/ 2>/dev/null
                fi
                for f in version.txt start.txt 框架.txt run_game.command run_game.bat MODULARIZATION.md; do
                    [ -f "$NEW_SRC/$f" ] && cp -f "$NEW_SRC/$f" . 2>/dev/null
                done
                echo "源码已更新，旧文件备份在 $BACKUP_DIR"
            else
                echo "更新包结构异常，继续使用本地版本。"
            fi
        else
            echo "更新包解压失败，继续使用本地版本。"
        fi
    else
        echo "更新包下载失败，继续使用本地版本。"
    fi
    rm -rf "$TMP_DIR"
fi

if ! command -v javac >/dev/null 2>&1; then
    echo "未找到 javac，请先安装 JDK 17/21。"
    read -r -p "按回车退出..." _
    exit 1
fi

mkdir -p build
NEED_BUILD=0
if [ ! -f build/mysteriousgame/main.class ]; then
    NEED_BUILD=1
else
    for f in *.java mysteriousgame/*/*.java mysteriousgame/*/*/*.java; do
        [ -f "$f" ] || continue
        if [ "$f" -nt build/mysteriousgame/main.class ]; then
            NEED_BUILD=1
            break
        fi
    done
fi
if [ "$NEED_BUILD" -eq 1 ]; then
    echo "正在编译..."
    if ! javac -encoding UTF-8 -sourcepath . -d build *.java; then
        echo "编译失败。如果刚更新过，可以从 backup_* 目录恢复旧源码。"
        read -r -p "按回车退出..." _
        exit 1
    fi
fi

echo "启动 Mysterious Game..."
java -cp build mysteriousgame.main
