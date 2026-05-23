import {
  BookOpen,
  Briefcase,
  Camera,
  Car,
  Code,
  Dumbbell,
  Film,
  Gamepad2,
  Globe,
  Heart,
  Home,
  Leaf,
  Megaphone,
  Music,
  Palette,
  Plane,
  ShoppingBag,
  Sparkles,
  Users,
  Utensils,
  type LucideIcon,
} from "lucide-react";
import type { ProjectIconName } from "@/lib/constants";

const ICON_MAP: Record<ProjectIconName, LucideIcon> = {
  Film,
  Camera,
  ShoppingBag,
  Home,
  Plane,
  Music,
  Dumbbell,
  Utensils,
  Gamepad2,
  BookOpen,
  Heart,
  Briefcase,
  Palette,
  Megaphone,
  Sparkles,
  Globe,
  Car,
  Leaf,
  Code,
  Users,
};

export function getProjectIcon(name: string): LucideIcon {
  return ICON_MAP[name as ProjectIconName] ?? Sparkles;
}

export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}
