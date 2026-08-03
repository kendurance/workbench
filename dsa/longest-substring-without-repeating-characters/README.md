---
title: Longest Substring Without Repeating Characters
difficulty: medium
patterns: [sliding-window, hash-map]
source: https://leetcode.com/problems/longest-substring-without-repeating-characters/
solved: 2026-08-02
---

# Longest Substring Without Repeating Characters

Given a string, return the length of the longest substring that contains no
repeated characters. Substring means contiguous — `"pwke"` is a subsequence of
`"pwwkew"`, not a substring, so it doesn't count.

## Where I started

Brute force first, just to have something correct to test against: take every
start index, extend right while the characters stay unique, track the best
length. That's `O(n²)` time and it passes small inputs, but it re-scans the same
characters over and over.

The waste is the tell. If `s[i..j]` has no repeats, then every window inside it
also has no repeats — so there's no reason to ever move the left edge backward.
That's the signal for a sliding window.

## The bug that cost me the most time

First window version I wrote kept a map of `char -> last index seen`, and on a
repeat it jumped the left edge:

```ts
left = lastSeen.get(char)! + 1; // wrong
```

That's right for `"abcabcbb"` and wrong for `"abba"`. Walk it:

| step | char | window before | `lastSeen` | left after |
| ---- | ---- | ------------- | ---------- | ---------- |
| 0    | `a`  | `""`          | —          | 0          |
| 1    | `b`  | `"a"`         | —          | 0          |
| 2    | `b`  | `"ab"`        | `b -> 1`   | 2          |
| 3    | `a`  | `"b"`         | `a -> 0`   | **1** ❌   |

At step 3 the `a` at index 0 is already *outside* the window, but the map still
remembers it, so the jump drags `left` from 2 back to 1 and the window becomes
`"ba"` — which silently includes a character we'd already discarded. Answer comes
out 3 instead of 2.

The map is a record of the whole string, not of the current window. The left edge
can only ever move right, so the fix is to say so:

```ts
left = Math.max(left, lastSeen.get(char)! + 1);
```

Lesson I want to keep: when a pointer is supposed to be monotonic, clamp it
explicitly rather than trusting the data to behave. `"abba"` is now the first case
in every one of these test files.

## Complexity

- **Time** `O(n)` — each index is visited once by `right`, and `left` only moves
  forward, so it advances at most `n` times total across the whole run.
- **Space** `O(min(n, k))` where `k` is the alphabet size — the map holds at most
  one entry per distinct character.

## Notes per language

- **TypeScript** — `Map<string, number>`. Iterating the string by index rather
  than `for...of` because I need the position, and it keeps parity with the other
  two.
- **Python** — `dict` with `.get(ch, -1)`, which removes the "have I seen this"
  branch entirely.
- **Go** — ranged over `[]rune` instead of the raw string so a multi-byte
  character counts as one position. Ranging a `string` directly yields *byte*
  offsets, which would make the returned length wrong for non-ASCII input.
