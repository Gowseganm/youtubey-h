/**
 * Wraps Google's Perspective API (Jigsaw) to score a comment for toxicity,
 * insults, threats, and spam-like content before it's stored.
 * Enable "Perspective Comment Analyzer API" in Google Cloud console and set
 * PERSPECTIVE_API_KEY. Docs: https://developers.perspectiveapi.com/s/docs
 */

const FLAG_THRESHOLD = 0.75;

type ModerationResult = {
  score: number;
  isFlagged: boolean;
  attributes: Record<string, number>;
};

export async function moderateComment(text: string): Promise<ModerationResult> {
  const apiKey = process.env.PERSPECTIVE_API_KEY;

  // Fail safe: if moderation isn't configured, never block a working comment
  // section — just skip scoring rather than crash the request.
  if (!apiKey) {
    return { score: 0, isFlagged: false, attributes: {} };
  }

  const res = await fetch(
    `https://commentanalyzer.googleapis.com/v1alpha1/comments:analyze?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        comment: { text },
        languages: ['en'],
        requestedAttributes: {
          TOXICITY: {},
          SEVERE_TOXICITY: {},
          INSULT: {},
          THREAT: {},
          SPAM: {},
        },
      }),
    }
  );

  if (!res.ok) {
    // Don't let a moderation API outage block comment posting.
    return { score: 0, isFlagged: false, attributes: {} };
  }

  const data = await res.json();
  const attributes: Record<string, number> = {};
  let maxScore = 0;

  for (const [key, value] of Object.entries<any>(data.attributeScores ?? {})) {
    const score = value.summaryScore.value;
    attributes[key] = score;
    if (score > maxScore) maxScore = score;
  }

  return { score: maxScore, isFlagged: maxScore >= FLAG_THRESHOLD, attributes };
}
