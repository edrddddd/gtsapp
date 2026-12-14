@echo off
setlocal
cd /d "%~dp0"
set "GTS_TOOLS=%LOCALAPPDATA%\Temp\gts-toolkit"
if exist "%GTS_TOOLS%\node-v22.22.0-win-x64\node.exe" (
 set "JAVA_HOME=%GTS_TOOLS%\jdk17.0.21_1"
 set "ANDROID_HOME=%GTS_TOOLS%\sdk"
 set "PATH=%GTS_TOOLS%\node-v22.22.0-win-x64;%GTS_TOOLS%\git\cmd;%GTS_TOOLS%\jdk17.0.21_1\bin;%GTS_TOOLS%\sdk\platform-tools;%GTS_TOOLS%\sdk\build-tools\36.0.0;%PATH%"
)
echo GTS Academy - Terminal local
node --version
git --version
powershell.exe -NoProfile -NoExit
endlocal
