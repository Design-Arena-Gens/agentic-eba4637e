"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Video } from '../types';
import apiClient from '../lib/api-client';
import { VideoPlayer } from './VideoPlayer';
import { CommentSection } from './CommentSection';
import { RecommendationList } from './RecommendationList';
import { PaymentModal } from './PaymentModal';
import { useAuth } from '../hooks/useAuth';

interface Props {
  videoId: string;
  initialVideo: (Video & { sources?: { quality?: string; url: string }[] }) | null;
  initialRecommendations: Video[];
  initialRequiresPremium: boolean;
}

export const WatchClient = ({ videoId, initialVideo, initialRecommendations, initialRequiresPremium }: Props) => {
  const { user } = useAuth();
  const router = useRouter();
  const [video, setVideo] = useState(initialVideo);
  const [recommendations, setRecommendations] = useState(initialRecommendations);
  const [requiresPremium, setRequiresPremium] = useState(initialRequiresPremium);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialVideo) {
      apiClient.post(`/videos/${videoId}/views`).catch(console.error);
      return;
    }

    const load = async () => {
      try {
        const { data } = await apiClient.get(`/videos/${videoId}`);
        setVideo(data.video);
        setRequiresPremium(false);
        await apiClient.post(`/videos/${videoId}/views`);
        const recResponse = await apiClient.get(`/videos/${videoId}/recommendations`);
        setRecommendations(recResponse.data.videos);
      } catch (err: any) {
        if (err.response?.status === 402) {
          setRequiresPremium(true);
        } else if (err.response?.status === 404) {
          setError('Video not found');
        } else {
          setError('Unable to load video.');
        }
      }
    };
    load();
  }, [videoId, initialVideo]);

  useEffect(() => {
    if (initialVideo && !initialRecommendations.length) {
      apiClient
        .get(`/videos/${videoId}/recommendations`)
        .then((response) => setRecommendations(response.data.videos))
        .catch(console.error);
    }
  }, [initialVideo, initialRecommendations.length, videoId]);

  if (error) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 text-center">
        <h1 className="text-2xl font-bold text-white">{error}</h1>
        <button onClick={() => router.push('/')} className="rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white">
          Back to home
        </button>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[2fr_1fr]">
      <div className="space-y-6">
        {video && <VideoPlayer video={video} />}
        {video && (
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-white">{video.title}</h1>
            <p className="text-sm text-neutral-300">{video.description}</p>
            <div className="flex flex-wrap gap-2 text-xs text-neutral-400">
              {video.tags?.map((tag) => (
                <span key={tag} className="rounded-full bg-neutral-800 px-2 py-1">
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        )}
        {video && <CommentSection videoId={video._id} />}
      </div>
      <aside className="space-y-4">
        <h2 className="text-lg font-semibold text-white">Recommended</h2>
        <RecommendationList videos={recommendations} />
      </aside>
      <PaymentModal open={requiresPremium && !user?.isPremium} onClose={() => setRequiresPremium(false)} />
    </div>
  );
};
