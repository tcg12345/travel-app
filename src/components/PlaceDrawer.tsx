import { AnimatePresence, motion } from 'framer-motion';
import { CalendarPlus, Heart, MapPin, Send, Ticket, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Place } from '../lib/types';
import { PLACE_TYPE_META } from '../data/places';
import { destById } from '../data/destinations';
import { MapView } from './map/MapView';
import { Rating } from './ui/Rating';
import { fmtMoney, priceLevel, cn } from '../lib/utils';
import { useSavedStore } from '../store/useSavedStore';
import { toast } from '../store/useToastStore';
import { AddToTripModal } from './AddToTripModal';
import { BookingModal } from './BookingModal';
import { ShareModal } from './ShareModal';

interface Props {
  place: Place | null;
  onClose: () => void;
}

export function PlaceDrawer({ place, onClose }: Props) {
  const [addOpen, setAddOpen] = useState(false);
  const [bookOpen, setBookOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const { placeIds, togglePlace } = useSavedStore();

  // Escape closes the drawer (unless a nested modal is open — it handles its own).
  useEffect(() => {
    if (!place) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !addOpen && !bookOpen && !shareOpen) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [place, addOpen, bookOpen, shareOpen, onClose]);

  const meta = place ? PLACE_TYPE_META[place.type] : null;
  const dest = place ? destById(place.destId) : null;
  const saved = place ? placeIds.includes(place.id) : false;
  const bookable = place?.type === 'hotel' || place?.type === 'experience';

  return (
    <>
      {createPortal(
        <AnimatePresence>
          {place && meta && (
            <motion.div
              className="fixed inset-0 z-50 flex justify-end bg-ink-950/40 backdrop-blur-[2px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onMouseDown={(e) => e.target === e.currentTarget && onClose()}
            >
              <motion.aside
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                className="flex h-full w-full max-w-md flex-col overflow-hidden bg-white shadow-2xl dark:bg-ink-900"
              >
                <div className={cn('grain relative shrink-0', place.photo ? 'h-52' : 'h-40')} style={{ backgroundImage: `linear-gradient(120deg, ${meta.color}, ${meta.color}88)` }}>
                  {place.photo && (
                    <img
                      src={place.photo}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                    />
                  )}
                  {place.photo && <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />}
                  <button
                    onClick={onClose}
                    className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-ink-700 shadow backdrop-blur dark:bg-ink-900/85 dark:text-ink-200"
                    aria-label="Close"
                  >
                    <X className="h-5 w-5" />
                  </button>
                  <div className="absolute bottom-4 left-5">
                    <span className="rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-ink-700 backdrop-blur dark:bg-ink-900/85 dark:text-ink-200">
                      {meta.label}
                    </span>
                    <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-white drop-shadow">{place.name}</h2>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-5">
                  <div className="flex items-center justify-between">
                    <p className="flex items-center gap-1.5 text-sm text-ink-500 dark:text-ink-400">
                      <MapPin className="h-4 w-4" /> {place.area} · {dest?.name}
                    </p>
                    <Rating value={place.rating} reviews={place.reviews} />
                  </div>

                  <div className="mt-4 flex items-baseline gap-1">
                    {place.type === 'hotel' ? (
                      <>
                        <span className="text-2xl font-extrabold">{fmtMoney(place.price)}</span>
                        <span className="text-sm text-ink-400">/ night</span>
                      </>
                    ) : (
                      <span className="text-xl font-extrabold text-ink-700 dark:text-ink-200">{priceLevel(place.price)}</span>
                    )}
                  </div>

                  <p className="mt-4 text-[15px] leading-relaxed text-ink-600 dark:text-ink-300">{place.desc}</p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {place.tags.map((t) => (
                      <span key={t} className="chip !py-1 !text-[11px]">{t}</span>
                    ))}
                  </div>

                  <div className="card mt-5 h-52 overflow-hidden !rounded-2xl">
                    <MapView
                      markers={[{ id: place.id, lat: place.lat, lng: place.lng, label: place.name, sublabel: place.area, type: place.type }]}
                      center={[place.lat, place.lng]}
                      zoom={14}
                      className="h-full"
                    />
                  </div>
                </div>

                <div className="shrink-0 border-t border-ink-100 p-4 dark:border-ink-800">
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        togglePlace(place.id);
                        if (!saved) toast('Saved to wishlist', place.name);
                      }}
                      className={cn('btn-secondary !px-3.5', saved && '!border-coral-400/40 !text-coral-500')}
                      aria-label="Save"
                    >
                      <Heart className={cn('h-4.5 w-4.5', saved && 'fill-coral-500')} />
                    </button>
                    <button onClick={() => setShareOpen(true)} className="btn-secondary !px-3.5" aria-label="Share">
                      <Send className="h-4.5 w-4.5" />
                    </button>
                    <button onClick={() => setAddOpen(true)} className="btn-secondary flex-1">
                      <CalendarPlus className="h-4.5 w-4.5" /> Add to trip
                    </button>
                    {bookable && (
                      <button onClick={() => setBookOpen(true)} className="btn-primary flex-1">
                        <Ticket className="h-4.5 w-4.5" /> Book
                      </button>
                    )}
                  </div>
                </div>
              </motion.aside>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}

      {place && (
        <>
          <AddToTripModal open={addOpen} onClose={() => setAddOpen(false)} place={place} />
          <BookingModal open={bookOpen} onClose={() => setBookOpen(false)} place={place} />
          <ShareModal open={shareOpen} onClose={() => setShareOpen(false)} share={{ placeId: place.id }} label={place.name} />
        </>
      )}
    </>
  );
}
