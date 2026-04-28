---
id: cyclic-sort
phase: 29
phase_title: Linked List Patterns
sequence: 3
title: Cyclic Sort — Numbers in Their Home Index
hints:
  - When numbers are in range [0, n] or [1, n], each number belongs at a specific index
  - Swap each number to its home index — after one pass, mismatches reveal the anomaly
  - Despite the nested loop appearance, cyclic sort is O(n) because each element moves at most once
---

## Description

Imagine a game of musical chairs, but there is no music and no competition. There are `n` chairs numbered 0 through n-1, and `n` people, each wearing a jersey with a number on it. Person 3 belongs in chair 3. Person 0 belongs in chair 0. Your job is to get everyone to sit in their assigned chair by swapping people around.

That is cyclic sort in a nutshell. When you have an array of `n` numbers drawn from a known range — like `[0, n-1]`, `[0, n]`, or `[1, n]` — each number has a "home index" where it naturally belongs. Cyclic sort places every number at its home by repeatedly swapping the current element with whatever is sitting in its home position.

Why is this useful? Once every number is in its home, any index where the number does NOT match tells you something important. That mismatch reveals the anomaly — a missing number, a duplicate, or an extra value. This is the core insight behind several classic interview problems.

Here are the problems that scream "cyclic sort":

- **"Find the missing number"** — You have `n` numbers from the range `[0, n]` with exactly one missing. After cyclic sort, the index holding the wrong number is your answer.
- **"Find all missing numbers"** — Same idea, but multiple numbers can be missing (and duplicates fill their spots).
- **"Find the duplicate"** — You have `n+1` numbers from `[1, n]`, one appears twice. After cyclic sort, the number that cannot go home (because its home is already occupied by a copy of itself) is the duplicate.
- **"First missing positive"** — Given an unsorted array with any integers, find the smallest positive integer that is missing. This one requires ignoring negatives and out-of-range values first, then applying cyclic sort on the rest.

The pattern recognition rule: **if the problem gives you n numbers from a contiguous range and asks about missing or duplicate values, think cyclic sort.**

## Pseudocode

### Cyclic Sort

Place each number at its correct index. For a range `[0, n-1]`, number `x` belongs at index `x`. Keep swapping `arr[i]` to its home until the number at index `i` is already correct, then move on.

```
FUNCTION cyclicSort(arr)
    i ← 0
    WHILE i < length(arr)
        correctIndex ← arr[i]
        IF arr[i] ≠ arr[correctIndex]
            SWAP arr[i] AND arr[correctIndex]
        ELSE
            i ← i + 1
    RETURN arr
```

### Find Missing Number

Given an array of `n` numbers from range `[0, n]` with one missing, find it. Place each number at its home (number `x` goes to index `x`). Skip any number equal to `n` since there is no index `n`. After sorting, scan for the index that does not match.

```
FUNCTION findMissingNumber(arr)
    i ← 0
    n ← length(arr)
    WHILE i < n
        correctIndex ← arr[i]
        IF arr[i] < n AND arr[i] ≠ arr[correctIndex]
            SWAP arr[i] AND arr[correctIndex]
        ELSE
            i ← i + 1

    FOR i ← 0 TO n - 1
        IF arr[i] ≠ i
            RETURN i
    RETURN n
```

### Find Duplicate

Given an array of `n+1` numbers from range `[1, n]`, one number appears twice. Place each number at its home (number `x` goes to index `x-1` for 1-indexed range). When you try to swap and the destination already holds the correct value, you have found the duplicate.

```
FUNCTION findDuplicate(arr)
    i ← 0
    WHILE i < length(arr)
        correctIndex ← arr[i] - 1
        IF arr[i] ≠ arr[correctIndex]
            SWAP arr[i] AND arr[correctIndex]
        ELSE
            IF arr[i] ≠ i + 1
                RETURN arr[i]
            i ← i + 1
    RETURN -1
```

### First Missing Positive

Given an unsorted array of any integers (including negatives and zeros), find the smallest missing positive integer. The answer must be in range `[1, n]` or it is `n+1`. Ignore values that are non-positive or greater than `n`, and place the rest at their homes.

```
FUNCTION firstMissingPositive(arr)
    n ← length(arr)
    i ← 0
    WHILE i < n
        correctIndex ← arr[i] - 1
        IF arr[i] > 0 AND arr[i] <= n AND arr[i] ≠ arr[correctIndex]
            SWAP arr[i] AND arr[correctIndex]
        ELSE
            i ← i + 1

    FOR i ← 0 TO n - 1
        IF arr[i] ≠ i + 1
            RETURN i + 1
    RETURN n + 1
```

## JavaScript Implementation

```javascript
// --- 1. Cyclic Sort ---
function cyclicSort(arr) {
    let i = 0;
    while (i < arr.length) {
        const correctIndex = arr[i];
        if (arr[i] !== arr[correctIndex]) {
            // Swap arr[i] to its home
            [arr[i], arr[correctIndex]] = [arr[correctIndex], arr[i]];
        } else {
            i++;
        }
    }
    return arr;
}

// --- 2. Find Missing Number ---
// Numbers [0, n] with one missing, array has n elements
function findMissingNumber(arr) {
    let i = 0;
    const n = arr.length;

    while (i < n) {
        const correctIndex = arr[i];
        // Skip n (no index n exists) and skip if already in place
        if (arr[i] < n && arr[i] !== arr[correctIndex]) {
            [arr[i], arr[correctIndex]] = [arr[correctIndex], arr[i]];
        } else {
            i++;
        }
    }

    // The index where the number doesn't match is the missing one
    for (let i = 0; i < n; i++) {
        if (arr[i] !== i) return i;
    }
    return n; // All 0..n-1 are present, so n is missing
}

// --- 3. Find Duplicate ---
// n+1 numbers from [1, n], one duplicate
function findDuplicate(arr) {
    let i = 0;
    while (i < arr.length) {
        const correctIndex = arr[i] - 1; // 1-indexed: number x belongs at index x-1
        if (arr[i] !== arr[correctIndex]) {
            [arr[i], arr[correctIndex]] = [arr[correctIndex], arr[i]];
        } else {
            // If arr[i] is already at its home but we're not at correctIndex,
            // then arr[i] is the duplicate
            if (arr[i] !== i + 1) {
                return arr[i];
            }
            i++;
        }
    }
    return -1;
}

// --- 4. First Missing Positive ---
// Any integers, find smallest missing positive
function firstMissingPositive(arr) {
    const n = arr.length;
    let i = 0;

    while (i < n) {
        const correctIndex = arr[i] - 1; // number x belongs at index x-1
        // Only process values in [1, n] that are not already in place
        if (arr[i] > 0 && arr[i] <= n && arr[i] !== arr[correctIndex]) {
            [arr[i], arr[correctIndex]] = [arr[correctIndex], arr[i]];
        } else {
            i++;
        }
    }

    // First index where arr[i] !== i+1 gives the answer
    for (let i = 0; i < n; i++) {
        if (arr[i] !== i + 1) return i + 1;
    }
    return n + 1; // All 1..n are present
}

// --- Demo ---
console.log("=== Cyclic Sort ===");
console.log(cyclicSort([3, 0, 4, 1, 2]));
// [0, 1, 2, 3, 4]
console.log(cyclicSort([2, 0, 1, 4, 3]));
// [0, 1, 2, 3, 4]

console.log("\n=== Find Missing Number ===");
console.log(findMissingNumber([3, 0, 1]));        // 2
console.log(findMissingNumber([0, 1]));            // 2
console.log(findMissingNumber([9,6,4,2,3,5,7,0,1])); // 8

console.log("\n=== Find Duplicate ===");
console.log(findDuplicate([1, 3, 4, 2, 2]));      // 2
console.log(findDuplicate([3, 1, 3, 4, 2]));      // 3

console.log("\n=== First Missing Positive ===");
console.log(firstMissingPositive([1, 2, 0]));       // 3
console.log(firstMissingPositive([3, 4, -1, 1]));   // 2
console.log(firstMissingPositive([7, 8, 9, 11, 12])); // 1

// Expected output:
// === Cyclic Sort ===
// [ 0, 1, 2, 3, 4 ]
// [ 0, 1, 2, 3, 4 ]
//
// === Find Missing Number ===
// 2
// 2
// 8
//
// === Find Duplicate ===
// 2
// 3
//
// === First Missing Positive ===
// 3
// 2
// 1
```

## C99 Implementation

```c
#include <stdio.h>

/* ─── Helper: swap two integers ─── */

void swap(int *a, int *b) {
    int tmp = *a;
    *a = *b;
    *b = tmp;
}

/* ─── Helper: print an array ─── */

void printArray(const int *arr, int n) {
    printf("[");
    for (int i = 0; i < n; i++) {
        printf("%d", arr[i]);
        if (i < n - 1) printf(", ");
    }
    printf("]\n");
}

/* ─── 1. Cyclic Sort ─── */
/* Numbers in range [0, n-1]. Place each at its home index. */

void cyclicSort(int *arr, int n) {
    int i = 0;
    while (i < n) {
        int correctIndex = arr[i];
        if (arr[i] != arr[correctIndex]) {
            swap(&arr[i], &arr[correctIndex]);
        } else {
            i++;
        }
    }
}

/* ─── 2. Find Missing Number ─── */
/* n numbers from range [0, n], one missing. Returns the missing number. */

int findMissingNumber(int *arr, int n) {
    int i = 0;
    while (i < n) {
        int correctIndex = arr[i];
        if (arr[i] < n && arr[i] != arr[correctIndex]) {
            swap(&arr[i], &arr[correctIndex]);
        } else {
            i++;
        }
    }

    for (int i = 0; i < n; i++) {
        if (arr[i] != i) return i;
    }
    return n;
}

/* ─── 3. Find Duplicate ─── */
/* n+1 numbers from range [1, n], one duplicate. Returns the duplicate. */

int findDuplicate(int *arr, int n) {
    int i = 0;
    while (i < n) {
        int correctIndex = arr[i] - 1; /* 1-indexed: x goes to index x-1 */
        if (arr[i] != arr[correctIndex]) {
            swap(&arr[i], &arr[correctIndex]);
        } else {
            if (arr[i] != i + 1) {
                return arr[i];
            }
            i++;
        }
    }
    return -1;
}

/* ─── 4. First Missing Positive ─── */
/* Any integers. Returns smallest missing positive. */

int firstMissingPositive(int *arr, int n) {
    int i = 0;
    while (i < n) {
        int correctIndex = arr[i] - 1;
        if (arr[i] > 0 && arr[i] <= n && arr[i] != arr[correctIndex]) {
            swap(&arr[i], &arr[correctIndex]);
        } else {
            i++;
        }
    }

    for (int i = 0; i < n; i++) {
        if (arr[i] != i + 1) return i + 1;
    }
    return n + 1;
}

/* ─── Demo ─── */

int main(void) {
    printf("=== Cyclic Sort ===\n");
    int a1[] = {3, 0, 4, 1, 2};
    cyclicSort(a1, 5);
    printArray(a1, 5);

    int a2[] = {2, 0, 1, 4, 3};
    cyclicSort(a2, 5);
    printArray(a2, 5);

    printf("\n=== Find Missing Number ===\n");
    int m1[] = {3, 0, 1};
    printf("%d\n", findMissingNumber(m1, 3));

    int m2[] = {0, 1};
    printf("%d\n", findMissingNumber(m2, 2));

    int m3[] = {9, 6, 4, 2, 3, 5, 7, 0, 1};
    printf("%d\n", findMissingNumber(m3, 9));

    printf("\n=== Find Duplicate ===\n");
    int d1[] = {1, 3, 4, 2, 2};
    printf("%d\n", findDuplicate(d1, 5));

    int d2[] = {3, 1, 3, 4, 2};
    printf("%d\n", findDuplicate(d2, 5));

    printf("\n=== First Missing Positive ===\n");
    int p1[] = {1, 2, 0};
    printf("%d\n", firstMissingPositive(p1, 3));

    int p2[] = {3, 4, -1, 1};
    printf("%d\n", firstMissingPositive(p2, 4));

    int p3[] = {7, 8, 9, 11, 12};
    printf("%d\n", firstMissingPositive(p3, 5));

    return 0;
}

// Expected output:
// === Cyclic Sort ===
// [0, 1, 2, 3, 4]
// [0, 1, 2, 3, 4]
//
// === Find Missing Number ===
// 2
// 2
// 8
//
// === Find Duplicate ===
// 2
// 3
//
// === First Missing Positive ===
// 3
// 2
// 1
```

## Explanation

### Cyclic Sort: Swapping Numbers to Their Homes

Let us trace cyclic sort on `[3, 0, 4, 1, 2]`. Each number's "home" is the index equal to its value: number 3 belongs at index 3, number 0 at index 0, and so on.

```
Initial:  [3, 0, 4, 1, 2]    i=0

i=0: arr[0]=3, home=3. arr[0]≠arr[3] (3≠1), so SWAP arr[0] and arr[3]
         [1, 0, 4, 3, 2]    i=0  (don't advance — check new arr[0])

i=0: arr[0]=1, home=1. arr[0]≠arr[1] (1≠0), so SWAP arr[0] and arr[1]
         [0, 1, 4, 3, 2]    i=0

i=0: arr[0]=0, home=0. arr[0]=arr[0] (already home!) → i++
         [0, 1, 4, 3, 2]    i=1

i=1: arr[1]=1, home=1. Already home → i++
         [0, 1, 4, 3, 2]    i=2

i=2: arr[2]=4, home=4. arr[2]≠arr[4] (4≠2), so SWAP arr[2] and arr[4]
         [0, 1, 2, 3, 4]    i=2

i=2: arr[2]=2, home=2. Already home → i++
i=3: arr[3]=3, home=3. Already home → i++
i=4: arr[4]=4, home=4. Already home → i++

Result:  [0, 1, 2, 3, 4]
```

Notice how the code looks like it could be O(n^2) — there is a `while` loop and inside it we sometimes do not advance `i`, instead performing a swap. But here is the key insight: **every swap places exactly one element at its correct home, and once an element is home it never moves again.** There are `n` elements, so at most `n` swaps can happen across the entire run. The `i++` steps also happen at most `n` times. Total work: at most `2n` operations, which is O(n).

```
Why O(n) despite the "nested" look:
┌──────────────────────────────────────────┐
│  Each element moves AT MOST once.        │
│  n elements → at most n swaps total.     │
│  i advances n times total.               │
│  Total operations ≤ 2n → O(n).           │
└──────────────────────────────────────────┘
```

### Find Missing Number: The Mismatch Reveals All

After running cyclic sort on `[3, 0, 1]` (range `[0, 3]`, missing one number):

```
Initial:  [3, 0, 1]    n=3

i=0: arr[0]=3, but 3 = n, no valid home → i++
i=1: arr[1]=0, home=0. arr[1]≠arr[0] (0≠3), SWAP → [0, 3, 1]
i=1: arr[1]=3, but 3 = n → i++
i=2: arr[2]=1, home=1. arr[2]≠arr[1] (1≠3), SWAP → [0, 1, 3]
i=2: arr[2]=3, but 3 = n → i++

After sort:  [0, 1, 3]

Scan: arr[0]=0 ✓, arr[1]=1 ✓, arr[2]=3 ✗ (expected 2)
Answer: 2
```

The number `n` (which is 3 here) has no home index — our array only has indices 0 through n-1. So we skip it during sorting, and it ends up occupying the spot of whatever number is missing. The scan at the end finds that mismatch.

### First Missing Positive: Handling the Messy Input

This problem is the hardest of the four because the input can contain negatives, zeros, and numbers way out of range. The trick is realizing that the answer must be in the range `[1, n]` (where `n` is the array length), or it is `n+1`. Why? If all of `1, 2, ..., n` are present, the answer is `n+1`. Otherwise, at least one value in `[1, n]` is missing.

Trace `[3, 4, -1, 1]` (n=4):

```
Initial:  [3, 4, -1, 1]    i=0

i=0: arr[0]=3, correctIndex=2. arr[0]≠arr[2] (3≠-1), SWAP
         [−1, 4, 3, 1]    i=0
i=0: arr[0]=−1. Not in [1,4] → skip, i++

i=1: arr[1]=4, correctIndex=3. arr[1]≠arr[3] (4≠1), SWAP
         [−1, 1, 3, 4]    i=1
i=1: arr[1]=1, correctIndex=0. arr[1]≠arr[0] (1≠−1), SWAP
         [1, −1, 3, 4]    i=1
i=1: arr[1]=−1. Not in [1,4] → skip, i++

i=2: arr[2]=3, correctIndex=2. Already home → i++
i=3: arr[3]=4, correctIndex=3. Already home → i++

After sort:  [1, −1, 3, 4]

Scan: arr[0]=1 ✓, arr[1]=−1 ✗ (expected 2)
Answer: 2
```

The `-1` could not be placed anywhere (it is not a positive integer in our range), so it just sits wherever it ends up. After sorting, index 1 should hold `2`, but it holds `-1` instead. The first missing positive is 2.

**Time complexity for all four algorithms:** O(n). Each element is swapped at most once.

**Space complexity for all four:** O(1). We sort in-place using only a few variables.

## Caution

**Infinite loop from swapping equal values.** This is the single most dangerous bug in cyclic sort. If you write the swap condition as `arr[i] !== correctIndex` instead of `arr[i] !== arr[correctIndex]`, or if you forget the guard entirely, you can end up swapping two copies of the same number back and forth forever. For example, in `findDuplicate([1, 3, 4, 2, 2])`, when two copies of `2` exist, at some point `arr[i] = 2` and `arr[correctIndex] = 2`. If you swap them, nothing changes, and you try to swap again, and again, forever. The condition `arr[i] !== arr[correctIndex]` catches this: if the value at the destination already matches, there is nothing to do.

**0-indexed vs 1-indexed ranges.** When numbers are from `[0, n-1]` or `[0, n]`, number `x` belongs at index `x`. When numbers are from `[1, n]`, number `x` belongs at index `x-1`. Mixing these up shifts every number by one position, and your results will be completely wrong. Before writing any cyclic sort code, ask yourself: "Does number `x` go to index `x` or index `x-1`?"

**The missing number `n` in `findMissingNumber`.** The range is `[0, n]` but the array has only `n` slots (indices 0 to n-1). The number `n` has no home. You must skip it during the sorting phase (check `arr[i] < n`). If you do not skip it, you will attempt to access `arr[n]`, which is out of bounds — an array overrun that causes undefined behavior in C and unpredictable results in JavaScript.

**In `firstMissingPositive`, non-positive and out-of-range values must be ignored.** If `arr[i]` is 0, negative, or greater than `n`, do not try to place it. Just move on. The condition `arr[i] > 0 && arr[i] <= n` is essential. Without it, you will compute a `correctIndex` that is negative or beyond the array bounds.

**Modifying the input array.** Cyclic sort works in-place, which means it destroys the original array. If the problem requires you to preserve the original data, make a copy first. In interviews, mention this tradeoff when discussing the solution.

## Tips

**Cyclic sort is O(n) time and O(1) space — much better than alternatives.** You could find a missing number by sorting the array first (O(n log n) time) or by using a hash set (O(n) space). Cyclic sort beats both: linear time, constant space. This makes it the optimal approach for these problems, and interviewers notice when you reach for it.

**This is a niche but powerful pattern.** Cyclic sort applies to a specific class of problems — roughly 5-6 classic interview questions — but when it applies, nothing else matches it. The key trigger is: "contiguous range of integers" + "missing or duplicate." If you see those two ingredients, cyclic sort should be your first thought.

**The pattern extends beyond the four problems here.** Once you are comfortable with cyclic sort, you can solve variations like: find all duplicates in `[1, n]`, find the corrupt pair (one missing + one duplicate), and find all missing numbers. They all follow the same template: sort in-place, then scan for mismatches.

**Connect this to the mathematical approach.** For `findMissingNumber`, you could also compute `sum(0..n) - sum(array)`. That is O(n) time and O(1) space too, but it risks integer overflow for large `n`. The cyclic sort approach avoids overflow entirely. In interviews, mention both approaches and explain why cyclic sort generalizes better (it handles "find all missing" and "find duplicate," while the sum trick does not).

**Think of cyclic sort as a permutation repair.** The input array is a permutation of `[0, n-1]` (with some disruption — missing or duplicate elements). Cyclic sort "repairs" the permutation by moving each element to its natural position. This perspective connects to the mathematical concept of permutation cycles, which is where the name "cyclic sort" comes from.

## Practice Exercises

1. **LeetCode 268 — Missing Number** (Easy). Given an array of `n` numbers from `[0, n]`, find the missing one. Implement it with cyclic sort. After solving, compare your solution to the XOR approach and the sum approach. All three are O(n) time — what are the tradeoffs?

2. **LeetCode 448 — Find All Numbers Disappeared in an Array** (Easy). Given an array of `n` integers where each is in `[1, n]`, some elements appear twice and some are missing. Find all missing numbers. Use cyclic sort to place each number at its home, then collect every index where `arr[i] !== i + 1`. This problem tests your understanding of how duplicates occupy the spots of missing numbers.

3. **LeetCode 287 — Find the Duplicate Number** (Medium). An array of `n+1` integers where each is in `[1, n]`, exactly one number is repeated. Find it without modifying the array if you can (the Floyd cycle detection approach from the previous tutorial works here too). But first, solve it with cyclic sort to see how the two approaches compare. Note that cyclic sort modifies the array — discuss this tradeoff.

4. **LeetCode 41 — First Missing Positive** (Hard). Given an unsorted integer array, find the smallest missing positive integer. This must run in O(n) time and O(1) space. This is one of the hardest "easy to state, hard to solve" problems in all of LeetCode. The cyclic sort approach from this tutorial is the standard optimal solution. Test with edge cases: all negatives `[-1, -2, -3]` (answer: 1), consecutive from 1 `[1, 2, 3]` (answer: 4), single element `[1]` (answer: 2) and `[2]` (answer: 1).
