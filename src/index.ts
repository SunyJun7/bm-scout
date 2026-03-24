import 'dotenv/config';
import { researcher } from './agents/researcher';
import { validator } from './agents/validator';
import { readHistory, appendRejected } from './memory/history';
import { writeReport } from './output/report';

async function run() {
  console.log('=== BM Scout ===\n');

  // Load rejected history so we don't repeat
  const history = await readHistory();

  // Phase 1: Research — Haiku
  console.log('[1/3] Researching trends (Haiku)...');
  const candidates = await researcher(history);
  console.log(`      ${candidates.length} candidates generated\n`);

  if (candidates.length === 0) {
    console.log('No candidates found. Check API keys.');
    process.exit(1);
  }

  // Phase 2: Validate — Sonnet
  console.log('[2/3] Validating each candidate (Sonnet)...');
  const passed = [];

  for (const candidate of candidates) {
    process.stdout.write(`      ${candidate.title} ... `);
    const result = await validator(candidate);

    if (result.pass) {
      console.log(`✅ ${result.score}/10`);
      passed.push(result);
    } else {
      console.log(`❌ ${result.score}/10 — ${result.reason}`);
      await appendRejected(candidate, result.reason);
    }
  }

  // Phase 3: Report
  console.log(`\n[3/3] Writing report...`);
  const reportPath = await writeReport(passed);

  console.log(`\n=== Done ===`);
  console.log(`Passed: ${passed.length} / ${candidates.length}`);
  console.log(`Report: ${reportPath}\n`);
}

run().catch((err) => {
  console.error('Fatal:', err);
  process.exit(1);
});
