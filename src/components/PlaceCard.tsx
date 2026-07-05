import { motion } from 'framer-motion';
import { BedDouble, Landmark, Sparkles, UtensilsCrossed } from 'lucide-react';
import type { Place } from '../lib/types';
import { PLACE_TYPE_META } from '../data/places';
import { Rating } from './ui/Rating';
import { SaveButton } from './ui/SaveButton';
import { cn, fmtMoney, priceLevel } from '../lib/utils';

const TYPE_ICONS = {
  hotel: BedDouble,
  restaurant: UtensilsCrossed,
  attraction: Landmark,
  experience: Sparkles,
};

export function PlaceCard({ place, onOpen, index = 0 }: { place: Place; onOpen: (p: Place) => void; index?: number }) {
  const meta = PLACE_TYPE_META[place.type];
  const Icon = TYPE_ICONS[place.type];
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.04, 0.3), duration: 0.3, ease: 'easeOut' }}
      onClick={() => onOpen(place)}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(place); } }}
      role="button"
      tabIndex={0}
      className="card card-hover group w-full cursor-pointer overflow-hidden text-left"
    >
      <div
        className={cn('grain relative', place.photo ? 'h-32' : 'h-24')}
        style={{ backgroundImage: `linear-gradient(120deg, ${meta.color}, ${meta.color}88)` }}
      >
        {place.photo && (
          <img
            src={place.photo}
            alt=""
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover"
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
          />
        )}
        {place.photo && <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />}
        <Icon className="absolute bottom-3 left-4 h-7 w-7 text-white/90" />
        <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ink-700 backdrop-blur dark:bg-ink-900/85 dark:text-ink-200">
          {meta.label}
        </span>
        <div className="absolute bottom-2 right-3">
          <SaveButton kind="place" id={place.id} name={place.name} className="!h-8 !w-8" />
        </div>
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h4 className="line-clamp-1 text-[15px] font-bold tracking-tight">{place.name}</h4>
          <span className="whitespace-nowrap text-sm font-bold text-ink-800 dark:text-ink-100">
            {place.type === 'hotel' ? (
              <>
                {fmtMoney(place.price)}
                <span className="text-[10px] font-medium text-ink-400">/nt</span>
              </>
            ) : (
              <span className="text-ink-500 dark:text-ink-300">{priceLevel(place.price)}</span>
            )}
          </span>
        </div>
        <p className="mt-0.5 text-xs text-ink-400">{place.area}</p>
        <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-ink-500 dark:text-ink-400">{place.desc}</p>
        <div className="mt-3 flex items-center justify-between">
          <Rating value={place.rating} reviews={place.reviews} />
          <span className="text-xs font-semibold text-brand-600 opacity-0 transition-opacity group-hover:opacity-100 dark:text-brand-400">
            View details →
          </span>
        </div>
      </div>
    </motion.div>
  );
}
