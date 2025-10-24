import { HomeFeed } from '../../components/sections/HomeFeed';
import type { Video } from '../../types';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:5000/api/v1';

const fetcher = async <T,>(path: string, query = ''): Promise<T | null> => {
  try {
    const response = await fetch(`${API_BASE}${path}${query}`, {
      cache: 'no-store'
    });
    if (!response.ok) {
      return null;
    }
    return response.json();
  } catch (error) {
    console.error('Failed to fetch', path, error);
    return null;
  }
};

interface SearchParams {
  q?: string;
}

export default async function HomePage({ searchParams }: { searchParams?: SearchParams }) {
  const searchTerm = searchParams?.q ?? '';

  const [trendingData, recentData] = await Promise.all([
    fetcher<{ videos: Video[] }>('/videos/trending'),
    fetcher<{ videos: Video[] }>('/videos/recent', '?page=1')
  ]);

  const trending = trendingData?.videos ?? [];
  const recent = recentData?.videos ?? [];

  let searchResults: Video[] = [];
  if (searchTerm) {
    const searchData = await fetcher<{ videos: Video[] }>(`/videos/search`, `?query=${encodeURIComponent(searchTerm)}`);
    searchResults = searchData?.videos ?? [];
  }

  return <HomeFeed trending={trending} initialRecent={recent} searchTerm={searchTerm} searchResults={searchResults} />;
}
