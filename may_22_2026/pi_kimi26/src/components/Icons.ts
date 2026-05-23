import {
  Zap, Camera, Film, Image, Layers, Palette, Sparkles, Mountain,
  TreePine, Waves, Sunrise, Cloud, Plane, Car, Bike, Music, Coffee,
  Briefcase, Heart, Globe,
} from "lucide-react";

export const PROJECT_ICONS = [
  { key: "zap", component: Zap },
  { key: "camera", component: Camera },
  { key: "film", component: Film },
  { key: "image", component: Image },
  { key: "layers", component: Layers },
  { key: "palette", component: Palette },
  { key: "sparkles", component: Sparkles },
  { key: "mountain", component: Mountain },
  { key: "treePine", component: TreePine },
  { key: "waves", component: Waves },
  { key: "sunrise", component: Sunrise },
  { key: "cloud", component: Cloud },
  { key: "plane", component: Plane },
  { key: "car", component: Car },
  { key: "bike", component: Bike },
  { key: "music", component: Music },
  { key: "coffee", component: Coffee },
  { key: "briefcase", component: Briefcase },
  { key: "heart", component: Heart },
  { key: "globe", component: Globe },
] as const;

export type IconKey = typeof PROJECT_ICONS[number]["key"];

export function getIconComponent(key: string) {
  return PROJECT_ICONS.find((i) => i.key === key)?.component || Sparkles;
}
