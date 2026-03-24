import Anthropic from '@anthropic-ai/sdk';
import { BmCandidate } from './researcher';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const MODEL = process.env.VALIDATOR_MODEL || 'claude-sonnet-4-6';

export interface ValidationResult {
  candidate: BmCandidate;
  pass: boolean;
  reason: string;
  score: number; // 0–10
  killerQuestion: string;
  survivorInsight?: string;
}

export async function validator(candidate: BmCandidate): Promise<ValidationResult> {
  const prompt = `You are a brutal but fair BM critic. Your job is to kill bad ideas fast and protect only the ones that can genuinely make money for a solo developer shipping with vibe coding.

## Candidate BM
- Title: ${candidate.title}
- Problem: ${candidate.problem}
- Solution: ${candidate.solution}
- Target User: ${candidate.targetUser}
- Revenue Model: ${candidate.revenueModel}
- Market Signal: ${candidate.marketSignal}

## Evaluation Framework

### Step 1 — Kill Checks (instant FAIL if any is true)
- Can the target user already solve this for free?
- Is the TAM so small it can never hit $1K MRR?
- Does this require trust/network effects that a solo dev can't bootstrap?
- Is vibe coding fundamentally unable to build the core value?

### Step 2 — Stress Test (if it survived Step 1)
- Who specifically opens their wallet and why RIGHT NOW?
- What does the first paying customer look like?
- What's the one thing that kills this in 6 months?

### Step 3 — Verdict
Score 0–10 (7+ = PASS).

Respond ONLY with valid JSON:
{
  "pass": true | false,
  "score": 0–10,
  "reason": "One crisp sentence explaining pass or fail",
  "killerQuestion": "The single hardest question this BM must answer",
  "survivorInsight": "Only if pass=true: what makes this genuinely defensible"
}`;

  const msg = await client.messages.create({
    model: MODEL,
    max_tokens: 512,
    messages: [{ role: 'user', content: prompt }],
  });

  const text = msg.content[0].type === 'text' ? msg.content[0].text : '';

  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON found');
    const parsed = JSON.parse(jsonMatch[0]) as Omit<ValidationResult, 'candidate'>;
    return { candidate, ...parsed };
  } catch {
    return {
      candidate,
      pass: false,
      score: 0,
      reason: 'Validator parse error',
      killerQuestion: 'N/A',
    };
  }
}
