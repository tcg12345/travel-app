import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useToastStore } from '../../store/useToastStore';

const ICONS = {
  success: <CheckCircle2 className="h-5 w-5 text-emerald-500" />,
  info: <Info className="h-5 w-5 text-sky-500" />,
  error: <AlertCircle className="h-5 w-5 text-rose-500" />,
};

export function Toasts() {
  const { toasts, dismiss } = useToastStore();
  return (
    <div className="pointer-events-none fixed bottom-20 left-1/2 z-[80] flex w-full max-w-sm -translate-x-1/2 flex-col items-center gap-2 px-4 sm:bottom-6 sm:left-auto sm:right-6 sm:translate-x-0 sm:items-end">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            className="pointer-events-auto flex w-full items-start gap-3 rounded-2xl border border-ink-200/70 bg-white/95 p-3.5 shadow-[var(--shadow-lift)] backdrop-blur dark:border-ink-700 dark:bg-ink-850/95"
          >
            {ICONS[t.kind]}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold leading-tight">{t.title}</p>
              {t.detail && <p className="mt-0.5 text-xs text-ink-500 dark:text-ink-400">{t.detail}</p>}
            </div>
            <button onClick={() => dismiss(t.id)} className="text-ink-400 hover:text-ink-600 dark:hover:text-ink-200">
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
