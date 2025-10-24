import { VideoCard } from './VideoCard';
import type { Video } from '../types';

interface Props {
  videos: Video[];
}

export const RecommendationList = ({ videos }: Props) => {
  if (!videos.length) {
    return <p className="text-sm text-neutral-400">No recommendations yet.</p>;
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {videos.map((video) => (
        <VideoCard key={video._id} video={video} />
      ))}
    </div>
  );
};
