"use client";

import { useEffect, useState } from 'react';
import apiClient from '../../../lib/api-client';

interface AdminStats {
  totalUsers: number;
  totalVideos: number;
  premiumMembers: number;
}

export default function AdminPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await apiClient.get('/users/admin/stats');
        setStats(data.stats);
      } catch (err) {
        console.error(err);
        setError('Admin access required.');
      }
    };
    load();
  }, []);

  if (error) {
    return <p className="text-sm text-red-300">{error}</p>;
  }

  if (!stats) {
    return <p className="text-sm text-neutral-400">Loading dashboard…</p>;
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-white">Admin dashboard</h1>
        <p className="text-sm text-neutral-400">Monitor platform performance and manage content.</p>
      </header>
      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6">
          <h2 className="text-sm text-neutral-400">Total users</h2>
          <p className="mt-2 text-3xl font-bold text-white">{stats.totalUsers}</p>
        </div>
        <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6">
          <h2 className="text-sm text-neutral-400">Total videos</h2>
          <p className="mt-2 text-3xl font-bold text-white">{stats.totalVideos}</p>
        </div>
        <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6">
          <h2 className="text-sm text-neutral-400">Premium members</h2>
          <p className="mt-2 text-3xl font-bold text-white">{stats.premiumMembers}</p>
        </div>
      </section>
    </div>
  );
}
