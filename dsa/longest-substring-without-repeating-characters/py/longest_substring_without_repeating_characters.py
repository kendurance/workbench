"""Length of the longest substring with no repeated characters.

Sliding window. ``last_seen`` records the most recent index of every character
in the whole string, so the left edge must be clamped with ``max`` -- see the
README for the "abba" walkthrough.

Time O(n), space O(min(n, alphabet)).
"""


def length_of_longest_substring(s: str) -> int:
    last_seen: dict[str, int] = {}
    left = 0
    best = 0

    for right, char in enumerate(s):
        # .get with -1 removes the "have I seen this" branch: an unseen
        # character yields left = max(left, 0), which is a no-op.
        left = max(left, last_seen.get(char, -1) + 1)
        last_seen[char] = right
        best = max(best, right - left + 1)

    return best
