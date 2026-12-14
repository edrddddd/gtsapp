import { useState } from "react";
import { router } from "expo-router";
import { useData, useSave, logout } from "../../src/state";
import { checked, confirmAction, db } from "../../src/api";
import { Page, Box, Btn, Label, Field } from "../../src/ui";
export default function Profile() {
  const { me, session, admin } = useData(),
    { save, saving } = useSave();
  const [name, N] = useState(me.name),
    [org, O] = useState(me.institution),
    [pass, P] = useState(""),
    [repeat, R] = useState("");
  return (
    <Page>
      <Label kind="title">Perfil</Label>
      <Box>
        <Label kind="tag">{admin ? "ADMINISTRADOR" : "ESTUDIANTE"}</Label>
        <Label>{session.user.email}</Label>
        <Field label="Nombre" value={name} maxLength={100} onChangeText={N} />
        <Field
          label="Institución"
          value={org}
          maxLength={150}
          onChangeText={O}
        />
        <Btn
          disabled={saving || name.trim().length < 2}
          label="Guardar perfil"
          onPress={() =>
            save(async () =>
              checked(
                await db
                  .from("profiles")
                  .update({ name: name.trim(), institution: org.trim() })
                  .eq("id", me.id)
                  .select()
                  .single(),
              ),
            )
          }
        />
      </Box>
      {admin && (
        <Btn label="Administración" onPress={() => router.push("/admin")} />
      )}
      <Btn
        secondary
        label="Certificados"
        onPress={() => router.push("/certificados")}
      />
      <Btn secondary label="Avisos" onPress={() => router.push("/avisos")} />
      <Box>
        <Field
          secureTextEntry
          label="Nueva contraseña · mínimo 10 caracteres"
          value={pass}
          onChangeText={P}
        />
        <Field
          secureTextEntry
          label="Confirmar contraseña"
          value={repeat}
          onChangeText={R}
        />
        <Btn
          disabled={saving || pass.length < 10 || pass !== repeat}
          label="Cambiar contraseña"
          onPress={() =>
            save(
              async () => checked(await db.auth.updateUser({ password: pass })),
              "Contraseña actualizada",
              () => {
                P("");
                R("");
              },
            )
          }
        />
      </Box>
      <Btn
        danger
        label="Cerrar sesión"
        onPress={() =>
          confirmAction(
            "Cerrar sesión",
            "Se cerrará el acceso en este dispositivo.",
            logout,
          )
        }
      />
    </Page>
  );
}
