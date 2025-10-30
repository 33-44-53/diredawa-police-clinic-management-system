@echo off
echo Restarting Laravel server...
taskkill /F /IM php.exe 2>nul
timeout /t 2 /nobreak >nul
start cmd /k "cd /d %~dp0 && php artisan serve --host=0.0.0.0 --port=8000"
echo Server restarted on http://localhost:8000
