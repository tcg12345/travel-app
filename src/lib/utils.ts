import { clsx, type ClassValue } from 'clsx';
import { addDays, differenceInCalendarDays, format, parseISO } from 'date-fns';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

let counter = 0;
export function uid(prefix = 'id') {
  counter += 1;
  return `${prefix}_${Date.now().toString(36)}_${counter.toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export function fmtDate(iso: string, pattern = 'MMM d') {
  try {
    return format(parseISO(iso), pattern);
  } catch {
    return iso;
  }
}

export function fmtDateRange(start: string, end: string) {
  const s = parseISO(start);
  const e = parseISO(end);
  const sameMonth = format(s, 'MMM yyyy') === format(e, 'MMM yyyy');
  if (sameMonth) return `${format(s, 'MMM d')}–${format(e, 'd, yyyy')}`;
  return `${format(s, 'MMM d')} – ${format(e, 'MMM d, yyyy')}`;
}

export function tripLengthDays(start: string, end: string) {
  return Math.max(1, differenceInCalendarDays(parseISO(end), parseISO(start)) + 1);
}

export function datesBetween(start: string, end: string): string[] {
  const n = tripLengthDays(start, end);
  const s = parseISO(start);
  return Array.from({ length: n }, (_, i) => format(addDays(s, i), 'yyyy-MM-dd'));
}

export function daysUntil(iso: string) {
  return differenceInCalendarDays(parseISO(iso), new Date());
}

export function fmtMoney(n: number) {
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
}

export function priceLevel(n: number) {
  return '$'.repeat(Math.min(4, Math.max(1, Math.round(n))));
}

export function fmtTimeAgo(ts: number) {
  const diff = Date.now() - ts;
  const min = Math.floor(diff / 60000);
  if (min < 1) return 'now';
  if (min < 60) return `${min}m`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h`;
  const d = Math.floor(hr / 24);
  if (d < 7) return `${d}d`;
  return format(ts, 'MMM d');
}

export function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('');
}

export const AVATAR_COLORS = [
  '#14b8a6', '#0ea5e9', '#8b5cf6', '#f43f5e', '#f97316', '#eab308', '#22c55e', '#ec4899',
];

export function todayISO() {
  return format(new Date(), 'yyyy-MM-dd');
}

export function plusDaysISO(days: number, from?: string) {
  const base = from ? parseISO(from) : new Date();
  return format(addDays(base, days), 'yyyy-MM-dd');
}
