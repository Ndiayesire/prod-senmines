@echo off
cd /d "%~dp0"
if not exist "node_modules\better-sqlite3" (
  echo Installation des dependances...
  call npm install --omit=dev
)
start "Senegal Mines" /MIN cmd /c node server.js
timeout /t 1 /nobreak >nul
start "" http://localhost:4173
