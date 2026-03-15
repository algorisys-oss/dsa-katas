---
id: factorial-and-fibonacci
phase: 5
phase_title: Recursion
sequence: 2
title: Factorial and Fibonacci
hints:
  - Factorial has one recursive call — it's linear recursion. Fibonacci has two — it's tree recursion.
  - Tree recursion explodes exponentially because it recomputes the same subproblems over and over
---

## Description

Factorial and Fibonacci are the "Hello World" of recursion. They look similar — both are recursive math functions — but they reveal two fundamentally different patterns: **linear recursion** and **tree recursion**.

### Factorial: linear recursion

```
5! = 5 × 4 × 3 × 2 × 1 = 120

n! = n × (n-1)!
0! = 1        (by definition)
```

Each call makes exactly **one** recursive call. The call chain is a straight line:

```
factorial(5) → factorial(4) → factorial(3) → factorial(2) → factorial(1) → factorial(0)
```

This is **linear recursion** — the call structure is a line, not a tree. The time is O(n) and the stack depth is O(n).

### Fibonacci: tree recursion

```
fib(0) = 0
fib(1) = 1
fib(n) = fib(n-1) + fib(n-2)    for n ≥ 2

0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, ...
```

Each call makes **two** recursive calls. The call structure is a binary tree:

```
                    fib(5)
                   /      \
              fib(4)      fib(3)
             /     \      /    \
         fib(3)  fib(2) fib(2) fib(1)
         /    \   /  \   /  \
     fib(2) fib(1) fib(1) fib(0) fib(1) fib(0)
      / \
  fib(1) fib(0)
```

Count the nodes: `fib(5)` makes **15** function calls. `fib(3)` is computed **twice**. `fib(2)` is computed **three times**. This redundancy grows exponentially — the naive recursive Fibonacci has time complexity **O(2^n)**.

| n | Function calls | fib(n) |
|---|----------------|--------|
| 5 | 15 | 5 |
| 10 | 177 | 55 |
| 20 | 21,891 | 6,765 |
| 30 | 2,692,537 | 832,040 |
| 40 | 331,160,281 | 102,334,155 |

At n=40, over **331 million** function calls to compute a single number. This is catastrophically slow.

## Pseudocode

### Factorial

```
FUNCTION factorial(n)
    IF n = 0                        // Base case
        RETURN 1
    RETURN n × factorial(n - 1)     // Linear recursion: one call
```

### Fibonacci (naive)

```
FUNCTION fib(n)
    IF n ≤ 1                        // Base case
        RETURN n
    RETURN fib(n - 1) + fib(n - 2)  // Tree recursion: two calls
```

### Fibonacci (memoized)

We can fix the exponential blowup by **remembering** results we've already computed:

```
FUNCTION fibMemo(n, cache)
    IF n ≤ 1
        RETURN n
    IF cache[n] EXISTS
        RETURN cache[n]             // Already computed — reuse it!
    SET cache[n] ← fibMemo(n - 1, cache) + fibMemo(n - 2, cache)
    RETURN cache[n]
```

With memoization, each `fib(k)` is computed only once. The tree is pruned down to a line: O(n) time and O(n) space. This is the core idea behind **dynamic programming** (Phase 18).

## JavaScript Implementation

```javascript
// factorial-and-fibonacci.js

// === FACTORIAL ===

function factorial(n) {
    if (n === 0) return 1;
    return n * factorial(n - 1);
}

console.log("=== Factorial ===");
for (let n = 0; n <= 10; n++) {
    console.log(`${n}! = ${factorial(n)}`);
}

// === FACTORIAL WITH TRACE ===

function factorialTrace(n, depth = 0) {
    const indent = "  ".repeat(depth);
    console.log(`${indent}factorial(${n})`);

    if (n === 0) {
        console.log(`${indent}  → return 1 (base case)`);
        return 1;
    }

    const sub = factorialTrace(n - 1, depth + 1);
    const result = n * sub;
    console.log(`${indent}  → return ${n} × ${sub} = ${result}`);
    return result;
}

console.log("\n=== Factorial traced ===");
factorialTrace(5);

// === FIBONACCI (NAIVE) ===

let fibCalls = 0;

function fib(n) {
    fibCalls++;
    if (n <= 1) return n;
    return fib(n - 1) + fib(n - 2);
}

console.log("\n=== Fibonacci (naive) ===");
for (const n of [5, 10, 15, 20, 25, 30, 35]) {
    fibCalls = 0;
    const result = fib(n);
    console.log(`fib(${String(n).padStart(2)}) = ${String(result).padStart(10)} | ${fibCalls} calls`);
}
// Watch the call count EXPLODE

// === FIBONACCI CALL TREE ===

function fibTree(n, depth = 0) {
    const indent = "  ".repeat(depth);
    console.log(`${indent}fib(${n})`);

    if (n <= 1) return n;
    const left = fibTree(n - 1, depth + 1);
    const right = fibTree(n - 2, depth + 1);
    return left + right;
}

console.log("\n=== Fibonacci call tree (n=5) ===");
fibTree(5);

// === FIBONACCI (MEMOIZED) ===

let fibMemoCalls = 0;

function fibMemo(n, cache = {}) {
    fibMemoCalls++;
    if (n <= 1) return n;
    if (cache[n] !== undefined) return cache[n];

    cache[n] = fibMemo(n - 1, cache) + fibMemo(n - 2, cache);
    return cache[n];
}

console.log("\n=== Fibonacci (memoized) ===");
for (const n of [5, 10, 15, 20, 25, 30, 35, 40, 50]) {
    fibMemoCalls = 0;
    const result = fibMemo(n);
    console.log(`fib(${String(n).padStart(2)}) = ${String(result).padStart(15)} | ${fibMemoCalls} calls`);
}
// Now it's O(n) calls, not O(2^n)!

// === HEAD-TO-HEAD: NAIVE vs MEMOIZED ===

console.log("\n=== Naive vs Memoized timing ===");
for (const n of [20, 25, 30, 35]) {
    // Naive
    const startNaive = performance.now();
    fib(n);
    const naiveTime = (performance.now() - startNaive).toFixed(2);

    // Memoized
    const startMemo = performance.now();
    fibMemo(n);
    const memoTime = (performance.now() - startMemo).toFixed(4);

    console.log(`n=${n}: naive=${naiveTime}ms, memo=${memoTime}ms`);
}

// === LINEAR vs TREE RECURSION ===

console.log("\n=== Linear vs tree recursion growth ===");
console.log("n=30:");
fibCalls = 0;
fib(30);
console.log(`  Tree recursion (fib):      ${fibCalls.toLocaleString()} calls`);
console.log(`  Linear recursion (factorial): 31 calls`);
console.log(`  Memoized (fibMemo):          59 calls`);
```

## C99 Implementation

```c
/* factorial-and-fibonacci.c */
/* Compile: gcc -std=c99 -Wall factorial-and-fibonacci.c -o factorial-and-fibonacci */

#include <stdio.h>
#include <time.h>

/* === FACTORIAL === */

long factorial(int n) {
    if (n == 0) return 1;
    return n * factorial(n - 1);
}

void factorialTrace(int n, int depth) {
    for (int i = 0; i < depth; i++) printf("  ");
    printf("factorial(%d)\n", n);

    if (n == 0) {
        for (int i = 0; i < depth; i++) printf("  ");
        printf("  -> return 1 (base case)\n");
        return;
    }

    factorialTrace(n - 1, depth + 1);
    long sub = factorial(n - 1);
    long result = n * sub;
    for (int i = 0; i < depth; i++) printf("  ");
    printf("  -> return %d x %ld = %ld\n", n, sub, result);
}

/* === FIBONACCI (NAIVE) === */

long fibCalls;

long fib(int n) {
    fibCalls++;
    if (n <= 1) return n;
    return fib(n - 1) + fib(n - 2);
}

/* === FIBONACCI (MEMOIZED) === */

long fibMemoCalls;

long fibMemo(int n, long cache[], int cacheSize) {
    fibMemoCalls++;
    if (n <= 1) return n;
    if (n < cacheSize && cache[n] != -1) return cache[n];

    long result = fibMemo(n - 1, cache, cacheSize) + fibMemo(n - 2, cache, cacheSize);
    if (n < cacheSize) cache[n] = result;
    return result;
}

/* === FIBONACCI CALL TREE === */

long fibTree(int n, int depth) {
    for (int i = 0; i < depth; i++) printf("  ");
    printf("fib(%d)\n", n);

    if (n <= 1) return n;
    long left = fibTree(n - 1, depth + 1);
    long right = fibTree(n - 2, depth + 1);
    return left + right;
}

int main(void) {
    /* Factorial */
    printf("=== Factorial ===\n");
    for (int n = 0; n <= 12; n++) {
        printf("%2d! = %ld\n", n, factorial(n));
    }
    /* Note: 13! overflows 32-bit int. We use long (64-bit on most systems). */
    /* 20! overflows 64-bit long. For larger values, need big integers. */

    /* Factorial trace */
    printf("\n=== Factorial traced ===\n");
    factorialTrace(5, 0);

    /* Fibonacci naive */
    printf("\n=== Fibonacci (naive) ===\n");
    int naiveSizes[] = {5, 10, 15, 20, 25, 30, 35, 40};
    for (int s = 0; s < 8; s++) {
        int n = naiveSizes[s];
        fibCalls = 0;

        clock_t start = clock();
        long result = fib(n);
        double ms = (double)(clock() - start) / CLOCKS_PER_SEC * 1000;

        printf("fib(%2d) = %12ld | %ld calls | %.2fms\n",
               n, result, fibCalls, ms);
    }

    /* Fibonacci call tree */
    printf("\n=== Fibonacci call tree (n=5) ===\n");
    fibTree(5, 0);

    /* Fibonacci memoized */
    printf("\n=== Fibonacci (memoized) ===\n");
    int memoSizes[] = {5, 10, 15, 20, 25, 30, 35, 40, 50};
    for (int s = 0; s < 9; s++) {
        int n = memoSizes[s];
        fibMemoCalls = 0;

        /* Initialize cache with -1 */
        long cache[51];
        for (int i = 0; i < 51; i++) cache[i] = -1;

        clock_t start = clock();
        long result = fibMemo(n, cache, 51);
        double ms = (double)(clock() - start) / CLOCKS_PER_SEC * 1000;

        printf("fib(%2d) = %15ld | %ld calls | %.4fms\n",
               n, result, fibMemoCalls, ms);
    }

    /* Head-to-head */
    printf("\n=== Naive vs Memoized timing ===\n");
    for (int n = 25; n <= 40; n += 5) {
        /* Naive */
        clock_t start = clock();
        fib(n);
        double naiveMs = (double)(clock() - start) / CLOCKS_PER_SEC * 1000;

        /* Memoized */
        long cache[51];
        for (int i = 0; i < 51; i++) cache[i] = -1;
        start = clock();
        fibMemo(n, cache, 51);
        double memoMs = (double)(clock() - start) / CLOCKS_PER_SEC * 1000;

        printf("n=%2d: naive=%.2fms, memo=%.4fms\n", n, naiveMs, memoMs);
    }

    return 0;
}
```

## Explanation

### Linear recursion vs tree recursion

This is the key lesson of this tutorial:

| Aspect | Linear (factorial) | Tree (fib naive) |
|--------|-------------------|-------------------|
| Calls per step | 1 | 2 |
| Call structure | Chain | Binary tree |
| Total calls for n | n+1 | ~2^n |
| Time complexity | O(n) | O(2^n) |
| Stack depth | O(n) | O(n) |

Wait — the stack depth for Fibonacci is still O(n)? Yes! Even though fib makes O(2^n) total calls, only O(n) are active at any one time. The left branch fully resolves before the right branch starts. The stack depth equals the height of the call tree, which is n.

### Why naive Fibonacci is catastrophically slow

Look at the call tree for `fib(5)`:
- `fib(3)` is computed **2 times**
- `fib(2)` is computed **3 times**
- `fib(1)` is computed **5 times**
- `fib(0)` is computed **3 times**

For `fib(40)`, `fib(20)` is computed about **6,765 times**. Each of those recomputes `fib(19)` and `fib(18)`, which recompute `fib(17)` and `fib(16)`, and so on. The redundancy is staggering.

### Memoization fixes it

Memoization means "remember what you've already computed." The first time `fib(k)` is computed, we store the result. Every subsequent call to `fib(k)` returns the cached result in O(1).

The memoized call tree for `fib(5)`:
```
fib(5) → needs fib(4) and fib(3)
  fib(4) → needs fib(3) and fib(2)
    fib(3) → needs fib(2) and fib(1)
      fib(2) → needs fib(1) and fib(0)
        fib(1) → 1 (base)
        fib(0) → 0 (base)
      fib(2) = 1  ← STORED
      fib(1) → 1 (base)
    fib(3) = 2  ← STORED
    fib(2) → CACHED, return 1
  fib(4) = 3  ← STORED
  fib(3) → CACHED, return 2
fib(5) = 5
```

Only 9 calls instead of 15. For n=40, about 79 calls instead of 331 million.

### Factorial overflow

Factorials grow extremely fast:
- 12! = 479,001,600 (fits in 32-bit int)
- 13! = 6,227,020,800 (overflows 32-bit int!)
- 20! = 2,432,902,008,176,640,000 (fits in 64-bit long)
- 21! overflows 64-bit long

In C, integer overflow is undefined behavior for signed integers. In JavaScript, numbers are 64-bit floats — they lose precision beyond 2^53 but don't crash.

## Caution

**"I tried fib(50) with the naive version and it never finished."** That's expected. 2^50 ≈ 10^15 operations. At a billion operations per second, that's ~11.5 days. Use memoization.

**"My memoized Fibonacci returns wrong values for large n."** In C, check for integer overflow — `fib(46) = 1,836,311,903` fits in a 32-bit int, but `fib(47) = 2,971,215,073` does not. Use `long` or `long long`. In JavaScript, precision is lost after `fib(78)`.

**"Why not just use a loop for Fibonacci?"** You absolutely should for production code. The iterative version is both faster and uses O(1) space. We'll compare in tutorial 04. The recursive version is here to teach the difference between linear and tree recursion.

## Tips

- **Factorial is straightforward recursion** — one call, one subproblem, no redundancy. It's the simplest recursive pattern.
- **Fibonacci reveals the cost of redundant computation.** This is the motivation for dynamic programming (Phase 18). When you see overlapping subproblems, memoize.
- **For the canvas visualization:** draw the call tree as a binary tree, highlighting nodes as they're computed. For memoized version, show cached nodes being reused (different color) instead of recomputed.
- Next: recursion on arrays — applying recursive thinking to data structures you already know.

## Practice Exercises

**Exercise 1 — Iterative factorial and Fibonacci**
Write iterative (loop-based) versions of both `factorial(n)` and `fib(n)`. Compare the number of operations and stack depth to the recursive versions. The iterative Fibonacci should use only two variables (no array). Implement in both languages.

**Exercise 2 — Double call counting**
For naive `fib(n)`, count how many times each `fib(k)` is called (not just total calls). Use an array of counters. Print the counts for `fib(10)`. Verify that `fib(k)` is called exactly `fib(n-k+1)` times. Implement in both languages.

**Exercise 3 — Fast power**
The `power(base, exp)` from tutorial 01 makes `exp` recursive calls. Write `fastPower(base, exp)` that uses the identity: x^n = (x^(n/2))^2 if n is even, x * x^(n-1) if n is odd. This gives O(log n) calls instead of O(n). Count the calls for `power(2, 20)` vs `fastPower(2, 20)`. Implement in both languages.
