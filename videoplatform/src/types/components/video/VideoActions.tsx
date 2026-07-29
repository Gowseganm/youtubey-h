'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/shared/Button';
import { ThumbsDown, ThumbsUp, Share2, Bookmark, Bell } from 'lucide-react';
import { formatCount } from '@/lib/utils';
import type { Video } from '@/types/database';

export function VideoActions({ video }: { video: Video }) {
  const supabase = createClient();
  const [reaction, setReaction] = useState<'like' | 'dislike' | null>(null);
  const [counts, setCounts] = useState({ like: video.like_count, dislike: video.dislike_count });
  const [subscribed, setSubscribed] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setUserId(user.id);

      const { data: reactionRow } = await supabase
        .from('video_reactions')
        .select('reaction')
        .eq('video_id', video.id)
        .eq('user_id', user.id)
        .maybeSingle();
      if (reactionRow) setReaction(reactionRow.reaction as 'like' | 'dislike');

      const { data: subRow } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('subscriber_id', user.id)
        .eq('channel_id', video.owner_id)
        .maybeSingle();
      setSubscribed(!!subRow);
    })();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function react(next: 'like' | 'dislike') {
    if (!userId) return;

    if (reaction === next) {
      await supabase.from('video_reactions').delete().eq('video_id', video.id).eq('user_id', userId);
      setCounts((c) => ({ ...c, [next]: c[next] - 1 }));
      setReaction(null);
      return;
    }

    const prev = reaction;
    await supabase.from('video_reactions').upsert({ video_id: video.id, user_id: userId, reaction: next });
    setCounts((c) => ({
      like: next === 'like' ? c.like + 1 : prev === 'like' ? c.like - 1 : c.like,
      dislike: next === 'dislike' ? c.dislike + 1 : prev === 'dislike' ? c.dislike - 1 : c.dislike,
    }));
    setReaction(next);
  }

  async function toggleSubscribe() {
    if (!userId) return;
    if (subscribed) {
      await supabase.from('subscriptions').delete().eq('subscriber_id', userId).eq('channel_id', video.owner_id);
    } else {
      await supabase.from('subscriptions').insert({ subscriber_id: userId, channel_id: video.owner_id });
    }
    setSubscribed((v) => !v);
  }

  async function toggleSave() {
    if (!userId) return;
    let { data: watchLater } = await supabase.from('playlists').select('id').eq('owner_id', userId).eq('is_watch_later', true).maybeSingle();
    if (!watchLater) {
      const { data: created } = await supabase.from('playlists').insert({ owner_id: userId, title: 'Watch later', is_watch_later: true }).select('id').single();
      watchLater = created;
    }
    if (watchLater) {
      await supabase.from('playlist_items').upsert({ playlist_id: watchLater.id, video_id: video.id });
    }
  }

  function share() {
    navigator.clipboard.writeText(`${window.location.origin}/watch/${video.id}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <Button onClick={toggleSubscribe} variant={subscribed ? 'secondary' : 'primary'}>
        <Bell size={15} /> {subscribed ? 'Subscribed' : 'Subscribe'}
      </Button>

      <div className="flex rounded-full overflow-hidden border border-border-light dark:border-border">
        <button onClick={() => react('like')} className={`flex items-center gap-1.5 px-3 py-2 text-sm ${reaction === 'like' ? 'text-teal' : ''}`}>
          <ThumbsUp size={15} /> {formatCount(counts.like)}
        </button>
        <div className="w-px bg-border-light dark:bg-border" />
        <button onClick={() => react('dislike')} className={`flex items-center gap-1.5 px-3 py-2 text-sm ${reaction === 'dislike' ? 'text-signal' : ''}`}>
          <ThumbsDown size={15} /> {formatCount(counts.dislike)}
        </button>
      </div>

      <Button variant="secondary" onClick={share}>
        <Share2 size={15} /> {copied ? 'Copied!' : 'Share'}
      </Button>

      <Button variant="secondary" onClick={toggleSave}>
        <Bookmark size={15} /> Save
      </Button>
    </div>
  );
}
