import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, Compass, Gauge, Globe2, MapPin, PartyPopper, Sparkles, Wallet } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ALL_INTERESTS, DESTINATIONS } from '../data/destinations';
import { useAppStore } from '../store/useAppStore';
import { AVATAR_COLORS, cn, initialsOf } from '../lib/utils';
import type { UserProfile } from '../lib/types';

const STEPS = ['welcome', 'profile', 'interests', 'style', 'finish'] as const;

const PACES: { id: UserProfile['pace']; label: string; desc: string }[] = [
  { id: 'relaxed', label: 'Relaxed', desc: 'Slow mornings, one or two things a day' },
  { id: 'balanced', label: 'Balanced', desc: 'A rhythm of sights and downtime' },
  { id: 'packed', label: 'Packed', desc: 'See everything, sleep on the plane' },
];

const STYLES: { id: UserProfile['style']; label: string; desc: string }[] = [
  { id: 'budget', label: 'Budget', desc: 'Hostels, street food, free sights' },
  { id: 'comfort', label: 'Comfort', desc: 'Boutique stays and good tables' },
  { id: 'luxury', label: 'Luxury', desc: 'Five stars and front-row views' },
];

export function Onboarding() {
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [name, setName] = useState('');
  const [color, setColor] = useState(AVATAR_COLORS[0]!);
  const [interests, setInterests] = useState<string[]>([]);
  const [pace, setPace] = useState<UserProfile['pace']>('balanced');
  const [style, setStyle] = useState<UserProfile['style']>('comfort');
  const [homeCity, setHomeCity] = useState('');

  const go = (d: number) => {
    setDir(d);
    setStep((s) => Math.min(STEPS.length - 1, Math.max(0, s + d)));
  };

  const canNext = useMemo(() => {
    if (STEPS[step] === 'profile') return name.trim().length >= 2;
    if (STEPS[step] === 'interests') return interests.length >= 1;
    return true;
  }, [step, name, interests]);

  const matched = useMemo(() => {
    const scored = DESTINATIONS.map((d) => ({ d, s: d.tags.filter((t) => interests.includes(t)).length }))
      .sort((a, b) => b.s - a.s);
    return scored.slice(0, 3).map((x) => x.d);
  }, [interests]);

  const finish = () => {
    completeOnboarding({
      name: name.trim(),
      homeCity: homeCity.trim(),
      avatarColor: color,
      interests,
      pace,
      style,
    });
    navigate('/', { replace: true });
  };

  const variants = {
    enter: (d: number) => ({ x: d * 60, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (d: number) => ({ x: d * -60, opacity: 0 }),
  };

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-ink-950 text-white">
      {/* ambient background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-40 -top-40 h-[480px] w-[480px] rounded-full bg-brand-500/20 blur-[120px]" />
        <div className="absolute -bottom-52 -right-32 h-[520px] w-[520px] rounded-full bg-violet-500/15 blur-[130px]" />
        <div className="absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 rounded-full bg-sky-500/10 blur-[100px]" />
      </div>

      {/* progress */}
      {step > 0 && (
        <div className="relative z-10 mx-auto mt-8 flex w-full max-w-md items-center gap-2 px-6">
          <button onClick={() => go(-1)} className="mr-2 rounded-full p-2 text-ink-400 transition-colors hover:bg-white/10 hover:text-white" aria-label="Back">
            <ArrowLeft className="h-5 w-5" />
          </button>
          {STEPS.slice(1).map((s, i) => (
            <div key={s} className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
              <motion.div
                className="h-full rounded-full bg-brand-400"
                initial={false}
                animate={{ width: step > i ? '100%' : '0%' }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
              />
            </div>
          ))}
        </div>
      )}

      <div className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col px-6">
        <AnimatePresence mode="wait" custom={dir}>
          {/* ---------- Welcome ---------- */}
          {STEPS[step] === 'welcome' && (
            <motion.div
              key="welcome"
              custom={dir} variants={variants} initial="enter" animate="center" exit="exit"
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="flex flex-1 flex-col items-center justify-center text-center"
            >
              <motion.div
                initial={{ scale: 0.6, opacity: 0, rotate: -20 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                transition={{ type: 'spring', damping: 14, stiffness: 140, delay: 0.1 }}
                className="mb-8 animate-float"
              >
                <img src="/compass.svg" alt="Atlas" className="h-24 w-24 drop-shadow-[0_8px_32px_rgba(20,184,166,0.45)]" />
              </motion.div>
              <motion.h1
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
                className="font-display text-5xl font-semibold leading-[1.05] tracking-tight"
              >
                The world,
                <br />
                <span className="text-gradient">beautifully planned.</span>
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
                className="mt-5 max-w-sm text-[15px] leading-relaxed text-ink-300"
              >
                Atlas is your travel studio — discover destinations, build day-by-day itineraries,
                book stays, and plan together with friends and your personal travel agent.
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}
                className="mt-10 w-full"
              >
                <button onClick={() => go(1)} className="btn-primary w-full !bg-brand-500 !py-3.5 !text-base !text-ink-950 hover:!bg-brand-400">
                  Get started <ArrowRight className="h-5 w-5" />
                </button>
                <p className="mt-4 text-xs text-ink-500">Takes about 30 seconds · No account needed</p>
              </motion.div>
            </motion.div>
          )}

          {/* ---------- Profile ---------- */}
          {STEPS[step] === 'profile' && (
            <motion.div
              key="profile"
              custom={dir} variants={variants} initial="enter" animate="center" exit="exit"
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="flex flex-1 flex-col justify-center py-10"
            >
              <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-500/15 text-brand-400">
                <Compass className="h-6 w-6" />
              </span>
              <h2 className="font-display text-3xl font-semibold tracking-tight">First, hello. 👋</h2>
              <p className="mt-2 text-sm text-ink-400">What should we call you?</p>

              <input
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && canNext && go(1)}
                placeholder="Your name"
                className="mt-6 w-full rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-lg font-semibold text-white placeholder-ink-500 outline-none transition-all focus:border-brand-400/60 focus:ring-4 focus:ring-brand-500/20"
              />

              <p className="mb-3 mt-8 text-sm font-semibold text-ink-300">Pick your color</p>
              <div className="flex flex-wrap gap-3">
                {AVATAR_COLORS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setColor(c)}
                    className={cn(
                      'flex h-11 w-11 items-center justify-center rounded-full transition-transform',
                      color === c ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-ink-950' : 'hover:scale-105',
                    )}
                    style={{ background: c }}
                    aria-label={`Color ${c}`}
                  >
                    {color === c && name.trim() && (
                      <span className="text-xs font-bold text-white">{initialsOf(name)}</span>
                    )}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* ---------- Interests ---------- */}
          {STEPS[step] === 'interests' && (
            <motion.div
              key="interests"
              custom={dir} variants={variants} initial="enter" animate="center" exit="exit"
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="flex flex-1 flex-col justify-center py-10"
            >
              <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-500/15 text-brand-400">
                <Sparkles className="h-6 w-6" />
              </span>
              <h2 className="font-display text-3xl font-semibold tracking-tight">What moves you?</h2>
              <p className="mt-2 text-sm text-ink-400">Pick a few — we’ll personalize your recommendations.</p>

              <div className="mt-7 flex flex-wrap gap-2.5">
                {ALL_INTERESTS.map((interest, i) => {
                  const on = interests.includes(interest);
                  return (
                    <motion.button
                      key={interest}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.03 }}
                      whileTap={{ scale: 0.94 }}
                      onClick={() =>
                        setInterests((prev) => (on ? prev.filter((x) => x !== interest) : [...prev, interest]))
                      }
                      className={cn(
                        'rounded-full border px-4 py-2.5 text-sm font-semibold transition-all',
                        on
                          ? 'border-brand-400 bg-brand-500/20 text-brand-300 shadow-[var(--shadow-glow)]'
                          : 'border-white/10 bg-white/5 text-ink-300 hover:border-white/25 hover:text-white',
                      )}
                    >
                      {on && <Check className="mr-1.5 inline h-3.5 w-3.5" strokeWidth={3} />}
                      {interest}
                    </motion.button>
                  );
                })}
              </div>
              <p className="mt-5 text-xs text-ink-500">{interests.length} selected · pick at least 1</p>
            </motion.div>
          )}

          {/* ---------- Style ---------- */}
          {STEPS[step] === 'style' && (
            <motion.div
              key="style"
              custom={dir} variants={variants} initial="enter" animate="center" exit="exit"
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="flex flex-1 flex-col justify-center py-10"
            >
              <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-500/15 text-brand-400">
                <Gauge className="h-6 w-6" />
              </span>
              <h2 className="font-display text-3xl font-semibold tracking-tight">Your travel style</h2>
              <p className="mt-2 text-sm text-ink-400">So itineraries and budgets fit how you actually travel.</p>

              <p className="mb-2.5 mt-7 flex items-center gap-2 text-sm font-bold text-ink-200">
                <Gauge className="h-4 w-4 text-brand-400" /> Pace
              </p>
              <div className="grid grid-cols-3 gap-2">
                {PACES.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setPace(p.id)}
                    className={cn(
                      'rounded-2xl border p-3.5 text-left transition-all',
                      pace === p.id
                        ? 'border-brand-400 bg-brand-500/15 shadow-[var(--shadow-glow)]'
                        : 'border-white/10 bg-white/5 hover:border-white/25',
                    )}
                  >
                    <span className={cn('block text-sm font-bold', pace === p.id ? 'text-brand-300' : 'text-white')}>{p.label}</span>
                    <span className="mt-1 block text-[11px] leading-snug text-ink-400">{p.desc}</span>
                  </button>
                ))}
              </div>

              <p className="mb-2.5 mt-7 flex items-center gap-2 text-sm font-bold text-ink-200">
                <Wallet className="h-4 w-4 text-brand-400" /> Budget
              </p>
              <div className="grid grid-cols-3 gap-2">
                {STYLES.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setStyle(s.id)}
                    className={cn(
                      'rounded-2xl border p-3.5 text-left transition-all',
                      style === s.id
                        ? 'border-brand-400 bg-brand-500/15 shadow-[var(--shadow-glow)]'
                        : 'border-white/10 bg-white/5 hover:border-white/25',
                    )}
                  >
                    <span className={cn('block text-sm font-bold', style === s.id ? 'text-brand-300' : 'text-white')}>{s.label}</span>
                    <span className="mt-1 block text-[11px] leading-snug text-ink-400">{s.desc}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* ---------- Finish ---------- */}
          {STEPS[step] === 'finish' && (
            <motion.div
              key="finish"
              custom={dir} variants={variants} initial="enter" animate="center" exit="exit"
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="flex flex-1 flex-col justify-center py-10"
            >
              <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-500/15 text-brand-400">
                <Globe2 className="h-6 w-6" />
              </span>
              <h2 className="font-display text-3xl font-semibold tracking-tight">Almost there{name ? `, ${name.split(' ')[0]}` : ''}.</h2>
              <p className="mt-2 text-sm text-ink-400">Where do your trips usually start from?</p>

              <div className="relative mt-6">
                <MapPin className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-500" />
                <input
                  value={homeCity}
                  onChange={(e) => setHomeCity(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && finish()}
                  placeholder="Home city (optional)"
                  className="w-full rounded-2xl border border-white/10 bg-white/5 py-4 pl-12 pr-5 text-base font-medium text-white placeholder-ink-500 outline-none transition-all focus:border-brand-400/60 focus:ring-4 focus:ring-brand-500/20"
                />
              </div>

              {matched.length > 0 && interests.length > 0 && (
                <div className="mt-8">
                  <p className="mb-3 flex items-center gap-2 text-sm font-bold text-ink-200">
                    <PartyPopper className="h-4 w-4 text-brand-400" /> Based on your interests, you’ll love
                  </p>
                  <div className="flex gap-2.5">
                    {matched.map((d, i) => (
                      <motion.div
                        key={d.id}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 + i * 0.1 }}
                        className="grain flex-1 overflow-hidden rounded-2xl p-3.5"
                        style={{ backgroundImage: `linear-gradient(135deg, ${d.art[0]}, ${d.art[1]})` }}
                      >
                        <p className="text-sm font-extrabold drop-shadow">{d.name}</p>
                        <p className="text-[11px] font-medium text-white/80">{d.country}</p>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* footer buttons */}
        {STEPS[step] !== 'welcome' && (
          <div className="relative z-10 pb-10">
            {STEPS[step] === 'finish' ? (
              <button onClick={finish} className="btn-primary w-full !bg-brand-500 !py-3.5 !text-base !text-ink-950 hover:!bg-brand-400">
                Start exploring <Sparkles className="h-5 w-5" />
              </button>
            ) : (
              <button
                onClick={() => go(1)}
                disabled={!canNext}
                className="btn-primary w-full !bg-brand-500 !py-3.5 !text-base !text-ink-950 hover:!bg-brand-400"
              >
                Continue <ArrowRight className="h-5 w-5" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
