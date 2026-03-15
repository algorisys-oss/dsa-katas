---
id: heapify-building-heap-on
phase: 12
phase_title: Heaps and Priority Queues
sequence: 3
title: Heapify and Building a Heap in O(n)
hints:
  - Building a heap by inserting n elements one at a time is O(n log n), but building bottom-up with heapify is O(n) — start from the last internal node and bubble down each one
  - The O(n) proof works because most nodes are near the bottom where bubble-down does very little work — leaves (half the nodes) need zero swaps
---

## Description

We know how to insert elements one at a time — O(log n) per insert, O(n log n) total for n elements. But there's a faster way: **heapify** builds a heap from an unsorted array in O(n).

### The naive approach: n inserts

```
Insert [4, 10, 3, 5, 1]:

insert(4):   [4]
insert(10):  [4, 10]
insert(3):   [3, 10, 4]         ← bubble up
insert(5):   [3, 5, 4, 10]     ← bubble up
insert(1):   [1, 3, 4, 10, 5]  ← bubble up twice

Total: O(n log n)
```

### The smart approach: bottom-up heapify

Instead of inserting from the top, we **fix** the array from the bottom up:

1. Treat the array as a complete binary tree (it already is!)
2. Start from the **last internal node** (the parent of the last element)
3. Apply **bubbleDown** (sift down) on each internal node, working upward to the root
4. Leaves are already valid heaps (a single node is trivially a heap)

```
Array: [4, 10, 3, 5, 1]

Tree:       4
           / \
         10   3
        / \
       5   1

Last internal node = index ⌊(5-1)/2⌋ = 1 (value 10)

Step 1: bubbleDown(index 1)  → 10 > min(5,1)=1 → swap 10,1
        [4, 1, 3, 5, 10]

Step 2: bubbleDown(index 0)  → 4 > min(1,3)=1 → swap 4,1
        [1, 4, 3, 5, 10]
        → 4 > min(5,10)=5? No → stop

Result: [1, 4, 3, 5, 10]  ← valid min-heap!
```

### Why O(n)?

It seems like we do O(n) bubble-down operations, each O(log n), giving O(n log n). But that's a loose upper bound. The tight analysis:

- Leaves (n/2 nodes): 0 swaps each
- Level above leaves (n/4 nodes): at most 1 swap each
- Level above that (n/8 nodes): at most 2 swaps each
- ...
- Root (1 node): at most log n swaps

Total swaps: `n/4 · 1 + n/8 · 2 + n/16 · 3 + ... + 1 · log n`

This sum equals approximately **n**. Most nodes are near the bottom where they do very little work.

## Pseudocode

```
FUNCTION heapify(array)
    SET n ← length(array)
    // Start from last internal node, work up to root
    FOR i ← (n / 2) - 1 DOWN TO 0
        CALL bubbleDown(array, n, i)

FUNCTION bubbleDown(array, size, i)
    WHILE true
        SET smallest ← i
        SET left ← 2 * i + 1
        SET right ← 2 * i + 2
        IF left < size AND array[left] < array[smallest]
            SET smallest ← left
        IF right < size AND array[right] < array[smallest]
            SET smallest ← right
        IF smallest = i
            BREAK
        SWAP array[i] AND array[smallest]
        SET i ← smallest
```

## JavaScript Implementation

```javascript
// heapify.js

// === BUBBLE DOWN ===

function bubbleDown(arr, size, i) {
    while (true) {
        let smallest = i;
        const left = 2 * i + 1;
        const right = 2 * i + 2;

        if (left < size && arr[left] < arr[smallest]) smallest = left;
        if (right < size && arr[right] < arr[smallest]) smallest = right;

        if (smallest === i) break;
        [arr[i], arr[smallest]] = [arr[smallest], arr[i]];
        i = smallest;
    }
}

// === HEAPIFY (build heap in O(n)) ===

function heapify(arr) {
    const n = arr.length;
    // Start from last internal node
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
        bubbleDown(arr, n, i);
    }
}

// === NAIVE BUILD (n inserts, O(n log n)) ===

function naiveBuild(values) {
    const heap = [];
    for (const v of values) {
        heap.push(v);
        // Bubble up
        let i = heap.length - 1;
        while (i > 0) {
            const p = Math.floor((i - 1) / 2);
            if (heap[i] >= heap[p]) break;
            [heap[i], heap[p]] = [heap[p], heap[i]];
            i = p;
        }
    }
    return heap;
}

// === HELPERS ===

function isMinHeap(arr) {
    for (let i = 0; i < arr.length; i++) {
        const l = 2 * i + 1, r = 2 * i + 2;
        if (l < arr.length && arr[l] < arr[i]) return false;
        if (r < arr.length && arr[r] < arr[i]) return false;
    }
    return true;
}

function printLevels(arr) {
    let i = 0, level = 0;
    while (i < arr.length) {
        const count = Math.min(1 << level, arr.length - i);
        console.log(`  Level ${level}: [${arr.slice(i, i + count)}]`);
        i += count;
        level++;
    }
}

// === DEMO 1: Heapify step by step ===

console.log("=== Heapify — Step by Step ===");
const arr = [4, 10, 3, 5, 1, 8, 7, 2, 6, 9];
console.log(`Input: [${arr}]`);
console.log(`Last internal node: index ${Math.floor(arr.length / 2) - 1}`);

const trace = [...arr];
const n = trace.length;
for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    console.log(`\n  bubbleDown(index ${i}, value ${trace[i]}):`);
    // Trace bubble down
    let j = i;
    while (true) {
        let smallest = j;
        const l = 2 * j + 1, r = 2 * j + 2;
        if (l < n && trace[l] < trace[smallest]) smallest = l;
        if (r < n && trace[r] < trace[smallest]) smallest = r;
        if (smallest === j) {
            console.log(`    ${trace[j]} ≤ children → done`);
            break;
        }
        console.log(`    ${trace[j]} > ${trace[smallest]} → swap`);
        [trace[j], trace[smallest]] = [trace[smallest], trace[j]];
        console.log(`    [${trace}]`);
        j = smallest;
    }
}

console.log(`\nResult: [${trace}]`);
console.log(`Valid min-heap: ${isMinHeap(trace)}`);
printLevels(trace);

// === DEMO 2: Naive vs heapify comparison ===

console.log("\n=== Naive Build vs Heapify ===");
const data = [15, 12, 8, 3, 19, 5, 1, 14, 7, 11];

const naive = naiveBuild(data);
const smart = [...data];
heapify(smart);

console.log(`Input:   [${data}]`);
console.log(`Naive:   [${naive}] — valid: ${isMinHeap(naive)}`);
console.log(`Heapify: [${smart}] — valid: ${isMinHeap(smart)}`);
console.log("(Both valid, but may have different shapes)");

// === DEMO 3: Count swaps ===

console.log("\n=== Swap count comparison ===");

function heapifyCountSwaps(arr) {
    let swaps = 0;
    const n = arr.length;
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
        let j = i;
        while (true) {
            let smallest = j;
            const l = 2 * j + 1, r = 2 * j + 2;
            if (l < n && arr[l] < arr[smallest]) smallest = l;
            if (r < n && arr[r] < arr[smallest]) smallest = r;
            if (smallest === j) break;
            [arr[j], arr[smallest]] = [arr[smallest], arr[j]];
            swaps++;
            j = smallest;
        }
    }
    return swaps;
}

function naiveCountSwaps(values) {
    let swaps = 0;
    const heap = [];
    for (const v of values) {
        heap.push(v);
        let i = heap.length - 1;
        while (i > 0) {
            const p = Math.floor((i - 1) / 2);
            if (heap[i] >= heap[p]) break;
            [heap[i], heap[p]] = [heap[p], heap[i]];
            swaps++;
            i = p;
        }
    }
    return swaps;
}

for (const size of [100, 1000, 10000, 100000]) {
    const randomData = Array.from({length: size}, () => Math.floor(Math.random() * size * 10));

    const d1 = [...randomData];
    const naiveSwaps = naiveCountSwaps(d1);

    const d2 = [...randomData];
    const heapSwaps = heapifyCountSwaps(d2);

    console.log(`  n=${String(size).padStart(6)}: naive=${String(naiveSwaps).padStart(8)} swaps, heapify=${String(heapSwaps).padStart(8)} swaps, ratio=${(naiveSwaps / heapSwaps).toFixed(1)}×`);
}

// === DEMO 4: Performance timing ===

console.log("\n=== Performance: naive vs heapify ===");
for (const size of [10000, 100000, 1000000]) {
    const randomData = Array.from({length: size}, () => Math.floor(Math.random() * size));

    let start = performance.now();
    const d1 = [...randomData];
    naiveBuild(d1);
    const naiveMs = (performance.now() - start).toFixed(2);

    start = performance.now();
    const d2 = [...randomData];
    heapify(d2);
    const heapMs = (performance.now() - start).toFixed(2);

    console.log(`  n=${String(size).padStart(7)}: naive=${naiveMs}ms, heapify=${heapMs}ms`);
}

// === DEMO 5: Why O(n) — work per level ===

console.log("\n=== Why O(n) — work per level ===");
const sz = 127;  // perfect binary tree, 7 levels
console.log(`Tree with ${sz} nodes (7 levels):`);
const treeHeight = Math.floor(Math.log2(sz));
let totalWork = 0;
for (let level = 0; level <= treeHeight; level++) {
    const nodesAtLevel = 1 << level;
    const maxSwapsPerNode = treeHeight - level;
    const workAtLevel = nodesAtLevel * maxSwapsPerNode;
    totalWork += workAtLevel;
    console.log(`  Level ${level}: ${nodesAtLevel} nodes × ${maxSwapsPerNode} max swaps = ${workAtLevel}`);
}
console.log(`  Total max work: ${totalWork} (≈ ${sz} = n)`);
console.log(`  Compare n log n: ${sz} × ${treeHeight} = ${sz * treeHeight}`);

// Expected output:
// Step-by-step heapify trace
// Both naive and heapify produce valid heaps
// Heapify uses ~2× fewer swaps
// Heapify is measurably faster
// Work analysis showing O(n)
```

## C99 Implementation

```c
/* heapify.c */
/* Compile: gcc -std=c99 -Wall heapify.c -o heapify */

#include <stdio.h>
#include <stdlib.h>
#include <time.h>

void swap(int *a, int *b) { int t = *a; *a = *b; *b = t; }

void bubbleDown(int arr[], int size, int i) {
    while (1) {
        int smallest = i;
        int left = 2 * i + 1;
        int right = 2 * i + 2;

        if (left < size && arr[left] < arr[smallest]) smallest = left;
        if (right < size && arr[right] < arr[smallest]) smallest = right;

        if (smallest == i) break;
        swap(&arr[i], &arr[smallest]);
        i = smallest;
    }
}

void heapify(int arr[], int n) {
    for (int i = n / 2 - 1; i >= 0; i--) {
        bubbleDown(arr, n, i);
    }
}

int isMinHeap(int arr[], int n) {
    for (int i = 0; i < n; i++) {
        int l = 2 * i + 1, r = 2 * i + 2;
        if (l < n && arr[l] < arr[i]) return 0;
        if (r < n && arr[r] < arr[i]) return 0;
    }
    return 1;
}

void printArray(int arr[], int n) {
    printf("[");
    for (int i = 0; i < n; i++)
        printf("%d%s", arr[i], i < n - 1 ? ", " : "");
    printf("]");
}

void printLevels(int arr[], int n) {
    int i = 0, level = 0;
    while (i < n) {
        int count = 1 << level;
        if (i + count > n) count = n - i;
        printf("  Level %d: [", level);
        for (int j = 0; j < count; j++)
            printf("%d%s", arr[i + j], j < count - 1 ? ", " : "");
        printf("]\n");
        i += count;
        level++;
    }
}

/* Count swaps for heapify */
int heapifyCount(int arr[], int n) {
    int swaps = 0;
    for (int i = n / 2 - 1; i >= 0; i--) {
        int j = i;
        while (1) {
            int smallest = j;
            int l = 2 * j + 1, r = 2 * j + 2;
            if (l < n && arr[l] < arr[smallest]) smallest = l;
            if (r < n && arr[r] < arr[smallest]) smallest = r;
            if (smallest == j) break;
            swap(&arr[j], &arr[smallest]);
            swaps++;
            j = smallest;
        }
    }
    return swaps;
}

/* Count swaps for naive build */
int naiveBuildCount(int values[], int n) {
    int *heap = malloc(n * sizeof(int));
    int swaps = 0;
    for (int k = 0; k < n; k++) {
        heap[k] = values[k];
        int i = k;
        while (i > 0) {
            int p = (i - 1) / 2;
            if (heap[i] >= heap[p]) break;
            swap(&heap[i], &heap[p]);
            swaps++;
            i = p;
        }
    }
    free(heap);
    return swaps;
}

double timeMs(clock_t start) {
    return (double)(clock() - start) / CLOCKS_PER_SEC * 1000;
}

int main(void) {
    srand(42);

    /* === Heapify step by step === */
    printf("=== Heapify — Step by Step ===\n");
    int arr[] = {4, 10, 3, 5, 1, 8, 7, 2, 6, 9};
    int n = 10;
    printf("Input: ");
    printArray(arr, n);
    printf("\n\n");

    for (int i = n / 2 - 1; i >= 0; i--) {
        printf("  bubbleDown(index %d, value %d)\n", i, arr[i]);
        bubbleDown(arr, n, i);
        printf("    -> ");
        printArray(arr, n);
        printf("\n");
    }

    printf("\nResult: ");
    printArray(arr, n);
    printf("\nValid min-heap: %s\n", isMinHeap(arr, n) ? "yes" : "no");
    printLevels(arr, n);

    /* === Swap count comparison === */
    printf("\n=== Swap count comparison ===\n");
    int sizes[] = {100, 1000, 10000, 100000};
    for (int s = 0; s < 4; s++) {
        int sz = sizes[s];
        int *data1 = malloc(sz * sizeof(int));
        int *data2 = malloc(sz * sizeof(int));
        for (int i = 0; i < sz; i++) {
            data1[i] = rand() % (sz * 10);
            data2[i] = data1[i];
        }

        int naiveSwaps = naiveBuildCount(data1, sz);
        int heapSwaps = heapifyCount(data2, sz);

        printf("  n=%6d: naive=%8d swaps, heapify=%8d swaps, ratio=%.1f\n",
               sz, naiveSwaps, heapSwaps, (double)naiveSwaps / heapSwaps);

        free(data1);
        free(data2);
    }

    /* === Performance === */
    printf("\n=== Performance: naive vs heapify ===\n");
    int perfSizes[] = {100000, 500000, 1000000};
    for (int s = 0; s < 3; s++) {
        int sz = perfSizes[s];
        int *data = malloc(sz * sizeof(int));
        for (int i = 0; i < sz; i++) data[i] = rand();

        int *d1 = malloc(sz * sizeof(int));
        for (int i = 0; i < sz; i++) d1[i] = data[i];
        clock_t start = clock();
        heapify(d1, sz);
        double heapMs = timeMs(start);
        free(d1);

        printf("  n=%7d: heapify=%.2fms\n", sz, heapMs);
        free(data);
    }

    /* === Why O(n) === */
    printf("\n=== Why O(n) — work per level ===\n");
    int treeSize = 127;
    int h = 6;
    int totalWork = 0;
    for (int level = 0; level <= h; level++) {
        int nodes = 1 << level;
        int maxSwaps = h - level;
        int work = nodes * maxSwaps;
        totalWork += work;
        printf("  Level %d: %d nodes x %d swaps = %d\n",
               level, nodes, maxSwaps, work);
    }
    printf("  Total: %d (approx n=%d)\n", totalWork, treeSize);

    return 0;
}

/* Expected output:
   Step-by-step heapify
   Swap counts: heapify uses fewer
   Performance: heapify is faster
   Work analysis ≈ n
*/
```

## Explanation

### Why bottom-up beats top-down

The key insight: most nodes are at the **bottom** of the tree, where bubble-down does very little work.

```
Level 0 (root):    1 node  × up to 6 swaps = 6
Level 1:           2 nodes × up to 5 swaps = 10
Level 2:           4 nodes × up to 4 swaps = 16
Level 3:           8 nodes × up to 3 swaps = 24
Level 4:          16 nodes × up to 2 swaps = 32
Level 5:          32 nodes × up to 1 swap  = 32
Level 6 (leaves): 64 nodes × 0 swaps       = 0    ← HALF the nodes, ZERO work!
                                            -----
                                             120 ≈ n = 127
```

The sum is dominated by the bottom levels, which do almost no work. The mathematical proof shows the total is bounded by 2n.

Compare naive (top-down): each inserted element might bubble up to the root. Elements inserted later (when the tree is taller) do more work. The sum is O(n log n).

### The mathematical proof

Total work for heapify on n nodes:

```
T(n) = Σ (nodes at level h-k) × k    for k = 0 to h
     = Σ 2^(h-k) × k
     = 2^h × Σ k/2^k                 for k = 0 to h
```

The sum Σ k/2^k converges to 2 as h → ∞. So T(n) ≈ 2 × 2^h ≈ 2n = O(n).

### When to use heapify vs repeated insert

| Scenario | Approach | Time |
|----------|----------|------|
| All elements known upfront | heapify | O(n) |
| Elements arrive one at a time | repeated insert | O(n log n) total |
| Mix of bulk + incremental | heapify first, then insert | O(n + k log n) |

If you have all the data, always use heapify. It's simpler AND faster.

## Caution

**"Heapify is just inserting elements faster."** No — heapify doesn't insert. It rearranges an existing array in-place. No new memory is allocated (except possibly during the analysis). The algorithm is fundamentally different from repeated insertion.

**"O(n) sounds too good — there must be a catch."** No catch. The O(n) bound is tight. The key is that heapify does less total work because it spends most effort on few nodes (near the root) and almost no effort on many nodes (leaves).

**"I should always use heapify instead of insert."** Only when you have all elements upfront. If elements arrive incrementally (like a live stream of events), you must use insert as they arrive.

## Tips

- **`heapify` is the first step of heap sort** (next tutorial). Build the heap in O(n), then extract n times in O(n log n), total O(n log n).
- **Python's `heapq.heapify()` is O(n).** It modifies the list in-place using the bottom-up algorithm.
- **For the canvas visualization:** show the bottom-up process — start at the last internal node, animate each bubble-down. Show nodes turning green (heapified) from bottom to top. Compare side-by-side with the naive top-down approach.
- Next: heap sort — using a heap to sort an array in O(n log n) with O(1) extra space.

## Practice Exercises

**Exercise 1 — Heapify and verify**
Apply heapify to these arrays and verify the result is a valid min-heap: `[9, 8, 7, 6, 5, 4, 3, 2, 1]` (reverse sorted), `[1, 2, 3, 4, 5, 6, 7, 8, 9]` (already sorted), and `[5, 3, 8, 1, 2, 7, 4, 6]` (random). Count swaps for each. Which input requires the most swaps? Implement in both languages.

**Exercise 2 — Max-heap heapify**
Implement heapify for a max-heap (change the comparison direction). Build a max-heap from `[3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5]`. Extract all elements to get descending sorted output. Implement in both languages.

**Exercise 3 — Top-k elements**
Given an array of 1,000,000 random integers, find the 10 largest elements. Approach 1: sort the array (O(n log n)). Approach 2: build a min-heap of size 10 — for each element, if it's larger than the heap's min, extract min and insert the new element (O(n log k)). Approach 3: heapify the entire array as a max-heap, extract 10 times (O(n + k log n)). Implement approaches 2 and 3, compare their times. Implement in both languages.
