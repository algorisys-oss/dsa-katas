---
id: lis-and-variants
phase: 32
phase_title: Dynamic Programming Patterns
sequence: 3
title: "Longest Increasing Subsequence and Variants"
hints:
  - The O(n^2) DP approach sets dp[i] = the length of the longest increasing subsequence ending at index i. For each i, check all j < i and update dp[i] = max(dp[i], dp[j] + 1) whenever nums[j] < nums[i].
  - The O(n log n) approach maintains a "tails" array where tails[k] is the smallest tail element of any increasing subsequence of length k+1. Use binary search to find where each new element fits.
  - For the Russian Doll Envelopes variant, sort by width ascending and by height DESCENDING (when widths are equal), then run LIS on the heights. The descending tie-break prevents two envelopes of the same width from being nested.
---

## Description

The Longest Increasing Subsequence (LIS) is one of the most classic DP problems, and it introduces a pattern that is structurally different from the knapsack family. Instead of "take or skip with a capacity," you are looking for the longest chain of elements that are in strictly increasing order — but they do not need to be adjacent.

Think of it like picking cards from a row laid on a table. You read left to right, and you want to collect as many cards as possible, but each card you pick must have a higher number than the last one you picked. You can skip any card, but you cannot go back.

For example, in the array `[10, 9, 2, 5, 3, 7, 101, 18]`, the LIS is `[2, 3, 7, 18]` with length 4. There are other valid subsequences of the same length (like `[2, 5, 7, 18]`), but none longer.

### Two approaches

**The O(n^2) approach** is the straightforward DP: for each element, look back at every previous element and extend the longest subsequence that this element can continue.

**The O(n log n) approach** is an elegant technique sometimes called **patience sorting** (named after the card game Patience/Solitaire). You maintain an array called `tails`, where `tails[k]` stores the smallest possible tail element of any increasing subsequence of length `k+1`. For each new element, you binary search in `tails` to find where it fits.

```
Array: [10, 9, 2, 5, 3, 7, 101, 18]

Patience sorting — building piles (tails array):

Step 1: 10 → tails = [10]
  Place 10. First pile.

Step 2: 9 → tails = [9]
  9 < 10, replace 10.  (smaller tail for length-1 subsequence)

Step 3: 2 → tails = [2]
  2 < 9, replace 9.

Step 4: 5 → tails = [2, 5]
  5 > 2, extend. New pile.

Step 5: 3 → tails = [2, 3]
  3 < 5, replace 5.  (smaller tail for length-2 subsequence)

Step 6: 7 → tails = [2, 3, 7]
  7 > 3, extend. New pile.

Step 7: 101 → tails = [2, 3, 7, 101]
  101 > 7, extend. New pile.

Step 8: 18 → tails = [2, 3, 7, 18]
  18 < 101, replace 101.

Final tails length = 4 → LIS length = 4
```

Note: the `tails` array is NOT necessarily a valid LIS itself. It tells you the *length* of the LIS and the *smallest possible tail* at each length. To reconstruct an actual LIS, you need additional bookkeeping.

## Pseudocode

### O(n^2) DP

```
FUNCTION lisDP(nums)
    n ← length(nums)
    IF n = 0
        RETURN 0

    CREATE array dp of size n, all set to 1
    // dp[i] = length of LIS ending at index i

    FOR i ← 1 TO n - 1
        FOR j ← 0 TO i - 1
            IF nums[j] < nums[i] AND dp[j] + 1 > dp[i]
                dp[i] ← dp[j] + 1

    RETURN max value in dp
```

### O(n log n) with binary search

```
FUNCTION lisBinarySearch(nums)
    n ← length(nums)
    IF n = 0
        RETURN 0

    CREATE empty array tails

    FOR i ← 0 TO n - 1
        // Binary search: find the leftmost position in tails
        // where tails[pos] >= nums[i]
        lo ← 0
        hi ← length(tails)
        WHILE lo < hi
            mid ← lo + (hi - lo) / 2
            IF tails[mid] < nums[i]
                lo ← mid + 1
            ELSE
                hi ← mid

        IF lo = length(tails)
            APPEND nums[i] to tails    // extend
        ELSE
            tails[lo] ← nums[i]        // replace

    RETURN length(tails)
```

### Russian Doll Envelopes (LeetCode 354)

```
FUNCTION maxEnvelopes(envelopes)
    // Sort by width ascending; if widths equal, by height DESCENDING
    SORT envelopes by (width ASC, height DESC)

    // Extract heights and run LIS on them
    CREATE array heights from sorted envelopes
    RETURN lisBinarySearch(heights)
```

## JavaScript Implementation

```javascript
/**
 * LIS — O(n^2) DP approach (LeetCode 300)
 */
const lisDP = (nums) => {
  const n = nums.length;
  if (n === 0) return 0;

  // dp[i] = length of LIS ending at index i
  const dp = new Array(n).fill(1);

  for (let i = 1; i < n; i++) {
    for (let j = 0; j < i; j++) {
      if (nums[j] < nums[i] && dp[j] + 1 > dp[i]) {
        dp[i] = dp[j] + 1;
      }
    }
  }

  return Math.max(...dp);
};

/**
 * LIS — O(n log n) binary search approach
 */
const lisBinarySearch = (nums) => {
  const n = nums.length;
  if (n === 0) return 0;

  const tails = [];

  for (let i = 0; i < n; i++) {
    // Binary search for leftmost position where tails[pos] >= nums[i]
    let lo = 0;
    let hi = tails.length;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (tails[mid] < nums[i]) {
        lo = mid + 1;
      } else {
        hi = mid;
      }
    }

    if (lo === tails.length) {
      tails.push(nums[i]); // extend: new longest subsequence found
    } else {
      tails[lo] = nums[i]; // replace: found a smaller tail
    }
  }

  return tails.length;
};

console.log("=== LIS (O(n^2) DP) ===");
console.log(lisDP([10, 9, 2, 5, 3, 7, 101, 18]));  // 4
console.log(lisDP([0, 1, 0, 3, 2, 3]));              // 4
console.log(lisDP([7, 7, 7, 7, 7]));                  // 1

console.log("\n=== LIS (O(n log n) Binary Search) ===");
console.log(lisBinarySearch([10, 9, 2, 5, 3, 7, 101, 18]));  // 4
console.log(lisBinarySearch([0, 1, 0, 3, 2, 3]));              // 4
console.log(lisBinarySearch([7, 7, 7, 7, 7]));                  // 1

/**
 * Russian Doll Envelopes (LeetCode 354)
 * Sort by width ASC, height DESC (when widths equal).
 * Then LIS on heights.
 */
const maxEnvelopes = (envelopes) => {
  // Sort: width ascending, height descending for equal widths
  envelopes.sort((a, b) => {
    if (a[0] !== b[0]) return a[0] - b[0];
    return b[1] - a[1]; // descending height
  });

  // Extract heights and run LIS
  const heights = envelopes.map((e) => e[1]);
  return lisBinarySearch(heights);
};

console.log("\n=== Russian Doll Envelopes ===");
console.log(maxEnvelopes([[5,4],[6,4],[6,7],[2,3]]));  // 3
console.log(maxEnvelopes([[1,1],[1,1],[1,1]]));         // 1
console.log(maxEnvelopes([[1,2],[2,3],[3,4],[4,5]]));   // 4

/**
 * Maximum Length of Pair Chain (LeetCode 646)
 * Greedy/DP: sort by second element, then greedily pick non-overlapping pairs.
 */
const findLongestChain = (pairs) => {
  // Sort by the end of each pair
  pairs.sort((a, b) => a[1] - b[1]);

  let count = 1;
  let currentEnd = pairs[0][1];

  for (let i = 1; i < pairs.length; i++) {
    if (pairs[i][0] > currentEnd) {
      count++;
      currentEnd = pairs[i][1];
    }
  }

  return count;
};

console.log("\n=== Maximum Length of Pair Chain ===");
console.log(findLongestChain([[1,2],[2,3],[3,4]]));        // 2
console.log(findLongestChain([[1,2],[7,8],[4,5]]));        // 3
console.log(findLongestChain([[-10,-8],[8,9],[-5,0],[6,10],[-6,-4],[1,7],[9,10],[-4,7]])); // 4

// Expected output:
// === LIS (O(n^2) DP) ===
// 4
// 4
// 1
//
// === LIS (O(n log n) Binary Search) ===
// 4
// 4
// 1
//
// === Russian Doll Envelopes ===
// 3
// 1
// 4
//
// === Maximum Length of Pair Chain ===
// 2
// 3
// 4
```

## C99 Implementation

```c
#include <stdio.h>
#include <stdlib.h>

/*
 * LIS — O(n^2) DP approach
 */
int lisDP(int *nums, int n) {
    if (n == 0) return 0;

    int *dp = (int *)malloc(n * sizeof(int));
    if (!dp) return 0;

    for (int i = 0; i < n; i++) dp[i] = 1;

    for (int i = 1; i < n; i++) {
        for (int j = 0; j < i; j++) {
            if (nums[j] < nums[i] && dp[j] + 1 > dp[i]) {
                dp[i] = dp[j] + 1;
            }
        }
    }

    int maxLen = 1;
    for (int i = 0; i < n; i++) {
        if (dp[i] > maxLen) maxLen = dp[i];
    }

    free(dp);
    return maxLen;
}

/*
 * LIS — O(n log n) binary search approach
 * tails is a pre-allocated array of size n.
 */
int lisBinarySearch(int *nums, int n) {
    if (n == 0) return 0;

    int *tails = (int *)malloc(n * sizeof(int));
    if (!tails) return 0;
    int tailsLen = 0;

    for (int i = 0; i < n; i++) {
        /* Binary search for leftmost pos where tails[pos] >= nums[i] */
        int lo = 0, hi = tailsLen;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (tails[mid] < nums[i]) {
                lo = mid + 1;
            } else {
                hi = mid;
            }
        }

        tails[lo] = nums[i];
        if (lo == tailsLen) {
            tailsLen++; /* extended the tails array */
        }
    }

    free(tails);
    return tailsLen;
}

/*
 * Comparator for Russian Doll Envelopes:
 * Sort by width ascending; if widths equal, by height descending.
 * Each envelope is stored as two consecutive ints: [width, height].
 */
int envelopeCmp(const void *a, const void *b) {
    const int *ea = (const int *)a;
    const int *eb = (const int *)b;
    if (ea[0] != eb[0]) return ea[0] - eb[0];
    return eb[1] - ea[1]; /* descending height */
}

/*
 * Russian Doll Envelopes (LeetCode 354)
 * envelopes is a flat array: [w0,h0, w1,h1, ...]
 */
int maxEnvelopes(int envelopes[][2], int n) {
    qsort(envelopes, n, sizeof(int[2]), envelopeCmp);

    /* Extract heights and run LIS */
    int *heights = (int *)malloc(n * sizeof(int));
    if (!heights) return 0;
    for (int i = 0; i < n; i++) {
        heights[i] = envelopes[i][1];
    }

    int result = lisBinarySearch(heights, n);
    free(heights);
    return result;
}

/*
 * Comparator for pair chain: sort by second element ascending.
 */
int pairCmp(const void *a, const void *b) {
    const int *pa = (const int *)a;
    const int *pb = (const int *)b;
    return pa[1] - pb[1];
}

/*
 * Maximum Length of Pair Chain (LeetCode 646)
 */
int findLongestChain(int pairs[][2], int n) {
    qsort(pairs, n, sizeof(int[2]), pairCmp);

    int count = 1;
    int currentEnd = pairs[0][1];

    for (int i = 1; i < n; i++) {
        if (pairs[i][0] > currentEnd) {
            count++;
            currentEnd = pairs[i][1];
        }
    }

    return count;
}

int main(void) {
    /* --- LIS (O(n^2) DP) --- */
    printf("=== LIS (O(n^2) DP) ===\n");
    int a1[] = {10, 9, 2, 5, 3, 7, 101, 18};
    printf("%d\n", lisDP(a1, 8));   /* 4 */

    int a2[] = {0, 1, 0, 3, 2, 3};
    printf("%d\n", lisDP(a2, 6));   /* 4 */

    int a3[] = {7, 7, 7, 7, 7};
    printf("%d\n", lisDP(a3, 5));   /* 1 */

    /* --- LIS (O(n log n) Binary Search) --- */
    printf("\n=== LIS (O(n log n) Binary Search) ===\n");
    printf("%d\n", lisBinarySearch(a1, 8));  /* 4 */
    printf("%d\n", lisBinarySearch(a2, 6));  /* 4 */
    printf("%d\n", lisBinarySearch(a3, 5));  /* 1 */

    /* --- Russian Doll Envelopes --- */
    printf("\n=== Russian Doll Envelopes ===\n");
    int env1[][2] = {{5,4},{6,4},{6,7},{2,3}};
    printf("%d\n", maxEnvelopes(env1, 4));   /* 3 */

    int env2[][2] = {{1,1},{1,1},{1,1}};
    printf("%d\n", maxEnvelopes(env2, 3));   /* 1 */

    int env3[][2] = {{1,2},{2,3},{3,4},{4,5}};
    printf("%d\n", maxEnvelopes(env3, 4));   /* 4 */

    /* --- Maximum Length of Pair Chain --- */
    printf("\n=== Maximum Length of Pair Chain ===\n");
    int p1[][2] = {{1,2},{2,3},{3,4}};
    printf("%d\n", findLongestChain(p1, 3));  /* 2 */

    int p2[][2] = {{1,2},{7,8},{4,5}};
    printf("%d\n", findLongestChain(p2, 3));  /* 3 */

    int p3[][2] = {{-10,-8},{8,9},{-5,0},{6,10},{-6,-4},{1,7},{9,10},{-4,7}};
    printf("%d\n", findLongestChain(p3, 8));  /* 4 */

    return 0;
}

/* Expected output:
 * === LIS (O(n^2) DP) ===
 * 4
 * 4
 * 1
 *
 * === LIS (O(n log n) Binary Search) ===
 * 4
 * 4
 * 1
 *
 * === Russian Doll Envelopes ===
 * 3
 * 1
 * 4
 *
 * === Maximum Length of Pair Chain ===
 * 2
 * 3
 * 4
 */
```

## Explanation

### The O(n^2) approach: look back at everyone

The idea is simple: `dp[i]` represents the length of the longest increasing subsequence that **ends at index i**. Every element by itself is a subsequence of length 1, so we initialise all `dp[i] = 1`.

For each element `nums[i]`, we check every previous element `nums[j]` where `j < i`. If `nums[j] < nums[i]`, then we can extend the subsequence ending at `j` by appending `nums[i]`. The recurrence is:

```
dp[i] = max(dp[j] + 1)  for all j < i where nums[j] < nums[i]
```

The answer is the maximum value in the entire `dp` array.

### The O(n log n) approach: patience sorting

The key insight is the `tails` array. At any point during the algorithm, `tails[k]` holds the **smallest possible last element** of any increasing subsequence of length `k+1`. This array is always sorted (you can prove this by contradiction), which means we can binary search in it.

For each new element `nums[i]`:
- If `nums[i]` is **larger** than all elements in `tails`, append it. We have found a longer subsequence.
- Otherwise, find the **leftmost** position in `tails` where `tails[pos] >= nums[i]` and replace `tails[pos]` with `nums[i]`. This does not change the LIS length, but it keeps the tails as small as possible, leaving more room for future elements to extend subsequences.

The binary search takes O(log n) per element, and we process n elements, giving O(n log n) total.

### Why descending height in Russian Doll Envelopes?

When two envelopes have the same width, neither can contain the other. If we sorted both width and height ascending, the LIS on heights might pick both envelopes (since their heights are increasing) — but that would be wrong because they have the same width.

By sorting heights **descending** when widths are equal, we guarantee that the LIS on heights can pick at most one envelope from each width group. The descending order makes the heights within a width group form a decreasing sequence, so the LIS skips all but one.

```
Before sort: [6,4], [6,7], [5,4], [2,3]
After sort (width ASC, height DESC for equal width):
  [2,3], [5,4], [6,7], [6,4]
                   ↑     ↑
  Heights: 3, 4, 7, 4
  LIS of heights: 3, 4, 7 → length 3
  (6,4) cannot follow (6,7) because 4 < 7 — correctly excluded!
```

### Maximum Length of Pair Chain

This problem can be solved with O(n^2) DP similar to LIS, but there is a greedy O(n log n) solution: sort by the second element and greedily pick non-overlapping pairs. This works because choosing the pair with the smallest end leaves the most room for future pairs — the classic interval scheduling argument from Phase 20 (Greedy Algorithms).

## Caution

**Confusing subsequence with subarray.** A subsequence can skip elements; a subarray (contiguous subsequence) cannot. LIS is about subsequences. If the problem asks for the longest *contiguous* increasing subarray, that is a different (simpler) problem with an O(n) sliding window solution.

**Strictly increasing vs. non-decreasing.** LIS is typically defined as **strictly** increasing (`nums[j] < nums[i]`). If the problem asks for non-decreasing (allowing equal elements), change `<` to `<=` in the O(n^2) version, and adjust the binary search condition in the O(n log n) version. Read the problem statement carefully.

**The tails array is NOT the LIS.** A common misconception is that the `tails` array at the end is a valid longest increasing subsequence. It is not — it is a data structure that tracks the optimal tail for each length. To reconstruct an actual LIS, you need to store predecessor information alongside the tails.

**Integer overflow in comparators (C).** The `qsort` comparator `return a - b` can overflow if the values are large (e.g., INT_MIN and a positive number). For this tutorial the inputs are moderate, but in production code use explicit comparisons: `if (a < b) return -1; if (a > b) return 1; return 0;`.

## Tips

**When to use O(n^2) vs. O(n log n).** If `n <= 2500` or so, O(n^2) is fine and easier to code. For `n` up to 10^5 or beyond, you need the O(n log n) approach. In interviews, mention both and let the interviewer guide you.

**Reconstructing the actual LIS.** During the O(n^2) DP, maintain a `prev` array where `prev[i]` stores the index of the element that comes before `nums[i]` in the best subsequence ending at `i`. After finding the maximum `dp[i]`, follow the `prev` chain backwards to reconstruct the subsequence.

**LIS as a building block.** Many harder problems reduce to LIS: Russian Doll Envelopes, Box Stacking, Longest Chain of Pairs, and the Longest Bitonic Subsequence (increasing then decreasing). Once you can solve LIS efficiently, these variants become a matter of pre-processing (sorting, transforming) before applying the same algorithm.

**Connection to patience sorting.** The name comes from the card game Solitaire (Patience). Imagine dealing cards into piles: each new card goes on the leftmost pile whose top card is >= the new card (or starts a new pile). The number of piles at the end equals the LIS length. This is literally what the `tails` array simulates.

## Practice Exercises

1. **Longest Increasing Subsequence with reconstruction.** Given `nums = [3, 10, 2, 1, 20, 4, 6, 7]`, find both the length of the LIS and one valid LIS itself. Use the O(n^2) approach with a `prev` array to reconstruct the subsequence. (Answer: length 4, one valid LIS is `[2, 4, 6, 7]`.)

2. **Number of Longest Increasing Subsequences (LeetCode 673).** Given an integer array, return the *number* of longest increasing subsequences. Hint: maintain two arrays — `dp[i]` for the LIS length ending at `i`, and `count[i]` for the number of LIS of that length ending at `i`. Test with `nums = [1, 3, 5, 4, 7]` (answer: 2, the two LIS are `[1,3,5,7]` and `[1,3,4,7]`).

3. **Longest Bitonic Subsequence.** A bitonic subsequence first increases and then decreases. Given `nums = [1, 11, 2, 10, 4, 5, 2, 1]`, find the length of the longest bitonic subsequence. Hint: compute `lisLeft[i]` (LIS ending at `i` from the left) and `lisRight[i]` (LIS ending at `i` from the right, i.e., longest decreasing subsequence starting at `i`). The answer is `max(lisLeft[i] + lisRight[i] - 1)`. (Answer: 6, subsequence `[1, 2, 10, 4, 2, 1]`.)
