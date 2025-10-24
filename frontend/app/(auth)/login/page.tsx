"use client";

import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../hooks/useAuth';

interface FormValues {
  email: string;
  password: string;
}

export default function LoginPage() {
  const { register, handleSubmit } = useForm<FormValues>();
  const { login } = useAuth();
  const router = useRouter();
  const onSubmit = async (values: FormValues) => {
    await login(values.email, values.password);
    router.push('/');
  };

  return (
    <div className="w-full max-w-md rounded-2xl border border-neutral-800 bg-neutral-900 p-8 shadow-2xl">
      <h1 className="text-2xl font-bold text-white">Welcome back</h1>
      <p className="mt-2 text-sm text-neutral-400">Log in to continue streaming and managing your videos.</p>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
        <div className="space-y-2">
          <label className="text-xs uppercase tracking-wide text-neutral-400">Email</label>
          <input
            type="email"
            {...register('email')}
            className="w-full rounded-lg border border-neutral-700 bg-neutral-950 p-3 text-sm text-white focus:border-red-500 focus:outline-none"
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs uppercase tracking-wide text-neutral-400">Password</label>
          <input
            type="password"
            {...register('password')}
            className="w-full rounded-lg border border-neutral-700 bg-neutral-950 p-3 text-sm text-white focus:border-red-500 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="w-full rounded-full bg-red-600 py-3 text-sm font-semibold uppercase tracking-wide text-white hover:bg-red-500"
        >
          Log In
        </button>
      </form>
      <p className="mt-4 text-sm text-neutral-400">
        New to VidStream?{' '}
        <Link href="/signup" className="text-red-400 hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
