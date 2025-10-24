"use client";

import { useCallback, useMemo, useState } from 'react';
import type { Video } from '../../types';
import apiClient from '../../lib/api-client';
import { VideoCard } from '../VideoCard';
import { useInfiniteScroll } from '../../hooks/useInfiniteScroll';

interface Props {
  trending: Video[];
  initialRecent: Video[];
  searchTerm?: string;
  searchResults?: Video[];
}

export const HomeFeed = ({ trending, initialRecent, searchTerm = '', searchResults = [] }: Props) => {
  const [recentVideos, setRecentVideos] = useState(initialRecent);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  const loadMore = useCallback(async () => {
    if (loading || searchTerm) return;
    setLoading(true);
    try {
      const nextPage = page + 1;
      const { data } = await apiClient.get('/videos/recent', { params: { page: nextPage } });
      setRecentVideos((prev) => [...prev, ...data.videos]);
      setPage(nextPage);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [loading, page, searchTerm]);

  const loaderRef = useInfiniteScroll(loadMore);

  const results = useMemo(() => (searchTerm ? searchResults : recentVideos), [searchTerm, searchResults, recentVideos]);

  return (
    <div className="space-y-10">
      <section className="space-y-5">
        <h2 className="text-lg font-semibold text-white">Trending</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {trending.map((video) => (
            <VideoCard key={video._id} video={video} />
          ))}
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">
            {searchTerm ? `Results for “${searchTerm}”` : 'Latest uploads'}
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {results.map((video) => (
            <VideoCard key={`${video._id}-${video.createdAt}`} video={video} />
          ))}
        </div>
        {!searchTerm && (
          <div ref={loaderRef} className="flex h-16 items-center justify-center text-sm text-neutral-400">
            {loading ? 'Loading more…' : 'Scroll for more'}
          </div>
        )}
      </section>
    </div>
  );
};
