import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin } from 'lucide-react';
import type { Destination } from '../lib/types';
import { DestinationArt } from './ui/DestinationArt';
import { SaveButton } from './ui/SaveButton';
import { fmtMoney } from '../lib/utils';

export function DestinationCard({ dest, index = 0 }: { dest: Destination; index?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.05, 0.4), duration: 0.35, ease: 'easeOut' }}
    >
      <div className="card card-hover group relative overflow-hidden">
        {/* Save button lives outside the link to keep the DOM valid */}
        <SaveButton kind="dest" id={dest.id} name={dest.name} className="absolute left-3 top-3 z-10" />
        <Link to={`/explore/${dest.id}`} className="block">
        <div className="relative">
          <DestinationArt art={dest.art} icon={dest.icon} className="h-44">
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 to-transparent p-4 pt-10">
              <h3 className="text-lg font-extrabold tracking-tight text-white">{dest.name}</h3>
              <p className="flex items-center gap-1 text-xs font-medium text-white/85">
                <MapPin className="h-3 w-3" /> {dest.country}
              </p>
            </div>
          </DestinationArt>
        </div>
        <div className="p-4">
          <p className="line-clamp-1 text-sm text-ink-500 dark:text-ink-400">{dest.tagline}</p>
          <div className="mt-3 flex items-center justify-between">
            <div className="flex flex-wrap gap-1.5">
              {dest.tags.slice(0, 2).map((t) => (
                <span key={t} className="rounded-full bg-ink-100 px-2 py-0.5 text-[10px] font-semibold text-ink-500 dark:bg-ink-800 dark:text-ink-400">
                  {t}
                </span>
              ))}
            </div>
            <p className="text-xs text-ink-400">
              from <span className="font-bold text-ink-800 dark:text-ink-100">{fmtMoney(dest.avgDaily)}</span>/day
            </p>
          </div>
        </div>
        </Link>
      </div>
    </motion.div>
  );
}
