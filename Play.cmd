@echo off
setlocal
cd /d "%~dp0"
set "BAD_HAIRCUT_NODE=node.exe"
where node.exe >nul 2>nul
if not errorlevel 1 goto run
set "BAD_HAIRCUT_NODE=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
if exist "%BAD_HAIRCUT_NODE%" goto run
echo Node.js 20 or later is required.
pause
exit /b 1
:run
echo Open http://127.0.0.1:4173 in your browser.
"%BAD_HAIRCUT_NODE%" backend\server.mjs
pause
