// 20 hand-picked lucide glyph names for project categories.
// Order matters — first row should feel like "default-ish" choices.
export const PROJECT_ICONS = [
  'Sparkles',     // creative / hero
  'Camera',       // photography
  'Aperture',     // lens / focus
  'Palette',      // design
  'Film',         // video / reels
  'Wand2',        // ai / magic
  'Layers',       // composition
  'Image',        // catch-all
  'Mountain',     // landscape
  'Waves',        // motion / water
  'Flame',        // energy / brand
  'Atom',         // science / experimental
  'Compass',      // direction / strategy
  'Music2',       // soundtrack / mood
  'Leaf',         // nature / organic
  'Globe',        // travel / world
  'Zap',          // fast / quick
  'Crown',        // luxury / premium
  'BookOpen',     // editorial / story
  'Box',          // archive / product
] as const;

export type ProjectIcon = (typeof PROJECT_ICONS)[number];
