import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { DashboardVideoRow } from '@/components/video/DashboardVideoRow';
import { Eye, ThumbsUp, Users, Video as VideoIcon } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Creator studio' };

function StatCard({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="card-surface p-4 flex items-center gap-3">
      <div className="h-10 w-10 rounded-full bg-teal/15 text-teal flex items-center justify-center">
        <Icon size={18} />
      </div>
      <div>
        <p className="chip-mono text-xl font-semibold leading-none">{value}</p>
        <p className="text-xs text-ink/60 dark:text-paper/60 mt-1">{label}</p>
      </div>
    </div>
  );
}

export default async function DashboardPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
  const { data: videos } = await supabase
    .from('videos')
    .select('*')
    .eq('owner_id', user.id)
    .order('created_at', { ascending: false });

  const totalViews = (videos ?? []).reduce((sum, v) => sum + v.view_count, 0);
  const totalLikes = (videos ?? []).reduce((sum, v) => sum + v.like_count, 0);

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="font-display text-xl font-semibold mb-6">Creator studio</h1>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        <StatCard icon={VideoIcon} label="Videos published" value={String(videos?.length ?? 0)} />
        <StatCard icon={Eye} label="Total views" value={totalViews.toLocaleString()} />
        <StatCard icon={ThumbsUp} label="Total likes" value={totalLikes.toLocaleString()} />
        <StatCard icon={Users} label="Subscribers" value={String(profile?.subscriber_count ?? 0)} />
      </div>

      <h2 className="font-display font-semibold mb-3">Your videos</h2>
      {!videos || videos.length === 0 ? (
        <p className="text-sm text-ink/60 dark:text-paper/60">You haven't uploaded anything yet.</p>
      ) : (
        <div className="flex flex-col divide-y divide-border-light dark:divide-border">
          {videos.map((v: any) => (
            <DashboardVideoRow key={v.id} video={v} />
          ))}
        </div>
      )}
    </div>
  );
}
