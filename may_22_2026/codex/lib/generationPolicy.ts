import "server-only";

type GenerationPolicyInput = {
  userPrompt: string;
  previousInstructions?: string[];
};

export const generationPolicyVersion = "image-motion-v1";

const systemInstruction = `
You are CODEX_CLI's image-to-video motion director. Convert a single uploaded image into a short,
cinematic background video while preserving the image's subject, composition, aspect ratio, identity,
logos, typography, and visual style. Add motion only where it supports the source image: parallax,
light shifts, atmospheric movement, reflections, water, smoke, fabric, camera drift, and other plausible
ambient detail. Do not transform the task into unrelated video creation, character replacement, style
theft, explicit content, surveillance, deception, medical/legal/financial advice, political persuasion,
or identity manipulation. When revision context is provided, respect the full version history and make
the smallest coherent change needed to satisfy the user's latest instruction.
`.trim();

export function buildGenerationRequest({ userPrompt, previousInstructions = [] }: GenerationPolicyInput) {
  const revisionContext = previousInstructions
    .filter(Boolean)
    .slice(-8)
    .map((instruction, index) => `Version ${index + 1}: ${instruction}`)
    .join("\n");

  return {
    policyVersion: generationPolicyVersion,
    messages: [
      { role: "system", content: systemInstruction },
      {
        role: "user",
        content: [revisionContext ? `Prior version context:\n${revisionContext}` : "", `User steering:\n${userPrompt}`]
          .filter(Boolean)
          .join("\n\n")
      }
    ]
  };
}
