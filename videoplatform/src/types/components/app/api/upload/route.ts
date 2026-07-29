import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { uploadVideo } from '@/lib/cloudinary';

export const runtime = 'nodejs';
export const maxDuration = 300;

export async function POST(request: Request) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'You must be signed in to upload.' }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get('file') as File | null;
  const title = (formData.get('title') as string)?.trim();
  const description = ((formData.get('description') as string) ?? '').trim();
  const category = (formData.get('category') as string) ?? 'general';
  const isShort = formData.get('is_short') === 'true';
  const tagsRaw = (formData.get('tags') as string) ?? '';
  const tags = tagsRaw.split(',').map((t) => t.trim()).filter(Boolean);

  if (!file || !title) {
    return NextResponse.json({ error: 'A video file and title are required.' }, { status: 400 });
  }

  const MAX_BYTES = 2 * 1024 * 1024 * 1024; // 2GB
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: 'File is too large. Max size is 2GB.' }, { status: 413 });
  }
  if (!file.type.startsWith('video/')) {
    return NextResponse.json({ error: 'Only video files are supported.' }, { status: 415 });
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const uploaded = await uploadVideo(buffer);

    const { data: inserted, error } = await supabase
      .from('videos')
      .insert({
        owner_id: user.id,
        title,
        description,
        video_url: uploaded.secure_url,
        thumbnail_url: uploaded.thumbnail_url,
        duration_seconds: Math.round(uploaded.duration ?? 0),
        is_short: isShort,
        category,
        tags,
        status: 'ready',
      })
      .select('id')
      .single();

    if (error || !inserted) {
      return NextResponse.json({ error: error?.message ?? 'Failed to save video record.' }, { status: 500 });
    }

    return NextResponse.json({ videoId: inserted.id });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? 'Upload failed.' }, { status: 500 });
  }
}
