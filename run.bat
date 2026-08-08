@echo off

start "" cmd /k "npm run dev"
timeout /t 1 /nobreak >nul
start firefox http://localhost:5174/