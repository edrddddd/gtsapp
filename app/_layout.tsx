import React, { useState, useEffect } from "react";
import { Stack } from "expo-router";
import { Linking, Platform } from "react-native";
import { Alert } from "../src/dialog";
import { StatusBar } from "expo-status-bar";
import { Session } from "@supabase/supabase-js";
import {
  useFonts,
  Poppins_400Regular,
  Poppins_600SemiBold,
} from "@expo-google-fonts/poppins";
import { db, restore, message, connect } from "../src/api";
import { Provider } from "../src/state";
import { Loading, Page, Field, Brand, Btn, Label } from "../src/ui";
export default function Root() {
  const [fonts, err] = useFonts({ Poppins_400Regular, Poppins_600SemiBold });
  const [session, set] = useState<Session | null>(null),
    [ready, done] = useState(false),
    [setup, show] = useState(false);
  const [u, U] = useState(""),
    [k, K] = useState(""),
    [error, fail] = useState("");
  useEffect(() => {
    let sub: { unsubscribe: () => void } | undefined,
      alive = true,
      link: { remove: () => void } | undefined;
    let previous = "";
    async function receive({ url }: { url: string }) {
      if (
        !alive ||
        url === previous ||
        !/^gtsacademy:\/\/acceso\/?[?#]/.test(url)
      )
        return;
      previous = url;
      try {
        const params = new URL(url).searchParams;
        const code = params.get("code"),
          flowId = params.get("sb_flow_id");
        if (!code)
          throw Error("Enlace vencido o incompleto. Solicita uno nuevo.");
        const { error } = await db.auth.exchangeCodeForSession(
          code,
          flowId ? { flowId } : undefined,
        );
        if (error) throw error;
      } catch (e) {
        Alert.alert("Verifica tu enlace", message(e));
      }
    }
    restore()
      .then((ok) => {
        if (!alive) return;
        if (!ok) {
          show(true);
          return;
        }
        sub = db.auth.onAuthStateChange((event, s) => {
          set(s);
          done(true);
          if (event === "PASSWORD_RECOVERY")
            Alert.alert(
              "Acceso recuperado",
              "Abre Perfil y cambia tu contraseña.",
            );
        }).data.subscription;
        if (Platform.OS === "web") return;
        link = Linking.addEventListener("url", receive);
        Linking.getInitialURL()
          .then((url) => {
            if (url) return receive({ url });
          })
          .catch(() => {});
      })
      .catch((e) => {
        fail(message(e));
        show(true);
      });
    return () => {
      alive = false;
      sub?.unsubscribe();
      link?.remove();
    };
  }, [setup]);
  if (setup)
    return (
      <Page>
        <Brand />
        <Label kind="title">Conecta tu academia</Label>
        <Label>
          Configura este dispositivo con los datos públicos del proyecto de
          Supabase.
        </Label>
        <Field label="URL del proyecto" value={u} onChangeText={U} />
        <Field label="Clave publicable" value={k} onChangeText={K} />
        {!!error && <Label>{error}</Label>}
        <Btn
          label="Continuar"
          onPress={async () => {
            try {
              await connect(u.trim(), k.trim());
              show(false);
            } catch (e) {
              fail(message(e));
            }
          }}
        />
      </Page>
    );
  if (err)
    return (
      <Page>
        <Label>{err.message}</Label>
      </Page>
    );
  if (!fonts || !ready) return <Loading />;
  const stack = (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!!session}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="curso/[id]" />
        <Stack.Screen name="avisos" />
        <Stack.Screen name="certificados" />
        <Stack.Screen name="admin" />
      </Stack.Protected>
      <Stack.Protected guard={!session}>
        <Stack.Screen name="acceso" />
      </Stack.Protected>
    </Stack>
  );
  return (
    <>
      <StatusBar style="auto" />
      {session ? (
        <Provider session={session} key={session.user.id}>
          {stack}
        </Provider>
      ) : (
        stack
      )}
    </>
  );
}
