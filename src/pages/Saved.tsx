import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Bookmark, Compass } from 'lucide-react';
import { useSavedStore } from '../store/useSavedStore';
import { DESTINATIONS } from '../data/destinations';
import { PLACES } from '../data/places';
import type { Place } from '../lib/types';
import { DestinationCard } from '../components/DestinationCard';
import { PlaceCard } from '../components/PlaceCard';
import { PlaceDrawer } from '../components/PlaceDrawer';
import { EmptyState } from '../components/ui/EmptyState';

export function Saved() {
  const { placeIds, destIds } = useSavedStore();
  const [openPlace, setOpenPlace] = useState<Place | null>(null);

  const savedDests = useMemo(() => DESTINATIONS.filter((d) => destIds.includes(d.id)), [destIds]);
  const savedPlaces = useMemo(() => PLACES.filter((p) => placeIds.includes(p.id)), [placeIds]);
  const empty = savedDests.length === 0 && savedPlaces.length === 0;

  return (
    <div className="space-y-8">
      <div>
        <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          Saved
        </motion.h1>
        <p className="mt-1.5 text-sm text-ink-400">Your wishlist of destinations and places, ready for the next plan.</p>
      </div>

      {empty ? (
        <EmptyState
          icon={Bookmark}
          title="Nothing saved yet"
          detail="Tap the heart on any destination, hotel, restaurant or experience to keep it here."
          action={
            <Link to="/explore" className="btn-primary">
              <Compass className="h-4 w-4" /> Start exploring
            </Link>
          }
        />
      ) : (
        <>
          {savedDests.length > 0 && (
            <section>
              <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-ink-400">Destinations · {savedDests.length}</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {savedDests.map((d, i) => <DestinationCard key={d.id} dest={d} index={i} />)}
              </div>
            </section>
          )}
          {savedPlaces.length > 0 && (
            <section>
              <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-ink-400">Places · {savedPlaces.length}</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {savedPlaces.map((p, i) => <PlaceCard key={p.id} place={p} onOpen={setOpenPlace} index={i} />)}
              </div>
            </section>
          )}
        </>
      )}

      <PlaceDrawer place={openPlace} onClose={() => setOpenPlace(null)} />
    </div>
  );
}
