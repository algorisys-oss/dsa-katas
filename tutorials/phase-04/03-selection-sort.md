---
id: selection-sort
phase: 4
phase_title: Basic Sorting
sequence: 3
title: Selection Sort
hints:
  - Find the smallest element, put it first. Find the next smallest, put it second. Repeat.
  - Selection sort always does exactly n-1 swaps — one per position
---

## Description

Selection sort thinks differently from bubble sort. Instead of bubbling large elements to the end, it **selects** the smallest element and places it in position.

The strategy: divide the array into two parts — sorted (left) and unsorted (right). Repeatedly find the minimum element in the unsorted part and swap it with the first unsorted element.

```
[5, 3, 8, 1, 2]   Find min of entire array: 1 (at index 3)
                   Swap with position 0
[1, 3, 8, 5, 2]   Find min of remaining [3,8,5,2]: 2 (at index 4)
                   Swap with position 1
[1, 2, 8, 5, 3]   Find min of remaining [8,5,3]: 3 (at index 4)
                   Swap with position 2
[1, 2, 3, 5, 8]   Find min of remaining [5,8]: 5 (at index 3)
                   Swap with position 3 (swap with itself — no-op)
[1, 2, 3, 5, 8]   Done!
```

### Properties

| Property | Value |
|----------|-------|
| Time (best) | O(n²) — always scans for minimum |
| Time (average) | O(n²) |
| Time (worst) | O(n²) |
| Space | O(1) — in-place |
| Stable | **No** — swapping can move equal elements out of order |
| Adaptive | **No** — always does the same number of comparisons |
| Swaps | Exactly n-1 (one per position) |

Selection sort's defining trait: it minimizes **swaps**. Bubble sort might do O(n²) swaps. Selection sort always does exactly n-1. When swaps are expensive (large data structures), selection sort can be practical.

## Pseudocode

```
FUNCTION selectionSort(array)
    SET n ← length(array)
    FOR i ← 0 TO n - 2
        // Find the minimum in the unsorted portion
        SET minIndex ← i
        FOR j ← i + 1 TO n - 1
            IF array[j] < array[minIndex]
                SET minIndex ← j
        // Swap minimum with the first unsorted position
        IF minIndex ≠ i
            SWAP array[i] AND array[minIndex]
```

### Full trace: selectionSort([29, 10, 14, 37, 13])

| Pass | Unsorted portion | Min value | Min index | Swap | Array after |
|------|-----------------|-----------|-----------|------|-------------|
| i=0 | [29,10,14,37,13] | 10 | 1 | swap [0]↔[1] | [10, 29, 14, 37, 13] |
| i=1 | [29,14,37,13] | 13 | 4 | swap [1]↔[4] | [10, 13, 14, 37, 29] |
| i=2 | [14,37,29] | 14 | 2 | no swap (already in place) | [10, 13, 14, 37, 29] |
| i=3 | [37,29] | 29 | 4 | swap [3]↔[4] | [10, 13, 14, 29, 37] |

4 passes, 3 swaps, sorted!

## JavaScript Implementation

```javascript
// selection-sort.js

function selectionSort(arr) {
    const n = arr.length;
    let comparisons = 0;
    let swaps = 0;

    for (let i = 0; i < n - 1; i++) {
        let minIndex = i;

        // Find minimum in unsorted portion
        for (let j = i + 1; j < n; j++) {
            comparisons++;
            if (arr[j] < arr[minIndex]) {
                minIndex = j;
            }
        }

        // Swap with first unsorted position
        if (minIndex !== i) {
            const temp = arr[i];
            arr[i] = arr[minIndex];
            arr[minIndex] = temp;
            swaps++;
        }
    }

    return { comparisons, swaps };
}

// === VISUAL TRACE ===

function selectionSortTrace(arr) {
    const n = arr.length;
    console.log(`Sorting: [${arr}]\n`);

    for (let i = 0; i < n - 1; i++) {
        let minIndex = i;
        for (let j = i + 1; j < n; j++) {
            if (arr[j] < arr[minIndex]) {
                minIndex = j;
            }
        }

        const sorted = arr.slice(0, i).join(", ");
        const unsorted = arr.slice(i).join(", ");
        const action = minIndex !== i
            ? `swap [${i}]↔[${minIndex}]: ${arr[i]}↔${arr[minIndex]}`
            : `${arr[i]} already in place`;

        if (minIndex !== i) {
            const temp = arr[i];
            arr[i] = arr[minIndex];
            arr[minIndex] = temp;
        }

        console.log(`Pass ${i + 1}: min=${arr[i]} at index ${minIndex} → ${action}`);
        console.log(`         [${arr}]`);
        console.log(`          ${" ".repeat(i * 3)}${"─".repeat(i > 0 ? 1 : 0)} sorted: [${arr.slice(0, i + 1)}] | unsorted: [${arr.slice(i + 1)}]`);
        console.log();
    }

    console.log(`Result: [${arr}]`);
}

console.log("=== Visual trace ===");
selectionSortTrace([29, 10, 14, 37, 13]);

// === COUNTING OPERATIONS ===

console.log("\n=== Operation counts ===");

function testSort(label, arr) {
    const copy = [...arr];
    const stats = selectionSort(copy);
    console.log(`${label}: ${stats.comparisons} comparisons, ${stats.swaps} swaps → [${copy}]`);
}

testSort("Random", [29, 10, 14, 37, 13]);
testSort("Already sorted", [1, 2, 3, 4, 5]);
testSort("Reverse sorted", [5, 4, 3, 2, 1]);
testSort("All equal", [3, 3, 3, 3, 3]);

// === KEY INSIGHT: comparisons are ALWAYS the same ===
console.log("\n=== Comparisons are constant ===");
console.log("For n=5: always n(n-1)/2 = 10 comparisons");
console.log("Regardless of input order. Selection sort is NOT adaptive.");

// === WHY SELECTION SORT IS UNSTABLE ===

console.log("\n=== Instability demonstration ===");
// Consider sorting by first digit only
const items = [
    { value: "4a", key: 4 },
    { value: "2a", key: 2 },
    { value: "4b", key: 4 },
    { value: "1a", key: 1 },
];

console.log("Before:", items.map(x => x.value));
// Selection sort by key:
// i=0: min is 1a at index 3 → swap 4a↔1a → [1a, 2a, 4b, 4a]
// i=1: min is 2a at index 1 → already in place → [1a, 2a, 4b, 4a]
// i=2: min is 4a at index 3... wait, 4b and 4a are equal, picks 4b at index 2
//      → already in place → [1a, 2a, 4b, 4a]
// 4b is now BEFORE 4a — but originally 4a was first!
console.log("After:  [1a, 2a, 4b, 4a] — 4a and 4b swapped relative order");
console.log("This is UNSTABLE — equal elements changed order");

// === SCALING ===

console.log("\n=== Scaling ===");
for (const size of [100, 500, 1000, 2000, 5000]) {
    const arr = [];
    for (let i = size; i > 0; i--) arr.push(i);

    const start = performance.now();
    selectionSort(arr);
    const time = (performance.now() - start).toFixed(2);

    console.log(`n=${String(size).padStart(4)}: ${time}ms`);
}

// Expected output:
// === Visual trace ===
// Sorting: [29, 10, 14, 37, 13]
// Pass 1: min=10 at index 1 → swap [0]↔[1]: 29↔10
//          [10, 29, 14, 37, 13]
// ...
// Result: [10, 13, 14, 29, 37]
// === Operation counts ===
// Random: 10 comparisons, 3 swaps → [10,13,14,29,37]
// Already sorted: 10 comparisons, 0 swaps → [1,2,3,4,5]
// Reverse sorted: 10 comparisons, 2 swaps → [1,2,3,4,5]
// All equal: 10 comparisons, 0 swaps → [3,3,3,3,3]
```

## C99 Implementation

```c
/* selection-sort.c */
/* Compile: gcc -std=c99 -Wall selection-sort.c -o selection-sort */

#include <stdio.h>
#include <stdlib.h>
#include <time.h>

void printArray(int arr[], int length) {
    printf("[");
    for (int i = 0; i < length; i++) {
        printf("%d", arr[i]);
        if (i < length - 1) printf(", ");
    }
    printf("]");
}

void swap(int arr[], int i, int j) {
    int temp = arr[i];
    arr[i] = arr[j];
    arr[j] = temp;
}

void selectionSort(int arr[], int length, int *comparisons, int *swaps) {
    *comparisons = 0;
    *swaps = 0;

    for (int i = 0; i < length - 1; i++) {
        int minIndex = i;

        for (int j = i + 1; j < length; j++) {
            (*comparisons)++;
            if (arr[j] < arr[minIndex]) {
                minIndex = j;
            }
        }

        if (minIndex != i) {
            swap(arr, i, minIndex);
            (*swaps)++;
        }
    }
}

void selectionSortTrace(int arr[], int length) {
    printf("Sorting: ");
    printArray(arr, length);
    printf("\n\n");

    for (int i = 0; i < length - 1; i++) {
        int minIndex = i;
        for (int j = i + 1; j < length; j++) {
            if (arr[j] < arr[minIndex]) minIndex = j;
        }

        printf("Pass %d: min=%d at index %d", i + 1, arr[minIndex], minIndex);
        if (minIndex != i) {
            printf(" → swap [%d]↔[%d]\n", i, minIndex);
            swap(arr, i, minIndex);
        } else {
            printf(" → already in place\n");
        }

        printf("  Sorted: ");
        printArray(arr, i + 1);
        printf(" | Unsorted: ");
        printArray(arr + i + 1, length - i - 1);
        printf("\n\n");
    }

    printf("Result: ");
    printArray(arr, length);
    printf("\n");
}

int main(void) {
    /* Visual trace */
    printf("=== Visual trace ===\n");
    int demo[] = {29, 10, 14, 37, 13};
    selectionSortTrace(demo, 5);

    /* Operation counts */
    printf("\n=== Operation counts ===\n");
    int comps, swps;

    int random[] = {29, 10, 14, 37, 13};
    selectionSort(random, 5, &comps, &swps);
    printf("Random:    %d comparisons, %d swaps\n", comps, swps);

    int sorted[] = {1, 2, 3, 4, 5};
    selectionSort(sorted, 5, &comps, &swps);
    printf("Sorted:    %d comparisons, %d swaps\n", comps, swps);

    int reversed[] = {5, 4, 3, 2, 1};
    selectionSort(reversed, 5, &comps, &swps);
    printf("Reversed:  %d comparisons, %d swaps\n", comps, swps);

    /* Scaling */
    printf("\n=== Scaling ===\n");
    int sizes[] = {100, 500, 1000, 2000, 5000};
    for (int s = 0; s < 5; s++) {
        int size = sizes[s];
        int *arr = malloc(size * sizeof(int));
        for (int i = 0; i < size; i++) arr[i] = size - i;

        clock_t start = clock();
        selectionSort(arr, size, &comps, &swps);
        double ms = (double)(clock() - start) / CLOCKS_PER_SEC * 1000;

        printf("n=%4d: %.2fms (%d swaps)\n", size, ms, swps);
        free(arr);
    }

    return 0;
}
```

## Explanation

### Selection sort vs bubble sort

| Aspect | Bubble Sort | Selection Sort |
|--------|------------|----------------|
| Strategy | Swap adjacent out-of-order pairs | Find minimum, place it |
| Comparisons (n=5) | 4-10 (depends on input) | Always 10 |
| Swaps (n=5) | 0-10 (depends on input) | 0-4 (at most n-1) |
| Stable | Yes | No |
| Adaptive | Yes (early termination) | No (always scans fully) |
| Best for | Nearly sorted data | Minimizing swaps |

### Why selection sort is NOT adaptive

Selection sort always scans the entire unsorted portion to find the minimum. Even if the array is already sorted, it performs all n(n-1)/2 comparisons. There's no early termination because it doesn't know the minimum until it's checked everything.

### Why selection sort is NOT stable

```
Array: [4a, 2, 4b, 1]    (4a and 4b are both value 4)

Pass 1: min is 1 at index 3 → swap with index 0
        [1, 2, 4b, 4a]    ← 4a jumped PAST 4b! Original order lost.
```

The long-distance swap moves 4a after 4b. Bubble sort never has this problem because it only swaps adjacent elements.

### The invariant

After pass `i`, the first `i + 1` elements are the `i + 1` smallest elements in sorted order. They will never be moved again.

```
After pass 0: [10 | 29, 14, 37, 13]     10 is the smallest, locked in
After pass 1: [10, 13 | 14, 37, 29]     13 is the 2nd smallest, locked in
After pass 2: [10, 13, 14 | 37, 29]     14 is the 3rd smallest, locked in
After pass 3: [10, 13, 14, 29 | 37]     Done
```

The `|` marks the boundary between sorted (left) and unsorted (right).

## Caution

**"Selection sort seems worse than bubble sort — it's never adaptive!"** True for comparisons. But it makes far fewer swaps. If your elements are large structures (not simple integers), swapping is expensive. Selection sort's O(n) swaps can beat bubble sort's O(n²) swaps.

**"I forgot the `if (minIndex !== i)` check."** Without it, you'd swap an element with itself when it's already in the correct position. This isn't a bug (the result is the same), but it's a wasted operation.

**"Can I make selection sort stable?"** Yes, but it requires inserting (shifting elements) instead of swapping. That turns it into insertion sort — which we learn next.

## Tips

- **Selection sort always does the same number of comparisons.** It's predictable but never fast. Use it when swap cost dominates comparison cost.
- **The "find minimum" inner loop is the linear search from Phase 03!** Selection sort = repeated linear search for the minimum.
- **The visualization is intuitive:** scan the unsorted portion, highlight the minimum, swap it to the front. Great for canvas animation.
- Next: insertion sort — the simple sort that actually performs well in practice.

## Practice Exercises

**Exercise 1 — Selection sort maximum**
Instead of finding the minimum and placing it at the beginning, find the maximum and place it at the end. This is equivalent but mirrors bubble sort's direction. Implement in both languages and verify it produces the same result.

**Exercise 2 — Double selection sort**
In each pass, find both the minimum AND maximum of the unsorted portion. Place the minimum at the left end and the maximum at the right end. This halves the number of passes. Be careful with the swap order when the minimum or maximum is at the position you're about to swap. Implement in both languages.

**Exercise 3 — Count comparisons empirically**
Run selection sort on arrays of size 10, 50, 100, 500, 1000. Record the number of comparisons for random, sorted, and reverse-sorted inputs. Verify they're always n(n-1)/2 regardless of input order. Plot the results to confirm quadratic growth.
