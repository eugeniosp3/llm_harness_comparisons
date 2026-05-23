import { NextResponse } from "next/server";
import { getDb, ProjectRow } from "@/lib/db";
import { isProjectIconKey } from "@/lib/icons";

const DESC_MAX = 500;
const CAT_MAX = 30;

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const db = getDb();
  const id = Number(params.id);
  const row = db.prepare("SELECT * FROM projects WHERE id=?").get(id) as
    | ProjectRow
    | undefined;
  if (!row) return NextResponse.json({ error: "Not found." }, { status: 404 });
  return NextResponse.json(row);
}

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  let body: Partial<ProjectRow>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }
  const id = Number(params.id);

  const allowed: (keyof ProjectRow)[] = [
    "title",
    "description",
    "category",
    "icon",
  ];
  const updates: string[] = [];
  const values: (string | number)[] = [];
  for (const k of allowed) {
    if (k in body && body[k] !== undefined) {
      let v = String(body[k]);
      if (k === "description") v = v.slice(0, DESC_MAX);
      if (k === "category") v = v.slice(0, CAT_MAX);
      if (k === "icon" && !isProjectIconKey(v)) {
        return NextResponse.json(
          { error: "Unknown icon." },
          { status: 400 }
        );
      }
      updates.push(`${k} = ?`);
      values.push(v);
    }
  }
  if (!updates.length) return NextResponse.json({ ok: true, noop: true });

  values.push(id);
  const db = getDb();
  db.prepare(`UPDATE projects SET ${updates.join(", ")} WHERE id=?`).run(
    ...values
  );
  const updated = db.prepare("SELECT * FROM projects WHERE id=?").get(id);
  return NextResponse.json(updated);
}

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const id = Number(params.id);
  const db = getDb();
  db.prepare("DELETE FROM projects WHERE id=?").run(id);
  return NextResponse.json({ ok: true });
}
