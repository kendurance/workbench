// Package solution implements Longest Substring Without Repeating Characters.
package solution

// LengthOfLongestSubstring returns the length of the longest substring of s
// containing no repeated characters.
//
// Sliding window. lastSeen records the most recent index of every character in
// the whole string, so the left edge must be clamped -- see the README for the
// "abba" walkthrough.
//
// The input is converted to []rune so that a multi-byte character counts as a
// single position; ranging over a string directly yields byte offsets.
//
// Time O(n), space O(min(n, alphabet)).
func LengthOfLongestSubstring(s string) int {
	lastSeen := make(map[rune]int)
	left, best := 0, 0

	for right, char := range []rune(s) {
		if prev, seen := lastSeen[char]; seen && prev+1 > left {
			left = prev + 1
		}

		lastSeen[char] = right

		if size := right - left + 1; size > best {
			best = size
		}
	}

	return best
}
