import { NextResponse } from "next/server";
import { buildGenerationRequest } from "@/lib/generationPolicy";

export const runtime = "nodejs";

const creditCosts = {
  initial: 18,
  revision: 12
} as const;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const action = body.action === "revision" ? "revision" : "initial";
    const userPrompt = String(body.prompt ?? "").trim();
    const previousInstructions = Array.isArray(body.previousInstructions)
      ? body.previousInstructions.map((item: unknown) => String(item).trim()).filter(Boolean)
      : [];

    if (userPrompt.length < 12 || userPrompt.length > 1200) {
      return NextResponse.json(
        { error: "Prompt must be between 12 and 1200 characters." },
        { status: 400 }
      );
    }

    const generationRequest = buildGenerationRequest({ userPrompt, previousInstructions });

    return NextResponse.json({
      ok: true,
      jobId: crypto.randomUUID(),
      status: "processing",
      creditCost: creditCosts[action],
      policyVersion: generationRequest.policyVersion
    });
  } catch {
    return NextResponse.json({ error: "Generation request could not be prepared." }, { status: 500 });
  }
}
