import type { Video } from '../../../types';
import { VideoCard } from '../../../components/VideoCard';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:5000/api/v1';

export default async function TrendingPage() {
  let videos: Video[] = [];
  try {
    const response = await fetch(`${API_BASE}/videos/trending`, { cache: 'no-store' });
    if (response.ok) {
      const data = (await response.json()) as { videos: Video[] };
      videos = data.videos;
    }
  } catch (error) {
    console.error('Failed to load trending videos', error);
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold text-white">Trending videos</h1>
        <p className="text-sm text-neutral-400">The hottest content from the last 7 days.</p>
      </header>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {videos.map((video) => (
          <VideoCard key={video._id} video={video} />
        ))}
      </div>
      {videos.length === 0 && <p className="text-sm text-neutral-400">No trending videos available right now.</p>}
    </div>
  );
}
