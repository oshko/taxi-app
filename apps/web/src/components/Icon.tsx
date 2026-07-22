import type { LucideIcon } from 'lucide-react';
import {
  ArrowRight,
  BadgeCheck,
  Car,
  CarFront,
  Check,
  CircleDot,
  Clock,
  Github,
  HandCoins,
  HeartHandshake,
  Instagram,
  Leaf,
  Linkedin,
  Mail,
  MapPin,
  Navigation,
  Package,
  Phone,
  PieChart,
  Plane,
  Scale,
  ShieldCheck,
  Twitter,
  User,
  Users,
  Wallet,
  Zap,
} from 'lucide-react';

/**
 * The prototypes rendered icons as `<i data-lucide="map-pin">` against the
 * lucide CDN build. In production we use lucide-react, so this registry maps
 * the design's kebab-case names to real components — including the names that
 * arrive from the API's service catalogue.
 */
const REGISTRY: Record<string, LucideIcon> = {
  'arrow-right': ArrowRight,
  'badge-check': BadgeCheck,
  car: Car,
  'car-front': CarFront,
  check: Check,
  'circle-dot': CircleDot,
  clock: Clock,
  github: Github,
  'hand-coins': HandCoins,
  'heart-handshake': HeartHandshake,
  instagram: Instagram,
  leaf: Leaf,
  linkedin: Linkedin,
  mail: Mail,
  'map-pin': MapPin,
  navigation: Navigation,
  package: Package,
  phone: Phone,
  'pie-chart': PieChart,
  plane: Plane,
  scale: Scale,
  'shield-check': ShieldCheck,
  twitter: Twitter,
  user: User,
  users: Users,
  wallet: Wallet,
  zap: Zap,
};

export interface IconProps {
  name: string;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export function Icon({ name, size = 20, color, strokeWidth = 2 }: IconProps) {
  const Glyph = REGISTRY[name];
  if (!Glyph) {
    // An unknown glyph should be obvious in development, not silently invisible.
    if (import.meta.env.DEV) console.warn(`[Icon] no glyph registered for "${name}"`);
    return null;
  }
  return <Glyph size={size} color={color} strokeWidth={strokeWidth} aria-hidden="true" />;
}
