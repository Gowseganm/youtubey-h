'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
import type { Profile } from '@/types/database';

export function AppShell({ children }: { children: React.ReactNode }) {
  const supabase = createClient();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        if (active) setProfile(null);
        return;
      }
      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      if (active) setProfile(data as Profile | null);
    }

    loadProfile();
    const { data: sub } = supabase.auth.onAuthStateChange(() => loadProfile());
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar profile={profile} onMenuClick={() => setMobileOpen((v) => !v)} />
      <div className="flex flex-1">
        <Sidebar isAdmin={!!profile?.is_admin} />
        {mobileOpen && (
          <div className="lg:hidden fixed inset-0 z-30 top-14 bg-paper dark:bg-ink">
            <Sidebar isAdmin={!!profile?.is_admin} forceVisible />
          </div>
        )}
        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
}
