import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Analytics' };

export default async function AnalyticsPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: videos } = await supabase
    .from('videos')
    .select('title, view_count, like_count, dislike_count, category, created_at')
    .eq('owner_id', user.id);

  const list = videos ?? [];
  const topByViews = [...list].sort((a, b) => b.view_count - a.view_count).slice(0, 10);

  const byCategory = list.reduce<Record<string, number>>((acc, v) => {
    acc[v.category] = (acc[v.category] ?? 0) + v.view_count;
    return acc;
  }, {});
  const maxCategoryViews = Math.max(1, ...Object.values(byCategory));

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="font-display text-xl font-semibold mb-6">Analytics</h1>

      <h2 className="font-display font-semibold mb-3">Top videos by views</h2>
      <div className="card-surface divide-y divide-border-light dark:divide-border mb-8">
        {topByViews.length === 0 && <p className="p-4 text-sm text-ink/60 dark:text-paper/60">No data yet.</p>}
        {topByViews.map((v, i) => (
          <div key={i} className="flex items-center justify-between px-4 py-2.5 text-sm">
            <span className="line-clamp-1">{v.title}</span>
            <span className="chip-mono text-ink/60 dark:text-paper/60 shrink-0 ml-4">
              {v.view_count} views · {v.like_count}👍 · {v.dislike_count}👎
            </span>
          </div>
        ))}
      </div>

      <h2 className="font-display font-semibold mb-3">Views by category</h2>
      <div className="space-y-2">
        {Object.entries(byCategory).length === 0 && <p className="text-sm text-ink/60 dark:text-paper/60">No data yet.</p>}
        {Object.entries(byCategory).map(([category, views]) => (
          <div key={category} className="flex items-center gap-3">
            <span className="w-24 text-xs capitalize shrink-0">{category}</span>
            <div className="flex-1 h-2 bg-black/5 dark:bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-teal" style={{ width: `${(views / maxCategoryViews) * 100}%` }} />
            </div>
            <span className="chip-mono text-xs w-12 text-right">{views}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
