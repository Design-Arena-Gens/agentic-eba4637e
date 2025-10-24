"use client";

import { useEffect, useState } from 'react';
import apiClient from '../../../lib/api-client';
import type { User } from '../../../types';
import { useAuth } from '../../../hooks/useAuth';

interface Subscription {
  status: string;
  expiresAt?: string;
}

export default function PremiumPage() {
  const { user, refreshProfile } = useAuth();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      try {
        const { data } = await apiClient.get('/payments/subscription');
        setSubscription(data.subscription);
      } catch (error) {
        console.error(error);
      }
    };
    load();
  }, [user]);

  const handleUpgrade = async () => {
    setLoading(true);
    try {
      const { data } = await apiClient.post('/payments/checkout');
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (error) {
      console.error(error);
      setMessage('Unable to start checkout.');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    await refreshProfile();
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold text-white">Premium Membership</h1>
        <p className="text-sm text-neutral-400">
          Enjoy ad-free viewing, exclusive paid videos, and support your favorite creators.
        </p>
      </header>
      <section className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6">
        <h2 className="text-lg font-semibold text-white">Your status</h2>
        <p className="mt-1 text-sm text-neutral-400">
          {user?.isPremium ? 'You are a premium member. Thank you!' : 'You are currently on the free plan.'}
        </p>
        {subscription?.expiresAt && (
          <p className="mt-2 text-sm text-neutral-300">Expires on {new Date(subscription.expiresAt).toLocaleDateString()}</p>
        )}
        {message && <p className="mt-4 rounded bg-red-900/50 p-2 text-xs text-red-200">{message}</p>}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {!user?.isPremium && (
            <button
              onClick={handleUpgrade}
              disabled={loading}
              className="rounded-full bg-red-600 px-5 py-2 text-sm font-semibold uppercase tracking-wide text-white hover:bg-red-500 disabled:opacity-60"
            >
              {loading ? 'Processing…' : 'Upgrade now'}
            </button>
          )}
          <button
            onClick={handleRefresh}
            className="rounded-full border border-neutral-700 px-5 py-2 text-sm font-semibold text-neutral-200"
          >
            Refresh status
          </button>
        </div>
      </section>
      <section className="grid gap-4 md:grid-cols-3">
        {[{ title: 'Exclusive videos', description: 'Access paid content curated by creators.' }, { title: 'Support creators', description: 'Your membership helps fund new content.' }, { title: 'Priority support', description: 'Get help faster with premium support.' }].map((benefit) => (
          <div key={benefit.title} className="rounded-xl border border-neutral-800 bg-neutral-900 p-4">
            <h3 className="text-base font-semibold text-white">{benefit.title}</h3>
            <p className="mt-2 text-sm text-neutral-400">{benefit.description}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
