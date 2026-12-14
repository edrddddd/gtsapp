import { router } from "expo-router";
import { useData } from "../../src/state";
import { Brand, Box, Row, Page, Card, Btn, Label, sky } from "../../src/ui";
export default function Home() {
  const { me, courses, notifications, admin, refresh, busy } = useData();
  const unread = notifications.filter((n) => !n.seen && n.student_id === me.id);
  const featured = courses.filter((c) => c.featured);
  return (
    <Page refresh={refresh} busy={busy}>
      <Brand />
      <Box dark>
        <Label color={sky} kind="tag">
          {admin ? "ADMINISTRACIÓN" : "CAMPUS VIRTUAL"}
        </Label>
        <Label kind="title" color="white">
          Hola, {me.name.split(" ")[0]}
        </Label>
        <Label color="white">
          {unread.length
            ? unread[0].message
            : "Explora las próximas capacitaciones de GenomicsTrack Solutions."}
        </Label>
        <Row>
          <Btn
            label="Explorar cursos"
            icon="search"
            onPress={() => router.push("/cursos")}
          />
          <Btn
            label={"Avisos · " + unread.length}
            secondary
            icon="notifications-outline"
            onPress={() => router.push("/avisos")}
          />
        </Row>
      </Box>
      {admin ? (
        <Btn
          label="Administración"
          icon="settings-outline"
          onPress={() => router.push("/admin")}
        />
      ) : (
        <Row>
          <Btn
            secondary
            label="Mis cursos"
            icon="school-outline"
            onPress={() => router.push("/mis")}
          />
          <Btn
            secondary
            label="Certificados"
            icon="ribbon-outline"
            onPress={() => router.push("/certificados")}
          />
        </Row>
      )}
      {!!featured.length && <Label kind="head">Destacados</Label>}
      {featured.slice(0, 2).map((c) => (
        <Card key={c.id} course={c} />
      ))}
      <Label kind="head">Recién publicados</Label>
      {courses.slice(0, 3).map((c) => (
        <Btn
          key={c.id}
          secondary
          label={c.title}
          icon="arrow-forward-circle-outline"
          onPress={() => router.push("/curso/" + c.id)}
        />
      ))}
      {!courses.length && <Label>Pronto habrá nuevos cursos.</Label>}
    </Page>
  );
}
