import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { AdminModerationQueue } from '@/components/video/AdminModerationQueue';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Admin' };

export default async function AdminPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase.from('profiles').select('is_admin').eq('id', user.id).single();
  if (!profile?.is_admin) redirect('/');

  const { data: flagged } = await supabase
    .from('comments')
    .select('*, profiles:author_id(*)')
    .eq('is_flagged', true)
    .order('created_at', { ascending: false })
    .limit(50);

  const { count: userCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
  const { count: videoCount } = await supabase.from('videos').select('*', { count: 'exact', head: true });

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="font-display text-xl font-semibold mb-6">Admin dashboard</h1>

      <div className="grid grid-cols-2 gap-3 mb-8">
        <div className="card-surface p-4">
          <p className="chip-mono text-xl font-semibold">{userCount ?? 0}</p>
          <p className="text-xs text-ink/60 dark:text-paper/60">Registered users</p>
        </div>
        <div className="card-surface p-4">
          <p className="chip-mono text-xl font-semibold">{videoCount ?? 0}</p>
          <p className="text-xs text-ink/60 dark:text-paper/60">Videos published</p>
        </div>
      </div>

      <h2 className="font-display font-semibold mb-3">Flagged comments</h2>
      <AdminModerationQueue comments={(flagged as any) ?? []} />
    </div>
  );
}
