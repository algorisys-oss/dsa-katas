---
id: sliding-window-variable-size
phase: 28
phase_title: Array Scanning Patterns
sequence: 3
title: Sliding Window — Variable Size
hints:
  - Expand the right pointer to grow the window, shrink the left pointer when the condition breaks
  - For "longest" problems, track the best valid window seen so far
  - For "shortest" problems, shrink as much as possible whenever the condition is met
---

## Description

In the previous tutorial you learned the fixed-size sliding window, where the window length never changes. Now we remove that constraint. A **variable-size sliding window** expands and shrinks dynamically as it scans across the array or string, adjusting its boundaries to satisfy some condition.

Think of it like a rubber band stretched along an array. You pull the right end to expand the band, adding elements into the window. The moment the window violates a rule — too many duplicates, a sum that exceeds a limit, a missing character — you release the left end, shrinking the band until the rule is satisfied again.

There are two core templates:

1. **Longest subarray/substring satisfying X** — Expand greedily; only shrink when forced. Track the maximum valid window length you have seen so far.
2. **Shortest subarray/substring satisfying X** — Expand until you first satisfy the condition, then shrink as aggressively as possible to find the minimum valid window.

These two templates, combined with a hash map or frequency counter, cover the vast majority of substring and subarray problems you will encounter in interviews and contests.

```
Template 1 — Longest                Template 2 — Shortest
─────────────────────               ─────────────────────
Expand right always                 Expand right always
  IF condition broken:                IF condition met:
    Shrink left until valid             Shrink left as much as possible
  Update best = max(best, len)          Update best = min(best, len)
```

## Pseudocode

### Longest Substring Without Repeating Characters

Given a string `s`, find the length of the longest substring with all unique characters. We use a hash set to track which characters are currently inside the window.

```
FUNCTION longestUniqueSubstring(s)
    seen ← empty set
    left ← 0
    best ← 0

    FOR right ← 0 TO length(s) - 1
        WHILE s[right] IS IN seen
            REMOVE s[left] FROM seen
            left ← left + 1
        ADD s[right] TO seen
        best ← max(best, right - left + 1)

    RETURN best
```

### Minimum Size Subarray Sum

Given an array of positive integers `nums` and a target `target`, find the shortest contiguous subarray whose sum is greater than or equal to `target`. If no such subarray exists, return 0.

```
FUNCTION minSubarrayLen(target, nums)
    left ← 0
    currentSum ← 0
    best ← INFINITY

    FOR right ← 0 TO length(nums) - 1
        currentSum ← currentSum + nums[right]

        WHILE currentSum >= target
            best ← min(best, right - left + 1)
            currentSum ← currentSum - nums[left]
            left ← left + 1

    IF best = INFINITY
        RETURN 0
    RETURN best
```

### Minimum Window Substring

Given strings `s` and `t`, find the smallest substring of `s` that contains every character of `t` (including duplicates). This is the hardest of the three. We maintain two frequency maps: one for `t` and one for the current window.

```
FUNCTION minWindowSubstring(s, t)
    IF length(s) < length(t)
        RETURN ""

    need ← frequency map of t
    have ← empty frequency map
    formed ← 0
    required ← number of distinct characters in t

    left ← 0
    bestLen ← INFINITY
    bestLeft ← 0

    FOR right ← 0 TO length(s) - 1
        char ← s[right]
        have[char] ← have[char] + 1

        IF char IS IN need AND have[char] = need[char]
            formed ← formed + 1

        WHILE formed = required
            windowLen ← right - left + 1
            IF windowLen < bestLen
                bestLen ← windowLen
                bestLeft ← left

            leftChar ← s[left]
            have[leftChar] ← have[leftChar] - 1
            IF leftChar IS IN need AND have[leftChar] < need[leftChar]
                formed ← formed - 1
            left ← left + 1

    IF bestLen = INFINITY
        RETURN ""
    RETURN substring(s, bestLeft, bestLeft + bestLen)
```

## JavaScript Implementation

```javascript
// --- 1. Longest Substring Without Repeating Characters ---
function lengthOfLongestSubstring(s) {
    const seen = new Set();
    let left = 0;
    let best = 0;

    for (let right = 0; right < s.length; right++) {
        // Shrink window until the duplicate is removed
        while (seen.has(s[right])) {
            seen.delete(s[left]);
            left++;
        }
        seen.add(s[right]);
        best = Math.max(best, right - left + 1);
    }

    return best;
}

// --- 2. Minimum Size Subarray Sum ---
function minSubArrayLen(target, nums) {
    let left = 0;
    let currentSum = 0;
    let best = Infinity;

    for (let right = 0; right < nums.length; right++) {
        currentSum += nums[right];

        // Shrink as much as possible while condition is met
        while (currentSum >= target) {
            best = Math.min(best, right - left + 1);
            currentSum -= nums[left];
            left++;
        }
    }

    return best === Infinity ? 0 : best;
}

// --- 3. Minimum Window Substring ---
function minWindow(s, t) {
    if (s.length < t.length) return "";

    // Build frequency map for t
    const need = new Map();
    for (const char of t) {
        need.set(char, (need.get(char) || 0) + 1);
    }

    const have = new Map();
    let formed = 0;            // how many distinct chars meet the required count
    const required = need.size; // how many distinct chars we need to match

    let left = 0;
    let bestLen = Infinity;
    let bestLeft = 0;

    for (let right = 0; right < s.length; right++) {
        const char = s[right];
        have.set(char, (have.get(char) || 0) + 1);

        // Check if this character's count now matches the requirement
        if (need.has(char) && have.get(char) === need.get(char)) {
            formed++;
        }

        // Shrink from the left as much as possible
        while (formed === required) {
            const windowLen = right - left + 1;
            if (windowLen < bestLen) {
                bestLen = windowLen;
                bestLeft = left;
            }

            const leftChar = s[left];
            have.set(leftChar, have.get(leftChar) - 1);
            if (need.has(leftChar) && have.get(leftChar) < need.get(leftChar)) {
                formed--;
            }
            left++;
        }
    }

    return bestLen === Infinity ? "" : s.slice(bestLeft, bestLeft + bestLen);
}

// --- Demo ---
console.log("=== Longest Substring Without Repeating ===");
console.log(lengthOfLongestSubstring("abcabcbb"));  // 3
console.log(lengthOfLongestSubstring("bbbbb"));      // 1
console.log(lengthOfLongestSubstring("pwwkew"));     // 3
console.log(lengthOfLongestSubstring(""));           // 0

console.log("\n=== Minimum Size Subarray Sum ===");
console.log(minSubArrayLen(7, [2, 3, 1, 2, 4, 3]));   // 2
console.log(minSubArrayLen(4, [1, 4, 4]));             // 1
console.log(minSubArrayLen(11, [1, 1, 1, 1, 1]));     // 0

console.log("\n=== Minimum Window Substring ===");
console.log(minWindow("ADOBECODEBANC", "ABC"));  // "BANC"
console.log(minWindow("a", "a"));                // "a"
console.log(minWindow("a", "aa"));               // ""

// Expected output:
// === Longest Substring Without Repeating ===
// 3
// 1
// 3
// 0
//
// === Minimum Size Subarray Sum ===
// 2
// 1
// 0
//
// === Minimum Window Substring ===
// BANC
// a
//
```

## C99 Implementation

```c
#include <stdio.h>
#include <string.h>
#include <limits.h>

/* ─── 1. Longest Substring Without Repeating Characters ─── */

int lengthOfLongestSubstring(const char *s) {
    /* Use a 256-entry array as a set for ASCII characters.
       seen[c] = 1 means character c is in the current window. */
    int seen[256];
    memset(seen, 0, sizeof(seen));

    int left = 0;
    int best = 0;
    int len = (int)strlen(s);

    for (int right = 0; right < len; right++) {
        unsigned char ch = (unsigned char)s[right];

        /* Shrink window until the duplicate is removed */
        while (seen[ch]) {
            seen[(unsigned char)s[left]] = 0;
            left++;
        }

        seen[ch] = 1;
        int windowLen = right - left + 1;
        if (windowLen > best) {
            best = windowLen;
        }
    }

    return best;
}

/* ─── 2. Minimum Size Subarray Sum ─── */

int minSubArrayLen(int target, const int *nums, int numsSize) {
    int left = 0;
    int currentSum = 0;
    int best = INT_MAX;

    for (int right = 0; right < numsSize; right++) {
        currentSum += nums[right];

        /* Shrink as much as possible while condition is met */
        while (currentSum >= target) {
            int windowLen = right - left + 1;
            if (windowLen < best) {
                best = windowLen;
            }
            currentSum -= nums[left];
            left++;
        }
    }

    return (best == INT_MAX) ? 0 : best;
}

/* ─── 3. Minimum Window Substring ─── */

void minWindow(const char *s, const char *t, char *result, int resultSize) {
    int sLen = (int)strlen(s);
    int tLen = (int)strlen(t);

    result[0] = '\0';

    if (sLen < tLen) return;

    /* Frequency maps: 256 entries cover all ASCII characters */
    int need[256];
    int have[256];
    memset(need, 0, sizeof(need));
    memset(have, 0, sizeof(have));

    /* Count how many distinct characters appear in t */
    int required = 0;
    for (int i = 0; i < tLen; i++) {
        unsigned char ch = (unsigned char)t[i];
        if (need[ch] == 0) {
            required++;
        }
        need[ch]++;
    }

    int formed = 0;
    int left = 0;
    int bestLen = INT_MAX;
    int bestLeft = 0;

    for (int right = 0; right < sLen; right++) {
        unsigned char ch = (unsigned char)s[right];
        have[ch]++;

        if (need[ch] > 0 && have[ch] == need[ch]) {
            formed++;
        }

        /* Shrink from the left as much as possible */
        while (formed == required) {
            int windowLen = right - left + 1;
            if (windowLen < bestLen) {
                bestLen = windowLen;
                bestLeft = left;
            }

            unsigned char leftChar = (unsigned char)s[left];
            have[leftChar]--;
            if (need[leftChar] > 0 && have[leftChar] < need[leftChar]) {
                formed--;
            }
            left++;
        }
    }

    if (bestLen == INT_MAX) return;

    /* Copy the result substring */
    if (bestLen >= resultSize) bestLen = resultSize - 1;
    strncpy(result, s + bestLeft, bestLen);
    result[bestLen] = '\0';
}

/* ─── Demo ─── */

int main(void) {
    printf("=== Longest Substring Without Repeating ===\n");
    printf("%d\n", lengthOfLongestSubstring("abcabcbb"));   /* 3 */
    printf("%d\n", lengthOfLongestSubstring("bbbbb"));       /* 1 */
    printf("%d\n", lengthOfLongestSubstring("pwwkew"));      /* 3 */
    printf("%d\n", lengthOfLongestSubstring(""));            /* 0 */

    printf("\n=== Minimum Size Subarray Sum ===\n");
    int a1[] = {2, 3, 1, 2, 4, 3};
    printf("%d\n", minSubArrayLen(7, a1, 6));                /* 2 */
    int a2[] = {1, 4, 4};
    printf("%d\n", minSubArrayLen(4, a2, 3));                /* 1 */
    int a3[] = {1, 1, 1, 1, 1};
    printf("%d\n", minSubArrayLen(11, a3, 5));               /* 0 */

    printf("\n=== Minimum Window Substring ===\n");
    char result[256];
    minWindow("ADOBECODEBANC", "ABC", result, sizeof(result));
    printf("%s\n", result);                                   /* BANC */
    minWindow("a", "a", result, sizeof(result));
    printf("%s\n", result);                                   /* a */
    minWindow("a", "aa", result, sizeof(result));
    printf("%s\n", result);                                   /* (empty) */

    return 0;
}

// Expected output:
// === Longest Substring Without Repeating ===
// 3
// 1
// 3
// 0
//
// === Minimum Size Subarray Sum ===
// 2
// 1
// 0
//
// === Minimum Window Substring ===
// BANC
// a
//
```

## Explanation

### Problem 1: Longest Substring Without Repeating Characters

Let us trace through `"abcabcbb"` step by step. The window is shown in brackets, and `seen` tracks which characters are inside it.

```
 a b c a b c b b        seen        best
[a]                      {a}          1
[a b]                    {a,b}        2
[a b c]                  {a,b,c}     3
[a b c a] ← 'a' repeats!
  shrink left: remove 'a'
  [b c a]                {b,c,a}     3
  [b c a b] ← 'b' repeats!
    shrink left: remove 'b'
    [c a b]              {c,a,b}     3
    [c a b c] ← 'c' repeats!
      shrink left: remove 'c'
      [a b c]            {a,b,c}     3
      [a b c b] ← 'b' repeats!
        shrink: remove 'a', 'b' still there
         [b c b] ← still repeats
          shrink: remove 'b'
          [c b]          {c,b}       3
          [c b b] ← 'b' repeats!
            shrink: remove 'c', 'b'
              [b]        {b}         3

Answer: 3 (substrings "abc", "bca", "cab" all work)
```

The key insight is that the `while` loop inside the `for` loop does not make this O(n^2). Each element is added to the set at most once (when `right` reaches it) and removed at most once (when `left` passes it). Both pointers only move forward, so the total work across all iterations is O(n).

**Time complexity:** O(n) where n is the string length.
**Space complexity:** O(min(n, k)) where k is the alphabet size (26 for lowercase letters, 256 for ASCII).

### Problem 2: Minimum Size Subarray Sum

Trace through `nums = [2, 3, 1, 2, 4, 3]` with `target = 7`:

```
 2  3  1  2  4  3       sum    best
[2]                       2      INF
[2  3]                    5      INF
[2  3  1]                 6      INF
[2  3  1  2]              8     >= 7! best=4, shrink
   [3  1  2]              6      4
   [3  1  2  4]          10     >= 7! best=4, shrink
      [1  2  4]           7     >= 7! best=3, shrink
         [2  4]           6      3
         [2  4  3]        9     >= 7! best=3, shrink
            [4  3]        7     >= 7! best=2, shrink
               [3]        3      2

Answer: 2 (subarray [4, 3])
```

This is the "shortest" template: whenever the condition is satisfied (sum >= target), we aggressively shrink to find the minimum window.

**Time complexity:** O(n).
**Space complexity:** O(1).

### Problem 3: Minimum Window Substring

Trace through `s = "ADOBECODEBANC"`, `t = "ABC"`:

```
need: {A:1, B:1, C:1}   required = 3

  A D O B E C O D E B A  N  C
  0 1 2 3 4 5 6 7 8 9 10 11 12

right=0: A  have={A:1}  formed=1
right=1: D  have={A:1,D:1}  formed=1
right=2: O  formed=1
right=3: B  have={...,B:1}  formed=2
right=4: E  formed=2
right=5: C  have={...,C:1}  formed=3  ← all matched!
  window="ADOBEC" len=6, best=6
  shrink: remove A → formed=2, stop
  left=1

right=6..8: expand, formed stays 2
right=9: B  formed still 2 (have B=2, need B=1, already counted)
right=10: A  have={A:1,...}  formed=3  ← all matched!
  window="CODEBA" len=6, best=6
  shrink: remove C → formed=2 (have C=1→0), stop
  left=6... continue shrinking...
  (keep going until formed < required)

right=12: C  formed=3 again
  window="BANC" len=4, best=4
  shrink: remove B → formed=2, stop

Answer: "BANC"
```

The `formed` counter is the clever trick. Instead of checking all entries in both maps every time (which would be O(k) per step), we maintain a running count of how many distinct characters have met their quota. When `formed == required`, the window contains all needed characters.

**Time complexity:** O(|s| + |t|).
**Space complexity:** O(|s| + |t|) in the worst case for the maps.

## Caution

**Forgetting to update the map when shrinking.** This is the single most common bug. When you move `left` forward, you must remove that element from your set or decrement its count in your frequency map. If you forget, the window state becomes inconsistent and you will get wrong answers silently — no crash, just incorrect output.

**Not handling empty inputs.** If the string is empty, your window has length 0. Make sure `best` starts at 0 for "longest" problems and at `Infinity` / `INT_MAX` for "shortest" problems, so the edge case resolves naturally.

**Confusing the two templates.** In "longest" problems, you shrink only when the window becomes invalid. In "shortest" problems, you shrink whenever the window is valid. Mixing these up inverts the logic entirely. Before you code, ask yourself: "Am I trying to maximize or minimize the window?"

**Off-by-one in window length.** The length of the window from index `left` to `right` inclusive is `right - left + 1`, not `right - left`. This trips people up repeatedly.

**Using `==` when you need `>=` in the frequency check.** In the minimum window substring problem, `have[char]` can exceed `need[char]`. You only increment `formed` when `have[char]` first reaches `need[char]` (use `==`), and you only decrement `formed` when `have[char]` drops below `need[char]` (use `<`). Getting these comparisons wrong leads to double-counting or missed decrements.

**Assuming the inner while loop makes it O(n^2).** It does not. The `left` pointer only moves forward, never backward. Across all iterations of the outer loop, `left` moves at most `n` times total. So the total work is O(n) + O(n) = O(n).

## Tips

**Variable sliding window + hash map is the most common interview combo.** If you see a problem asking for "longest substring with at most K distinct characters" or "smallest window containing all characters of T," your first instinct should be: variable-size sliding window with a frequency counter.

**The two templates cover roughly 80% of substring problems.** Memorize both. When you see a new problem, classify it immediately: am I looking for the longest valid window or the shortest valid window? This tells you which template to use.

**Practice converting between the templates.** "Longest substring with at most 2 distinct characters" uses template 1. "Shortest substring containing all vowels" uses template 2. The core mechanics are identical; only the shrink condition differs.

**In C, a 256-element array is your best friend.** You do not need a hash map library. Since characters are bytes in the range 0-255, a simple `int freq[256]` array gives you O(1) lookup, insertion, and deletion. This is both simpler and faster than any hash table for character-frequency problems.

**Debug by printing the window.** When your variable-size window gives wrong results, add a print statement inside the main loop that shows `left`, `right`, and the current window contents. You will almost always spot the bug within a few iterations.

**Connect this to what you already know.** The minimum window substring problem is essentially a constraint-satisfaction problem. You expanded your toolbox in Phase 20 (backtracking) and Phase 21-19 (dynamic programming) to handle constraints. The sliding window is a third tool — and it is O(n), far cheaper than backtracking or DP when it applies.

## Practice Exercises

1. **LeetCode 3 — Longest Substring Without Repeating Characters** (Medium). Implement the first algorithm from this tutorial. Test it on edge cases: empty string, single character, all identical characters, all unique characters. Verify that your solution runs in O(n) time by reasoning about how many times each pointer moves.

2. **LeetCode 209 — Minimum Size Subarray Sum** (Medium). Implement the second algorithm. Pay close attention to the return value when no valid subarray exists. After solving it with the sliding window, think about why a brute-force O(n^2) approach would check every possible subarray, and appreciate how the two-pointer technique avoids redundant work.

3. **LeetCode 76 — Minimum Window Substring** (Hard). This is the capstone exercise for variable-size sliding windows. Implement the third algorithm from scratch without looking at the pseudocode. Focus on getting the `formed` / `required` logic right. Test with cases where `t` has duplicate characters (e.g., `s = "aa"`, `t = "aa"`). Once you pass all test cases, re-read the Caution section and make sure you avoided every listed pitfall.
