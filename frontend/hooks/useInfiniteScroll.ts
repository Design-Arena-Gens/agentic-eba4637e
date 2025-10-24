"use client";

import { useEffect, useRef, useState } from 'react';

export const useInfiniteScroll = (callback: () => void) => {
  const loader = useRef<HTMLDivElement | null>(null);
  const [isIntersecting, setIntersecting] = useState(false);

  useEffect(() => {
    if (!loader.current) return;
    const observer = new IntersectionObserver((entries) => {
      const entry = entries[0];
      setIntersecting(entry.isIntersecting);
    });

    observer.observe(loader.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (isIntersecting) {
      callback();
    }
  }, [isIntersecting, callback]);

  return loader;
};
