'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/shared/Button';
import { Radio } from 'lucide-react';

export default function CreateLivePage() {
  const supabase = createClient();
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setError(null);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setError('Sign in to go live.');
      setCreating(false);
      return;
    }

    const { data, error } = await supabase
      .from('live_streams')
      .insert({ owner_id: user.id, title: title.trim(), description: description.trim(), status: 'scheduled' })
      .select('id')
      .single();

    setCreating(false);
    if (error || !data) return setError(error?.message ?? 'Could not create stream.');
    router.push(`/live/${data.id}`);
  }

  return (
    <div className="max-w-xl mx-auto p-6">
      <div className="flex items-center gap-2 mb-6">
        <Radio className="text-signal" size={22} />
        <h1 className="font-display text-xl font-semibold">Go live</h1>
      </div>

      <div className="card-surface p-4 mb-6 text-sm text-ink/70 dark:text-paper/70">
        This creates the stream record and a live chat room. To actually broadcast
        video, connect an RTMP encoder (OBS, Streamlabs) to a streaming provider —
        e.g. <span className="font-medium">Mux Live</span>, <span className="font-medium">Cloudflare Stream</span>,
        or <span className="font-medium">Agora</span> — and set the returned playback URL on this
        stream's <code className="chip-mono">playback_url</code> column. Cloudinary does not support
        live RTMP ingest, so a dedicated live provider is required here.
      </div>

      <form onSubmit={handleCreate} className="flex flex-col gap-3">
        <input
          required placeholder="Stream title" value={title} onChange={(e) => setTitle(e.target.value)}
          className="border border-border-light dark:border-border rounded-lg bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-teal"
        />
        <textarea
          placeholder="Description" rows={3} value={description} onChange={(e) => setDescription(e.target.value)}
          className="border border-border-light dark:border-border rounded-lg bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-teal resize-none"
        />
        {error && <p className="text-sm text-signal">{error}</p>}
        <Button type="submit" loading={creating}>Create stream</Button>
      </form>
    </div>
  );
}
