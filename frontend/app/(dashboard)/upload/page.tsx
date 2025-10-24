"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import apiClient from '../../../lib/api-client';
import { useAuth } from '../../../hooks/useAuth';

interface FormValues {
  title: string;
  description: string;
  tags: string;
  duration?: number;
  video: FileList;
  thumbnail?: FileList;
}

export default function UploadPage() {
  const { register, handleSubmit, reset } = useForm<FormValues>();
  const { user } = useAuth();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!user) {
    return <p className="text-sm text-neutral-400">Log in to upload videos.</p>;
  }

  const onSubmit = async (values: FormValues) => {
    if (!values.video?.[0]) {
      setError('Video file is required');
      return;
    }
    setLoading(true);
    setError('');
    setMessage('');
    try {
      const payload = new FormData();
      payload.append('title', values.title);
      payload.append('description', values.description);
      payload.append('tags', JSON.stringify(values.tags.split(',').map((tag) => tag.trim())));
      if (values.duration) {
        payload.append('duration', String(values.duration));
      }
      payload.append('video', values.video[0]);
      if (values.thumbnail?.[0]) {
        payload.append('thumbnail', values.thumbnail[0]);
      }
      await apiClient.post('/videos', payload, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setMessage('Video uploaded successfully!');
      reset();
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Upload failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-white">Upload new video</h1>
        <p className="text-sm text-neutral-400">Share your content with the community.</p>
      </header>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 rounded-2xl border border-neutral-800 bg-neutral-900 p-6">
        <div className="space-y-2">
          <label className="text-xs uppercase tracking-wide text-neutral-400">Video File</label>
          <input type="file" accept="video/*" {...register('video')} className="text-sm text-neutral-200" />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-wide text-neutral-400">Title</label>
            <input
              type="text"
              {...register('title')}
              className="w-full rounded-lg border border-neutral-700 bg-neutral-950 p-3 text-sm text-white focus:border-red-500 focus:outline-none"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-wide text-neutral-400">Duration (seconds)</label>
            <input
              type="number"
              {...register('duration')}
              className="w-full rounded-lg border border-neutral-700 bg-neutral-950 p-3 text-sm text-white focus:border-red-500 focus:outline-none"
            />
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-xs uppercase tracking-wide text-neutral-400">Description</label>
          <textarea
            {...register('description')}
            className="h-32 w-full rounded-lg border border-neutral-700 bg-neutral-950 p-3 text-sm text-white focus:border-red-500 focus:outline-none"
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs uppercase tracking-wide text-neutral-400">Tags (comma separated)</label>
          <input
            type="text"
            {...register('tags')}
            className="w-full rounded-lg border border-neutral-700 bg-neutral-950 p-3 text-sm text-white focus:border-red-500 focus:outline-none"
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs uppercase tracking-wide text-neutral-400">Thumbnail</label>
          <input type="file" accept="image/*" {...register('thumbnail')} className="text-sm text-neutral-200" />
        </div>
        {error && <p className="rounded-lg bg-red-900/40 p-3 text-xs text-red-300">{error}</p>}
        {message && <p className="rounded-lg bg-green-900/30 p-3 text-xs text-green-200">{message}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-red-600 py-3 text-sm font-semibold uppercase tracking-wide text-white hover:bg-red-500 disabled:opacity-60"
        >
          {loading ? 'Uploading…' : 'Upload video'}
        </button>
      </form>
    </div>
  );
}
