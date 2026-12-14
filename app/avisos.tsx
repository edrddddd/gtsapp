import { useData, useSave } from "../src/state";
import { db, checked } from "../src/api";
import { Page, Box, Label, Btn } from "../src/ui";
export default function Inbox() {
  const { me, notifications, refresh, busy } = useData(),
    { save, saving } = useSave();
  const list = notifications.filter((n) => n.student_id === me.id);
  return (
    <Page back refresh={refresh} busy={busy}>
      <Label kind="title">Avisos</Label>
      {!list.length && <Label>Sin avisos por ahora.</Label>}
      {list.map((n) => (
        <Box key={n.id}>
          <Label kind="small">
            {new Date(n.created_at).toLocaleString("es-MX")}
          </Label>
          <Label>{n.message}</Label>
          {!n.seen && (
            <Btn
              secondary
              disabled={saving}
              label="Marcar como leído"
              onPress={() =>
                save(async () =>
                  checked(
                    await db
                      .from("notifications")
                      .update({ seen: true })
                      .eq("id", n.id)
                      .select()
                      .single(),
                  ),
                )
              }
            />
          )}
        </Box>
      ))}
    </Page>
  );
}
