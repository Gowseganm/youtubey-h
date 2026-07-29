'use client';

import { useState } from 'react';
import { Avatar } from '@/components/shared/Avatar';
import { timeAgo } from '@/lib/utils';
import { Languages, ThumbsUp } from 'lucide-react';
import type { Comment } from '@/types/database';

export function CommentItem({
  comment,
  onReply,
}: {
  comment: Comment;
  onReply: (parentId: string, body: string) => Promise<void>;
}) {
  const [replying, setReplying] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [translated, setTranslated] = useState<string | null>(null);
  const [translating, setTranslating] = useState(false);

  async function handleTranslate() {
    if (translated) {
      setTranslated(null);
      return;
    }
    setTranslating(true);
    try {
      const targetLang = navigator.language.split('-')[0] || 'en';
      const res = await fetch('/api/comments/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: comment.body, targetLang }),
      });
      const data = await res.json();
      if (res.ok) setTranslated(data.translated);
    } finally {
      setTranslating(false);
    }
  }

  async function submitReply() {
    if (!replyText.trim()) return;
    await onReply(comment.id, replyText.trim());
    setReplyText('');
    setReplying(false);
  }

  return (
    <div className="flex gap-3">
      <Avatar src={comment.profiles?.avatar_url} name={comment.profiles?.display_name ?? '?'} size={32} />
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2">
          <span className="text-sm font-medium">{comment.profiles?.display_name ?? 'Unknown'}</span>
          <span className="text-xs text-ink/50 dark:text-paper/50">{timeAgo(comment.created_at)}</span>
        </div>
        <p className="text-sm mt-0.5 whitespace-pre-wrap">{translated ?? comment.body}</p>

        <div className="flex items-center gap-4 mt-1.5">
          <button className="flex items-center gap-1 text-xs text-ink/60 dark:text-paper/60 hover:text-teal">
            <ThumbsUp size={13} /> {comment.like_count || ''}
          </button>
          <button onClick={() => setReplying((v) => !v)} className="text-xs font-medium text-ink/60 dark:text-paper/60 hover:text-teal">
            Reply
          </button>
          <button
            onClick={handleTranslate}
            disabled={translating}
            className="flex items-center gap-1 text-xs text-ink/60 dark:text-paper/60 hover:text-teal disabled:opacity-50"
          >
            <Languages size={13} /> {translated ? 'Show original' : translating ? 'Translating…' : 'Translate'}
          </button>
        </div>

        {replying && (
          <div className="mt-2 flex gap-2">
            <input
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Add a reply…"
              className="flex-1 border-b border-border-light dark:border-border bg-transparent text-sm py-1 focus:outline-none focus:border-teal"
              onKeyDown={(e) => e.key === 'Enter' && submitReply()}
            />
            <button onClick={submitReply} className="text-xs font-medium text-teal">Post</button>
          </div>
        )}

        {comment.replies && comment.replies.length > 0 && (
          <div className="mt-4 space-y-4 border-l border-border-light dark:border-border pl-4">
            {comment.replies.map((reply) => (
              <CommentItem key={reply.id} comment={reply} onReply={onReply} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
