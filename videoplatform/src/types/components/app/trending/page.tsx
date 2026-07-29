import { createClient } from '@/lib/supabase/server';
import { VideoGrid } from '@/components/video/VideoGrid';
import type { Video } from '@/types/database';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Trending' };
export const revalidate = 60;

export default async function TrendingPage() {
  const supabase = createClient();
  // Trending = most viewed in the last 7 days, so it isn't just an
  // all-time leaderboard that never changes.
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

  const { data } = await supabase
    .from('videos')
    .select('*, profiles:owner_id(*)')
    .eq('is_public', true)
    .eq('status', 'ready')
    .gte('created_at', sevenDaysAgo)
    .order('view_count', { ascending: false })
    .limit(48);

  return (
    <div>
      <h1 className="font-display text-xl font-semibold px-4 pt-4">Trending now</h1>
      <VideoGrid videos={(data as unknown as Video[]) ?? []} emptyLabel="Nothing trending yet" />
    </div>
  );
}
