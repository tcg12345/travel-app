import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CalendarDays, MapPin, Users } from 'lucide-react';
import type { Trip } from '../lib/types';
import { destById } from '../data/destinations';
import { DestinationArt } from './ui/DestinationArt';
import { daysUntil, fmtDateRange, tripLengthDays } from '../lib/utils';

export function TripCard({ trip, index = 0 }: { trip: Trip; index?: number }) {
  const dest = destById(trip.destId);
  if (!dest) return null;
  const until = daysUntil(trip.startDate);
  const stops = trip.days.reduce((n, d) => n + d.stops.length, 0);
  const past = daysUntil(trip.endDate) < 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.06, 0.3), duration: 0.35, ease: 'easeOut' }}
    >
      <Link to={`/trips/${trip.id}`} className="card card-hover group block overflow-hidden">
        <DestinationArt art={dest.art} icon={dest.icon} className="h-36">
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/60 to-transparent p-4 pt-10">
            <div>
              <h3 className="text-lg font-extrabold tracking-tight text-white">{trip.name}</h3>
              <p className="flex items-center gap-1 text-xs font-medium text-white/85">
                <MapPin className="h-3 w-3" /> {dest.name}, {dest.country}
              </p>
            </div>
            {!past && until >= 0 && (
              <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-ink-800 shadow">
                {until === 0 ? 'Today! ✈️' : `in ${until}d`}
              </span>
            )}
            {past && (
              <span className="rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-bold text-ink-500">Completed</span>
            )}
          </div>
        </DestinationArt>
        <div className="flex items-center gap-4 p-4 text-xs text-ink-500 dark:text-ink-400">
          <span className="flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5" /> {fmtDateRange(trip.startDate, trip.endDate)}
          </span>
          <span className="flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5" /> {trip.travelers}
          </span>
          <span className="ml-auto font-semibold text-ink-700 dark:text-ink-200">
            {stops} {stops === 1 ? 'stop' : 'stops'} · {tripLengthDays(trip.startDate, trip.endDate)}d
          </span>
        </div>
      </Link>
    </motion.div>
  );
}
