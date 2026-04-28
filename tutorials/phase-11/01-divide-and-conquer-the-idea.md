---
id: divide-and-conquer
phase: 11
phase_title: Efficient Sorting
sequence: 1
title: Divide and Conquer — The Idea
hints:
  - Split the problem in half, solve each half, combine the results — that's divide and conquer
  - Splitting in half gives O(log n) levels, and O(n) work per level = O(n log n) total
---

## Description

Every sort we've seen so far — bubble, selection, insertion — is O(n²). Can we do better? Yes. The key insight: **divide and conquer**.

Instead of looking at every pair of elements (which gives n²), split the array in half, sort each half separately, then combine the results. Each split gives you two problems of half the size. Split again, and again, until you have trivially small pieces.

### The three steps

Every divide-and-conquer algorithm follows three steps:

1. **Divide** — split the problem into smaller subproblems
2. **Conquer** — solve each subproblem (recursively)
3. **Combine** — merge the solutions together

```
                    [5, 3, 8, 1, 2, 7, 4, 6]          ← original
                   /                          \
          [5, 3, 8, 1]                [2, 7, 4, 6]      ← divide
         /           \               /           \
      [5, 3]       [8, 1]       [2, 7]       [4, 6]    ← divide
      /   \        /   \        /   \        /   \
    [5]   [3]    [8]   [1]    [2]   [7]    [4]   [6]   ← base case
      \   /        \   /        \   /        \   /
      [3, 5]       [1, 8]       [2, 7]       [4, 6]    ← combine
         \           /               \           /
          [1, 3, 5, 8]                [2, 4, 6, 7]      ← combine
                   \                          /
                    [1, 2, 3, 4, 5, 6, 7, 8]            ← combine
```

### Why this is O(n log n)

At each level, we do O(n) total work (comparing/moving all n elements). How many levels are there? We keep halving the problem size: n → n/2 → n/4 → ... → 1. That's **log₂(n)** levels.

```
Level 0:  1 problem of size n          → O(n) work
Level 1:  2 problems of size n/2       → O(n) work total
Level 2:  4 problems of size n/4       → O(n) work total
...
Level k:  2^k problems of size n/2^k   → O(n) work total

Total: O(n) × log₂(n) levels = O(n log n)
```

**O(n log n) vs O(n²):**

| n | n² | n log₂ n | Speedup |
|---|-----|----------|---------|
| 100 | 10,000 | 664 | 15× |
| 1,000 | 1,000,000 | 9,966 | 100× |
| 10,000 | 100,000,000 | 132,877 | 753× |
| 1,000,000 | 10¹² | 19,931,569 | 50,000× |

For a million elements, O(n log n) is **fifty thousand times** faster than O(n²).

### You already know divide and conquer

Binary search (Phase 04) is divide and conquer:
- **Divide:** pick the middle, decide which half to search
- **Conquer:** search the chosen half
- **Combine:** nothing (the answer comes from one half)

The `fastPower` exercise from Phase 08 is divide and conquer:
- **Divide:** x^n = (x^(n/2))²
- **Conquer:** compute x^(n/2)
- **Combine:** square the result

## Pseudocode

### The general pattern

```
FUNCTION divideAndConquer(problem)
    IF problem is small enough           // BASE CASE
        RETURN solve directly

    // DIVIDE
    SET left, right ← split(problem)

    // CONQUER
    SET leftResult ← divideAndConquer(left)
    SET rightResult ← divideAndConquer(right)

    // COMBINE
    RETURN merge(leftResult, rightResult)
```

### Example: maximum by divide and conquer

```
FUNCTION maxDC(array, low, high)
    IF low = high                         // base case: one element
        RETURN array[low]

    SET mid ← low + (high - low) / 2     // divide

    SET leftMax ← maxDC(array, low, mid)       // conquer left
    SET rightMax ← maxDC(array, mid + 1, high) // conquer right

    IF leftMax > rightMax                 // combine
        RETURN leftMax
    ELSE
        RETURN rightMax
```

### Example: count inversions

An **inversion** is a pair (i, j) where i < j but array[i] > array[j]. Counting inversions measures "how far from sorted" an array is. Brute force is O(n²). Divide and conquer gives O(n log n):

```
FUNCTION countInversions(array, low, high)
    IF low ≥ high
        RETURN 0

    SET mid ← (low + high) / 2
    SET leftCount ← countInversions(array, low, mid)
    SET rightCount ← countInversions(array, mid + 1, high)
    SET splitCount ← countSplitInversions(array, low, mid, high)

    RETURN leftCount + rightCount + splitCount
```

The hard part is counting "split inversions" — pairs where one element is in the left half and the other is in the right half. This is done during the merge step (exactly like merge sort, which we learn next).

## JavaScript Implementation

```javascript
// divide-and-conquer.js

// === MAX BY DIVIDE AND CONQUER ===

function maxDC(arr, low = 0, high = arr.length - 1) {
    if (low === high) return arr[low];

    const mid = low + Math.floor((high - low) / 2);
    const leftMax = maxDC(arr, low, mid);
    const rightMax = maxDC(arr, mid + 1, high);
    return leftMax > rightMax ? leftMax : rightMax;
}

console.log("=== Max by divide and conquer ===");
console.log(`max([3, 7, 2, 9, 1, 5]) = ${maxDC([3, 7, 2, 9, 1, 5])}`);
console.log(`max([42])               = ${maxDC([42])}`);
console.log(`max([-3, -1, -7, -2])   = ${maxDC([-3, -1, -7, -2])}`);

// === MAX DC WITH TRACE ===

function maxDCTrace(arr, low = 0, high = arr.length - 1, depth = 0) {
    const indent = "  ".repeat(depth);
    const sub = arr.slice(low, high + 1);
    console.log(`${indent}maxDC([${sub}])`);

    if (low === high) {
        console.log(`${indent}  base case: ${arr[low]}`);
        return arr[low];
    }

    const mid = low + Math.floor((high - low) / 2);
    const leftMax = maxDCTrace(arr, low, mid, depth + 1);
    const rightMax = maxDCTrace(arr, mid + 1, high, depth + 1);
    const result = leftMax > rightMax ? leftMax : rightMax;
    console.log(`${indent}  max(${leftMax}, ${rightMax}) = ${result}`);
    return result;
}

console.log("\n=== Max DC traced ===");
maxDCTrace([3, 7, 2, 9]);

// === SUM BY DIVIDE AND CONQUER ===

function sumDC(arr, low = 0, high = arr.length - 1) {
    if (low === high) return arr[low];
    if (low > high) return 0;

    const mid = low + Math.floor((high - low) / 2);
    return sumDC(arr, low, mid) + sumDC(arr, mid + 1, high);
}

console.log("\n=== Sum by divide and conquer ===");
console.log(`sum([1, 2, 3, 4, 5, 6, 7, 8]) = ${sumDC([1, 2, 3, 4, 5, 6, 7, 8])}`);

// === MERGE: THE KEY OPERATION ===

console.log("\n=== Merge two sorted arrays ===");

function merge(left, right) {
    const result = [];
    let i = 0, j = 0;

    while (i < left.length && j < right.length) {
        if (left[i] <= right[j]) {
            result.push(left[i++]);
        } else {
            result.push(right[j++]);
        }
    }

    // Remaining elements
    while (i < left.length) result.push(left[i++]);
    while (j < right.length) result.push(right[j++]);

    return result;
}

console.log(`merge([1, 3, 5], [2, 4, 6]) = [${merge([1, 3, 5], [2, 4, 6])}]`);
console.log(`merge([1, 2], [3, 4, 5])     = [${merge([1, 2], [3, 4, 5])}]`);
console.log(`merge([], [1, 2, 3])          = [${merge([], [1, 2, 3])}]`);

// The merge is O(n) — each element is compared and placed exactly once

// === O(n log n) vs O(n²) COMPARISON ===

console.log("\n=== O(n log n) vs O(n²) growth ===");
for (const n of [100, 1000, 10000, 100000, 1000000]) {
    const nSquared = n * n;
    const nLogN = Math.round(n * Math.log2(n));
    const ratio = Math.round(nSquared / nLogN);
    console.log(`n=${String(n).padStart(7)}: n²=${String(nSquared).padStart(13)}, n·log₂n=${String(nLogN).padStart(10)}, ratio=${ratio}×`);
}

// === RECURSION TREE DEPTH ===

console.log("\n=== Recursion depth ===");
let maxDepth = 0;
function maxDCDepth(arr, low, high, depth) {
    if (depth > maxDepth) maxDepth = depth;
    if (low === high) return arr[low];
    const mid = low + Math.floor((high - low) / 2);
    const leftMax = maxDCDepth(arr, low, mid, depth + 1);
    const rightMax = maxDCDepth(arr, mid + 1, high, depth + 1);
    return Math.max(leftMax, rightMax);
}

for (const n of [8, 16, 64, 1024, 1048576]) {
    const arr = Array.from({length: n}, (_, i) => i);
    maxDepth = 0;
    maxDCDepth(arr, 0, n - 1, 0);
    console.log(`n=${String(n).padStart(7)}: depth=${maxDepth} (log₂n=${Math.log2(n)})`);
}
// Depth = log₂(n), confirmed!

// === PREVIEW: THE TWO O(n log n) SORTS ===

console.log("\n=== Preview ===");
console.log("Merge sort:  divide by position (split in half), conquer both, merge");
console.log("Quicksort:   divide by value (partition around pivot), conquer both");
console.log("");
console.log("Both are O(n log n), but with different tradeoffs:");
console.log("  Merge sort:  stable, guaranteed O(n log n), needs O(n) extra space");
console.log("  Quicksort:   unstable, O(n log n) average (O(n²) worst), in-place");
```

## C99 Implementation

```c
/* divide-and-conquer.c */
/* Compile: gcc -std=c99 -Wall divide-and-conquer.c -o divide-and-conquer */

#include <stdio.h>
#include <stdlib.h>
#include <math.h>

/* === MAX BY DIVIDE AND CONQUER === */

int maxDC(int arr[], int low, int high) {
    if (low == high) return arr[low];

    int mid = low + (high - low) / 2;
    int leftMax = maxDC(arr, low, mid);
    int rightMax = maxDC(arr, mid + 1, high);
    return leftMax > rightMax ? leftMax : rightMax;
}

/* === MAX DC WITH TRACE === */

int maxDCTrace(int arr[], int low, int high, int depth) {
    for (int i = 0; i < depth; i++) printf("  ");
    printf("maxDC([");
    for (int i = low; i <= high; i++) {
        printf("%d", arr[i]);
        if (i < high) printf(", ");
    }
    printf("])\n");

    if (low == high) {
        for (int i = 0; i < depth; i++) printf("  ");
        printf("  base case: %d\n", arr[low]);
        return arr[low];
    }

    int mid = low + (high - low) / 2;
    int leftMax = maxDCTrace(arr, low, mid, depth + 1);
    int rightMax = maxDCTrace(arr, mid + 1, high, depth + 1);
    int result = leftMax > rightMax ? leftMax : rightMax;

    for (int i = 0; i < depth; i++) printf("  ");
    printf("  max(%d, %d) = %d\n", leftMax, rightMax, result);
    return result;
}

/* === SUM BY DIVIDE AND CONQUER === */

long sumDC(int arr[], int low, int high) {
    if (low > high) return 0;
    if (low == high) return arr[low];

    int mid = low + (high - low) / 2;
    return sumDC(arr, low, mid) + sumDC(arr, mid + 1, high);
}

/* === MERGE TWO SORTED ARRAYS === */

void merge(int left[], int leftLen, int right[], int rightLen, int result[]) {
    int i = 0, j = 0, k = 0;

    while (i < leftLen && j < rightLen) {
        if (left[i] <= right[j]) {
            result[k++] = left[i++];
        } else {
            result[k++] = right[j++];
        }
    }

    while (i < leftLen) result[k++] = left[i++];
    while (j < rightLen) result[k++] = right[j++];
}

void printArray(int arr[], int len) {
    printf("[");
    for (int i = 0; i < len; i++) {
        printf("%d", arr[i]);
        if (i < len - 1) printf(", ");
    }
    printf("]");
}

int main(void) {
    /* Max by DC */
    printf("=== Max by divide and conquer ===\n");
    int a1[] = {3, 7, 2, 9, 1, 5};
    printf("max([3,7,2,9,1,5]) = %d\n", maxDC(a1, 0, 5));

    int a2[] = {42};
    printf("max([42])          = %d\n", maxDC(a2, 0, 0));

    int a3[] = {-3, -1, -7, -2};
    printf("max([-3,-1,-7,-2]) = %d\n", maxDC(a3, 0, 3));

    /* Traced */
    printf("\n=== Max DC traced ===\n");
    int a4[] = {3, 7, 2, 9};
    maxDCTrace(a4, 0, 3, 0);

    /* Sum */
    printf("\n=== Sum by divide and conquer ===\n");
    int a5[] = {1, 2, 3, 4, 5, 6, 7, 8};
    printf("sum([1..8]) = %ld\n", sumDC(a5, 0, 7));

    /* Merge */
    printf("\n=== Merge two sorted arrays ===\n");
    int left[] = {1, 3, 5};
    int right[] = {2, 4, 6};
    int result[6];
    merge(left, 3, right, 3, result);
    printf("merge([1,3,5], [2,4,6]) = ");
    printArray(result, 6);
    printf("\n");

    /* O(n log n) vs O(n²) */
    printf("\n=== O(n log n) vs O(n^2) growth ===\n");
    long sizes[] = {100, 1000, 10000, 100000, 1000000};
    for (int s = 0; s < 5; s++) {
        long n = sizes[s];
        long nSquared = n * n;
        long nLogN = (long)(n * log2(n));
        printf("n=%7ld: n^2=%13ld, n*logn=%10ld, ratio=%ldx\n",
               n, nSquared, nLogN, nSquared / nLogN);
    }

    /* Recursion depth */
    printf("\n=== Recursion depth ===\n");
    printf("Halving n until 1:\n");
    int depthSizes[] = {8, 16, 64, 1024};
    for (int s = 0; s < 4; s++) {
        int n = depthSizes[s];
        int depth = 0;
        int temp = n;
        while (temp > 1) { temp /= 2; depth++; }
        printf("  n=%4d: depth=%d (log2=%d)\n", n, depth, (int)log2(n));
    }

    /* Preview */
    printf("\n=== Coming next ===\n");
    printf("Merge sort:  split in half, sort both, merge — O(n log n) guaranteed\n");
    printf("Quicksort:   partition around pivot, sort both — O(n log n) average\n");

    return 0;
}
```

## Explanation

### The merge operation is the key

The merge operation takes two **sorted** arrays and combines them into one sorted array in O(n) time. It works by comparing the front elements of each array and taking the smaller one:

```
Left:  [1, 3, 5]    Right: [2, 4, 6]
        ↑                    ↑
Compare 1 vs 2: take 1    Result: [1]
        ↑                    ↑
Compare 3 vs 2: take 2    Result: [1, 2]
        ↑                    ↑
Compare 3 vs 4: take 3    Result: [1, 2, 3]
           ↑                 ↑
Compare 5 vs 4: take 4    Result: [1, 2, 3, 4]
           ↑                    ↑
Compare 5 vs 6: take 5    Result: [1, 2, 3, 4, 5]
                                 ↑
Take remaining 6           Result: [1, 2, 3, 4, 5, 6]
```

This is the same merge you implemented in the two-pointer technique (Phase 04, Exercise). Now it becomes the backbone of merge sort.

### The Master Theorem (simplified)

For divide-and-conquer recurrences of the form `T(n) = aT(n/b) + O(n^d)`:

| Condition | Result |
|-----------|--------|
| d > log_b(a) | O(n^d) |
| d = log_b(a) | O(n^d log n) |
| d < log_b(a) | O(n^(log_b a)) |

For merge sort: T(n) = 2T(n/2) + O(n). Here a=2, b=2, d=1. Since d = log₂(2) = 1, we get O(n log n). This confirms our intuitive analysis.

### Why O(n log n) is optimal for comparison-based sorting

There are n! possible orderings of n elements. A comparison-based sort must distinguish between all of them. Each comparison eliminates at most half the possibilities (like binary search). So we need at least log₂(n!) comparisons.

By Stirling's approximation: log₂(n!) ≈ n log₂ n

This means **no comparison-based sort can do better than O(n log n)**. Merge sort and quicksort (average case) achieve this lower bound.

## Caution

**"Divide and conquer seems more complex than a simple loop."** It is — for simple problems like finding the max. But for problems where the combining step is powerful (like merge sort), the complexity reduction from O(n²) to O(n log n) makes it worthwhile.

**"My divide-and-conquer function doesn't terminate."** Check that you're actually making the problem smaller. The base case should be reached when the subproblem has 0 or 1 elements.

**"O(n log n) seems close to O(n)."** It is! log₂(1,000,000) ≈ 20, so n log n ≈ 20n. It's only 20 times slower than a single pass. Compare with n² = 1,000,000n — a million times slower.

## Tips

- **Divide and conquer = recursion + combining.** If you can split a problem and combine the solutions, you might have a divide-and-conquer solution.
- **The merge operation** from Phase 04 (two-pointer merge of sorted arrays) is about to become the most important subroutine in merge sort.
- **For the canvas visualization:** show the recursion tree — splitting going down, merging coming back up. Highlight the current subproblem.
- Next: merge sort — the first O(n log n) sort, and the purest expression of divide and conquer.

## Practice Exercises

**Exercise 1 — Count by divide and conquer**
Write `countDC(arr, target, low, high)` that counts occurrences of `target` by splitting the array in half and summing the counts from each half. Verify it gives the same result as a linear scan. What's the time complexity? Implement in both languages.

**Exercise 2 — Check sorted by DC**
Write `isSortedDC(arr, low, high)` that checks if an array is sorted using divide and conquer. Split in half, check both halves, and check that the last element of the left half ≤ first element of the right half. Implement in both languages.

**Exercise 3 — Closest pair (1D)**
Given a sorted array, find the pair of elements with the smallest difference. Brute force is O(n). Can you solve it with divide and conquer? (Hint: the closest pair is either entirely in the left half, entirely in the right half, or split across the boundary.) Implement in both languages.
