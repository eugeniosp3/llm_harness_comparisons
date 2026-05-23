// Curated 20-icon set for project categories.
// Each entry: key (stored in DB), label (shown to user), Lucide component name.

import {
  Sparkles,
  Film,
  Camera,
  Image as ImageIcon,
  Video,
  Music,
  Brush,
  Palette,
  Type,
  Megaphone,
  Briefcase,
  ShoppingBag,
  Rocket,
  Flame,
  Leaf,
  Globe,
  MapPin,
  Trophy,
  Heart,
  Bookmark,
} from "lucide-react";

export const PROJECT_ICONS = [
  { key: "sparkles", label: "Spark", Icon: Sparkles },
  { key: "film", label: "Film", Icon: Film },
  { key: "camera", label: "Camera", Icon: Camera },
  { key: "image", label: "Image", Icon: ImageIcon },
  { key: "video", label: "Video", Icon: Video },
  { key: "music", label: "Music", Icon: Music },
  { key: "brush", label: "Brush", Icon: Brush },
  { key: "palette", label: "Palette", Icon: Palette },
  { key: "type", label: "Type", Icon: Type },
  { key: "megaphone", label: "Marketing", Icon: Megaphone },
  { key: "briefcase", label: "Work", Icon: Briefcase },
  { key: "shopping-bag", label: "Commerce", Icon: ShoppingBag },
  { key: "rocket", label: "Launch", Icon: Rocket },
  { key: "flame", label: "Trending", Icon: Flame },
  { key: "leaf", label: "Nature", Icon: Leaf },
  { key: "globe", label: "Global", Icon: Globe },
  { key: "map-pin", label: "Travel", Icon: MapPin },
  { key: "trophy", label: "Sport", Icon: Trophy },
  { key: "heart", label: "Personal", Icon: Heart },
  { key: "bookmark", label: "Saved", Icon: Bookmark },
] as const;

export type ProjectIconKey = (typeof PROJECT_ICONS)[number]["key"];

export const PROJECT_ICON_KEYS: readonly string[] = PROJECT_ICONS.map(
  (i) => i.key
);

export function isProjectIconKey(key: string): key is ProjectIconKey {
  return PROJECT_ICON_KEYS.includes(key);
}

export function getProjectIcon(key: string) {
  return PROJECT_ICONS.find((i) => i.key === key) ?? PROJECT_ICONS[0];
}
