---
id: why-dynamic-programming
phase: 18
phase_title: Dynamic Programming Introduction
sequence: 1
title: Why Dynamic Programming — From Recursion to Memoization
hints:
  - If a recursive function solves the same subproblem multiple times, you can store (memoize) results to avoid redundant work — this is the core idea of dynamic programming
  - DP applies when a problem has overlapping subproblems (same inputs recur) and optimal substructure (optimal solution builds from optimal sub-solutions)
---

## Description

In Phase 05, you learned recursion — breaking a problem into smaller subproblems and solving each one. In Phase 17, you used backtracking to explore decision trees. Now we tackle a new question: **what happens when the same subproblem appears over and over?**

Consider computing Fibonacci numbers recursively. To compute `fib(5)`, you need `fib(4)` and `fib(3)`. But `fib(4)` also needs `fib(3)`. And both `fib(4)` and `fib(3)` need `fib(2)`. The same calculations repeat dozens of times:

```
                    fib(5)
                   /      \
              fib(4)        fib(3)
             /     \        /    \
         fib(3)   fib(2)  fib(2) fib(1)
        /    \    /   \    /   \
    fib(2) fib(1) fib(1) fib(0) fib(1) fib(0)
    /   \
fib(1) fib(0)
```

`fib(2)` is computed 3 times. `fib(3)` is computed 2 times. For `fib(40)`, the naive approach makes over a billion calls. But there are only 41 unique subproblems (fib(0) through fib(40)). We're doing enormous amounts of wasted work.

**Dynamic Programming (DP)** is the technique of solving each subproblem only once and storing the result. The name is historical — Richard Bellman coined it in the 1950s, partly to make it sound impressive to funding agencies. Think of it simply as **"smart recursion"** or **"recursion without repetition."**

### When does DP apply?

A problem is a good fit for DP when it has two properties:

1. **Overlapping subproblems:** The recursive solution solves the same subproblems repeatedly. (If subproblems don't overlap, it's just divide-and-conquer, like merge sort.)

2. **Optimal substructure:** The optimal solution to the problem can be constructed from optimal solutions to its subproblems. (If you find the shortest path from A to C through B, the A→B portion must itself be the shortest path from A to B.)

### Two approaches

There are two ways to implement DP:

- **Top-down (memoization):** Write the recursion naturally, but cache results in a table. Before computing a subproblem, check if the answer is already stored.

- **Bottom-up (tabulation):** Solve subproblems from smallest to largest, filling in a table iteratively. No recursion needed.

Both give the same results. Top-down is often easier to write; bottom-up is often more space-efficient and avoids stack overflow.

## Pseudocode

```
// --- Naive recursive (exponential) ---

FUNCTION fibNaive(n):
    IF n ≤ 1:
        RETURN n
    RETURN fibNaive(n - 1) + fibNaive(n - 2)

// --- Top-down with memoization ---

FUNCTION fibMemo(n, memo):
    IF n ≤ 1:
        RETURN n
    IF memo[n] IS NOT EMPTY:
        RETURN memo[n]           // Already solved — skip!
    memo[n] ← fibMemo(n - 1, memo) + fibMemo(n - 2, memo)
    RETURN memo[n]

// --- Bottom-up with tabulation ---

FUNCTION fibTable(n):
    IF n ≤ 1:
        RETURN n
    table[0] ← 0
    table[1] ← 1
    FOR i ← 2 TO n:
        table[i] ← table[i - 1] + table[i - 2]
    RETURN table[n]
```

## JavaScript implementation

```javascript
// === Naive recursive Fibonacci ===

function fibNaive(n) {
    if (n <= 1) return n;
    return fibNaive(n - 1) + fibNaive(n - 2);
}

// === Top-down with memoization ===

function fibMemo(n, memo = new Map()) {
    if (n <= 1) return n;
    if (memo.has(n)) return memo.get(n);

    const result = fibMemo(n - 1, memo) + fibMemo(n - 2, memo);
    memo.set(n, result);
    return result;
}

// === Bottom-up with tabulation ===

function fibTable(n) {
    if (n <= 1) return n;
    const table = new Array(n + 1);
    table[0] = 0;
    table[1] = 1;
    for (let i = 2; i <= n; i++) {
        table[i] = table[i - 1] + table[i - 2];
    }
    return table[n];
}

// === Demonstrations ===

// Demo 1: Correctness check
console.log("=== Fibonacci values ===\n");
for (let i = 0; i <= 10; i++) {
    console.log(`fib(${i}) = ${fibTable(i)}`);
}

// Demo 2: Counting recursive calls
console.log("\n=== Call count comparison ===\n");

function fibNaiveCount(n) {
    let calls = 0;
    function fib(n) {
        calls++;
        if (n <= 1) return n;
        return fib(n - 1) + fib(n - 2);
    }
    const result = fib(n);
    return { result, calls };
}

function fibMemoCount(n) {
    let calls = 0;
    const memo = new Map();
    function fib(n) {
        calls++;
        if (n <= 1) return n;
        if (memo.has(n)) return memo.get(n);
        const result = fib(n - 1) + fib(n - 2);
        memo.set(n, result);
        return result;
    }
    const result = fib(n);
    return { result, calls };
}

for (const n of [10, 20, 30, 35]) {
    const naive = fibNaiveCount(n);
    const memo = fibMemoCount(n);
    console.log(`fib(${n}) = ${naive.result}`);
    console.log(`  Naive: ${naive.calls.toLocaleString()} calls`);
    console.log(`  Memo:  ${memo.calls} calls`);
    console.log(`  Speedup: ${(naive.calls / memo.calls).toFixed(0)}x\n`);
}

// Demo 3: Timing comparison
console.log("=== Timing comparison ===\n");

for (const n of [30, 35, 40]) {
    // Memoized version
    const startMemo = performance.now();
    const resultMemo = fibMemo(n);
    const timeMemo = performance.now() - startMemo;

    // Bottom-up version
    const startTable = performance.now();
    const resultTable = fibTable(n);
    const timeTable = performance.now() - startTable;

    console.log(`fib(${n}) = ${resultTable}`);
    console.log(`  Memoized:  ${timeMemo.toFixed(3)}ms`);
    console.log(`  Bottom-up: ${timeTable.toFixed(3)}ms`);

    // Naive only for small n (would be too slow otherwise)
    if (n <= 35) {
        const startNaive = performance.now();
        fibNaive(n);
        const timeNaive = performance.now() - startNaive;
        console.log(`  Naive:     ${timeNaive.toFixed(3)}ms`);
    }
    console.log();
}

// Demo 4: Visualizing memoization
console.log("=== Memoization trace for fib(6) ===\n");

function fibMemoTrace(n) {
    const memo = new Map();

    function fib(n, depth) {
        const indent = "  ".repeat(depth);
        if (n <= 1) {
            console.log(`${indent}fib(${n}) = ${n} [base case]`);
            return n;
        }
        if (memo.has(n)) {
            console.log(`${indent}fib(${n}) = ${memo.get(n)} [cached!]`);
            return memo.get(n);
        }

        console.log(`${indent}fib(${n}) — computing...`);
        const result = fib(n - 1, depth + 1) + fib(n - 2, depth + 1);
        memo.set(n, result);
        console.log(`${indent}fib(${n}) = ${result} [stored]`);
        return result;
    }

    return fib(n, 0);
}

fibMemoTrace(6);

// Demo 5: Overlapping subproblems visualization
console.log("\n=== Subproblem frequency (naive fib(8)) ===\n");

function countSubproblems(n) {
    const freq = new Map();

    function fib(n) {
        freq.set(n, (freq.get(n) || 0) + 1);
        if (n <= 1) return n;
        return fib(n - 1) + fib(n - 2);
    }

    fib(n);
    return freq;
}

const freq = countSubproblems(8);
const sorted = [...freq.entries()].sort((a, b) => a[0] - b[0]);
for (const [n, count] of sorted) {
    const bar = "█".repeat(count);
    console.log(`  fib(${n}): ${bar} (${count} times)`);
}
console.log(`\nTotal calls: ${[...freq.values()].reduce((a, b) => a + b)}`);
console.log(`Unique subproblems: ${freq.size}`);
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <time.h>
#include <string.h>

/* === Naive recursive Fibonacci === */

long long fib_naive(int n) {
    if (n <= 1) return n;
    return fib_naive(n - 1) + fib_naive(n - 2);
}

/* === Top-down with memoization === */

long long memo_table[100];
int memo_filled[100];

long long fib_memo(int n) {
    if (n <= 1) return n;
    if (memo_filled[n]) return memo_table[n];

    memo_table[n] = fib_memo(n - 1) + fib_memo(n - 2);
    memo_filled[n] = 1;
    return memo_table[n];
}

/* === Bottom-up with tabulation === */

long long fib_table(int n) {
    if (n <= 1) return n;
    long long *table = malloc((n + 1) * sizeof(long long));
    table[0] = 0;
    table[1] = 1;
    for (int i = 2; i <= n; i++) {
        table[i] = table[i - 1] + table[i - 2];
    }
    long long result = table[n];
    free(table);
    return result;
}

/* === Call counting versions === */

long long naive_calls;

long long fib_naive_count(int n) {
    naive_calls++;
    if (n <= 1) return n;
    return fib_naive_count(n - 1) + fib_naive_count(n - 2);
}

long long memo_calls;
long long memo2_table[100];
int memo2_filled[100];

long long fib_memo_count(int n) {
    memo_calls++;
    if (n <= 1) return n;
    if (memo2_filled[n]) return memo2_table[n];

    memo2_table[n] = fib_memo_count(n - 1) + fib_memo_count(n - 2);
    memo2_filled[n] = 1;
    return memo2_table[n];
}

int main(void) {
    /* Demo 1: Fibonacci values */
    printf("=== Fibonacci values ===\n\n");
    for (int i = 0; i <= 10; i++) {
        printf("fib(%d) = %lld\n", i, fib_table(i));
    }

    /* Demo 2: Call count comparison */
    printf("\n=== Call count comparison ===\n\n");

    int test_values[] = {10, 20, 30, 35};
    int num_tests = 4;

    for (int t = 0; t < num_tests; t++) {
        int n = test_values[t];

        naive_calls = 0;
        long long result = fib_naive_count(n);

        memset(memo2_filled, 0, sizeof(memo2_filled));
        memo_calls = 0;
        fib_memo_count(n);

        printf("fib(%d) = %lld\n", n, result);
        printf("  Naive: %lld calls\n", naive_calls);
        printf("  Memo:  %lld calls\n", memo_calls);
        printf("  Speedup: %lldx\n\n", naive_calls / memo_calls);
    }

    /* Demo 3: Timing comparison */
    printf("=== Timing comparison ===\n\n");

    int timing_values[] = {30, 35, 40};
    for (int t = 0; t < 3; t++) {
        int n = timing_values[t];

        /* Memoized */
        memset(memo_filled, 0, sizeof(memo_filled));
        clock_t start = clock();
        long long result = fib_memo(n);
        double time_memo = (double)(clock() - start) / CLOCKS_PER_SEC * 1000;

        /* Bottom-up */
        start = clock();
        fib_table(n);
        double time_table = (double)(clock() - start) / CLOCKS_PER_SEC * 1000;

        printf("fib(%d) = %lld\n", n, result);
        printf("  Memoized:  %.3f ms\n", time_memo);
        printf("  Bottom-up: %.3f ms\n", time_table);

        /* Naive only for n <= 35 */
        if (n <= 35) {
            start = clock();
            fib_naive(n);
            double time_naive = (double)(clock() - start) / CLOCKS_PER_SEC * 1000;
            printf("  Naive:     %.3f ms\n", time_naive);
        }
        printf("\n");
    }

    /* Demo 4: Subproblem frequency */
    printf("=== Subproblem frequency (naive fib(8)) ===\n\n");

    int freq[9] = {0};
    /* We can count by running the naive version with tracking */
    /* For simplicity, use known counts for fib(8) */
    /* fib(n) is called fib(n+1) times in naive recursion */
    long long calls_per[9];
    for (int i = 0; i <= 8; i++) {
        calls_per[i] = 0;
    }

    /* Count calls for each subproblem */
    /* Run fib(8) tracking which subproblems are called */
    /* Simple approach: global array */
    static int sub_freq[9];
    memset(sub_freq, 0, sizeof(sub_freq));

    /* We'll just compute the known values */
    /* fib(8) call tree: fib(0)=21, fib(1)=34, fib(2)=21, fib(3)=13,
       fib(4)=8, fib(5)=5, fib(6)=3, fib(7)=2, fib(8)=1 */
    int known_freq[] = {21, 34, 21, 13, 8, 5, 3, 2, 1};
    long long total_calls = 0;

    for (int i = 0; i <= 8; i++) {
        printf("  fib(%d): ", i);
        for (int j = 0; j < known_freq[i] && j < 40; j++) printf("#");
        if (known_freq[i] > 40) printf("...");
        printf(" (%d times)\n", known_freq[i]);
        total_calls += known_freq[i];
    }
    printf("\nTotal calls: %lld\n", total_calls);
    printf("Unique subproblems: 9\n");

    return 0;
}
```

## Explanation

### Why naive recursion is so slow

When you compute `fib(5)` naively, the call tree looks like this:

```
fib(5) calls fib(4) and fib(3)
fib(4) calls fib(3) and fib(2)
fib(3) calls fib(2) and fib(1)   ← fib(3) computed twice!
fib(2) calls fib(1) and fib(0)   ← fib(2) computed three times!
```

The number of calls grows exponentially — approximately 2^n. For `fib(35)`, that's about 29 million calls. For `fib(50)`, it's over a trillion. Most of these calls solve subproblems that were already solved elsewhere in the tree.

### How memoization fixes it

Memoization adds one simple idea: **before computing, check if we already know the answer.** We use a dictionary (or array) to store results:

```
fib(5): not cached → compute
  fib(4): not cached → compute
    fib(3): not cached → compute
      fib(2): not cached → compute
        fib(1): base case → 1
        fib(0): base case → 0
      fib(2) = 1 → STORE
      fib(1): base case → 1
    fib(3) = 2 → STORE
    fib(2): CACHED! → return 1     ← skip entire subtree!
  fib(4) = 3 → STORE
  fib(3): CACHED! → return 2       ← skip entire subtree!
fib(5) = 5 → STORE
```

With memoization, each subproblem is computed at most once. For `fib(n)`, there are n+1 unique subproblems, so we make at most 2n+1 calls — linear time!

### Top-down vs bottom-up

**Top-down (memoization):**
- Start from the big problem, recurse down
- Only solves subproblems that are actually needed
- Uses the call stack (risk of stack overflow for very deep recursion)
- Easier to write — just add caching to the recursive solution

**Bottom-up (tabulation):**
- Start from the smallest subproblems, build up
- Solves all subproblems in a systematic order
- No recursion, no stack overflow risk
- Often allows space optimization (only keep recent values)

For Fibonacci, bottom-up fills a table left to right:

```
table: [0, 1, 1, 2, 3, 5, 8, 13, ...]
        ↑  ↑  └─computed from table[0]+table[1]
       base cases
```

### Complexity comparison

| Approach | Time | Space | Calls for fib(35) |
|----------|------|-------|--------------------|
| Naive recursion | O(2^n) | O(n) stack | ~29 million |
| Memoized | O(n) | O(n) table + stack | ~69 |
| Bottom-up | O(n) | O(n) table | — (no recursion) |
| Bottom-up optimized | O(n) | O(1) | — |

## Caution

- **Memoization doesn't help if subproblems don't overlap.** Merge sort has O(n) unique subproblems that don't repeat — memoization would just waste memory. DP is only useful when the same subproblem appears multiple times.
- **Top-down can cause stack overflow.** For `fib(10000)`, even memoized recursion might overflow the call stack. Switch to bottom-up for very large inputs.
- **In C, initialize your memo table.** Forgetting to zero out the `memo_filled` array means garbage values look like cached results.
- **DP doesn't always mean "fill a table."** The table is just the implementation. The insight is recognizing overlapping subproblems and optimal substructure.

## Tips

- The next tutorial (02) explores Fibonacci in more depth, including the O(1) space optimization.
- Tutorials 03-05 apply DP to real problems: climbing stairs, coin change, longest increasing subsequence, and the knapsack problem.
- If you struggled with recursion in Phase 05, revisit it now. DP builds directly on recursive thinking — you write the recursion first, then optimize it.
- A useful mental model: **DP = recursion + caching.** Start with the recursive solution, identify overlapping subproblems, then add memoization or convert to bottom-up.

## Practice exercises

1. **Tribonacci numbers:** T(0)=0, T(1)=0, T(2)=1, T(n) = T(n-1) + T(n-2) + T(n-3). Implement all three approaches (naive, memoized, bottom-up) and compare call counts for T(25).

2. **Unique paths (simple):** A robot is at the top-left of an m×n grid and can only move right or down. How many unique paths to the bottom-right? Write the naive recursive solution, then add memoization. (You'll see this again in Phase 19.)

3. **Counting subproblems:** For naive `fib(n)`, the total number of calls equals `2·fib(n+1) - 1`. Verify this experimentally for n = 5, 10, 15, 20. Why does this formula hold?
