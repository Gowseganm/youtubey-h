'use client';

import { Clapperboard } from 'lucide-react';
import { EmptyState } from '@/components/shared/EmptyState';
import { Avatar } from '@/components/shared/Avatar';
import type { Video } from '@/types/database';

export function ShortsFeed({ videos }: { videos: Video[] }) {
  if (videos.length === 0) {
    return <EmptyState icon={Clapperboard} title="No shorts yet" description="Vertical videos under 60 seconds show up here." />;
  }

  return (
    <div className="h-[calc(100dvh-3.5rem)] overflow-y-scroll snap-y snap-mandatory">
      {videos.map((video) => (
        <div key={video.id} className="h-[calc(100dvh-3.5rem)] snap-start flex items-center justify-center bg-black">
          <div className="relative h-full max-h-full aspect-[9/16] bg-black">
            <video src={video.video_url} poster={video.thumbnail_url ?? undefined} className="w-full h-full object-cover" controls loop playsInline />
            <div className="absolute bottom-4 left-4 right-16 text-white">
              <div className="flex items-center gap-2 mb-2">
                <Avatar src={video.profiles?.avatar_url} name={video.profiles?.display_name ?? '?'} size={28} />
                <span className="text-sm font-medium">{video.profiles?.display_name}</span>
              </div>
              <p className="text-sm line-clamp-2">{video.title}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
