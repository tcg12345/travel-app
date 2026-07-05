import {
  Building2, Compass, Lamp, Landmark, Mountain, Palmtree, Sailboat, Snowflake,
  Sun, TramFront, Utensils, Waves, type LucideIcon,
} from 'lucide-react';

const MAP: Record<string, LucideIcon> = {
  landmark: Landmark,
  building: Building2,
  waves: Waves,
  palmtree: Palmtree,
  sailboat: Sailboat,
  torii: Landmark,
  tram: TramFront,
  lamp: Lamp,
  snowflake: Snowflake,
  mountain: Mountain,
  sun: Sun,
  utensils: Utensils,
};

export function ArtIcon({ name, className }: { name: string; className?: string }) {
  const Cmp = MAP[name] ?? Compass;
  return <Cmp className={className} />;
}
