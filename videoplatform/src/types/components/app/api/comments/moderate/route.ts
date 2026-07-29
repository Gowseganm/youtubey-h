import { NextResponse } from 'next/server';
import { moderateComment } from '@/lib/moderation';

export async function POST(request: Request) {
  const { text } = await request.json();

  if (!text || typeof text !== 'string') {
    return NextResponse.json({ error: 'text is required.' }, { status: 400 });
  }

  const result = await moderateComment(text);
  return NextResponse.json(result);
}
