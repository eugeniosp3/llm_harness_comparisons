import { NextResponse } from "next/server";
import { getStudioState } from "@/lib/studioStore";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json(getStudioState());
}
