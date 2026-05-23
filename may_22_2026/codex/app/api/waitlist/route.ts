import { NextResponse } from "next/server";
import { addWaitlistEntry } from "@/lib/waitlist";

export const runtime = "nodejs";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body.email ?? "").trim().toLowerCase();

    if (!emailPattern.test(email)) {
      return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    }

    addWaitlistEntry({
      email,
      name: String(body.name ?? "").trim().slice(0, 120),
      role: String(body.role ?? "").trim().slice(0, 120),
      company: String(body.company ?? "").trim().slice(0, 120),
      useCase: String(body.useCase ?? "").trim().slice(0, 500)
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "The waitlist could not be updated." }, { status: 500 });
  }
}
