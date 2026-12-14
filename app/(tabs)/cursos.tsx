import { useState } from "react";
import { useData } from "../../src/state";
import { Page, Card, Choices, Field, Label } from "../../src/ui";
const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
export default function Courses() {
  const { courses, refresh, busy } = useData();
  const [q, Q] = useState(""),
    [cat, C] = useState("Todas");
  const list = courses.filter(
    (c) =>
      (cat === "Todas" || c.category === cat) &&
      norm([c.title, c.instructor, c.description].join(" ")).includes(
        norm(q.trim()),
      ),
  );
  return (
    <Page refresh={refresh} busy={busy}>
      <Label kind="title">Catálogo</Label>
      <Field
        label="Buscar"
        placeholder="Curso, tema o instructor"
        value={q}
        onChangeText={Q}
      />
      <Choices
        items={[...new Set(["Todas", ...courses.map((c) => c.category)])]}
        value={cat}
        onChange={C}
      />
      <Label kind="small">{list.length} resultados</Label>
      {list.map((c) => (
        <Card key={c.id} course={c} />
      ))}
    </Page>
  );
}
