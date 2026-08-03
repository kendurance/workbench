# Kips' Workbench

A working space for interface engineering, API work, and algorithm practice.
Everything here runs, and everything here is tested.

**[Component gallery →](https://kendurance.github.io/workbench/)** · live, interactive
**[API docs →](https://workbench-api.fly.dev/docs)** · OpenAPI, hosted

---

## What's in here

| Directory   | What it is                                                            |
| ----------- | --------------------------------------------------------------------- |
| `frontend/` | React + TypeScript components, each one built from scratch. Deployed.  |
| `api/`      | FastAPI service the gallery reads from — real pagination and filtering. |
| `dsa/`      | Algorithm problems, solved in more than one language, with writeups.   |
| `scripts/`  | Repo tooling: problem scaffolder, index generator.                     |

The gallery and the API are connected on purpose. The data-table and
infinite-scroll components query the live service rather than a fixture, so the
loading, error, and empty states in the UI are the real ones.

## Running it

```bash
pnpm install
pnpm dev          # gallery at localhost:5173

pnpm test         # TypeScript solutions (vitest)
pnpm test:py      # Python solutions (pytest)
pnpm test:go      # Go solutions

pnpm new "Two Sum" --langs ts,py --difficulty easy --patterns hash-map
pnpm index        # rebuild the table below from each problem's frontmatter
```

The API runs separately — see [`api/README.md`](api/README.md).

## How the DSA half is organised

One directory per problem, one subdirectory per language:

```
dsa/longest-substring-without-repeating-characters/
├── README.md   ← the writeup, plus frontmatter the index reads
├── ts/         solution.ts · solution.test.ts
├── py/         longest_substring_without_repeating_characters.py · test_…py
└── go/         solution.go · solution_test.go
```

Problem first, language second, so the writeup lives in one place and solving
something a second way is additive rather than a fork. Patterns are tags in the
frontmatter rather than folders — reclassifying a problem should be a one-line
edit, not a directory move.

Python files carry the full slug because two modules named `solution` on
`sys.path` collide in `sys.modules`, and the second import silently returns the
first problem's code. TypeScript and Go resolve by path, so they don't have that
problem.

Every writeup has a section for the bug that cost the most time. That section is
the reason the notes exist.

<!-- INDEX:START -->

**1 problem** · 1 TS · 1 PY · 1 GO

| Problem | Difficulty | Patterns | Solved in |
| --- | --- | --- | --- |
| [Longest Substring Without Repeating Characters](dsa/longest-substring-without-repeating-characters/) · [source](https://leetcode.com/problems/longest-substring-without-repeating-characters/) | medium | `sliding-window` `hash-map` | TS · PY · GO |

<!-- INDEX:END -->

---

Solutions are mine; problem statements are not reproduced here — each entry links
to its source. No employer take-homes or interview material appears in this
repository.
