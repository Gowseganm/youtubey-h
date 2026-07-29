import { Clapperboard } from 'lucide-react';
import { VideoCard } from './VideoCard';
import { EmptyState } from '@/components/shared/EmptyState';
import type { Video } from '@/types/database';

export function VideoGrid({ videos, emptyLabel = 'No videos yet' }: { videos: Video[]; emptyLabel?: string }) {
  if (videos.length === 0) {
    return <EmptyState icon={Clapperboard} title={emptyLabel} description="Check back once creators start publishing here." />;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8 p-4">
      {videos.map((video) => (
        <VideoCard key={video.id} video={video} />
      ))}
    </div>
  );
}
