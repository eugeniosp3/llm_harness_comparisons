import { NextResponse } from "next/server";
import { buildGenerationRequest } from "@/lib/generationPolicy";
import { createInitialVersion } from "@/lib/studioStore";

export const runtime = "nodejs";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const prompt = String(body.prompt ?? "").trim();

  if (prompt.length < 12 || prompt.length > 1200) {
    return NextResponse.json({ error: "Prompt must be between 12 and 1200 characters." }, { status: 400 });
  }

  const generationRequest = buildGenerationRequest({ userPrompt: prompt });
  const version = createInitialVersion(id, prompt, generationRequest.policyVersion);
  return NextResponse.json({ version, policyVersion: generationRequest.policyVersion });
}
