import { createClient } from '@/lib/supabase/server';
import { VideoGrid } from '@/components/video/VideoGrid';
import type { Video } from '@/types/database';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Subscriptions' };

export default async function SubscriptionsPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return <p className="p-6 text-sm text-ink/60 dark:text-paper/60">Sign in to see videos from channels you follow.</p>;
  }

  const { data: subs } = await supabase.from('subscriptions').select('channel_id').eq('subscriber_id', user.id);
  const channelIds = (subs ?? []).map((s) => s.channel_id);

  if (channelIds.length === 0) {
    return <p className="p-6 text-sm text-ink/60 dark:text-paper/60">You haven't subscribed to any channels yet.</p>;
  }

  const { data: videos } = await supabase
    .from('videos')
    .select('*, profiles:owner_id(*)')
    .in('owner_id', channelIds)
    .eq('is_public', true)
    .eq('status', 'ready')
    .order('created_at', { ascending: false })
    .limit(48);

  return (
    <div>
      <h1 className="font-display text-xl font-semibold px-4 pt-4">Latest from your subscriptions</h1>
      <VideoGrid videos={(videos as unknown as Video[]) ?? []} />
    </div>
  );
}
