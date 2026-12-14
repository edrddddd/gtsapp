const { PGlite } = require("@electric-sql/pglite"),
  fs = require("node:fs"),
  assert = require("node:assert/strict");
(async () => {
  const db = new PGlite();
  const run = (sql) => db.exec(sql);
  const value = async (sql) => Object.values((await db.query(sql)).rows[0])[0];
  const deny = async (sql, pattern) => assert.rejects(run(sql), pattern);
  console.log(new Date().toISOString(), await value("select version()"));
  console.log(
    "Entorno aislado. Interfaces de Auth y Storage de prueba. Sin conexión a Supabase.",
  );
  await run(`create role anon; create role authenticated; create schema auth; create schema storage;
create table auth.users(id uuid primary key,raw_user_meta_data jsonb);
create function auth.uid() returns uuid language sql as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
create table storage.buckets(id text,name text,public boolean,allowed_mime_types text[]);
create table storage.objects(name text,bucket_id text); alter table storage.objects enable row level security;
grant usage on schema auth,storage to authenticated,anon;
grant select on storage.objects to authenticated;`);
  await run(fs.readFileSync("supabase/schema.sql", "utf8"));
  const [a, b, c] = [1, 2, 3].map(
    (i) => "00000000-0000-0000-0000-00000000000" + i,
  );
  const login = (id) =>
    run(
      "reset role; set role authenticated; set request.jwt.claim.sub='" +
        id +
        "'",
    );
  await run(
    `insert into auth.users values ('${a}','{"name":"Ana","role":"admin"}'),('${b}','{}'),('${c}','{}'); update profiles set role='admin' where id='${c}';set role anon`,
  );
  await deny("select * from courses", /permission denied/);
  console.log("R1 OK • Anónimo sin catálogo");
  await login(a);
  assert.equal(await value("select count(*) from profiles"), 1);
  assert.equal(await value("select role from profiles"), "student");
  await deny("update profiles set role='admin'", /permission denied/);
  assert.equal(
    (await db.query("update courses set price=0 returning id")).rows.length,
    0,
  );
  await deny("insert into courses default values", /row-level security/);
  console.log("R2 OK • Perfil propio, sin escalamiento ni edición de cursos");
  let course = await value("select id from courses where title like 'Visual%'");
  const enroll = "select participate('" + course + "')";
  await run(enroll);
  await deny(enroll, /Ya existe/);
  assert.equal(await value("select count(*) from materials"), 1);
  await run("select participate('" + course + "',true)");
  assert.equal(await value("select count(*) from materials"), 0);
  await run(enroll);
  assert.equal(
    (await db.query("update enrollments set progress=100 returning id")).rows
      .length,
    0,
  );
  console.log(
    "R3 OK • Inscripción, duplicado, cancelación, materiales y reinscripción",
  );
  await login(b);
  for (const t of ["enrollments", "notifications", "materials"])
    assert.equal(await value("select count(*) from " + t), 0);
  console.log("R4 OK • Aislamiento entre alumnos");
  await login(c);
  await run(
    `insert into courses(title,category,description,instructor,syllabus,image,price,starts,ends,schedule) select 'Prueba',category,description,instructor,syllabus,image,price,starts,ends,schedule from courses limit 1;update courses set price=123 where title='Prueba'`,
  );
  assert.equal(
    Number(await value("select price from courses where title='Prueba'")),
    123,
  );
  await run("delete from courses where title='Prueba'");
  assert.equal(await value("select count(*) from courses"), 3);
  await deny("delete from courses where id='" + course + "'", /foreign key/);
  console.log("R5 OK • CRUD administrador y protección de historial");
  await run(
    "insert into certificates(enrollment_id,path) select id,'test.pdf' from enrollments; reset role;insert into storage.objects values('test.pdf','certificates')",
  );
  await login(a);
  assert.equal(await value("select count(*) from storage.objects"), 0);
  await login(c);
  await run("update enrollments set status='Completado',progress=100");
  await login(a);
  assert.equal(await value("select count(*) from storage.objects"), 1);
  await login(b);
  assert.equal(await value("select count(*) from storage.objects"), 0);
  console.log("R6 OK • Política de lectura PDF por titular y conclusión");
  await db.close();
})().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
