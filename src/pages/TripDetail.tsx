import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft, BedDouble, CalendarDays, Check, ChevronDown, ChevronUp, Clock, Landmark, ListChecks,
  Map as MapIcon, MapPin, NotebookPen, Plus, Send, Sparkles, StickyNote, Trash2, Users, UtensilsCrossed, Wallet, X,
} from 'lucide-react';
import { useTripStore } from '../store/useTripStore';
import { destById } from '../data/destinations';
import { placeById, placesFor, PLACE_TYPE_META } from '../data/places';
import type { ItineraryDay, ItineraryStop, Place, Trip } from '../lib/types';
import { DestinationArt } from '../components/ui/DestinationArt';
import { MapView, type MapMarker } from '../components/map/MapView';
import { Modal } from '../components/ui/Modal';
import { ShareModal } from '../components/ShareModal';
import { PlaceDrawer } from '../components/PlaceDrawer';
import { Rating } from '../components/ui/Rating';
import { cn, daysUntil, fmtDate, fmtDateRange, fmtMoney, tripLengthDays } from '../lib/utils';
import { toast } from '../store/useToastStore';

const STOP_ICONS = {
  hotel: BedDouble,
  restaurant: UtensilsCrossed,
  attraction: Landmark,
  experience: Sparkles,
  note: StickyNote,
  transit: MapPin,
};

type TabId = 'itinerary' | 'map' | 'budget' | 'checklist';

/* ---------- Add stop modal (from catalog or custom) ---------- */
function AddStopModal({
  trip, dayId, open, onClose,
}: { trip: Trip; dayId: string | null; open: boolean; onClose: () => void }) {
  const addStop = useTripStore((s) => s.addStop);
  const [q, setQ] = useState('');
  const [customMode, setCustomMode] = useState(false);
  const [customName, setCustomName] = useState('');
  const [time, setTime] = useState('');

  const catalog = useMemo(() => {
    const list = placesFor(trip.destId);
    const needle = q.trim().toLowerCase();
    if (!needle) return list;
    return list.filter((p) => p.name.toLowerCase().includes(needle) || p.tags.some((t) => t.toLowerCase().includes(needle)));
  }, [trip.destId, q]);

  const submit = (placeId?: string) => {
    if (!dayId) return;
    if (placeId) {
      addStop(trip.id, dayId, { placeId, time: time || undefined });
      toast('Stop added', placeById(placeId)?.name);
    } else if (customName.trim()) {
      addStop(trip.id, dayId, { customName: customName.trim(), customType: 'note', time: time || undefined });
      toast('Stop added', customName.trim());
    } else {
      return;
    }
    setQ(''); setCustomName(''); setTime('');
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Add a stop" subtitle={customMode ? 'Add anything — a train, a note, a secret spot' : `From our ${destById(trip.destId)?.name} guide`} size="md">
      <div className="mb-4 flex gap-2">
        <button onClick={() => setCustomMode(false)} className={cn('chip !px-4 !py-2', !customMode && 'chip-active')}>From guide</button>
        <button onClick={() => setCustomMode(true)} className={cn('chip !px-4 !py-2', customMode && 'chip-active')}>Custom</button>
        <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="input-base ml-auto !w-32 !rounded-lg !py-1.5 !text-xs" aria-label="Time (optional)" />
      </div>

      {customMode ? (
        <div className="space-y-3">
          <input
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
            placeholder="e.g. Train to the coast · Sunset picnic · Meet Ana for coffee"
            className="input-base"
            autoFocus
          />
          <button onClick={() => submit()} disabled={!customName.trim()} className="btn-primary w-full">
            <Plus className="h-4 w-4" /> Add custom stop
          </button>
        </div>
      ) : (
        <>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search the guide…" className="input-base mb-3" />
          <div className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
            {catalog.map((p) => {
              const Icon = STOP_ICONS[p.type];
              return (
                <button
                  key={p.id}
                  onClick={() => submit(p.id)}
                  className="flex w-full items-center gap-3 rounded-xl border border-transparent p-2.5 text-left transition-colors hover:border-ink-200 hover:bg-ink-50 dark:hover:border-ink-700 dark:hover:bg-ink-850"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white" style={{ background: PLACE_TYPE_META[p.type].color }}>
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{p.name}</span>
                    <span className="block truncate text-xs text-ink-400">{PLACE_TYPE_META[p.type].label} · {p.area}</span>
                  </span>
                  <Rating value={p.rating} />
                </button>
              );
            })}
          </div>
        </>
      )}
    </Modal>
  );
}

/* ---------- Single stop row ---------- */
function StopRow({
  trip, day, stop, index, count, onOpenPlace,
}: { trip: Trip; day: ItineraryDay; stop: ItineraryStop; index: number; count: number; onOpenPlace: (p: Place) => void }) {
  const { removeStop, moveStop, updateStop } = useTripStore();
  const place = stop.placeId ? placeById(stop.placeId) : null;
  const type = place?.type ?? stop.customType ?? 'note';
  const Icon = STOP_ICONS[type as keyof typeof STOP_ICONS] ?? StickyNote;
  const color = place ? PLACE_TYPE_META[place.type].color : '#64748b';
  const [editingNote, setEditingNote] = useState(false);
  const [note, setNote] = useState(stop.notes ?? '');

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="group relative flex gap-3"
    >
      {/* timeline */}
      <div className="flex flex-col items-center">
        <span className="z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white shadow-sm" style={{ background: color }}>
          <Icon className="h-4 w-4" />
        </span>
        {index < count - 1 && <span className="w-px flex-1 bg-ink-200 dark:bg-ink-700" />}
      </div>

      <div className="card mb-3 flex-1 !rounded-xl p-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            {stop.time && (
              <p className="mb-0.5 flex items-center gap-1 text-[11px] font-bold text-brand-600 dark:text-brand-400">
                <Clock className="h-3 w-3" /> {stop.time}
              </p>
            )}
            {place ? (
              <button onClick={() => onOpenPlace(place)} className="text-left text-sm font-bold hover:text-brand-600 dark:hover:text-brand-400">
                {place.name}
              </button>
            ) : (
              <p className="text-sm font-bold">{stop.customName}</p>
            )}
            <p className="text-xs text-ink-400">
              {place ? `${PLACE_TYPE_META[place.type].label} · ${place.area}` : 'Custom stop'}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
            <button onClick={() => moveStop(trip.id, day.id, stop.id, -1)} disabled={index === 0} className="btn-ghost !p-1.5 disabled:opacity-20" aria-label="Move up">
              <ChevronUp className="h-4 w-4" />
            </button>
            <button onClick={() => moveStop(trip.id, day.id, stop.id, 1)} disabled={index === count - 1} className="btn-ghost !p-1.5 disabled:opacity-20" aria-label="Move down">
              <ChevronDown className="h-4 w-4" />
            </button>
            <button onClick={() => setEditingNote((v) => !v)} className="btn-ghost !p-1.5" aria-label="Note">
              <NotebookPen className="h-4 w-4" />
            </button>
            <button onClick={() => removeStop(trip.id, day.id, stop.id)} className="btn-ghost !p-1.5 hover:!text-rose-500" aria-label="Remove">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
        {(editingNote || stop.notes) && (
          <div className="mt-2">
            {editingNote ? (
              <div className="flex gap-2">
                <input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      updateStop(trip.id, day.id, stop.id, { notes: note.trim() || undefined });
                      setEditingNote(false);
                    }
                  }}
                  placeholder="Add a note…"
                  className="input-base !rounded-lg !py-1.5 !text-xs"
                  autoFocus
                />
                <button
                  onClick={() => { updateStop(trip.id, day.id, stop.id, { notes: note.trim() || undefined }); setEditingNote(false); }}
                  className="btn-primary !rounded-lg !px-3 !py-1.5 !text-xs"
                >
                  <Check className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <p className="rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
                {stop.notes}
              </p>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}

/* ---------- Page ---------- */
export function TripDetail() {
  const { tripId } = useParams();
  const navigate = useNavigate();
  const { trips, deleteTrip, toggleChecklist, addChecklistItem, removeChecklistItem, updateTrip } = useTripStore();
  const trip = trips.find((t) => t.id === tripId);
  const dest = trip ? destById(trip.destId) : null;

  const [tab, setTab] = useState<TabId>('itinerary');
  const [addStopDay, setAddStopDay] = useState<string | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [openPlace, setOpenPlace] = useState<Place | null>(null);
  const [newItem, setNewItem] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [mapDay, setMapDay] = useState<string | 'all'>('all');

  const stopsWithPlaces = useMemo(() => {
    if (!trip) return [];
    return trip.days.flatMap((day, di) =>
      day.stops
        .map((s, si) => ({ day, dayIndex: di, stopIndex: si, stop: s, place: s.placeId ? placeById(s.placeId) : null }))
        .filter((x) => x.place),
    );
  }, [trip]);

  const budget = useMemo(() => {
    if (!trip) return { hotels: 0, food: 0, activities: 0, total: 0 };
    const nights = tripLengthDays(trip.startDate, trip.endDate) - 1;
    let hotels = 0, food = 0, activities = 0;
    const seenHotels = new Set<string>();
    for (const { place } of stopsWithPlaces) {
      if (!place) continue;
      if (place.type === 'hotel' && !seenHotels.has(place.id)) {
        seenHotels.add(place.id);
        hotels += place.price * Math.max(1, nights);
      } else if (place.type === 'restaurant') {
        food += place.price * 30 * trip.travelers;
      } else if (place.type !== 'hotel') {
        activities += place.price * 40 * trip.travelers;
      }
    }
    return { hotels, food, activities, total: hotels + food + activities };
  }, [trip, stopsWithPlaces]);

  if (!trip || !dest) {
    return (
      <div className="py-20 text-center">
        <p className="text-lg font-bold">Trip not found</p>
        <Link to="/trips" className="btn-primary mt-4 inline-flex">Back to Trips</Link>
      </div>
    );
  }

  const totalStops = trip.days.reduce((n, d) => n + d.stops.length, 0);
  const doneCount = trip.checklist.filter((c) => c.done).length;
  const until = daysUntil(trip.startDate);

  const mapMarkers: MapMarker[] = (() => {
    const days = mapDay === 'all' ? trip.days : trip.days.filter((d) => d.id === mapDay);
    let n = 0;
    const markers: MapMarker[] = [];
    days.forEach((day) => {
      day.stops.forEach((stop) => {
        const p = stop.placeId ? placeById(stop.placeId) : null;
        if (p) {
          n += 1;
          markers.push({
            id: stop.id, lat: p.lat, lng: p.lng, label: p.name, sublabel: stop.time ?? p.area,
            type: p.type, number: mapDay === 'all' ? undefined : n,
            onClick: () => setOpenPlace(p),
          });
        }
      });
    });
    if (markers.length === 0) markers.push({ id: dest.id, lat: dest.lat, lng: dest.lng, label: dest.name, color: dest.art[0] });
    return markers;
  })();

  const TAB_DEFS: { id: TabId; label: string; icon: React.ElementType }[] = [
    { id: 'itinerary', label: 'Itinerary', icon: CalendarDays },
    { id: 'map', label: 'Map', icon: MapIcon },
    { id: 'budget', label: 'Budget', icon: Wallet },
    { id: 'checklist', label: 'Checklist', icon: ListChecks },
  ];

  return (
    <div className="space-y-6">
      <Link to="/trips" className="btn-ghost -ml-2 inline-flex text-sm">
        <ArrowLeft className="h-4 w-4" /> Trips
      </Link>

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
        <DestinationArt art={dest.art} icon={dest.icon} className="rounded-3xl">
          <div className="relative z-10 flex min-h-52 flex-col justify-end bg-gradient-to-t from-black/60 via-black/15 to-transparent p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              {until >= 0 && (
                <span className="rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-ink-800">
                  {until === 0 ? 'Departing today ✈️' : `${until} days to go`}
                </span>
              )}
              <span className="rounded-full bg-black/30 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur">
                {fmtDateRange(trip.startDate, trip.endDate)}
              </span>
              <span className="rounded-full bg-black/30 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur">
                <Users className="mr-1 inline h-3 w-3" />
                {trip.travelers}
              </span>
            </div>
            <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">{trip.name}</h1>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-white/85">
              <MapPin className="h-4 w-4" /> {dest.name}, {dest.country} · {totalStops} stops planned
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button onClick={() => setShareOpen(true)} className="btn-primary !bg-white !text-ink-900 hover:!bg-ink-100">
                <Send className="h-4 w-4" /> Share trip
              </button>
              <button onClick={() => setConfirmDelete(true)} className="btn-secondary !border-white/25 !bg-white/10 !text-white backdrop-blur hover:!bg-rose-500/30">
                <Trash2 className="h-4 w-4" /> Delete
              </button>
            </div>
          </div>
        </DestinationArt>
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-ink-200 dark:border-ink-800">
        {TAB_DEFS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={cn(
              'relative flex items-center gap-2 px-3.5 py-3 text-sm font-semibold transition-colors',
              tab === id ? 'text-ink-900 dark:text-white' : 'text-ink-400 hover:text-ink-600 dark:hover:text-ink-200',
            )}
          >
            <Icon className="h-4 w-4" /> {label}
            {id === 'checklist' && (
              <span className="rounded-full bg-ink-100 px-1.5 text-[10px] font-bold text-ink-500 dark:bg-ink-800 dark:text-ink-400">
                {doneCount}/{trip.checklist.length}
              </span>
            )}
            {tab === id && (
              <motion.span layoutId="trip-tab" className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-ink-900 dark:bg-brand-400" />
            )}
          </button>
        ))}
      </div>

      {/* ---------------- Itinerary ---------------- */}
      {tab === 'itinerary' && (
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="space-y-6 lg:col-span-3">
            {trip.days.map((day, di) => (
              <motion.section
                key={day.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(di * 0.05, 0.3) }}
              >
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-baseline gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink-900 text-xs font-extrabold text-white dark:bg-brand-500 dark:text-ink-950">
                      {di + 1}
                    </span>
                    <div>
                      <h3 className="text-sm font-extrabold">{fmtDate(day.date, 'EEEE')}</h3>
                      <p className="text-[11px] text-ink-400">{fmtDate(day.date, 'MMMM d, yyyy')}</p>
                    </div>
                  </div>
                  <button onClick={() => setAddStopDay(day.id)} className="btn-secondary !rounded-lg !px-3 !py-1.5 !text-xs">
                    <Plus className="h-3.5 w-3.5" /> Add stop
                  </button>
                </div>

                {day.stops.length === 0 ? (
                  <button
                    onClick={() => setAddStopDay(day.id)}
                    className="w-full rounded-xl border border-dashed border-ink-300 py-6 text-center text-sm text-ink-400 transition-colors hover:border-brand-400 hover:text-brand-600 dark:border-ink-700 dark:hover:text-brand-400"
                  >
                    Free day — tap to plan something
                  </button>
                ) : (
                  <AnimatePresence initial={false}>
                    {day.stops.map((stop, si) => (
                      <StopRow
                        key={stop.id}
                        trip={trip} day={day} stop={stop} index={si} count={day.stops.length}
                        onOpenPlace={setOpenPlace}
                      />
                    ))}
                  </AnimatePresence>
                )}
              </motion.section>
            ))}
          </div>

          <div className="hidden lg:col-span-2 lg:block">
            <div className="card sticky top-20 h-[540px] overflow-hidden !rounded-3xl">
              <MapView markers={mapMarkers} className="h-full" route={mapDay !== 'all'} />
            </div>
          </div>
        </div>
      )}

      {/* ---------------- Map ---------------- */}
      {tab === 'map' && (
        <div className="space-y-4">
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            <button onClick={() => setMapDay('all')} className={cn('chip shrink-0 !px-4 !py-2', mapDay === 'all' && 'chip-active')}>
              All days
            </button>
            {trip.days.map((d, i) => (
              <button key={d.id} onClick={() => setMapDay(d.id)} className={cn('chip shrink-0 !px-4 !py-2', mapDay === d.id && 'chip-active')}>
                Day {i + 1} <span className="opacity-60">{d.stops.length}</span>
              </button>
            ))}
          </div>
          <div className="card h-[62vh] min-h-[440px] overflow-hidden !rounded-3xl">
            <MapView markers={mapMarkers} className="h-full" route={mapDay !== 'all'} />
          </div>
          {mapDay !== 'all' && (
            <p className="text-center text-xs text-ink-400">Numbered pins follow your day’s order — the dashed line sketches the route.</p>
          )}
        </div>
      )}

      {/* ---------------- Budget ---------------- */}
      {tab === 'budget' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card p-6">
            <h3 className="text-lg font-extrabold tracking-tight">Estimated cost</h3>
            <p className="mt-1 text-sm text-ink-400">Based on the stops in your itinerary · {trip.travelers} travelers</p>
            <div className="mt-6 space-y-4">
              {[
                { label: 'Stays', value: budget.hotels, color: '#0ea5e9' },
                { label: 'Food & drink', value: budget.food, color: '#f97316' },
                { label: 'Activities', value: budget.activities, color: '#8b5cf6' },
              ].map((row) => (
                <div key={row.label}>
                  <div className="mb-1.5 flex justify-between text-sm">
                    <span className="font-semibold">{row.label}</span>
                    <span className="font-bold">{fmtMoney(row.value)}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-ink-100 dark:bg-ink-800">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: row.color }}
                      initial={{ width: 0 }}
                      animate={{ width: `${budget.total ? (row.value / budget.total) * 100 : 0}%` }}
                      transition={{ duration: 0.6, ease: 'easeOut' }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 flex items-baseline justify-between border-t border-ink-100 pt-4 dark:border-ink-800">
              <span className="text-sm font-bold uppercase tracking-wide text-ink-400">Estimated total</span>
              <span className="text-2xl font-extrabold">{fmtMoney(budget.total)}</span>
            </div>
          </div>

          <div className="space-y-4">
            <div className="card p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-extrabold tracking-tight">Trip budget</h3>
                <span className={cn('rounded-full px-2.5 py-1 text-[11px] font-bold', budget.total > trip.budget ? 'bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400')}>
                  {budget.total > trip.budget ? 'Over budget' : 'On track'}
                </span>
              </div>
              <div className="mt-4 flex items-end gap-2">
                <input
                  type="number"
                  value={trip.budget}
                  onChange={(e) => updateTrip(trip.id, { budget: Math.max(0, Number(e.target.value) || 0) })}
                  className="input-base !w-40 !text-lg !font-bold"
                />
                <span className="pb-2.5 text-sm text-ink-400">target</span>
              </div>
              <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-ink-100 dark:bg-ink-800">
                <motion.div
                  className={cn('h-full rounded-full', budget.total > trip.budget ? 'bg-rose-500' : 'bg-emerald-500')}
                  initial={{ width: 0 }}
                  animate={{ width: `${trip.budget ? Math.min(100, (budget.total / trip.budget) * 100) : 0}%` }}
                  transition={{ duration: 0.6 }}
                />
              </div>
              <p className="mt-2 text-xs text-ink-400">
                {fmtMoney(budget.total)} planned of {fmtMoney(trip.budget)} ({trip.budget ? Math.round((budget.total / trip.budget) * 100) : 0}%)
              </p>
            </div>
            <div className="card p-6">
              <h3 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide text-ink-400">
                <NotebookPen className="h-4 w-4" /> Trip notes
              </h3>
              <textarea
                value={trip.notes}
                onChange={(e) => updateTrip(trip.id, { notes: e.target.value })}
                placeholder="Visa reminders, flight numbers, gift ideas…"
                rows={5}
                className="input-base mt-3 resize-none"
              />
            </div>
          </div>
        </div>
      )}

      {/* ---------------- Checklist ---------------- */}
      {tab === 'checklist' && (
        <div className="mx-auto max-w-xl space-y-4">
          <div className="card p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-extrabold tracking-tight">Before you go</h3>
              <span className="text-sm font-bold text-brand-600 dark:text-brand-400">{doneCount}/{trip.checklist.length}</span>
            </div>
            <div className="mb-5 h-2 overflow-hidden rounded-full bg-ink-100 dark:bg-ink-800">
              <motion.div
                className="h-full rounded-full bg-brand-500"
                initial={false}
                animate={{ width: `${trip.checklist.length ? (doneCount / trip.checklist.length) * 100 : 0}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>
            <AnimatePresence initial={false}>
              {trip.checklist.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  className="group flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-ink-50 dark:hover:bg-ink-850"
                >
                  <button
                    onClick={() => toggleChecklist(trip.id, item.id)}
                    className={cn(
                      'flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-md border-2 transition-all',
                      item.done ? 'border-brand-500 bg-brand-500 text-white' : 'border-ink-300 dark:border-ink-600',
                    )}
                    aria-label={item.done ? 'Mark incomplete' : 'Mark complete'}
                  >
                    {item.done && <Check className="h-3.5 w-3.5" strokeWidth={3.5} />}
                  </button>
                  <span className={cn('flex-1 text-sm', item.done && 'text-ink-400 line-through')}>{item.text}</span>
                  <button
                    onClick={() => removeChecklistItem(trip.id, item.id)}
                    className="opacity-0 transition-opacity group-hover:opacity-100"
                    aria-label="Remove item"
                  >
                    <X className="h-4 w-4 text-ink-300 hover:text-rose-500" />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
            <div className="mt-3 flex gap-2">
              <input
                value={newItem}
                onChange={(e) => setNewItem(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newItem.trim()) {
                    addChecklistItem(trip.id, newItem.trim());
                    setNewItem('');
                  }
                }}
                placeholder="Add an item…"
                className="input-base"
              />
              <button
                onClick={() => { if (newItem.trim()) { addChecklistItem(trip.id, newItem.trim()); setNewItem(''); } }}
                className="btn-primary !px-3.5"
                aria-label="Add"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <AddStopModal trip={trip} dayId={addStopDay} open={addStopDay !== null} onClose={() => setAddStopDay(null)} />
      <ShareModal open={shareOpen} onClose={() => setShareOpen(false)} share={{ tripId: trip.id }} label={trip.name} />
      <PlaceDrawer place={openPlace} onClose={() => setOpenPlace(null)} />
      <Modal open={confirmDelete} onClose={() => setConfirmDelete(false)} title="Delete this trip?" subtitle="This can’t be undone." size="sm">
        <div className="flex gap-2">
          <button onClick={() => setConfirmDelete(false)} className="btn-secondary flex-1">Keep trip</button>
          <button
            onClick={() => { deleteTrip(trip.id); toast('Trip deleted', trip.name, 'info'); navigate('/trips'); }}
            className="btn-primary flex-1 !bg-rose-600 hover:!bg-rose-500 dark:!bg-rose-600 dark:!text-white"
          >
            Delete
          </button>
        </div>
      </Modal>
    </div>
  );
}
