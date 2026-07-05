import { NavLink } from 'react-router-dom';
import { Compass, Headset, Home, Luggage, MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';
import { useMessageStore } from '../../store/useMessageStore';

const TABS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/trips', label: 'Trips', icon: Luggage },
  { to: '/messages', label: 'Chats', icon: MessageCircle },
  { to: '/agent', label: 'Agent', icon: Headset },
];

export function TabBar() {
  const unread = useMessageStore((s) => s.conversations.reduce((n, c) => n + c.unread, 0));
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-ink-200/70 bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl dark:border-ink-800 dark:bg-ink-925/90 lg:hidden">
      <div className="mx-auto flex max-w-md items-stretch justify-around">
        {TABS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                'relative flex flex-1 flex-col items-center gap-1 py-2.5 text-[10px] font-semibold transition-colors',
                isActive ? 'text-ink-900 dark:text-brand-400' : 'text-ink-400 dark:text-ink-500',
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="tab-pill"
                    className="absolute -top-px h-0.5 w-10 rounded-full bg-ink-900 dark:bg-brand-400"
                  />
                )}
                <span className="relative">
                  <Icon className="h-5 w-5" />
                  {label === 'Chats' && unread > 0 && (
                    <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-coral-500 px-1 text-[9px] font-bold text-white">
                      {unread}
                    </span>
                  )}
                </span>
                {label}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
