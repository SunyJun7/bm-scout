import fs from 'fs/promises';
import path from 'path';
import { BmCandidate } from '../agents/researcher';

const HISTORY_PATH = path.resolve(__dirname, '../../memory/bm_history.md');

export async function readHistory(): Promise<string> {
  try {
    return await fs.readFile(HISTORY_PATH, 'utf-8');
  } catch {
    return '';
  }
}

export async function appendRejected(candidate: BmCandidate, reason: string): Promise<void> {
  const entry = `\n## ❌ ${candidate.title}\n- **Reason:** ${reason}\n- **Problem:** ${candidate.problem}\n- **Target:** ${candidate.targetUser}\n- **Date:** ${new Date().toISOString().split('T')[0]}\n`;
  await fs.appendFile(HISTORY_PATH, entry, 'utf-8');
}
