import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CalendarDays, MapPin, Send } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type { ChatMessage, Contact } from '../../lib/types';
import { useTripStore } from '../../store/useTripStore';
import { destById } from '../../data/destinations';
import { placeById, PLACE_TYPE_META } from '../../data/places';
import { cn, fmtDateRange } from '../../lib/utils';
import { format } from 'date-fns';

/** Renders simple **bold** markup from agent replies. */
function RichText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith('**') && p.endsWith('**') ? <strong key={i}>{p.slice(2, -2)}</strong> : <span key={i}>{p}</span>,
      )}
    </>
  );
}

function ShareCard({ msg, mine }: { msg: ChatMessage; mine: boolean }) {
  const trips = useTripStore((s) => s.trips);

  if (msg.tripId) {
    const trip = trips.find((t) => t.id === msg.tripId);
    const dest = trip ? destById(trip.destId) : null;
    if (!trip || !dest) {
      return <p className="text-xs italic opacity-70">Shared a trip (no longer available)</p>;
    }
    const stops = trip.days.reduce((n, d) => n + d.stops.length, 0);
    return (
      <Link to={`/trips/${trip.id}`} className="block w-60 overflow-hidden rounded-xl bg-white text-ink-900 shadow dark:bg-ink-900 dark:text-ink-100">
        <div className="grain relative h-20" style={{ backgroundImage: `linear-gradient(135deg, ${dest.art[0]}, ${dest.art[1]})` }}>
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-ink-700">
            Trip itinerary
          </span>
        </div>
        <div className="p-3">
          <p className="text-sm font-extrabold leading-tight">{trip.name}</p>
          <p className="mt-1 flex items-center gap-1 text-[11px] text-ink-500 dark:text-ink-400">
            <MapPin className="h-3 w-3" /> {dest.name} ·{' '}
            <CalendarDays className="h-3 w-3" /> {fmtDateRange(trip.startDate, trip.endDate)}
          </p>
          <p className={cn('mt-2 flex items-center gap-1 text-[11px] font-bold', mine ? 'text-brand-600 dark:text-brand-400' : 'text-brand-600 dark:text-brand-400')}>
            {stops} stops planned · Open trip <ArrowRight className="h-3 w-3" />
          </p>
        </div>
      </Link>
    );
  }

  if (msg.placeId) {
    const place = placeById(msg.placeId);
    if (!place) return null;
    const meta = PLACE_TYPE_META[place.type];
    const dest = destById(place.destId);
    return (
      <Link to={`/explore/${place.destId}?place=${place.id}`} className="block w-60 overflow-hidden rounded-xl bg-white text-ink-900 shadow dark:bg-ink-900 dark:text-ink-100">
        <div className="grain relative h-14" style={{ backgroundImage: `linear-gradient(120deg, ${meta.color}, ${meta.color}88)` }}>
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-ink-700">
            {meta.label}
          </span>
        </div>
        <div className="p-3">
          <p className="text-sm font-extrabold leading-tight">{place.name}</p>
          <p className="mt-0.5 text-[11px] text-ink-500 dark:text-ink-400">{place.area} · {dest?.name}</p>
          <p className="mt-1.5 flex items-center gap-1 text-[11px] font-bold text-brand-600 dark:text-brand-400">
            View place <ArrowRight className="h-3 w-3" />
          </p>
        </div>
      </Link>
    );
  }

  if (msg.destId) {
    const dest = destById(msg.destId);
    if (!dest) return null;
    return (
      <Link to={`/explore/${dest.id}`} className="block w-60 overflow-hidden rounded-xl bg-white text-ink-900 shadow dark:bg-ink-900 dark:text-ink-100">
        <div className="grain relative h-20" style={{ backgroundImage: `linear-gradient(135deg, ${dest.art[0]}, ${dest.art[1]})` }}>
          <span className="absolute bottom-2 left-3 text-base font-extrabold text-white drop-shadow">{dest.name}</span>
        </div>
        <div className="p-3">
          <p className="text-[11px] text-ink-500 dark:text-ink-400">{dest.tagline}</p>
          <p className="mt-1.5 flex items-center gap-1 text-[11px] font-bold text-brand-600 dark:text-brand-400">
            Explore destination <ArrowRight className="h-3 w-3" />
          </p>
        </div>
      </Link>
    );
  }

  return null;
}

interface ThreadProps {
  messages: ChatMessage[];
  contact: Contact;
  onSend: (text: string) => void;
  typing?: boolean;
  quickPrompts?: string[];
  placeholder?: string;
}

export function ChatThread({ messages, contact, onSend, quickPrompts, placeholder }: ThreadProps) {
  const [draft, setDraft] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const [showTyping, setShowTyping] = useState(false);
  const lastCount = useRef(messages.length);

  // Show a typing indicator briefly after we send something (simulated presence).
  useEffect(() => {
    if (messages.length > lastCount.current) {
      const last = messages[messages.length - 1];
      if (last?.sender === 'me') {
        setShowTyping(true);
      } else {
        setShowTyping(false);
      }
    }
    lastCount.current = messages.length;
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  useEffect(() => {
    if (!showTyping) return;
    const t = setTimeout(() => setShowTyping(false), 6000);
    return () => clearTimeout(t);
  }, [showTyping]);

  const submit = () => {
    const text = draft.trim();
    if (!text) return;
    onSend(text);
    setDraft('');
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-5">
        <AnimatePresence initial={false}>
          {messages.map((m, i) => {
            const mine = m.sender === 'me';
            const prev = messages[i - 1];
            const gap = !prev || prev.sender !== m.sender;
            return (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className={cn('flex', mine ? 'justify-end' : 'justify-start', gap && 'mt-4')}
              >
                <div className={cn('max-w-[78%]')}>
                  <div
                    className={cn(
                      'rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed',
                      m.tripId || m.placeId || m.destId
                        ? 'bg-transparent !p-0'
                        : mine
                          ? 'rounded-br-md bg-ink-900 text-white dark:bg-brand-500 dark:text-ink-950'
                          : 'rounded-bl-md bg-white text-ink-800 shadow-sm dark:bg-ink-850 dark:text-ink-100',
                    )}
                  >
                    {m.text && <RichText text={m.text} />}
                    {(m.tripId || m.placeId || m.destId) && <ShareCard msg={m} mine={mine} />}
                  </div>
                  <p className={cn('mt-1 text-[10px] text-ink-400', mine ? 'text-right' : 'text-left')}>
                    {format(m.ts, 'h:mm a')}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {showTyping && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-2">
            <div className="rounded-2xl rounded-bl-md bg-white px-4 py-3 shadow-sm dark:bg-ink-850">
              <span className="typing-dot" /> <span className="typing-dot" /> <span className="typing-dot" />
            </div>
            <span className="text-[10px] text-ink-400">{contact.name.split(' ')[0]} is typing…</span>
          </motion.div>
        )}
        <div ref={bottomRef} />
      </div>

      {quickPrompts && messages.filter((m) => m.sender === 'me').length === 0 && (
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 pb-3">
          {quickPrompts.map((p) => (
            <button
              key={p}
              onClick={() => onSend(p)}
              className="chip shrink-0 whitespace-nowrap hover:border-brand-400 hover:text-brand-600 dark:hover:text-brand-400"
            >
              {p}
            </button>
          ))}
        </div>
      )}

      <div className="border-t border-ink-200/70 bg-white/60 p-3 backdrop-blur dark:border-ink-800 dark:bg-ink-925/60">
        <div className="flex items-end gap-2">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
            rows={1}
            placeholder={placeholder ?? `Message ${contact.name.split(' ')[0]}…`}
            className="input-base max-h-32 min-h-[44px] flex-1 resize-none !rounded-2xl"
          />
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={submit}
            disabled={!draft.trim()}
            className="btn-primary !rounded-2xl !p-3"
            aria-label="Send"
          >
            <Send className="h-5 w-5" />
          </motion.button>
        </div>
      </div>
    </div>
  );
}
