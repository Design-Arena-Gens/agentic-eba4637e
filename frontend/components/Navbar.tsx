"use client";

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { SearchBar } from './SearchBar';
import { ThemeToggle } from './ThemeToggle';
import { NotificationBell } from './NotificationBell';
import { useAuth } from '../hooks/useAuth';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleSearch = (term: string) => {
    const params = new URLSearchParams({ q: term });
    router.push(`/?${params.toString()}`);
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-neutral-800 bg-neutral-950/80 px-6 py-4 backdrop-blur">
      <Link href="/" className="text-lg font-bold text-red-500">
        VidStream
      </Link>
      <SearchBar onSearch={handleSearch} />
      <div className="flex items-center gap-3">
        <ThemeToggle />
        <NotificationBell />
        {user ? (
          <div className="flex items-center gap-2">
            <span className="text-sm text-neutral-200">{user.name}</span>
            <button
              onClick={logout}
              className="rounded-full bg-red-600 px-3 py-1 text-xs font-semibold text-white hover:bg-red-500"
            >
              Logout
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link href="/login" className="rounded-full bg-red-600 px-3 py-1 text-xs font-semibold text-white">
              Log In
            </Link>
            <Link href="/signup" className="rounded-full border border-neutral-700 px-3 py-1 text-xs font-semibold text-neutral-200">
              Sign Up
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};
