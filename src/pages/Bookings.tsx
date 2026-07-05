import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BedDouble, Briefcase, CalendarDays, Compass, Sparkles, Users, X } from 'lucide-react';
import { useBookingStore } from '../store/useBookingStore';
import { placeById, PLACE_TYPE_META } from '../data/places';
import { destById } from '../data/destinations';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { cn, fmtDate, fmtMoney } from '../lib/utils';
import { toast } from '../store/useToastStore';

const STATUS_STYLES = {
  confirmed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400',
  pending: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400',
  cancelled: 'bg-ink-100 text-ink-500 dark:bg-ink-800 dark:text-ink-400',
};

export function Bookings() {
  const { bookings, cancelBooking } = useBookingStore();
  const [cancelId, setCancelId] = useState<string | null>(null);
  const cancelTarget = bookings.find((b) => b.id === cancelId);

  return (
    <div className="space-y-8">
      <div>
        <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          Bookings
        </motion.h1>
        <p className="mt-1.5 text-sm text-ink-400">Every confirmation in one place — hotels, experiences and more.</p>
      </div>

      {bookings.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No bookings yet"
          detail="Book hotels and experiences straight from Explore — confirmations land here instantly."
          action={
            <Link to="/explore" className="btn-primary">
              <Compass className="h-4 w-4" /> Find something to book
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {bookings.map((b, i) => {
            const place = placeById(b.placeId);
            if (!place) return null;
            const dest = destById(place.destId);
            const meta = PLACE_TYPE_META[place.type];
            const Icon = place.type === 'hotel' ? BedDouble : Sparkles;
            return (
              <motion.div
                key={b.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i * 0.05, 0.3) }}
                className={cn('card flex flex-wrap items-center gap-4 p-4 sm:p-5', b.status === 'cancelled' && 'opacity-60')}
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white" style={{ background: meta.color }}>
                  <Icon className="h-5.5 w-5.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-[15px] font-extrabold tracking-tight">{place.name}</h3>
                    <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-bold uppercase', STATUS_STYLES[b.status])}>
                      {b.status}
                    </span>
                  </div>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-ink-400">
                    <span>{dest?.name}, {dest?.country}</span>
                    <span className="flex items-center gap-1">
                      <CalendarDays className="h-3 w-3" />
                      {fmtDate(b.checkIn, 'MMM d')}{b.checkOut !== b.checkIn ? ` – ${fmtDate(b.checkOut, 'MMM d, yyyy')}` : `, ${fmtDate(b.checkIn, 'yyyy')}`}
                    </span>
                    <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {b.guests}</span>
                    <span className="font-mono font-semibold text-ink-500 dark:text-ink-300">{b.code}</span>
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-lg font-extrabold">{fmtMoney(b.total)}</span>
                  {b.status === 'confirmed' && (
                    <button onClick={() => setCancelId(b.id)} className="btn-ghost !p-2 hover:!text-rose-500" aria-label="Cancel booking">
                      <X className="h-4.5 w-4.5" />
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      <Modal open={cancelId !== null} onClose={() => setCancelId(null)} title="Cancel this booking?" subtitle={cancelTarget ? `${placeById(cancelTarget.placeId)?.name} · ${cancelTarget.code}` : undefined} size="sm">
        <p className="text-sm text-ink-500 dark:text-ink-400">
          Free cancellation applies. The reservation will be released immediately.
        </p>
        <div className="mt-5 flex gap-2">
          <button onClick={() => setCancelId(null)} className="btn-secondary flex-1">Keep booking</button>
          <button
            onClick={() => {
              if (cancelId) {
                cancelBooking(cancelId);
                toast('Booking cancelled', cancelTarget?.code, 'info');
              }
              setCancelId(null);
            }}
            className="btn-primary flex-1 !bg-rose-600 hover:!bg-rose-500 dark:!bg-rose-600 dark:!text-white"
          >
            Cancel booking
          </button>
        </div>
      </Modal>
    </div>
  );
}
