# Actividad 8 · Guía de capturas reales

En Windows usa Win + Mayús + S. En Android usa encendido y bajar volumen. Numera las imágenes del 01 al 15, conserva originales privados y oculta nombres de terceros, correos, claves, enlaces de sesión y contraseñas al entregar. La columna final indica qué buscar, sin anticipar el resultado. En los pasos táctiles no hace falta consola.

| N.º | Programa y acción exacta | Comando o dato que debes usar | Qué capturar |
|---|---|---|---|
|01|Explorador → PI3 → doble clic en GTS-Terminal.cmd.| `node --version` y después `npm.cmd -v`, `java -version`, `npx.cmd expo install --check` | Versiones y diagnóstico de compatibilidad. |
|02|VS Code → Archivo → Abrir carpeta → PI3. Expande app, (tabs), src, supabase y tests. Abre app.json.| Terminal → Nueva terminal → `npm.cmd run check` | Árbol, nombre, paquete y salida de TypeScript. Evita abrir .env. |
|03|Supabase → SQL Editor → New query. En una base nueva usa schema.sql una vez. En la existente abre el archivo en VS Code y verifica en SQL Editor sin reinstalar.| `select table_name from information_schema.tables where table_schema='public' order by 1;` → Run | Lista de las seis tablas. Distingue verificación de instalación original. |
|04|Supabase → Database → Schema Visualizer → public. Ajusta zoom para leer las relaciones.| Sin comando | profiles y courses unidos por enrollments, materiales y constancias. |
|05|Authentication → Sign In / Providers → Email. Después URL Configuration → Redirect URLs.| `gtsacademy://acceso` | Proveedor y retorno autorizado. Evita capturar secretos SMTP. |
|06|Android → Archivos → Descargas → GTS-Academy.apk → Instalar → Abrir. Si usas USB autorizado, abre PowerShell en PI3.| `adb devices` y `adb install -r GTS-Academy.apk` | Aplicación abierta y formulario de acceso. |
|07|Android → Crear cuenta → completar datos → abrir enlace del correo en el mismo teléfono. Cierra sesión y vuelve a entrar.| Usa tu cuenta de prueba | Bienvenida personalizada. Para la prueba negativa toma otra captura del error de contraseña. |
|08|Cursos → Buscar → escribir “datos” → categoría Datos → abrir tarjeta.| Sin comando | Imagen, precio, horario, fechas y temario. |
|09|Con rol admin → Inicio → Administración → Nuevo curso. Completa todos los campos, elige Abierto y guarda.| Título “Evidencia UVM”, precio 100, imagen HTTPS y fechas AAAA-MM-DD. En Table Editor → courses → Refresh filtra por título. | Confirmación y fila con ID. |
|10|Administración → Evidencia UVM → Editar → modifica el precio y guarda. En Supabase pulsa Refresh.| `select id,price,updated_at from courses where title='Evidencia UVM';` | Mismo ID y precio 150. |
|11|Sobre ese curso sin inscripciones toca Eliminar → Confirmar. Vuelve a ejecutar la consulta anterior.| No uses un curso real con alumnos | Diálogo previo y consulta sin filas. |
|12|En otra cuenta de estudiante → Cursos → Visualización de datos con R → Inscribirme → Confirmar → Mis cursos. En el panel abre enrollments.| `select status,progress,created_at from enrollments order by created_at desc limit 1;` | Inscrito y avance. Prueba Cancelar inscripción y verifica que cambie el estado. |
|13|Supabase → SQL Editor → abre verify.sql → Run. Verifica que termina con rollback. Consulta también las políticas.| `select tablename,policyname,cmd from pg_policies where schemaname='public' order by 1;` | Fila de verificación y políticas. En terminal usa `npm.cmd run integration` para la prueba por API. |
|14|MobSF local → Upload & Analyze → selecciona GTS-Academy.apk → Static Analysis → Manifest Analysis y Permissions. Si usas Docker Desktop, inicia antes el contenedor y abre http://127.0.0.1:8000 en Chrome.| `docker run --rm -it -p 127.0.0.1:8000:8000 opensecurity/mobile-security-framework-mobsf:latest` | Paquete, hash, versión, hallazgos y severidades reales. Para análisis dinámico usa un entorno Android de pruebas compatible, un APK de su ABI y Dynamic Analyzer → Start. Documenta por separado si no arranca. |
|15|PowerShell en PI3 → ejecuta el bloque de compilación del README. Abre la carpeta de salida en Explorador.| `apksigner verify --verbose GTS-Academy.apk` y `Get-FileHash GTS-Academy.apk` | BUILD SUCCESSFUL, firma y SHA-256 correspondientes al mismo APK. |

## Integración del informe

Usa una copia de A#8_ERC.docx. Completa portada con universidad, materia, título, nombre, ciudad y fecha. Conserva introducción. En 3.1 incorpora diagramas y explicación de CRUD. En 3.2 agrega las figuras de instalación y operación. En 3.3 incorpora la matriz, hallazgos y limitaciones. Usa Arial 11 o 12, texto justificado e interlineado 1.5. Añade referencias APA y enlaces de acceso al código y al APK verificados desde otra cuenta autorizada. No incluyas capturas ilustrativas como resultados.
