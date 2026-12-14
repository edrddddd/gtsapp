$ErrorActionPreference = 'Stop'
$keys = Join-Path $env:LOCALAPPDATA 'GTS-Academy-Demo'
$store = Join-Path $keys 'demo.p12'
$protected = Join-Path $keys 'clave.dpapi'
$inputApk = Join-Path $PSScriptRoot 'android\app\build\outputs\apk\release\app-release.apk'
$dest = Join-Path $PSScriptRoot 'GTS-Academy.apk'
$signer = Join-Path $env:ANDROID_HOME 'build-tools\36.0.0\apksigner.bat'
if (!(Test-Path $inputApk)) { throw 'Falta compilar app-release.apk' }
try {
 if (!(Test-Path $keys)) {
    New-Item -ItemType Directory -Path $keys | Out-Null
    $bytes = New-Object byte[] 36
    $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
    $rng.GetBytes($bytes)
    $rng.Dispose()
    $env:GTS_SIGN_PASS = [Convert]::ToBase64String($bytes)
    ConvertTo-SecureString $env:GTS_SIGN_PASS -AsPlainText -Force | ConvertFrom-SecureString | Set-Content -LiteralPath $protected
    & "$env:JAVA_HOME\bin\keytool.exe" -genkeypair -alias gtsdemo -storetype PKCS12 -keystore $store -storepass:env GTS_SIGN_PASS -keyalg RSA -keysize 3072 -sigalg SHA256withRSA -validity 3650 -dname 'CN=GTS Academy Demo'
    if ($LASTEXITCODE) {throw 'No se pudo generar la firma'}
 } else {
    $secure = Get-Content -LiteralPath $protected | ConvertTo-SecureString
    $env:GTS_SIGN_PASS = [System.Net.NetworkCredential]::new('', $secure).Password
 }
 & $signer sign --ks $store --ks-key-alias gtsdemo --ks-pass env:GTS_SIGN_PASS --v4-signing-enabled false --out $dest $inputApk
 if ($LASTEXITCODE) {throw 'No se pudo firmar'}
 & $signer verify --verbose --print-certs $dest
 if ($LASTEXITCODE) {throw 'Firma invalida'}
} finally {
 Remove-Item Env:GTS_SIGN_PASS -ErrorAction SilentlyContinue
}
