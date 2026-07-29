import type { MetadataRoute } from 'next';
import { createClient } from '@/lib/supabase/server';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  const supabase = createClient();

  const [{ data: videos }, { data: profiles }] = await Promise.all([
    supabase.from('videos').select('id, created_at').eq('is_public', true).eq('status', 'ready').limit(5000),
    supabase.from('profiles').select('handle, created_at').limit(5000),
  ]);

  const staticRoutes = ['', '/trending', '/shorts', '/search', '/login', '/signup'].map((path) => ({
    url: `${siteUrl}${path}`,
    lastModified: new Date(),
  }));

  const videoRoutes = (videos ?? []).map((v) => ({
    url: `${siteUrl}/watch/${v.id}`,
    lastModified: new Date(v.created_at),
  }));

  const channelRoutes = (profiles ?? []).map((p) => ({
    url: `${siteUrl}/channel/${p.handle}`,
    lastModified: new Date(p.created_at),
  }));

  return [...staticRoutes, ...videoRoutes, ...channelRoutes];
}
