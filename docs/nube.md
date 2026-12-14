# Prueba transaccional de Supabase

El 13 de diciembre de 2026 se ejecutaron [schema.sql](../supabase/schema.sql) y después [verify.sql](../supabase/verify.sql) desde SQL Editor. La primera consulta mostró «Success. No rows returned». La segunda devolvió la siguiente fila, transcrita del panel.

| resultado | hora UTC | cursos |
|---|---|---:|
| GTS CRUD + RLS OK | 2026-12-14 03:27:35.89718+00 | 3 |

La prueba cambió al rol authenticated con dos identificadores temporales dentro de una transacción. Incluyó lectura de precio, actualización, intento de escritura de alumno, aislamiento de perfil y eliminación. Terminó con rollback. No inició sesión desde Android. Para repetirla usa solo verify.sql.

[Consulta guardada en Supabase, requiere acceso al proyecto](https://supabase.com/dashboard/project/jgfyudalqwclltghrpxy/sql/244254f6-b4fc-44ff-9b03-ad4a6ec03aca)
