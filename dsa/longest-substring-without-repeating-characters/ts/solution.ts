/**
 * Length of the longest substring with no repeated characters.
 *
 * Sliding window. `lastSeen` records the most recent index of every character
 * in the whole string, so the left edge must be clamped with Math.max — see the
 * README for the "abba" walkthrough.
 *
 * Time O(n), space O(min(n, alphabet)).
 */
export function lengthOfLongestSubstring(s: string): number {
  const lastSeen = new Map<string, number>();
  let left = 0;
  let best = 0;

  for (let right = 0; right < s.length; right++) {
    const char = s[right] as string;
    const prev = lastSeen.get(char);

    if (prev !== undefined) {
      left = Math.max(left, prev + 1);
    }

    lastSeen.set(char, right);
    best = Math.max(best, right - left + 1);
  }

  return best;
}
