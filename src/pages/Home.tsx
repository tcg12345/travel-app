import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight, CalendarDays, Compass, Headset, ListChecks, Luggage, MapPin, MessageCircle, Plus, Sparkles,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { useTripStore } from '../store/useTripStore';
import { useMessageStore } from '../store/useMessageStore';
import { DESTINATIONS, destById } from '../data/destinations';
import { COLLECTIONS } from '../data/collections';
import { placeById } from '../data/places';
import { DestinationCard } from '../components/DestinationCard';
import { NewTripModal } from '../components/NewTripModal';
import { MapView, type MapMarker } from '../components/map/MapView';
import { DestinationArt } from '../components/ui/DestinationArt';
import { ArtIcon } from '../components/ui/Icon';
import { Avatar } from '../components/ui/Avatar';
import { contactById } from '../data/contacts';
import { daysUntil, fmtDateRange, fmtTimeAgo, initialsOf, todayISO } from '../lib/utils';

export function Home() {
  const user = useAppStore((s) => s.user);
  const trips = useTripStore((s) => s.trips);
  const conversations = useMessageStore((s) => s.conversations);
  const [newTripOpen, setNewTripOpen] = useState(false);
  const navigate = useNavigate();

  const hour = new Date().getHours();
  const greeting = hour < 5 ? 'Up late' : hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  const nextTrip = useMemo(
    () =>
      [...trips]
        .filter((t) => t.endDate >= todayISO())
        .sort((a, b) => a.startDate.localeCompare(b.startDate))[0],
    [trips],
  );
  const nextDest = nextTrip ? destById(nextTrip.destId) : null;

  const recommended = useMemo(() => {
    const interests = user?.interests ?? [];
    return [...DESTINATIONS]
      .map((d) => ({ d, s: d.tags.filter((t) => interests.includes(t)).length + (d.popular ? 0.5 : 0) }))
      .sort((a, b) => b.s - a.s)
      .slice(0, 4)
      .map((x) => x.d);
  }, [user]);

  const tripMarkers: MapMarker[] = useMemo(() => {
    if (!nextTrip) return [];
    const markers: MapMarker[] = [];
    nextTrip.days.forEach((day) => {
      day.stops.forEach((stop) => {
        const p = stop.placeId ? placeById(stop.placeId) : null;
        if (p) markers.push({ id: stop.id, lat: p.lat, lng: p.lng, label: p.name, sublabel: p.area, type: p.type });
      });
    });
    if (markers.length === 0 && nextDest) {
      markers.push({ id: nextDest.id, lat: nextDest.lat, lng: nextDest.lng, label: nextDest.name, color: nextDest.art[0] });
    }
    return markers;
  }, [nextTrip, nextDest]);

  const recentConvs = useMemo(
    () =>
      [...conversations]
        .filter((c) => c.messages.length > 0)
        .sort((a, b) => (b.messages.at(-1)?.ts ?? 0) - (a.messages.at(-1)?.ts ?? 0))
        .slice(0, 3),
    [conversations],
  );

  const checklist = nextTrip ? nextTrip.checklist.filter((c) => !c.done).slice(0, 3) : [];

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="text-sm font-semibold text-brand-600 dark:text-brand-400">
            {greeting}{user ? `, ${user.name.split(' ')[0]}` : ''} ✦
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
            className="mt-1 font-display text-3xl font-semibold tracking-tight sm:text-4xl"
          >
            {nextTrip ? 'Your next adventure awaits.' : 'Where to next?'}
          </motion.h1>
        </div>
        <button onClick={() => setNewTripOpen(true)} className="btn-primary">
          <Plus className="h-4 w-4" /> Plan a trip
        </button>
      </div>

      {/* Next trip hero */}
      {nextTrip && nextDest ? (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div className="card overflow-hidden">
            <div className="grid lg:grid-cols-5">
              <Link to={`/trips/${nextTrip.id}`} className="group relative lg:col-span-3">
                <DestinationArt art={nextDest.art} icon={nextDest.icon} className="h-56 lg:h-72">
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent p-6 pt-16">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-ink-800">
                        {daysUntil(nextTrip.startDate) <= 0 ? 'Happening now ✈️' : `${daysUntil(nextTrip.startDate)} days to go`}
                      </span>
                      <span className="rounded-full bg-black/30 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur">
                        {fmtDateRange(nextTrip.startDate, nextTrip.endDate)}
                      </span>
                    </div>
                    <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{nextTrip.name}</h2>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-white/85">
                      <MapPin className="h-4 w-4" /> {nextDest.name}, {nextDest.country}
                      <span className="ml-2 hidden items-center gap-1 font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100 sm:inline-flex">
                        Open itinerary <ArrowRight className="h-4 w-4" />
                      </span>
                    </p>
                  </div>
                </DestinationArt>
              </Link>
              <div className="grid grid-cols-1 gap-px bg-ink-100 dark:bg-ink-800 lg:col-span-2 lg:grid-cols-1">
                <div className="bg-white p-5 dark:bg-ink-900">
                  <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-ink-400">
                    <MapPin className="h-3.5 w-3.5" /> Trip map
                  </p>
                  <div className="mt-3 h-32 overflow-hidden rounded-xl lg:h-36">
                    <MapView markers={tripMarkers} className="h-full" interactive={false} fitPadding={30} />
                  </div>
                </div>
                <div className="bg-white p-5 dark:bg-ink-900">
                  <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-ink-400">
                    <ListChecks className="h-3.5 w-3.5" /> Still to do
                  </p>
                  {checklist.length > 0 ? (
                    <ul className="mt-3 space-y-2">
                      {checklist.map((c) => (
                        <li key={c.id} className="flex items-center gap-2.5 text-sm text-ink-600 dark:text-ink-300">
                          <span className="h-1.5 w-1.5 rounded-full bg-sunset-500" /> {c.text}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 text-sm text-ink-400">All prepped — enjoy! 🎉</p>
                  )}
                  <Link to={`/trips/${nextTrip.id}`} className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-brand-600 hover:underline dark:text-brand-400">
                    Open trip <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="grain relative overflow-hidden rounded-3xl bg-ink-925 p-8 text-white sm:p-10"
          style={{ backgroundImage: 'radial-gradient(110% 130% at 90% 0%, rgba(20,184,166,0.35) 0%, transparent 50%), radial-gradient(100% 120% at 0% 100%, rgba(139,92,246,0.3) 0%, transparent 55%), linear-gradient(135deg, #0c1322, #0f172a)' }}
        >
          <div className="max-w-lg">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-400">No trips yet</p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight">
              Every great trip starts with a single pin. 📍
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-300">
              Pick a destination, set your dates, and Atlas will scaffold a day-by-day itinerary you can fill with
              hotels, restaurants and experiences — then share it with friends.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button onClick={() => setNewTripOpen(true)} className="btn-primary !bg-brand-500 !text-ink-950 hover:!bg-brand-400">
                <Plus className="h-4 w-4" /> Create your first trip
              </button>
              <Link to="/explore" className="btn-secondary !border-white/15 !bg-white/5 !text-white hover:!bg-white/10">
                <Compass className="h-4 w-4" /> Browse destinations
              </Link>
            </div>
          </div>
        </motion.div>
      )}

      {/* Quick actions */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { icon: Compass, label: 'Explore', desc: 'Find places to go', to: '/explore', color: '#14b8a6' },
          { icon: Luggage, label: 'My Trips', desc: `${trips.length} planned`, to: '/trips', color: '#0ea5e9' },
          { icon: Headset, label: 'Travel Agent', desc: 'Ask Mara anything', to: '/agent', color: '#8b5cf6' },
          { icon: MessageCircle, label: 'Messages', desc: 'Plan together', to: '/messages', color: '#f43f5e' },
        ].map(({ icon: Icon, label, desc, to, color }, i) => (
          <motion.div key={to} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.05 }}>
            <Link to={to} className="card card-hover flex items-center gap-3.5 p-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white" style={{ backgroundImage: `linear-gradient(135deg, ${color}, ${color}99)` }}>
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-bold">{label}</span>
                <span className="block truncate text-xs text-ink-400">{desc}</span>
              </span>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Recommended */}
      <section>
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
              <Sparkles className="h-5 w-5 text-brand-500" /> Picked for you
            </h2>
            <p className="mt-1 text-sm text-ink-400">
              {user?.interests?.length ? `Because you love ${user.interests.slice(0, 2).join(' & ').toLowerCase()}` : 'Trending with Atlas travelers'}
            </p>
          </div>
          <Link to="/explore" className="btn-ghost text-sm">
            See all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {recommended.map((d, i) => (
            <DestinationCard key={d.id} dest={d} index={i} />
          ))}
        </div>
      </section>

      {/* Collections */}
      <section>
        <h2 className="mb-4 text-xl font-extrabold tracking-tight">Trip ideas</h2>
        <div className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6">
          {COLLECTIONS.map((c, i) => (
            <motion.button
              key={c.id}
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.06 }}
              onClick={() => navigate(`/explore?collection=${c.id}`)}
              className="grain group relative h-40 w-64 shrink-0 overflow-hidden rounded-2xl text-left transition-transform hover:scale-[1.02]"
              style={{ backgroundImage: `linear-gradient(135deg, ${c.art[0]}, ${c.art[1]})` }}
            >
              <ArtIcon name={c.icon} className="absolute right-4 top-4 h-6 w-6 text-white/80" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 to-transparent p-4 pt-8">
                <p className="text-base font-extrabold text-white">{c.title}</p>
                <p className="text-[11px] font-medium text-white/80">{c.subtitle}</p>
                <p className="mt-1.5 text-[11px] font-bold text-white/90 opacity-0 transition-opacity group-hover:opacity-100">
                  {c.destIds.length} destinations →
                </p>
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      {/* Recent messages */}
      {recentConvs.length > 0 && (
        <section>
          <div className="mb-4 flex items-end justify-between">
            <h2 className="text-xl font-extrabold tracking-tight">Keep planning together</h2>
            <Link to="/messages" className="btn-ghost text-sm">
              All messages <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {recentConvs.map((conv) => {
              const contact = contactById(conv.contactId);
              const last = conv.messages.at(-1);
              if (!contact || !last) return null;
              return (
                <Link key={conv.id} to={contact.isAgent ? '/agent' : `/messages/${conv.id}`} className="card card-hover flex items-center gap-3 p-4">
                  <Avatar initials={contact.initials} color={contact.color} online={contact.isAgent} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-bold">{contact.name}</span>
                      <span className="shrink-0 text-[10px] text-ink-400">{fmtTimeAgo(last.ts)}</span>
                    </span>
                    <span className="block truncate text-xs text-ink-400">
                      {last.text ?? (last.tripId ? '📍 Shared a trip' : '📌 Shared a place')}
                    </span>
                  </span>
                  {conv.unread > 0 && (
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-coral-500 text-[10px] font-bold text-white">
                      {conv.unread}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {user && (
        <p className="pb-4 text-center text-xs text-ink-300 dark:text-ink-600">
          <CalendarDays className="mr-1 inline h-3.5 w-3.5" />
          {trips.length} {trips.length === 1 ? 'trip' : 'trips'} planned · Traveling {user.pace}, {user.style}-style
          {user.homeCity ? ` · from ${user.homeCity}` : ''} · {initialsOf(user.name)}
        </p>
      )}

      <NewTripModal open={newTripOpen} onClose={() => setNewTripOpen(false)} />
    </div>
  );
}
