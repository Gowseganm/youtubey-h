import { createClient } from '@/lib/supabase/server';
import { VideoGrid } from '@/components/video/VideoGrid';
import type { Video } from '@/types/database';

export const revalidate = 30;

export default async function HomePage() {
  const supabase = createClient();
  const { data } = await supabase
    .from('videos')
    .select('*, profiles:owner_id(*)')
    .eq('is_public', true)
    .eq('is_short', false)
    .eq('status', 'ready')
    .order('created_at', { ascending: false })
    .limit(48);

  return <VideoGrid videos={(data as unknown as Video[]) ?? []} emptyLabel="No videos yet — be the first to upload" />;
}
