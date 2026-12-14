import React, { useState } from "react";
import { Alert } from "../src/dialog";
import { db, message, checked, callbackURL } from "../src/api";
import { Brand, Box, Page, Label, Field, Btn, sky } from "../src/ui";
export default function Access() {
  const [mode, M] = useState("Entrar"),
    [email, E] = useState(""),
    [pass, P] = useState(""),
    [name, N] = useState(""),
    [busy, B] = useState(false);
  const signup = mode === "Crear cuenta",
    reset = mode === "Enviar enlace";
  async function submit() {
    B(true);
    const mail = email.toLowerCase().trim();
    try {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail))
        throw Error("Escribe un correo válido.");
      if (reset) {
        checked(
          await db.auth.resetPasswordForEmail(mail, {
            redirectTo: callbackURL,
          }),
        );
        Alert.alert(
          "Revisa tu correo",
          "Abre el enlace en este mismo dispositivo y cambia tu contraseña en Perfil.",
        );
        M("Entrar");
        return;
      }
      if (!pass || (signup && pass.length < 10))
        throw Error(
          "Comprueba la contraseña. Para registrarte usa 10 caracteres o más.",
        );
      if (signup) {
        if (name.trim().length < 2) throw Error("Escribe tu nombre.");
        const r = checked(
          await db.auth.signUp({
            email: mail,
            password: pass,
            options: {
              emailRedirectTo: callbackURL,
              data: { name: name.trim() },
            },
          }),
        );
        if (!r.session) {
          Alert.alert(
            "Revisa tu correo",
            "Abre el enlace de confirmación en este mismo dispositivo.",
          );
          M("Entrar");
          P("");
        }
      } else
        checked(
          await db.auth.signInWithPassword({ email: mail, password: pass }),
        );
    } catch (e) {
      Alert.alert("Acceso", message(e));
    } finally {
      B(false);
    }
  }
  return (
    <Page>
      <Brand />
      <Box dark>
        <Label kind="tag" color={sky}>
          GENOMICSTRACK SOLUTIONS
        </Label>
        <Label kind="title" color="white">
          Tu espacio de bioinformática
        </Label>
        <Label color="white">
          Cursos, materiales y constancias en un solo lugar.
        </Label>
      </Box>
      <Box>
        <Label kind="head">{mode}</Label>
        {signup && (
          <Field
            label="Nombre completo"
            maxLength={100}
            value={name}
            onChangeText={N}
          />
        )}
        <Field
          label="Correo electrónico"
          keyboardType="email-address"
          value={email}
          onChangeText={E}
        />
        {!reset && (
          <Field
            label={signup ? "Contraseña · mínimo 10 caracteres" : "Contraseña"}
            secureTextEntry
            value={pass}
            onChangeText={P}
          />
        )}
        <Btn label={busy ? "Espera…" : mode} disabled={busy} onPress={submit} />
        <Btn
          secondary
          disabled={busy}
          label={
            mode === "Entrar" ? "Crear cuenta" : "Volver al inicio de sesión"
          }
          onPress={() => M(mode === "Entrar" ? "Crear cuenta" : "Entrar")}
        />
        {mode === "Entrar" && (
          <Btn
            secondary
            label="Olvidé mi contraseña"
            onPress={() => M("Enviar enlace")}
          />
        )}
      </Box>
    </Page>
  );
}
