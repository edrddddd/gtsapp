# Matriz de pruebas · GTS Academy

Los resultados corresponden únicamente al entorno indicado. Las pruebas SQL usan identidades transaccionales o aisladas. No sustituyen las pruebas desde Android.

| ID | Descripción | Procedimiento | Esperado | Obtenido | Estado |
|---|---|---|---|---|---|
| E01 | Tipos | npm run check | Sin errores | tsc finalizó con código 0 | Conforme |
| E02 | Claves y configuración | npm test | Sin credenciales de servidor | 18 archivos inspeccionados sin coincidencias de los patrones | Conforme parcial |
| E03 | Dependencias | npm audit | Sin avisos | 19 moderados y 6 altos en el árbol auditado | Abierto |
| E04 | Compatibilidad | npx expo install --check | Sin desviaciones | Dependencies are up to date | Conforme |
| E05 | Firma y permisos | apksigner verify y aapt dump badging | Firma válida, sin audio ni almacenamiento amplio | v2 y v3 válidas, certificado GTS Academy Demo, permisos en apk.txt | Solo demostración |
| E06 | Análisis MobSF | Analizar APK final y verificar SHA-256 | Informe reproducible | 62/100, un hallazgo alto y ocho advertencias | Ejecutado con hallazgos |
| C01 | CRUD en la nube | Ejecutar supabase/verify.sql | Alta, lectura, edición y baja verificadas | GTS CRUD + RLS OK, tres cursos tras la prueba | Conforme |
| C02 | Rol de alumno | Mismo script, cambiar identidad y editar precio o leer perfil ajeno | Cero filas | Ambas comprobaciones superadas | Conforme |
| C03 | Anónimo | npm run integration | Seis rechazos | HTTP 401 y código 42501 para las seis tablas | Conforme |
| C04 | Datos inválidos | Mismo comando, cuenta inexistente aleatoria | Acceso denegado | invalid_credentials | Conforme |
| R01–R06 | Aislamiento local | node tests/postgres.cjs | Solo datos propios, sin ascenso, sin duplicado, progreso restringido, historial protegido y PDF del titular | Seis grupos pasaron en PGlite con interfaces Auth y Storage de prueba | Conforme local |
| D01 | Rutas privadas | Sin sesión abrir gtsacademy://admin desde Android | Acceso sin datos privados | Sin dispositivo | Pendiente |
| D02 | Panel protegido | Abrir el mismo enlace con alumno | Redirección a inicio | Solo se probó la barrera de PostgreSQL | Pendiente |
| D03 | Registro y sesión | Confirmar correo, cerrar proceso, reabrir, cerrar sesión | Persistencia antes del cierre y bloqueo después | Sin dispositivo | Pendiente |
| D04 | Inscripción | Inscribir, comprobar material, cancelar y reinscribir | Un registro, acceso revocado al cancelar | Prueba local SQL únicamente | Pendiente móvil |
| D05 | Conectividad | Modo avión y actualizar, reconectar y reintentar | Mensaje y recuperación | Sin dispositivo | Pendiente |
| D06 | Cambio de contraseña | Solicitar enlace, abrir en el mismo móvil y cambiar en Perfil | Nueva contraseña válida | Sin correo de prueba | Pendiente |
| D07 | Certificados | Completar inscripción, vincular PDF y descargar con dos alumnos distintos | Solo el titular puede guardar el documento | Solo política aislada | Pendiente móvil |
| D08 | MobSF dinámico | Iniciar Dynamic Analyzer con dispositivo compatible y ejecutar D01–D07 | Trazas verificables | Sin dispositivo asociado | Pendiente |

## MobSF 4.7.2 · Análisis estático

Se ejecutó localmente el 13 de diciembre de 2026 usando la API interna de MobSF. Se desactivaron la subida a VirusTotal y el análisis de dominios relacionados con malware. La captura de tráfico y el análisis dinámico siguen pendientes. La puntuación automatizada no certifica seguridad.

La primera compilación obtuvo 51/100. Se sustituyó el certificado de depuración con SHA-1 por uno de demostración RSA de 3072 bits firmado con SHA-256. Se desactivaron las copias automáticas y se retiraron permisos de vibración y biometría. El análisis final ya no reportó hallazgos altos en el certificado. La única alerta alta restante se debe a que minSdk 24 permite ejecutar la aplicación en Android 7 sin parches. Para la demostración usa un teléfono actualizado. Antes de distribuir, revisa qué versiones con soporte aceptará la organización.

Las ocho advertencias cubren un receptor de AndroidX protegido por DUMP, posibles valores sensibles en código, uso de MD5, archivos temporales, ejecución dinámica de JavaScript, referencias HTTP, apertura de enlaces variables y posibles secretos. Las 660 cadenas candidatas del informe no equivalen a 660 claves válidas. El SDK de Supabase incluye el prefijo de una clave secreta en una comparación. La revisión por patrones no detectó una clave de servidor configurada en el cliente. Falta revisar manualmente cada coincidencia y contrastar las rutas reales de ejecución. Restringe los dominios de los materiales al catálogo institucional antes de una publicación abierta.

Consulta el [resumen comprobado](mobsf.txt). Los informes completos GTS-Academy.mobsf.pdf y GTS-Academy.mobsf.json permanecen fuera de Git porque contienen datos técnicos y cadenas extraídas del APK. El PDF tiene 50 páginas. Para obtener la evidencia 14 abre el informe en un lector de PDF y captura la identificación, puntuación, certificado y análisis del manifiesto. Evita mostrar valores sensibles.

Para repetir en el entorno de este equipo abre GTS-Terminal.cmd y ejecuta en PowerShell:

```powershell
$base = $PWD.Path
$tools = "$env:LOCALAPPDATA\Temp\gts-toolkit"
$env:PYTHONUTF8 = 1
$env:MOBSF_JAVA_DIRECTORY = "$env:JAVA_HOME\bin"
Set-Location "$tools\Mobile-Security-Framework-MobSF-master"
& "$tools\mobenv\Scripts\python.exe" "$base\tests\analizar_apk.py" "$base\GTS-Academy.apk"
Set-Location $base
node tests/report.cjs
```

## Evidencia y acciones

[Resultados de API](api.txt) · [SQL en la nube](nube.md) · [PostgreSQL local](postgres.txt) · [Inspección estática](static.txt) · [Dependencias](audit.json) · [APK](apk.txt)

La revisión de patrones no prueba ausencia total de secretos. La auditoría de npm incluye herramientas de desarrollo y dependencias transitivas. Revisar decode-uri-component, image-size, postcss, tar, glob y minimatch antes de distribuir. La corrección automática compatible no eliminó las alertas. Ensayar la actualización de Expo y Router en una rama, recalcular el informe y repetir la compilación. No aplicar cambios mayores forzados sin verificar compatibilidad. La nueva firma local de demostración sustituyó al certificado de depuración. Las constancias dependen del acceso al bucket privado y de la asociación correcta por el administrador.
