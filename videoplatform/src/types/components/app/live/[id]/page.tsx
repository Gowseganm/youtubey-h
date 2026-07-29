import { createClient } from '@/lib/supabase/server';
import { LiveChat } from '@/components/video/LiveChat';
import { Avatar } from '@/components/shared/Avatar';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const supabase = createClient();
  const { data } = await supabase.from('live_streams').select('title').eq('id', params.id).single();
  return { title: data?.title ?? 'Live stream' };
}

export default async function LiveStreamPage({ params }: { params: { id: string } }) {
  const supabase = createClient();

  const { data: stream } = await supabase
    .from('live_streams')
    .select('*, profiles:owner_id(*)')
    .eq('id', params.id)
    .single();

  if (!stream) notFound();

  return (
    <div className="flex flex-col lg:flex-row gap-4 p-4 max-w-[1800px] mx-auto">
      <div className="flex-1 min-w-0">
        <div className="relative w-full aspect-video bg-black rounded-xl flex items-center justify-center overflow-hidden">
          {stream.status === 'live' && stream.playback_url ? (
            <video src={stream.playback_url} className="w-full h-full" controls autoPlay playsInline />
          ) : (
            <div className="text-center text-white/70 text-sm px-6">
              {stream.status === 'ended' ? 'This stream has ended.' : 'Waiting for the broadcast to start…'}
            </div>
          )}
          {stream.status === 'live' && (
            <span className="absolute top-3 left-3 flex items-center gap-1.5 bg-signal text-white text-xs font-medium px-2 py-1 rounded chip-mono">
              <span className="tally-dot bg-white" /> LIVE
            </span>
          )}
        </div>

        <h1 className="font-display text-xl font-semibold mt-4">{stream.title}</h1>
        <div className="flex items-center gap-3 mt-2">
          <Avatar src={stream.profiles?.avatar_url} name={stream.profiles?.display_name ?? '?'} size={40} />
          <p className="text-sm font-medium">{stream.profiles?.display_name}</p>
        </div>
        {stream.description && <p className="text-sm mt-3 whitespace-pre-wrap">{stream.description}</p>}
      </div>

      <div className="lg:w-96 shrink-0">
        <LiveChat streamId={stream.id} />
      </div>
    </div>
  );
}
