import random

import pytest

from longest_substring_without_repeating_characters import (
    length_of_longest_substring,
)


def test_clamps_left_edge_when_repeat_is_outside_window() -> None:
    # The case that broke the naive jump. Keep it first.
    assert length_of_longest_substring("abba") == 2


@pytest.mark.parametrize(
    ("text", "expected"),
    [
        ("abcabcbb", 3),
        ("bbbbb", 1),
        ("pwwkew", 3),
        ("", 0),
        ("a", 1),
        ("abcdef", 6),
        ("a b!a", 4),
    ],
)
def test_standard_cases(text: str, expected: int) -> None:
    assert length_of_longest_substring(text) == expected


def test_counts_multibyte_characters_as_one_position() -> None:
    # 5 characters, but 6 bytes in UTF-8. Byte-wise iteration gets this wrong.
    assert length_of_longest_substring("aébcé") == 4


def _brute(s: str) -> int:
    best = 0
    for i in range(len(s)):
        seen: set[str] = set()
        for j in range(i, len(s)):
            if s[j] in seen:
                break
            seen.add(s[j])
            best = max(best, j - i + 1)
    return best


def test_matches_brute_force_on_random_input() -> None:
    rng = random.Random(1337)
    for _ in range(200):
        s = "".join(rng.choice("abcd") for _ in range(rng.randrange(12)))
        assert length_of_longest_substring(s) == _brute(s), f"failed on {s!r}"
