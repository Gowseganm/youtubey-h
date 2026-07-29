'use client';

import { useRef } from 'react';
import { createClient } from '@/lib/supabase/client';

export function VideoPlayer({ videoId, src, poster }: { videoId: string; src: string; poster?: string | null }) {
  const supabase = createClient();
  const lastSaved = useRef(0);
  const hasCountedView = useRef(false);

  async function saveProgress(seconds: number) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await supabase
      .from('watch_history')
      .upsert({ user_id: user.id, video_id: videoId, watched_seconds: Math.floor(seconds), watched_at: new Date().toISOString() });
  }

  async function registerView() {
    if (hasCountedView.current) return;
    hasCountedView.current = true;
    // increment_view_count is defined in supabase/schema.sql — an atomic
    // Postgres function so concurrent viewers never race-condition the count.
    await supabase.rpc('increment_view_count', { target_video_id: videoId });
  }

  return (
    <video
      className="w-full aspect-video bg-black rounded-xl"
      src={src}
      poster={poster ?? undefined}
      controls
      playsInline
      onPlay={registerView}
      onTimeUpdate={(e) => {
        const t = e.currentTarget.currentTime;
        if (t - lastSaved.current > 5) {
          lastSaved.current = t;
          saveProgress(t);
        }
      }}
    />
  );
}
