'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home, TrendingUp, Clapperboard, Users, ListVideo, History, Radio, LayoutDashboard, ShieldCheck,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const primaryLinks = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/trending', label: 'Trending', icon: TrendingUp },
  { href: '/shorts', label: 'Shorts', icon: Clapperboard },
];

const personalLinks = [
  { href: '/subscriptions', label: 'Subscriptions', icon: Users },
  { href: '/library', label: 'Library', icon: ListVideo },
  { href: '/history', label: 'History', icon: History },
];

const creatorLinks = [
  { href: '/live/create', label: 'Go live', icon: Radio },
  { href: '/dashboard', label: 'Creator studio', icon: LayoutDashboard },
];

function LinkGroup({ links, pathname }: { links: typeof primaryLinks; pathname: string }) {
  return (
    <nav className="flex flex-col gap-1">
      {links.map(({ href, label, icon: Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              'flex items-center gap-4 rounded-lg px-3 py-2 text-sm transition-colors',
              active
                ? 'bg-black/5 dark:bg-white/10 font-medium'
                : 'hover:bg-black/5 dark:hover:bg-white/5 text-ink/80 dark:text-paper/80'
            )}
          >
            <Icon size={19} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export function Sidebar({ isAdmin, forceVisible = false }: { isAdmin: boolean; forceVisible?: boolean }) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        'flex-col w-60 shrink-0 overflow-y-auto px-3 py-4 border-r border-border-light dark:border-border',
        forceVisible ? 'flex w-full h-full' : 'hidden lg:flex h-[calc(100dvh-3.5rem)] sticky top-14'
      )}
    >
      <LinkGroup links={primaryLinks} pathname={pathname} />
      <hr className="my-3 border-border-light dark:border-border" />
      <LinkGroup links={personalLinks} pathname={pathname} />
      <hr className="my-3 border-border-light dark:border-border" />
      <LinkGroup links={creatorLinks} pathname={pathname} />
      {isAdmin && (
        <>
          <hr className="my-3 border-border-light dark:border-border" />
          <Link
            href="/admin"
            className={cn(
              'flex items-center gap-4 rounded-lg px-3 py-2 text-sm transition-colors',
              pathname === '/admin' ? 'bg-black/5 dark:bg-white/10 font-medium' : 'hover:bg-black/5 dark:hover:bg-white/5'
            )}
          >
            <ShieldCheck size={19} />
            Admin
          </Link>
        </>
      )}
    </aside>
  );
}
