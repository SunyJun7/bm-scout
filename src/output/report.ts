import fs from 'fs/promises';
import path from 'path';
import { ValidationResult } from '../agents/validator';

const REPORTS_DIR = path.resolve(__dirname, '../../reports');

export async function writeReport(results: ValidationResult[]): Promise<string> {
  const date = new Date().toISOString().split('T')[0];
  const filename = `${date}.md`;
  const filepath = path.join(REPORTS_DIR, filename);

  if (results.length === 0) {
    const content = `# BM Scout Report — ${date}\n\n> No BMs passed validation this run. History updated.\n`;
    await fs.writeFile(filepath, content, 'utf-8');
    return filepath;
  }

  const sections = results
    .sort((a, b) => b.score - a.score)
    .map(
      (r, i) => `
## ${i + 1}. ${r.candidate.title} (Score: ${r.score}/10)

**Problem:** ${r.candidate.problem}

**Solution:** ${r.candidate.solution}

**Target User:** ${r.candidate.targetUser}

**Revenue Model:** ${r.candidate.revenueModel}

**Market Signal:** ${r.candidate.marketSignal}

**Killer Question:** ${r.killerQuestion}

**Why It Survives:** ${r.survivorInsight ?? '—'}

---`
    )
    .join('\n');

  const content = `# BM Scout Report — ${date}

> ${results.length} BM(s) passed validation. Review and approve to trigger pipeline.

${sections}

## Next Step

Pick one and run:
\`\`\`
npm run pipeline -- "<title>"
\`\`\`
`;

  await fs.writeFile(filepath, content, 'utf-8');
  return filepath;
}
