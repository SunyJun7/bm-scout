import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const MODEL = process.env.RESEARCHER_MODEL || 'claude-haiku-4-5-20251001';
const CANDIDATES = parseInt(process.env.CANDIDATES_PER_RUN || '8');

export interface BmCandidate {
  title: string;
  problem: string;
  solution: string;
  targetUser: string;
  revenueModel: string;
  marketSignal: string;
}

async function searchWeb(query: string): Promise<string> {
  const res = await fetch(
    `https://api.search.brave.com/res/v1/web/search?q=${encodeURIComponent(query)}&count=5`,
    {
      headers: {
        Accept: 'application/json',
        'Accept-Encoding': 'gzip',
        'X-Subscription-Token': process.env.BRAVE_SEARCH_API_KEY!,
      },
    }
  );
  if (!res.ok) return '';
  const data = await res.json() as { web?: { results?: { title: string; description: string }[] } };
  return (
    data.web?.results
      ?.map((r) => `- ${r.title}: ${r.description}`)
      .join('\n') ?? ''
  );
}

const SEARCH_QUERIES = [
  'developer tools startup 2026 market gap',
  'vibe coding AI tools unmet needs 2026',
  'indie hacker saas opportunities 2026',
  'AI native app developer pain points',
  'Korean developer tools market 2026',
];

export async function researcher(rejectedHistory: string): Promise<BmCandidate[]> {
  // Step 1: Gather raw signals with web search
  const searchResults = await Promise.all(
    SEARCH_QUERIES.map((q) => searchWeb(q))
  );
  const rawSignals = searchResults.filter(Boolean).join('\n\n');

  // Step 2: Haiku analyzes signals and generates candidates
  const prompt = `You are a sharp business model scout for a solo developer with strong dev+design skills who uses vibe coding (AI-assisted development) to ship products quickly.

## Market Signals (from web search)
${rawSignals || '(no search results — use your knowledge of 2026 trends)'}

## Previously Rejected BMs (do NOT propose these again)
${rejectedHistory || '(none yet)'}

## Your Task
Generate exactly ${CANDIDATES} BM candidates. Each must be:
1. Buildable by 1 person with vibe coding in 3–4 weeks
2. Have clear willingness to pay (not "nice to have")
3. Target a specific, reachable audience
4. NOT already covered by obvious tools

Respond ONLY with valid JSON array:
[
  {
    "title": "Short product name",
    "problem": "Specific pain in 1 sentence",
    "solution": "What you build in 1 sentence",
    "targetUser": "Who exactly pays",
    "revenueModel": "How money flows (price + model)",
    "marketSignal": "Evidence this need exists right now"
  }
]`;

  const msg = await client.messages.create({
    model: MODEL,
    max_tokens: 2048,
    messages: [{ role: 'user', content: prompt }],
  });

  const text = msg.content[0].type === 'text' ? msg.content[0].text : '';

  try {
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) throw new Error('No JSON array found');
    return JSON.parse(jsonMatch[0]) as BmCandidate[];
  } catch {
    console.error('Researcher parse error:', text.slice(0, 300));
    return [];
  }
}
