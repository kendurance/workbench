import { describe, expect, it } from 'vitest';
import { lengthOfLongestSubstring } from './solution';

describe('lengthOfLongestSubstring', () => {
  it('clamps the left edge when a repeat sits outside the window', () => {
    // The case that broke the naive jump. Keep it first.
    expect(lengthOfLongestSubstring('abba')).toBe(2);
  });

  it('handles the standard cases', () => {
    expect(lengthOfLongestSubstring('abcabcbb')).toBe(3);
    expect(lengthOfLongestSubstring('bbbbb')).toBe(1);
    expect(lengthOfLongestSubstring('pwwkew')).toBe(3);
  });

  it('handles empty and single-character input', () => {
    expect(lengthOfLongestSubstring('')).toBe(0);
    expect(lengthOfLongestSubstring('a')).toBe(1);
  });

  it('handles a string that is already all-unique', () => {
    expect(lengthOfLongestSubstring('abcdef')).toBe(6);
  });

  it('counts spaces and symbols as characters', () => {
    expect(lengthOfLongestSubstring('a b!a')).toBe(4);
  });

  it('matches brute force on random input', () => {
    const brute = (s: string): number => {
      let best = 0;
      for (let i = 0; i < s.length; i++) {
        const seen = new Set<string>();
        for (let j = i; j < s.length; j++) {
          if (seen.has(s[j] as string)) break;
          seen.add(s[j] as string);
          best = Math.max(best, j - i + 1);
        }
      }
      return best;
    };

    const alphabet = 'abcd';
    for (let trial = 0; trial < 200; trial++) {
      const len = Math.floor(Math.random() * 12);
      let s = '';
      for (let i = 0; i < len; i++) {
        s += alphabet[Math.floor(Math.random() * alphabet.length)];
      }
      expect(lengthOfLongestSubstring(s), `failed on ${JSON.stringify(s)}`).toBe(brute(s));
    }
  });
});
