import {
  Sparkles,
  User,
  Video,
  Camera,
  Film,
  Image,
  Layers,
  Palette,
  Tv,
  Briefcase,
  Folder,
  Home,
  Music,
  ShoppingBag,
  Cpu,
  Globe,
  Heart,
  Star,
  Zap,
  Activity
} from 'lucide-react';

export const ICON_PRESETS = [
  { name: 'Sparkles', icon: Sparkles, label: 'Luxury / Magic' },
  { name: 'User', icon: User, label: 'Personal / Identity' },
  { name: 'Video', icon: Video, label: 'Cinema / Video' },
  { name: 'Camera', icon: Camera, label: 'Photography' },
  { name: 'Film', icon: Film, label: 'Motion Picture' },
  { name: 'Image', icon: Image, label: 'Graphics / Art' },
  { name: 'Layers', icon: Layers, label: 'VFX / Overlay' },
  { name: 'Palette', icon: Palette, label: 'Design / Creative' },
  { name: 'Tv', icon: Tv, label: 'Social / Broadcast' },
  { name: 'Briefcase', icon: Briefcase, label: 'Business / Portfolio' },
  { name: 'Folder', icon: Folder, label: 'Archive' },
  { name: 'Home', icon: Home, label: 'Interior / Real Estate' },
  { name: 'Music', icon: Music, label: 'Audio / Vibe' },
  { name: 'ShoppingBag', icon: ShoppingBag, label: 'E-commerce' },
  { name: 'Cpu', icon: Cpu, label: 'Tech / Abstract' },
  { name: 'Globe', icon: Globe, label: 'Travel / Nature' },
  { name: 'Heart', icon: Heart, label: 'Lifestyle / Fashion' },
  { name: 'Star', icon: Star, label: 'Highlight / Feature' },
  { name: 'Zap', icon: Zap, label: 'Action / Speed' },
  { name: 'Activity', icon: Activity, label: 'F1 / Performance' }
];

export function getIconComponent(name: string) {
  const preset = ICON_PRESETS.find(p => p.name === name);
  return preset ? preset.icon : Folder;
}
