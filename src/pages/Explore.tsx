import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BedDouble, Compass, Globe2, Landmark, LayoutGrid, Loader2, Map as MapIcon, Search, Sparkles, UtensilsCrossed, X } from 'lucide-react';
import { DESTINATIONS } from '../data/destinations';
import { PLACES } from '../data/places';
import { COLLECTIONS } from '../data/collections';
import type { Place, PlaceType } from '../lib/types';
import { DestinationCard } from '../components/DestinationCard';
import { PlaceCard } from '../components/PlaceCard';
import { PlaceDrawer } from '../components/PlaceDrawer';
import { MapView, type MapMarker } from '../components/map/MapView';
import { EmptyState } from '../components/ui/EmptyState';
import { searchLivePlaces } from '../lib/api';
import { useFeaturesStore } from '../store/useFeaturesStore';
import { useLivePlacesStore } from '../store/useLivePlacesStore';
import { cn } from '../lib/utils';

type Category = 'destinations' | PlaceType;

const CATEGORIES: { id: Category; label: string; icon: React.ElementType }[] = [
  { id: 'destinations', label: 'Destinations', icon: Compass },
  { id: 'hotel', label: 'Hotels', icon: BedDouble },
  { id: 'restaurant', label: 'Restaurants', icon: UtensilsCrossed },
  { id: 'attraction', label: 'Attractions', icon: Landmark },
  { id: 'experience', label: 'Experiences', icon: Sparkles },
];

export function Explore() {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<Category>('destinations');
  const [view, setView] = useState<'grid' | 'map'>('grid');
  const [openPlace, setOpenPlace] = useState<Place | null>(null);
  const [liveResults, setLiveResults] = useState<Place[]>([]);
  const [liveLoading, setLiveLoading] = useState(false);
  const livePlacesEnabled = useFeaturesStore((s) => s.places);
  const cacheLive = useLivePlacesStore((s) => s.cache);

  const collectionId = params.get('collection');
  const collection = COLLECTIONS.find((c) => c.id === collectionId);

  const needle = q.trim().toLowerCase();

  // Live results from Google when searching within a place category.
  useEffect(() => {
    if (!livePlacesEnabled || cat === 'destinations' || needle.length < 3) {
      setLiveResults([]);
      setLiveLoading(false);
      return;
    }
    setLiveLoading(true);
    let stale = false;
    const t = setTimeout(async () => {
      try {
        const label = { hotel: 'hotels', restaurant: 'restaurants', attraction: 'attractions', experience: 'things to do' }[cat];
        const places = await searchLivePlaces({ q: `${needle} ${label}`, type: cat });
        if (!stale) {
          cacheLive(places);
          setLiveResults(places);
        }
      } catch {
        if (!stale) setLiveResults([]);
      } finally {
        if (!stale) setLiveLoading(false);
      }
    }, 600);
    return () => {
      stale = true;
      clearTimeout(t);
    };
  }, [livePlacesEnabled, cat, needle, cacheLive]);

  const destResults = useMemo(() => {
    let list = DESTINATIONS;
    if (collection) list = list.filter((d) => collection.destIds.includes(d.id));
    if (needle)
      list = list.filter(
        (d) =>
          d.name.toLowerCase().includes(needle) ||
          d.country.toLowerCase().includes(needle) ||
          d.continent.toLowerCase().includes(needle) ||
          d.tags.some((t) => t.toLowerCase().includes(needle)),
      );
    return list;
  }, [needle, collection]);

  const placeResults = useMemo(() => {
    if (cat === 'destinations') return [];
    let list = PLACES.filter((p) => p.type === cat);
    if (collection) list = list.filter((p) => collection.destIds.includes(p.destId));
    if (needle)
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(needle) ||
          p.area.toLowerCase().includes(needle) ||
          p.desc.toLowerCase().includes(needle) ||
          p.tags.some((t) => t.toLowerCase().includes(needle)) ||
          DESTINATIONS.find((d) => d.id === p.destId)?.name.toLowerCase().includes(needle),
      );
    return [...list].sort((a, b) => b.rating - a.rating);
  }, [cat, needle, collection]);

  const markers: MapMarker[] = useMemo(() => {
    if (cat === 'destinations') {
      return destResults.map((d) => ({
        id: d.id, lat: d.lat, lng: d.lng, label: d.name, sublabel: d.country, color: d.art[0],
      }));
    }
    return placeResults.map((p) => ({
      id: p.id, lat: p.lat, lng: p.lng, label: p.name, sublabel: p.area, type: p.type,
      onClick: () => setOpenPlace(p),
    }));
  }, [cat, destResults, placeResults]);

  const count = cat === 'destinations' ? destResults.length : placeResults.length;

  return (
    <div className="space-y-6">
      <div>
        <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          Explore the world
        </motion.h1>
        <p className="mt-1.5 text-sm text-ink-400">
          {DESTINATIONS.length} destinations · {PLACES.length}+ hand-picked hotels, restaurants and experiences
        </p>
      </div>

      {/* Search + view toggle */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-ink-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={cat === 'destinations' ? 'Search cities, countries, vibes…' : `Search ${cat}s…`}
            className="input-base !rounded-2xl !py-3 !pl-11"
          />
          {q && (
            <button onClick={() => setQ('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-600" aria-label="Clear">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="flex rounded-2xl border border-ink-200 bg-white p-1 dark:border-ink-700 dark:bg-ink-850">
          {(['grid', 'map'] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={cn(
                'flex items-center gap-1.5 rounded-xl px-3.5 text-sm font-semibold transition-colors',
                view === v ? 'bg-ink-900 text-white dark:bg-brand-500 dark:text-ink-950' : 'text-ink-500',
              )}
              aria-label={v === 'grid' ? 'Grid view' : 'Map view'}
            >
              {v === 'grid' ? <LayoutGrid className="h-4 w-4" /> : <MapIcon className="h-4 w-4" />}
              <span className="hidden sm:inline">{v === 'grid' ? 'Grid' : 'Map'}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Category chips */}
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {CATEGORIES.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setCat(id)}
            className={cn('chip shrink-0 !px-4 !py-2 !text-[13px]', cat === id && 'chip-active')}
          >
            <Icon className="h-4 w-4" /> {label}
          </button>
        ))}
        {collection && (
          <button
            onClick={() => setParams({})}
            className="chip shrink-0 !border-brand-400/50 !bg-brand-50 !px-4 !py-2 !text-[13px] !text-brand-700 dark:!bg-brand-900/25 dark:!text-brand-300"
          >
            {collection.title} <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Results */}
      {view === 'map' ? (
        <div className="card h-[60vh] min-h-[420px] overflow-hidden !rounded-3xl">
          <MapView markers={markers} className="h-full" />
        </div>
      ) : count === 0 && liveResults.length === 0 && !liveLoading ? (
        <EmptyState
          icon={Search}
          title="Nothing found"
          detail={`No ${cat === 'destinations' ? 'destinations' : `${cat}s`} match “${q}”. Try a different search or category.`}
          action={<button onClick={() => setQ('')} className="btn-secondary">Clear search</button>}
        />
      ) : cat === 'destinations' ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {destResults.map((d, i) => (
            <DestinationCard key={d.id} dest={d} index={i} />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {placeResults.map((p, i) => (
            <PlaceCard key={p.id} place={p} onOpen={setOpenPlace} index={i} />
          ))}
        </div>
      )}

      {/* Live results from Google */}
      {view === 'grid' && livePlacesEnabled && cat !== 'destinations' && needle.length >= 3 && (
        <section>
          <div className="mb-4 flex items-center gap-2">
            <Globe2 className="h-5 w-5 text-brand-600 dark:text-brand-400" />
            <h2 className="text-lg font-extrabold tracking-tight">From the web</h2>
            {liveLoading && <Loader2 className="h-4 w-4 animate-spin text-ink-400" />}
            <span className="ml-auto text-[10px] text-ink-300 dark:text-ink-600">via Google Places</span>
          </div>
          {liveResults.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {liveResults.map((p, i) => (
                <PlaceCard key={p.id} place={p} onOpen={setOpenPlace} index={i} />
              ))}
            </div>
          ) : (
            !liveLoading && (
              <p className="rounded-2xl border border-dashed border-ink-300 py-6 text-center text-sm text-ink-400 dark:border-ink-700">
                No live matches yet — including a city helps, e.g.{' '}
                <button onClick={() => setQ(`${q.trim()} in Tokyo`)} className="font-semibold text-brand-600 hover:underline dark:text-brand-400">
                  “{q.trim()} in Tokyo”
                </button>
              </p>
            )
          )}
        </section>
      )}

      <PlaceDrawer place={openPlace} onClose={() => setOpenPlace(null)} />
    </div>
  );
}
