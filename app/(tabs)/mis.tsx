import { View } from "react-native";
import { router } from "expo-router";
import { useData } from "../../src/state";
import { Page, Box, Btn, Label, green, sky } from "../../src/ui";
export default function Mine() {
  const { me, enrollments, refresh, busy, admin } = useData();
  const mine = enrollments.filter((e) => e.student_id === me.id);
  return (
    <Page refresh={refresh} busy={busy}>
      <Label kind="title">Mis cursos</Label>
      {!mine.length && (
        <Label>
          {admin
            ? "Consulta las inscripciones desde Administración."
            : "Aún no tienes inscripciones."}
        </Label>
      )}
      {mine.map((e) => (
        <Box key={e.id}>
          <Label kind="tag">
            {e.status} · {e.progress}%
          </Label>
          <View style={{ height: 6, backgroundColor: sky, borderRadius: 4 }}>
            <View
              style={{
                width: `${e.progress}%`,
                height: 6,
                backgroundColor: green,
              }}
            />
          </View>
          <Label kind="head">{e.courses?.title || "Curso en revisión"}</Label>
          {e.courses && (
            <Btn
              secondary
              label={
                e.status === "Cancelado" ? "Ver curso" : "Detalle y materiales"
              }
              onPress={() => router.push("/curso/" + e.course_id)}
            />
          )}
        </Box>
      ))}
      <Btn
        label={admin ? "Administración" : "Explorar catálogo"}
        onPress={() => router.push(admin ? "/admin" : "/cursos")}
      />
      <Btn
        secondary
        icon="ribbon-outline"
        label="Certificados"
        onPress={() => router.push("/certificados")}
      />
    </Page>
  );
}
