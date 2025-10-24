"use client";

import { useEffect, useState } from 'react';
import apiClient from '../lib/api-client';
import { getSocket } from '../lib/socket';
import type { Comment } from '../types';
import { useAuth } from '../hooks/useAuth';

interface Props {
  videoId: string;
}

export const CommentSection = ({ videoId }: Props) => {
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [content, setContent] = useState('');

  useEffect(() => {
    const loadComments = async () => {
      const { data } = await apiClient.get(`/videos/${videoId}/comments`);
      setComments(data.comments);
    };
    loadComments();
  }, [videoId]);

  useEffect(() => {
    const socket = getSocket();
    socket.emit('room:join', videoId);
    socket.on('comment:new', (comment: Comment) => {
      setComments((prev) => [comment, ...prev]);
    });
    return () => {
      socket.off('comment:new');
    };
  }, [videoId]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!content.trim()) return;
    await apiClient.post(`/videos/${videoId}/comments`, { content });
    setContent('');
  };

  return (
    <section className="mt-6 space-y-4">
      <h3 className="text-lg font-semibold">Comments</h3>
      {user ? (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="Share your thoughts"
            className="rounded-xl border border-neutral-800 bg-neutral-900 p-3 text-sm text-white focus:border-red-500 focus:outline-none"
          />
          <button
            type="submit"
            className="self-end rounded-full bg-red-600 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white"
          >
            Comment
          </button>
        </form>
      ) : (
        <p className="text-sm text-neutral-400">Log in to join the conversation.</p>
      )}
      <div className="space-y-3">
        {comments.map((comment) => (
          <article key={comment._id} className="rounded-xl border border-neutral-800 bg-neutral-900 p-3">
            <header className="flex items-center justify-between text-xs text-neutral-400">
              <span className="font-semibold text-neutral-200">{comment.author?.name}</span>
              <time>{new Date(comment.createdAt).toLocaleString()}</time>
            </header>
            <p className="mt-2 text-sm text-neutral-100">{comment.content}</p>
          </article>
        ))}
      </div>
    </section>
  );
};
