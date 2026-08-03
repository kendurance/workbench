package solution

import (
	"math/rand"
	"testing"
)

func TestClampsLeftEdgeWhenRepeatIsOutsideWindow(t *testing.T) {
	// The case that broke the naive jump. Keep it first.
	if got := LengthOfLongestSubstring("abba"); got != 2 {
		t.Fatalf("LengthOfLongestSubstring(%q) = %d, want 2", "abba", got)
	}
}

func TestStandardCases(t *testing.T) {
	cases := []struct {
		name string
		in   string
		want int
	}{
		{"repeating blocks", "abcabcbb", 3},
		{"all same", "bbbbb", 1},
		{"substring not subsequence", "pwwkew", 3},
		{"empty", "", 0},
		{"single", "a", 1},
		{"already unique", "abcdef", 6},
		{"spaces and symbols", "a b!a", 4},
		{"multi-byte counts as one", "aébcé", 4},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			if got := LengthOfLongestSubstring(tc.in); got != tc.want {
				t.Errorf("LengthOfLongestSubstring(%q) = %d, want %d", tc.in, got, tc.want)
			}
		})
	}
}

// brute is the O(n^2) reference implementation the window is checked against.
func brute(s string) int {
	runes := []rune(s)
	best := 0

	for i := range runes {
		seen := make(map[rune]bool)
		for j := i; j < len(runes); j++ {
			if seen[runes[j]] {
				break
			}
			seen[runes[j]] = true
			if size := j - i + 1; size > best {
				best = size
			}
		}
	}

	return best
}

func TestMatchesBruteForceOnRandomInput(t *testing.T) {
	rng := rand.New(rand.NewSource(1337))
	alphabet := []rune("abcd")

	for trial := 0; trial < 200; trial++ {
		buf := make([]rune, rng.Intn(12))
		for i := range buf {
			buf[i] = alphabet[rng.Intn(len(alphabet))]
		}
		s := string(buf)

		if got, want := LengthOfLongestSubstring(s), brute(s); got != want {
			t.Fatalf("LengthOfLongestSubstring(%q) = %d, want %d", s, got, want)
		}
	}
}
