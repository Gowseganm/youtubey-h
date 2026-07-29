import { createClient } from '@/lib/supabase/server';
import { VideoPlayer } from '@/components/video/VideoPlayer';
import { VideoActions } from '@/components/video/VideoActions';
import { CommentSection } from '@/components/comments/CommentSection';
import { VideoCard } from '@/components/video/VideoCard';
import { Avatar } from '@/components/shared/Avatar';
import { formatCount, timeAgo } from '@/lib/utils';
import { notFound } from 'next/navigation';
import type { Video } from '@/types/database';
import type { Metadata } from 'next';

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const supabase = createClient();
  const { data } = await supabase.from('videos').select('title, description, thumbnail_url').eq('id', params.id).single();
  if (!data) return { title: 'Video not found' };
  return {
    title: data.title,
    description: data.description?.slice(0, 160),
    openGraph: { images: data.thumbnail_url ? [data.thumbnail_url] : [] },
  };
}

export default async function WatchPage({ params }: { params: { id: string } }) {
  const supabase = createClient();

  const { data: video } = await supabase
    .from('videos')
    .select('*, profiles:owner_id(*)')
    .eq('id', params.id)
    .single();

  if (!video) notFound();

  const { data: recommended } = await supabase
    .from('videos')
    .select('*, profiles:owner_id(*)')
    .neq('id', params.id)
    .eq('is_public', true)
    .eq('status', 'ready')
    .order('view_count', { ascending: false })
    .limit(12);

  const v = video as unknown as Video;

  return (
    <div className="flex flex-col lg:flex-row gap-6 p-4 max-w-[1800px] mx-auto">
      <div className="flex-1 min-w-0 lg:max-w-[62%]">
        <VideoPlayer videoId={v.id} src={v.video_url} poster={v.thumbnail_url} />

        <h1 className="font-display text-xl font-semibold mt-4">{v.title}</h1>

        <div className="flex flex-wrap items-center justify-between gap-3 mt-3">
          <div className="flex items-center gap-3">
            <Avatar src={v.profiles?.avatar_url} name={v.profiles?.display_name ?? '?'} size={44} />
            <div>
              <p className="font-medium text-sm">{v.profiles?.display_name}</p>
              <p className="text-xs text-ink/60 dark:text-paper/60">{formatCount(v.profiles?.subscriber_count ?? 0)} subscribers</p>
            </div>
          </div>
          <VideoActions video={v} />
        </div>

        <div className="card-surface p-3 mt-4 text-sm">
          <p className="chip-mono text-ink/60 dark:text-paper/60">
            {formatCount(v.view_count)} views · {timeAgo(v.created_at)}
          </p>
          <p className="mt-2 whitespace-pre-wrap">{v.description}</p>
        </div>

        <CommentSection videoId={v.id} />
      </div>

      <div className="lg:w-[38%] flex flex-col gap-3">
        {((recommended as unknown as Video[]) ?? []).map((rec) => (
          <VideoCard key={rec.id} video={rec} compact />
        ))}
      </div>
    </div>
  );
}
