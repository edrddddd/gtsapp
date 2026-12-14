const fs = require("node:fs"),
  assert = require("node:assert/strict");
const app = require("../app.json").expo;
const paths = [
  "app.json",
  "eas.json",
  "package.json",
  ...["app", "src"].flatMap((dir) =>
    fs
      .readdirSync(dir, { recursive: true })
      .filter((p) => /\.tsx?$/.test(p))
      .map((p) => dir + "/" + p),
  ),
];
for (const p of paths) {
  const s = fs.readFileSync(p, "utf8");
  assert.doesNotMatch(
    s,
    /service_role|sb_secret_|-----BEGIN .*PRIVATE KEY|eyJ[A-Za-z0-9_-]+\.eyJ|postgresql:\/\/|sb_publishable_[\w-]{12,}/i,
    p,
  );
}
console.log(
  "Sin patrones de claves incrustadas en",
  paths.length,
  "archivos de código y configuración.",
);
for (const name of [
  "RECORD_AUDIO",
  "READ_EXTERNAL_STORAGE",
  "WRITE_EXTERNAL_STORAGE",
  "SYSTEM_ALERT_WINDOW",
  "USE_FINGERPRINT",
  "USE_BIOMETRIC",
  "VIBRATE",
]) {
  assert.ok(
    app.android.blockedPermissions.includes("android.permission." + name),
  );
  console.log("Bloqueado en app.json:", name);
}
assert.ok(fs.readFileSync(".gitignore", "utf8").includes(".env*"));
assert.equal(app.android.allowBackup, false);
console.log("Copias automáticas desactivadas en app.json");
console.log(
  ".env excluido. Comprobación por patrones, no auditoría exhaustiva.",
);
