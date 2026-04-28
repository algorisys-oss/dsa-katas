---
id: binary-search-on-sorted-arrays
phase: 4
phase_title: Searching
sequence: 2
title: Binary Search on Sorted Arrays
hints:
  - Think of the number guessing game — "higher or lower?" eliminates half the possibilities each time
  - Binary search ONLY works on sorted data — that's the prerequisite
---

## Description

Imagine I'm thinking of a number between 1 and 100. You can guess, and I'll tell you "higher" or "lower." What's your strategy?

If you guess randomly or start from 1, you might need up to 100 guesses. But if you guess **50** first, my answer eliminates half the possibilities. Then you guess 25 or 75, eliminating half again. After just 7 guesses, you'll find any number between 1 and 100.

That's **binary search**. "Binary" means "two" — each step splits the remaining possibilities into two halves and discards one.

### The requirement: sorted data

Binary search only works if the array is **sorted**. Why? Because the comparison "is the target greater or less than the middle element?" only tells you which half to search if the array is in order.

```
Sorted:     [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]
              Target: 23
              Middle: 16
              23 > 16 → target must be in the right half ✓

Unsorted:   [38, 5, 72, 12, 2, 23, 8, 91, 56, 16]
              Target: 23
              Middle: 2
              23 > 2 → target is in the right half? Maybe, maybe not. ✗
```

### Performance

- **Time: O(log n)** — each step halves the search space
- **Space: O(1)** — just three variables (left, right, mid)

For 1 million elements:
- Linear search: up to **1,000,000** comparisons
- Binary search: at most **20** comparisons

That's the power of O(log n). Doubling the input adds just one more step.

| n | Linear search (worst) | Binary search (worst) |
|---|----------------------|---------------------|
| 100 | 100 | 7 |
| 10,000 | 10,000 | 14 |
| 1,000,000 | 1,000,000 | 20 |
| 1,000,000,000 | 1 billion | 30 |

## Pseudocode

```
FUNCTION binarySearch(array, target)
    SET left ← 0
    SET right ← length(array) - 1

    WHILE left ≤ right
        SET mid ← left + (right - left) / 2    // avoid overflow

        IF array[mid] = target
            RETURN mid                           // found it
        ELSE IF array[mid] < target
            SET left ← mid + 1                   // target is in right half
        ELSE
            SET right ← mid - 1                  // target is in left half

    RETURN -1                                    // not found
```

### Why `left + (right - left) / 2` instead of `(left + right) / 2`?

Both compute the midpoint. But `(left + right)` can overflow if `left` and `right` are large numbers (above 1 billion in C's `int`). `left + (right - left) / 2` avoids this by never adding two large numbers. This is a subtle but important detail in production code.

### Full trace

`binarySearch([2, 5, 8, 12, 16, 23, 38, 56, 72, 91], 23)`:

```
Step 1: left=0, right=9, mid=4
        array[4]=16, 16 < 23 → search right half
        left=5

Step 2: left=5, right=9, mid=7
        array[7]=56, 56 > 23 → search left half
        right=6

Step 3: left=5, right=6, mid=5
        array[5]=23, 23 = 23 → FOUND at index 5
```

Only 3 comparisons for 10 elements. Linear search would have needed 6.

Trace when target is NOT found — `binarySearch([2, 5, 8, 12, 16, 23, 38, 56, 72, 91], 20)`:

```
Step 1: left=0, right=9, mid=4
        array[4]=16, 16 < 20 → left=5

Step 2: left=5, right=9, mid=7
        array[7]=56, 56 > 20 → right=6

Step 3: left=5, right=6, mid=5
        array[5]=23, 23 > 20 → right=4

Step 4: left=5, right=4 → left > right → STOP
        Return -1 (not found)
```

The search space shrunk to zero. `left > right` means there's nowhere left to look.

## JavaScript Implementation

```javascript
// binary-search.js — O(log n) search on sorted arrays

// === BASIC BINARY SEARCH ===

function binarySearch(arr, target) {
    let left = 0;
    let right = arr.length - 1;

    while (left <= right) {
        const mid = left + Math.floor((right - left) / 2);

        if (arr[mid] === target) {
            return mid;
        } else if (arr[mid] < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }
    return -1;
}

console.log("=== Basic binary search ===");
const sorted = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91];
console.log("Array:", sorted);
console.log("Find 23:", binarySearch(sorted, 23));    // 5
console.log("Find 2:", binarySearch(sorted, 2));      // 0
console.log("Find 91:", binarySearch(sorted, 91));    // 9
console.log("Find 20:", binarySearch(sorted, 20));    // -1

// === WITH STEP COUNTER ===

function binarySearchCounted(arr, target) {
    let left = 0;
    let right = arr.length - 1;
    let steps = 0;

    while (left <= right) {
        steps++;
        const mid = left + Math.floor((right - left) / 2);

        if (arr[mid] === target) {
            return { index: mid, steps };
        } else if (arr[mid] < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }
    return { index: -1, steps };
}

// === VISUAL TRACE ===

function binarySearchTrace(arr, target) {
    let left = 0;
    let right = arr.length - 1;
    let step = 0;

    console.log(`\nSearching for ${target} in [${arr}]`);

    while (left <= right) {
        step++;
        const mid = left + Math.floor((right - left) / 2);

        // Build visual
        let visual = "  ";
        for (let i = 0; i < arr.length; i++) {
            if (i < left || i > right) {
                visual += "  . ";    // eliminated
            } else if (i === mid) {
                visual += ` [${String(arr[i]).padStart(2)}]`;  // current mid
            } else {
                visual += ` ${String(arr[i]).padStart(2)} `;
            }
        }

        const comparison = arr[mid] === target ? "FOUND!" :
                          arr[mid] < target ? `${arr[mid]} < ${target} → go right` :
                          `${arr[mid]} > ${target} → go left`;

        console.log(`Step ${step}: mid=${mid} ${visual}  ${comparison}`);

        if (arr[mid] === target) return mid;
        else if (arr[mid] < target) left = mid + 1;
        else right = mid - 1;
    }

    console.log(`  Not found after ${step} steps`);
    return -1;
}

console.log("\n=== Visual traces ===");
binarySearchTrace(sorted, 23);
binarySearchTrace(sorted, 72);
binarySearchTrace(sorted, 20);

// === COMPARISON: LINEAR vs BINARY ===

function linearSearchCounted(arr, target) {
    let steps = 0;
    for (let i = 0; i < arr.length; i++) {
        steps++;
        if (arr[i] === target) return { index: i, steps };
    }
    return { index: -1, steps };
}

console.log("\n=== Linear vs Binary: step comparison ===");
console.log("Size     | Linear (worst) | Binary (worst)");
console.log("---------|----------------|---------------");

for (const size of [10, 100, 1000, 10000, 100000, 1000000]) {
    const arr = [];
    for (let i = 0; i < size; i++) arr.push(i * 2);   // sorted evens

    const linear = linearSearchCounted(arr, -1);      // not found = worst case
    const binary = binarySearchCounted(arr, -1);

    console.log(
        `${String(size).padStart(8)} | ` +
        `${String(linear.steps).padStart(14)} | ` +
        `${String(binary.steps).padStart(13)}`
    );
}

// === EDGE CASES ===

console.log("\n=== Edge cases ===");
console.log("Empty array:", binarySearch([], 5));             // -1
console.log("Single element (found):", binarySearch([5], 5)); // 0
console.log("Single element (not):", binarySearch([5], 3));   // -1
console.log("Two elements:", binarySearch([3, 7], 7));        // 1

// Expected comparison output:
//     Size | Linear (worst) | Binary (worst)
// ---------|----------------|---------------
//       10 |             10 |             4
//      100 |            100 |             7
//     1000 |           1000 |            10
//    10000 |          10000 |            14
//   100000 |         100000 |            17
//  1000000 |        1000000 |            20
```

## C99 Implementation

```c
/* binary-search.c — O(log n) search on sorted arrays */
/* Compile: gcc -std=c99 -Wall binary-search.c -o binary-search */

#include <stdio.h>
#include <stdlib.h>

void printArray(int arr[], int length) {
    printf("[");
    for (int i = 0; i < length; i++) {
        printf("%d", arr[i]);
        if (i < length - 1) printf(", ");
    }
    printf("]");
}

/* === BASIC BINARY SEARCH === */

int binarySearch(int arr[], int length, int target) {
    int left = 0;
    int right = length - 1;

    while (left <= right) {
        int mid = left + (right - left) / 2;   /* overflow-safe midpoint */

        if (arr[mid] == target) {
            return mid;
        } else if (arr[mid] < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }
    return -1;
}

/* === WITH STEP COUNTER === */

int binarySearchCounted(int arr[], int length, int target, int *steps) {
    int left = 0;
    int right = length - 1;
    *steps = 0;

    while (left <= right) {
        (*steps)++;
        int mid = left + (right - left) / 2;

        if (arr[mid] == target) {
            return mid;
        } else if (arr[mid] < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }
    return -1;
}

/* === VISUAL TRACE === */

void binarySearchTrace(int arr[], int length, int target) {
    int left = 0;
    int right = length - 1;
    int step = 0;

    printf("\nSearching for %d:\n", target);

    while (left <= right) {
        step++;
        int mid = left + (right - left) / 2;

        printf("  Step %d: left=%d, right=%d, mid=%d, arr[mid]=%d",
               step, left, right, mid, arr[mid]);

        if (arr[mid] == target) {
            printf(" → FOUND at index %d\n", mid);
            return;
        } else if (arr[mid] < target) {
            printf(" → go right\n");
            left = mid + 1;
        } else {
            printf(" → go left\n");
            right = mid - 1;
        }
    }
    printf("  Not found after %d steps\n", step);
}

/* === LINEAR SEARCH FOR COMPARISON === */

int linearSearchCounted(int arr[], int length, int target, int *steps) {
    *steps = 0;
    for (int i = 0; i < length; i++) {
        (*steps)++;
        if (arr[i] == target) return i;
    }
    return -1;
}

int main(void) {
    int sorted[] = {2, 5, 8, 12, 16, 23, 38, 56, 72, 91};
    int len = 10;

    /* Basic search */
    printf("=== Basic binary search ===\n");
    printf("Array: ");
    printArray(sorted, len);
    printf("\n");
    printf("Find 23: %d\n", binarySearch(sorted, len, 23));    /* 5 */
    printf("Find 2: %d\n", binarySearch(sorted, len, 2));      /* 0 */
    printf("Find 91: %d\n", binarySearch(sorted, len, 91));    /* 9 */
    printf("Find 20: %d\n", binarySearch(sorted, len, 20));    /* -1 */

    /* Visual trace */
    printf("\n=== Visual traces ===");
    binarySearchTrace(sorted, len, 23);
    binarySearchTrace(sorted, len, 72);
    binarySearchTrace(sorted, len, 20);

    /* Linear vs Binary comparison */
    printf("\n=== Linear vs Binary ===\n");
    printf("%8s | %14s | %14s\n", "Size", "Linear (worst)", "Binary (worst)");
    printf("---------|----------------|---------------\n");

    int sizes[] = {10, 100, 1000, 10000, 100000};

    for (int s = 0; s < 5; s++) {
        int size = sizes[s];
        int *arr = malloc(size * sizeof(int));
        for (int i = 0; i < size; i++) arr[i] = i * 2;

        int linSteps, binSteps;
        linearSearchCounted(arr, size, -1, &linSteps);
        binarySearchCounted(arr, size, -1, &binSteps);

        printf("%8d | %14d | %14d\n", size, linSteps, binSteps);
        free(arr);
    }

    /* Edge cases */
    printf("\n=== Edge cases ===\n");
    /* Note: C99 does not allow zero-length arrays. We pass NULL with length 0.
       binarySearch handles this because the while condition (left <= right)
       is immediately false when length is 0 (right starts at -1). */
    printf("Empty array: %d\n", binarySearch(NULL, 0, 5));

    int single[] = {5};
    printf("Single (found): %d\n", binarySearch(single, 1, 5));
    printf("Single (not): %d\n", binarySearch(single, 1, 3));

    int pair[] = {3, 7};
    printf("Pair: %d\n", binarySearch(pair, 2, 7));

    return 0;
}
```

## Explanation

### The halving insight

Each comparison eliminates half the remaining elements:

```
1,000,000 elements
  → 500,000  (after 1 comparison)
  → 250,000  (after 2)
  → 125,000  (after 3)
  → ...
  → 1        (after 20 comparisons)
```

How many times can you halve n before reaching 1? That's log₂(n). For n = 1,000,000: log₂(1,000,000) ≈ 20.

This is why O(log n) is so powerful. Even for astronomically large inputs, the number of steps barely grows:
- log₂(1 billion) ≈ 30
- log₂(1 trillion) ≈ 40

### The three variables

Binary search maintains three pointers:

```
[2, 5, 8, 12, 16, 23, 38, 56, 72, 91]
 ↑                  ↑                ↑
left               mid             right
```

- **left** — the start of the remaining search space
- **right** — the end of the remaining search space
- **mid** — the element we're currently checking

After each comparison:
- Target found at mid → return mid
- Target > arr[mid] → `left = mid + 1` (discard left half)
- Target < arr[mid] → `right = mid - 1` (discard right half)

When `left > right`, the search space is empty — the target doesn't exist.

### Why `left <= right` (not `left < right`)?

If `left === right`, there's exactly one element left to check. Using `<` instead of `<=` would skip this element, potentially missing the target. This is a common off-by-one bug in binary search implementations.

### The loop invariant

At every step of the loop, if the target exists in the array, it must be between indices `left` and `right` (inclusive). This is the algorithm's **invariant** — a property that's always true. When `left > right`, the invariant tells us: the target can't be anywhere, so it doesn't exist.

## Caution

**"I used binary search on an unsorted array."** It will give wrong results silently. Binary search assumes sorted order. Always verify the array is sorted first, or sort it before searching.

**"My binary search runs forever."** Check that you're using `mid + 1` and `mid - 1` (not just `mid`). Without the `+1` and `-1`, the search space might never shrink, causing an infinite loop.

**"I used `(left + right) / 2` and got weird results with large arrays."** Integer overflow. For very large arrays in C (`int` can hold up to ~2 billion), `left + right` can exceed the maximum int value. Use `left + (right - left) / 2` instead.

**"Binary search returned an index, but I'm not sure which duplicate it found."** Standard binary search finds *an* occurrence — not necessarily the first or last. The next tutorial covers variants that find the first or last occurrence.

## Tips

- **Binary search is one of the most important algorithms in computer science.** It appears everywhere: searching sorted data, finding boundaries, optimizing functions, even in how databases index data.
- **The sorted prerequisite is important.** Sorting costs O(n log n). If you search once, linear search O(n) is cheaper than sorting O(n log n) + binary search O(log n). But if you search many times, the sorting cost is amortized over all searches.
- **Get the implementation right before moving on.** Binary search has notoriously tricky edge cases. Test with: empty arrays, single elements, first element, last element, element not present, duplicates.
- Next: binary search variants — finding the first occurrence, last occurrence, and closest value.

## Practice Exercises

**Exercise 1 — Recursive binary search**
Rewrite binary search as a recursive function. Instead of a while loop, the function calls itself with updated `left` and `right`. Base case: `left > right` → return -1. What's the space complexity? (Hint: think about the call stack.) Implement in both JS and C99.

**Exercise 2 — Count comparisons empirically**
Create sorted arrays of size 2^k for k = 1 to 20 (2, 4, 8, 16, ..., 1048576). For each, run binary search for a value that doesn't exist (worst case). Plot the number of comparisons vs k. You should see a straight line — why? Implement in either language.

**Exercise 3 — Square root by binary search**
Use binary search to find the integer square root of a number (the largest integer whose square is ≤ the number). Example: sqrt(27) = 5 (because 5² = 25 ≤ 27, but 6² = 36 > 27). Search the range 0 to n, checking if `mid * mid <= n`. Implement in both languages. This shows binary search applied to a value range, not an array.
