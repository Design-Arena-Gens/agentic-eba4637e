"use client";

import { useEffect, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import type { Video } from '../types';

interface Props {
  video: Video & { sources?: { quality?: string; url: string; mimeType?: string }[] };
}

export const VideoPlayer = ({ video }: Props) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [quality, setQuality] = useState<string>(video.sources?.[0]?.quality ?? 'auto');
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  const sources = useMemo(() => {
    if (!video.sources?.length) {
      return [
        {
          quality: 'auto',
          url: video.videoUrl,
          mimeType: 'video/mp4'
        }
      ];
    }
    return video.sources;
  }, [video.sources, video.videoUrl]);

  useEffect(() => {
    const element = videoRef.current;
    if (!element) return;

    const handleTimeUpdate = () => {
      setProgress((element.currentTime / element.duration) * 100 || 0);
    };
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    element.addEventListener('timeupdate', handleTimeUpdate);
    element.addEventListener('play', handlePlay);
    element.addEventListener('pause', handlePause);

    return () => {
      element.removeEventListener('timeupdate', handleTimeUpdate);
      element.removeEventListener('play', handlePlay);
      element.removeEventListener('pause', handlePause);
    };
  }, []);

  const handleTogglePlay = () => {
    const element = videoRef.current;
    if (!element) return;
    if (element.paused) {
      element.play();
    } else {
      element.pause();
    }
  };

  const handleQualityChange = (qualityValue: string) => {
    setQuality(qualityValue);
    const source = sources.find((item) => item.quality === qualityValue) ?? sources[0];
    if (!source || !videoRef.current) return;
    const currentTime = videoRef.current.currentTime;
    videoRef.current.src = source.url;
    videoRef.current.currentTime = currentTime;
    videoRef.current.play().catch(console.error);
  };

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-2xl bg-black">
        <video ref={videoRef} className="h-full w-full" controls src={sources[0]?.url ?? video.videoUrl} />
        <div className="absolute bottom-4 left-4 flex items-center gap-3 rounded-full bg-black/50 px-3 py-1 text-xs text-white">
          <button onClick={handleTogglePlay} className="rounded-full bg-white/10 px-3 py-1">
            {isPlaying ? 'Pause' : 'Play'}
          </button>
          <div className="flex items-center gap-1">
            {sources.map((source) => (
              <button
                key={source.quality}
                onClick={() => handleQualityChange(source.quality || 'auto')}
                className={clsx('rounded-full px-2 py-1', quality === source.quality && 'bg-white/20 font-semibold')}
              >
                {source.quality?.toUpperCase() ?? 'Auto'}
              </button>
            ))}
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-1 bg-white/20">
          <div className="h-full bg-red-500" style={{ width: `${progress}%` }} />
        </div>
      </div>
    </div>
  );
};
