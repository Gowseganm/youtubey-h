'use client';

import { useEffect, useRef, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Avatar } from '@/components/shared/Avatar';
import { Send } from 'lucide-react';

type ChatMessage = {
  id: string;
  body: string;
  created_at: string;
  author_id: string;
  profiles?: { display_name: string; avatar_url: string | null };
};

export function LiveChat({ streamId }: { streamId: string }) {
  const supabase = createClient();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [userId, setUserId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUserId(user?.id ?? null);

      const { data } = await supabase
        .from('live_chat_messages')
        .select('*, profiles:author_id(display_name, avatar_url)')
        .eq('stream_id', streamId)
        .order('created_at', { ascending: true })
        .limit(200);
      setMessages((data as unknown as ChatMessage[]) ?? []);
    })();

    const channel = supabase
      .channel(`live-chat-${streamId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'live_chat_messages', filter: `stream_id=eq.${streamId}` },
        async (payload) => {
          const { data: author } = await supabase
            .from('profiles')
            .select('display_name, avatar_url')
            .eq('id', payload.new.author_id)
            .single();
          setMessages((prev) => [...prev, { ...(payload.new as ChatMessage), profiles: author ?? undefined }]);
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [streamId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages]);

  async function send() {
    if (!draft.trim() || !userId) return;
    await supabase.from('live_chat_messages').insert({ stream_id: streamId, author_id: userId, body: draft.trim() });
    setDraft('');
  }

  return (
    <div className="card-surface flex flex-col h-[60dvh] lg:h-[calc(100dvh-8rem)]">
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-2">
        {messages.map((m) => (
          <div key={m.id} className="flex items-start gap-2 text-sm">
            <Avatar src={m.profiles?.avatar_url} name={m.profiles?.display_name ?? '?'} size={22} />
            <p><span className="font-medium">{m.profiles?.display_name ?? 'Viewer'}</span> {m.body}</p>
          </div>
        ))}
      </div>
      <div className="flex gap-2 p-2 border-t border-border-light dark:border-border">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
          placeholder={userId ? 'Say something…' : 'Sign in to chat'}
          disabled={!userId}
          className="flex-1 bg-transparent text-sm px-2 py-1.5 rounded-lg border border-border-light dark:border-border focus:outline-none focus:border-teal disabled:opacity-50"
        />
        <button onClick={send} disabled={!userId} aria-label="Send" className="p-2 text-teal disabled:opacity-40">
          <Send size={18} />
        </button>
      </div>
    </div>
  );
}
