import { NextResponse } from "next/server";
import { buildGenerationRequest } from "@/lib/generationPolicy";
import { createRevisionVersion } from "@/lib/studioStore";

export const runtime = "nodejs";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const instruction = String(body.instruction ?? "").trim();
  const previousInstructions = Array.isArray(body.previousInstructions)
    ? body.previousInstructions.map((item: unknown) => String(item).trim()).filter(Boolean)
    : [];

  if (instruction.length < 8 || instruction.length > 1200) {
    return NextResponse.json({ error: "Revision must be between 8 and 1200 characters." }, { status: 400 });
  }

  const generationRequest = buildGenerationRequest({ userPrompt: instruction, previousInstructions });
  const version = createRevisionVersion(id, instruction, generationRequest.policyVersion);
  return NextResponse.json({ version, policyVersion: generationRequest.policyVersion });
}
