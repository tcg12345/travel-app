import { cn } from '../../lib/utils';
import { ArtIcon } from './Icon';

interface Props {
  art: [string, string];
  icon: string;
  className?: string;
  iconClassName?: string;
  children?: React.ReactNode;
}

/**
 * Generated cover art: layered gradients + grain + contour lines.
 * Keeps the app fully self-contained (no external image dependencies).
 */
export function DestinationArt({ art, icon, className, iconClassName, children }: Props) {
  const [from, to] = art;
  return (
    <div
      className={cn('grain relative overflow-hidden', className)}
      style={{
        backgroundImage: `radial-gradient(120% 120% at 85% 10%, ${to}cc 0%, transparent 55%), radial-gradient(140% 140% at 10% 90%, ${from} 0%, ${to} 100%)`,
      }}
    >
      {/* contour lines */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.14]"
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden
      >
        {[0, 1, 2, 3, 4].map((i) => (
          <path
            key={i}
            d={`M -50 ${240 - i * 42} C 80 ${190 - i * 40}, 180 ${290 - i * 44}, 460 ${200 - i * 40}`}
            fill="none"
            stroke="#fff"
            strokeWidth="1.5"
          />
        ))}
        <circle cx="330" cy="70" r="34" fill="none" stroke="#fff" strokeWidth="1.5" />
        <circle cx="330" cy="70" r="52" fill="none" stroke="#fff" strokeWidth="1" opacity="0.6" />
      </svg>
      <ArtIcon
        name={icon}
        className={cn('absolute right-4 top-4 h-7 w-7 text-white/85 drop-shadow', iconClassName)}
      />
      {children}
    </div>
  );
}
