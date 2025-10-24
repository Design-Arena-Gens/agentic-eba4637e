"use client";

import { useEffect, useState } from 'react';
import apiClient from '../../../lib/api-client';
import { useAuth } from '../../../hooks/useAuth';
import type { Video } from '../../../types';
import { VideoCard } from '../../../components/VideoCard';

export default function SubscriptionsPage() {
  const { user } = useAuth();
  const [videos, setVideos] = useState<Video[]>([]);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      try {
        const { data } = await apiClient.get('/users/me/videos');
        setVideos(data.videos);
      } catch (error) {
        console.error(error);
      }
    };
    load();
  }, [user]);

  if (!user) {
    return <p className="text-sm text-neutral-400">Log in to view your uploads and subscriptions.</p>;
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold text-white">Your uploads</h1>
        <p className="text-sm text-neutral-400">Manage the videos you have shared with the community.</p>
      </header>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {videos.map((video) => (
          <VideoCard key={video._id} video={video} />
        ))}
      </div>
      {videos.length === 0 && <p className="text-sm text-neutral-400">You haven&apos;t uploaded any videos yet.</p>}
    </div>
  );
}
