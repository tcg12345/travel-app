import { Star } from 'lucide-react';
import { cn } from '../../lib/utils';

export function Rating({ value, reviews, className }: { value: number; reviews?: number; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1 text-xs font-medium', className)}>
      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
      <span className="text-ink-800 dark:text-ink-100">{value.toFixed(1)}</span>
      {reviews !== undefined && (
        <span className="text-ink-400 dark:text-ink-500">({reviews >= 1000 ? `${(reviews / 1000).toFixed(reviews >= 10000 ? 0 : 1)}k` : reviews})</span>
      )}
    </span>
  );
}
