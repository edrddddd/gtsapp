"""Ejecutar desde la raíz de MobSF con su propio entorno virtual y base migrada.
Usa el cliente interno de Django sin abrir el servidor HTTP ni publicar el APK.
"""
import json
import os
import sys
from pathlib import Path

if __name__ == "__main__":
    sys.path.insert(0, os.getcwd())
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "mobsf.MobSF.settings")
    os.environ["MOBSF_VT_ENABLED"] = "0"
    os.environ["MOBSF_VT_UPLOAD"] = "0"
    os.environ["MOBSF_DOMAIN_MALWARE_SCAN"] = "0"
    os.environ["MOBSF_ASYNC_ANALYSIS"] = "0"
    if "ANDROID_HOME" in os.environ:
        tools = Path(os.environ["ANDROID_HOME"]) / "build-tools" / "36.0.0"
        for name in ("aapt", "aapt2"):
            binary = tools / (name + ".exe")
            if binary.exists():
                os.environ["MOBSF_" + name.upper() + "_BINARY"] = str(binary)
    import django
    django.setup()
    from django.conf import settings
    from django.test import Client
    from mobsf.MobSF.init import api_key
    client = Client(HTTP_AUTHORIZATION=api_key(settings.MOBSF_HOME))
    apk = Path(sys.argv[1]).resolve()

    def post(endpoint, data):
        response = client.post("/api/v1/" + endpoint, data)
        print(endpoint, response.status_code, flush=True)
        if response.status_code != 200:
            raise RuntimeError(response.content[:400])
        return response.json()

    with apk.open("rb") as stream:
        meta = post("upload", {"file": stream})
    payload = {"hash": meta["hash"]}
    print("MD5", meta["hash"], flush=True)
    if "--report-only" not in sys.argv:
        post("scan", {**payload, "re_scan": "1"})
    report = post("report_json", payload)
    destination = apk.with_suffix(".mobsf.json")
    destination.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf8")
    print("Report", destination.name)
    pdf = client.post("/api/v1/download_pdf", payload)
    print("PDF", pdf.status_code)
    content = b"".join(pdf.streaming_content) if pdf.streaming else pdf.content
    if content.startswith(b"%PDF"):
        apk.with_suffix(".mobsf.pdf").write_bytes(content)
    else:
        raise RuntimeError("No se obtuvo un PDF válido")
