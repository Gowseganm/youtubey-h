'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Bell, Menu, Search, Upload, Video, X } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { Avatar } from '@/components/shared/Avatar';
import type { Profile } from '@/types/database';

export function Navbar({ profile, onMenuClick }: { profile: Profile | null; onMenuClick: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
      setMobileSearchOpen(false);
    }
  }

  if (mobileSearchOpen) {
    return (
      <header className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b border-border-light dark:border-border bg-paper/95 dark:bg-ink/95 backdrop-blur px-4 md:hidden">
        <form onSubmit={handleSearch} className="flex flex-1">
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            type="search"
            placeholder="Search Viewport"
            className="flex-1 rounded-l-full border border-border-light dark:border-border bg-transparent px-4 py-1.5 text-sm focus:outline-none focus:border-teal"
          />
          <button type="submit" aria-label="Search" className="rounded-r-full border border-l-0 border-border-light dark:border-border px-4">
            <Search size={16} />
          </button>
        </form>
        <button onClick={() => setMobileSearchOpen(false)} aria-label="Close search" className="p-2">
          <X size={20} />
        </button>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-40 flex h-14 items-center gap-4 border-b border-border-light dark:border-border bg-paper/95 dark:bg-ink/95 backdrop-blur px-4">
      <button onClick={onMenuClick} aria-label="Open menu" className="lg:hidden p-2 -ml-2">
        <Menu size={20} />
      </button>

      <Link href="/" className="flex items-center gap-2 shrink-0">
        <Video className="text-signal" size={22} strokeWidth={2.5} />
        <span className="font-display font-semibold text-lg tracking-tight hidden sm:inline">Viewport</span>
      </Link>

      <form onSubmit={handleSearch} className="flex-1 max-w-2xl mx-auto hidden md:flex">
        <div className="flex w-full">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            type="search"
            placeholder="Search videos, channels, live streams"
            className="flex-1 rounded-l-full border border-border-light dark:border-border bg-transparent px-4 py-1.5 text-sm focus:outline-none focus:border-teal"
          />
          <button type="submit" aria-label="Search" className="rounded-r-full border border-l-0 border-border-light dark:border-border px-4 hover:bg-black/5 dark:hover:bg-white/10">
            <Search size={16} />
          </button>
        </div>
      </form>

      <button onClick={() => setMobileSearchOpen(true)} aria-label="Search" className="md:hidden p-2 ml-auto">
        <Search size={19} />
      </button>

      <div className="flex items-center gap-1 md:ml-auto shrink-0">
        <ThemeToggle />
        {profile ? (
          <>
            <Link href="/upload" aria-label="Upload video" className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10">
              <Upload size={19} />
            </Link>
            <Link href="/notifications" aria-label="Notifications" className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10">
              <Bell size={19} />
            </Link>
            <Link href={`/channel/${profile.handle}`} className="ml-1">
              <Avatar src={profile.avatar_url} name={profile.display_name} size={32} />
            </Link>
          </>
        ) : (
          <Link
            href="/login"
            className="ml-2 rounded-full border border-teal text-teal px-4 py-1.5 text-sm font-medium hover:bg-teal/10 transition-colors"
          >
            Sign in
          </Link>
        )}
      </div>
    </header>
  );
}
