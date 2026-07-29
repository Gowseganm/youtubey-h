import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { ListVideo } from 'lucide-react';
import { EmptyState } from '@/components/shared/EmptyState';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Library' };

export default async function LibraryPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null; // middleware redirects unauthenticated visitors

  const { data: playlists } = await supabase
    .from('playlists')
    .select('*, playlist_items(count)')
    .eq('owner_id', user.id)
    .order('created_at', { ascending: false });

  return (
    <div className="p-6 max-w-3xl">
      <h1 className="font-display text-xl font-semibold mb-6">Your library</h1>

      {!playlists || playlists.length === 0 ? (
        <EmptyState icon={ListVideo} title="No playlists yet" description="Save a video to Watch later or create a playlist to see it here." />
      ) : (
        <div className="flex flex-col divide-y divide-border-light dark:divide-border">
          {playlists.map((p: any) => (
            <Link key={p.id} href={`/library/${p.id}`} className="flex items-center justify-between py-4 hover:opacity-80">
              <div className="flex items-center gap-3">
                <ListVideo size={20} className="text-teal" />
                <span className="font-medium text-sm">{p.title}</span>
              </div>
              <span className="chip-mono text-xs text-ink/50 dark:text-paper/50">{p.playlist_items?.[0]?.count ?? 0} videos</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
