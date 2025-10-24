import type { Metadata } from 'next';
import type { Video } from '../../../../types';
import { WatchClient } from '../../../../components/WatchClient';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:5000/api/v1';

interface Props {
  params: { id: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const response = await fetch(`${API_BASE}/videos/${params.id}`, { cache: 'no-store' });
    if (!response.ok) {
      throw new Error('Failed');
    }
    const { video } = (await response.json()) as { video: Video };
    return {
      title: `${video.title} — VidStream`,
      description: video.description,
      openGraph: {
        title: video.title,
        description: video.description,
        images: video.thumbnailUrl ? [{ url: video.thumbnailUrl }] : undefined,
        type: 'video.other'
      },
      twitter: {
        card: 'summary_large_image',
        title: video.title,
        description: video.description,
        images: video.thumbnailUrl ? [video.thumbnailUrl] : undefined
      }
    };
  } catch (error) {
    return {
      title: 'Video — VidStream'
    };
  }
}

export default async function WatchPage({ params }: Props) {
  let initialVideo: (Video & { sources?: { quality?: string; url: string }[] }) | null = null;
  let initialRecommendations: Video[] = [];
  let requiresPremium = false;

  try {
    const response = await fetch(`${API_BASE}/videos/${params.id}`, { cache: 'no-store' });
    if (response.status === 402) {
      requiresPremium = true;
    } else if (response.ok) {
      const { video } = (await response.json()) as { video: Video & { sources?: { quality?: string; url: string }[] } };
      initialVideo = video;
      const recResponse = await fetch(`${API_BASE}/videos/${params.id}/recommendations`, { cache: 'no-store' });
      if (recResponse.ok) {
        const { videos } = (await recResponse.json()) as { videos: Video[] };
        initialRecommendations = videos;
      }
    }
  } catch (error) {
    console.error(error);
  }

  return (
    <WatchClient
      videoId={params.id}
      initialVideo={initialVideo}
      initialRecommendations={initialRecommendations}
      initialRequiresPremium={requiresPremium}
    />
  );
}
