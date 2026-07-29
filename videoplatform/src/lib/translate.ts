/**
 * Thin wrapper around the Google Cloud Translation API (v2, API-key auth —
 * no service account needed). Requires GOOGLE_TRANSLATE_API_KEY.
 * Docs: https://cloud.google.com/translate/docs/reference/rest/v2/translate
 */
export async function translateText(text: string, targetLang: string): Promise<{ translated: string; detectedSourceLang: string }> {
  const apiKey = process.env.GOOGLE_TRANSLATE_API_KEY;
  if (!apiKey) throw new Error('GOOGLE_TRANSLATE_API_KEY is not configured');

  const res = await fetch(`https://translation.googleapis.com/language/translate/v2?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ q: text, target: targetLang, format: 'text' }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Translation API error (${res.status}): ${body}`);
  }

  const data = await res.json();
  const result = data.data.translations[0];
  return {
    translated: result.translatedText,
    detectedSourceLang: result.detectedSourceLanguage ?? 'auto',
  };
}
