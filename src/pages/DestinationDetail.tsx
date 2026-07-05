import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft, BedDouble, CalendarDays, Heart, Landmark, LayoutGrid, MapPin, Plus, Send, Sparkles, Sun, UtensilsCrossed, Wallet,
} from 'lucide-react';
import { destById } from '../data/destinations';
import { placesFor } from '../data/places';
import type { Place, PlaceType } from '../lib/types';
import { DestinationArt } from '../components/ui/DestinationArt';
import { PlaceCard } from '../components/PlaceCard';
import { PlaceDrawer } from '../components/PlaceDrawer';
import { MapView, type MapMarker } from '../components/map/MapView';
import { NewTripModal } from '../components/NewTripModal';
import { ShareModal } from '../components/ShareModal';
import { LiveSearch } from '../components/LiveSearch';
import { useFeaturesStore } from '../store/useFeaturesStore';
import { useSavedStore } from '../store/useSavedStore';
import { toast } from '../store/useToastStore';
import { cn, fmtMoney } from '../lib/utils';
import { placeById } from '../data/places';

const TABS: { id: PlaceType | 'all'; label: string; icon: React.ElementType }[] = [
  { id: 'all', label: 'All', icon: LayoutGrid },
  { id: 'hotel', label: 'Hotels', icon: BedDouble },
  { id: 'restaurant', label: 'Food', icon: UtensilsCrossed },
  { id: 'attraction', label: 'Sights', icon: Landmark },
  { id: 'experience', label: 'Experiences', icon: Sparkles },
];

export function DestinationDetail() {
  const { destId } = useParams();
  const [params, setParams] = useSearchParams();
  const dest = destById(destId ?? '');
  const [tab, setTab] = useState<PlaceType | 'all'>('all');
  const [openPlace, setOpenPlace] = useState<Place | null>(null);
  const [newTripOpen, setNewTripOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const { destIds, toggleDest } = useSavedStore();
  const livePlacesEnabled = useFeaturesStore((s) => s.places);

  // Deep link: /explore/:destId?place=<id> opens the drawer directly.
  useEffect(() => {
    const pid = params.get('place');
    if (pid) {
      const p = placeById(pid);
      if (p) setOpenPlace(p);
      params.delete('place');
      setParams(params, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const places = useMemo(() => (dest ? placesFor(dest.id) : []), [dest]);
  const visible = useMemo(
    () => (tab === 'all' ? places : places.filter((p) => p.type === tab)),
    [places, tab],
  );

  const markers: MapMarker[] = useMemo(
    () =>
      visible.map((p) => ({
        id: p.id, lat: p.lat, lng: p.lng, label: p.name, sublabel: p.area, type: p.type,
        onClick: () => setOpenPlace(p),
      })),
    [visible],
  );

  if (!dest) {
    return (
      <div className="py-20 text-center">
        <p className="text-lg font-bold">Destination not found</p>
        <Link to="/explore" className="btn-primary mt-4 inline-flex">Back to Explore</Link>
      </div>
    );
  }

  const saved = destIds.includes(dest.id);

  return (
    <div className="space-y-6">
      <Link to="/explore" className="btn-ghost -ml-2 inline-flex text-sm">
        <ArrowLeft className="h-4 w-4" /> Explore
      </Link>

      {/* Hero */}
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
        <DestinationArt art={dest.art} icon={dest.icon} className="rounded-3xl">
          <div className="relative z-10 flex min-h-64 flex-col justify-end bg-gradient-to-t from-black/60 via-black/15 to-transparent p-6 sm:p-8">
            <p className="flex items-center gap-1.5 text-sm font-semibold text-white/85">
              <MapPin className="h-4 w-4" /> {dest.country} · {dest.continent}
            </p>
            <h1 className="mt-1 font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl">{dest.name}</h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/85 sm:text-[15px]">{dest.tagline}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <button onClick={() => setNewTripOpen(true)} className="btn-primary !bg-white !text-ink-900 hover:!bg-ink-100">
                <Plus className="h-4 w-4" /> Plan a trip here
              </button>
              <button
                onClick={() => { toggleDest(dest.id); if (!saved) toast('Saved to wishlist', dest.name); }}
                className={cn('btn-secondary !border-white/25 !bg-white/10 !text-white backdrop-blur hover:!bg-white/20', saved && '!text-coral-300')}
              >
                <Heart className={cn('h-4 w-4', saved && 'fill-coral-400 text-coral-400')} /> {saved ? 'Saved' : 'Save'}
              </button>
              <button onClick={() => setShareOpen(true)} className="btn-secondary !border-white/25 !bg-white/10 !text-white backdrop-blur hover:!bg-white/20">
                <Send className="h-4 w-4" /> Share
              </button>
            </div>
          </div>
        </DestinationArt>
      </motion.div>

      {/* Facts */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { icon: Sun, label: 'Best time', value: dest.bestTime },
          { icon: Wallet, label: 'Daily budget', value: `~${fmtMoney(dest.avgDaily)} pp` },
          { icon: CalendarDays, label: 'Suggested stay', value: dest.avgDaily > 200 ? '4–6 days' : '5–8 days' },
        ].map(({ icon: Icon, label, value }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.05 }}
            className="card p-4"
          >
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-ink-400">
              <Icon className="h-3.5 w-3.5" /> {label}
            </p>
            <p className="mt-1.5 text-sm font-bold sm:text-base">{value}</p>
          </motion.div>
        ))}
      </div>

      <p className="max-w-3xl text-[15px] leading-relaxed text-ink-600 dark:text-ink-300">{dest.desc}</p>

      {/* Split: list + map */}
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-3">
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button key={id} onClick={() => setTab(id)} className={cn('chip shrink-0 !px-4 !py-2 !text-[13px]', tab === id && 'chip-active')}>
                <Icon className="h-4 w-4" /> {label}
                <span className="opacity-60">
                  {id === 'all' ? places.length : places.filter((p) => p.type === id).length}
                </span>
              </button>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {visible.map((p, i) => (
              <PlaceCard key={p.id} place={p} onOpen={setOpenPlace} index={i} />
            ))}
          </div>
        </div>
        <div className="lg:col-span-2">
          <div className="card sticky top-20 h-[420px] overflow-hidden !rounded-3xl lg:h-[560px]">
            <MapView markers={markers} center={[dest.lat, dest.lng]} zoom={12} className="h-full" />
          </div>
        </div>
      </div>

      {livePlacesEnabled && <LiveSearch dest={dest} onOpen={setOpenPlace} />}

      <PlaceDrawer place={openPlace} onClose={() => setOpenPlace(null)} />
      <NewTripModal open={newTripOpen} onClose={() => setNewTripOpen(false)} presetDestId={dest.id} />
      <ShareModal open={shareOpen} onClose={() => setShareOpen(false)} share={{ destId: dest.id }} label={dest.name} />
    </div>
  );
}
