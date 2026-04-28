---
id: bubble-sort
phase: 7
phase_title: Basic Sorting
sequence: 2
title: Bubble Sort
hints:
  - The largest unsorted element "bubbles up" to its correct position each pass
  - If no swaps happen during a pass, the array is already sorted — stop early
---

## Description

Bubble sort is the simplest sorting algorithm. It works by repeatedly walking through the array, comparing adjacent elements, and swapping them if they're in the wrong order. After each pass, the largest unsorted element "bubbles up" to its correct position at the end.

Imagine a line of people sorted by height. You walk along the line comparing each pair of neighbors. If the taller person is on the left, they swap. After one full walk, the tallest person ends up at the far right. After two walks, the two tallest are in place. Keep walking until no swaps are needed.

### Properties

| Property | Value |
|----------|-------|
| Time (best) | O(n) — already sorted, one pass with no swaps |
| Time (average) | O(n²) |
| Time (worst) | O(n²) — reverse sorted |
| Space | O(1) — in-place |
| Stable | Yes — equal elements keep their relative order |
| Adaptive | Yes — faster on nearly-sorted data |

## Pseudocode

```
FUNCTION bubbleSort(array)
    SET n ← length(array)
    FOR i ← 0 TO n - 2
        SET swapped ← false
        FOR j ← 0 TO n - 2 - i          // -i because last i elements are sorted
            IF array[j] > array[j + 1]
                SWAP array[j] AND array[j + 1]
                SET swapped ← true
        IF swapped = false
            BREAK                         // no swaps = already sorted
```

### Full trace: bubbleSort([5, 3, 8, 1, 2])

**Pass 1** (i=0): Compare all adjacent pairs, largest bubbles to end

```
[5, 3, 8, 1, 2]  j=0: 5>3? Yes → swap  [3, 5, 8, 1, 2]
[3, 5, 8, 1, 2]  j=1: 5>8? No           [3, 5, 8, 1, 2]
[3, 5, 8, 1, 2]  j=2: 8>1? Yes → swap  [3, 5, 1, 8, 2]
[3, 5, 1, 8, 2]  j=3: 8>2? Yes → swap  [3, 5, 1, 2, 8]
                  8 is now in its final position ✓
```

**Pass 2** (i=1): Ignore last element (already sorted)

```
[3, 5, 1, 2, 8]  j=0: 3>5? No           [3, 5, 1, 2, 8]
[3, 5, 1, 2, 8]  j=1: 5>1? Yes → swap  [3, 1, 5, 2, 8]
[3, 1, 5, 2, 8]  j=2: 5>2? Yes → swap  [3, 1, 2, 5, 8]
                  5 is now in its final position ✓
```

**Pass 3** (i=2):

```
[3, 1, 2, 5, 8]  j=0: 3>1? Yes → swap  [1, 3, 2, 5, 8]
[1, 3, 2, 5, 8]  j=1: 3>2? Yes → swap  [1, 2, 3, 5, 8]
                  3 is now in its final position ✓
```

**Pass 4** (i=3):

```
[1, 2, 3, 5, 8]  j=0: 1>2? No           [1, 2, 3, 5, 8]
                  No swaps → swapped = false → BREAK
```

**Result:** `[1, 2, 3, 5, 8]` — sorted in 4 passes, 7 swaps.

## JavaScript Implementation

```javascript
// bubble-sort.js

function bubbleSort(arr) {
    const n = arr.length;
    let totalSwaps = 0;
    let totalComparisons = 0;

    for (let i = 0; i < n - 1; i++) {
        let swapped = false;

        for (let j = 0; j < n - 1 - i; j++) {
            totalComparisons++;
            if (arr[j] > arr[j + 1]) {
                // Swap
                const temp = arr[j];
                arr[j] = arr[j + 1];
                arr[j + 1] = temp;
                swapped = true;
                totalSwaps++;
            }
        }

        if (!swapped) break;     // already sorted
    }

    return { comparisons: totalComparisons, swaps: totalSwaps };
}

// === VISUAL TRACE ===

function bubbleSortTrace(arr) {
    const n = arr.length;
    console.log(`Sorting: [${arr}]`);

    for (let i = 0; i < n - 1; i++) {
        let swapped = false;
        console.log(`\nPass ${i + 1}:`);

        for (let j = 0; j < n - 1 - i; j++) {
            const before = `[${arr}]`;
            if (arr[j] > arr[j + 1]) {
                const temp = arr[j];
                arr[j] = arr[j + 1];
                arr[j + 1] = temp;
                swapped = true;
                console.log(`  j=${j}: ${arr[j + 1]}>${arr[j]}? Yes → swap  [${arr}]`);
            } else {
                console.log(`  j=${j}: ${arr[j]}<=${arr[j + 1]}? No`);
            }
        }

        console.log(`  → Position ${n - 1 - i} is final: ${arr[n - 1 - i]}`);

        if (!swapped) {
            console.log("  No swaps — array is sorted!");
            break;
        }
    }
    console.log(`\nResult: [${arr}]`);
}

console.log("=== Visual trace ===");
bubbleSortTrace([5, 3, 8, 1, 2]);

// === COUNTING OPERATIONS ===

console.log("\n=== Operation counts ===");

function testSort(label, arr) {
    const copy = [...arr];
    const stats = bubbleSort(copy);
    console.log(`${label}: ${stats.comparisons} comparisons, ${stats.swaps} swaps`);
}

testSort("Random [5,3,8,1,2]", [5, 3, 8, 1, 2]);
testSort("Already sorted", [1, 2, 3, 4, 5]);
testSort("Reverse sorted", [5, 4, 3, 2, 1]);
testSort("Nearly sorted", [1, 2, 4, 3, 5]);

// === EARLY TERMINATION BENEFIT ===

console.log("\n=== Early termination ===");
const nearlySorted = [1, 2, 3, 5, 4, 6, 7, 8, 9, 10];
const copy = [...nearlySorted];
const stats = bubbleSort(copy);
console.log("Nearly sorted (10 elements):", stats);
// Few comparisons needed — early termination kicks in

// === SCALING ===

console.log("\n=== Scaling ===");
for (const size of [100, 500, 1000, 2000]) {
    // Worst case: reverse sorted
    const worst = [];
    for (let i = size; i > 0; i--) worst.push(i);

    const worstCopy = [...worst];
    const start = performance.now();
    bubbleSort(worstCopy);
    const time = (performance.now() - start).toFixed(2);

    console.log(`n=${String(size).padStart(4)}: ${time}ms`);
}
// You'll see quadratic growth — doubling n roughly quadruples the time

// Expected output:
// === Visual trace ===
// Sorting: [5,3,8,1,2]
// Pass 1:
//   j=0: 5>3? Yes → swap  [3,5,8,1,2]
//   ...
// Result: [1,2,3,5,8]
// === Operation counts ===
// Random [5,3,8,1,2]: 7 comparisons, 7 swaps (values may vary)
// Already sorted: 4 comparisons, 0 swaps
// Reverse sorted: 10 comparisons, 10 swaps
// Nearly sorted: 7 comparisons, 1 swap
```

## C99 Implementation

```c
/* bubble-sort.c */
/* Compile: gcc -std=c99 -Wall bubble-sort.c -o bubble-sort */

#include <stdio.h>
#include <time.h>
#include <stdlib.h>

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

/* Bubble sort with stats */
void bubbleSort(int arr[], int length, int *comparisons, int *swaps) {
    *comparisons = 0;
    *swaps = 0;

    for (int i = 0; i < length - 1; i++) {
        int swapped = 0;

        for (int j = 0; j < length - 1 - i; j++) {
            (*comparisons)++;
            if (arr[j] > arr[j + 1]) {
                swap(arr, j, j + 1);
                swapped = 1;
                (*swaps)++;
            }
        }

        if (!swapped) break;
    }
}

/* Bubble sort with trace */
void bubbleSortTrace(int arr[], int length) {
    printf("Sorting: ");
    printArray(arr, length);
    printf("\n");

    for (int i = 0; i < length - 1; i++) {
        int swapped = 0;
        printf("\nPass %d:\n", i + 1);

        for (int j = 0; j < length - 1 - i; j++) {
            if (arr[j] > arr[j + 1]) {
                printf("  j=%d: %d>%d → swap  ", j, arr[j], arr[j + 1]);
                swap(arr, j, j + 1);
                printArray(arr, length);
                printf("\n");
                swapped = 1;
            } else {
                printf("  j=%d: %d<=%d → no swap\n", j, arr[j], arr[j + 1]);
            }
        }

        printf("  → Position %d final: %d\n", length - 1 - i, arr[length - 1 - i]);

        if (!swapped) {
            printf("  No swaps — sorted!\n");
            break;
        }
    }

    printf("\nResult: ");
    printArray(arr, length);
    printf("\n");
}

int main(void) {
    /* Visual trace */
    printf("=== Visual trace ===\n");
    int demo[] = {5, 3, 8, 1, 2};
    bubbleSortTrace(demo, 5);

    /* Operation counts */
    printf("\n=== Operation counts ===\n");
    int comps, swps;

    int random[] = {5, 3, 8, 1, 2};
    bubbleSort(random, 5, &comps, &swps);
    printf("Random:    %d comparisons, %d swaps\n", comps, swps);

    int sorted[] = {1, 2, 3, 4, 5};
    bubbleSort(sorted, 5, &comps, &swps);
    printf("Sorted:    %d comparisons, %d swaps\n", comps, swps);

    int reversed[] = {5, 4, 3, 2, 1};
    bubbleSort(reversed, 5, &comps, &swps);
    printf("Reversed:  %d comparisons, %d swaps\n", comps, swps);

    int nearly[] = {1, 2, 4, 3, 5};
    bubbleSort(nearly, 5, &comps, &swps);
    printf("Nearly:    %d comparisons, %d swaps\n", comps, swps);

    /* Scaling */
    printf("\n=== Scaling (worst case) ===\n");
    int sizes[] = {100, 500, 1000, 2000, 5000};

    for (int s = 0; s < 5; s++) {
        int size = sizes[s];
        int *arr = malloc(size * sizeof(int));
        for (int i = 0; i < size; i++) arr[i] = size - i;  /* reverse sorted */

        clock_t start = clock();
        bubbleSort(arr, size, &comps, &swps);
        double ms = (double)(clock() - start) / CLOCKS_PER_SEC * 1000;

        printf("n=%4d: %.2fms (%d comparisons)\n", size, ms, comps);
        free(arr);
    }

    return 0;
}
```

## Explanation

### Why "bubble" sort?

Watch the largest element during Pass 1 of `[5, 3, 8, 1, 2]`:

```
[5, 3, 8, 1, 2]  → 8 is at index 2
[3, 5, 8, 1, 2]  → still at 2
[3, 5, 8, 1, 2]  → 8 compared with 1, swaps to index 3
[3, 5, 1, 8, 2]  → 8 compared with 2, swaps to index 4
[3, 5, 1, 2, 8]  → 8 has "bubbled up" to the end
```

Like a bubble rising through water, the largest element floats to the top (end) with each pass.

### The optimization: `n - 1 - i`

After pass `i`, the last `i + 1` elements are in their final sorted positions. There's no need to compare them again. The inner loop runs `n - 1 - i` times, not `n - 1`:

```
Pass 0: compare indices 0..3 (4 comparisons)  → position 4 is final
Pass 1: compare indices 0..2 (3 comparisons)  → position 3 is final
Pass 2: compare indices 0..1 (2 comparisons)  → position 2 is final
Pass 3: compare indices 0..0 (1 comparison)   → position 1 is final
                                    Total: 4+3+2+1 = 10 = n(n-1)/2
```

### Why bubble sort is stable

When `arr[j] === arr[j+1]`, we don't swap (the condition is `>`, not `>=`). Equal elements never change their relative positions. This is what makes bubble sort stable.

### The early termination optimization

If a complete pass makes no swaps, the array is sorted — we can stop. This makes bubble sort **adaptive**: on already-sorted input, it does one pass of n-1 comparisons and stops. That's O(n) best case.

Without this optimization, bubble sort always runs all n-1 passes, even on sorted input.

## Caution

**"Bubble sort is so slow — why learn it?"** It teaches the fundamental mechanics of comparison-based sorting: adjacent swaps, passes, invariants (sorted suffix grows). These concepts appear in every sorting algorithm. Also, bubble sort is genuinely useful when data is nearly sorted — it's adaptive.

**"I forgot the `- i` in the inner loop."** The sort still works but does unnecessary comparisons. Already-placed elements get compared again. Not a bug, but wasteful.

**"I used `>=` instead of `>` in the comparison."** This breaks stability. Equal elements would swap unnecessarily, potentially changing their relative order.

## Tips

- **Bubble sort is best when data is nearly sorted.** If only a few elements are out of place, bubble sort finds and fixes them quickly (close to O(n)).
- **Never use bubble sort for large random data.** O(n²) with high constant factors makes it one of the slowest sorts in practice. Selection sort and insertion sort are both better.
- **The "bubbling" visualization will help when we build the canvas animation.** Each pass, watch the largest unsorted element travel to the right through swaps.
- Next: selection sort — a different strategy that always makes exactly n-1 swaps.

## Practice Exercises

**Exercise 1 — Descending bubble sort**
Modify bubble sort to sort in descending order (largest first). What changes? Implement in both languages and test with `[3, 1, 4, 1, 5, 9, 2, 6]`.

**Exercise 2 — Count swaps**
The number of swaps bubble sort makes equals the number of **inversions** in the array (pairs where a larger element appears before a smaller one). Count the inversions in `[4, 3, 1, 2]` by hand. Verify by running bubble sort with a swap counter.

**Exercise 3 — Cocktail shaker sort**
Bubble sort always scans left-to-right. Cocktail shaker sort alternates: left-to-right, then right-to-left. This helps when small elements are stuck at the end ("turtles"). Implement it in both languages. Test on `[2, 3, 4, 5, 1]` — how many passes does regular bubble sort need vs cocktail shaker?
