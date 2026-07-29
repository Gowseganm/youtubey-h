'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/shared/Button';
import { Avatar } from '@/components/shared/Avatar';

export default function SettingsPage() {
  const supabase = createClient();
  const router = useRouter();
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      if (data) {
        setDisplayName(data.display_name);
        setBio(data.bio ?? '');
        setAvatarUrl(data.avatar_url);
      }
    })();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleAvatarChange(file: File) {
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch('/api/profile/avatar', { method: 'POST', body: formData });
    const data = await res.json();
    if (res.ok) setAvatarUrl(data.url);
    setUploading(false);
  }

  async function save() {
    setSaving(true);
    setSaved(false);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      await supabase.from('profiles').update({ display_name: displayName, bio, avatar_url: avatarUrl }).eq('id', user.id);
      setSaved(true);
    }
    setSaving(false);
  }

  async function signOut() {
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  }

  return (
    <div className="max-w-lg mx-auto p-6">
      <h1 className="font-display text-xl font-semibold mb-6">Settings</h1>

      <label className="flex items-center gap-4 mb-6 cursor-pointer w-fit">
        <Avatar src={avatarUrl} name={displayName || '?'} size={64} />
        <span className="text-sm text-teal font-medium">{uploading ? 'Uploading…' : 'Change avatar'}</span>
        <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleAvatarChange(e.target.files[0])} />
      </label>

      <div className="flex flex-col gap-3">
        <label className="text-sm">
          Display name
          <input value={displayName} onChange={(e) => setDisplayName(e.target.value)}
            className="mt-1 w-full border border-border-light dark:border-border rounded-lg bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-teal" />
        </label>
        <label className="text-sm">
          Bio
          <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3}
            className="mt-1 w-full border border-border-light dark:border-border rounded-lg bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-teal resize-none" />
        </label>

        <div className="flex items-center gap-3 mt-2">
          <Button onClick={save} loading={saving}>Save changes</Button>
          {saved && <span className="text-sm text-teal">Saved</span>}
        </div>

        <hr className="my-4 border-border-light dark:border-border" />
        <Button variant="secondary" onClick={signOut} className="w-fit">Sign out</Button>
      </div>
    </div>
  );
}
