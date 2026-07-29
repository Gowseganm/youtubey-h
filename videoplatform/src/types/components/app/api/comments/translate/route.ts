import { NextResponse } from 'next/server';
import { translateText } from '@/lib/translate';

export async function POST(request: Request) {
  const { text, targetLang } = await request.json();

  if (!text || !targetLang) {
    return NextResponse.json({ error: 'text and targetLang are required.' }, { status: 400 });
  }

  try {
    const result = await translateText(text, targetLang);
    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? 'Translation failed.' }, { status: 500 });
  }
}
