import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';
import { Modal } from './ui/Modal';
import { DESTINATIONS } from '../data/destinations';
import { useTripStore } from '../store/useTripStore';
import { useAppStore } from '../store/useAppStore';
import { cn, fmtMoney, plusDaysISO, todayISO, tripLengthDays } from '../lib/utils';
import { toast } from '../store/useToastStore';

interface Props {
  open: boolean;
  onClose: () => void;
  presetDestId?: string;
}

export function NewTripModal({ open, onClose, presetDestId }: Props) {
  const createTrip = useTripStore((s) => s.createTrip);
  const user = useAppStore((s) => s.user);
  const navigate = useNavigate();

  const [destId, setDestId] = useState(presetDestId ?? '');
  const [name, setName] = useState('');
  const [startDate, setStartDate] = useState(plusDaysISO(30));
  const [endDate, setEndDate] = useState(plusDaysISO(35));
  const [travelers, setTravelers] = useState(2);
  const [q, setQ] = useState('');

  const dest = DESTINATIONS.find((d) => d.id === destId);
  const days = useMemo(() => {
    try { return tripLengthDays(startDate, endDate); } catch { return 0; }
  }, [startDate, endDate]);
  const suggestedBudget = dest ? dest.avgDaily * days * travelers : 0;
  const filtered = DESTINATIONS.filter(
    (d) => !q || d.name.toLowerCase().includes(q.toLowerCase()) || d.country.toLowerCase().includes(q.toLowerCase()),
  );

  const valid = destId && startDate && endDate && endDate >= startDate;

  const submit = () => {
    if (!valid || !dest) return;
    const trip = createTrip({
      name: name.trim() || `${dest.name} ${user?.pace === 'packed' ? 'Adventure' : 'Getaway'}`,
      destId,
      startDate,
      endDate,
      travelers,
      budget: suggestedBudget,
    });
    toast('Trip created', `${trip.name} · ${days} days`);
    onClose();
    navigate(`/trips/${trip.id}`);
  };

  return (
    <Modal open={open} onClose={onClose} title="Plan a new trip" subtitle="Pick a destination and dates — you can refine everything later." size="lg">
      <div className="space-y-5">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wide text-ink-400">Destination</span>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Filter…"
              className="input-base !w-36 !rounded-lg !px-2.5 !py-1 !text-xs"
            />
          </div>
          <div className="grid max-h-56 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
            {filtered.map((d) => (
              <button
                key={d.id}
                onClick={() => setDestId(d.id)}
                className={cn(
                  'grain relative overflow-hidden rounded-xl p-3 text-left text-white transition-all',
                  destId === d.id ? 'ring-2 ring-brand-500 ring-offset-2 dark:ring-offset-ink-900' : 'opacity-90 hover:opacity-100',
                )}
                style={{ backgroundImage: `linear-gradient(135deg, ${d.art[0]}, ${d.art[1]})` }}
              >
                <span className="block text-sm font-extrabold drop-shadow">{d.name}</span>
                <span className="block text-[11px] font-medium text-white/85">{d.country}</span>
                {destId === d.id && (
                  <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-white text-brand-600">
                    <Check className="h-3.5 w-3.5" strokeWidth={3} />
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        <label className="block">
          <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-ink-400">Trip name</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={dest ? `e.g. ${dest.name} Getaway` : 'e.g. Spring escape'}
            className="input-base"
          />
        </label>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-ink-400">Start</span>
            <input type="date" min={todayISO()} value={startDate} onChange={(e) => { setStartDate(e.target.value); if (endDate < e.target.value) setEndDate(e.target.value); }} className="input-base" />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-ink-400">End</span>
            <input type="date" min={startDate} value={endDate} onChange={(e) => setEndDate(e.target.value)} className="input-base" />
          </label>
          <label className="col-span-2 block sm:col-span-1">
            <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-ink-400">Travelers</span>
            <input type="number" min={1} max={12} value={travelers} onChange={(e) => setTravelers(Math.max(1, Number(e.target.value) || 1))} className="input-base" />
          </label>
        </div>

        {dest && days > 0 && (
          <div className="flex items-center justify-between rounded-xl bg-brand-50 px-4 py-3 text-sm dark:bg-brand-900/20">
            <span className="font-semibold text-brand-800 dark:text-brand-300">
              {days} {days === 1 ? 'day' : 'days'} in {dest.name}
            </span>
            <span className="text-brand-700 dark:text-brand-400">
              Suggested budget ≈ <b>{fmtMoney(suggestedBudget)}</b>
            </span>
          </div>
        )}

        <button disabled={!valid} onClick={submit} className="btn-primary w-full !py-3">
          Create trip
        </button>
      </div>
    </Modal>
  );
}
