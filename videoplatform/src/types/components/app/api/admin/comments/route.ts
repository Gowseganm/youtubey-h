import { NextResponse } from 'next/server';
import { createClient, createAdminClient } from '@/lib/supabase/server';

async function requireAdmin() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from('profiles').select('is_admin').eq('id', user.id).single();
  return profile?.is_admin ? user : null;
}

export async function PATCH(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { commentId, action } = await request.json();
  if (!commentId || !['approve', 'reject'].includes(action)) {
    return NextResponse.json({ error: 'commentId and a valid action are required.' }, { status: 400 });
  }

  const adminClient = createAdminClient();

  if (action === 'approve') {
    await adminClient.from('comments').update({ is_flagged: false }).eq('id', commentId);
  } else {
    await adminClient.from('comments').delete().eq('id', commentId);
  }

  return NextResponse.json({ ok: true });
}
