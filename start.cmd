@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js is missing. Install it from https://nodejs.org and start this again. & pause & exit /b 1)
start "" http://localhost:8080
node server.mjs
pause
