@echo off
setlocal
cd /d "%~dp0"
set "HOST=127.0.0.1"
set "PORT=8789"
echo Open http://127.0.0.1:8789 in a browser. Press Ctrl+C to stop.
if exist "%~dp0quietinvoice.exe" (
  "%~dp0quietinvoice.exe"
) else (
  cargo run --locked
)
if errorlevel 1 pause
