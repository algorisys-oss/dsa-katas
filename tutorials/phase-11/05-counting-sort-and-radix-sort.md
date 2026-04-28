---
id: counting-sort-and-radix-sort
phase: 11
phase_title: Efficient Sorting
sequence: 5
title: Counting Sort and Radix Sort
hints:
  - Comparison-based sorts can never beat O(n log n) — counting sort and radix sort break this barrier by not comparing elements at all
  - Counting sort works in O(n + k) where k is the range of values — it counts how many times each value appears, then places them
---

## Description

Every sorting algorithm we've seen so far — bubble sort, insertion sort, merge sort, quicksort — works by **comparing** elements. "Is this bigger than that?" You'd think faster isn't possible, but there's a mathematical proof that any comparison-based sort needs at least O(n log n) comparisons in the worst case. That's a hard floor.

But what if we don't compare at all?

### The O(n log n) barrier

Think of comparison sorting as a decision tree. Each comparison has two outcomes (yes/no), so after k comparisons you can distinguish 2^k different orderings. There are n! (n factorial) possible orderings of n elements. To distinguish all of them:

```
2^k ≥ n!
k ≥ log₂(n!) ≈ n log₂(n)
```

So comparison sorts need at least n log n comparisons. Period.

### Counting sort — the loophole

Counting sort doesn't compare elements. Instead, it **counts** how many times each value appears, then uses arithmetic to place each element in its correct position. If you know the values are integers between 0 and 99, you just need an array of 100 counters.

**Time complexity:** O(n + k) where n is the number of elements and k is the range of values.
**Space complexity:** O(n + k) for the count array and output array.

The catch: counting sort only works when k (the range) is reasonable. Sorting 10 numbers between 0 and 1,000,000,000 is wasteful — you'd allocate a billion-entry count array for just 10 elements.

### Radix sort — handling large numbers

Radix sort solves the large-range problem by sorting **one digit at a time**. Sort by the ones digit, then the tens digit, then the hundreds digit, and so on. Each digit-sort uses counting sort (with k = 10 for decimal digits).

**Time complexity:** O(d · (n + k)) where d is the number of digits and k is the base (10 for decimal).
**Space complexity:** O(n + k).

For n numbers with at most d digits, radix sort runs in O(d · n) — linear when d is a constant!

## Pseudocode

### Counting sort

```
FUNCTION countingSort(array, maxValue)
    // Step 1: Count occurrences
    SET count ← new array of size (maxValue + 1), all zeros
    FOR i ← 0 TO length(array) - 1
        SET count[array[i]] ← count[array[i]] + 1

    // Step 2: Compute cumulative counts (prefix sums)
    // count[v] now tells us: how many elements are ≤ v
    FOR i ← 1 TO maxValue
        SET count[i] ← count[i] + count[i - 1]

    // Step 3: Build output array (traverse input in reverse for stability)
    SET output ← new array of size length(array)
    FOR i ← length(array) - 1 DOWN TO 0
        SET value ← array[i]
        SET position ← count[value] - 1
        SET output[position] ← value
        SET count[value] ← count[value] - 1

    // Step 4: Copy back
    FOR i ← 0 TO length(array) - 1
        SET array[i] ← output[i]
```

### Radix sort (LSD — Least Significant Digit first)

```
FUNCTION radixSort(array)
    SET maxVal ← maximum value in array
    SET exp ← 1          // current digit position (1 = ones, 10 = tens, ...)

    WHILE maxVal / exp > 0
        CALL countingSortByDigit(array, exp)
        SET exp ← exp * 10

FUNCTION countingSortByDigit(array, exp)
    SET count ← new array of size 10, all zeros    // digits 0-9
    SET output ← new array of size length(array)

    // Count occurrences of each digit
    FOR i ← 0 TO length(array) - 1
        SET digit ← (array[i] / exp) MOD 10
        SET count[digit] ← count[digit] + 1

    // Cumulative counts
    FOR i ← 1 TO 9
        SET count[i] ← count[i] + count[i - 1]

    // Build output (reverse order for stability)
    FOR i ← length(array) - 1 DOWN TO 0
        SET digit ← (array[i] / exp) MOD 10
        SET position ← count[digit] - 1
        SET output[position] ← array[i]
        SET count[digit] ← count[digit] - 1

    // Copy back
    FOR i ← 0 TO length(array) - 1
        SET array[i] ← output[i]
```

## JavaScript Implementation

```javascript
// counting-radix-sort.js

// === COUNTING SORT ===

function countingSort(arr) {
    if (arr.length <= 1) return;

    // Find range
    let maxVal = arr[0];
    for (let i = 1; i < arr.length; i++) {
        if (arr[i] > maxVal) maxVal = arr[i];
    }

    // Step 1: Count occurrences
    const count = new Array(maxVal + 1).fill(0);
    for (let i = 0; i < arr.length; i++) {
        count[arr[i]]++;
    }

    // Step 2: Cumulative counts (prefix sums)
    // After this, count[v] = number of elements ≤ v
    for (let i = 1; i <= maxVal; i++) {
        count[i] += count[i - 1];
    }

    // Step 3: Build output (reverse traversal for stability)
    const output = new Array(arr.length);
    for (let i = arr.length - 1; i >= 0; i--) {
        const value = arr[i];
        output[count[value] - 1] = value;
        count[value]--;
    }

    // Step 4: Copy back
    for (let i = 0; i < arr.length; i++) {
        arr[i] = output[i];
    }
}

// === RADIX SORT (LSD) ===

function countingSortByDigit(arr, exp) {
    const count = new Array(10).fill(0);
    const output = new Array(arr.length);

    // Count digit occurrences
    for (let i = 0; i < arr.length; i++) {
        const digit = Math.floor(arr[i] / exp) % 10;
        count[digit]++;
    }

    // Cumulative counts
    for (let i = 1; i < 10; i++) {
        count[i] += count[i - 1];
    }

    // Build output (reverse for stability)
    for (let i = arr.length - 1; i >= 0; i--) {
        const digit = Math.floor(arr[i] / exp) % 10;
        output[count[digit] - 1] = arr[i];
        count[digit]--;
    }

    // Copy back
    for (let i = 0; i < arr.length; i++) {
        arr[i] = output[i];
    }
}

function radixSort(arr) {
    if (arr.length <= 1) return;

    let maxVal = arr[0];
    for (let i = 1; i < arr.length; i++) {
        if (arr[i] > maxVal) maxVal = arr[i];
    }

    // Sort by each digit, starting from least significant
    for (let exp = 1; Math.floor(maxVal / exp) > 0; exp *= 10) {
        countingSortByDigit(arr, exp);
    }
}

// === COUNTING SORT TRACE ===

console.log("=== Counting Sort — Step by Step ===");
function countingSortTrace(arr) {
    console.log(`  Input:  [${arr}]`);

    const maxVal = Math.max(...arr);
    const count = new Array(maxVal + 1).fill(0);
    for (const v of arr) count[v]++;
    console.log(`  Counts: [${count}]  (index = value, entry = how many)`);

    // Cumulative
    for (let i = 1; i <= maxVal; i++) count[i] += count[i - 1];
    console.log(`  Cumul:  [${count}]  (count[v] = number of elements ≤ v)`);

    // Build output
    const output = new Array(arr.length);
    for (let i = arr.length - 1; i >= 0; i--) {
        const v = arr[i];
        output[count[v] - 1] = v;
        count[v]--;
    }
    console.log(`  Output: [${output}]`);
    return output;
}
countingSortTrace([4, 2, 2, 8, 3, 3, 1]);

// === RADIX SORT TRACE ===

console.log("\n=== Radix Sort — Digit by Digit ===");
function radixSortTrace(arr) {
    console.log(`  Input: [${arr}]`);
    const maxVal = Math.max(...arr);

    for (let exp = 1; Math.floor(maxVal / exp) > 0; exp *= 10) {
        const digits = arr.map(v => Math.floor(v / exp) % 10);
        console.log(`  Digit position ${exp}: digits = [${digits}]`);
        countingSortByDigit(arr, exp);
        console.log(`  After sorting by ${exp}s place: [${arr}]`);
    }
}
radixSortTrace([170, 45, 75, 90, 802, 24, 2, 66]);

// === VERIFY CORRECTNESS ===

console.log("\n=== Verify correctness ===");
const test1 = [5, 3, 8, 1, 2, 7, 4, 6, 3, 5];
const test2 = [...test1];
countingSort(test1);
radixSort(test2);
console.log(`Counting sort: [${test1}]`);
console.log(`Radix sort:    [${test2}]`);

// === STABILITY DEMONSTRATION ===

console.log("\n=== Stability — equal elements keep original order ===");
// Simulate objects with a key to sort by and an original index
const students = [
    { name: "Alice", grade: 3 },
    { name: "Bob", grade: 1 },
    { name: "Carol", grade: 3 },
    { name: "Dave", grade: 2 },
    { name: "Eve", grade: 1 },
];

// Extract grades, sort, and check that equal grades preserve order
const grades = students.map(s => s.grade);
const indices = [0, 1, 2, 3, 4]; // original indices

// Use counting sort on grades, tracking original indices
const maxGrade = Math.max(...grades);
const count = new Array(maxGrade + 1).fill(0);
for (const g of grades) count[g]++;
for (let i = 1; i <= maxGrade; i++) count[i] += count[i - 1];

const sortedStudents = new Array(students.length);
for (let i = students.length - 1; i >= 0; i--) {
    const g = grades[i];
    sortedStudents[count[g] - 1] = students[i];
    count[g]--;
}

console.log("Sorted by grade (stable — Alice stays before Carol):");
for (const s of sortedStudents) {
    console.log(`  ${s.name}: grade ${s.grade}`);
}

// === PERFORMANCE COMPARISON ===

console.log("\n=== Performance: counting sort vs quicksort ===");

function quicksort(arr, lo = 0, hi = arr.length - 1) {
    if (lo < hi) {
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
}

for (const n of [10000, 100000, 1000000]) {
    const maxRange = 1000;
    const data = [];
    for (let i = 0; i < n; i++) data.push(Math.floor(Math.random() * maxRange));

    const a1 = [...data];
    let start = performance.now();
    countingSort(a1);
    const countMs = (performance.now() - start).toFixed(2);

    const a2 = [...data];
    start = performance.now();
    radixSort(a2);
    const radixMs = (performance.now() - start).toFixed(2);

    const a3 = [...data];
    start = performance.now();
    quicksort(a3);
    const quickMs = (performance.now() - start).toFixed(2);

    console.log(`n=${String(n).padStart(7)}, range=0..999: counting=${countMs}ms, radix=${radixMs}ms, quicksort=${quickMs}ms`);
}

// === WHEN TO USE WHAT ===

console.log("\n=== Decision guide ===");
console.log("Counting sort: integers with small range (k ≈ n or k < n)");
console.log("Radix sort:    integers with large range but fixed # digits");
console.log("Quicksort:     general-purpose, works on any comparable type");
console.log("Merge sort:    need stability + guaranteed O(n log n)");

// Expected output:
// === Counting Sort — Step by Step ===
//   Input:  [4,2,2,8,3,3,1]
//   Counts: [0,1,2,2,1,0,0,0,1]
//   Cumul:  [0,1,3,5,6,6,6,6,7]
//   Output: [1,2,2,3,3,4,8]
// === Radix Sort — Digit by Digit ===
//   (shows sorting by ones, tens, hundreds)
// === Verify correctness ===
//   Counting sort: [1,2,3,3,4,5,5,6,7,8]
//   Radix sort:    [1,2,3,3,4,5,5,6,7,8]
// === Stability — equal elements keep original order ===
//   Bob: grade 1, Eve: grade 1, Dave: grade 2, Alice: grade 3, Carol: grade 3
// === Performance (counting and radix faster than quicksort for integer data)
```

## C99 Implementation

```c
/* counting-radix-sort.c */
/* Compile: gcc -std=c99 -Wall counting-radix-sort.c -o counting-radix-sort */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

void printArray(int arr[], int n) {
    printf("[");
    for (int i = 0; i < n; i++) {
        printf("%d", arr[i]);
        if (i < n - 1) printf(", ");
    }
    printf("]");
}

/* === COUNTING SORT === */

void countingSort(int arr[], int n) {
    if (n <= 1) return;

    /* Find max value */
    int maxVal = arr[0];
    for (int i = 1; i < n; i++) {
        if (arr[i] > maxVal) maxVal = arr[i];
    }

    /* Allocate count array */
    int *count = calloc(maxVal + 1, sizeof(int));  /* calloc zeroes memory */
    int *output = malloc(n * sizeof(int));

    /* Step 1: Count occurrences */
    for (int i = 0; i < n; i++) {
        count[arr[i]]++;
    }

    /* Step 2: Cumulative counts */
    for (int i = 1; i <= maxVal; i++) {
        count[i] += count[i - 1];
    }

    /* Step 3: Build output (reverse for stability) */
    for (int i = n - 1; i >= 0; i--) {
        int value = arr[i];
        output[count[value] - 1] = value;
        count[value]--;
    }

    /* Step 4: Copy back */
    memcpy(arr, output, n * sizeof(int));

    free(count);
    free(output);
}

/* === RADIX SORT (LSD) === */

void countingSortByDigit(int arr[], int n, int exp) {
    int count[10] = {0};
    int *output = malloc(n * sizeof(int));

    /* Count digit occurrences */
    for (int i = 0; i < n; i++) {
        int digit = (arr[i] / exp) % 10;
        count[digit]++;
    }

    /* Cumulative counts */
    for (int i = 1; i < 10; i++) {
        count[i] += count[i - 1];
    }

    /* Build output (reverse for stability) */
    for (int i = n - 1; i >= 0; i--) {
        int digit = (arr[i] / exp) % 10;
        output[count[digit] - 1] = arr[i];
        count[digit]--;
    }

    memcpy(arr, output, n * sizeof(int));
    free(output);
}

void radixSort(int arr[], int n) {
    if (n <= 1) return;

    int maxVal = arr[0];
    for (int i = 1; i < n; i++) {
        if (arr[i] > maxVal) maxVal = arr[i];
    }

    for (int exp = 1; maxVal / exp > 0; exp *= 10) {
        countingSortByDigit(arr, n, exp);
    }
}

/* === QUICKSORT (for comparison) === */

void swap(int *a, int *b) { int t = *a; *a = *b; *b = t; }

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

double timeMs(clock_t start) {
    return (double)(clock() - start) / CLOCKS_PER_SEC * 1000;
}

int main(void) {
    srand(42);

    /* === Counting sort trace === */
    printf("=== Counting Sort — Step by Step ===\n");
    int demo[] = {4, 2, 2, 8, 3, 3, 1};
    int demoLen = 7;

    printf("  Input:  ");
    printArray(demo, demoLen);
    printf("\n");

    /* Show count array */
    int maxVal = 8;
    int count[9] = {0};
    for (int i = 0; i < demoLen; i++) count[demo[i]]++;
    printf("  Counts: ");
    printArray(count, 9);
    printf("  (index = value, entry = how many)\n");

    /* Cumulative */
    for (int i = 1; i <= maxVal; i++) count[i] += count[i - 1];
    printf("  Cumul:  ");
    printArray(count, 9);
    printf("  (count[v] = elements <= v)\n");

    /* Sort */
    int demoOrig[] = {4, 2, 2, 8, 3, 3, 1};
    countingSort(demoOrig, demoLen);
    printf("  Output: ");
    printArray(demoOrig, demoLen);
    printf("\n");

    /* === Radix sort trace === */
    printf("\n=== Radix Sort — Digit by Digit ===\n");
    int radDemo[] = {170, 45, 75, 90, 802, 24, 2, 66};
    int radLen = 8;

    printf("  Input: ");
    printArray(radDemo, radLen);
    printf("\n");

    int radMax = 802;
    for (int exp = 1; radMax / exp > 0; exp *= 10) {
        printf("  Digits at %ds place: [", exp);
        for (int i = 0; i < radLen; i++) {
            printf("%d", (radDemo[i] / exp) % 10);
            if (i < radLen - 1) printf(", ");
        }
        printf("]\n");

        countingSortByDigit(radDemo, radLen, exp);
        printf("  After sorting by %ds: ", exp);
        printArray(radDemo, radLen);
        printf("\n");
    }

    /* === Verify correctness === */
    printf("\n=== Verify correctness ===\n");
    int test1[] = {5, 3, 8, 1, 2, 7, 4, 6, 3, 5};
    int test2[] = {5, 3, 8, 1, 2, 7, 4, 6, 3, 5};
    countingSort(test1, 10);
    radixSort(test2, 10);

    printf("Counting sort: ");
    printArray(test1, 10);
    printf("\n");
    printf("Radix sort:    ");
    printArray(test2, 10);
    printf("\n");

    /* === Performance comparison === */
    printf("\n=== Performance: counting sort vs radix sort vs quicksort ===\n");
    int sizes[] = {10000, 100000, 1000000};
    int maxRange = 1000;

    for (int s = 0; s < 3; s++) {
        int n = sizes[s];
        int *a1 = malloc(n * sizeof(int));
        int *a2 = malloc(n * sizeof(int));
        int *a3 = malloc(n * sizeof(int));

        for (int i = 0; i < n; i++) {
            a1[i] = rand() % maxRange;
            a2[i] = a1[i];
            a3[i] = a1[i];
        }

        clock_t start = clock();
        countingSort(a1, n);
        double countMs = timeMs(start);

        start = clock();
        radixSort(a2, n);
        double radMs = timeMs(start);

        start = clock();
        quicksort(a3, 0, n - 1);
        double quickMs = timeMs(start);

        printf("n=%7d, range=0..999: counting=%.2fms, radix=%.2fms, quicksort=%.2fms\n",
               n, countMs, radMs, quickMs);

        free(a1);
        free(a2);
        free(a3);
    }

    /* === Summary === */
    printf("\n=== Summary ===\n");
    printf("Counting sort: O(n + k) — fastest when range k is small\n");
    printf("Radix sort:    O(d*(n + k)) — handles larger ranges, d = # digits\n");
    printf("Both are STABLE — equal elements keep their original order\n");
    printf("Both are NOT in-place — they need O(n) extra space\n");
    printf("Neither works on floats or strings without modification\n");

    return 0;
}

/* Expected output:
   === Counting Sort — Step by Step ===
     Input:  [4, 2, 2, 8, 3, 3, 1]
     Counts: [0, 1, 2, 2, 1, 0, 0, 0, 1]
     Cumul:  [0, 1, 3, 5, 6, 6, 6, 6, 7]
     Output: [1, 2, 2, 3, 3, 4, 8]
   === Radix Sort — Digit by Digit ===
     (sorting by 1s, 10s, 100s place)
   === Verify correctness ===
     [1, 2, 3, 3, 4, 5, 5, 6, 7, 8]
   === Performance ===
     (counting and radix sort faster than quicksort for integer data)
*/
```

## Explanation

### How counting sort works — step by step

Let's trace through `[4, 2, 2, 8, 3, 3, 1]`:

**Step 1 — Count occurrences:**
```
Value:  0  1  2  3  4  5  6  7  8
Count:  0  1  2  2  1  0  0  0  1
        ^  ^  ^  ^  ^              ^
     no 0s one 1 two 2s two 3s one 4       one 8
```

**Step 2 — Cumulative counts (prefix sums):**
```
Value:  0  1  2  3  4  5  6  7  8
Cumul:  0  1  3  5  6  6  6  6  7
```

Now `count[v]` means "v should go at position count[v] - 1". The value 3 has cumulative count 5, so the last 3 goes at index 4 (position 5 - 1).

**Step 3 — Build output (backward for stability):**
```
i=6: value=1, position=count[1]-1=0  → output[0]=1, count[1]=0
i=5: value=3, position=count[3]-1=4  → output[4]=3, count[3]=4
i=4: value=3, position=count[3]-1=3  → output[3]=3, count[3]=3
i=3: value=8, position=count[8]-1=6  → output[6]=8, count[8]=6
i=2: value=2, position=count[2]-1=2  → output[2]=2, count[2]=2
i=1: value=2, position=count[2]-1=1  → output[1]=2, count[2]=1
i=0: value=4, position=count[4]-1=5  → output[5]=4, count[4]=5

Output: [1, 2, 2, 3, 3, 4, 8] ✓
```

**Why traverse backward?** Going backward makes the sort **stable** — if two elements have the same value, the one that appeared later in the input will be placed later in the output. This is critical for radix sort, which relies on counting sort being stable.

### How radix sort works

Sort `[170, 45, 75, 90, 802, 24, 2, 66]`:

```
Original:       [170,  45,  75,  90, 802,  24,   2,  66]

Sort by 1s:     [170,  90, 802,   2,  24,  45,  75,  66]
                   0    0    2   2   4    5    5    6  ← ones digits

Sort by 10s:    [802,   2,  24,  45,  66, 170,  75,  90]
                   0   0    2   4    6    7    7    9  ← tens digits

Sort by 100s:   [  2,  24,  45,  66,  75,  90, 170, 802]
                   0   0    0   0    0    0    1    8  ← hundreds digits

Sorted! ✓
```

Each pass uses counting sort on a single digit (range 0-9, so k = 10). After processing all digit positions, the array is fully sorted.

**Why does LSD (least significant digit first) work?** Because counting sort is stable. When we sort by the tens digit, elements with the same tens digit keep the order established by the ones-digit pass. Each pass refines the previous sorting without destroying it.

### Complexity comparison

| Algorithm | Time (average) | Time (worst) | Space | Stable? | Input restriction |
|-----------|---------------|--------------|-------|---------|-------------------|
| Quicksort | O(n log n) | O(n²) | O(log n) | No | Any comparable |
| Merge sort | O(n log n) | O(n log n) | O(n) | Yes | Any comparable |
| Counting sort | O(n + k) | O(n + k) | O(n + k) | Yes | Integers 0..k |
| Radix sort | O(d(n + k)) | O(d(n + k)) | O(n + k) | Yes | Fixed-length keys |

## Caution

**"Counting sort is always faster than quicksort."** Not true. If k (the range of values) is much larger than n, counting sort wastes memory and time. Sorting 100 numbers in range 0 to 10,000,000 is terrible with counting sort — you allocate a 10-million-entry array for 100 numbers.

**"Radix sort is O(n) — strictly linear."** Only if the number of digits d is a constant. If the numbers can be arbitrarily large (up to n^c for some c > 1), then d = O(log n), and radix sort becomes O(n log n) — no better than comparison sorts.

**"Non-comparison sorts make comparison sorts obsolete."** Not at all. Counting sort and radix sort only work on integers (or data that can be decomposed into integer keys). They can't sort arbitrary objects by a comparison function. Quicksort and merge sort are far more general.

**"Forgetting stability breaks radix sort."** If you use an unstable sort for each digit pass, radix sort produces wrong results. The backward traversal in step 3 of counting sort is there specifically to maintain stability.

**"Negative numbers break everything."** Both algorithms as shown handle only non-negative integers. To handle negatives, you'd need to offset values (add the minimum to shift everything non-negative) or sort negatives and positives separately.

## Tips

- **Use counting sort when:** values are integers in a small, known range (like ages 0-150, grades 0-100, ASCII codes 0-127).
- **Use radix sort when:** values are integers with many possible values but a fixed number of digits (like phone numbers, zip codes, IP addresses).
- **Use comparison sorts when:** data is non-integer, range is unknown/huge, or in-place sorting is required.
- **Stability is a feature, not a detail.** Stable sorts let you sort by multiple keys — sort by last name, then by first name, and people with the same first name stay alphabetically ordered by last name.
- **For the canvas visualization:** show the count array filling up, then the cumulative sum building, then elements dropping into their output positions. For radix sort, show each digit pass as a separate phase with the current digit highlighted.
- Next phase: hash tables — another way to use integers as indices for O(1) lookup.

## Practice Exercises

**Exercise 1 — Counting sort on characters**
Use counting sort to sort a string of lowercase letters (a-z). The range k is 26. Sort `"programming"` into `"aggimmnoprrr"`. Hint: use character codes as array indices. Implement in both languages.

**Exercise 2 — Radix sort on strings**
Sort a list of fixed-length strings (all same length) using radix sort — process characters from the last position to the first. Sort `["cat", "bat", "bar", "car", "cab"]` into `["bar", "bat", "cab", "car", "cat"]`. Use counting sort on character codes (range = 26) for each position. Implement in both languages.

**Exercise 3 — Negative number support**
Modify counting sort to handle arrays with negative numbers. Strategy: find the minimum value, add its absolute value to every element before sorting, then subtract it back. Sort `[-3, 5, -1, 0, 4, -2, 3]` into `[-3, -2, -1, 0, 3, 4, 5]`. Implement in both languages.
