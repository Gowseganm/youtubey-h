'use client';

import { useState } from 'react';
import { Avatar } from '@/components/shared/Avatar';
import { Button } from '@/components/shared/Button';
import { EmptyState } from '@/components/shared/EmptyState';
import { ShieldCheck } from 'lucide-react';
import type { Comment } from '@/types/database';

export function AdminModerationQueue({ comments }: { comments: Comment[] }) {
  const [items, setItems] = useState(comments);

  async function act(commentId: string, action: 'approve' | 'reject') {
    setItems((prev) => prev.filter((c) => c.id !== commentId));
    await fetch('/api/admin/comments', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ commentId, action }),
    });
  }

  if (items.length === 0) {
    return <EmptyState icon={ShieldCheck} title="Queue is clear" description="Comments flagged by the spam/toxicity filter will show up here for review." />;
  }

  return (
    <div className="flex flex-col divide-y divide-border-light dark:divide-border">
      {items.map((c) => (
        <div key={c.id} className="flex items-start gap-3 py-3">
          <Avatar src={c.profiles?.avatar_url} name={c.profiles?.display_name ?? '?'} size={32} />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium">{c.profiles?.display_name}</p>
            <p className="text-sm mt-0.5">{c.body}</p>
            <p className="chip-mono text-xs text-signal mt-1">toxicity score: {c.toxicity_score.toFixed(2)}</p>
          </div>
          <div className="flex gap-2 shrink-0">
            <Button variant="secondary" onClick={() => act(c.id, 'approve')}>Approve</Button>
            <Button variant="danger" onClick={() => act(c.id, 'reject')}>Remove</Button>
          </div>
        </div>
      ))}
    </div>
  );
}
