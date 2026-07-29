'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { EmptyState } from '@/components/shared/EmptyState';
import { Avatar } from '@/components/shared/Avatar';
import { timeAgo } from '@/lib/utils';
import { Bell } from 'lucide-react';
import type { NotificationRow } from '@/types/database';

const labels: Record<string, string> = {
  upload: 'posted a new video',
  comment: 'commented on your video',
  reply: 'replied to your comment',
  like: 'liked your video',
  subscribe: 'subscribed to your channel',
  live: 'started a live stream',
};

export default function NotificationsPage() {
  const supabase = createClient();
  const [items, setItems] = useState<NotificationRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let channel: ReturnType<typeof supabase.channel> | null = null;

    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      const { data } = await supabase
        .from('notifications')
        .select('*, actor:actor_id(*), video:video_id(*)')
        .eq('recipient_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50);

      setItems((data as unknown as NotificationRow[]) ?? []);
      setLoading(false);

      channel = supabase
        .channel('notifications-feed')
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'notifications', filter: `recipient_id=eq.${user.id}` },
          (payload) => setItems((prev) => [payload.new as NotificationRow, ...prev])
        )
        .subscribe();
    })();

    return () => { if (channel) supabase.removeChannel(channel); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function markRead(id: string) {
    await supabase.from('notifications').update({ is_read: true }).eq('id', id);
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
  }

  if (loading) return null;

  return (
    <div className="max-w-2xl mx-auto p-4">
      <h1 className="font-display text-xl font-semibold mb-4">Notifications</h1>
      {items.length === 0 ? (
        <EmptyState icon={Bell} title="You're all caught up" description="New activity on your videos and channel will show up here." />
      ) : (
        <div className="flex flex-col divide-y divide-border-light dark:divide-border">
          {items.map((n) => (
            <Link
              key={n.id}
              href={n.video ? `/watch/${n.video.id}` : `/channel/${n.actor?.handle ?? ''}`}
              onClick={() => !n.is_read && markRead(n.id)}
              className={`flex items-center gap-3 py-3 ${n.is_read ? '' : 'bg-teal/5'}`}
            >
              <Avatar src={n.actor?.avatar_url} name={n.actor?.display_name ?? '?'} size={36} />
              <div className="min-w-0 flex-1">
                <p className="text-sm">
                  <span className="font-medium">{n.actor?.display_name ?? 'Someone'}</span>{' '}
                  {labels[n.type] ?? 'sent you a notification'}
                </p>
                <p className="text-xs text-ink/50 dark:text-paper/50">{timeAgo(n.created_at)}</p>
              </div>
              {!n.is_read && <span className="h-2 w-2 rounded-full bg-teal shrink-0" />}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
