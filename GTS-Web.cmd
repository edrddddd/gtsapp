@echo off
setlocal
cd /d "%~dp0"
set "NODE_PORTABLE=%LOCALAPPDATA%\Temp\gts-toolkit\node-v22.22.0-win-x64"
if exist "%NODE_PORTABLE%\node.exe" set "PATH=%NODE_PORTABLE%;%PATH%"
where.exe node >nul 2>&1
if errorlevel 1 (
  echo Instala Node.js 22 para ejecutar GTS Academy.
  exit /b 1
)
if not exist "node_modules\react-native-web\package.json" (
  call npm.cmd ci
  if errorlevel 1 exit /b 1
)
set "EXPO_OFFLINE=1"
node node_modules/expo/bin/cli start --web --localhost --port 3000 %*
