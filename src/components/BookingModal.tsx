import { motion } from 'framer-motion';
import { CheckCircle2, Minus, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Booking, Place } from '../lib/types';
import { Modal } from './ui/Modal';
import { useBookingStore } from '../store/useBookingStore';
import { fmtMoney, plusDaysISO, todayISO, tripLengthDays } from '../lib/utils';

interface Props {
  open: boolean;
  onClose: () => void;
  place: Place;
}

function Counter({ value, set, min = 1, max = 10 }: { value: number; set: (n: number) => void; min?: number; max?: number }) {
  return (
    <div className="flex items-center gap-3">
      <button onClick={() => set(Math.max(min, value - 1))} className="btn-secondary !rounded-full !p-1.5" aria-label="Decrease">
        <Minus className="h-4 w-4" />
      </button>
      <span className="w-6 text-center text-sm font-bold">{value}</span>
      <button onClick={() => set(Math.min(max, value + 1))} className="btn-secondary !rounded-full !p-1.5" aria-label="Increase">
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}

export function BookingModal({ open, onClose, place }: Props) {
  const isHotel = place.type === 'hotel';
  const [checkIn, setCheckIn] = useState(plusDaysISO(14));
  const [checkOut, setCheckOut] = useState(plusDaysISO(17));
  const [guests, setGuests] = useState(2);
  const [rooms, setRooms] = useState(1);
  const [confirmed, setConfirmed] = useState<Booking | null>(null);
  const addBooking = useBookingStore((s) => s.addBooking);

  const nights = useMemo(() => {
    try {
      return Math.max(1, tripLengthDays(checkIn, checkOut) - 1);
    } catch {
      return 1;
    }
  }, [checkIn, checkOut]);

  const unit = isHotel ? place.price : place.price * 45; // experiences: price level → per-person estimate
  const total = isHotel ? unit * nights * rooms : unit * guests;

  const confirm = () => {
    const booking = addBooking({
      placeId: place.id,
      checkIn,
      checkOut: isHotel ? checkOut : checkIn,
      guests,
      rooms: isHotel ? rooms : 0,
      total,
    });
    setConfirmed(booking);
  };

  const close = () => {
    onClose();
    setTimeout(() => setConfirmed(null), 300);
  };

  return (
    <Modal open={open} onClose={close} title={confirmed ? undefined : isHotel ? 'Book your stay' : 'Book experience'} subtitle={confirmed ? undefined : place.name} size="sm">
      {confirmed ? (
        <div className="flex flex-col items-center py-4 text-center">
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', damping: 12, stiffness: 200 }}
          >
            <CheckCircle2 className="h-16 w-16 text-emerald-500" />
          </motion.div>
          <h3 className="mt-4 text-xl font-extrabold tracking-tight">You’re booked!</h3>
          <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
            {place.name} · confirmation <span className="font-mono font-bold text-ink-800 dark:text-ink-100">{confirmed.code}</span>
          </p>
          <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">Total {fmtMoney(confirmed.total)}</p>
          <div className="mt-6 flex w-full gap-2">
            <button onClick={close} className="btn-secondary flex-1">Done</button>
            <Link to="/bookings" onClick={close} className="btn-primary flex-1">View bookings</Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-ink-400">
                {isHotel ? 'Check-in' : 'Date'}
              </span>
              <input type="date" min={todayISO()} value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className="input-base" />
            </label>
            {isHotel && (
              <label className="block">
                <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-ink-400">Check-out</span>
                <input type="date" min={checkIn} value={checkOut} onChange={(e) => setCheckOut(e.target.value)} className="input-base" />
              </label>
            )}
          </div>

          <div className="flex items-center justify-between rounded-xl border border-ink-200 p-3.5 dark:border-ink-700">
            <span className="text-sm font-semibold">Guests</span>
            <Counter value={guests} set={setGuests} />
          </div>
          {isHotel && (
            <div className="flex items-center justify-between rounded-xl border border-ink-200 p-3.5 dark:border-ink-700">
              <span className="text-sm font-semibold">Rooms</span>
              <Counter value={rooms} set={setRooms} max={4} />
            </div>
          )}

          <div className="rounded-xl bg-ink-50 p-4 text-sm dark:bg-ink-850">
            {isHotel ? (
              <div className="flex justify-between text-ink-500 dark:text-ink-400">
                <span>{fmtMoney(unit)} × {nights} {nights === 1 ? 'night' : 'nights'} × {rooms} {rooms === 1 ? 'room' : 'rooms'}</span>
                <span>{fmtMoney(total)}</span>
              </div>
            ) : (
              <div className="flex justify-between text-ink-500 dark:text-ink-400">
                <span>~{fmtMoney(unit)} × {guests} {guests === 1 ? 'guest' : 'guests'}</span>
                <span>{fmtMoney(total)}</span>
              </div>
            )}
            <div className="mt-2 flex justify-between border-t border-ink-200 pt-2 font-extrabold dark:border-ink-700">
              <span>Total</span>
              <span>{fmtMoney(total)}</span>
            </div>
          </div>

          <button onClick={confirm} className="btn-primary w-full !py-3">
            Confirm booking · {fmtMoney(total)}
          </button>
          <p className="text-center text-[11px] text-ink-400">
            Demo checkout — no payment is processed. Free cancellation until 48h before.
          </p>
        </div>
      )}
    </Modal>
  );
}
