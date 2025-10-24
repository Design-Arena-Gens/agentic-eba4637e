"use client";

import { useState } from 'react';
import apiClient from '../lib/api-client';

interface Props {
  open: boolean;
  onClose: () => void;
}

export const PaymentModal = ({ open, onClose }: Props) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCheckout = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await apiClient.post('/payments/checkout');
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      console.error(err);
      setError('Unable to start checkout. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 px-4">
      <div className="w-full max-w-md rounded-2xl border border-neutral-800 bg-neutral-950 p-6 shadow-2xl">
        <h2 className="text-xl font-bold text-white">Go Premium</h2>
        <p className="mt-2 text-sm text-neutral-400">
          Unlock exclusive premium videos and support your favorite creators with a monthly membership.
        </p>
        {error && <p className="mt-3 rounded-lg bg-red-900/50 p-2 text-xs text-red-300">{error}</p>}
        <div className="mt-6 flex items-center justify-between">
          <button
            onClick={onClose}
            className="rounded-full border border-neutral-700 px-4 py-2 text-xs font-semibold text-neutral-200"
          >
            Maybe later
          </button>
          <button
            onClick={handleCheckout}
            disabled={loading}
            className="rounded-full bg-red-600 px-5 py-2 text-xs font-semibold uppercase tracking-wide text-white hover:bg-red-500 disabled:opacity-60"
          >
            {loading ? 'Loading…' : 'Upgrade now'}
          </button>
        </div>
      </div>
    </div>
  );
};
