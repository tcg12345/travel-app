import { useState } from 'react';
import { motion } from 'framer-motion';
import { Globe2, Loader2, Search } from 'lucide-react';
import type { Destination, Place } from '../lib/types';
import { searchLivePlaces } from '../lib/api';
import { useLivePlacesStore } from '../store/useLivePlacesStore';
import { PlaceCard } from './PlaceCard';

interface Props {
  dest: Destination;
  onOpen: (p: Place) => void;
}

/** Free-text live search within a destination, powered by Google Places. */
export function LiveSearch({ dest, onOpen }: Props) {
  const [q, setQ] = useState('');
  const [results, setResults] = useState<Place[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const cache = useLivePlacesStore((s) => s.cache);

  const run = async () => {
    const query = q.trim();
    if (!query || loading) return;
    setLoading(true);
    setError(false);
    try {
      const places = await searchLivePlaces({
        q: `${query} in ${dest.name}`,
        destId: dest.id,
        lat: dest.lat,
        lng: dest.lng,
      });
      cache(places);
      setResults(places);
    } catch {
      setError(true);
      setResults(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="card overflow-hidden !rounded-3xl">
      <div className="border-b border-ink-100 bg-gradient-to-r from-brand-50 to-sky-50 p-5 dark:border-ink-800 dark:from-brand-900/15 dark:to-sky-900/10">
        <h2 className="flex items-center gap-2 text-lg font-extrabold tracking-tight">
          <Globe2 className="h-5 w-5 text-brand-600 dark:text-brand-400" />
          Search all of {dest.name} — live
        </h2>
        <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
          Anything goes: “rooftop bars”, “vegan brunch”, “vintage shopping”… real results via Google.
        </p>
        <div className="mt-3 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && run()}
              placeholder={`Search ${dest.name}…`}
              className="input-base !pl-10"
            />
          </div>
          <button onClick={run} disabled={!q.trim() || loading} className="btn-primary !px-5">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Search'}
          </button>
        </div>
      </div>

      {(results || error) && (
        <div className="p-5">
          {error ? (
            <p className="py-4 text-center text-sm text-ink-400">
              Live search is unavailable right now — try again in a moment.
            </p>
          ) : results && results.length === 0 ? (
            <p className="py-4 text-center text-sm text-ink-400">No live results for “{q}”.</p>
          ) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid gap-4 sm:grid-cols-2">
              {results!.map((p, i) => (
                <PlaceCard key={p.id} place={p} onOpen={onOpen} index={i} />
              ))}
            </motion.div>
          )}
          <p className="mt-4 text-center text-[10px] text-ink-300 dark:text-ink-600">
            Live results and photos via Google Places
          </p>
        </div>
      )}
    </section>
  );
}
