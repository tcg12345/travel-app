import { Moon, Search, SunMedium } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { SearchPalette } from '../SearchPalette';

export function TopBar() {
  const { theme, setTheme } = useAppStore();
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-ink-200/60 bg-ink-50/85 px-4 py-3 backdrop-blur-xl dark:border-ink-800/70 dark:bg-ink-950/85 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5 lg:hidden">
          <img src="/compass.svg" alt="" className="h-8 w-8" />
          <span className="text-base font-extrabold tracking-tight">Atlas</span>
        </div>

        <button
          onClick={() => setSearchOpen(true)}
          className="ml-auto flex w-full max-w-xs items-center gap-2.5 rounded-xl border border-ink-200 bg-white px-3.5 py-2 text-sm text-ink-400 transition-colors hover:border-ink-300 dark:border-ink-700 dark:bg-ink-850 dark:hover:border-ink-600 sm:max-w-sm"
        >
          <Search className="h-4 w-4" />
          <span className="flex-1 text-left">Search destinations, hotels…</span>
          <kbd className="hidden rounded-md border border-ink-200 bg-ink-50 px-1.5 py-0.5 text-[10px] font-semibold text-ink-400 dark:border-ink-600 dark:bg-ink-800 sm:block">
            ⌘K
          </kbd>
        </button>

        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="btn-ghost !p-2.5"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <SunMedium className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>
      </header>
      <SearchPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
