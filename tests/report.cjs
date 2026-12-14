// Comprueba la correspondencia entre el binario y el informe local de MobSF.
const fs = require("node:fs");
const crypto = require("node:crypto");
const assert = require("node:assert/strict");
const apk = fs.readFileSync("GTS-Academy.apk");
const report = JSON.parse(fs.readFileSync("GTS-Academy.mobsf.json", "utf8"));
const hash = crypto.createHash("sha256").update(apk).digest("hex");
assert.equal(report.sha256.toLowerCase(), hash, "Informe de otro APK");
assert.equal(report.package_name, require("../app.json").expo.android.package);
console.log("SHA-256 verificado", hash);
console.log("Paquete", report.package_name, report.version_name);
console.log("MobSF", report.version, "Puntuación", report.appsec.security_score);
for (const severity of ["high", "warning"]) {
  const items = report.appsec[severity];
  console.log(severity, items.length);
  for (const item of items) console.log("-", item.title);
}
console.log("Rastreadores detectados", report.trackers.detected_trackers);
