---
id: heap-sort
phase: 12
phase_title: Heaps and Priority Queues
sequence: 4
title: Heap Sort
hints:
  - Heap sort works in two phases — heapify the array in O(n), then repeatedly extract the max and place it at the end in O(n log n) total
  - Unlike merge sort, heap sort is in-place (O(1) extra space) and unlike quicksort, it's O(n log n) guaranteed — but it's slower in practice due to poor cache performance
---

## Description

We've seen that extracting all elements from a heap produces them in sorted order. Heap sort turns this observation into a practical in-place sorting algorithm.

### The algorithm

1. **Build a max-heap** from the array using heapify — O(n)
2. **Repeatedly extract the maximum:**
   - Swap the root (maximum) with the last element
   - Shrink the heap by 1 (the last position is now "sorted")
   - Bubble down the new root to restore the heap property
3. Repeat until the heap has one element

```
Array: [4, 10, 3, 5, 1]

Phase 1 — Build max-heap:
  [10, 5, 3, 4, 1]
        10
       /  \
      5    3
     / \
    4   1

Phase 2 — Extract max repeatedly:
  Swap 10↔1:  [1, 5, 3, 4, | 10]   bubble down → [5, 4, 3, 1, | 10]
  Swap 5↔1:   [1, 4, 3, | 5, 10]   bubble down → [4, 1, 3, | 5, 10]
  Swap 4↔3:   [3, 1, | 4, 5, 10]   bubble down → [3, 1, | 4, 5, 10]
  Swap 3↔1:   [1, | 3, 4, 5, 10]   done!

Result: [1, 3, 4, 5, 10]  ← sorted!
```

### Why max-heap for ascending sort?

We use a max-heap (not min-heap) because we place extracted elements at the **end** of the array. The largest element goes to the last position, second largest to second-to-last, etc. — producing ascending order.

If we used a min-heap, we'd get the minimum first but have no place to put it (the beginning is still part of the heap). We'd need extra space, defeating the in-place advantage.

### Complexity

| Metric | Value |
|--------|-------|
| Time (all cases) | O(n log n) |
| Space | O(1) — in-place |
| Stable | No |

Heap sort is **O(n log n) guaranteed** — no worst case like quicksort's O(n²). But in practice it's slower than quicksort due to poor cache locality (heap operations jump around the array rather than accessing sequential memory).

## Pseudocode

```
FUNCTION heapSort(array)
    SET n ← length(array)

    // Phase 1: Build max-heap
    FOR i ← n/2 - 1 DOWN TO 0
        CALL maxBubbleDown(array, n, i)

    // Phase 2: Extract max, place at end
    FOR i ← n - 1 DOWN TO 1
        SWAP array[0] AND array[i]      // max goes to sorted position
        CALL maxBubbleDown(array, i, 0)  // restore heap in reduced range

FUNCTION maxBubbleDown(array, size, i)
    WHILE true
        SET largest ← i
        SET left ← 2 * i + 1
        SET right ← 2 * i + 2
        IF left < size AND array[left] > array[largest]
            SET largest ← left
        IF right < size AND array[right] > array[largest]
            SET largest ← right
        IF largest = i
            BREAK
        SWAP array[i] AND array[largest]
        SET i ← largest
```

## JavaScript Implementation

```javascript
// heap-sort.js

// === MAX BUBBLE DOWN ===

function maxBubbleDown(arr, size, i) {
    while (true) {
        let largest = i;
        const left = 2 * i + 1;
        const right = 2 * i + 2;

        if (left < size && arr[left] > arr[largest]) largest = left;
        if (right < size && arr[right] > arr[largest]) largest = right;

        if (largest === i) break;
        [arr[i], arr[largest]] = [arr[largest], arr[i]];
        i = largest;
    }
}

// === HEAP SORT ===

function heapSort(arr) {
    const n = arr.length;

    // Phase 1: Build max-heap
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
        maxBubbleDown(arr, n, i);
    }

    // Phase 2: Extract max, place at end
    for (let i = n - 1; i > 0; i--) {
        [arr[0], arr[i]] = [arr[i], arr[0]];  // swap max to sorted position
        maxBubbleDown(arr, i, 0);               // restore heap in [0..i-1]
    }
}

// === DEMO 1: Step-by-step trace ===

console.log("=== Heap Sort — Step by Step ===");
const arr = [4, 10, 3, 5, 1, 8, 7, 2, 6, 9];
console.log(`Input: [${arr}]`);

// Phase 1: Build max-heap
const trace = [...arr];
for (let i = Math.floor(trace.length / 2) - 1; i >= 0; i--) {
    maxBubbleDown(trace, trace.length, i);
}
console.log(`\nPhase 1 — Max-heap: [${trace}]`);

// Phase 2: Extract
console.log("\nPhase 2 — Extract max:");
const sorted = [...trace];
for (let i = sorted.length - 1; i > 0; i--) {
    console.log(`  Swap ${sorted[0]}↔${sorted[i]}: `, end = "");
    [sorted[0], sorted[i]] = [sorted[i], sorted[0]];
    maxBubbleDown(sorted, i, 0);
    const heapPart = sorted.slice(0, i).join(",");
    const sortedPart = sorted.slice(i).join(",");
    console.log(`  heap=[${heapPart}] | sorted=[${sortedPart}]`);
}
console.log(`\nResult: [${sorted}]`);

// === DEMO 2: Verify correctness ===

console.log("\n=== Verify correctness ===");
const testCases = [
    [5, 3, 8, 1, 2, 7, 4, 6],
    [1, 2, 3, 4, 5],             // already sorted
    [5, 4, 3, 2, 1],             // reverse sorted
    [1, 1, 1, 1, 1],             // all equal
    [42],                         // single element
    [],                           // empty
];

for (const test of testCases) {
    const copy = [...test];
    heapSort(copy);
    const expected = [...test].sort((a, b) => a - b);
    const correct = copy.join(",") === expected.join(",");
    console.log(`  [${test}] → [${copy}] ${correct ? "✓" : "✗"}`);
}

// === DEMO 3: Comparison with other sorts ===

console.log("\n=== Performance comparison ===");

function mergeSort(arr) {
    if (arr.length <= 1) return arr;
    const mid = Math.floor(arr.length / 2);
    const left = mergeSort(arr.slice(0, mid));
    const right = mergeSort(arr.slice(mid));
    const result = [];
    let i = 0, j = 0;
    while (i < left.length && j < right.length) {
        if (left[i] <= right[j]) result.push(left[i++]);
        else result.push(right[j++]);
    }
    while (i < left.length) result.push(left[i++]);
    while (j < right.length) result.push(right[j++]);
    return result;
}

function quicksort(arr, lo = 0, hi = arr.length - 1) {
    if (lo >= hi) return;
    const pivot = arr[hi];
    let i = lo - 1;
    for (let j = lo; j < hi; j++) {
        if (arr[j] <= pivot) { i++; [arr[i], arr[j]] = [arr[j], arr[i]]; }
    }
    [arr[i + 1], arr[hi]] = [arr[hi], arr[i + 1]];
    const p = i + 1;
    quicksort(arr, lo, p - 1);
    quicksort(arr, p + 1, hi);
}

for (const n of [10000, 100000, 1000000]) {
    const data = Array.from({length: n}, () => Math.floor(Math.random() * n));

    const d1 = [...data];
    let start = performance.now();
    heapSort(d1);
    const heapMs = (performance.now() - start).toFixed(2);

    const d2 = [...data];
    start = performance.now();
    mergeSort(d2);
    const mergeMs = (performance.now() - start).toFixed(2);

    const d3 = [...data];
    start = performance.now();
    quicksort(d3);
    const quickMs = (performance.now() - start).toFixed(2);

    console.log(`  n=${String(n).padStart(7)}: heap=${heapMs}ms, merge=${mergeMs}ms, quick=${quickMs}ms`);
}

// === DEMO 4: Worst case comparison ===

console.log("\n=== Sorted input (quicksort worst case) ===");
for (const n of [10000, 50000]) {
    const sorted = Array.from({length: n}, (_, i) => i);

    const d1 = [...sorted];
    let start = performance.now();
    heapSort(d1);
    const heapMs = (performance.now() - start).toFixed(2);

    console.log(`  n=${n}: heap sort=${heapMs}ms (O(n log n) guaranteed)`);
}

// === DEMO 5: Summary table ===

console.log("\n=== Sorting algorithm comparison ===");
console.log("Algorithm      Best        Average     Worst       Space   Stable");
console.log("Bubble sort    O(n)        O(n²)       O(n²)       O(1)    Yes");
console.log("Insertion sort O(n)        O(n²)       O(n²)       O(1)    Yes");
console.log("Merge sort     O(n log n)  O(n log n)  O(n log n)  O(n)    Yes");
console.log("Quicksort      O(n log n)  O(n log n)  O(n²)       O(logn) No");
console.log("Heap sort      O(n log n)  O(n log n)  O(n log n)  O(1)    No");
console.log("Counting sort  O(n+k)      O(n+k)      O(n+k)      O(n+k)  Yes");

console.log("\nHeap sort: O(n log n) guaranteed + O(1) space = unique combination");
console.log("But slower in practice than quicksort (cache unfriendly)");

// Expected output:
// Step-by-step heap sort trace
// All test cases sort correctly
// Quicksort fastest on random, heap sort fastest on sorted
// Comprehensive comparison table
```

## C99 Implementation

```c
/* heap-sort.c */
/* Compile: gcc -std=c99 -Wall heap-sort.c -o heap-sort */

#include <stdio.h>
#include <stdlib.h>
#include <time.h>

void swap(int *a, int *b) { int t = *a; *a = *b; *b = t; }

void maxBubbleDown(int arr[], int size, int i) {
    while (1) {
        int largest = i;
        int left = 2 * i + 1;
        int right = 2 * i + 2;

        if (left < size && arr[left] > arr[largest]) largest = left;
        if (right < size && arr[right] > arr[largest]) largest = right;

        if (largest == i) break;
        swap(&arr[i], &arr[largest]);
        i = largest;
    }
}

void heapSort(int arr[], int n) {
    /* Phase 1: Build max-heap */
    for (int i = n / 2 - 1; i >= 0; i--) {
        maxBubbleDown(arr, n, i);
    }

    /* Phase 2: Extract max, place at end */
    for (int i = n - 1; i > 0; i--) {
        swap(&arr[0], &arr[i]);
        maxBubbleDown(arr, i, 0);
    }
}

void printArray(int arr[], int n) {
    printf("[");
    for (int i = 0; i < n; i++)
        printf("%d%s", arr[i], i < n - 1 ? ", " : "");
    printf("]");
}

int isSorted(int arr[], int n) {
    for (int i = 1; i < n; i++) {
        if (arr[i] < arr[i - 1]) return 0;
    }
    return 1;
}

double timeMs(clock_t start) {
    return (double)(clock() - start) / CLOCKS_PER_SEC * 1000;
}

/* Quicksort for comparison */
void quicksort(int arr[], int lo, int hi) {
    if (lo >= hi) return;
    int pivot = arr[hi];
    int i = lo - 1;
    for (int j = lo; j < hi; j++) {
        if (arr[j] <= pivot) { i++; swap(&arr[i], &arr[j]); }
    }
    swap(&arr[i + 1], &arr[hi]);
    int p = i + 1;
    quicksort(arr, lo, p - 1);
    quicksort(arr, p + 1, hi);
}

int main(void) {
    srand(42);

    /* === Step-by-step === */
    printf("=== Heap Sort — Step by Step ===\n");
    int arr[] = {4, 10, 3, 5, 1, 8, 7, 2, 6, 9};
    int n = 10;
    printf("Input: ");
    printArray(arr, n);
    printf("\n");

    /* Phase 1 */
    for (int i = n / 2 - 1; i >= 0; i--) maxBubbleDown(arr, n, i);
    printf("Max-heap: ");
    printArray(arr, n);
    printf("\n\nPhase 2 — Extract:\n");

    /* Phase 2 */
    for (int i = n - 1; i > 0; i--) {
        printf("  Swap %d<->%d: ", arr[0], arr[i]);
        swap(&arr[0], &arr[i]);
        maxBubbleDown(arr, i, 0);
        printf("heap=");
        printArray(arr, i);
        printf(" | sorted=");
        printArray(arr + i, n - i);
        printf("\n");
    }
    printf("\nResult: ");
    printArray(arr, n);
    printf(" — sorted: %s\n", isSorted(arr, n) ? "yes" : "no");

    /* === Verify === */
    printf("\n=== Verify correctness ===\n");
    int tests[][8] = {{5,3,8,1,2,7,4,6}, {1,2,3,4,5,0,0,0}, {5,4,3,2,1,0,0,0}};
    int testSizes[] = {8, 5, 5};
    for (int t = 0; t < 3; t++) {
        int sz = testSizes[t];
        printf("  ");
        printArray(tests[t], sz);
        heapSort(tests[t], sz);
        printf(" -> ");
        printArray(tests[t], sz);
        printf(" %s\n", isSorted(tests[t], sz) ? "✓" : "✗");
    }

    /* === Performance === */
    printf("\n=== Performance: heap sort vs quicksort ===\n");
    int sizes[] = {10000, 100000, 1000000};
    for (int s = 0; s < 3; s++) {
        int sz = sizes[s];
        int *d1 = malloc(sz * sizeof(int));
        int *d2 = malloc(sz * sizeof(int));
        for (int i = 0; i < sz; i++) {
            d1[i] = rand();
            d2[i] = d1[i];
        }

        clock_t start = clock();
        heapSort(d1, sz);
        double heapMs = timeMs(start);

        start = clock();
        quicksort(d2, 0, sz - 1);
        double quickMs = timeMs(start);

        printf("  n=%7d: heap=%.2fms, quick=%.2fms\n", sz, heapMs, quickMs);
        free(d1);
        free(d2);
    }

    /* === Sorted input === */
    printf("\n=== Sorted input (heap sort handles it fine) ===\n");
    for (int sz = 10000; sz <= 100000; sz *= 10) {
        int *d = malloc(sz * sizeof(int));
        for (int i = 0; i < sz; i++) d[i] = i;

        clock_t start = clock();
        heapSort(d, sz);
        double ms = timeMs(start);

        printf("  n=%6d sorted input: heap sort=%.2fms\n", sz, ms);
        free(d);
    }

    /* === Summary === */
    printf("\n=== Summary ===\n");
    printf("Heap sort: O(n log n) guaranteed, O(1) space, not stable\n");
    printf("Best for: guaranteed performance, memory-constrained environments\n");
    printf("In practice: quicksort is faster (better cache behavior)\n");
    printf("IntroSort combines both: quicksort + heap sort fallback\n");

    return 0;
}

/* Expected output:
   Step-by-step extraction
   Correctness verified
   Quicksort faster on random data
   Heap sort handles sorted input without degradation
*/
```

## Explanation

### The two phases visualized

```
Input: [4, 10, 3, 5, 1]

PHASE 1 — Build max-heap (O(n)):
  [4, 10, 3, 5, 1] → [10, 5, 3, 4, 1]

        4               10
       / \      →      /  \
     10   3           5    3
    / \              / \
   5   1            4   1

PHASE 2 — Extract max repeatedly (O(n log n)):
  [10, 5, 3, 4, 1]
   Swap 10↔1: [1, 5, 3, 4 | 10]  → bubbleDown → [5, 4, 3, 1 | 10]
   Swap 5↔1:  [1, 4, 3 | 5, 10]  → bubbleDown → [4, 1, 3 | 5, 10]
   Swap 4↔3:  [3, 1 | 4, 5, 10]  → bubbleDown → [3, 1 | 4, 5, 10]
   Swap 3↔1:  [1 | 3, 4, 5, 10]  → done!

Result: [1, 3, 4, 5, 10] ← sorted!
```

The `|` separates the heap region (left) from the sorted region (right). Each extraction shrinks the heap by 1 and grows the sorted region by 1.

### Why it's in-place

The max element is swapped to the end of the array — exactly where it belongs in the sorted output. We shrink the "heap size" parameter (but the array doesn't shrink). The sorted elements accumulate at the right end while the heap occupies the left end.

No extra array is needed — just O(1) for the swap variable.

### Why it's not stable

Heap sort can change the relative order of equal elements:

```
Input: [(3,a), (1,b), (3,c), (2,d)]

After heap sort, the two 3s might swap:
Output: [(1,b), (2,d), (3,c), (3,a)]  ← (3,a) and (3,c) reversed!
```

The heap operations (bubble up/down) don't preserve the original order of equal elements.

### Cache performance

Quicksort accesses sequential array elements (partition scans left to right). Heap sort's bubble-down jumps between indices i, 2i+1, 4i+3, etc. — these are far apart in memory, causing cache misses.

On modern hardware with 64-byte cache lines, quicksort loads ~16 integers per cache line and uses them all. Heap sort loads a cache line but only uses 1 integer before jumping elsewhere.

## Caution

**"Heap sort is always better than quicksort because it's O(n log n) guaranteed."** In practice, quicksort is 2-3× faster on random data due to cache performance. Use IntroSort (quicksort + heap sort fallback) for the best of both worlds.

**"Use a min-heap for ascending sort."** A min-heap extracts minimums, which would go at the beginning — but the beginning is still part of the heap. You'd need extra space. Use a max-heap for in-place ascending sort.

**"Heap sort is unstable, so it's useless."** Stability only matters when sorting objects by one of multiple keys. For sorting plain numbers, stability is irrelevant. And many practical applications don't need stability.

## Tips

- **Heap sort has the unique combination of O(n log n) guaranteed + O(1) space.** No other comparison sort achieves both. Merge sort needs O(n) space. Quicksort has O(n²) worst case.
- **IntroSort** (used by C++ `std::sort`) starts with quicksort, switches to heap sort if recursion depth exceeds 2 log₂ n. Best average case (quicksort) with guaranteed worst case (heap sort).
- **For the canvas visualization:** show the array with a divider between heap and sorted regions. Animate the swap-to-end and bubble-down operations. Show the sorted region growing from right to left.
- Next phase: balanced trees — AVL rotations, Red-Black trees, and B-trees for databases.

## Practice Exercises

**Exercise 1 — Heap sort with counting**
Implement heap sort and count the total number of comparisons and swaps for arrays of sizes 100, 1000, and 10000 (random data). Verify the counts are approximately n log₂ n. Compare with quicksort's counts on the same data. Implement in both languages.

**Exercise 2 — Partial sort**
Modify heap sort to find just the k largest elements (don't sort the entire array). Build a max-heap in O(n), then extract only k times. For k = 5 on a 1000-element array, this is O(n + k log n) vs O(n log n) for full sort. Time both approaches and verify speedup when k << n. Implement in both languages.

**Exercise 3 — Stable heap sort**
Make heap sort stable by pairing each element with its original index: sort `[(value, index)]` pairs, breaking ties by index. Test with `[3, 1, 3, 2, 3]` — the three 3s should maintain their relative order in the output. Implement in both languages.
