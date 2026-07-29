import { createClient } from '@/lib/supabase/server';
import { VideoGrid } from '@/components/video/VideoGrid';
import { Avatar } from '@/components/shared/Avatar';
import { ChannelSubscribeButton } from '@/components/video/ChannelSubscribeButton';
import { formatCount } from '@/lib/utils';
import { notFound } from 'next/navigation';
import type { Video, Profile } from '@/types/database';
import type { Metadata } from 'next';

export async function generateMetadata({ params }: { params: { handle: string } }): Promise<Metadata> {
  const supabase = createClient();
  const { data } = await supabase.from('profiles').select('display_name, bio').eq('handle', params.handle).single();
  if (!data) return { title: 'Channel not found' };
  return { title: data.display_name, description: data.bio };
}

export default async function ChannelPage({ params }: { params: { handle: string } }) {
  const supabase = createClient();

  const { data: profile } = await supabase.from('profiles').select('*').eq('handle', params.handle).single();
  if (!profile) notFound();

  const { data: videos } = await supabase
    .from('videos')
    .select('*, profiles:owner_id(*)')
    .eq('owner_id', profile.id)
    .eq('is_public', true)
    .eq('status', 'ready')
    .order('created_at', { ascending: false });

  const p = profile as Profile;

  return (
    <div>
      <div className="h-32 sm:h-48 bg-gradient-to-r from-teal/30 to-signal/20 dark:from-teal/10 dark:to-signal/10">
        {p.banner_url && <img src={p.banner_url} alt="" className="w-full h-full object-cover" />}
      </div>

      <div className="px-4 sm:px-8 -mt-10 flex flex-col sm:flex-row sm:items-end gap-4 pb-6 border-b border-border-light dark:border-border">
        <Avatar src={p.avatar_url} name={p.display_name} size={88} />
        <div className="flex-1">
          <h1 className="font-display text-xl font-semibold">{p.display_name}</h1>
          <p className="text-sm text-ink/60 dark:text-paper/60">
            @{p.handle} · {formatCount(p.subscriber_count)} subscribers
          </p>
          {p.bio && <p className="text-sm mt-1 max-w-xl">{p.bio}</p>}
        </div>
        <ChannelSubscribeButton channelId={p.id} />
      </div>

      <VideoGrid videos={(videos as unknown as Video[]) ?? []} emptyLabel="This channel hasn't posted yet" />
    </div>
  );
}
