@echo off
cd /d "D:\Khanect OMNI\apps\web-vite"
"C:\Users\Acer\AppData\Roaming\npm\pnpm.cmd" exec vp dev --configLoader native --config vite.config.mjs --host 0.0.0.0 --port 3000 1>>"D:\Khanect OMNI\.codex-web-vite-dev.log" 2>>"D:\Khanect OMNI\.codex-web-vite-dev.err.log"
