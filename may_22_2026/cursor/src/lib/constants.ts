export const VIDEO_END_SECONDS = 8.75;
export const SAMPLE_VIDEO = "/resources/videomp_.mp4";
export const CREDITS_PER_RENDER = 5;
export const DEFAULT_CREDITS = 200;

export const SYSTEM_PROMPT = `You transform still images into subtle cinematic ambient loop videos suitable for backgrounds, social content, and app assets. Motion should feel natural, luxurious, and slow — never chaotic. Preserve the subject's identity and composition. Do not add text, logos, watermarks, or unrelated objects. Do not create content outside image-to-video ambient motion: no cartoons, memes, deepfakes, violence, or unrelated scenarios. The user may steer mood, pacing, lighting drift, and gentle camera movement only within these bounds.`;

export const PROJECT_ICONS = [
  "Film",
  "Camera",
  "ShoppingBag",
  "Home",
  "Plane",
  "Music",
  "Dumbbell",
  "Utensils",
  "Gamepad2",
  "BookOpen",
  "Heart",
  "Briefcase",
  "Palette",
  "Megaphone",
  "Sparkles",
  "Globe",
  "Car",
  "Leaf",
  "Code",
  "Users",
] as const;

export type ProjectIconName = (typeof PROJECT_ICONS)[number];

export const PRICING_TIERS = [
  {
    name: "Starter",
    credits: 50,
    price: 19,
    detail: "Perfect for single assets and hero backgrounds.",
    perRender: "~10 renders",
  },
  {
    name: "Creator",
    credits: 200,
    price: 59,
    detail: "Weekly social batches and content calendars.",
    perRender: "~40 renders",
    featured: true,
  },
  {
    name: "Studio",
    credits: 500,
    price: 129,
    detail: "Teams running multi-project pipelines.",
    perRender: "~100 renders",
  },
] as const;

export const MARKETING_FEATURES = [
  {
    title: "Upload once",
    body: "Drop a still frame — portrait, product, or scene — and Lumina handles ambient motion.",
  },
  {
    title: "Steer with prompts",
    body: "Describe mood and drift. A locked system prompt keeps outputs on-brand and on-purpose.",
  },
  {
    title: "Version by comment",
    body: "Each note becomes a render version with full history, perfect for content calendars.",
  },
  {
    title: "Metered credits",
    body: `Pay per render at ${CREDITS_PER_RENDER} credits each. Top up anytime from Settings.`,
  },
] as const;
