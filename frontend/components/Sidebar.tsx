"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';

const links = [
  { href: '/', label: 'Home' },
  { href: '/trending', label: 'Trending' },
  { href: '/premium', label: 'Premium' },
  { href: '/subscriptions', label: 'Subscriptions' },
  { href: '/upload', label: 'Upload' },
  { href: '/admin', label: 'Admin' }
];

export const Sidebar = () => {
  const pathname = usePathname();

  return (
    <nav className="hidden w-60 flex-shrink-0 flex-col gap-2 border-r border-neutral-800 bg-neutral-950 p-4 lg:flex">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={clsx(
            'rounded-lg px-3 py-2 text-sm font-medium text-neutral-300 hover:bg-neutral-800 hover:text-white',
            pathname === link.href && 'bg-neutral-800 text-white'
          )}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
};
