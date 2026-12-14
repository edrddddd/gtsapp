$tools = Join-Path $env:LOCALAPPDATA 'Temp\gts-toolkit'
if (!(Test-Path "$tools\node-v22.22.0-win-x64\node.exe")) { throw 'Instala Node 22, Git, JDK y Android SDK como indica README.md.' }
$env:JAVA_HOME = "$tools\jdk17.0.21_1"
$env:ANDROID_HOME = "$tools\sdk"
$env:Path = "$tools\node-v22.22.0-win-x64;$tools\git\cmd;$env:JAVA_HOME\bin;$env:ANDROID_HOME\platform-tools;$env:ANDROID_HOME\build-tools\36.0.0;$env:Path"
node --version
git --version
