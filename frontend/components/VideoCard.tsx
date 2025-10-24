import Link from 'next/link';
import Image from 'next/image';
import type { Video } from '../types';

interface Props {
  video: Video;
}

export const VideoCard = ({ video }: Props) => {
  return (
    <Link href={`/watch/${video._id}`} className="group block">
      <div className="relative aspect-video overflow-hidden rounded-xl bg-neutral-800">
        {video.thumbnailUrl ? (
          <Image
            src={video.thumbnailUrl}
            alt={video.title}
            fill
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-neutral-800 text-sm text-neutral-400">
            No thumbnail
          </div>
        )}
        {video.isPaid && (
          <span className="absolute left-2 top-2 rounded bg-yellow-500 px-2 py-1 text-xs font-bold text-black">
            Premium
          </span>
        )}
      </div>
      <div className="mt-3 space-y-1">
        <h3 className="line-clamp-2 text-sm font-semibold text-white">{video.title}</h3>
        <p className="text-xs text-neutral-400">{video.uploader?.name ?? 'Unknown creator'}</p>
        <p className="text-xs text-neutral-500">{video.views} views · {new Date(video.createdAt).toLocaleDateString()}</p>
      </div>
    </Link>
  );
};
