import { Linking } from "react-native";
import { Alert } from "../../src/dialog";
import { useLocalSearchParams } from "expo-router";
import { useData, useSave } from "../../src/state";
import { confirmAction, db, checked } from "../../src/api";
import { Page, Box, Label, Cover, Btn, money } from "../../src/ui";
export default function Detail() {
  const { id } = useLocalSearchParams();
  const { me, courses, enrollments, admin, materials, refresh, busy } =
      useData(),
    { save, saving } = useSave();
  const c = courses.find((c) => c.id === id);
  if (!c)
    return (
      <Page back>
        <Label>Curso no disponible</Label>
      </Page>
    );
  const e = enrollments.find(
      (e) => e.course_id === id && e.student_id === me.id,
    ),
    active = e && e.status !== "Cancelado";
  const files = materials.filter((m) => m.course_id === id);
  const action = active ? "Cancelar inscripción" : "Inscribirme";
  return (
    <Page back refresh={refresh} busy={busy}>
      <Cover course={c} />
      <Label kind="title">{c.title}</Label>
      <Label kind="tag">
        {money(c)} · {c.status}
      </Label>
      <Label>{c.description}</Label>
      <Box>
        <Label kind="tag">INSTRUCTOR</Label>
        <Label>{c.instructor}</Label>
        <Label kind="tag">FECHAS Y HORARIO</Label>
        <Label>
          {c.starts} al {c.ends}
        </Label>
        <Label>{c.schedule}</Label>
        <Label kind="tag">TEMARIO</Label>
        <Label>{c.syllabus}</Label>
      </Box>
      {e && (
        <Label kind="head">
          {e.status} · {e.progress}%
        </Label>
      )}
      {!admin &&
        (active ? e.status === "Inscrito" : c.status === "Abierto") && (
          <Btn
            disabled={saving}
            danger={!!active}
            label={action}
            onPress={() =>
              confirmAction(
                action,
                me.name +
                  " · " +
                  c.title +
                  " · " +
                  money(c) +
                  (active
                    ? " · Perderás acceso a los materiales."
                    : " · La inscripción no realiza cobros."),
                () =>
                  save(
                    async () =>
                      checked(
                        await db.rpc("participate", {
                          course: c.id,
                          cancel_request: !!active,
                        }),
                      ),
                    active ? "Inscripción cancelada" : "Inscripción confirmada",
                  ),
              )
            }
          />
        )}
      {(active || admin) && (
        <Box>
          <Label kind="head">Materiales</Label>
          {!files.length && <Label>Aún no hay recursos.</Label>}
          {files.map((m) => (
            <Btn
              key={m.id}
              secondary
              icon="open-outline"
              label={m.title}
              onPress={() =>
                confirmAction("Abrir enlace externo", m.url, () =>
                  Linking.openURL(m.url).catch(() =>
                    Alert.alert("No se pudo abrir el enlace"),
                  ),
                )
              }
            />
          ))}
        </Box>
      )}
    </Page>
  );
}
