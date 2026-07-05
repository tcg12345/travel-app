import type { LucideIcon } from 'lucide-react';

interface Props {
  icon: LucideIcon;
  title: string;
  detail: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon: Icon, title, detail, action }: Props) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-ink-300 px-6 py-16 text-center dark:border-ink-700">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-ink-100 text-ink-500 dark:bg-ink-800 dark:text-ink-400">
        <Icon className="h-7 w-7" />
      </div>
      <h3 className="text-base font-bold">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-ink-500 dark:text-ink-400">{detail}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
