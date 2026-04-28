---
id: merge-sort
phase: 11
phase_title: Efficient Sorting
sequence: 2
title: Merge Sort
hints:
  - Split in half until you have single elements (already sorted), then merge pairs back together
  - Merge sort is stable and always O(n log n) — the "safe" choice for sorting
---

## Description

Merge sort is the purest divide-and-conquer sort. The algorithm is elegant:

1. **Divide:** split the array in half
2. **Conquer:** recursively sort each half
3. **Combine:** merge the two sorted halves

The "trick" is that merging two sorted arrays is easy and fast — O(n). And by splitting all the way down to single elements (which are trivially sorted), the merge step does all the real work.

### Properties

| Property | Value |
|----------|-------|
| Time (best) | O(n log n) |
| Time (average) | O(n log n) |
| Time (worst) | O(n log n) |
| Space | O(n) — needs auxiliary array for merging |
| Stable | **Yes** — equal elements maintain their order |
| Adaptive | No — always does the same work |

The standout feature: **guaranteed O(n log n)** regardless of input. No worst case surprises. The cost: O(n) extra space.

### Visual trace

```
[38, 27, 43, 3, 9, 82, 10]

Split:  [38, 27, 43, 3]  |  [9, 82, 10]
Split:  [38, 27]  [43, 3]  |  [9, 82]  [10]
Split:  [38] [27] [43] [3] | [9] [82] [10]

Merge:  [27, 38]  [3, 43]  |  [9, 82]  [10]
Merge:  [3, 27, 38, 43]    |  [9, 10, 82]
Merge:  [3, 9, 10, 27, 38, 43, 82]
```

## Pseudocode

```
FUNCTION mergeSort(array, low, high)
    IF low ≥ high                       // base case: 0 or 1 elements
        RETURN

    SET mid ← low + (high - low) / 2

    CALL mergeSort(array, low, mid)      // sort left half
    CALL mergeSort(array, mid + 1, high) // sort right half
    CALL merge(array, low, mid, high)    // merge the two sorted halves

FUNCTION merge(array, low, mid, high)
    CREATE temp array of size (high - low + 1)
    SET i ← low                         // pointer into left half
    SET j ← mid + 1                     // pointer into right half
    SET k ← 0                           // pointer into temp

    WHILE i ≤ mid AND j ≤ high
        IF array[i] ≤ array[j]          // ≤ preserves stability
            SET temp[k] ← array[i]
            SET i ← i + 1
        ELSE
            SET temp[k] ← array[j]
            SET j ← j + 1
        SET k ← k + 1

    // Copy remaining elements
    WHILE i ≤ mid
        SET temp[k++] ← array[i++]
    WHILE j ≤ high
        SET temp[k++] ← array[j++]

    // Copy temp back to original array
    FOR k ← 0 TO high - low
        SET array[low + k] ← temp[k]
```

### Full trace: mergeSort([5, 3, 8, 1])

```
mergeSort([5, 3, 8, 1], 0, 3)
  mergeSort([5, 3], 0, 1)
    mergeSort([5], 0, 0)        → base case
    mergeSort([3], 1, 1)        → base case
    merge([5], [3])             → [3, 5]
  mergeSort([8, 1], 2, 3)
    mergeSort([8], 2, 2)        → base case
    mergeSort([1], 3, 3)        → base case
    merge([8], [1])             → [1, 8]
  merge([3, 5], [1, 8])        → [1, 3, 5, 8]
```

## JavaScript Implementation

```javascript
// merge-sort.js

// === MERGE SORT ===

function mergeSort(arr, low = 0, high = arr.length - 1) {
    if (low >= high) return;

    const mid = low + Math.floor((high - low) / 2);

    mergeSort(arr, low, mid);
    mergeSort(arr, mid + 1, high);
    merge(arr, low, mid, high);
}

function merge(arr, low, mid, high) {
    const temp = [];
    let i = low;
    let j = mid + 1;

    while (i <= mid && j <= high) {
        if (arr[i] <= arr[j]) {     // ≤ for stability
            temp.push(arr[i++]);
        } else {
            temp.push(arr[j++]);
        }
    }

    while (i <= mid) temp.push(arr[i++]);
    while (j <= high) temp.push(arr[j++]);

    for (let k = 0; k < temp.length; k++) {
        arr[low + k] = temp[k];
    }
}

// === VISUAL TRACE ===

function mergeSortTrace(arr, low = 0, high = arr.length - 1, depth = 0) {
    const indent = "  ".repeat(depth);
    const sub = arr.slice(low, high + 1);

    if (low >= high) {
        console.log(`${indent}mergeSort([${sub}]) → base case`);
        return;
    }

    console.log(`${indent}mergeSort([${sub}])`);

    const mid = low + Math.floor((high - low) / 2);
    mergeSortTrace(arr, low, mid, depth + 1);
    mergeSortTrace(arr, mid + 1, high, depth + 1);
    merge(arr, low, mid, high);

    console.log(`${indent}  merged → [${arr.slice(low, high + 1)}]`);
}

console.log("=== Merge sort traced ===");
const traceArr = [5, 3, 8, 1, 2, 7, 4, 6];
mergeSortTrace([...traceArr]);

// === BASIC TESTS ===

console.log("\n=== Sort tests ===");

function testSort(label, arr) {
    const copy = [...arr];
    mergeSort(copy);
    console.log(`${label}: [${copy}]`);
}

testSort("Random      ", [5, 3, 8, 1, 2, 7, 4, 6]);
testSort("Already sort", [1, 2, 3, 4, 5]);
testSort("Reverse     ", [5, 4, 3, 2, 1]);
testSort("Duplicates  ", [3, 1, 4, 1, 5, 9, 2, 6, 5, 3]);
testSort("Single      ", [42]);
testSort("Empty       ", []);

// === STABILITY TEST ===

console.log("\n=== Stability test ===");
const items = [
    { name: "Alice", score: 85 },
    { name: "Bob",   score: 92 },
    { name: "Carol", score: 85 },
    { name: "Dave",  score: 78 },
    { name: "Eve",   score: 92 },
];

function mergeSortStable(arr, compareFn, low = 0, high = arr.length - 1) {
    if (low >= high) return;
    const mid = low + Math.floor((high - low) / 2);
    mergeSortStable(arr, compareFn, low, mid);
    mergeSortStable(arr, compareFn, mid + 1, high);

    const temp = [];
    let i = low, j = mid + 1;
    while (i <= mid && j <= high) {
        if (compareFn(arr[i], arr[j]) <= 0) {
            temp.push(arr[i++]);
        } else {
            temp.push(arr[j++]);
        }
    }
    while (i <= mid) temp.push(arr[i++]);
    while (j <= high) temp.push(arr[j++]);
    for (let k = 0; k < temp.length; k++) arr[low + k] = temp[k];
}

const sorted = [...items];
mergeSortStable(sorted, (a, b) => a.score - b.score);
console.log("Sorted by score (stable):");
for (const item of sorted) {
    console.log(`  ${item.name}: ${item.score}`);
}
// Alice (85) before Carol (85) — original order preserved!
// Bob (92) before Eve (92) — original order preserved!

// === COUNTING OPERATIONS ===

console.log("\n=== Operation counts ===");

let comparisons = 0;
let copies = 0;

function mergeSortCount(arr, low = 0, high = arr.length - 1) {
    if (low >= high) return;
    const mid = low + Math.floor((high - low) / 2);
    mergeSortCount(arr, low, mid);
    mergeSortCount(arr, mid + 1, high);
    mergeCount(arr, low, mid, high);
}

function mergeCount(arr, low, mid, high) {
    const temp = [];
    let i = low, j = mid + 1;
    while (i <= mid && j <= high) {
        comparisons++;
        if (arr[i] <= arr[j]) temp.push(arr[i++]);
        else temp.push(arr[j++]);
    }
    while (i <= mid) temp.push(arr[i++]);
    while (j <= high) temp.push(arr[j++]);
    for (let k = 0; k < temp.length; k++) {
        arr[low + k] = temp[k];
        copies++;
    }
}

for (const n of [100, 1000, 10000]) {
    const arr = [];
    for (let i = 0; i < n; i++) arr.push(Math.floor(Math.random() * n));

    comparisons = 0;
    copies = 0;
    mergeSortCount([...arr]);

    const nLogN = Math.round(n * Math.log2(n));
    console.log(`n=${String(n).padStart(5)}: ${comparisons} comparisons, ${copies} copies (n·log₂n ≈ ${nLogN})`);
}

// === PERFORMANCE ===

console.log("\n=== Merge sort vs insertion sort ===");
for (const n of [100, 1000, 5000, 10000, 50000]) {
    const arr = [];
    for (let i = 0; i < n; i++) arr.push(Math.floor(Math.random() * n));

    // Merge sort
    const msCopy = [...arr];
    const msStart = performance.now();
    mergeSort(msCopy);
    const msTime = (performance.now() - msStart).toFixed(2);

    // Insertion sort
    const isCopy = [...arr];
    const isStart = performance.now();
    for (let i = 1; i < isCopy.length; i++) {
        const key = isCopy[i];
        let j = i - 1;
        while (j >= 0 && isCopy[j] > key) { isCopy[j + 1] = isCopy[j]; j--; }
        isCopy[j + 1] = key;
    }
    const isTime = (performance.now() - isStart).toFixed(2);

    console.log(`n=${String(n).padStart(5)}: merge=${msTime}ms, insertion=${isTime}ms`);
}
```

## C99 Implementation

```c
/* merge-sort.c */
/* Compile: gcc -std=c99 -Wall merge-sort.c -o merge-sort */

#include <stdio.h>
#include <stdlib.h>
#include <time.h>
#include <string.h>

void printArray(int arr[], int len) {
    printf("[");
    for (int i = 0; i < len; i++) {
        printf("%d", arr[i]);
        if (i < len - 1) printf(", ");
    }
    printf("]");
}

/* === MERGE === */

void merge(int arr[], int low, int mid, int high, int temp[]) {
    int i = low;
    int j = mid + 1;
    int k = 0;

    while (i <= mid && j <= high) {
        if (arr[i] <= arr[j]) {      /* <= for stability */
            temp[k++] = arr[i++];
        } else {
            temp[k++] = arr[j++];
        }
    }

    while (i <= mid) temp[k++] = arr[i++];
    while (j <= high) temp[k++] = arr[j++];

    /* Copy back */
    memcpy(arr + low, temp, k * sizeof(int));
}

/* === MERGE SORT === */

void mergeSortHelper(int arr[], int low, int high, int temp[]) {
    if (low >= high) return;

    int mid = low + (high - low) / 2;

    mergeSortHelper(arr, low, mid, temp);
    mergeSortHelper(arr, mid + 1, high, temp);
    merge(arr, low, mid, high, temp);
}

void mergeSort(int arr[], int length) {
    if (length <= 1) return;
    int *temp = malloc(length * sizeof(int));
    mergeSortHelper(arr, 0, length - 1, temp);
    free(temp);
}

/* === MERGE SORT WITH TRACE === */

void mergeSortTrace(int arr[], int low, int high, int temp[], int depth) {
    for (int d = 0; d < depth; d++) printf("  ");
    printf("mergeSort(");
    for (int i = low; i <= high; i++) {
        printf("%d", arr[i]);
        if (i < high) printf(",");
    }
    printf(")\n");

    if (low >= high) return;

    int mid = low + (high - low) / 2;
    mergeSortTrace(arr, low, mid, temp, depth + 1);
    mergeSortTrace(arr, mid + 1, high, temp, depth + 1);
    merge(arr, low, mid, high, temp);

    for (int d = 0; d < depth; d++) printf("  ");
    printf("  merged -> ");
    printArray(arr + low, high - low + 1);
    printf("\n");
}

/* === COUNTING === */

long msComparisons, msCopies;

void mergeCount(int arr[], int low, int mid, int high, int temp[]) {
    int i = low, j = mid + 1, k = 0;
    while (i <= mid && j <= high) {
        msComparisons++;
        if (arr[i] <= arr[j]) temp[k++] = arr[i++];
        else temp[k++] = arr[j++];
    }
    while (i <= mid) temp[k++] = arr[i++];
    while (j <= high) temp[k++] = arr[j++];
    for (int x = 0; x < k; x++) {
        arr[low + x] = temp[x];
        msCopies++;
    }
}

void mergeSortCountHelper(int arr[], int low, int high, int temp[]) {
    if (low >= high) return;
    int mid = low + (high - low) / 2;
    mergeSortCountHelper(arr, low, mid, temp);
    mergeSortCountHelper(arr, mid + 1, high, temp);
    mergeCount(arr, low, mid, high, temp);
}

/* === INSERTION SORT (for comparison) === */

void insertionSort(int arr[], int length) {
    for (int i = 1; i < length; i++) {
        int key = arr[i];
        int j = i - 1;
        while (j >= 0 && arr[j] > key) {
            arr[j + 1] = arr[j];
            j--;
        }
        arr[j + 1] = key;
    }
}

int main(void) {
    srand(42);

    /* Trace */
    printf("=== Merge sort traced ===\n");
    int trace[] = {5, 3, 8, 1};
    int temp[4];
    mergeSortTrace(trace, 0, 3, temp, 0);

    /* Sort tests */
    printf("\n=== Sort tests ===\n");

    int t1[] = {5, 3, 8, 1, 2, 7, 4, 6};
    mergeSort(t1, 8);
    printf("Random:   "); printArray(t1, 8); printf("\n");

    int t2[] = {1, 2, 3, 4, 5};
    mergeSort(t2, 5);
    printf("Sorted:   "); printArray(t2, 5); printf("\n");

    int t3[] = {5, 4, 3, 2, 1};
    mergeSort(t3, 5);
    printf("Reversed: "); printArray(t3, 5); printf("\n");

    int t4[] = {3, 1, 4, 1, 5, 9, 2, 6, 5, 3};
    mergeSort(t4, 10);
    printf("Dups:     "); printArray(t4, 10); printf("\n");

    /* Operation counts */
    printf("\n=== Operation counts ===\n");
    int countSizes[] = {100, 1000, 10000};
    for (int s = 0; s < 3; s++) {
        int n = countSizes[s];
        int *arr = malloc(n * sizeof(int));
        int *tmpBuf = malloc(n * sizeof(int));
        for (int i = 0; i < n; i++) arr[i] = rand() % n;

        msComparisons = 0;
        msCopies = 0;
        mergeSortCountHelper(arr, 0, n - 1, tmpBuf);

        long nLogN = (long)(n * __builtin_log2(n));
        printf("n=%5d: %ld comparisons, %ld copies (n*logn ~ %ld)\n",
               n, msComparisons, msCopies, nLogN);
        free(arr);
        free(tmpBuf);
    }

    /* Performance comparison */
    printf("\n=== Merge sort vs insertion sort ===\n");
    int perfSizes[] = {1000, 5000, 10000, 50000};
    for (int s = 0; s < 4; s++) {
        int n = perfSizes[s];
        int *arr1 = malloc(n * sizeof(int));
        int *arr2 = malloc(n * sizeof(int));
        for (int i = 0; i < n; i++) {
            arr1[i] = rand() % n;
            arr2[i] = arr1[i];
        }

        clock_t start = clock();
        mergeSort(arr1, n);
        double msMs = (double)(clock() - start) / CLOCKS_PER_SEC * 1000;

        start = clock();
        insertionSort(arr2, n);
        double isMs = (double)(clock() - start) / CLOCKS_PER_SEC * 1000;

        printf("n=%5d: merge=%.2fms, insertion=%.2fms, ratio=%.1fx\n",
               n, msMs, isMs, isMs / (msMs > 0 ? msMs : 0.01));
        free(arr1);
        free(arr2);
    }

    return 0;
}
```

## Explanation

### Why merge sort is always O(n log n)

No matter the input — sorted, reversed, random — merge sort always:
1. Splits to depth log₂(n)
2. Does O(n) work merging at each level

There's no lucky or unlucky case. This predictability makes merge sort the "safe" choice.

### The space cost

Merge sort's weakness: it needs O(n) extra space for the temporary array during merging. You can't merge two halves of an array in-place efficiently. (In-place merge exists but is complex and slow in practice.)

The implementations above allocate one temp buffer and reuse it across all merge calls, which is more efficient than allocating a new array per merge.

### Merge sort is stable

When `arr[i] === arr[j]` during the merge, we take from the left half first (`<=` not `<`). This preserves the original relative order of equal elements.

```
Left:  [{name: "Alice", score: 85}, ...]
Right: [{name: "Carol", score: 85}, ...]

Alice came first in the original array.
We take Alice first (left ≤ right when equal).
Alice stays before Carol in the output. Stable!
```

### Merge sort in the real world

- **Python's `sort()`** uses Timsort, which is a hybrid of merge sort and insertion sort
- **Java's `Arrays.sort()` for objects** uses a modified merge sort (TimSort)
- **External sorting** (sorting data that doesn't fit in RAM) uses merge sort — read chunks from disk, sort each in memory, merge chunks back

### The merge sort + insertion sort hybrid

For small subarrays (n < 20-50), insertion sort is faster than merge sort due to lower overhead. Timsort exploits this:

```
FUNCTION hybridMergeSort(arr, low, high)
    IF high - low < THRESHOLD
        insertionSort(arr, low, high)    // small subarray → insertion sort
        RETURN
    // ... normal merge sort for large subarrays
```

## Caution

**"My merge sort modifies the array in-place but gives wrong results."** The merge step needs a temporary buffer. If you try to merge into the same array without a temp, you'll overwrite elements you haven't processed yet.

**"Merge sort seems slower than insertion sort for small arrays."** It is! The recursive overhead and temporary array allocation add constant factors. Use insertion sort for small n, merge sort for large n.

**"I used `<` instead of `<=` in the merge comparison."** This breaks stability. Equal elements from the right half would be placed before equal elements from the left half, changing their relative order.

## Tips

- **Merge sort is the go-to when stability matters.** If you need equal elements to keep their original order, merge sort is the natural choice.
- **Allocate the temp buffer once** at the top level and pass it down. Don't allocate in every merge call — that's wasteful.
- **For the canvas visualization:** show the array splitting downward (tree structure) and merging upward. Highlight the two pointers during the merge step.
- Next: quicksort — faster in practice, but with a tricky worst case.

## Practice Exercises

**Exercise 1 — Bottom-up merge sort**
Instead of splitting recursively (top-down), merge from the bottom up: first merge pairs of 1, then pairs of 2, then pairs of 4, etc. This eliminates recursion entirely. Implement in both languages.

**Exercise 2 — Count inversions**
Modify merge sort to count inversions. When an element from the right half is placed before an element from the left half during merge, that's an inversion. Count them. Test: `[2, 4, 1, 3, 5]` has 3 inversions: (2,1), (4,1), (4,3). Implement in both languages.

**Exercise 3 — Merge sort with insertion sort cutoff**
Modify merge sort to switch to insertion sort for subarrays smaller than a threshold. Test with thresholds of 5, 10, 20, 50. Which threshold gives the fastest total sort for n=100,000 random elements? Implement in both languages.
