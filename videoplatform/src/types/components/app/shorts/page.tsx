import { createClient } from '@/lib/supabase/server';
import { ShortsFeed } from '@/components/video/ShortsFeed';
import type { Video } from '@/types/database';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Shorts' };
export const revalidate = 30;

export default async function ShortsPage() {
  const supabase = createClient();
  const { data } = await supabase
    .from('videos')
    .select('*, profiles:owner_id(*)')
    .eq('is_public', true)
    .eq('is_short', true)
    .eq('status', 'ready')
    .order('created_at', { ascending: false })
    .limit(30);

  return <ShortsFeed videos={(data as unknown as Video[]) ?? []} />;
}
