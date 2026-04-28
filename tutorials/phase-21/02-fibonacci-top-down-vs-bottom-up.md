---
id: fibonacci-top-down-vs-bottom-up
phase: 21
phase_title: Dynamic Programming Introduction
sequence: 2
title: Fibonacci — Top-Down vs Bottom-Up
hints:
  - Bottom-up Fibonacci only needs the last two values at any time, so you can reduce space from O(n) to O(1) by keeping just two variables
  - Top-down naturally handles sparse subproblems (only computes what's needed), while bottom-up fills the entire table — but bottom-up avoids recursion overhead and stack limits
---

## Description

Tutorial 01 introduced the idea of dynamic programming using Fibonacci as an example. Now we'll study the two DP approaches in depth, side by side, and build the full progression from naive recursion to the most optimized solution.

### The progression

```
Naive recursion     → O(2^n) time, O(n) space (stack)
  ↓ add memoization
Top-down DP         → O(n) time, O(n) space (table + stack)
  ↓ remove recursion
Bottom-up DP        → O(n) time, O(n) space (table only)
  ↓ observe: only need last 2 values
Space-optimized     → O(n) time, O(1) space
```

Each step eliminates a source of waste. This progression applies to many DP problems, not just Fibonacci.

### Why study both approaches?

Some problems are easier to think about top-down (start from the answer, break it down). Others are easier bottom-up (build from base cases). In interviews, you might start with top-down to get a working solution quickly, then convert to bottom-up for efficiency. Understanding both gives you flexibility.

## Pseudocode

```
// --- Top-down (memoization) ---

FUNCTION fibTopDown(n):
    memo ← ARRAY of size n+1, filled with -1
    RETURN helper(n, memo)

FUNCTION helper(n, memo):
    IF n ≤ 1:
        RETURN n
    IF memo[n] ≠ -1:
        RETURN memo[n]
    memo[n] ← helper(n - 1, memo) + helper(n - 2, memo)
    RETURN memo[n]

// --- Bottom-up (tabulation) ---

FUNCTION fibBottomUp(n):
    IF n ≤ 1:
        RETURN n
    table ← ARRAY of size n+1
    table[0] ← 0
    table[1] ← 1
    FOR i ← 2 TO n:
        table[i] ← table[i - 1] + table[i - 2]
    RETURN table[n]

// --- Space-optimized bottom-up ---

FUNCTION fibOptimized(n):
    IF n ≤ 1:
        RETURN n
    prev2 ← 0    // fib(0)
    prev1 ← 1    // fib(1)
    FOR i ← 2 TO n:
        current ← prev1 + prev2
        prev2 ← prev1
        prev1 ← current
    RETURN prev1
```

## JavaScript implementation

```javascript
// === Top-down (memoization) with array ===

function fibTopDown(n) {
    const memo = new Array(n + 1).fill(-1);

    function helper(n) {
        if (n <= 1) return n;
        if (memo[n] !== -1) return memo[n];
        memo[n] = helper(n - 1) + helper(n - 2);
        return memo[n];
    }

    return helper(n);
}

// === Bottom-up (tabulation) ===

function fibBottomUp(n) {
    if (n <= 1) return n;
    const table = new Array(n + 1);
    table[0] = 0;
    table[1] = 1;
    for (let i = 2; i <= n; i++) {
        table[i] = table[i - 1] + table[i - 2];
    }
    return table[n];
}

// === Space-optimized bottom-up ===

function fibOptimized(n) {
    if (n <= 1) return n;
    let prev2 = 0;  // fib(i-2)
    let prev1 = 1;  // fib(i-1)
    for (let i = 2; i <= n; i++) {
        const current = prev1 + prev2;
        prev2 = prev1;
        prev1 = current;
    }
    return prev1;
}

// === Demonstrations ===

// Demo 1: All three give the same results
console.log("=== Correctness check ===\n");
console.log("  n   Top-Down  Bottom-Up  Optimized");
console.log("  " + "-".repeat(40));
for (let n = 0; n <= 15; n++) {
    const td = fibTopDown(n);
    const bu = fibBottomUp(n);
    const opt = fibOptimized(n);
    const match = (td === bu && bu === opt) ? "✓" : "✗";
    console.log(`  ${String(n).padStart(2)}  ${String(td).padStart(8)}  ${String(bu).padStart(9)}  ${String(opt).padStart(9)}  ${match}`);
}

// Demo 2: Timing comparison for large n
console.log("\n=== Timing for large n ===\n");

for (const n of [100, 1000, 10000, 50000]) {
    const startTD = performance.now();
    fibTopDown(n);
    const timeTD = performance.now() - startTD;

    const startBU = performance.now();
    fibBottomUp(n);
    const timeBU = performance.now() - startBU;

    const startOpt = performance.now();
    fibOptimized(n);
    const timeOpt = performance.now() - startOpt;

    console.log(`n = ${String(n).padStart(5)}:`);
    console.log(`  Top-down:  ${timeTD.toFixed(3)}ms`);
    console.log(`  Bottom-up: ${timeBU.toFixed(3)}ms`);
    console.log(`  Optimized: ${timeOpt.toFixed(3)}ms\n`);
}

// Demo 3: Tracing bottom-up table construction
console.log("=== Bottom-up trace for fib(8) ===\n");

function fibBottomUpTrace(n) {
    if (n <= 1) return n;
    const table = new Array(n + 1);
    table[0] = 0;
    table[1] = 1;
    console.log(`  table[0] = 0  (base case)`);
    console.log(`  table[1] = 1  (base case)`);

    for (let i = 2; i <= n; i++) {
        table[i] = table[i - 1] + table[i - 2];
        console.log(`  table[${i}] = table[${i-1}] + table[${i-2}] = ${table[i-1]} + ${table[i-2]} = ${table[i]}`);
    }

    console.log(`\n  Final table: [${table.join(", ")}]`);
    return table[n];
}

fibBottomUpTrace(8);

// Demo 4: Space optimization trace
console.log("\n=== Space-optimized trace for fib(8) ===\n");

function fibOptimizedTrace(n) {
    if (n <= 1) return n;
    let prev2 = 0;
    let prev1 = 1;
    console.log(`  Start: prev2=0, prev1=1`);

    for (let i = 2; i <= n; i++) {
        const current = prev1 + prev2;
        console.log(`  i=${i}: current = ${prev1} + ${prev2} = ${current}  →  prev2=${prev1}, prev1=${current}`);
        prev2 = prev1;
        prev1 = current;
    }

    return prev1;
}

const result = fibOptimizedTrace(8);
console.log(`\n  Result: fib(8) = ${result}`);

// Demo 5: Memory usage comparison
console.log("\n=== Memory comparison ===\n");
console.log("  Approach         Extra memory for fib(1000)");
console.log("  " + "-".repeat(45));
console.log("  Top-down:        ~1000 memo entries + ~1000 stack frames");
console.log("  Bottom-up:       ~1000 table entries");
console.log("  Space-optimized: 2 variables (constant!)");
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

/* === Top-down (memoization) === */

long long memo[10001];
int memo_set[10001];

long long fib_top_down(int n) {
    if (n <= 1) return n;
    if (memo_set[n]) return memo[n];

    memo[n] = fib_top_down(n - 1) + fib_top_down(n - 2);
    memo_set[n] = 1;
    return memo[n];
}

/* === Bottom-up (tabulation) === */

long long fib_bottom_up(int n) {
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

/* === Space-optimized === */

long long fib_optimized(int n) {
    if (n <= 1) return n;
    long long prev2 = 0;
    long long prev1 = 1;
    for (int i = 2; i <= n; i++) {
        long long current = prev1 + prev2;
        prev2 = prev1;
        prev1 = current;
    }
    return prev1;
}

int main(void) {
    /* Demo 1: Correctness */
    printf("=== Correctness check ===\n\n");
    printf("  n   Top-Down  Bottom-Up  Optimized\n");
    printf("  ----------------------------------------\n");

    memset(memo_set, 0, sizeof(memo_set));

    for (int n = 0; n <= 15; n++) {
        long long td = fib_top_down(n);
        long long bu = fib_bottom_up(n);
        long long opt = fib_optimized(n);
        printf("  %2d  %8lld  %9lld  %9lld  %s\n",
               n, td, bu, opt,
               (td == bu && bu == opt) ? "ok" : "MISMATCH");
    }

    /* Demo 2: Bottom-up trace for fib(8) */
    printf("\n=== Bottom-up trace for fib(8) ===\n\n");

    long long trace[9];
    trace[0] = 0;
    trace[1] = 1;
    printf("  table[0] = 0  (base case)\n");
    printf("  table[1] = 1  (base case)\n");

    for (int i = 2; i <= 8; i++) {
        trace[i] = trace[i - 1] + trace[i - 2];
        printf("  table[%d] = table[%d] + table[%d] = %lld + %lld = %lld\n",
               i, i - 1, i - 2, trace[i - 1], trace[i - 2], trace[i]);
    }

    printf("\n  Final table: [");
    for (int i = 0; i <= 8; i++) {
        if (i > 0) printf(", ");
        printf("%lld", trace[i]);
    }
    printf("]\n");

    /* Demo 3: Space-optimized trace */
    printf("\n=== Space-optimized trace for fib(8) ===\n\n");
    {
        long long prev2 = 0, prev1 = 1;
        printf("  Start: prev2=0, prev1=1\n");
        for (int i = 2; i <= 8; i++) {
            long long current = prev1 + prev2;
            printf("  i=%d: current = %lld + %lld = %lld\n",
                   i, prev1, prev2, current);
            prev2 = prev1;
            prev1 = current;
        }
        printf("\n  Result: fib(8) = %lld\n", prev1);
    }

    /* Demo 4: Timing */
    printf("\n=== Timing comparison ===\n\n");

    int test_sizes[] = {100, 1000, 5000};
    for (int t = 0; t < 3; t++) {
        int n = test_sizes[t];

        /* Reset memo */
        memset(memo_set, 0, sizeof(memo_set));

        clock_t start = clock();
        if (n <= 10000) fib_top_down(n);
        double time_td = (double)(clock() - start) / CLOCKS_PER_SEC * 1000;

        start = clock();
        long long result = fib_bottom_up(n);
        double time_bu = (double)(clock() - start) / CLOCKS_PER_SEC * 1000;

        start = clock();
        fib_optimized(n);
        double time_opt = (double)(clock() - start) / CLOCKS_PER_SEC * 1000;

        printf("n = %5d:\n", n);
        printf("  Top-down:  %.3f ms\n", time_td);
        printf("  Bottom-up: %.3f ms\n", time_bu);
        printf("  Optimized: %.3f ms\n\n", time_opt);
    }

    return 0;
}
```

## Explanation

### Top-down: the recursion tree becomes a DAG

Without memoization, the recursion tree for `fib(5)` is an actual tree — every node is visited. With memoization, once `fib(3)` is computed and cached, every future call to `fib(3)` returns immediately. The tree effectively becomes a **directed acyclic graph (DAG)** where each node is computed exactly once:

```
Without memo (tree):           With memo (DAG):
       fib(5)                      fib(5)
      /      \                    /      \
   fib(4)   fib(3)            fib(4)   fib(3) ← cached
   /    \    /    \            /    \
fib(3) fib(2) fib(2) fib(1) fib(3) fib(2) ← both cached
  ...    ...                   ↑cached  ↑cached

15 calls                      9 calls (and falling)
```

### Bottom-up: filling the table in order

Bottom-up works because `fib(i)` only depends on `fib(i-1)` and `fib(i-2)` — values with smaller indices. So if we fill the table from index 0 upward, every value we need is already computed:

```
Index:  0  1  2  3  4  5  6  7  8
Value:  0  1  1  2  3  5  8  13 21
              ↑  ↑  ↑  ↑  ↑  ↑  ↑
              computed from the two values to its left
```

This is the key insight for all bottom-up DP: **figure out the dependency order, then fill in that order.**

### Space optimization: sliding window

Looking at the bottom-up table, each cell only depends on the previous two cells. So we don't need the entire table — just two variables:

```
Step 0: prev2=0, prev1=1
Step 1: current = 0+1 = 1,  shift: prev2=1, prev1=1
Step 2: current = 1+1 = 2,  shift: prev2=1, prev1=2
Step 3: current = 2+1 = 3,  shift: prev2=2, prev1=3
...
```

This "sliding window" trick works whenever each cell depends on a fixed number of previous cells. You'll see it again in climbing stairs (Tutorial 03) and other 1D DP problems.

### When top-down beats bottom-up

Top-down only computes subproblems that are reachable from the original problem. If some subproblems in the table are never needed, top-down avoids computing them. This matters for sparse problems like:

```
fib(100) needs fib(99) and fib(98), which need fib(97)...
  → All subproblems fib(0)..fib(100) are needed → no advantage

But for a problem like "min cost path in a grid with obstacles":
  → Some cells are unreachable → top-down skips them
```

For Fibonacci, both approaches compute all n subproblems, so bottom-up wins slightly (no recursion overhead).

## Caution

- **Integer overflow.** `fib(46)` exceeds 32-bit int range. `fib(93)` exceeds 64-bit `long long`. For large n, use BigInt in JavaScript or a big-number library in C.
- **Stack overflow with top-down.** In C, the default stack is typically 1-8 MB. Deep recursion for `fib(10000)` top-down will likely crash. Bottom-up has no such limit.
- **Don't confuse the two "spaces."** O(n) space for the table is heap memory; O(n) space for the recursion stack is stack memory. Stack is typically much more limited.
- **The sliding window trick only works when dependencies are local.** If `dp[i]` depends on `dp[0]` through `dp[i-1]` (not just the last few), you need the full table.

## Tips

- In interviews, a common strategy: "Let me start with the recursive solution, then add memoization, then convert to bottom-up if needed." This shows clear thinking.
- The space optimization from O(n) to O(1) is a common follow-up question. Practice spotting when each cell depends on only a fixed number of previous cells.
- This same progression (recursion → memo → table → space-optimized) applies to almost every DP problem in Tutorials 03-05 and Phase 22.

## Practice exercises

1. **Lucas numbers:** L(0)=2, L(1)=1, L(n) = L(n-1) + L(n-2). Implement bottom-up with O(1) space. Compare the first 20 Lucas numbers to Fibonacci numbers — what patterns do you notice?

2. **Pell numbers:** P(0)=0, P(1)=1, P(n) = 2·P(n-1) + P(n-2). Implement all three approaches. How fast do Pell numbers grow compared to Fibonacci?

3. **Generalized Fibonacci:** Given initial values a and b and a recurrence f(n) = c1·f(n-1) + c2·f(n-2), write a function that computes f(n) using O(1) space. Test with regular Fibonacci (a=0, b=1, c1=1, c2=1) and Pell numbers (a=0, b=1, c1=2, c2=1).
