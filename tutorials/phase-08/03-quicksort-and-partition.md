---
id: quicksort
phase: 8
phase_title: Efficient Sorting
sequence: 3
title: Quicksort and Partition
hints:
  - Quicksort divides by VALUE (elements less than or greater than a pivot), not by POSITION like merge sort
  - The partition step does the real work — after partitioning, the pivot is in its final sorted position
---

## Description

Quicksort is the fastest general-purpose sort in practice. Like merge sort, it uses divide and conquer — but with a fundamentally different strategy.

**Merge sort:** divide by position (split in half), then merge.
**Quicksort:** divide by value (partition around a pivot), then recurse.

### The idea

1. **Choose a pivot** — pick an element from the array
2. **Partition** — rearrange so that elements ≤ pivot are left, elements > pivot are right
3. **Recurse** — sort the left and right partitions

After partitioning, the pivot is in its **final sorted position**. It never moves again.

```
[5, 3, 8, 1, 2, 7, 4, 6]    pivot = 4

Partition: elements ≤ 4 go left, elements > 4 go right

[3, 1, 2, 4, 5, 8, 7, 6]
           ↑
      pivot is in its final position (index 3)

Now sort [3, 1, 2] and [5, 8, 7, 6] independently.
```

### Properties

| Property | Value |
|----------|-------|
| Time (best) | O(n log n) |
| Time (average) | O(n log n) |
| Time (worst) | **O(n²)** — bad pivot choices |
| Space | O(log n) — stack space for recursion |
| Stable | **No** — partitioning moves elements across the pivot |
| Adaptive | Somewhat — already sorted can be worst case |
| In-place | **Yes** — no auxiliary array needed |

### Why quicksort is faster in practice

Despite merge sort's guaranteed O(n log n), quicksort is typically 2-3× faster because:
- **In-place** — no temporary array allocation or copying
- **Cache-friendly** — works on contiguous memory
- **Small constant factors** — fewer data movements per comparison

## Pseudocode

### Lomuto partition scheme

The simplest partition: use the last element as pivot.

```
FUNCTION partition(array, low, high)
    SET pivot ← array[high]        // last element as pivot
    SET i ← low - 1               // i tracks the boundary of "≤ pivot"

    FOR j ← low TO high - 1
        IF array[j] ≤ pivot
            SET i ← i + 1
            SWAP array[i] AND array[j]

    SWAP array[i + 1] AND array[high]   // place pivot in final position
    RETURN i + 1                         // pivot's index
```

### Quicksort

```
FUNCTION quicksort(array, low, high)
    IF low < high
        SET pivotIndex ← partition(array, low, high)
        CALL quicksort(array, low, pivotIndex - 1)    // sort left
        CALL quicksort(array, pivotIndex + 1, high)   // sort right
```

### Full trace: quicksort([5, 3, 8, 1, 2, 7, 4, 6])

```
quicksort([5, 3, 8, 1, 2, 7, 4, 6], 0, 7)
  Pivot = 6 (last element)
  Partition: [5, 3, 1, 2, 4, 6, 8, 7]  pivot at index 5

  quicksort([5, 3, 1, 2, 4], 0, 4)
    Pivot = 4
    Partition: [3, 1, 2, 4, 5]  pivot at index 3

    quicksort([3, 1, 2], 0, 2)
      Pivot = 2
      Partition: [1, 2, 3]  pivot at index 1
      quicksort([1], 0, 0)  → base case
      quicksort([3], 2, 2)  → base case

    quicksort([5], 4, 4)  → base case

  quicksort([8, 7], 6, 7)
    Pivot = 7
    Partition: [7, 8]  pivot at index 6
    quicksort([], 6, 5)  → base case
    quicksort([8], 7, 7)  → base case

Result: [1, 2, 3, 4, 5, 6, 7, 8]
```

## JavaScript Implementation

```javascript
// quicksort.js

// === LOMUTO PARTITION ===

function partition(arr, low, high) {
    const pivot = arr[high];
    let i = low - 1;

    for (let j = low; j < high; j++) {
        if (arr[j] <= pivot) {
            i++;
            [arr[i], arr[j]] = [arr[j], arr[i]];  // swap
        }
    }

    [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];  // place pivot
    return i + 1;
}

// === QUICKSORT ===

function quicksort(arr, low = 0, high = arr.length - 1) {
    if (low < high) {
        const pivotIdx = partition(arr, low, high);
        quicksort(arr, low, pivotIdx - 1);
        quicksort(arr, pivotIdx + 1, high);
    }
}

// === VISUAL TRACE ===

function partitionTrace(arr, low, high, depth) {
    const indent = "  ".repeat(depth);
    const pivot = arr[high];
    let i = low - 1;

    console.log(`${indent}Pivot = ${pivot}`);

    for (let j = low; j < high; j++) {
        if (arr[j] <= pivot) {
            i++;
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
    }
    [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];

    console.log(`${indent}  → [${arr.slice(low, high + 1)}], pivot at index ${i + 1}`);
    return i + 1;
}

function quicksortTrace(arr, low = 0, high = arr.length - 1, depth = 0) {
    const indent = "  ".repeat(depth);
    if (low >= high) {
        if (low === high) console.log(`${indent}[${arr[low]}] base case`);
        return;
    }

    console.log(`${indent}quicksort([${arr.slice(low, high + 1)}])`);
    const pivotIdx = partitionTrace(arr, low, high, depth);
    quicksortTrace(arr, low, pivotIdx - 1, depth + 1);
    quicksortTrace(arr, pivotIdx + 1, high, depth + 1);
}

console.log("=== Quicksort traced ===");
quicksortTrace([5, 3, 8, 1, 2, 7, 4, 6]);

// === SORT TESTS ===

console.log("\n=== Sort tests ===");

function testSort(label, arr) {
    const copy = [...arr];
    quicksort(copy);
    console.log(`${label}: [${copy}]`);
}

testSort("Random      ", [5, 3, 8, 1, 2, 7, 4, 6]);
testSort("Already sort", [1, 2, 3, 4, 5]);
testSort("Reverse     ", [5, 4, 3, 2, 1]);
testSort("Duplicates  ", [3, 1, 4, 1, 5, 9, 2, 6, 5, 3]);
testSort("All equal   ", [7, 7, 7, 7, 7]);
testSort("Single      ", [42]);

// === PARTITION WALKTHROUGH ===

console.log("\n=== Partition walkthrough ===");
function partitionDetailed(arr, low, high) {
    const pivot = arr[high];
    let i = low - 1;

    console.log(`  Array: [${arr.slice(low, high + 1)}], pivot = ${pivot}`);
    console.log(`  i starts at ${i} (before the array)`);

    for (let j = low; j < high; j++) {
        if (arr[j] <= pivot) {
            i++;
            console.log(`  j=${j}: ${arr[j]} ≤ ${pivot}? Yes → swap arr[${i}] and arr[${j}]`);
            [arr[i], arr[j]] = [arr[j], arr[i]];
        } else {
            console.log(`  j=${j}: ${arr[j]} ≤ ${pivot}? No → skip`);
        }
        console.log(`         [${arr.slice(low, high + 1)}]  (i=${i})`);
    }

    [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
    console.log(`  Place pivot: swap arr[${i + 1}] and arr[${high}]`);
    console.log(`  Result: [${arr.slice(low, high + 1)}], pivot at index ${i + 1}`);
    return i + 1;
}

partitionDetailed([5, 3, 8, 1, 2, 7, 4, 6], 0, 7);

// === WORST CASE DEMONSTRATION ===

console.log("\n=== Worst case: already sorted input ===");
let worstComps = 0;
function partitionCount(arr, low, high) {
    const pivot = arr[high];
    let i = low - 1;
    for (let j = low; j < high; j++) {
        worstComps++;
        if (arr[j] <= pivot) { i++; [arr[i], arr[j]] = [arr[j], arr[i]]; }
    }
    [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
    return i + 1;
}

function quicksortCount(arr, low = 0, high = arr.length - 1) {
    if (low < high) {
        const p = partitionCount(arr, low, high);
        quicksortCount(arr, low, p - 1);
        quicksortCount(arr, p + 1, high);
    }
}

for (const n of [10, 50, 100, 500]) {
    // Already sorted — worst case for last-element pivot
    const sorted = [];
    for (let i = 0; i < n; i++) sorted.push(i);

    worstComps = 0;
    quicksortCount([...sorted]);
    const nSquared = n * (n - 1) / 2;
    console.log(`n=${String(n).padStart(3)}: ${worstComps} comparisons (n²/2 = ${nSquared})`);
}
console.log("Already-sorted input + last-element pivot = O(n²)!");

// === PERFORMANCE COMPARISON ===

console.log("\n=== Quicksort vs merge sort (random data) ===");
function mergeSort(arr, low = 0, high = arr.length - 1) {
    if (low >= high) return;
    const mid = low + Math.floor((high - low) / 2);
    mergeSort(arr, low, mid);
    mergeSort(arr, mid + 1, high);
    const temp = [];
    let i = low, j = mid + 1;
    while (i <= mid && j <= high) {
        if (arr[i] <= arr[j]) temp.push(arr[i++]);
        else temp.push(arr[j++]);
    }
    while (i <= mid) temp.push(arr[i++]);
    while (j <= high) temp.push(arr[j++]);
    for (let k = 0; k < temp.length; k++) arr[low + k] = temp[k];
}

for (const n of [10000, 50000, 100000]) {
    const arr = [];
    for (let i = 0; i < n; i++) arr.push(Math.floor(Math.random() * n));

    const qCopy = [...arr];
    const qStart = performance.now();
    quicksort(qCopy);
    const qTime = (performance.now() - qStart).toFixed(2);

    const mCopy = [...arr];
    const mStart = performance.now();
    mergeSort(mCopy);
    const mTime = (performance.now() - mStart).toFixed(2);

    console.log(`n=${String(n).padStart(6)}: quicksort=${qTime}ms, mergesort=${mTime}ms`);
}
```

## C99 Implementation

```c
/* quicksort.c */
/* Compile: gcc -std=c99 -Wall quicksort.c -o quicksort */

#include <stdio.h>
#include <stdlib.h>
#include <time.h>

void printArray(int arr[], int len) {
    printf("[");
    for (int i = 0; i < len; i++) {
        printf("%d", arr[i]);
        if (i < len - 1) printf(", ");
    }
    printf("]");
}

void swap(int *a, int *b) {
    int temp = *a;
    *a = *b;
    *b = temp;
}

/* === LOMUTO PARTITION === */

int partition(int arr[], int low, int high) {
    int pivot = arr[high];
    int i = low - 1;

    for (int j = low; j < high; j++) {
        if (arr[j] <= pivot) {
            i++;
            swap(&arr[i], &arr[j]);
        }
    }
    swap(&arr[i + 1], &arr[high]);
    return i + 1;
}

/* === QUICKSORT === */

void quicksort(int arr[], int low, int high) {
    if (low < high) {
        int pivotIdx = partition(arr, low, high);
        quicksort(arr, low, pivotIdx - 1);
        quicksort(arr, pivotIdx + 1, high);
    }
}

/* === QUICKSORT WITH TRACE === */

void quicksortTrace(int arr[], int low, int high, int depth) {
    if (low >= high) return;

    for (int d = 0; d < depth; d++) printf("  ");
    printf("quicksort(");
    for (int i = low; i <= high; i++) {
        printf("%d", arr[i]);
        if (i < high) printf(",");
    }
    printf(") pivot=%d\n", arr[high]);

    int pivotIdx = partition(arr, low, high);

    for (int d = 0; d < depth; d++) printf("  ");
    printf("  -> ");
    printArray(arr + low, high - low + 1);
    printf(" pivot at %d\n", pivotIdx);

    quicksortTrace(arr, low, pivotIdx - 1, depth + 1);
    quicksortTrace(arr, pivotIdx + 1, high, depth + 1);
}

/* === COUNTING === */

long qsComparisons;

int partitionCount(int arr[], int low, int high) {
    int pivot = arr[high];
    int i = low - 1;
    for (int j = low; j < high; j++) {
        qsComparisons++;
        if (arr[j] <= pivot) { i++; swap(&arr[i], &arr[j]); }
    }
    swap(&arr[i + 1], &arr[high]);
    return i + 1;
}

void quicksortCount(int arr[], int low, int high) {
    if (low < high) {
        int p = partitionCount(arr, low, high);
        quicksortCount(arr, low, p - 1);
        quicksortCount(arr, p + 1, high);
    }
}

int main(void) {
    srand(42);

    /* Trace */
    printf("=== Quicksort traced ===\n");
    int trace[] = {5, 3, 8, 1, 2, 7, 4, 6};
    quicksortTrace(trace, 0, 7, 0);
    printf("Result: ");
    printArray(trace, 8);
    printf("\n");

    /* Sort tests */
    printf("\n=== Sort tests ===\n");
    int t1[] = {5, 3, 8, 1, 2, 7, 4, 6};
    quicksort(t1, 0, 7);
    printf("Random:   "); printArray(t1, 8); printf("\n");

    int t2[] = {5, 4, 3, 2, 1};
    quicksort(t2, 0, 4);
    printf("Reversed: "); printArray(t2, 5); printf("\n");

    int t3[] = {3, 1, 4, 1, 5, 9, 2, 6, 5, 3};
    quicksort(t3, 0, 9);
    printf("Dups:     "); printArray(t3, 10); printf("\n");

    /* Worst case */
    printf("\n=== Worst case: sorted input ===\n");
    int worstSizes[] = {10, 50, 100, 500};
    for (int s = 0; s < 4; s++) {
        int n = worstSizes[s];
        int *arr = malloc(n * sizeof(int));
        for (int i = 0; i < n; i++) arr[i] = i;

        qsComparisons = 0;
        quicksortCount(arr, 0, n - 1);
        printf("n=%3d: %ld comparisons (n^2/2 = %d)\n",
               n, qsComparisons, n * (n - 1) / 2);
        free(arr);
    }

    /* Performance: quicksort vs mergesort */
    printf("\n=== Quicksort vs merge sort (random) ===\n");
    int perfSizes[] = {10000, 50000, 100000};
    for (int s = 0; s < 3; s++) {
        int n = perfSizes[s];
        int *arr1 = malloc(n * sizeof(int));
        int *arr2 = malloc(n * sizeof(int));
        for (int i = 0; i < n; i++) {
            arr1[i] = rand() % n;
            arr2[i] = arr1[i];
        }

        clock_t start = clock();
        quicksort(arr1, 0, n - 1);
        double qMs = (double)(clock() - start) / CLOCKS_PER_SEC * 1000;

        /* Simple merge sort for comparison */
        int *tmp = malloc(n * sizeof(int));
        start = clock();
        /* Use stdlib qsort as merge sort proxy */
        /* (actual merge sort omitted for brevity — see tutorial 02) */
        qsort(arr2, n, sizeof(int), (int(*)(const void*,const void*))
              ({ int cmp(const void *a, const void *b) { return *(int*)a - *(int*)b; } cmp; }));
        double mMs = (double)(clock() - start) / CLOCKS_PER_SEC * 1000;

        printf("n=%6d: quicksort=%.2fms, stdlib sort=%.2fms\n", n, qMs, mMs);
        free(arr1);
        free(arr2);
        free(tmp);
    }

    return 0;
}
```

## Explanation

### The Lomuto partition — step by step

```
Array: [5, 3, 8, 1, 2, 7, 4, 6]    pivot = 6
i = -1 (nothing is ≤ pivot yet)

j=0: 5 ≤ 6? Yes → i=0, swap arr[0]↔arr[0] → [5, 3, 8, 1, 2, 7, 4, 6]
j=1: 3 ≤ 6? Yes → i=1, swap arr[1]↔arr[1] → [5, 3, 8, 1, 2, 7, 4, 6]
j=2: 8 ≤ 6? No  → skip
j=3: 1 ≤ 6? Yes → i=2, swap arr[2]↔arr[3] → [5, 3, 1, 8, 2, 7, 4, 6]
j=4: 2 ≤ 6? Yes → i=3, swap arr[3]↔arr[4] → [5, 3, 1, 2, 8, 7, 4, 6]
j=5: 7 ≤ 6? No  → skip
j=6: 4 ≤ 6? Yes → i=4, swap arr[4]↔arr[6] → [5, 3, 1, 2, 4, 7, 8, 6]

Place pivot: swap arr[5]↔arr[7] → [5, 3, 1, 2, 4, 6, 8, 7]
                                               ↑
                                         pivot at index 5
```

The invariant: after the loop, elements at indices [low..i] are ≤ pivot, and elements at [i+1..high-1] are > pivot.

### Why sorted input is the worst case

With the last element as pivot:
- Sorted array `[1, 2, 3, 4, 5]`: pivot is 5 (the largest). Everything goes left, nothing goes right. The partition is maximally unbalanced.
- Next call: `[1, 2, 3, 4]` with pivot 4. Again maximally unbalanced.

This creates n levels instead of log n levels: O(n²).

```
Balanced partition:           Unbalanced partition:
     [........]                    [........]
    /          \                  /            \
 [....]     [....]            [.......]         []
 /    \     /    \            /        \
[.] [..] [..] [..]       [......]       []
                          /       \
depth: log₂ n          [......]    []
                        depth: n    ← O(n²)!
```

### Quicksort vs merge sort

| Aspect | Merge Sort | Quicksort |
|--------|-----------|-----------|
| Worst case | O(n log n) | O(n²) |
| Average case | O(n log n) | O(n log n) |
| Space | O(n) | O(log n) |
| Stable | Yes | No |
| In-place | No | Yes |
| Cache behavior | Good | Better |
| Real-world speed | Good | Faster |

Quicksort wins in practice for random data. Merge sort wins when stability or worst-case guarantees matter.

## Caution

**"My quicksort is O(n²) on sorted data."** With the last-element pivot, yes. Next tutorial covers pivot strategies that fix this.

**"Quicksort crashes with a stack overflow on large sorted input."** O(n²) also means O(n) recursion depth for unbalanced partitions. A million-element sorted array = a million stack frames. Pivot strategies and tail call optimization fix this.

**"My quicksort doesn't handle duplicates well."** With many equal elements, the Lomuto partition creates very unbalanced splits. Three-way partition (Dutch National Flag) handles this — we'll cover it next.

## Tips

- **The partition is the heart of quicksort.** Understand Lomuto thoroughly before moving on.
- **Quicksort's partition has another use:** finding the k-th smallest element in O(n) average time (quickselect). We won't cover it in this curriculum but it's worth knowing.
- **For the canvas visualization:** show the pivot highlighted, then elements moving to its left or right during partition. After partitioning, the pivot is locked in place.
- Next: pivot strategies that prevent the O(n²) worst case.

## Practice Exercises

**Exercise 1 — Partition only**
Write a standalone `partition(arr)` function that partitions around the last element. Test with `[3, 6, 8, 2, 5, 1, 4, 7]`. Print the array after partitioning and the pivot's final index. Implement in both languages.

**Exercise 2 — Hoare partition**
Implement Hoare's partition scheme: two pointers start at opposite ends and walk toward each other, swapping pairs that are on the wrong side. This is typically faster than Lomuto (fewer swaps). Implement quicksort using Hoare partition in both languages.

**Exercise 3 — Quicksort stability test**
Sort an array of `{name, score}` objects by score using quicksort. Show that equal-score elements may change their relative order (proving instability). Compare with merge sort on the same data. Implement in both languages.
