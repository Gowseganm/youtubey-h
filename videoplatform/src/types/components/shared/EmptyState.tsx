import type { LucideIcon } from 'lucide-react';

export function EmptyState({ icon: Icon, title, description }: { icon: LucideIcon; title: string; description: string }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-24 px-4">
      <Icon size={40} className="text-ink/30 dark:text-paper/30 mb-4" />
      <h2 className="font-display text-lg font-medium mb-1">{title}</h2>
      <p className="text-sm text-ink/60 dark:text-paper/60 max-w-sm">{description}</p>
    </div>
  );
}
