#!/usr/bin/env node
/**
 * Rebuilds the problem index in the root README between the INDEX markers.
 *
 * Deliberately plain .mjs with no dependencies: it runs on a bare `node`, so it
 * can't break because of a toolchain change and CI doesn't need to install
 * anything to verify the index is current.
 *
 *   node scripts/gen-index.mjs          rewrite README.md
 *   node scripts/gen-index.mjs --check  exit 1 if README.md is stale
 */

import { readdir, readFile, writeFile, stat } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DSA_DIR = join(ROOT, 'dsa');
const README = join(ROOT, 'README.md');
const START = '<!-- INDEX:START -->';
const END = '<!-- INDEX:END -->';

/** Directory name -> display label. Add a language here and it shows up. */
const LANGUAGES = { ts: 'TS', py: 'PY', go: 'GO' };

const DIFFICULTY_ORDER = { easy: 0, medium: 1, hard: 2 };

/**
 * Minimal frontmatter reader. Supports `key: value` and `key: [a, b, c]`,
 * with optional surrounding quotes. That is the whole schema, so pulling in a
 * YAML dependency would cost more than it returns.
 */
function parseFrontmatter(source) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(source);
  if (!match) return null;

  const fields = {};
  for (const line of match[1].split(/\r?\n/)) {
    const pair = /^([A-Za-z_][\w-]*)\s*:\s*(.*)$/.exec(line.trim());
    if (!pair) continue;

    const [, key, rawValue] = pair;
    const value = rawValue.trim();

    if (value.startsWith('[') && value.endsWith(']')) {
      fields[key] = value
        .slice(1, -1)
        .split(',')
        .map((item) => item.trim().replace(/^["']|["']$/g, ''))
        .filter(Boolean);
    } else {
      fields[key] = value.replace(/^["']|["']$/g, '');
    }
  }
  return fields;
}

async function isDirectory(path) {
  try {
    return (await stat(path)).isDirectory();
  } catch {
    return false;
  }
}

/** A language counts as solved only if its directory has at least one file. */
async function solvedLanguages(problemDir) {
  const found = [];
  for (const dir of Object.keys(LANGUAGES)) {
    const path = join(problemDir, dir);
    if (!(await isDirectory(path))) continue;
    const files = await readdir(path);
    if (files.some((file) => !file.startsWith('.'))) found.push(dir);
  }
  return found;
}

async function collectProblems() {
  if (!(await isDirectory(DSA_DIR))) return [];

  const entries = await readdir(DSA_DIR, { withFileTypes: true });
  const problems = [];

  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name.startsWith('.')) continue;

    const problemDir = join(DSA_DIR, entry.name);
    let raw;
    try {
      raw = await readFile(join(problemDir, 'README.md'), 'utf8');
    } catch {
      console.warn(`  skipped ${entry.name}: no README.md`);
      continue;
    }

    const meta = parseFrontmatter(raw);
    if (!meta) {
      console.warn(`  skipped ${entry.name}: README.md has no frontmatter block`);
      continue;
    }

    problems.push({
      slug: entry.name,
      title: meta.title ?? entry.name,
      difficulty: (meta.difficulty ?? '').toLowerCase(),
      patterns: Array.isArray(meta.patterns) ? meta.patterns : [],
      source: meta.source ?? '',
      languages: await solvedLanguages(problemDir),
    });
  }

  return problems;
}

function renderTable(problems) {
  if (problems.length === 0) {
    return '_No problems yet. Run `pnpm new "Some Problem Title"` to add one._';
  }

  const sorted = [...problems].sort((a, b) => {
    const byDifficulty =
      (DIFFICULTY_ORDER[a.difficulty] ?? 9) - (DIFFICULTY_ORDER[b.difficulty] ?? 9);
    return byDifficulty !== 0 ? byDifficulty : a.title.localeCompare(b.title);
  });

  const counts = Object.keys(LANGUAGES).map((dir) => {
    const total = problems.filter((p) => p.languages.includes(dir)).length;
    return `${total} ${LANGUAGES[dir]}`;
  });

  const lines = [
    `**${problems.length} problem${problems.length === 1 ? '' : 's'}** · ${counts.join(' · ')}`,
    '',
    '| Problem | Difficulty | Patterns | Solved in |',
    '| --- | --- | --- | --- |',
  ];

  for (const problem of sorted) {
    const title = problem.source
      ? `[${problem.title}](dsa/${problem.slug}/) · [source](${problem.source})`
      : `[${problem.title}](dsa/${problem.slug}/)`;
    const patterns = problem.patterns.map((p) => `\`${p}\``).join(' ') || '—';
    const langs = problem.languages.map((dir) => LANGUAGES[dir]).join(' · ') || '—';
    const difficulty = problem.difficulty || '—';

    lines.push(`| ${title} | ${difficulty} | ${patterns} | ${langs} |`);
  }

  return lines.join('\n');
}

async function main() {
  const check = process.argv.includes('--check');
  const problems = await collectProblems();
  const table = renderTable(problems);

  const current = await readFile(README, 'utf8');
  const startAt = current.indexOf(START);
  const endAt = current.indexOf(END);

  if (startAt === -1 || endAt === -1 || endAt < startAt) {
    console.error(`README.md is missing the ${START} / ${END} markers.`);
    process.exit(1);
  }

  const next =
    current.slice(0, startAt + START.length) + '\n\n' + table + '\n\n' + current.slice(endAt);

  if (next === current) {
    console.log(`Index is current (${problems.length} problems).`);
    return;
  }

  if (check) {
    console.error('README.md index is stale. Run `pnpm index` and commit the result.');
    process.exit(1);
  }

  await writeFile(README, next);
  console.log(`Rewrote README.md index (${problems.length} problems).`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
