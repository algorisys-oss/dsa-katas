---
id: longest-increasing-subsequence
phase: 21
phase_title: Dynamic Programming Introduction
sequence: 4
title: Longest Increasing Subsequence
hints:
  - dp[i] = length of the longest increasing subsequence ending at index i — for each i, look at all j < i where nums[j] < nums[i] and take the max dp[j] + 1
  - There's an O(n log n) optimization using binary search on a "tails" array — the tails array stores the smallest possible tail element for subsequences of each length
---

## Description

Given an array of numbers, find the length of the **longest increasing subsequence (LIS)** — the longest sequence of elements where each element is strictly greater than the previous, but the elements don't have to be adjacent in the original array.

```
Array: [10, 9, 2, 5, 3, 7, 101, 18]

Some increasing subsequences:
  [2, 5, 7, 101]   length 4  ← longest
  [2, 5, 7, 18]    length 4  ← also longest
  [2, 3, 7, 101]   length 4  ← also longest
  [10, 101]         length 2
  [9]               length 1

Answer: 4
```

Notice that a **subsequence** is not a **subarray**. In a subarray, elements must be contiguous. In a subsequence, you can skip elements — you just can't change the relative order.

### Why is this a DP problem?

**Optimal substructure:** The LIS ending at position `i` is built from the LIS ending at some earlier position `j` (where `nums[j] < nums[i]`), plus one more element.

**Overlapping subproblems:** When computing the LIS ending at different positions, we repeatedly need the LIS lengths at earlier positions.

### The recurrence

Let `dp[i]` = length of the longest increasing subsequence that ends at index `i`.

```
dp[i] = max(dp[j] + 1) for all j < i where nums[j] < nums[i]
dp[i] = 1 if no such j exists (the element alone is a subsequence of length 1)
```

The final answer is `max(dp[0], dp[1], ..., dp[n-1])`.

## Pseudocode

```
// --- O(n²) DP solution ---

FUNCTION lengthOfLIS(nums):
    n ← length of nums
    dp ← ARRAY of size n, filled with 1    // every element is a subsequence of length 1

    FOR i ← 1 TO n-1:
        FOR j ← 0 TO i-1:
            IF nums[j] < nums[i]:
                dp[i] ← max(dp[i], dp[j] + 1)

    RETURN max value in dp

// --- O(n log n) patience sorting solution ---

FUNCTION lengthOfLIS_fast(nums):
    tails ← EMPTY ARRAY    // tails[k] = smallest tail of any increasing subseq of length k+1

    FOR each num IN nums:
        pos ← binary search for leftmost position in tails where tails[pos] ≥ num
        IF pos = length of tails:
            APPEND num to tails        // extends longest subsequence
        ELSE:
            tails[pos] ← num           // improve an existing subsequence

    RETURN length of tails
```

## JavaScript implementation

```javascript
// === O(n²) DP solution ===

function lengthOfLIS(nums) {
    const n = nums.length;
    if (n === 0) return 0;

    const dp = new Array(n).fill(1);

    for (let i = 1; i < n; i++) {
        for (let j = 0; j < i; j++) {
            if (nums[j] < nums[i]) {
                dp[i] = Math.max(dp[i], dp[j] + 1);
            }
        }
    }

    return Math.max(...dp);
}

// With path reconstruction
function findLIS(nums) {
    const n = nums.length;
    if (n === 0) return [];

    const dp = new Array(n).fill(1);
    const prev = new Array(n).fill(-1);

    for (let i = 1; i < n; i++) {
        for (let j = 0; j < i; j++) {
            if (nums[j] < nums[i] && dp[j] + 1 > dp[i]) {
                dp[i] = dp[j] + 1;
                prev[i] = j;
            }
        }
    }

    // Find the index with maximum dp value
    let maxIdx = 0;
    for (let i = 1; i < n; i++) {
        if (dp[i] > dp[maxIdx]) maxIdx = i;
    }

    // Reconstruct the subsequence
    const lis = [];
    let idx = maxIdx;
    while (idx !== -1) {
        lis.push(nums[idx]);
        idx = prev[idx];
    }
    return lis.reverse();
}

// === O(n log n) solution with binary search ===

function lengthOfLIS_fast(nums) {
    const tails = [];

    for (const num of nums) {
        // Binary search: find leftmost position where tails[pos] >= num
        let lo = 0, hi = tails.length;
        while (lo < hi) {
            const mid = (lo + hi) >> 1;
            if (tails[mid] < num) {
                lo = mid + 1;
            } else {
                hi = mid;
            }
        }

        if (lo === tails.length) {
            tails.push(num);    // Extend
        } else {
            tails[lo] = num;    // Replace
        }
    }

    return tails.length;
}

// === Demonstrations ===

// Demo 1: Basic LIS
console.log("=== Longest Increasing Subsequence ===\n");

const examples = [
    [10, 9, 2, 5, 3, 7, 101, 18],
    [0, 1, 0, 3, 2, 3],
    [7, 7, 7, 7, 7, 7, 7],
    [3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5],
];

for (const nums of examples) {
    const length = lengthOfLIS(nums);
    const lis = findLIS(nums);
    console.log(`  [${nums.join(", ")}]`);
    console.log(`  LIS length: ${length}, one LIS: [${lis.join(", ")}]\n`);
}

// Demo 2: DP table trace
console.log("=== DP Table Trace ===\n");

function lisTrace(nums) {
    const n = nums.length;
    const dp = new Array(n).fill(1);

    console.log(`  Array: [${nums.join(", ")}]\n`);

    for (let i = 0; i < n; i++) {
        if (i === 0) {
            console.log(`  i=0: nums[0]=${nums[0]}, dp[0]=1 (base)`);
            continue;
        }

        let bestJ = -1;
        for (let j = 0; j < i; j++) {
            if (nums[j] < nums[i] && dp[j] + 1 > dp[i]) {
                dp[i] = dp[j] + 1;
                bestJ = j;
            }
        }

        if (bestJ === -1) {
            console.log(`  i=${i}: nums[${i}]=${nums[i]}, no smaller predecessor, dp[${i}]=1`);
        } else {
            console.log(`  i=${i}: nums[${i}]=${nums[i]}, best prev at j=${bestJ} (nums[${bestJ}]=${nums[bestJ]}), dp[${i}]=${dp[i]}`);
        }
    }

    console.log(`\n  dp = [${dp.join(", ")}]`);
    console.log(`  Answer: ${Math.max(...dp)}`);
}

lisTrace([10, 9, 2, 5, 3, 7, 101, 18]);

// Demo 3: O(n log n) tails trace
console.log("\n=== O(n log n) Tails Trace ===\n");

function lisFastTrace(nums) {
    const tails = [];

    console.log(`  Array: [${nums.join(", ")}]\n`);

    for (const num of nums) {
        let lo = 0, hi = tails.length;
        while (lo < hi) {
            const mid = (lo + hi) >> 1;
            if (tails[mid] < num) lo = mid + 1;
            else hi = mid;
        }

        if (lo === tails.length) {
            tails.push(num);
            console.log(`  num=${String(num).padStart(3)}: EXTEND  → tails = [${tails.join(", ")}]`);
        } else {
            const old = tails[lo];
            tails[lo] = num;
            console.log(`  num=${String(num).padStart(3)}: REPLACE tails[${lo}] (was ${old}) → tails = [${tails.join(", ")}]`);
        }
    }

    console.log(`\n  LIS length = ${tails.length}`);
}

lisFastTrace([10, 9, 2, 5, 3, 7, 101, 18]);

// Demo 4: Comparison of O(n²) and O(n log n)
console.log("\n=== Performance Comparison ===\n");

function generateRandom(n) {
    const arr = [];
    for (let i = 0; i < n; i++) {
        arr.push(Math.floor(Math.random() * n * 10));
    }
    return arr;
}

for (const n of [100, 1000, 5000, 10000]) {
    const arr = generateRandom(n);

    const start1 = performance.now();
    const len1 = lengthOfLIS(arr);
    const time1 = performance.now() - start1;

    const start2 = performance.now();
    const len2 = lengthOfLIS_fast(arr);
    const time2 = performance.now() - start2;

    console.log(`  n=${String(n).padStart(5)}: O(n²)=${time1.toFixed(1)}ms, O(n log n)=${time2.toFixed(3)}ms, ` +
                `LIS length=${len1}, match=${len1 === len2 ? "✓" : "✗"}`);
}

// Demo 5: Special cases
console.log("\n=== Special Cases ===\n");
console.log(`  Already sorted [1,2,3,4,5]: LIS = ${lengthOfLIS([1,2,3,4,5])}`);
console.log(`  Reverse sorted [5,4,3,2,1]: LIS = ${lengthOfLIS([5,4,3,2,1])}`);
console.log(`  All equal [3,3,3,3]: LIS = ${lengthOfLIS([3,3,3,3])}`);
console.log(`  Single element [42]: LIS = ${lengthOfLIS([42])}`);
console.log(`  Empty []: LIS = ${lengthOfLIS([])}`);
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <time.h>

/* === O(n^2) DP solution === */

int length_of_lis(int nums[], int n) {
    if (n == 0) return 0;

    int *dp = malloc(n * sizeof(int));
    for (int i = 0; i < n; i++) dp[i] = 1;

    for (int i = 1; i < n; i++) {
        for (int j = 0; j < i; j++) {
            if (nums[j] < nums[i] && dp[j] + 1 > dp[i]) {
                dp[i] = dp[j] + 1;
            }
        }
    }

    int max_len = 0;
    for (int i = 0; i < n; i++) {
        if (dp[i] > max_len) max_len = dp[i];
    }

    free(dp);
    return max_len;
}

/* With path reconstruction */
void find_lis(int nums[], int n) {
    if (n == 0) { printf("[]\n"); return; }

    int *dp = malloc(n * sizeof(int));
    int *prev = malloc(n * sizeof(int));
    for (int i = 0; i < n; i++) { dp[i] = 1; prev[i] = -1; }

    for (int i = 1; i < n; i++) {
        for (int j = 0; j < i; j++) {
            if (nums[j] < nums[i] && dp[j] + 1 > dp[i]) {
                dp[i] = dp[j] + 1;
                prev[i] = j;
            }
        }
    }

    int max_idx = 0;
    for (int i = 1; i < n; i++) {
        if (dp[i] > dp[max_idx]) max_idx = i;
    }

    /* Reconstruct */
    int len = dp[max_idx];
    int *lis = malloc(len * sizeof(int));
    int idx = max_idx;
    for (int k = len - 1; k >= 0; k--) {
        lis[k] = nums[idx];
        idx = prev[idx];
    }

    printf("LIS length: %d, one LIS: [", len);
    for (int k = 0; k < len; k++) {
        if (k > 0) printf(", ");
        printf("%d", lis[k]);
    }
    printf("]\n");

    free(dp);
    free(prev);
    free(lis);
}

/* === O(n log n) with binary search === */

int lower_bound(int arr[], int len, int target) {
    int lo = 0, hi = len;
    while (lo < hi) {
        int mid = (lo + hi) / 2;
        if (arr[mid] < target) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}

int length_of_lis_fast(int nums[], int n) {
    int *tails = malloc(n * sizeof(int));
    int len = 0;

    for (int i = 0; i < n; i++) {
        int pos = lower_bound(tails, len, nums[i]);
        tails[pos] = nums[i];
        if (pos == len) len++;
    }

    free(tails);
    return len;
}

int main(void) {
    /* Demo 1: Basic examples */
    printf("=== Longest Increasing Subsequence ===\n\n");

    int ex1[] = {10, 9, 2, 5, 3, 7, 101, 18};
    printf("  [10, 9, 2, 5, 3, 7, 101, 18]\n  ");
    find_lis(ex1, 8);

    int ex2[] = {0, 1, 0, 3, 2, 3};
    printf("\n  [0, 1, 0, 3, 2, 3]\n  ");
    find_lis(ex2, 6);

    int ex3[] = {7, 7, 7, 7, 7, 7, 7};
    printf("\n  [7, 7, 7, 7, 7, 7, 7]\n  ");
    find_lis(ex3, 7);

    int ex4[] = {3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5};
    printf("\n  [3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5]\n  ");
    find_lis(ex4, 11);

    /* Demo 2: DP table trace */
    printf("\n=== DP Table Trace ===\n\n");
    {
        int nums[] = {10, 9, 2, 5, 3, 7, 101, 18};
        int n = 8;
        int dp[8];
        for (int i = 0; i < n; i++) dp[i] = 1;

        printf("  Array: [10, 9, 2, 5, 3, 7, 101, 18]\n\n");
        printf("  i=0: nums[0]=10, dp[0]=1 (base)\n");

        for (int i = 1; i < n; i++) {
            int best_j = -1;
            for (int j = 0; j < i; j++) {
                if (nums[j] < nums[i] && dp[j] + 1 > dp[i]) {
                    dp[i] = dp[j] + 1;
                    best_j = j;
                }
            }
            if (best_j == -1) {
                printf("  i=%d: nums[%d]=%d, no smaller predecessor, dp[%d]=1\n",
                       i, i, nums[i], i);
            } else {
                printf("  i=%d: nums[%d]=%d, best prev at j=%d (nums[%d]=%d), dp[%d]=%d\n",
                       i, i, nums[i], best_j, best_j, nums[best_j], i, dp[i]);
            }
        }

        printf("\n  dp = [");
        for (int i = 0; i < n; i++) {
            if (i > 0) printf(", ");
            printf("%d", dp[i]);
        }
        printf("]\n");
    }

    /* Demo 3: Performance comparison */
    printf("\n=== Performance Comparison ===\n\n");

    int test_sizes[] = {1000, 5000, 10000};
    for (int t = 0; t < 3; t++) {
        int n = test_sizes[t];
        int *arr = malloc(n * sizeof(int));
        srand(42);
        for (int i = 0; i < n; i++) arr[i] = rand() % (n * 10);

        clock_t start = clock();
        int len1 = length_of_lis(arr, n);
        double time1 = (double)(clock() - start) / CLOCKS_PER_SEC * 1000;

        start = clock();
        int len2 = length_of_lis_fast(arr, n);
        double time2 = (double)(clock() - start) / CLOCKS_PER_SEC * 1000;

        printf("  n=%5d: O(n^2)=%.1fms, O(n log n)=%.3fms, LIS=%d, match=%s\n",
               n, time1, time2, len1, len1 == len2 ? "yes" : "NO");

        free(arr);
    }

    /* Special cases */
    printf("\n=== Special Cases ===\n\n");
    int sorted[] = {1, 2, 3, 4, 5};
    int rev[] = {5, 4, 3, 2, 1};
    int eq[] = {3, 3, 3, 3};
    int single[] = {42};

    printf("  Already sorted [1,2,3,4,5]: LIS = %d\n", length_of_lis(sorted, 5));
    printf("  Reverse sorted [5,4,3,2,1]: LIS = %d\n", length_of_lis(rev, 5));
    printf("  All equal [3,3,3,3]: LIS = %d\n", length_of_lis(eq, 4));
    printf("  Single element [42]: LIS = %d\n", length_of_lis(single, 1));

    return 0;
}
```

## Explanation

### The O(n²) approach traced

For `nums = [10, 9, 2, 5, 3, 7, 101, 18]`:

```
Index:    0   1   2   3   4   5    6    7
Value:   10   9   2   5   3   7  101   18
dp:       1   1   1   2   2   3    4    4

i=0: dp[0]=1 (base case, every element is a subseq of length 1)
i=1: 9 < 10? no → dp[1]=1
i=2: 2 < 10? no, 2 < 9? no → dp[2]=1
i=3: 5 > 2? yes, dp[2]+1=2 → dp[3]=2
i=4: 3 > 2? yes, dp[2]+1=2 → dp[4]=2
i=5: 7 > 2? yes (dp=2), 7 > 5? yes (dp=3), 7 > 3? yes (dp=3) → dp[5]=3
i=6: 101 > everything → dp[6]=4
i=7: 18 > 2,5,3,7 → dp[7]=4
```

Answer: max(dp) = 4.

### The O(n log n) approach: patience sorting

Imagine sorting cards into piles, like the card game Patience (Solitaire):

1. For each number, find the leftmost pile whose top card is ≥ the number
2. Place the number on that pile
3. If no such pile exists, start a new pile

The number of piles equals the LIS length.

```
Process [10, 9, 2, 5, 3, 7, 101, 18]:

num=10:  [10]                    ← new pile
num= 9:  [9]                     ← replace 10 (9 < 10)
num= 2:  [2]                     ← replace 9
num= 5:  [2] [5]                 ← new pile (5 > 2)
num= 3:  [2] [3]                 ← replace 5 (3 < 5)
num= 7:  [2] [3] [7]             ← new pile (7 > 3)
num=101: [2] [3] [7] [101]       ← new pile
num= 18: [2] [3] [7] [18]        ← replace 101

4 piles → LIS length = 4
```

The `tails` array stores the top of each pile. Since pile tops are always sorted, we can use binary search to find the right pile — giving O(log n) per element and O(n log n) total.

### Why the tails array works

`tails[k]` = the smallest value that ends an increasing subsequence of length `k+1`.

- When we find a number larger than all tails, we extend the longest subsequence by 1
- When we find a number that can replace an existing tail, we make that subsequence "better" — a smaller ending value means more numbers can extend it later

This greedy choice is provably optimal for computing the length.

## Caution

- **The `tails` array is NOT the actual LIS.** It gives the correct length, but the values in `tails` at the end are not necessarily a valid increasing subsequence from the original array. To reconstruct the actual LIS with the O(n log n) approach, you need additional bookkeeping.
- **Strictly increasing means no duplicates.** `[1, 2, 2, 3]` has LIS length 3 (skip the duplicate 2). Use `<` not `<=` in comparisons. For non-decreasing subsequences, use `<=`.
- **Don't confuse subsequence with subarray.** A subarray must be contiguous. The longest increasing *subarray* of `[1, 3, 2, 4, 5]` is `[2, 4, 5]` (length 3), but the longest increasing *subsequence* is `[1, 3, 4, 5]` (length 4).
- **The O(n²) solution is fine for n ≤ 5000.** Only optimize to O(n log n) when needed. Premature optimization makes code harder to understand.

## Tips

- LIS appears in many disguised forms: minimum number of non-crossing connections between two arrays, longest chain of pairs, envelope nesting, etc.
- In Phase 22, you'll see the Longest Common Subsequence (LCS) problem, which is a 2D generalization of this idea.
- The patience sorting connection is real — the card game algorithm actually sorts the cards, and the number of piles is provably the LIS length. This is known as the Dilworth theorem.

## Practice exercises

1. **Number of LIS:** Instead of just the length, count how many distinct longest increasing subsequences exist. For `[1, 3, 5, 4, 7]`, the LIS length is 4, and there are 2 such subsequences: `[1, 3, 5, 7]` and `[1, 3, 4, 7]`.

2. **Longest decreasing subsequence:** Modify the LIS algorithm to find the longest strictly decreasing subsequence. Can you do it without writing new code? (Hint: reverse the array.)

3. **Minimum deletions to make sorted:** Given an array, find the minimum number of elements to remove so that the remaining elements are in strictly increasing order. How does this relate to LIS?
