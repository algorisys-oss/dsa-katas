---
id: comparing-simple-sorts
phase: 4
phase_title: Basic Sorting
sequence: 5
title: Comparing Simple Sorts — When to Use Which
hints:
  - No single simple sort is best in all situations — the input characteristics determine the winner
  - Insertion sort wins in practice for small or nearly-sorted data. Selection sort wins when swaps are costly.
---

## Description

We've learned three O(n²) sorting algorithms. They all produce the same output — a sorted array. So when does each one shine?

The answer depends on the **input characteristics**: Is the data random? Nearly sorted? Reverse sorted? Are the elements large (expensive to swap) or small? Is stability required?

This tutorial puts all three head-to-head on different scenarios.

### Quick reference

| Property | Bubble Sort | Selection Sort | Insertion Sort |
|----------|------------|----------------|----------------|
| Best case | O(n) | O(n²) | **O(n)** |
| Average case | O(n²) | O(n²) | O(n²) |
| Worst case | O(n²) | O(n²) | O(n²) |
| Space | O(1) | O(1) | O(1) |
| Stable | Yes | No | **Yes** |
| Adaptive | Yes | No | **Yes** |
| Swaps | O(n²) | **O(n)** | O(n²) shifts |
| Best use | Teaching | Minimize swaps | **General use** |

## Pseudocode

```
// Race all three on the same data
ALGORITHM compareSort(array)
    SET copy1 ← copy of array
    SET copy2 ← copy of array
    SET copy3 ← copy of array

    bubbleSort(copy1)      → count comparisons, swaps
    selectionSort(copy2)   → count comparisons, swaps
    insertionSort(copy3)   → count comparisons, shifts

    COMPARE results
```

## JavaScript Implementation

```javascript
// comparing-sorts.js — head-to-head comparison

// === ALL THREE SORTS WITH COUNTERS ===

function bubbleSort(arr) {
    let comps = 0, swaps = 0;
    const n = arr.length;
    for (let i = 0; i < n - 1; i++) {
        let swapped = false;
        for (let j = 0; j < n - 1 - i; j++) {
            comps++;
            if (arr[j] > arr[j + 1]) {
                [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
                swaps++;
                swapped = true;
            }
        }
        if (!swapped) break;
    }
    return { comps, swaps, writes: swaps * 3 };
}

function selectionSort(arr) {
    let comps = 0, swaps = 0;
    const n = arr.length;
    for (let i = 0; i < n - 1; i++) {
        let minIdx = i;
        for (let j = i + 1; j < n; j++) {
            comps++;
            if (arr[j] < arr[minIdx]) minIdx = j;
        }
        if (minIdx !== i) {
            [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
            swaps++;
        }
    }
    return { comps, swaps, writes: swaps * 3 };
}

function insertionSort(arr) {
    let comps = 0, shifts = 0;
    for (let i = 1; i < arr.length; i++) {
        const key = arr[i];
        let j = i - 1;
        while (j >= 0 && arr[j] > key) {
            comps++;
            arr[j + 1] = arr[j];
            shifts++;
            j--;
        }
        if (j >= 0) comps++;
        arr[j + 1] = key;
    }
    return { comps, shifts, writes: shifts + arr.length - 1 };
}

// === TEST HARNESS ===

function race(label, makeArray) {
    const arr = makeArray();
    const n = arr.length;

    const b = bubbleSort([...arr]);
    const s = selectionSort([...arr]);
    const ins = insertionSort([...arr]);

    console.log(`\n${label} (n=${n}):`);
    console.log(`  ${"".padEnd(15)} | ${"Comparisons".padStart(12)} | ${"Swaps/Shifts".padStart(12)} | ${"Writes".padStart(8)}`);
    console.log(`  ${"─".repeat(15)}-+-${"─".repeat(12)}-+-${"─".repeat(12)}-+-${"─".repeat(8)}`);
    console.log(`  ${"Bubble".padEnd(15)} | ${String(b.comps).padStart(12)} | ${String(b.swaps).padStart(12)} | ${String(b.writes).padStart(8)}`);
    console.log(`  ${"Selection".padEnd(15)} | ${String(s.comps).padStart(12)} | ${String(s.swaps).padStart(12)} | ${String(s.writes).padStart(8)}`);
    console.log(`  ${"Insertion".padEnd(15)} | ${String(ins.comps).padStart(12)} | ${String(ins.shifts).padStart(12)} | ${String(ins.writes).padStart(8)}`);
}

console.log("=== HEAD-TO-HEAD COMPARISON ===");

// Scenario 1: Random data
race("Random data", () => {
    const arr = [];
    for (let i = 0; i < 1000; i++) arr.push(Math.floor(Math.random() * 1000));
    return arr;
});

// Scenario 2: Already sorted
race("Already sorted", () => {
    const arr = [];
    for (let i = 0; i < 1000; i++) arr.push(i);
    return arr;
});

// Scenario 3: Reverse sorted
race("Reverse sorted", () => {
    const arr = [];
    for (let i = 999; i >= 0; i--) arr.push(i);
    return arr;
});

// Scenario 4: Nearly sorted (10 elements swapped)
race("Nearly sorted", () => {
    const arr = [];
    for (let i = 0; i < 1000; i++) arr.push(i);
    for (let k = 0; k < 10; k++) {
        const a = Math.floor(Math.random() * 1000);
        const b = Math.floor(Math.random() * 1000);
        [arr[a], arr[b]] = [arr[b], arr[a]];
    }
    return arr;
});

// Scenario 5: Few unique values
race("Few unique values", () => {
    const arr = [];
    for (let i = 0; i < 1000; i++) arr.push(Math.floor(Math.random() * 5));
    return arr;
});

// === TIMING COMPARISON ===

console.log("\n\n=== TIMING COMPARISON ===");

function timeSort(sortFn, arr) {
    const copy = [...arr];
    const start = performance.now();
    sortFn(copy);
    return performance.now() - start;
}

for (const size of [500, 1000, 2000, 5000]) {
    const arr = [];
    for (let i = 0; i < size; i++) arr.push(Math.floor(Math.random() * size));

    const bTime = timeSort(bubbleSort, arr).toFixed(2);
    const sTime = timeSort(selectionSort, arr).toFixed(2);
    const iTime = timeSort(insertionSort, arr).toFixed(2);

    console.log(`n=${String(size).padStart(4)}: Bubble=${bTime}ms, Selection=${sTime}ms, Insertion=${iTime}ms`);
}

// === DECISION GUIDE ===

console.log("\n\n=== WHEN TO USE WHICH ===");
console.log(`
┌─────────────────────────────────┬──────────────────┐
│ Situation                       │ Best choice       │
├─────────────────────────────────┼──────────────────┤
│ Data is nearly sorted           │ Insertion sort    │
│ Small array (n < 20)            │ Insertion sort    │
│ Stability required              │ Insertion sort    │
│ Swapping is expensive           │ Selection sort    │
│ Simple implementation needed    │ Bubble sort       │
│ Large random data               │ None — use O(n    │
│                                 │ log n) sorts!     │
│ Teaching how sorting works      │ Bubble sort       │
└─────────────────────────────────┴──────────────────┘
`);

// === STABILITY TEST ===

console.log("=== STABILITY TEST ===");

const students = [
    { name: "Alice", grade: 85 },
    { name: "Bob", grade: 92 },
    { name: "Charlie", grade: 85 },
    { name: "Diana", grade: 78 },
    { name: "Eve", grade: 92 },
];

console.log("Original:", students.map(s => `${s.name}(${s.grade})`).join(", "));

// Bubble sort (stable)
const bStudents = [...students];
for (let i = 0; i < bStudents.length - 1; i++) {
    for (let j = 0; j < bStudents.length - 1 - i; j++) {
        if (bStudents[j].grade > bStudents[j + 1].grade) {
            [bStudents[j], bStudents[j + 1]] = [bStudents[j + 1], bStudents[j]];
        }
    }
}
console.log("Bubble:   ", bStudents.map(s => `${s.name}(${s.grade})`).join(", "));

// Insertion sort (stable)
const iStudents = [...students];
for (let i = 1; i < iStudents.length; i++) {
    const key = iStudents[i];
    let j = i - 1;
    while (j >= 0 && iStudents[j].grade > key.grade) {
        iStudents[j + 1] = iStudents[j];
        j--;
    }
    iStudents[j + 1] = key;
}
console.log("Insertion:", iStudents.map(s => `${s.name}(${s.grade})`).join(", "));

console.log("\nBoth stable: Alice(85) before Charlie(85), Bob(92) before Eve(92) ✓");
```

## C99 Implementation

```c
/* comparing-sorts.c */
/* Compile: gcc -std=c99 -Wall comparing-sorts.c -o comparing-sorts */

#include <stdio.h>
#include <stdlib.h>
#include <time.h>
#include <string.h>

typedef struct {
    long comps;
    long swaps;
    long shifts;
    long writes;
} SortStats;

void swap(int arr[], int i, int j) {
    int temp = arr[i];
    arr[i] = arr[j];
    arr[j] = temp;
}

SortStats bubbleSort(int arr[], int n) {
    SortStats s = {0, 0, 0, 0};
    for (int i = 0; i < n - 1; i++) {
        int swapped = 0;
        for (int j = 0; j < n - 1 - i; j++) {
            s.comps++;
            if (arr[j] > arr[j + 1]) {
                swap(arr, j, j + 1);
                s.swaps++;
                swapped = 1;
            }
        }
        if (!swapped) break;
    }
    s.writes = s.swaps * 3;
    return s;
}

SortStats selectionSort(int arr[], int n) {
    SortStats s = {0, 0, 0, 0};
    for (int i = 0; i < n - 1; i++) {
        int minIdx = i;
        for (int j = i + 1; j < n; j++) {
            s.comps++;
            if (arr[j] < arr[minIdx]) minIdx = j;
        }
        if (minIdx != i) {
            swap(arr, i, minIdx);
            s.swaps++;
        }
    }
    s.writes = s.swaps * 3;
    return s;
}

SortStats insertionSort(int arr[], int n) {
    SortStats s = {0, 0, 0, 0};
    for (int i = 1; i < n; i++) {
        int key = arr[i];
        int j = i - 1;
        while (j >= 0 && arr[j] > key) {
            s.comps++;
            arr[j + 1] = arr[j];
            s.shifts++;
            j--;
        }
        if (j >= 0) s.comps++;
        arr[j + 1] = key;
    }
    s.writes = s.shifts + (n - 1);
    return s;
}

void fillRandom(int arr[], int n) {
    for (int i = 0; i < n; i++) arr[i] = rand() % n;
}

void fillSorted(int arr[], int n) {
    for (int i = 0; i < n; i++) arr[i] = i;
}

void fillReverse(int arr[], int n) {
    for (int i = 0; i < n; i++) arr[i] = n - i;
}

void fillNearlySorted(int arr[], int n) {
    for (int i = 0; i < n; i++) arr[i] = i;
    for (int k = 0; k < 10; k++) {
        int a = rand() % n, b = rand() % n;
        int temp = arr[a]; arr[a] = arr[b]; arr[b] = temp;
    }
}

void printRow(const char *name, SortStats s) {
    printf("  %-15s | %12ld | %12ld | %8ld\n",
           name, s.comps, s.swaps > 0 ? s.swaps : s.shifts, s.writes);
}

void race(const char *label, int arr[], int n) {
    int *b = malloc(n * sizeof(int));
    int *s = malloc(n * sizeof(int));
    int *ins = malloc(n * sizeof(int));
    memcpy(b, arr, n * sizeof(int));
    memcpy(s, arr, n * sizeof(int));
    memcpy(ins, arr, n * sizeof(int));

    SortStats bStats = bubbleSort(b, n);
    SortStats sStats = selectionSort(s, n);
    SortStats iStats = insertionSort(ins, n);

    printf("\n%s (n=%d):\n", label, n);
    printf("  %-15s | %12s | %12s | %8s\n", "", "Comparisons", "Swaps/Shifts", "Writes");
    printf("  %-15s-+-%-12s-+-%-12s-+-%-8s\n", "───────────────", "────────────", "────────────", "────────");
    printRow("Bubble", bStats);
    printRow("Selection", sStats);
    printRow("Insertion", iStats);

    free(b); free(s); free(ins);
}

int main(void) {
    srand(42);
    int n = 1000;

    printf("=== HEAD-TO-HEAD COMPARISON ===\n");

    int *arr = malloc(n * sizeof(int));

    fillRandom(arr, n);
    race("Random data", arr, n);

    fillSorted(arr, n);
    race("Already sorted", arr, n);

    fillReverse(arr, n);
    race("Reverse sorted", arr, n);

    fillNearlySorted(arr, n);
    race("Nearly sorted", arr, n);

    /* Timing */
    printf("\n\n=== TIMING (random data) ===\n");
    int sizes[] = {500, 1000, 2000, 5000};

    for (int s = 0; s < 4; s++) {
        int size = sizes[s];
        int *a = malloc(size * sizeof(int));
        int *b = malloc(size * sizeof(int));
        int *c = malloc(size * sizeof(int));

        for (int i = 0; i < size; i++) a[i] = rand() % size;
        memcpy(b, a, size * sizeof(int));
        memcpy(c, a, size * sizeof(int));

        clock_t t1 = clock();
        bubbleSort(a, size);
        double bTime = (double)(clock() - t1) / CLOCKS_PER_SEC * 1000;

        t1 = clock();
        selectionSort(b, size);
        double sTime = (double)(clock() - t1) / CLOCKS_PER_SEC * 1000;

        t1 = clock();
        insertionSort(c, size);
        double iTime = (double)(clock() - t1) / CLOCKS_PER_SEC * 1000;

        printf("n=%4d: Bubble=%.2fms, Selection=%.2fms, Insertion=%.2fms\n",
               size, bTime, sTime, iTime);

        free(a); free(b); free(c);
    }

    /* Decision guide */
    printf("\n=== WHEN TO USE WHICH ===\n");
    printf("Nearly sorted data  → Insertion sort (O(n) best case)\n");
    printf("Small array (n<20)  → Insertion sort (low overhead)\n");
    printf("Stability required  → Insertion or Bubble sort\n");
    printf("Swapping expensive  → Selection sort (O(n) swaps)\n");
    printf("Large random data   → None! Use O(n log n) sorts (Phase 08)\n");

    free(arr);
    return 0;
}
```

## Explanation

### Expected results by scenario

**Random data (n=1000):**
- All three do ~250,000 comparisons (roughly n²/4 average for each)
- Bubble sort: ~250,000 swaps (high!)
- Selection sort: ~999 swaps (minimal)
- Insertion sort: ~250,000 shifts but fewer writes per shift

**Already sorted:**
- Bubble sort: ~999 comparisons, 0 swaps (one pass, early termination)
- Selection sort: ~499,500 comparisons, 0 swaps (still scans everything!)
- Insertion sort: ~999 comparisons, 0 shifts (one comparison per element)

**Reverse sorted:**
- All three: ~499,500 comparisons (worst case for all)
- Bubble sort: ~499,500 swaps (every comparison causes a swap)
- Selection sort: ~499 swaps (still minimal)
- Insertion sort: ~499,500 shifts (every element shifts to position 0)

**Nearly sorted:**
- Bubble sort: ~1000-5000 comparisons (few passes needed)
- Selection sort: ~499,500 comparisons (always scans fully)
- Insertion sort: ~1000-5000 comparisons and shifts (minimal displacement)

### The clear winner for each scenario

| Scenario | Winner | Why |
|----------|--------|-----|
| Already sorted | Insertion sort / Bubble sort | Both O(n), but insertion has lower overhead |
| Nearly sorted | **Insertion sort** | O(n + d) where d = displacements |
| Random data | **Insertion sort** | Similar comparisons, but fewer writes |
| Reverse sorted | **Selection sort** | O(n) swaps vs O(n²) for others |
| Large data structures | **Selection sort** | Minimum swaps = minimum data movement |
| Stability required | **Insertion sort** | Stable + adaptive + fast |
| n > 1000 | **None** | Use merge sort or quicksort! |

### Why insertion sort wins in practice

Insertion sort has the lowest constant factor among simple sorts. Its inner loop is tight — one comparison and one assignment. Modern CPUs are good at sequential memory access (which insertion sort does) and branch prediction (the inner loop's condition is often predictable). These hardware-level advantages make insertion sort 2-3x faster than bubble sort on random data of the same size.

### The O(n²) ceiling

All three are O(n²) on random data. For n=10,000:
- ~25,000,000 comparisons
- On a modern computer: ~50-500 milliseconds

For n=1,000,000:
- ~250,000,000,000 comparisons
- Could take hours

This is the motivation for Phase 08: merge sort O(n log n) handles millions of elements in seconds.

## Caution

**"Insertion sort is always best, so I'll always use it."** Only among simple sorts, and only for small/nearly-sorted data. For large random data, O(n log n) sorts are dramatically faster.

**"The timing results don't match the theory."** Hardware effects (cache, branch prediction, compiler optimizations) can make real-world performance differ from pure operation counts. That's normal. The Big-O analysis tells you the *growth rate*, not the absolute speed.

**"Why does selection sort do so many comparisons even on sorted data?"** Because it has no early termination. It must find the minimum of the unsorted portion by scanning every element. It doesn't know the minimum until it's checked everything.

## Tips

- **Insertion sort is the default for small arrays.** When you implement merge sort or quicksort in Phase 08, switch to insertion sort for subarrays below ~20 elements. This is what production sort implementations do.
- **Understanding these three sorts deeply makes learning advanced sorts easier.** Merge sort is "divide + insertion sort on subarrays." Quicksort is "partition + sort each half." The ideas connect.
- **Phase 04 is complete!** You've mastered the three simple O(n²) sorts and know when to use each. Next up is Phase 05: Recursion — the thinking tool that unlocks divide-and-conquer, trees, and dynamic programming.

## Practice Exercises

**Exercise 1 — Empirical comparison**
Create a benchmark that tests all three sorts on arrays of size 100, 500, 1000, 5000 with random, sorted, reverse, and nearly-sorted data. Create a table of results. Which algorithm performs best/worst in each scenario? Implement in either language.

**Exercise 2 — Hybrid sort**
Write a hybrid sort that uses insertion sort for arrays under 20 elements and selection sort for larger arrays. Test it against pure insertion sort and pure selection sort on various inputs. Does the hybrid ever win? Implement in both languages.

**Exercise 3 — Visualize the invariant**
For each sort, print the array after every pass/insertion, clearly marking the boundary between the sorted and unsorted portions. Use `|` as the separator. Run all three on `[8, 4, 2, 9, 5, 1, 7, 3, 6]` and compare how the sorted portion grows differently in each algorithm.
