import { motion } from 'framer-motion';
import { Check, Moon, RefreshCw, SunMedium } from 'lucide-react';
import { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { ALL_INTERESTS } from '../data/destinations';
import { Avatar } from '../components/ui/Avatar';
import { Modal } from '../components/ui/Modal';
import { AVATAR_COLORS, cn, initialsOf } from '../lib/utils';
import { toast } from '../store/useToastStore';
import type { UserProfile } from '../lib/types';

const PACES: UserProfile['pace'][] = ['relaxed', 'balanced', 'packed'];
const STYLES: UserProfile['style'][] = ['budget', 'comfort', 'luxury'];

export function Settings() {
  const { user, updateUser, theme, setTheme, resetApp } = useAppStore();
  const [confirmReset, setConfirmReset] = useState(false);

  if (!user) return null;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          Settings
        </motion.h1>
        <p className="mt-1.5 text-sm text-ink-400">Your profile shapes recommendations across Atlas.</p>
      </div>

      {/* Profile */}
      <section className="card p-6">
        <h2 className="text-sm font-bold uppercase tracking-wider text-ink-400">Profile</h2>
        <div className="mt-4 flex items-center gap-4">
          <Avatar initials={initialsOf(user.name || 'A')} color={user.avatarColor} size="lg" />
          <div className="flex-1 space-y-3">
            <label className="block">
              <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-ink-400">Name</span>
              <input value={user.name} onChange={(e) => updateUser({ name: e.target.value })} className="input-base" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-ink-400">Home city</span>
              <input value={user.homeCity} onChange={(e) => updateUser({ homeCity: e.target.value })} placeholder="Where trips start from" className="input-base" />
            </label>
          </div>
        </div>
        <p className="mb-2 mt-5 text-xs font-bold uppercase tracking-wide text-ink-400">Avatar color</p>
        <div className="flex flex-wrap gap-2.5">
          {AVATAR_COLORS.map((c) => (
            <button
              key={c}
              onClick={() => updateUser({ avatarColor: c })}
              className={cn('h-8 w-8 rounded-full transition-transform', user.avatarColor === c ? 'scale-110 ring-2 ring-ink-900 ring-offset-2 dark:ring-white dark:ring-offset-ink-900' : 'hover:scale-105')}
              style={{ background: c }}
              aria-label={`Color ${c}`}
            />
          ))}
        </div>
      </section>

      {/* Preferences */}
      <section className="card p-6">
        <h2 className="text-sm font-bold uppercase tracking-wider text-ink-400">Travel preferences</h2>
        <p className="mb-2 mt-4 text-xs font-bold uppercase tracking-wide text-ink-400">Interests</p>
        <div className="flex flex-wrap gap-2">
          {ALL_INTERESTS.map((interest) => {
            const on = user.interests.includes(interest);
            return (
              <button
                key={interest}
                onClick={() =>
                  updateUser({
                    interests: on ? user.interests.filter((x) => x !== interest) : [...user.interests, interest],
                  })
                }
                className={cn('chip !px-3.5 !py-1.5', on && 'chip-active')}
              >
                {on && <Check className="h-3 w-3" strokeWidth={3} />} {interest}
              </button>
            );
          })}
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-ink-400">Pace</p>
            <div className="flex rounded-xl border border-ink-200 p-1 dark:border-ink-700">
              {PACES.map((p) => (
                <button
                  key={p}
                  onClick={() => updateUser({ pace: p })}
                  className={cn('flex-1 rounded-lg py-1.5 text-xs font-bold capitalize transition-colors', user.pace === p ? 'bg-ink-900 text-white dark:bg-brand-500 dark:text-ink-950' : 'text-ink-500')}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-ink-400">Budget style</p>
            <div className="flex rounded-xl border border-ink-200 p-1 dark:border-ink-700">
              {STYLES.map((s) => (
                <button
                  key={s}
                  onClick={() => updateUser({ style: s })}
                  className={cn('flex-1 rounded-lg py-1.5 text-xs font-bold capitalize transition-colors', user.style === s ? 'bg-ink-900 text-white dark:bg-brand-500 dark:text-ink-950' : 'text-ink-500')}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Appearance */}
      <section className="card p-6">
        <h2 className="text-sm font-bold uppercase tracking-wider text-ink-400">Appearance</h2>
        <div className="mt-4 flex gap-2">
          {([
            { id: 'light' as const, label: 'Light', icon: SunMedium },
            { id: 'dark' as const, label: 'Dark', icon: Moon },
          ]).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTheme(id)}
              className={cn(
                'flex flex-1 items-center justify-center gap-2 rounded-xl border py-3 text-sm font-bold transition-all',
                theme === id
                  ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-900/25 dark:text-brand-300'
                  : 'border-ink-200 text-ink-500 hover:border-ink-300 dark:border-ink-700',
              )}
            >
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </div>
      </section>

      {/* Danger zone */}
      <section className="card border-rose-200/70 p-6 dark:border-rose-500/20">
        <h2 className="text-sm font-bold uppercase tracking-wider text-rose-500">Reset</h2>
        <p className="mt-2 text-sm text-ink-500 dark:text-ink-400">
          Clears your profile, trips, messages, saved items and bookings, and restarts onboarding.
        </p>
        <button onClick={() => setConfirmReset(true)} className="btn-secondary mt-4 !border-rose-300 !text-rose-600 hover:!bg-rose-50 dark:!border-rose-500/40 dark:!text-rose-400 dark:hover:!bg-rose-500/10">
          <RefreshCw className="h-4 w-4" /> Reset Atlas
        </button>
      </section>

      <Modal open={confirmReset} onClose={() => setConfirmReset(false)} title="Reset everything?" subtitle="All trips, messages and bookings will be erased." size="sm">
        <div className="flex gap-2">
          <button onClick={() => setConfirmReset(false)} className="btn-secondary flex-1">Keep my data</button>
          <button
            onClick={() => { toast('Resetting…', undefined, 'info'); resetApp(); }}
            className="btn-primary flex-1 !bg-rose-600 hover:!bg-rose-500 dark:!bg-rose-600 dark:!text-white"
          >
            Reset everything
          </button>
        </div>
      </Modal>
    </div>
  );
}
