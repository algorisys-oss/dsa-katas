---
id: quicksort-pivot-strategies
phase: 11
phase_title: Efficient Sorting
sequence: 4
title: Quicksort Pivot Strategies
hints:
  - The pivot choice determines whether quicksort is O(n log n) or O(n²) — a bad pivot creates unbalanced partitions
  - Median-of-three and randomized pivots make the worst case astronomically unlikely
---

## Description

Quicksort's Achilles' heel is the pivot. A perfect pivot splits the array in half — O(n log n). A terrible pivot puts everything on one side — O(n²). The pivot strategy determines quicksort's real-world performance.

### Pivot strategies

| Strategy | Idea | Worst case avoidance |
|----------|------|---------------------|
| Last element | Always pick arr[high] | None — sorted input is O(n²) |
| First element | Always pick arr[low] | None — same problem |
| Random | Pick a random element | Probabilistic — no predictable worst case |
| Median-of-three | Median of first, middle, last | Very unlikely worst case |

### Three-way partition (Dutch National Flag)

When the array has many duplicates, standard partition creates unbalanced splits — all equal elements land on one side. **Three-way partition** handles this by separating elements into three groups:

```
[< pivot | = pivot | unseen | > pivot]

After partitioning:
[elements < pivot | elements = pivot | elements > pivot]

All equal elements are locked in place, and we only recurse on < and > portions.
```

## Pseudocode

### Randomized pivot

```
FUNCTION quicksortRandom(array, low, high)
    IF low < high
        SET randomIndex ← random integer between low and high
        SWAP array[randomIndex] AND array[high]     // move random element to end
        SET pivotIndex ← partition(array, low, high) // standard Lomuto
        CALL quicksortRandom(array, low, pivotIndex - 1)
        CALL quicksortRandom(array, pivotIndex + 1, high)
```

### Median-of-three

```
FUNCTION medianOfThree(array, low, high)
    SET mid ← (low + high) / 2
    // Sort the three candidates: array[low], array[mid], array[high]
    IF array[low] > array[mid]
        SWAP array[low] AND array[mid]
    IF array[low] > array[high]
        SWAP array[low] AND array[high]
    IF array[mid] > array[high]
        SWAP array[mid] AND array[high]
    // Now array[low] ≤ array[mid] ≤ array[high]
    SWAP array[mid] AND array[high - 1]    // move median to near the end
    RETURN array[high - 1]                  // use as pivot
```

### Three-way partition (Dutch National Flag)

```
FUNCTION threeWayPartition(array, low, high)
    SET pivot ← array[low]
    SET lt ← low            // boundary of < pivot
    SET gt ← high           // boundary of > pivot
    SET i ← low             // current element

    WHILE i ≤ gt
        IF array[i] < pivot
            SWAP array[i] AND array[lt]
            SET lt ← lt + 1
            SET i ← i + 1
        ELSE IF array[i] > pivot
            SWAP array[i] AND array[gt]
            SET gt ← gt - 1
            // don't increment i — swapped element needs checking
        ELSE
            SET i ← i + 1   // equal to pivot, leave in place

    RETURN lt, gt            // all elements in [lt..gt] equal to pivot

FUNCTION quicksort3Way(array, low, high)
    IF low < high
        SET lt, gt ← threeWayPartition(array, low, high)
        CALL quicksort3Way(array, low, lt - 1)   // sort < portion
        CALL quicksort3Way(array, gt + 1, high)   // sort > portion
        // elements in [lt..gt] are already in final position
```

## JavaScript Implementation

```javascript
// quicksort-pivots.js

// === STANDARD LOMUTO (last element pivot) ===

function partitionLomuto(arr, low, high) {
    const pivot = arr[high];
    let i = low - 1;
    for (let j = low; j < high; j++) {
        if (arr[j] <= pivot) { i++; [arr[i], arr[j]] = [arr[j], arr[i]]; }
    }
    [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
    return i + 1;
}

function quicksortBasic(arr, low = 0, high = arr.length - 1) {
    if (low < high) {
        const p = partitionLomuto(arr, low, high);
        quicksortBasic(arr, low, p - 1);
        quicksortBasic(arr, p + 1, high);
    }
}

// === RANDOMIZED PIVOT ===

function quicksortRandom(arr, low = 0, high = arr.length - 1) {
    if (low < high) {
        // Pick random pivot and move to end
        const randIdx = low + Math.floor(Math.random() * (high - low + 1));
        [arr[randIdx], arr[high]] = [arr[high], arr[randIdx]];

        const p = partitionLomuto(arr, low, high);
        quicksortRandom(arr, low, p - 1);
        quicksortRandom(arr, p + 1, high);
    }
}

// === MEDIAN-OF-THREE ===

function medianOfThreeIdx(arr, low, mid, high) {
    // Return the index of the median of the three values
    if (arr[low] <= arr[mid]) {
        if (arr[mid] <= arr[high]) return mid;       // low ≤ mid ≤ high
        if (arr[low] <= arr[high]) return high;      // low ≤ high < mid
        return low;                                   // high < low ≤ mid
    } else {
        if (arr[low] <= arr[high]) return low;       // mid < low ≤ high
        if (arr[mid] <= arr[high]) return high;      // mid ≤ high < low
        return mid;                                   // high < mid < low
    }
}

function quicksortMedian3(arr, low = 0, high = arr.length - 1) {
    if (low < high) {
        const mid = low + Math.floor((high - low) / 2);
        const medIdx = medianOfThreeIdx(arr, low, mid, high);
        [arr[medIdx], arr[high]] = [arr[high], arr[medIdx]];

        const p = partitionLomuto(arr, low, high);
        quicksortMedian3(arr, low, p - 1);
        quicksortMedian3(arr, p + 1, high);
    }
}

// === THREE-WAY PARTITION (DUTCH NATIONAL FLAG) ===

function quicksort3Way(arr, low = 0, high = arr.length - 1) {
    if (low >= high) return;

    const pivot = arr[low];
    let lt = low;   // arr[low..lt-1] < pivot
    let gt = high;  // arr[gt+1..high] > pivot
    let i = low;    // arr[lt..i-1] == pivot

    while (i <= gt) {
        if (arr[i] < pivot) {
            [arr[i], arr[lt]] = [arr[lt], arr[i]];
            lt++;
            i++;
        } else if (arr[i] > pivot) {
            [arr[i], arr[gt]] = [arr[gt], arr[i]];
            gt--;
            // don't increment i
        } else {
            i++;
        }
    }

    // arr[lt..gt] are all equal to pivot — already in final position
    quicksort3Way(arr, low, lt - 1);
    quicksort3Way(arr, gt + 1, high);
}

// === VERIFY ALL PRODUCE CORRECT RESULTS ===

console.log("=== Verify correctness ===");
const testData = [5, 3, 8, 1, 2, 7, 4, 6, 3, 5];

const a1 = [...testData]; quicksortBasic(a1);
const a2 = [...testData]; quicksortRandom(a2);
const a3 = [...testData]; quicksortMedian3(a3);
const a4 = [...testData]; quicksort3Way(a4);

console.log(`Basic:      [${a1}]`);
console.log(`Random:     [${a2}]`);
console.log(`Median-3:   [${a3}]`);
console.log(`3-way:      [${a4}]`);

// === WORST CASE COMPARISON ===

console.log("\n=== Sorted input (worst case for basic) ===");

function timeSort(name, sortFn, arr) {
    const copy = [...arr];
    const start = performance.now();
    sortFn(copy);
    return (performance.now() - start).toFixed(2);
}

for (const n of [1000, 5000, 10000]) {
    const sorted = [];
    for (let i = 0; i < n; i++) sorted.push(i);

    // Basic will be O(n²), others will be O(n log n)
    const basicTime = n <= 5000 ? timeSort("basic", quicksortBasic, sorted) : "skipped";
    const randomTime = timeSort("random", quicksortRandom, sorted);
    const med3Time = timeSort("med3", quicksortMedian3, sorted);
    const threeWayTime = timeSort("3way", quicksort3Way, sorted);

    console.log(`n=${String(n).padStart(5)}: basic=${basicTime}ms, random=${randomTime}ms, med3=${med3Time}ms, 3way=${threeWayTime}ms`);
}

// === MANY DUPLICATES (worst case for 2-way, fine for 3-way) ===

console.log("\n=== Many duplicates ===");
for (const n of [10000, 50000, 100000]) {
    const fewUnique = [];
    for (let i = 0; i < n; i++) fewUnique.push(Math.floor(Math.random() * 10));

    const randomTime = timeSort("random", quicksortRandom, fewUnique);
    const threeWayTime = timeSort("3way", quicksort3Way, fewUnique);

    console.log(`n=${String(n).padStart(6)} (10 unique values): random=${randomTime}ms, 3way=${threeWayTime}ms`);
}

// === THREE-WAY PARTITION TRACE ===

console.log("\n=== Three-way partition trace ===");
function threeWayTrace(arr) {
    const pivot = arr[0];
    let lt = 0, gt = arr.length - 1, i = 0;

    console.log(`  Array: [${arr}], pivot = ${pivot}`);

    while (i <= gt) {
        if (arr[i] < pivot) {
            [arr[i], arr[lt]] = [arr[lt], arr[i]];
            console.log(`  arr[${i}]=${arr[lt]} < ${pivot}: swap with lt=${lt} → [${arr}]`);
            lt++; i++;
        } else if (arr[i] > pivot) {
            [arr[i], arr[gt]] = [arr[gt], arr[i]];
            console.log(`  arr[${i}]=${arr[gt]} > ${pivot}: swap with gt=${gt} → [${arr}]`);
            gt--;
        } else {
            console.log(`  arr[${i}]=${arr[i]} = ${pivot}: skip`);
            i++;
        }
    }

    console.log(`  Result: [${arr}]`);
    console.log(`  [< pivot: ${arr.slice(0, lt)}] [= pivot: ${arr.slice(lt, gt + 1)}] [> pivot: ${arr.slice(gt + 1)}]`);
}

threeWayTrace([4, 2, 4, 7, 1, 4, 3, 4, 8, 4]);

// === INTROSORT: THE PRACTICAL CHOICE ===

console.log("\n=== Real-world approach: IntroSort ===");
console.log("IntroSort combines the best of all worlds:");
console.log("  1. Start with quicksort (median-of-three pivot)");
console.log("  2. If recursion depth exceeds 2·log₂(n), switch to heapsort");
console.log("  3. For small subarrays (n < 16), switch to insertion sort");
console.log("");
console.log("This gives:");
console.log("  - O(n log n) guaranteed (heapsort fallback prevents O(n²))");
console.log("  - Fast average case (quicksort's cache efficiency)");
console.log("  - Fast for small arrays (insertion sort's low overhead)");
console.log("");
console.log("C++ std::sort uses IntroSort.");
console.log("Python/Java use TimSort (merge sort + insertion sort hybrid).");
```

## C99 Implementation

```c
/* quicksort-pivots.c */
/* Compile: gcc -std=c99 -Wall quicksort-pivots.c -o quicksort-pivots */

#include <stdio.h>
#include <stdlib.h>
#include <time.h>

void swap(int *a, int *b) { int t = *a; *a = *b; *b = t; }

void printArray(int arr[], int len) {
    printf("[");
    for (int i = 0; i < len; i++) {
        printf("%d", arr[i]);
        if (i < len - 1) printf(", ");
    }
    printf("]");
}

/* === STANDARD LOMUTO === */

int partitionLomuto(int arr[], int low, int high) {
    int pivot = arr[high];
    int i = low - 1;
    for (int j = low; j < high; j++) {
        if (arr[j] <= pivot) { i++; swap(&arr[i], &arr[j]); }
    }
    swap(&arr[i + 1], &arr[high]);
    return i + 1;
}

void quicksortBasic(int arr[], int low, int high) {
    if (low < high) {
        int p = partitionLomuto(arr, low, high);
        quicksortBasic(arr, low, p - 1);
        quicksortBasic(arr, p + 1, high);
    }
}

/* === RANDOMIZED === */

void quicksortRandom(int arr[], int low, int high) {
    if (low < high) {
        int r = low + rand() % (high - low + 1);
        swap(&arr[r], &arr[high]);
        int p = partitionLomuto(arr, low, high);
        quicksortRandom(arr, low, p - 1);
        quicksortRandom(arr, p + 1, high);
    }
}

/* === MEDIAN OF THREE === */

int medianOfThreeIdx(int arr[], int a, int b, int c) {
    if (arr[a] <= arr[b]) {
        if (arr[b] <= arr[c]) return b;
        return arr[a] <= arr[c] ? c : a;
    } else {
        if (arr[a] <= arr[c]) return a;
        return arr[b] <= arr[c] ? c : b;
    }
}

void quicksortMedian3(int arr[], int low, int high) {
    if (low < high) {
        int mid = low + (high - low) / 2;
        int medIdx = medianOfThreeIdx(arr, low, mid, high);
        swap(&arr[medIdx], &arr[high]);
        int p = partitionLomuto(arr, low, high);
        quicksortMedian3(arr, low, p - 1);
        quicksortMedian3(arr, p + 1, high);
    }
}

/* === THREE-WAY PARTITION === */

void quicksort3Way(int arr[], int low, int high) {
    if (low >= high) return;

    int pivot = arr[low];
    int lt = low, gt = high, i = low;

    while (i <= gt) {
        if (arr[i] < pivot) {
            swap(&arr[i], &arr[lt]);
            lt++; i++;
        } else if (arr[i] > pivot) {
            swap(&arr[i], &arr[gt]);
            gt--;
        } else {
            i++;
        }
    }

    quicksort3Way(arr, low, lt - 1);
    quicksort3Way(arr, gt + 1, high);
}

double timeMs(clock_t start) {
    return (double)(clock() - start) / CLOCKS_PER_SEC * 1000;
}

int main(void) {
    srand(42);

    /* Verify correctness */
    printf("=== Verify correctness ===\n");
    int data[] = {5, 3, 8, 1, 2, 7, 4, 6, 3, 5};

    int a1[10], a2[10], a3[10], a4[10];
    for (int i = 0; i < 10; i++) a1[i] = a2[i] = a3[i] = a4[i] = data[i];

    quicksortBasic(a1, 0, 9);
    quicksortRandom(a2, 0, 9);
    quicksortMedian3(a3, 0, 9);
    quicksort3Way(a4, 0, 9);

    printf("Basic:   "); printArray(a1, 10); printf("\n");
    printf("Random:  "); printArray(a2, 10); printf("\n");
    printf("Med3:    "); printArray(a3, 10); printf("\n");
    printf("3-way:   "); printArray(a4, 10); printf("\n");

    /* Sorted input comparison */
    printf("\n=== Sorted input (worst case for basic) ===\n");
    int sizes[] = {1000, 5000, 10000};
    for (int s = 0; s < 3; s++) {
        int n = sizes[s];
        int *arr = malloc(n * sizeof(int));

        /* Random pivot on sorted data */
        for (int i = 0; i < n; i++) arr[i] = i;
        clock_t start = clock();
        quicksortRandom(arr, 0, n - 1);
        double randMs = timeMs(start);

        /* Median-of-three on sorted data */
        for (int i = 0; i < n; i++) arr[i] = i;
        start = clock();
        quicksortMedian3(arr, 0, n - 1);
        double med3Ms = timeMs(start);

        /* 3-way on sorted data */
        for (int i = 0; i < n; i++) arr[i] = i;
        start = clock();
        quicksort3Way(arr, 0, n - 1);
        double threeMs = timeMs(start);

        printf("n=%5d: random=%.2fms, med3=%.2fms, 3way=%.2fms\n",
               n, randMs, med3Ms, threeMs);
        free(arr);
    }

    /* Many duplicates */
    printf("\n=== Many duplicates (10 unique values) ===\n");
    int dupSizes[] = {10000, 50000, 100000};
    for (int s = 0; s < 3; s++) {
        int n = dupSizes[s];
        int *arr1 = malloc(n * sizeof(int));
        int *arr2 = malloc(n * sizeof(int));
        for (int i = 0; i < n; i++) {
            arr1[i] = rand() % 10;
            arr2[i] = arr1[i];
        }

        clock_t start = clock();
        quicksortRandom(arr1, 0, n - 1);
        double randMs = timeMs(start);

        start = clock();
        quicksort3Way(arr2, 0, n - 1);
        double threeMs = timeMs(start);

        printf("n=%6d: random=%.2fms, 3way=%.2fms\n", n, randMs, threeMs);
        free(arr1);
        free(arr2);
    }

    /* Summary */
    printf("\n=== Summary ===\n");
    printf("Last-element pivot: simple but O(n^2) on sorted input\n");
    printf("Random pivot:       no predictable worst case\n");
    printf("Median-of-three:    good balance, avoids sorted-input trap\n");
    printf("Three-way:          essential for data with many duplicates\n");
    printf("IntroSort:          quicksort + heapsort fallback + insertion cutoff\n");

    return 0;
}
```

## Explanation

### Why median-of-three works

By choosing the median of three elements (first, middle, last), we avoid the worst case for:
- **Sorted input:** first=smallest, last=largest, middle=median → good pivot
- **Reverse sorted:** first=largest, last=smallest, middle=median → good pivot
- **Random data:** median of three random values → usually near the true median

The probability of consistently getting bad pivots with median-of-three is astronomically low.

### Why three-way partition matters

Standard partition puts elements ≤ pivot on the left. If most elements equal the pivot, almost everything goes left — massively unbalanced:

```
Array: [5, 5, 5, 5, 5, 5, 5, 5]    pivot = 5
Standard partition: [5, 5, 5, 5, 5, 5, 5 | 5]
  Left: 7 elements, Right: 0 elements → O(n²)!
```

Three-way partition groups equals together:
```
Three-way: [| 5, 5, 5, 5, 5, 5, 5, 5 |]
  Less: 0, Equal: 8, Greater: 0
  Nothing to recurse on → O(n)!
```

For data with k unique values, three-way quicksort is O(n log k) instead of O(n log n) — even better when k is small.

### The IntroSort idea

No single strategy is best for all inputs:
- Quicksort is fast on average but O(n²) worst case
- Heapsort is O(n log n) guaranteed but slower in practice
- Insertion sort is fast for small arrays

IntroSort combines them:
1. Start with quicksort (fast average case)
2. Track recursion depth — if it exceeds 2·log₂(n), the partitioning is going badly → switch to heapsort (guaranteed O(n log n))
3. For subarrays below ~16 elements → switch to insertion sort (low overhead)

Result: fast in practice, O(n log n) guaranteed. This is what C++ `std::sort` does.

## Caution

**"Random pivot still has a theoretical O(n²) worst case."** Technically yes — if the random number generator picks the worst pivot every time. But the probability is (1/n)^(n/2), which is effectively impossible for large n.

**"Median-of-three fails on adversarial input."** A malicious input can be crafted to defeat median-of-three. In practice, this doesn't matter. If you need absolute guarantees, use IntroSort or merge sort.

**"Three-way partition is more complex for no benefit on unique data."** True — if all elements are unique, three-way partition does the same work as standard partition with more bookkeeping. Use it when duplicates are expected.

## Tips

- **For general use, randomized or median-of-three pivot is sufficient.** Three-way partition is a bonus for duplicate-heavy data.
- **IntroSort is the real-world answer.** Don't stress about choosing the perfect quicksort variant — production sort functions already do this for you.
- **For the canvas visualization:** show different pivot choices highlighted, and how they affect the partition balance. For three-way, show three color groups forming.
- Next: non-comparison sorts — counting sort and radix sort, which break the O(n log n) barrier.

## Practice Exercises

**Exercise 1 — Randomized comparison counting**
Run quicksort with last-element pivot and randomized pivot on sorted arrays of size 100, 1000, 10000. Count comparisons for each. Verify that last-element gives ~n²/2 comparisons while randomized gives ~n·log n. Implement in both languages.

**Exercise 2 — Median-of-five**
Implement median-of-five: take 5 evenly spaced elements, find their median, use as pivot. Compare partition balance against median-of-three for sorted, random, and reverse-sorted arrays of size 10000. Implement in both languages.

**Exercise 3 — Dutch National Flag standalone**
Implement the Dutch National Flag problem directly: given an array of 0s, 1s, and 2s, sort it in one pass using three-way partition. Test with `[2, 0, 1, 2, 1, 0, 0, 2, 1]`. This should run in O(n) time and O(1) space. Implement in both languages.
