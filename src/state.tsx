import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";
import { AppState } from "react-native";
import { Alert } from "./dialog";
import { Session } from "@supabase/supabase-js";
import { db, initial, readData, message, checked } from "./api";
import { Page, Label, Btn, Loading } from "./ui";
type Store = typeof initial & {
  me: (typeof initial.profiles)[number];
  admin: boolean;
  refresh: () => Promise<void>;
  busy: boolean;
  session: Session;
};
const State = createContext<Store>(null!);
export const useData = () => useContext(State);
export function Provider({
  session,
  children,
}: {
  session: Session;
  children: React.ReactNode;
}) {
  const [data, set] = useState(initial),
    [busy, working] = useState(true),
    [error, fail] = useState("");
  const seq = useRef(0);
  const refresh = useCallback(async () => {
    const run = ++seq.current;
    working(true);
    try {
      const d = await readData();
      if (!d.profiles.some((p) => p.id === session.user.id))
        throw Error("Perfil ausente. Verifica schema.sql.");
      if (run === seq.current) {
        set(d);
        fail("");
      }
    } catch (e) {
      if (run === seq.current) fail(message(e));
    } finally {
      if (run === seq.current) working(false);
    }
  }, [session.user.id]);
  useEffect(() => {
    refresh();
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active") {
        db.auth.startAutoRefresh();
        refresh();
      } else db.auth.stopAutoRefresh();
    });
    return () => sub.remove();
  }, [refresh]);
  const me = data.profiles.find((p) => p.id === session.user.id);
  if (error)
    return (
      <Page>
        <Label kind="title">No pudimos sincronizar</Label>
        <Label>{error}</Label>
        <Btn label="Reintentar" onPress={refresh} />
        <Btn label="Cerrar sesión" onPress={logout} />
      </Page>
    );
  if (!me) return <Loading />;
  return (
    <State.Provider
      value={{
        ...data,
        me,
        admin: me.role === "admin",
        session,
        refresh,
        busy,
      }}
    >
      {children}
    </State.Provider>
  );
}
export async function logout() {
  const { error } = await db.auth.signOut({ scope: "local" });
  if (error) Alert.alert("Sesión", message(error));
}
export function useSave() {
  const { refresh } = useData();
  const [saving, set] = useState(false);
  return {
    saving,
    save: async (
      fn: () => Promise<unknown>,
      ok = "Cambios guardados",
      done?: () => void,
    ) => {
      if (saving) return;
      set(true);
      try {
        await fn();
        await refresh();
        done?.();
        Alert.alert("GTS Academy", ok);
      } catch (e) {
        Alert.alert("No se pudo completar", message(e));
      } finally {
        set(false);
      }
    },
  };
}
