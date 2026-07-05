import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useSavedStore } from '../../store/useSavedStore';
import { toast } from '../../store/useToastStore';

interface Props {
  kind: 'place' | 'dest';
  id: string;
  name: string;
  className?: string;
}

export function SaveButton({ kind, id, name, className }: Props) {
  const store = useSavedStore();
  const saved = kind === 'place' ? store.placeIds.includes(id) : store.destIds.includes(id);
  return (
    <motion.button
      whileTap={{ scale: 0.82 }}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (kind === 'place') store.togglePlace(id);
        else store.toggleDest(id);
        if (!saved) toast('Saved to wishlist', name);
      }}
      className={cn(
        'flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur transition-colors dark:bg-ink-900/80',
        className,
      )}
      aria-label={saved ? 'Remove from saved' : 'Save'}
    >
      <Heart
        className={cn(
          'h-[18px] w-[18px] transition-colors',
          saved ? 'fill-coral-500 text-coral-500' : 'text-ink-500 dark:text-ink-300',
        )}
      />
    </motion.button>
  );
}
