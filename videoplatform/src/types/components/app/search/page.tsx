import { createClient } from '@/lib/supabase/server';
import { VideoGrid } from '@/components/video/VideoGrid';
import { SearchFilters } from '@/components/video/SearchFilters';
import type { Video } from '@/types/database';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Search' };

type SearchParams = { q?: string; category?: string; sort?: string; duration?: string };

export default async function SearchPage({ searchParams }: { searchParams: SearchParams }) {
  const supabase = createClient();
  const q = searchParams.q?.trim() ?? '';
  const sort = searchParams.sort ?? 'relevance';
  const category = searchParams.category ?? 'all';
  const duration = searchParams.duration ?? 'any';

  let query = supabase
    .from('videos')
    .select('*, profiles:owner_id(*)')
    .eq('is_public', true)
    .eq('status', 'ready');

  if (q) {
    query = query.or(`title.ilike.%${q}%,description.ilike.%${q}%,tags.cs.{${q}}`);
  }
  if (category !== 'all') {
    query = query.eq('category', category);
  }
  if (duration === 'short') {
    query = query.lt('duration_seconds', 240);
  } else if (duration === 'long') {
    query = query.gte('duration_seconds', 1200);
  }

  if (sort === 'date') {
    query = query.order('created_at', { ascending: false });
  } else if (sort === 'views') {
    query = query.order('view_count', { ascending: false });
  } else {
    // "Relevance" with no full-text index configured falls back to recency —
    // swap in a Postgres tsvector column + websearch_to_tsquery for true ranking.
    query = query.order('created_at', { ascending: false });
  }

  const { data } = await query.limit(48);

  return (
    <div>
      <div className="px-4 pt-4">
        <h1 className="font-display text-lg font-semibold mb-3">
          {q ? `Results for "${q}"` : 'Browse videos'}
        </h1>
        <SearchFilters />
      </div>
      <VideoGrid videos={(data as unknown as Video[]) ?? []} emptyLabel="No matching videos" />
    </div>
  );
}
