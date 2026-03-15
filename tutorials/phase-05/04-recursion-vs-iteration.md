---
id: recursion-vs-iteration
phase: 5
phase_title: Recursion
sequence: 4
title: Recursion vs Iteration — Tradeoffs
hints:
  - Every recursion can be converted to iteration and vice versa — they're equally powerful
  - Choose recursion when the problem has recursive structure; choose iteration when it's a simple linear traversal
---

## Description

Recursion and iteration can solve the same problems — they're equivalent in power. So how do you choose? Each has real tradeoffs.

### The case for iteration

| Advantage | Why |
|-----------|-----|
| No stack overhead | Loop variables use constant space |
| No stack overflow risk | Can run for billions of iterations |
| Usually faster | No function call overhead per step |
| Often simpler | Loops are intuitive for linear traversals |

### The case for recursion

| Advantage | Why |
|-----------|-----|
| Matches problem structure | Some problems are naturally recursive |
| Cleaner code | Recursive tree/graph code is often shorter |
| Divide-and-conquer | Hard to express without recursion |
| Implicit backtracking | The stack remembers state for you |

### The rule of thumb

**Use iteration** when you're doing a simple linear traversal — walking through an array, counting, accumulating.

**Use recursion** when the problem breaks into smaller subproblems of the same shape — trees, divide-and-conquer, backtracking.

## Pseudocode

### Side-by-side: sumTo(n)

**Iterative:**
```
FUNCTION sumToIter(n)
    SET total ← 0
    FOR i ← 1 TO n
        SET total ← total + i
    RETURN total
```

**Recursive:**
```
FUNCTION sumToRec(n)
    IF n = 1
        RETURN 1
    RETURN n + sumToRec(n - 1)
```

Both do exactly n additions. But the iterative version uses O(1) space (one variable), while the recursive version uses O(n) space (n stack frames).

### Side-by-side: Fibonacci

**Iterative:**
```
FUNCTION fibIter(n)
    IF n ≤ 1
        RETURN n
    SET prev ← 0
    SET curr ← 1
    FOR i ← 2 TO n
        SET next ← prev + curr
        SET prev ← curr
        SET curr ← next
    RETURN curr
```

**Recursive (memoized):**
```
FUNCTION fibRec(n, cache)
    IF n ≤ 1
        RETURN n
    IF cache[n] EXISTS
        RETURN cache[n]
    SET cache[n] ← fibRec(n-1, cache) + fibRec(n-2, cache)
    RETURN cache[n]
```

The iterative version uses O(1) space (two variables). The memoized recursive version uses O(n) space (cache + stack). Both run in O(n) time.

### Side-by-side: binary search

**Iterative:**
```
FUNCTION binarySearchIter(array, target)
    SET low ← 0
    SET high ← length(array) - 1
    WHILE low ≤ high
        SET mid ← low + (high - low) / 2
        IF array[mid] = target
            RETURN mid
        ELSE IF array[mid] < target
            SET low ← mid + 1
        ELSE
            SET high ← mid - 1
    RETURN -1
```

**Recursive:**
```
FUNCTION binarySearchRec(array, target, low, high)
    IF low > high
        RETURN -1
    SET mid ← low + (high - low) / 2
    IF array[mid] = target
        RETURN mid
    ELSE IF array[mid] < target
        RETURN binarySearchRec(array, target, mid + 1, high)
    ELSE
        RETURN binarySearchRec(array, target, low, mid - 1)
```

Both are O(log n) time. The iterative version is O(1) space. The recursive version is O(log n) space (stack frames) — but that's small enough to never matter in practice.

## JavaScript Implementation

```javascript
// recursion-vs-iteration.js

// === SUM TO N: SIDE BY SIDE ===

function sumToIter(n) {
    let total = 0;
    for (let i = 1; i <= n; i++) total += i;
    return total;
}

function sumToRec(n) {
    if (n === 1) return 1;
    return n + sumToRec(n - 1);
}

console.log("=== Sum to N ===");
for (const n of [10, 100, 1000]) {
    console.log(`n=${n}: iter=${sumToIter(n)}, rec=${sumToRec(n)}`);
}

// Stack limit test
console.log("\n=== Stack limit ===");
console.log(`Iterative sumTo(100000) = ${sumToIter(100000)}`);
try {
    sumToRec(100000);
    console.log("Recursive sumTo(100000) = succeeded");
} catch (e) {
    console.log(`Recursive sumTo(100000) = CRASHED: ${e.message}`);
}
// Iteration handles large n; recursion overflows the stack

// === FIBONACCI: THREE VERSIONS ===

// Naive recursive — O(2^n)
function fibNaive(n) {
    if (n <= 1) return n;
    return fibNaive(n - 1) + fibNaive(n - 2);
}

// Memoized recursive — O(n) time, O(n) space
function fibMemo(n, cache = {}) {
    if (n <= 1) return n;
    if (cache[n] !== undefined) return cache[n];
    cache[n] = fibMemo(n - 1, cache) + fibMemo(n - 2, cache);
    return cache[n];
}

// Iterative — O(n) time, O(1) space
function fibIter(n) {
    if (n <= 1) return n;
    let prev = 0, curr = 1;
    for (let i = 2; i <= n; i++) {
        const next = prev + curr;
        prev = curr;
        curr = next;
    }
    return curr;
}

console.log("\n=== Fibonacci comparison ===");
for (const n of [10, 20, 30]) {
    const start1 = performance.now();
    const r1 = fibNaive(n);
    const t1 = (performance.now() - start1).toFixed(2);

    const start2 = performance.now();
    const r2 = fibMemo(n);
    const t2 = (performance.now() - start2).toFixed(4);

    const start3 = performance.now();
    const r3 = fibIter(n);
    const t3 = (performance.now() - start3).toFixed(4);

    console.log(`fib(${n}):`);
    console.log(`  naive    = ${r1} (${t1}ms)`);
    console.log(`  memoized = ${r2} (${t2}ms)`);
    console.log(`  iterative= ${r3} (${t3}ms)`);
}

// === BINARY SEARCH: SIDE BY SIDE ===

function binarySearchIter(arr, target) {
    let low = 0, high = arr.length - 1;
    let comparisons = 0;

    while (low <= high) {
        comparisons++;
        const mid = low + Math.floor((high - low) / 2);
        if (arr[mid] === target) return { index: mid, comparisons };
        if (arr[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return { index: -1, comparisons };
}

function binarySearchRec(arr, target, low = 0, high = arr.length - 1) {
    if (low > high) return { index: -1, comparisons: 0 };

    const mid = low + Math.floor((high - low) / 2);
    if (arr[mid] === target) return { index: mid, comparisons: 1 };

    const sub = arr[mid] < target
        ? binarySearchRec(arr, target, mid + 1, high)
        : binarySearchRec(arr, target, low, mid - 1);

    return { index: sub.index, comparisons: 1 + sub.comparisons };
}

console.log("\n=== Binary search comparison ===");
const sorted = [];
for (let i = 0; i < 10000; i++) sorted.push(i * 2);  // even numbers

const targets = [0, 5000, 9998, 19999, 7777];
for (const target of targets) {
    const iterResult = binarySearchIter(sorted, target);
    const recResult = binarySearchRec(sorted, target);
    console.log(`target=${String(target).padStart(5)}: iter=${iterResult.comparisons} comps (idx=${iterResult.index}), rec=${recResult.comparisons} comps (idx=${recResult.index})`);
}

// === ARRAY REVERSE: SIDE BY SIDE ===

function reverseIter(arr) {
    let left = 0, right = arr.length - 1;
    while (left < right) {
        const temp = arr[left];
        arr[left] = arr[right];
        arr[right] = temp;
        left++;
        right--;
    }
}

function reverseRec(arr, left = 0, right = arr.length - 1) {
    if (left >= right) return;
    const temp = arr[left];
    arr[left] = arr[right];
    arr[right] = temp;
    reverseRec(arr, left + 1, right - 1);
}

console.log("\n=== Reverse comparison ===");
const arr1 = [1, 2, 3, 4, 5];
const arr2 = [1, 2, 3, 4, 5];
reverseIter(arr1);
reverseRec(arr2);
console.log(`Iterative: [${arr1}]`);
console.log(`Recursive: [${arr2}]`);
console.log("Same result, but iterative uses O(1) stack space");

// === TIMING COMPARISON ===

console.log("\n=== Timing: sum to N ===");
for (const n of [1000, 5000, 10000]) {
    const start1 = performance.now();
    sumToIter(n);
    const t1 = (performance.now() - start1).toFixed(4);

    const start2 = performance.now();
    try {
        sumToRec(n);
    } catch (e) {
        // Skip if stack overflow
    }
    const t2 = (performance.now() - start2).toFixed(4);

    console.log(`n=${String(n).padStart(5)}: iter=${t1}ms, rec=${t2}ms`);
}

// === DECISION GUIDE ===

console.log("\n=== When to use which ===");
console.log("ITERATION for:");
console.log("  - Simple array traversals (sum, max, search)");
console.log("  - Counting and accumulating");
console.log("  - Large N (no stack overflow)");
console.log("  - When space matters (O(1) vs O(n))");
console.log("");
console.log("RECURSION for:");
console.log("  - Tree/graph traversal (Phase 10-14)");
console.log("  - Divide-and-conquer (merge sort, quicksort — Phase 08)");
console.log("  - Backtracking (permutations, N-queens — Phase 17)");
console.log("  - When code clarity beats performance");
console.log("  - Binary search (either works well)");
```

## C99 Implementation

```c
/* recursion-vs-iteration.c */
/* Compile: gcc -std=c99 -Wall recursion-vs-iteration.c -o recursion-vs-iteration */

#include <stdio.h>
#include <stdlib.h>
#include <time.h>

/* === SUM TO N === */

long sumToIter(int n) {
    long total = 0;
    for (int i = 1; i <= n; i++) total += i;
    return total;
}

long sumToRec(int n) {
    if (n == 1) return 1;
    return n + sumToRec(n - 1);
}

/* === FIBONACCI === */

long fibNaive(int n) {
    if (n <= 1) return n;
    return fibNaive(n - 1) + fibNaive(n - 2);
}

long fibMemo(int n, long cache[], int size) {
    if (n <= 1) return n;
    if (n < size && cache[n] != -1) return cache[n];
    long result = fibMemo(n - 1, cache, size) + fibMemo(n - 2, cache, size);
    if (n < size) cache[n] = result;
    return result;
}

long fibIter(int n) {
    if (n <= 1) return n;
    long prev = 0, curr = 1;
    for (int i = 2; i <= n; i++) {
        long next = prev + curr;
        prev = curr;
        curr = next;
    }
    return curr;
}

/* === BINARY SEARCH === */

typedef struct {
    int index;
    int comparisons;
} SearchResult;

SearchResult binarySearchIter(int arr[], int length, int target) {
    int low = 0, high = length - 1;
    int comparisons = 0;

    while (low <= high) {
        comparisons++;
        int mid = low + (high - low) / 2;
        if (arr[mid] == target) return (SearchResult){mid, comparisons};
        if (arr[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return (SearchResult){-1, comparisons};
}

SearchResult binarySearchRec(int arr[], int target, int low, int high) {
    if (low > high) return (SearchResult){-1, 0};

    int mid = low + (high - low) / 2;
    if (arr[mid] == target) return (SearchResult){mid, 1};

    SearchResult sub;
    if (arr[mid] < target)
        sub = binarySearchRec(arr, target, mid + 1, high);
    else
        sub = binarySearchRec(arr, target, low, mid - 1);

    return (SearchResult){sub.index, 1 + sub.comparisons};
}

/* === REVERSE === */

void reverseIter(int arr[], int length) {
    int left = 0, right = length - 1;
    while (left < right) {
        int temp = arr[left];
        arr[left] = arr[right];
        arr[right] = temp;
        left++;
        right--;
    }
}

void reverseRec(int arr[], int left, int right) {
    if (left >= right) return;
    int temp = arr[left];
    arr[left] = arr[right];
    arr[right] = temp;
    reverseRec(arr, left + 1, right - 1);
}

void printArray(int arr[], int length) {
    printf("[");
    for (int i = 0; i < length; i++) {
        printf("%d", arr[i]);
        if (i < length - 1) printf(", ");
    }
    printf("]");
}

int main(void) {
    /* Sum to N */
    printf("=== Sum to N ===\n");
    int sizes[] = {10, 100, 1000, 10000};
    for (int s = 0; s < 4; s++) {
        int n = sizes[s];
        long iterResult = sumToIter(n);
        long recResult = sumToRec(n);
        printf("n=%5d: iter=%ld, rec=%ld, match=%s\n",
               n, iterResult, recResult,
               iterResult == recResult ? "yes" : "NO");
    }

    /* Stack limit */
    printf("\n=== Stack limit ===\n");
    printf("Iterative sumTo(1000000) = %ld\n", sumToIter(1000000));
    printf("Recursive sumTo(1000000) would likely segfault\n");
    printf("(C default stack ~1-8MB ≈ ~10000-100000 frames)\n");

    /* Fibonacci comparison */
    printf("\n=== Fibonacci comparison ===\n");
    int fibSizes[] = {10, 20, 30, 35};
    for (int s = 0; s < 4; s++) {
        int n = fibSizes[s];

        clock_t start = clock();
        long naive = fibNaive(n);
        double naiveMs = (double)(clock() - start) / CLOCKS_PER_SEC * 1000;

        long cache[51];
        for (int i = 0; i < 51; i++) cache[i] = -1;
        start = clock();
        long memo = fibMemo(n, cache, 51);
        double memoMs = (double)(clock() - start) / CLOCKS_PER_SEC * 1000;

        start = clock();
        long iter = fibIter(n);
        double iterMs = (double)(clock() - start) / CLOCKS_PER_SEC * 1000;

        printf("fib(%2d) = %10ld\n", n, naive);
        printf("  naive: %.2fms, memo: %.4fms, iter: %.4fms\n",
               naiveMs, memoMs, iterMs);
    }

    /* Binary search */
    printf("\n=== Binary search comparison ===\n");
    int arrSize = 10000;
    int *arr = malloc(arrSize * sizeof(int));
    for (int i = 0; i < arrSize; i++) arr[i] = i * 2;

    int targets[] = {0, 5000, 9998, 19999, 7777};
    for (int t = 0; t < 5; t++) {
        SearchResult iterR = binarySearchIter(arr, arrSize, targets[t]);
        SearchResult recR = binarySearchRec(arr, targets[t], 0, arrSize - 1);
        printf("target=%5d: iter=%d comps (idx=%d), rec=%d comps (idx=%d)\n",
               targets[t], iterR.comparisons, iterR.index,
               recR.comparisons, recR.index);
    }
    free(arr);

    /* Reverse */
    printf("\n=== Reverse comparison ===\n");
    int r1[] = {1, 2, 3, 4, 5};
    int r2[] = {1, 2, 3, 4, 5};
    reverseIter(r1, 5);
    reverseRec(r2, 0, 4);
    printf("Iterative: "); printArray(r1, 5); printf("\n");
    printf("Recursive: "); printArray(r2, 5); printf("\n");

    /* Timing */
    printf("\n=== Timing: sum to N ===\n");
    int timeSizes[] = {1000, 5000, 10000};
    for (int s = 0; s < 3; s++) {
        int n = timeSizes[s];

        clock_t start = clock();
        for (int rep = 0; rep < 1000; rep++) sumToIter(n);
        double iterMs = (double)(clock() - start) / CLOCKS_PER_SEC;

        start = clock();
        for (int rep = 0; rep < 1000; rep++) sumToRec(n);
        double recMs = (double)(clock() - start) / CLOCKS_PER_SEC;

        printf("n=%5d (x1000): iter=%.4fs, rec=%.4fs, ratio=%.1fx\n",
               n, iterMs, recMs, recMs / iterMs);
    }

    /* Decision guide */
    printf("\n=== When to use which ===\n");
    printf("ITERATION: linear traversals, large N, space-critical code\n");
    printf("RECURSION: trees, divide-and-conquer, backtracking\n");
    printf("EITHER:    binary search, reversal, small N\n");

    return 0;
}
```

## Explanation

### Converting between recursion and iteration

Any recursion can be converted to iteration using an explicit stack. Any iteration can be converted to recursion. They're mathematically equivalent (both model Turing machines).

**Recursion → iteration pattern:**

The recursive function:
```
FUNCTION process(n)
    IF n = 0 → RETURN base
    RETURN combine(n, process(n - 1))
```

Becomes the iterative version:
```
FUNCTION process(n)
    SET result ← base
    FOR i ← 1 TO n
        SET result ← combine(i, result)
    RETURN result
```

The loop variable `i` replaces the argument `n`, and the accumulator `result` replaces the stack of pending operations.

### The overhead of recursion

Each recursive call costs:
1. **Push a stack frame** (~16-64 bytes) containing arguments, local variables, return address
2. **Function call overhead** — save registers, set up frame pointer, jump to function start
3. **Pop the frame** on return — restore registers, jump back

For `sumTo(10000)`:
- Iteration: 1 frame, ~10000 additions
- Recursion: 10000 frames (~640KB of stack), ~10000 additions + 10000 call/return sequences

The actual computation (adding) is the same. The overhead is in managing the stack.

### When recursion wins despite the overhead

**Tree traversal** (Phase 10): To visit every node in a binary tree, you need to remember which branches you haven't visited yet. Recursion handles this automatically — the stack remembers for you. An iterative version needs an explicit stack data structure.

**Divide-and-conquer** (Phase 08): Merge sort splits the array in half, sorts each half, then merges. The splitting creates a tree of subproblems. Recursion matches this structure naturally.

**Backtracking** (Phase 17): Finding all permutations or solving a puzzle requires exploring paths and backing up when stuck. Recursion unwinds automatically — iteration needs manual state management.

### The space tradeoff in practice

| Algorithm | Recursive space | Iterative space |
|-----------|----------------|-----------------|
| sumTo(n) | O(n) | O(1) |
| fib(n) | O(n) memo + stack | O(1) |
| binarySearch(n) | O(log n) | O(1) |
| mergeSort(n) | O(log n) stack + O(n) merge | Same |
| treeTraversal | O(h) stack | O(h) explicit stack |

For binary search, the O(log n) stack space is negligible — log₂(1 billion) ≈ 30 frames. Either version is fine.

For linear recursion like `sumTo`, the O(n) stack space is a real concern. Use iteration.

## Caution

**"Recursion is always slower — I should never use it."** The overhead matters for simple operations called millions of times. For tree traversal, the overhead is negligible compared to the useful work. Don't optimize prematurely.

**"I'll just convert everything to iteration to be safe."** Some iterative conversions are significantly more complex than the recursive version. If you need an explicit stack anyway (tree traversal), you're not saving much — and the code is harder to read.

**"The recursive binary search uses O(log n) space — is that a problem?"** No. O(log n) is at most ~30-40 for any practical input size. Even O(log n) recursive calls won't stress the stack.

## Tips

- **Start with recursion when thinking about a problem**, then convert to iteration if you need the performance or space savings.
- **If you see yourself managing an explicit stack in iterative code**, that's a sign recursion might be cleaner.
- **For interviews:** know both versions. Some interviewers expect recursive solutions (especially for trees), others prefer iterative (especially for linked lists and arrays).
- Next: tail recursion — a special form of recursion that can be optimized to use O(1) space.

## Practice Exercises

**Exercise 1 — Convert to iteration**
Take the recursive `arrayMax`, `isSorted`, and `countOccurrences` from tutorial 03 and write iterative versions. Compare the code length and clarity. Which version do you prefer for each? Implement in both languages.

**Exercise 2 — Fibonacci space comparison**
Write a function that counts the exact number of additions performed by each Fibonacci approach: naive recursive, memoized recursive, and iterative. Run for n=20 and n=30. Verify that naive does O(2^n) additions while memoized and iterative both do exactly n-1. Implement in both languages.

**Exercise 3 — Recursive to iterative: power**
Convert the recursive `fastPower(base, exp)` from tutorial 02's exercise to an iterative version. Hint: process the bits of `exp` from right to left. Compare the number of multiplications. Implement in both languages.
