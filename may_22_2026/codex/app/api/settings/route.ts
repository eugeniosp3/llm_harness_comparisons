import { NextResponse } from "next/server";
import { updateSettings } from "@/lib/studioStore";

export const runtime = "nodejs";

export async function PATCH(request: Request) {
  const body = await request.json();
  updateSettings({
    email: String(body.email ?? "").trim().slice(0, 160),
    contact: String(body.contact ?? "").trim().slice(0, 120),
    company: String(body.company ?? "").trim().slice(0, 120),
    card: String(body.card ?? "").trim().slice(0, 32),
    theme: body.theme === "light" ? "light" : "dark"
  });
  return NextResponse.json({ ok: true });
}
