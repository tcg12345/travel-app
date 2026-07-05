import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Luggage, Plus } from 'lucide-react';
import { useTripStore } from '../store/useTripStore';
import { TripCard } from '../components/TripCard';
import { NewTripModal } from '../components/NewTripModal';
import { EmptyState } from '../components/ui/EmptyState';
import { todayISO } from '../lib/utils';

export function Trips() {
  const trips = useTripStore((s) => s.trips);
  const [params, setParams] = useSearchParams();
  const [newOpen, setNewOpen] = useState(false);

  // /trips?new=1 opens the wizard (used by empty states elsewhere)
  useEffect(() => {
    if (params.get('new')) {
      setNewOpen(true);
      params.delete('new');
      setParams(params, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { upcoming, past } = useMemo(() => {
    const today = todayISO();
    const sorted = [...trips].sort((a, b) => a.startDate.localeCompare(b.startDate));
    return {
      upcoming: sorted.filter((t) => t.endDate >= today),
      past: sorted.filter((t) => t.endDate < today).reverse(),
    };
  }, [trips]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Your trips
          </motion.h1>
          <p className="mt-1.5 text-sm text-ink-400">
            {trips.length === 0 ? 'Plan itineraries day by day, then share them.' : `${upcoming.length} upcoming · ${past.length} completed`}
          </p>
        </div>
        <button onClick={() => setNewOpen(true)} className="btn-primary">
          <Plus className="h-4 w-4" /> New trip
        </button>
      </div>

      {trips.length === 0 ? (
        <EmptyState
          icon={Luggage}
          title="No trips yet"
          detail="Create a trip to unlock the itinerary builder — day-by-day plans, maps, budgets and checklists."
          action={
            <button onClick={() => setNewOpen(true)} className="btn-primary">
              <Plus className="h-4 w-4" /> Plan your first trip
            </button>
          }
        />
      ) : (
        <>
          {upcoming.length > 0 && (
            <section>
              <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-ink-400">Upcoming</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {upcoming.map((t, i) => <TripCard key={t.id} trip={t} index={i} />)}
              </div>
            </section>
          )}
          {past.length > 0 && (
            <section>
              <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-ink-400">Past adventures</h2>
              <div className="grid gap-4 opacity-80 sm:grid-cols-2 lg:grid-cols-3">
                {past.map((t, i) => <TripCard key={t.id} trip={t} index={i} />)}
              </div>
            </section>
          )}
        </>
      )}

      <NewTripModal open={newOpen} onClose={() => setNewOpen(false)} />
    </div>
  );
}
