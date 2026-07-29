'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/shared/Button';
import { Video } from 'lucide-react';

export default function SignupPage() {
  const supabase = createClient();
  const router = useRouter();

  const [displayName, setDisplayName] = useState('');
  const [handle, setHandle] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: displayName, handle: handle.toLowerCase().replace(/[^a-z0-9_]/g, '') },
        emailRedirectTo: `${window.location.origin}/callback`,
      },
    });

    setLoading(false);
    if (error) return setError(error.message);
    setSent(true);
  }

  async function handleGoogleSignup() {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/callback` },
    });
  }

  if (sent) {
    return (
      <div className="min-h-[calc(100dvh-3.5rem)] flex items-center justify-center px-4 text-center">
        <div>
          <h1 className="font-display text-xl font-semibold mb-2">Check your inbox</h1>
          <p className="text-sm text-ink/60 dark:text-paper/60">We sent a confirmation link to {email}.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100dvh-3.5rem)] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-6">
          <Video className="text-signal mb-2" size={32} />
          <h1 className="font-display text-xl font-semibold">Create your account</h1>
        </div>

        <button
          onClick={handleGoogleSignup}
          className="w-full flex items-center justify-center gap-2 border border-border-light dark:border-border rounded-full py-2.5 text-sm font-medium hover:bg-black/5 dark:hover:bg-white/5 mb-4"
        >
          Continue with Google
        </button>

        <div className="flex items-center gap-3 my-4">
          <div className="h-px flex-1 bg-border-light dark:bg-border" />
          <span className="text-xs text-ink/50 dark:text-paper/50">or</span>
          <div className="h-px flex-1 bg-border-light dark:bg-border" />
        </div>

        <form onSubmit={handleSignup} className="flex flex-col gap-3">
          <input required placeholder="Display name" value={displayName} onChange={(e) => setDisplayName(e.target.value)}
            className="border border-border-light dark:border-border rounded-lg bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-teal" />
          <input required placeholder="Handle (e.g. your_channel)" value={handle} onChange={(e) => setHandle(e.target.value)}
            className="border border-border-light dark:border-border rounded-lg bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-teal" />
          <input type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)}
            className="border border-border-light dark:border-border rounded-lg bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-teal" />
          <input type="password" required minLength={6} placeholder="Password (min. 6 characters)" value={password} onChange={(e) => setPassword(e.target.value)}
            className="border border-border-light dark:border-border rounded-lg bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-teal" />
          {error && <p className="text-sm text-signal">{error}</p>}
          <Button type="submit" loading={loading} className="w-full">Create account</Button>
        </form>

        <p className="text-sm text-center mt-6 text-ink/60 dark:text-paper/60">
          Already have an account? <Link href="/login" className="text-teal font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
