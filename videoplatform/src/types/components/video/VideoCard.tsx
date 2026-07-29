import Image from 'next/image';
import Link from 'next/link';
import { Avatar } from '@/components/shared/Avatar';
import { formatCount, formatDuration, timeAgo } from '@/lib/utils';
import type { Video } from '@/types/database';

export function VideoCard({ video, compact = false }: { video: Video; compact?: boolean }) {
  const channel = video.profiles;

  return (
    <Link href={`/watch/${video.id}`} className={compact ? 'flex gap-3' : 'flex flex-col gap-3'}>
      <div className={compact ? 'relative w-40 aspect-video shrink-0 rounded-lg overflow-hidden bg-black/5 dark:bg-white/5' : 'relative w-full aspect-video rounded-xl overflow-hidden bg-black/5 dark:bg-white/5'}>
        {video.thumbnail_url ? (
          <Image src={video.thumbnail_url} alt={video.title} fill className="object-cover" sizes="(max-width: 768px) 100vw, 320px" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-ink/30 dark:text-paper/30 text-xs">No thumbnail</div>
        )}
        <span className="absolute bottom-1 right-1 chip-mono bg-black/80 text-white px-1.5 py-0.5 rounded">
          {formatDuration(video.duration_seconds)}
        </span>
      </div>

      <div className="flex gap-2.5">
        {!compact && <Avatar src={channel?.avatar_url} name={channel?.display_name ?? '?'} size={36} />}
        <div className="min-w-0">
          <h3 className="text-sm font-medium leading-snug line-clamp-2">{video.title}</h3>
          {channel && <p className="text-xs text-ink/60 dark:text-paper/60 mt-1 truncate">{channel.display_name}</p>}
          <p className="chip-mono text-ink/50 dark:text-paper/50">
            {formatCount(video.view_count)} views · {timeAgo(video.created_at)}
          </p>
        </div>
      </div>
    </Link>
  );
}
