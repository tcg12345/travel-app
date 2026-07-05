import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, Plus } from 'lucide-react';
import type { Place } from '../lib/types';
import { Modal } from './ui/Modal';
import { useTripStore } from '../store/useTripStore';
import { toast } from '../store/useToastStore';
import { destById } from '../data/destinations';
import { cn, fmtDate, fmtDateRange } from '../lib/utils';

interface Props {
  open: boolean;
  onClose: () => void;
  place: Place;
}

export function AddToTripModal({ open, onClose, place }: Props) {
  const { trips, addStop } = useTripStore();
  const navigate = useNavigate();
  const [tripId, setTripId] = useState<string | null>(null);

  const selected = trips.find((t) => t.id === tripId);

  const add = (dayId: string) => {
    if (!selected) return;
    addStop(selected.id, dayId, { placeId: place.id });
    toast('Added to itinerary', `${place.name} → ${selected.name}`);
    onClose();
    setTripId(null);
  };

  return (
    <Modal open={open} onClose={() => { onClose(); setTripId(null); }} title="Add to trip" subtitle={place.name} size="sm">
      {trips.length === 0 ? (
        <div className="py-2 text-center">
          <p className="text-sm text-ink-500 dark:text-ink-400">You don’t have any trips yet.</p>
          <button
            className="btn-primary mt-4 w-full"
            onClick={() => { onClose(); navigate('/trips?new=1'); }}
          >
            <Plus className="h-4 w-4" /> Create your first trip
          </button>
        </div>
      ) : !selected ? (
        <div className="space-y-2">
          {trips.map((t) => {
            const d = destById(t.destId);
            return (
              <button
                key={t.id}
                onClick={() => setTripId(t.id)}
                className="card card-hover flex w-full items-center gap-3 !rounded-xl p-3 text-left"
              >
                <span
                  className="h-10 w-10 shrink-0 rounded-lg grain"
                  style={{ backgroundImage: d ? `linear-gradient(135deg, ${d.art[0]}, ${d.art[1]})` : undefined }}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold">{t.name}</span>
                  <span className="block text-xs text-ink-400">
                    {d?.name} · {fmtDateRange(t.startDate, t.endDate)}
                  </span>
                </span>
                <CalendarDays className="h-4 w-4 text-ink-300" />
              </button>
            );
          })}
        </div>
      ) : (
        <div>
          <p className="mb-3 text-sm font-semibold text-ink-500 dark:text-ink-400">Pick a day</p>
          <div className="grid grid-cols-2 gap-2">
            {selected.days.map((day, i) => (
              <button
                key={day.id}
                onClick={() => add(day.id)}
                className={cn('card card-hover !rounded-xl p-3 text-left')}
              >
                <span className="block text-xs font-bold uppercase tracking-wide text-brand-600 dark:text-brand-400">
                  Day {i + 1}
                </span>
                <span className="mt-0.5 block text-sm font-semibold">{fmtDate(day.date, 'EEE, MMM d')}</span>
                <span className="mt-0.5 block text-[11px] text-ink-400">
                  {day.stops.length} {day.stops.length === 1 ? 'stop' : 'stops'}
                </span>
              </button>
            ))}
          </div>
          <button onClick={() => setTripId(null)} className="btn-ghost mt-3 w-full">← Back to trips</button>
        </div>
      )}
    </Modal>
  );
}
