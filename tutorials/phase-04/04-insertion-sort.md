---
id: insertion-sort
phase: 4
phase_title: Basic Sorting
sequence: 4
title: Insertion Sort
hints:
  - Think of how you sort a hand of playing cards — pick up one card at a time and slide it into the right spot
  - Insertion sort is the best simple sort in practice — it's fast on small and nearly-sorted data
---

## Description

You already know insertion sort — you just don't know you know it. When you sort a hand of playing cards, you pick up one card at a time and slide it into its correct position among the cards you've already sorted. That's insertion sort.

The strategy: maintain a sorted portion at the left. Take the next unsorted element and **insert** it into the correct position within the sorted portion by shifting elements right to make room.

```
[5, 3, 8, 1, 2]

Sorted: [5]  |  Take 3: slide into sorted → [3, 5]
Sorted: [3, 5]  |  Take 8: already in place → [3, 5, 8]
Sorted: [3, 5, 8]  |  Take 1: slide past 8, 5, 3 → [1, 3, 5, 8]
Sorted: [1, 3, 5, 8]  |  Take 2: slide past 8, 5, 3 → [1, 2, 3, 5, 8]
```

### Properties

| Property | Value |
|----------|-------|
| Time (best) | **O(n)** — already sorted, just one comparison per element |
| Time (average) | O(n²) |
| Time (worst) | O(n²) — reverse sorted |
| Space | O(1) — in-place |
| Stable | **Yes** — equal elements keep their relative order |
| Adaptive | **Yes** — faster on nearly-sorted data |

Insertion sort is the winner among simple sorts for practical use. Its O(n) best case and low overhead make it the default choice for small arrays (under ~20-50 elements). In fact, highly optimized sorts like Timsort (used in Python and Java) switch to insertion sort for small subarrays.

## Pseudocode

```
FUNCTION insertionSort(array)
    FOR i ← 1 TO length(array) - 1
        SET key ← array[i]           // the element to insert
        SET j ← i - 1

        // Shift elements right to make room for key
        WHILE j ≥ 0 AND array[j] > key
            SET array[j + 1] ← array[j]
            SET j ← j - 1

        SET array[j + 1] ← key       // insert in the correct position
```

### Full trace: insertionSort([5, 3, 8, 1, 2])

**i=1, key=3:**
```
[5, 3, 8, 1, 2]   j=0: 5 > 3? Yes → shift 5 right  [5, 5, 8, 1, 2]
                   j=-1: stop
                   Insert 3 at position 0            [3, 5, 8, 1, 2]
```

**i=2, key=8:**
```
[3, 5, 8, 1, 2]   j=1: 5 > 8? No → stop immediately
                   Insert 8 at position 2 (stays put) [3, 5, 8, 1, 2]
```

**i=3, key=1:**
```
[3, 5, 8, 1, 2]   j=2: 8 > 1? Yes → shift  [3, 5, 8, 8, 2]
                   j=1: 5 > 1? Yes → shift  [3, 5, 5, 8, 2]
                   j=0: 3 > 1? Yes → shift  [3, 3, 5, 8, 2]
                   j=-1: stop
                   Insert 1 at position 0    [1, 3, 5, 8, 2]
```

**i=4, key=2:**
```
[1, 3, 5, 8, 2]   j=3: 8 > 2? Yes → shift  [1, 3, 5, 8, 8]
                   j=2: 5 > 2? Yes → shift  [1, 3, 5, 5, 8]
                   j=1: 3 > 2? Yes → shift  [1, 3, 3, 5, 8]
                   j=0: 1 > 2? No → stop
                   Insert 2 at position 1    [1, 2, 3, 5, 8]
```

**Result:** `[1, 2, 3, 5, 8]`

## JavaScript Implementation

```javascript
// insertion-sort.js

function insertionSort(arr) {
    let comparisons = 0;
    let shifts = 0;

    for (let i = 1; i < arr.length; i++) {
        const key = arr[i];
        let j = i - 1;

        while (j >= 0 && arr[j] > key) {
            comparisons++;
            arr[j + 1] = arr[j];    // shift right
            shifts++;
            j--;
        }
        if (j >= 0) comparisons++;   // the comparison that stopped the while

        arr[j + 1] = key;           // insert
    }

    return { comparisons, shifts };
}

// === VISUAL TRACE ===

function insertionSortTrace(arr) {
    console.log(`Sorting: [${arr}]\n`);

    for (let i = 1; i < arr.length; i++) {
        const key = arr[i];
        let j = i - 1;
        let shiftCount = 0;

        while (j >= 0 && arr[j] > key) {
            arr[j + 1] = arr[j];
            shiftCount++;
            j--;
        }
        arr[j + 1] = key;

        const insertPos = j + 1;
        console.log(`i=${i}: key=${key}, shifted ${shiftCount} elements, inserted at [${insertPos}]`);
        console.log(`       [${arr}]`);
        console.log(`        ${arr.slice(0, i + 1).map(x => String(x).padStart(2)).join(", ")} ← sorted`);
        console.log();
    }

    console.log(`Result: [${arr}]`);
}

console.log("=== Visual trace ===");
insertionSortTrace([5, 3, 8, 1, 2]);

// === COUNTING OPERATIONS ===

console.log("\n=== Operation counts ===");

function testSort(label, arr) {
    const copy = [...arr];
    const stats = insertionSort(copy);
    console.log(`${label}: ${stats.comparisons} comparisons, ${stats.shifts} shifts`);
}

testSort("Random [5,3,8,1,2]", [5, 3, 8, 1, 2]);
testSort("Already sorted    ", [1, 2, 3, 4, 5]);
testSort("Reverse sorted    ", [5, 4, 3, 2, 1]);
testSort("Nearly sorted     ", [1, 2, 4, 3, 5]);

// === BEST CASE: O(n) ===

console.log("\n=== Best case demonstration ===");
for (const size of [10, 100, 1000, 10000]) {
    const sorted = [];
    for (let i = 0; i < size; i++) sorted.push(i);

    const stats = insertionSort([...sorted]);
    console.log(`Sorted n=${String(size).padStart(5)}: ${stats.comparisons} comparisons, ${stats.shifts} shifts`);
}
// All show ~n comparisons, 0 shifts — O(n)!

// === NEARLY SORTED: where insertion sort shines ===

console.log("\n=== Nearly sorted (5 elements swapped in 10000) ===");
const nearly = [];
for (let i = 0; i < 10000; i++) nearly.push(i);
// Swap 5 random pairs
for (let k = 0; k < 5; k++) {
    const a = Math.floor(Math.random() * 10000);
    const b = Math.floor(Math.random() * 10000);
    const temp = nearly[a]; nearly[a] = nearly[b]; nearly[b] = temp;
}

const nearlyStats = insertionSort([...nearly]);
console.log(`Comparisons: ${nearlyStats.comparisons}, Shifts: ${nearlyStats.shifts}`);
console.log("Much closer to O(n) than O(n²)!");

// === SCALING ===

console.log("\n=== Scaling (random data) ===");
for (const size of [100, 500, 1000, 2000, 5000]) {
    const arr = [];
    for (let i = 0; i < size; i++) arr.push(Math.floor(Math.random() * size));

    const start = performance.now();
    insertionSort(arr);
    const time = (performance.now() - start).toFixed(2);

    console.log(`n=${String(size).padStart(4)}: ${time}ms`);
}
```

## C99 Implementation

```c
/* insertion-sort.c */
/* Compile: gcc -std=c99 -Wall insertion-sort.c -o insertion-sort */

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

void insertionSort(int arr[], int length, long *comparisons, long *shifts) {
    *comparisons = 0;
    *shifts = 0;

    for (int i = 1; i < length; i++) {
        int key = arr[i];
        int j = i - 1;

        while (j >= 0 && arr[j] > key) {
            (*comparisons)++;
            arr[j + 1] = arr[j];
            (*shifts)++;
            j--;
        }
        if (j >= 0) (*comparisons)++;

        arr[j + 1] = key;
    }
}

void insertionSortTrace(int arr[], int length) {
    printf("Sorting: ");
    printArray(arr, length);
    printf("\n\n");

    for (int i = 1; i < length; i++) {
        int key = arr[i];
        int j = i - 1;
        int shiftCount = 0;

        while (j >= 0 && arr[j] > key) {
            arr[j + 1] = arr[j];
            shiftCount++;
            j--;
        }
        arr[j + 1] = key;

        printf("i=%d: key=%d, shifted %d, inserted at [%d] → ", i, key, shiftCount, j + 1);
        printArray(arr, length);
        printf("\n");
    }

    printf("\nResult: ");
    printArray(arr, length);
    printf("\n");
}

int main(void) {
    srand(42);

    /* Visual trace */
    printf("=== Visual trace ===\n");
    int demo[] = {5, 3, 8, 1, 2};
    insertionSortTrace(demo, 5);

    /* Operation counts */
    printf("\n=== Operation counts ===\n");
    long comps, shifts;

    int random[] = {5, 3, 8, 1, 2};
    insertionSort(random, 5, &comps, &shifts);
    printf("Random:    %ld comparisons, %ld shifts\n", comps, shifts);

    int sorted[] = {1, 2, 3, 4, 5};
    insertionSort(sorted, 5, &comps, &shifts);
    printf("Sorted:    %ld comparisons, %ld shifts\n", comps, shifts);

    int reversed[] = {5, 4, 3, 2, 1};
    insertionSort(reversed, 5, &comps, &shifts);
    printf("Reversed:  %ld comparisons, %ld shifts\n", comps, shifts);

    /* Best case scaling */
    printf("\n=== Best case (sorted input) ===\n");
    int bestSizes[] = {100, 1000, 10000, 100000};
    for (int s = 0; s < 4; s++) {
        int size = bestSizes[s];
        int *arr = malloc(size * sizeof(int));
        for (int i = 0; i < size; i++) arr[i] = i;

        insertionSort(arr, size, &comps, &shifts);
        printf("n=%6d: %ld comparisons, %ld shifts\n", size, comps, shifts);
        free(arr);
    }

    /* Random scaling */
    printf("\n=== Scaling (random) ===\n");
    int sizes[] = {100, 500, 1000, 2000, 5000};
    for (int s = 0; s < 5; s++) {
        int size = sizes[s];
        int *arr = malloc(size * sizeof(int));
        for (int i = 0; i < size; i++) arr[i] = rand() % size;

        clock_t start = clock();
        insertionSort(arr, size, &comps, &shifts);
        double ms = (double)(clock() - start) / CLOCKS_PER_SEC * 1000;

        printf("n=%4d: %.2fms (%ld comparisons)\n", size, ms, comps);
        free(arr);
    }

    return 0;
}
```

## Explanation

### Shifts vs swaps

Bubble sort and selection sort use **swaps** (3 assignments each). Insertion sort uses **shifts** (1 assignment each) plus one final placement. This is more efficient:

```
Swap:    temp = arr[j]; arr[j] = arr[j+1]; arr[j+1] = temp;   // 3 writes
Shift:   arr[j+1] = arr[j];                                     // 1 write
```

For inserting one element, insertion sort does k shifts + 1 write = k+1 writes. Bubble sort would need k swaps = 3k writes. Insertion sort moves less data.

### Why insertion sort is the best simple sort

1. **O(n) on sorted data.** Each element is compared once to its predecessor, passes, and the loop moves on. No other simple sort achieves this.

2. **Excellent on nearly-sorted data.** If each element is at most k positions from its correct place, insertion sort runs in O(nk). For small k, this is nearly linear.

3. **Low overhead.** No function calls, no extra data structures, simple inner loop. The constant factor is smaller than other O(n²) sorts.

4. **Stable.** Equal elements are never shifted past each other (the condition is `>`, not `>=`).

5. **Online.** It can sort elements as they arrive — you don't need the full array upfront. Each new element is inserted into the already-sorted portion.

### The invariant

After processing element `i`, the first `i + 1` elements are sorted *relative to each other* (but not necessarily in their final positions — future elements might be inserted between them).

```
After i=1: [3, 5 | 8, 1, 2]     3,5 are sorted
After i=2: [3, 5, 8 | 1, 2]     3,5,8 are sorted
After i=3: [1, 3, 5, 8 | 2]     1,3,5,8 are sorted
After i=4: [1, 2, 3, 5, 8]      Everything sorted
```

### Connection to binary search

The inner loop finds the insertion position by linear scan. Could we use binary search instead? Yes — **binary insertion sort** uses binary search to find the position in O(log n), but still needs O(n) shifts to make room. The total is still O(n²) for random data, but with fewer comparisons. This matters when comparisons are expensive (e.g., comparing strings).

## Caution

**"I used `>=` instead of `>` in the while condition."** This breaks stability. With `>=`, equal elements would be shifted past each other, changing their relative order.

**"Insertion sort is O(n²) — why would I ever use it?"** Because the constant factor matters. For small arrays (n < 50), insertion sort is often faster than O(n log n) sorts due to lower overhead. This is why Timsort, IntroSort, and other hybrid algorithms use insertion sort for small partitions.

**"The worst case is terrible."** Yes — reverse-sorted data causes maximum shifts: 1 + 2 + 3 + ... + (n-1) = n(n-1)/2. But this worst case is rare in practice. Real-world data is often partially sorted, which is insertion sort's sweet spot.

## Tips

- **Insertion sort is the "go-to" simple sort.** If you need to sort a small array or nearly-sorted data, use insertion sort.
- **The "key" pattern is important.** Saving the element in `key`, shifting elements right, then placing `key` — this is the "insert into sorted position" operation you'll see again in BST insertion (Phase 11) and heap operations (Phase 12).
- **For the canvas visualization:** show the key being "lifted" out, elements sliding right to make a gap, then the key dropping into its position.
- Next: a head-to-head comparison of all three simple sorts.

## Practice Exercises

**Exercise 1 — Binary insertion sort**
Modify insertion sort to use binary search (from Phase 03) to find the insertion position. The shifting is the same — only the search for the position changes. Compare the number of comparisons vs standard insertion sort for n=1000 random elements. Implement in both languages.

**Exercise 2 — Sort a linked structure**
Given an array of objects `[{name, score}]`, sort by score using insertion sort. Verify stability: if Alice and Bob both have score 85, and Alice was originally first, she should remain first after sorting. Implement in JS (with objects) and C (with structs).

**Exercise 3 — Insertion sort on a stream**
Simulate receiving elements one at a time. Start with an empty array. Each time a new element arrives, insert it in sorted position. Print the array after each insertion. This demonstrates insertion sort's "online" property. Input stream: `[7, 3, 9, 1, 5, 8, 2]`. Implement in both languages.
