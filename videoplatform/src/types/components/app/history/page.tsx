import { createClient } from '@/lib/supabase/server';
import { VideoGrid } from '@/components/video/VideoGrid';
import type { Video } from '@/types/database';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Watch history' };

export default async function HistoryPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from('watch_history')
    .select('watched_at, videos(*, profiles:owner_id(*))')
    .eq('user_id', user.id)
    .order('watched_at', { ascending: false })
    .limit(60);

  const videos = (data ?? []).map((row: any) => row.videos).filter(Boolean) as Video[];

  return (
    <div>
      <h1 className="font-display text-xl font-semibold px-4 pt-4">Watch history</h1>
      <VideoGrid videos={videos} emptyLabel="You haven't watched anything yet" />
    </div>
  );
}
