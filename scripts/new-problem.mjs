#!/usr/bin/env node
/**
 * Scaffolds a new problem directory so the naming rules stay consistent.
 *
 *   pnpm new "Longest Substring Without Repeating Characters"
 *   pnpm new "Two Sum" --langs ts,py --difficulty easy --patterns hash-map
 *   pnpm new "Two Sum" --source https://leetcode.com/problems/two-sum/
 *
 * Python module names are derived from the slug rather than being a flat
 * `solution.py` in every directory. Two modules with the same name on sys.path
 * collide in sys.modules and the second import silently returns the first
 * problem's code. TS and Go resolve by path, so they use `solution` freely.
 */

import { mkdir, writeFile, access } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const KNOWN_LANGUAGES = ['ts', 'py', 'go'];

function parseArgs(argv) {
  const positional = [];
  const flags = {};

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith('--')) {
      flags[arg.slice(2)] = argv[i + 1] ?? '';
      i++;
    } else {
      positional.push(arg);
    }
  }

  return { positional, flags };
}

const slugify = (text) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const exists = (path) =>
  access(path).then(
    () => true,
    () => false,
  );

const TEMPLATES = {
  ts: (slug) => [
    {
      name: 'solution.ts',
      body: `export function solve(input: string): number {\n  throw new Error('not implemented');\n}\n`,
    },
    {
      name: 'solution.test.ts',
      body:
        `import { describe, expect, it } from 'vitest';\n` +
        `import { solve } from './solution';\n\n` +
        `describe('${slug}', () => {\n` +
        `  it.todo('handles the example from the prompt');\n\n` +
        `  it.todo('handles the edge case that broke the first attempt');\n` +
        `});\n`,
    },
  ],
  py: (slug, snake) => [
    {
      name: `${snake}.py`,
      body: `def solve(value: str) -> int:\n    raise NotImplementedError\n`,
    },
    {
      name: `test_${snake}.py`,
      body:
        `import pytest\n\n` +
        `from ${snake} import solve\n\n\n` +
        `@pytest.mark.skip(reason="not implemented")\n` +
        `def test_example_from_the_prompt() -> None:\n` +
        `    assert solve("") == 0\n`,
    },
  ],
  go: () => [
    {
      name: 'solution.go',
      body: `package solution\n\n// Solve is the entry point for this problem.\nfunc Solve(s string) int {\n\tpanic("not implemented")\n}\n`,
    },
    {
      name: 'solution_test.go',
      body:
        `package solution\n\n` +
        `import "testing"\n\n` +
        `func TestExampleFromThePrompt(t *testing.T) {\n` +
        `\tt.Skip("not implemented")\n` +
        `}\n`,
    },
  ],
};

function readme({ title, difficulty, patterns, source }) {
  const patternList = patterns.length ? `[${patterns.join(', ')}]` : '[]';
  const today = new Date().toISOString().slice(0, 10);

  return `---
title: ${title}
difficulty: ${difficulty}
patterns: ${patternList}
source: ${source}
solved: ${today}
---

# ${title}

Restate the problem in your own words in two or three lines. Do not paste the
original text — link to the source above instead.

## Where I started

What was the first approach, and what made it inadequate?

## The bug that cost me the most time

The wrong version, why it looked right, and the input that exposed it. This is
the part worth writing down. Add that input as the first test case.

## Complexity

- **Time** O(?) — why
- **Space** O(?) — why

## Notes per language

- **TypeScript** —
`;
}

async function main() {
  const { positional, flags } = parseArgs(process.argv.slice(2));
  const title = positional.join(' ').trim();

  if (!title) {
    console.error('Usage: pnpm new "Problem Title" [--langs ts,py,go] [--difficulty medium]');
    console.error('                              [--patterns sliding-window,hash-map] [--source URL]');
    process.exit(1);
  }

  const slug = slugify(title);
  const snake = slug.replace(/-/g, '_');
  const languages = (flags.langs ?? 'ts,py')
    .split(',')
    .map((lang) => lang.trim().toLowerCase())
    .filter(Boolean);

  const unknown = languages.filter((lang) => !KNOWN_LANGUAGES.includes(lang));
  if (unknown.length) {
    console.error(`Unknown language(s): ${unknown.join(', ')}. Known: ${KNOWN_LANGUAGES.join(', ')}`);
    process.exit(1);
  }

  const problemDir = join(ROOT, 'dsa', slug);
  if (await exists(problemDir)) {
    console.error(`dsa/${slug}/ already exists. Add a language directory by hand, or pick a new title.`);
    process.exit(1);
  }

  await mkdir(problemDir, { recursive: true });
  await writeFile(
    join(problemDir, 'README.md'),
    readme({
      title,
      difficulty: (flags.difficulty ?? 'medium').toLowerCase(),
      patterns: (flags.patterns ?? '').split(',').map((p) => p.trim()).filter(Boolean),
      source: flags.source ?? '',
    }),
  );

  for (const lang of languages) {
    const langDir = join(problemDir, lang);
    await mkdir(langDir, { recursive: true });
    for (const file of TEMPLATES[lang](slug, snake)) {
      await writeFile(join(langDir, file.name), file.body);
    }
  }

  console.log(`Created dsa/${slug}/ with ${languages.join(', ')}.`);
  console.log('Next: write the failing test first, then run `pnpm test` / `pnpm test:py` / `pnpm test:go`.');
  console.log('When the writeup is done, run `pnpm index` to refresh the README table.');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
