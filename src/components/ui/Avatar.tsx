import { cn } from '../../lib/utils';

interface Props {
  initials: string;
  color: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  online?: boolean;
}

const SIZES = { sm: 'h-8 w-8 text-[11px]', md: 'h-10 w-10 text-sm', lg: 'h-14 w-14 text-lg' };

export function Avatar({ initials, color, size = 'md', className, online }: Props) {
  return (
    <span className={cn('relative inline-flex shrink-0', className)}>
      <span
        className={cn('inline-flex items-center justify-center rounded-full font-semibold text-white', SIZES[size])}
        style={{ backgroundImage: `linear-gradient(135deg, ${color}, ${color}bb)` }}
      >
        {initials}
      </span>
      {online && (
        <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500 dark:border-ink-900" />
      )}
    </span>
  );
}
