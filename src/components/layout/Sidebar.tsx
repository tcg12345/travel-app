import { NavLink } from 'react-router-dom';
import {
  Bookmark, Briefcase, Compass, Headset, Home, Luggage, MessageCircle, Settings,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useMessageStore } from '../../store/useMessageStore';
import { useAppStore } from '../../store/useAppStore';
import { Avatar } from '../ui/Avatar';
import { initialsOf } from '../../lib/utils';

export const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/trips', label: 'Trips', icon: Luggage },
  { to: '/messages', label: 'Messages', icon: MessageCircle },
  { to: '/agent', label: 'Travel Agent', icon: Headset },
  { to: '/saved', label: 'Saved', icon: Bookmark },
  { to: '/bookings', label: 'Bookings', icon: Briefcase },
];

export function Sidebar() {
  const unread = useMessageStore((s) => s.conversations.reduce((n, c) => n + c.unread, 0));
  const user = useAppStore((s) => s.user);

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-ink-200/70 bg-white/80 backdrop-blur-xl dark:border-ink-800 dark:bg-ink-925/80 lg:flex">
      <div className="flex items-center gap-2.5 px-5 pb-6 pt-6">
        <img src="/compass.svg" alt="" className="h-9 w-9" />
        <div>
          <p className="text-[17px] font-extrabold leading-none tracking-tight">Atlas</p>
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-400">Travel Studio</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors',
                isActive
                  ? 'bg-ink-900 text-white dark:bg-brand-500/15 dark:text-brand-300'
                  : 'text-ink-500 hover:bg-ink-100 hover:text-ink-900 dark:text-ink-400 dark:hover:bg-ink-850 dark:hover:text-ink-100',
              )
            }
          >
            <Icon className="h-[18px] w-[18px]" />
            {label}
            {label === 'Messages' && unread > 0 && (
              <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-coral-500 px-1.5 text-[10px] font-bold text-white">
                {unread}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="space-y-1 px-3 pb-4">
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors',
              isActive
                ? 'bg-ink-900 text-white dark:bg-brand-500/15 dark:text-brand-300'
                : 'text-ink-500 hover:bg-ink-100 hover:text-ink-900 dark:text-ink-400 dark:hover:bg-ink-850 dark:hover:text-ink-100',
            )
          }
        >
          <Settings className="h-[18px] w-[18px]" />
          Settings
        </NavLink>
        {user && (
          <div className="flex items-center gap-3 rounded-xl px-3 py-3">
            <Avatar initials={initialsOf(user.name)} color={user.avatarColor} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold leading-tight">{user.name}</p>
              <p className="truncate text-xs text-ink-400">{user.homeCity || 'Traveler'}</p>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
