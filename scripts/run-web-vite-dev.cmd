@echo off
setlocal

cd /d "%~dp0..\apps\web-vite"
start "" /b "C:\Program Files\nodejs\node.exe" "C:\Users\Acer\AppData\Roaming\npm\node_modules\vite-plus\bin\vp" dev --configLoader native --config vite.config.mjs --host 127.0.0.1 --port 3000

endlocal
