'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/client';
import { formatCount, formatDuration, timeAgo } from '@/lib/utils';
import { Trash2 } from 'lucide-react';
import type { Video } from '@/types/database';

export function DashboardVideoRow({ video }: { video: Video }) {
  const supabase = createClient();
  const [isPublic, setIsPublic] = useState(video.is_public);
  const [deleted, setDeleted] = useState(false);

  async function togglePublic() {
    const next = !isPublic;
    setIsPublic(next);
    await supabase.from('videos').update({ is_public: next }).eq('id', video.id);
  }

  async function remove() {
    if (!confirm('Delete this video permanently? This cannot be undone.')) return;
    await supabase.from('videos').delete().eq('id', video.id);
    setDeleted(true);
  }

  if (deleted) return null;

  return (
    <div className="flex items-center gap-3 py-3">
      <Link href={`/watch/${video.id}`} className="relative w-28 aspect-video rounded-md overflow-hidden bg-black/5 dark:bg-white/5 shrink-0">
        {video.thumbnail_url && <Image src={video.thumbnail_url} alt="" fill className="object-cover" sizes="112px" />}
      </Link>
      <div className="flex-1 min-w-0">
        <Link href={`/watch/${video.id}`} className="text-sm font-medium line-clamp-1 hover:underline">{video.title}</Link>
        <p className="chip-mono text-xs text-ink/50 dark:text-paper/50 mt-1">
          {formatCount(video.view_count)} views · {formatDuration(video.duration_seconds)} · {timeAgo(video.created_at)}
        </p>
      </div>
      <button onClick={togglePublic} className="text-xs font-medium px-3 py-1.5 rounded-full border border-border-light dark:border-border shrink-0">
        {isPublic ? 'Public' : 'Private'}
      </button>
      <button onClick={remove} aria-label="Delete video" className="p-2 text-signal shrink-0">
        <Trash2 size={16} />
      </button>
    </div>
  );
}
