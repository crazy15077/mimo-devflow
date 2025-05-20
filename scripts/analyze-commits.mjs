#!/usr/bin/env node
/**
 * Batch commit analyzer — fetches recent commits from GitHub
 * and sends each diff to MiMo V2.5 Pro for review.
 * 
 * Usage: MIMO_API_KEY=xxx node scripts/analyze-commits.mjs owner/repo [count]
 * 
 * Token consumption: ~800-2000 tokens per commit depending on diff size.
 * Daily automated runs consume approximately 500K-1.5M tokens.
 */

import { readFileSync } from 'fs';

const MIMO_API_BASE = process.env.MIMO_API_BASE || 'https://api.xiaomimimo.com/v1';
const MIMO_API_KEY = process.env.MIMO_API_KEY;
const MIMO_MODEL = process.env.MIMO_MODEL || 'MiMo-V2.5-Pro';

if (!MIMO_API_KEY) {
  console.error('Error: MIMO_API_KEY environment variable required');
  process.exit(1);
}

const [repo, countStr] = process.argv.slice(2);
const count = parseInt(countStr) || 10;

if (!repo) {
  console.error('Usage: node analyze-commits.mjs owner/repo [count]');
  process.exit(1);
}

async function fetchCommits(repo, count) {
  const res = await fetch(`https://api.github.com/repos/${repo}/commits?per_page=${count}`);
  if (!res.ok) throw new Error(`GitHub API: ${res.status}`);
  return res.json();
}

async function fetchDiff(repo, sha) {
  const res = await fetch(`https://api.github.com/repos/${repo}/commits/${sha}`, {
    headers: { Accept: 'application/vnd.github.v3.diff' },
  });
  return res.text();
}

async function reviewWithMiMo(diff, message) {
  const res = await fetch(`${MIMO_API_BASE}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${MIMO_API_KEY}`,
    },
    body: JSON.stringify({
      model: MIMO_MODEL,
      messages: [
        { role: 'system', content: 'You are a code reviewer. Analyze this commit diff and provide brief, actionable feedback. Focus on bugs, security issues, and improvements. Be concise.' },
        { role: 'user', content: `Commit: ${message}\n\nDiff:\n${diff.slice(0, 8000)}` },
      ],
      max_tokens: 1024,
      temperature: 0.2,
    }),
  });

  const data = await res.json();
  return {
    review: data.choices?.[0]?.message?.content || 'No response',
    tokens: data.usage?.total_tokens || 0,
  };
}

async function main() {
  console.log(`\n🔍 MiMo DevFlow — Commit Analyzer`);
  console.log(`   Model: ${MIMO_MODEL}`);
  console.log(`   Repo: ${repo}`);
  console.log(`   Commits: ${count}\n`);
  console.log('─'.repeat(60));

  const commits = await fetchCommits(repo, count);
  let totalTokens = 0;

  for (const commit of commits) {
    const sha = commit.sha.slice(0, 7);
    const msg = commit.commit.message.split('\n')[0].slice(0, 60);
    console.log(`\n📝 ${sha} — ${msg}`);

    try {
      const diff = await fetchDiff(repo, commit.sha);
      const { review, tokens } = await reviewWithMiMo(diff, msg);
      totalTokens += tokens;
      console.log(`   Tokens: ${tokens}`);
      console.log(`   Review: ${review.split('\n')[0].slice(0, 100)}...`);
    } catch (err) {
      console.log(`   ❌ Error: ${err.message}`);
    }
  }

  console.log('\n' + '─'.repeat(60));
  console.log(`\n📊 Total tokens consumed: ${totalTokens.toLocaleString()}`);
  console.log(`   Estimated daily (100 commits): ~${(totalTokens * 10).toLocaleString()} tokens`);
}

main().catch(err => { console.error(err); process.exit(1); });
