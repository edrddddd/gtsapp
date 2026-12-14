import "react-native-url-polyfill/auto";
import "./crypto";
import * as Secure from "expo-secure-store";
import {
  createClient,
  processLock,
  SupabaseClient,
} from "@supabase/supabase-js";
import { Platform } from "react-native";
import { Alert } from "./dialog";
const web = Platform.OS === "web";
export const callbackURL = web ? "http://localhost:3000/acceso" : "gtsacademy://acceso";
export let db: SupabaseClient;
export const url = process.env.EXPO_PUBLIC_SUPABASE_URL || "";
export const key = process.env.EXPO_PUBLIC_SUPABASE_KEY || "";
const storage = {
  async getItem(k: string) {
    const n = Number(await Secure.getItemAsync(k));
    if (!n) return null;
    const parts = await Promise.all(
      Array.from({ length: n }, (_, i) => Secure.getItemAsync(k + "." + i)),
    );
    return parts.includes(null) ? null : parts.join("");
  },
  async removeItem(k: string) {
    const n = Number(await Secure.getItemAsync(k));
    await Secure.deleteItemAsync(k);
    for (let i = 0; i < n; i++) await Secure.deleteItemAsync(k + "." + i);
  },
  async setItem(k: string, v: string) {
    await storage.removeItem(k);
    const parts = v.match(/[\s\S]{1,450}/gu) || [];
    for (let i = 0; i < parts.length; i++)
      await Secure.setItemAsync(k + "." + i, parts[i]);
    await Secure.setItemAsync(k, String(parts.length));
  },
};
export async function connect(u: string, k: string) {
  if (
    !/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(u) ||
    !/^sb_publishable_[a-zA-Z0-9_-]{12,}$/.test(k)
  )
    throw Error("Revisa la URL de Supabase y la clave publicable.");
  if (web) window.localStorage.setItem("gts-project", JSON.stringify([u, k]));
  else await Secure.setItemAsync("project", JSON.stringify([u, k]));
  db = createClient(u, k, {
    auth: {
      ...(web ? {} : { storage, lock: processLock }),
      flowType: "pkce",
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: web,
    },
  });
}
export async function restore() {
  if (db) return true;
  const config = web ? window.localStorage.getItem("gts-project") : await Secure.getItemAsync("project");
  if (url && key) await connect(url, key);
  else if (config) {
    const [u, k] = JSON.parse(config);
    await connect(u, k);
  }
  return !!db;
}
export function checked<T extends { data: unknown; error: unknown }>(
  result: T,
): NonNullable<T["data"]> {
  if (result.error) throw result.error;
  return result.data as NonNullable<T["data"]>;
}
export function message(e: any): string {
  const m = e?.message || "Intenta nuevamente";
  if (e?.code === "over_email_send_rate_limit" || /email rate limit exceeded/i.test(m))
    return "La academia alcanzó el límite de envío de correos. Si ya recibiste un enlace, usa el más reciente. Si no, espera una hora antes de volver a intentarlo. Cambiar de correo no reinicia el límite.";
  if (e?.code === "email_address_not_authorized" || /email address not authorized/i.test(m))
    return "El servicio de correo de la academia todavía no permite enviar mensajes a esta dirección. Solicita una cuenta de prueba al administrador.";
  if (e?.code === "email_not_confirmed" || /email not confirmed/i.test(m))
    return "Falta confirmar tu correo. Revisa tu bandeja de entrada y la carpeta de spam antes de volver a entrar.";
  if (/network|fetch|timeout/i.test(m))
    return "Sin conexión. Verifica tu red e inténtalo de nuevo.";
  if (/invalid login/i.test(m)) return "Correo o contraseña incorrectos.";
  if (/foreign key/i.test(m))
    return "Hay inscripciones asociadas. Cambia el estado a Cerrado para conservar el historial.";
  if (/row-level|permission/i.test(m))
    return "Tu cuenta no tiene permiso para esta operación.";
  if (/duplicate key/i.test(m)) return "Ese registro ya existe.";
  return m;
}
export const confirmAction = (title: string, body: string, fn: () => void) =>
  Alert.alert(title, body, [
    { text: "Volver", style: "cancel" },
    { text: "Confirmar", onPress: fn },
  ]);
export type Course = {
  id: string;
  title: string;
  category: string;
  image: string;
  description: string;
  instructor: string;
  syllabus: string;
  schedule: string;
  starts: string;
  ends: string;
  price: number;
  status: string;
  featured: boolean;
};
export type Profile = {
  id: string;
  name: string;
  institution: string;
  role: string;
};
export type Enrollment = {
  id: string;
  course_id: string;
  student_id: string;
  status: string;
  progress: number;
  courses: Course | null;
};
export type Material = {
  id: string;
  course_id: string;
  title: string;
  url: string;
  active: boolean;
};
export type Notice = {
  id: string;
  student_id: string;
  message: string;
  seen: boolean;
  created_at: string;
};
export type Certificate = {
  id: string;
  path: string;
  enrollment_id: string;
  active: boolean;
};
export const initial = {
  courses: [] as Course[],
  profiles: [] as Profile[],
  enrollments: [] as Enrollment[],
  materials: [] as Material[],
  notifications: [] as Notice[],
  certificates: [] as Certificate[],
};
export async function readData() {
  const rows = await Promise.all(
    Object.keys(initial).map(async (t) => {
      const all: unknown[] = [];
      for (let i = 0; ; i += 500) {
        const page = checked(
          await db
            .from(t)
            .select(t === "enrollments" ? "*,courses(*)" : "*")
            .order("created_at", { ascending: false })
            .order("id")
            .range(i, i + 499),
        );
        all.push(...page);
        if (page.length < 500) break;
      }
      return [t, all];
    }),
  );
  return Object.fromEntries(rows) as typeof initial;
}
