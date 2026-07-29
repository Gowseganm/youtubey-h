'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { CommentItem } from './CommentItem';
import { Button } from '@/components/shared/Button';
import type { Comment } from '@/types/database';

function threadComments(flat: Comment[]): Comment[] {
  const byId = new Map(flat.map((c) => [c.id, { ...c, replies: [] as Comment[] }]));
  const roots: Comment[] = [];
  for (const c of byId.values()) {
    if (c.parent_id && byId.has(c.parent_id)) {
      byId.get(c.parent_id)!.replies!.push(c);
    } else {
      roots.push(c);
    }
  }
  return roots;
}

export function CommentSection({ videoId }: { videoId: string }) {
  const supabase = createClient();
  const [comments, setComments] = useState<Comment[]>([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const { data } = await supabase
        .from('comments')
        .select('*, profiles:author_id(*)')
        .eq('video_id', videoId)
        .eq('is_flagged', false)
        .order('created_at', { ascending: true });
      if (active && data) setComments(data as unknown as Comment[]);
      setLoading(false);
    })();
    return () => { active = false; };
  }, [videoId]); // eslint-disable-line react-hooks/exhaustive-deps

  async function postComment(body: string, parentId: string | null = null) {
    setNotice(null);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setNotice('Sign in to comment.');
      return;
    }

    // Run spam/toxicity screening before it ever hits the DB.
    const modRes = await fetch('/api/comments/moderate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: body }),
    });
    const moderation = await modRes.json();

    const { data, error } = await supabase
      .from('comments')
      .insert({
        video_id: videoId,
        author_id: user.id,
        parent_id: parentId,
        body,
        toxicity_score: moderation.score,
        is_flagged: moderation.isFlagged,
      })
      .select('*, profiles:author_id(*)')
      .single();

    if (moderation.isFlagged) {
      setNotice('This comment was held for review because it may violate community guidelines.');
      return;
    }

    if (!error && data) {
      setComments((prev) => [...prev, data as unknown as Comment]);
    }
  }

  async function handlePost() {
    if (!draft.trim()) return;
    setPosting(true);
    await postComment(draft.trim());
    setDraft('');
    setPosting(false);
  }

  const threaded = threadComments(comments);

  return (
    <section className="mt-6">
      <h2 className="font-display font-semibold mb-4">{comments.length} Comments</h2>

      <div className="flex gap-3 mb-6">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Add a comment…"
          className="flex-1 border-b border-border-light dark:border-border bg-transparent text-sm py-2 focus:outline-none focus:border-teal"
          onKeyDown={(e) => e.key === 'Enter' && handlePost()}
        />
        <Button onClick={handlePost} loading={posting} disabled={!draft.trim()}>
          Comment
        </Button>
      </div>

      {notice && <p className="text-sm text-signal mb-4">{notice}</p>}

      {loading ? (
        <p className="text-sm text-ink/50 dark:text-paper/50">Loading comments…</p>
      ) : (
        <div className="space-y-6">
          {threaded.map((c) => (
            <CommentItem key={c.id} comment={c} onReply={postComment} />
          ))}
        </div>
      )}
    </section>
  );
}
