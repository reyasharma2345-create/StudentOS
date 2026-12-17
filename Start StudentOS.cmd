@echo off
setlocal
cd /d "%~dp0"
if not exist "frontend\dist\index.html" (
  pushd frontend
  call npm.cmd ci && call npm.cmd run build
  if errorlevel 1 (
    popd
    goto fail
  )
  popd
)
if not exist ".venv\Scripts\python.exe" (
  echo Preparing StudentOS. First start needs Python 3.12 and internet access.
  python -m venv .venv
  if errorlevel 1 goto fail
)
if not exist ".venv\studentos-ready" (
  ".venv\Scripts\python.exe" -m pip install --disable-pip-version-check -r backend\requirements.txt
  if errorlevel 1 goto fail
  echo ready>.venv\studentos-ready
)
".venv\Scripts\python.exe" -B launch.py
if errorlevel 1 goto fail
exit /b 0
:fail
echo Startup failed. Check the messages above and README.md.
pause
exit /b 1
