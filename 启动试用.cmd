@echo off
chcp 65001 >nul
cd /d "%~dp0"
set "NODE_DIR=%~dp0.runtime\node-v22.17.0-win-x64"
set "PATH=%NODE_DIR%;%PATH%"
start "猴击俱乐部" http://127.0.0.1:5173/
call "%NODE_DIR%\npm.cmd" run dev -- --host 127.0.0.1 --port 5173

