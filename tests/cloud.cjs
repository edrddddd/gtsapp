const { createClient } = require("@supabase/supabase-js");
const assert = require("node:assert/strict");
const { EXPO_PUBLIC_SUPABASE_URL: url, EXPO_PUBLIC_SUPABASE_KEY: key } =
  process.env;
const client = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});
(async () => {
  console.log(new Date().toISOString(), "Supabase API");
  const r = await fetch(url + "/auth/v1/settings", {
    headers: { apikey: key },
  });
  assert.equal(r.status, 200);
  const settings = await r.json();
  console.log(
    "Auth OK. Email:",
    settings.external.email,
    "Autoconfirmación:",
    settings.mailer_autoconfirm,
  );
  for (const table of [
    "profiles",
    "courses",
    "materials",
    "notifications",
    "enrollments",
    "certificates",
  ]) {
    const { data, error, status } = await client
      .from(table)
      .select("id")
      .limit(1);
    assert.ok(
      status === 401 || status === 403,
      table + " HTTP " + status + " " + error?.code,
    );
    assert.equal(error.code, "42501");
    assert.equal(data, null);
    console.log(table, "Acceso anónimo bloqueado", status, error.code);
  }
  const { error } = await client.auth.signInWithPassword({
    email: "gts-" + crypto.randomUUID() + "@example.org",
    password: crypto.randomUUID(),
  });
  assert.equal(error?.code, "invalid_credentials");
  console.log("Credenciales inválidas rechazadas", error.code);
})().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
