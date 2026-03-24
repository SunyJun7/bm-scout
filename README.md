# BM Scout

Autonomous business model scout agent. Researches market trends, generates BM candidates, self-validates, and saves survivors to a report.

## Flow

```
Haiku  → trend research + candidate generation
Sonnet → brutal validation + self-critique
         ↓ pass              ↓ fail
    reports/YYYY-MM-DD.md   memory/bm_history.md
```

## Setup

```bash
cp .env.example .env
# fill in ANTHROPIC_API_KEY and BRAVE_SEARCH_API_KEY
npm install
```

## Run

```bash
npm run scout
```

Report is saved to `reports/YYYY-MM-DD.md`. Review it, pick one, start the pipeline.

## Keys Needed

- `ANTHROPIC_API_KEY` — [console.anthropic.com](https://console.anthropic.com)
- `BRAVE_SEARCH_API_KEY` — [api.search.brave.com](https://api.search.brave.com) (free tier available)
