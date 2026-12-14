import { Platform } from "react-native";
import { Alert } from "../src/dialog";
import { useState } from "react";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { useData } from "../src/state";
import { db, message, checked } from "../src/api";
import { Page, Box, Label, Btn } from "../src/ui";
export default function Certificates() {
  const { certificates, enrollments, me, refresh, busy } = useData(),
    [wait, W] = useState(false);
  const list = certificates.filter(
    (c) =>
      c.active &&
      enrollments.some(
        (e) =>
          e.id === c.enrollment_id &&
          e.student_id === me.id &&
          e.status === "Completado",
      ),
  );
  async function download(path: string) {
    W(true);
    try {
      if (Platform.OS === "web") {
        const pdf = checked(await db.storage.from("certificates").download(path));
        const link = document.createElement("a");
        link.href = URL.createObjectURL(pdf);
        link.download = path;
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 30000);
        return;
      }
      const { signedUrl } = checked(
        await db.storage.from("certificates").createSignedUrl(path, 60),
      );
      const f = await File.downloadFileAsync(
        signedUrl,
        new File(Paths.cache, path),
        { idempotent: true },
      );
      try {
        await Sharing.shareAsync(f.uri, {
          mimeType: "application/pdf",
          dialogTitle: "Guardar certificado PDF",
        });
      } finally {
        if (f.exists) f.delete();
      }
    } catch (e) {
      Alert.alert("No se pudo descargar", message(e));
    } finally {
      W(false);
    }
  }
  return (
    <Page back refresh={refresh} busy={busy}>
      <Label kind="title">Certificados</Label>
      {!list.length && (
        <Label>
          Aquí aparecerán las constancias que emita tu instructor al completar
          un curso.
        </Label>
      )}
      {list.map((c) => {
        const course = enrollments.find(
          (e) => e.id === c.enrollment_id,
        )?.courses;
        return (
          <Box key={c.id}>
            <Label kind="head">{course?.title || "Curso completado"}</Label>
            <Label>
              {course?.instructor} · {course?.ends}
            </Label>
            <Btn
              icon="download-outline"
              label={wait ? "Descargando…" : "Guardar o compartir PDF"}
              disabled={wait}
              onPress={() => download(c.path)}
            />
          </Box>
        );
      })}
    </Page>
  );
}
