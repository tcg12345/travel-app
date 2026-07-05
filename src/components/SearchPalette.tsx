import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Compass, MapPin, Search } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { DESTINATIONS } from '../data/destinations';
import { PLACES, PLACE_TYPE_META } from '../data/places';
import { destById } from '../data/destinations';
import { cn } from '../lib/utils';

interface Props {
  open: boolean;
  onClose: () => void;
}

interface Result {
  id: string;
  kind: 'destination' | 'place';
  title: string;
  subtitle: string;
  color: string;
  to: string;
}

export function SearchPalette({ open, onClose }: Props) {
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (open) {
      setQ('');
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  const results = useMemo<Result[]>(() => {
    const needle = q.trim().toLowerCase();
    const dests: Result[] = DESTINATIONS.filter(
      (d) => !needle || d.name.toLowerCase().includes(needle) || d.country.toLowerCase().includes(needle) || d.tags.some((t) => t.toLowerCase().includes(needle)),
    ).map((d) => ({
      id: d.id, kind: 'destination', title: d.name, subtitle: d.country, color: d.art[0], to: `/explore/${d.id}`,
    }));
    const places: Result[] = needle
      ? PLACES.filter(
          (p) => p.name.toLowerCase().includes(needle) || p.tags.some((t) => t.toLowerCase().includes(needle)),
        ).map((p) => ({
          id: p.id,
          kind: 'place',
          title: p.name,
          subtitle: `${PLACE_TYPE_META[p.type].label} · ${destById(p.destId)?.name ?? ''}`,
          color: PLACE_TYPE_META[p.type].color,
          to: `/explore/${p.destId}?place=${p.id}`,
        }))
      : [];
    return [...dests.slice(0, 5), ...places.slice(0, 6)];
  }, [q]);

  const go = (r: Result) => {
    onClose();
    navigate(r.to);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
      if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
      if (e.key === 'Enter' && results[active]) go(results[active]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, results, active]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-start justify-center bg-ink-950/50 px-4 pt-[12vh] backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-ink-200/60 bg-white shadow-2xl dark:border-ink-700 dark:bg-ink-900"
            initial={{ y: -16, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -12, opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', damping: 30, stiffness: 400 }}
          >
            <div className="flex items-center gap-3 border-b border-ink-100 px-4 py-3.5 dark:border-ink-800">
              <Search className="h-5 w-5 text-ink-400" />
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => { setQ(e.target.value); setActive(0); }}
                placeholder="Search cities, hotels, restaurants, attractions…"
                className="flex-1 bg-transparent text-[15px] outline-none placeholder:text-ink-400"
              />
              <kbd className="rounded-md border border-ink-200 px-1.5 py-0.5 text-[10px] font-semibold text-ink-400 dark:border-ink-600">esc</kbd>
            </div>
            <div className="max-h-[50vh] overflow-y-auto p-2">
              {results.length === 0 && (
                <p className="px-4 py-8 text-center text-sm text-ink-400">No matches — try “Tokyo”, “sushi”, “beach”…</p>
              )}
              {results.map((r, i) => (
                <button
                  key={`${r.kind}-${r.id}`}
                  onClick={() => go(r)}
                  onMouseEnter={() => setActive(i)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors',
                    i === active ? 'bg-ink-100 dark:bg-ink-800' : '',
                  )}
                >
                  <span
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-white"
                    style={{ background: r.color }}
                  >
                    {r.kind === 'destination' ? <Compass className="h-4.5 w-4.5" /> : <MapPin className="h-4 w-4" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{r.title}</span>
                    <span className="block truncate text-xs text-ink-400">{r.subtitle}</span>
                  </span>
                  <ArrowRight className="h-4 w-4 text-ink-300" />
                </button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
