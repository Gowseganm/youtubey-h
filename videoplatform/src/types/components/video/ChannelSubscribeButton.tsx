'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/shared/Button';
import { useRouter } from 'next/navigation';

export function ChannelSubscribeButton({ channelId }: { channelId: string }) {
  const supabase = createClient();
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [subscribed, setSubscribed] = useState(false);
  const [isOwnChannel, setIsOwnChannel] = useState(false);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setUserId(user.id);
      setIsOwnChannel(user.id === channelId);
      const { data } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('subscriber_id', user.id)
        .eq('channel_id', channelId)
        .maybeSingle();
      setSubscribed(!!data);
    })();
  }, [channelId]); // eslint-disable-line react-hooks/exhaustive-deps

  async function toggle() {
    if (!userId) {
      router.push('/login');
      return;
    }
    if (subscribed) {
      await supabase.from('subscriptions').delete().eq('subscriber_id', userId).eq('channel_id', channelId);
    } else {
      await supabase.from('subscriptions').insert({ subscriber_id: userId, channel_id: channelId });
    }
    setSubscribed((v) => !v);
  }

  if (isOwnChannel) return null;

  return (
    <Button onClick={toggle} variant={subscribed ? 'secondary' : 'primary'}>
      {subscribed ? 'Subscribed' : 'Subscribe'}
    </Button>
  );
}
