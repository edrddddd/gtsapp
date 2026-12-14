import React, { useState } from "react";
import { Alert } from "../src/dialog";
import { Redirect } from "expo-router";
import { useData, useSave } from "../src/state";
import {
  Course,
  Material,
  Enrollment,
  db,
  checked,
  confirmAction,
} from "../src/api";
import { Page, Box, Label, Btn, Field, Choices, Row } from "../src/ui";
const fields = {
  title: "Título",
  category: "Categoría",
  description: "Descripción",
  image: "Imagen · URL HTTPS",
  instructor: "Instructor",
  price: "Precio MXN",
  starts: "Inicio · AAAA-MM-DD",
  ends: "Fin · AAAA-MM-DD",
  schedule: "Horario y zona",
  syllabus: "Temario",
};
type Draft = Record<keyof typeof fields, string>;
type Panel =
  | { type: "course"; course?: Course }
  | { type: "material"; id: string; material?: Material }
  | { type: "enrollment"; item: Enrollment }
  | { type: "student"; id: string };
const date = (s: string) =>
  /^\d{4}-\d\d-\d\d$/.test(s) &&
  !isNaN(Date.parse(s)) &&
  new Date(s).toISOString().slice(0, 10) === s;
function write(table: string, id: string | undefined, data: object) {
  return async () => {
    const q = db.from(table);
    checked(
      await (id ? q.update(data).eq("id", id) : q.insert(data))
        .select("id")
        .single(),
    );
  };
}
function Editor({ panel, close }: { panel: Panel; close: () => void }) {
  const { save, saving } = useSave(),
    { certificates, courses, profiles } = useData();
  const course = panel.type === "course" ? panel.course : undefined;
  const m = panel.type === "material" ? panel.material : undefined;
  const e = panel.type === "enrollment" ? panel.item : undefined;
  const cert = certificates.find((c) => c.enrollment_id === e?.id);
  const [draft, D] = useState(
    Object.fromEntries(
      Object.keys(fields).map((k) => [
        k,
        String(course?.[k as keyof Draft] ?? ""),
      ]),
    ) as Draft,
  );
  const [status, S] = useState(course?.status || e?.status || "Borrador"),
    [feature, F] = useState(course?.featured || false);
  const [title, T] = useState(m?.title || ""),
    [url, U] = useState(m?.url || ""),
    [active, A] = useState(m?.active ?? true);
  const [progress, P] = useState(String(e?.progress || 0)),
    [path, H] = useState(cert?.path || ""),
    [msg, M] = useState("");
  function submit() {
    if (panel.type === "course") {
      const data = Object.fromEntries(
        Object.entries(draft).map(([k, v]) => [k, v.trim()]),
      ) as Draft;
      if (
        Object.values(data).some((v) => !v) ||
        data.title.length < 3 ||
        data.title.length > 140 ||
        !/^https:\/\/\S+$/.test(data.image) ||
        !/^\d{1,8}(\.\d{1,2})?$/.test(data.price)
      )
        return Alert.alert(
          "Verifica los campos",
          "Completa todos los datos, usa un título de 3 a 140 caracteres, imagen HTTPS y precio positivo o cero.",
        );
      if (!date(data.starts) || !date(data.ends) || data.ends < data.starts)
        return Alert.alert(
          "Revisa las fechas",
          "Usa AAAA-MM-DD y una fecha final igual o posterior al inicio.",
        );
      return save(
        write("courses", course?.id, {
          ...data,
          price: Number(data.price),
          status,
          featured: feature,
        }),
        course ? "Curso actualizado" : "Curso creado",
        close,
      );
    }
    if (panel.type === "material") {
      if (!title.trim() || !/^https:\/\/\S+$/.test(url.trim()))
        return Alert.alert("Escribe el título y una URL HTTPS válida");
      return save(
        write("materials", m?.id, {
          course_id: panel.id,
          title: title.trim(),
          url: url.trim(),
          active,
        }),
        "Material guardado",
        close,
      );
    }
    if (panel.type === "student") {
      if (!msg.trim()) return Alert.alert("Escribe un aviso");
      return save(
        write("notifications", undefined, {
          student_id: panel.id,
          message: msg.trim(),
        }),
        "Aviso enviado",
        close,
      );
    }
    if (!/^\d{1,3}$/.test(progress) || Number(progress) > 100)
      return Alert.alert("Indica el avance de 0 a 100");
    return save(
      write("enrollments", panel.item.id, {
        progress: status === "Completado" ? 100 : Number(progress),
        status,
      }),
      "Participación actualizada",
      close,
    );
  }
  return (
    <Page>
      <Btn label="Volver al panel" secondary onPress={close} />
      {panel.type === "course" ? (
        <>
          <Label kind="title">{course ? "Editar" : "Nuevo"} curso</Label>
          {(Object.keys(fields) as (keyof Draft)[]).map((k) => (
            <Field
              key={k}
              label={fields[k]}
              value={draft[k]}
              keyboardType={k === "price" ? "decimal-pad" : "default"}
              multiline={k === "description" || k === "syllabus"}
              onChangeText={(v) => D({ ...draft, [k]: v })}
            />
          ))}
          <Choices
            items={["Borrador", "Abierto", "En curso", "Cerrado", "Finalizado"]}
            value={status}
            onChange={S}
          />
          <Btn
            label={feature ? "Destacado ✓" : "Destacar en inicio"}
            secondary={!feature}
            onPress={() => F(!feature)}
          />
        </>
      ) : panel.type === "material" ? (
        <>
          <Label kind="head">
            {courses.find((c) => c.id === panel.id)?.title}
          </Label>
          <Field label="Nombre del material" value={title} onChangeText={T} />
          <Field
            label="URL HTTPS del documento o grabación"
            value={url}
            onChangeText={U}
          />
          <Btn
            label={active ? "Visible para inscritos" : "Oculto"}
            secondary={!active}
            onPress={() => A(!active)}
          />
        </>
      ) : panel.type === "student" ? (
        <>
          <Label kind="head">
            {profiles.find((p) => p.id === panel.id)?.name}
          </Label>
          <Field
            label="Aviso para el estudiante"
            multiline
            value={msg}
            onChangeText={M}
          />
        </>
      ) : (
        <>
          <Label kind="head">{e?.courses?.title}</Label>
          <Label>{profiles.find((p) => p.id === e?.student_id)?.name}</Label>
          <Choices
            items={["Inscrito", "Cancelado", "Completado"]}
            value={status}
            onChange={S}
          />
          <Field
            label="Avance (%)"
            keyboardType="number-pad"
            value={status === "Completado" ? "100" : progress}
            editable={status !== "Completado"}
            onChangeText={P}
          />
        </>
      )}
      <Btn
        label={panel.type === "student" ? "Enviar aviso" : "Guardar"}
        disabled={saving}
        onPress={submit}
      />
      {e?.status === "Completado" && (
        <Box>
          <Label kind="head">Constancia</Label>
          <Label>
            Primero sube el PDF al bucket privado certificates. Usa un nombre
            único sin espacios.
          </Label>
          <Field label="Nombre del archivo.pdf" value={path} onChangeText={H} />
          <Btn
            label="Vincular PDF"
            disabled={saving || !/^[\w-]+\.pdf$/.test(path)}
            onPress={() =>
              save(
                write("certificates", cert?.id, {
                  enrollment_id: e.id,
                  path,
                  active: true,
                }),
                "PDF vinculado",
                close,
              )
            }
          />
          {cert && (
            <Btn
              danger
              label="Retirar constancia"
              onPress={() =>
                confirmAction(
                  "Retirar constancia",
                  "Se desactivará la descarga.",
                  () =>
                    save(
                      write("certificates", cert.id, { active: false }),
                      "Constancia retirada",
                      close,
                    ),
                )
              }
            />
          )}
        </Box>
      )}
    </Page>
  );
}
export default function Admin() {
  const { admin, courses, enrollments, materials, profiles, refresh, busy } =
      useData(),
    { save, saving } = useSave();
  const [tab, T] = useState("Cursos"),
    [panel, open] = useState<Panel | null>(null);
  if (!admin) return <Redirect href="/" />;
  if (panel) return <Editor panel={panel} close={() => open(null)} />;
  function remove(table: string, id: string, title: string) {
    confirmAction(
      "Eliminar " + title,
      table === "courses"
        ? "Se eliminarán también sus materiales. Los cursos con historial están protegidos."
        : "Esta acción es permanente.",
      () =>
        save(
          async () =>
            checked(
              await db.from(table).delete().eq("id", id).select("id").single(),
            ),
          "Registro eliminado",
        ),
    );
  }
  return (
    <Page back refresh={refresh} busy={busy}>
      <Label kind="title">Administración</Label>
      <Choices
        items={["Cursos", "Estudiantes", "Inscripciones"]}
        value={tab}
        onChange={T}
      />
      {tab === "Cursos" ? (
        <>
          <Btn
            label="Nuevo curso"
            icon="add"
            onPress={() => open({ type: "course" })}
          />
          {courses.map((c) => (
            <Box key={c.id}>
              <Label kind="head">{c.title}</Label>
              <Label kind="tag">{c.status}</Label>
              <Row>
                <Btn
                  label="Editar"
                  onPress={() => open({ type: "course", course: c })}
                />
                <Btn
                  danger
                  disabled={saving}
                  label="Eliminar"
                  onPress={() => remove("courses", c.id, c.title)}
                />
              </Row>
              <Label kind="tag">MATERIALES</Label>
              {materials
                .filter((m) => m.course_id === c.id)
                .map((m) => (
                  <Row key={m.id}>
                    <Btn
                      secondary
                      label={m.title + (m.active ? "" : " · Oculto")}
                      onPress={() =>
                        open({ type: "material", id: c.id, material: m })
                      }
                    />
                    <Btn
                      danger
                      disabled={saving}
                      label="Quitar"
                      onPress={() => remove("materials", m.id, m.title)}
                    />
                  </Row>
                ))}
              <Btn
                label="Agregar material"
                secondary
                onPress={() => open({ type: "material", id: c.id })}
              />
            </Box>
          ))}
        </>
      ) : tab === "Estudiantes" ? (
        <>
          <Label>
            {profiles.filter((p) => p.role === "student").length} estudiantes
          </Label>
          {profiles
            .filter((p) => p.role === "student")
            .map((p) => (
              <Box key={p.id}>
                <Label kind="head">{p.name}</Label>
                <Label>{p.institution}</Label>
                <Label kind="small">{p.id}</Label>
                <Btn
                  label="Enviar aviso"
                  onPress={() => open({ type: "student", id: p.id })}
                />
              </Box>
            ))}
        </>
      ) : (
        <>
          <Label>{enrollments.length} inscripciones</Label>
          {enrollments.map((e) => (
            <Box key={e.id}>
              <Label kind="head">{e.courses?.title}</Label>
              <Label>
                {profiles.find((p) => p.id === e.student_id)?.name} · {e.status}{" "}
                · {e.progress}%
              </Label>
              <Label kind="small">{e.student_id}</Label>
              <Btn
                label="Gestionar inscripción"
                onPress={() => open({ type: "enrollment", item: e })}
              />
            </Box>
          ))}
        </>
      )}
    </Page>
  );
}
