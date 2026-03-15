---
id: tail-recursion-and-stack-overflow
phase: 5
phase_title: Recursion
sequence: 5
title: Tail Recursion and Stack Overflow
hints:
  - A tail call is when the recursive call is the very last thing the function does — no computation after it
  - Tail call optimization turns recursion into iteration under the hood, giving O(1) stack space
---

## Description

We've seen that recursion uses O(n) stack space for linear problems — one frame per call. This limits how deep we can recurse before the stack overflows. **Tail recursion** is a technique that solves this problem.

### What is a tail call?

A **tail call** is a function call that is the **very last thing** a function does before returning. Nothing happens after the call returns — no addition, no multiplication, no combining. The result of the call IS the result of the function.

**Not tail recursive** (regular recursion):
```
FUNCTION sumTo(n)
    IF n = 1 RETURN 1
    RETURN n + sumTo(n - 1)    // ← must ADD n after the recursive call returns
```

After `sumTo(n-1)` returns, we still need to add `n`. So the stack frame must stay alive to remember `n`.

**Tail recursive:**
```
FUNCTION sumTo(n, accumulator)
    IF n = 0 RETURN accumulator
    RETURN sumTo(n - 1, accumulator + n)    // ← nothing left to do after this
```

The recursive call is the last operation. When it returns, we just pass its result straight up. The current frame has no more work to do — so it doesn't need to stay on the stack.

### Tail call optimization (TCO)

A smart compiler can recognize tail calls and **reuse the current stack frame** instead of creating a new one. This converts the recursion into a loop internally:

```
sumTo(5, 0) → sumTo(4, 5) → sumTo(3, 9) → sumTo(2, 12) → sumTo(1, 14) → sumTo(0, 15)
```

With TCO, all these calls use the **same stack frame**, just updating the parameters. The space drops from O(n) to O(1).

### The catch

**Not all languages implement TCO:**
- **C (gcc/clang):** Supports TCO with `-O2` optimization flag
- **JavaScript:** Specified in ES6 but only Safari implements it. V8 (Node.js, Chrome) does NOT
- **Python, Java:** No TCO

This means tail recursion is a useful **design pattern** (it makes code cleaner), but you can't always rely on the optimization. When in doubt, write an iterative version for production code.

## Pseudocode

### Converting to tail recursion

The trick: move the "pending work" into an **accumulator parameter**.

**Regular → Tail recursive: sumTo**
```
// Regular: pending work is "add n"
FUNCTION sumTo(n)
    IF n = 0 RETURN 0
    RETURN n + sumTo(n - 1)         // must add n after return

// Tail: accumulator carries the sum so far
FUNCTION sumToTail(n, acc)
    IF n = 0 RETURN acc             // acc has the answer
    RETURN sumToTail(n - 1, acc + n)  // all work done before the call
```

**Regular → Tail recursive: factorial**
```
// Regular: pending work is "multiply by n"
FUNCTION factorial(n)
    IF n = 0 RETURN 1
    RETURN n × factorial(n - 1)

// Tail: accumulator carries the product so far
FUNCTION factorialTail(n, acc)
    IF n = 0 RETURN acc
    RETURN factorialTail(n - 1, acc × n)
```

**Regular → Tail recursive: power**
```
// Regular
FUNCTION power(base, exp)
    IF exp = 0 RETURN 1
    RETURN base × power(base, exp - 1)

// Tail
FUNCTION powerTail(base, exp, acc)
    IF exp = 0 RETURN acc
    RETURN powerTail(base, exp - 1, acc × base)
```

### Fibonacci — tail recursive

Fibonacci is trickier because it has two recursive calls. But we can use **two accumulators**:

```
FUNCTION fibTail(n, prev, curr)
    IF n = 0 RETURN prev
    RETURN fibTail(n - 1, curr, prev + curr)

// Usage: fibTail(10, 0, 1) = 55
```

This is structurally identical to the iterative version — the accumulators `prev` and `curr` replace the loop variables.

## JavaScript Implementation

```javascript
// tail-recursion.js

// === SUM TO N: REGULAR vs TAIL ===

function sumTo(n) {
    if (n === 0) return 0;
    return n + sumTo(n - 1);        // NOT tail recursive
}

function sumToTail(n, acc = 0) {
    if (n === 0) return acc;
    return sumToTail(n - 1, acc + n); // IS tail recursive (but JS won't optimize it)
}

console.log("=== Sum to N ===");
console.log(`sumTo(10)     = ${sumTo(10)}`);
console.log(`sumToTail(10) = ${sumToTail(10)}`);

// Both give the same result, but neither gets TCO in Node.js
console.log("\nStack overflow test:");
try {
    sumTo(100000);
} catch (e) {
    console.log(`  sumTo(100000):     ${e.message}`);
}
try {
    sumToTail(100000);
} catch (e) {
    console.log(`  sumToTail(100000): ${e.message}`);
}
// Both overflow in Node.js — V8 doesn't implement TCO

// === TRAMPOLINE: TCO for any JavaScript ===

// A trampoline is a loop that calls functions until one returns a value.
// Instead of calling itself, the function returns a THUNK (a function to call next).

function trampoline(fn) {
    return function (...args) {
        let result = fn(...args);
        while (typeof result === "function") {
            result = result();        // Keep calling until we get a value
        }
        return result;
    };
}

function sumToTramp(n, acc = 0) {
    if (n === 0) return acc;
    return () => sumToTramp(n - 1, acc + n);  // Return a thunk, don't call directly
}

const sumToSafe = trampoline(sumToTramp);

console.log("\n=== Trampoline ===");
console.log(`sumToSafe(10)     = ${sumToSafe(10)}`);
console.log(`sumToSafe(100000) = ${sumToSafe(100000)}`);
console.log("No stack overflow! The trampoline uses a loop internally.");

// === FACTORIAL: REGULAR vs TAIL ===

function factorial(n) {
    if (n === 0) return 1;
    return n * factorial(n - 1);
}

function factorialTail(n, acc = 1) {
    if (n === 0) return acc;
    return factorialTail(n - 1, acc * n);
}

console.log("\n=== Factorial ===");
for (const n of [0, 1, 5, 10, 12]) {
    console.log(`${n}! = regular:${factorial(n)}, tail:${factorialTail(n)}`);
}

// === FIBONACCI: TAIL RECURSIVE ===

function fib(n) {
    if (n <= 1) return n;
    return fib(n - 1) + fib(n - 2);  // Tree recursion — not tail recursive
}

function fibTail(n, prev = 0, curr = 1) {
    if (n === 0) return prev;
    return fibTail(n - 1, curr, prev + curr);
}

console.log("\n=== Fibonacci (tail recursive) ===");
for (const n of [0, 1, 5, 10, 20, 30, 40]) {
    console.log(`fib(${String(n).padStart(2)}) = ${fibTail(n)}`);
}

// Tail recursive fib is O(n) time, and would be O(1) space with TCO

// === TRAMPOLINE FIBONACCI ===

function fibTramp(n, prev = 0, curr = 1) {
    if (n === 0) return prev;
    return () => fibTramp(n - 1, curr, prev + curr);
}

const fibSafe = trampoline(fibTramp);
console.log("\n=== Fibonacci (trampolined) ===");
console.log(`fib(50)   = ${fibSafe(50)}`);
console.log(`fib(1000) = ${fibSafe(1000)}`);
// Works for any n — no stack overflow

// === TRACE: ACCUMULATOR EVOLUTION ===

function sumToTailTrace(n, acc = 0) {
    console.log(`  sumToTail(${n}, ${acc})`);
    if (n === 0) return acc;
    return sumToTailTrace(n - 1, acc + n);
}

console.log("\n=== Accumulator trace ===");
console.log("sumToTail(5, 0):");
sumToTailTrace(5);
// Watch how acc builds up: 0 → 5 → 9 → 12 → 14 → 15
// Each call has ALL the information it needs — no pending work

console.log("\nfactorialTail(5, 1):");
function factorialTailTrace(n, acc = 1) {
    console.log(`  factorialTail(${n}, ${acc})`);
    if (n === 0) return acc;
    return factorialTailTrace(n - 1, acc * n);
}
factorialTailTrace(5);
// acc: 1 → 5 → 20 → 60 → 120 → 120

// === STACK OVERFLOW IN PRACTICE ===

console.log("\n=== Finding the stack limit ===");
function findStackLimit(n = 0) {
    try {
        return findStackLimit(n + 1);
    } catch (e) {
        return n;
    }
}

const limit = findStackLimit();
console.log(`Stack limit: ~${limit} recursive calls`);
console.log("This varies by environment and function size.");
console.log("More local variables = larger frames = fewer calls before overflow.");
```

## C99 Implementation

```c
/* tail-recursion.c */
/* Compile without optimization: gcc -std=c99 -Wall tail-recursion.c -o tail-recursion */
/* Compile with TCO:            gcc -std=c99 -Wall -O2 tail-recursion.c -o tail-recursion-opt */

#include <stdio.h>
#include <stdlib.h>
#include <time.h>

/* === SUM TO N: REGULAR vs TAIL === */

long sumTo(int n) {
    if (n == 0) return 0;
    return n + sumTo(n - 1);
}

long sumToTail(int n, long acc) {
    if (n == 0) return acc;
    return sumToTail(n - 1, acc + n);  /* Tail position — gcc -O2 optimizes this */
}

/* === FACTORIAL: REGULAR vs TAIL === */

long factorial(int n) {
    if (n == 0) return 1;
    return n * factorial(n - 1);
}

long factorialTail(int n, long acc) {
    if (n == 0) return acc;
    return factorialTail(n - 1, acc * n);
}

/* === FIBONACCI: TAIL RECURSIVE === */

long fibTail(int n, long prev, long curr) {
    if (n == 0) return prev;
    return fibTail(n - 1, curr, prev + curr);
}

/* === POWER: TAIL RECURSIVE === */

long powerTail(int base, int exp, long acc) {
    if (exp == 0) return acc;
    return powerTail(base, exp - 1, acc * base);
}

/* === TRACE FUNCTIONS === */

long sumToTailTrace(int n, long acc) {
    printf("  sumToTail(%d, %ld)\n", n, acc);
    if (n == 0) return acc;
    return sumToTailTrace(n - 1, acc + n);
}

long factorialTailTrace(int n, long acc) {
    printf("  factorialTail(%d, %ld)\n", n, acc);
    if (n == 0) return acc;
    return factorialTailTrace(n - 1, acc * n);
}

/* === ITERATIVE EQUIVALENTS (for comparison) === */

long sumToIter(int n) {
    long total = 0;
    for (int i = 1; i <= n; i++) total += i;
    return total;
}

long factorialIter(int n) {
    long result = 1;
    for (int i = 1; i <= n; i++) result *= i;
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

int main(void) {
    /* Sum to N */
    printf("=== Sum to N ===\n");
    printf("sumTo(10)     = %ld\n", sumTo(10));
    printf("sumToTail(10) = %ld\n", sumToTail(10, 0));
    printf("sumToIter(10) = %ld\n", sumToIter(10));

    /* Factorial */
    printf("\n=== Factorial ===\n");
    for (int n = 0; n <= 12; n++) {
        printf("%2d! = regular:%ld, tail:%ld\n", n, factorial(n), factorialTail(n, 1));
    }

    /* Fibonacci tail recursive */
    printf("\n=== Fibonacci (tail recursive) ===\n");
    int fibSizes[] = {0, 1, 5, 10, 20, 30, 40, 50};
    for (int s = 0; s < 8; s++) {
        int n = fibSizes[s];
        printf("fib(%2d) = %ld\n", n, fibTail(n, 0, 1));
    }

    /* Power tail recursive */
    printf("\n=== Power (tail recursive) ===\n");
    printf("2^10 = %ld\n", powerTail(2, 10, 1));
    printf("3^5  = %ld\n", powerTail(3, 5, 1));

    /* Traces */
    printf("\n=== Accumulator trace: sumToTail(5, 0) ===\n");
    sumToTailTrace(5, 0);

    printf("\n=== Accumulator trace: factorialTail(5, 1) ===\n");
    factorialTailTrace(5, 1);

    /* TCO test — compile with -O2 to see the difference */
    printf("\n=== Tail call optimization test ===\n");
    printf("Testing sumToTail with large n...\n");

    /* With -O2, this should work (TCO converts to loop) */
    /* Without -O2, this may segfault */
    int testN = 100000;
    printf("sumToTail(%d) = %ld\n", testN, sumToTail(testN, 0));
    printf("sumToIter(%d) = %ld\n", testN, sumToIter(testN));

    /* Timing comparison */
    printf("\n=== Timing: tail vs iterative ===\n");
    int timeSizes[] = {10000, 50000, 100000};
    for (int s = 0; s < 3; s++) {
        int n = timeSizes[s];

        clock_t start = clock();
        for (int rep = 0; rep < 100; rep++) sumToTail(n, 0);
        double tailMs = (double)(clock() - start) / CLOCKS_PER_SEC * 1000;

        start = clock();
        for (int rep = 0; rep < 100; rep++) sumToIter(n);
        double iterMs = (double)(clock() - start) / CLOCKS_PER_SEC * 1000;

        printf("n=%6d (x100): tail=%.2fms, iter=%.2fms\n", n, tailMs, iterMs);
    }
    /* With -O2, tail and iterative should be similar speed */

    printf("\n=== Summary ===\n");
    printf("Tail recursion is recursion with NO pending work after the call.\n");
    printf("The accumulator carries the result forward.\n");
    printf("With optimization (-O2 in gcc), it uses O(1) stack space.\n");
    printf("Without optimization, it still overflows like regular recursion.\n");
    printf("\nIn practice:\n");
    printf("  C:  tail recursion + -O2 = safe (compiler does TCO)\n");
    printf("  JS: tail recursion NOT optimized in V8/Node (use trampoline or iteration)\n");

    return 0;
}
```

## Explanation

### The accumulator pattern

Regular recursion builds up the answer on the way **back** (as calls return):
```
sumTo(4) = 4 + sumTo(3)         // waiting...
         = 4 + (3 + sumTo(2))   // waiting...
         = 4 + (3 + (2 + 1))    // base case, now compute backwards
         = 4 + (3 + 3) = 4 + 6 = 10
```

Tail recursion builds up the answer on the way **down** (in the accumulator):
```
sumToTail(4, 0)     // acc=0
sumToTail(3, 4)     // acc=0+4=4
sumToTail(2, 7)     // acc=4+3=7
sumToTail(1, 9)     // acc=7+2=9
sumToTail(0, 10)    // acc=9+1=10, done!
```

The accumulator is the "running total." When we hit the base case, the accumulator already has the final answer.

### Why TCO works

In regular recursion, each frame must stay alive because there's work to do after the recursive call returns. In tail recursion, the current frame has no more work — it can be **replaced** by the next call instead of stacking on top.

```
Without TCO:                     With TCO:
┌──────────────┐                 ┌──────────────┐
│ sumToTail(4) │                 │ sumToTail(4) │ → replaced by
├──────────────┤                 │ sumToTail(3) │ → replaced by
│ sumToTail(3) │                 │ sumToTail(2) │ → replaced by
├──────────────┤                 │ sumToTail(1) │ → replaced by
│ sumToTail(2) │                 │ sumToTail(0) │ → return 10
├──────────────┤
│ sumToTail(1) │                 ONE frame, reused!
├──────────────┤
│ sumToTail(0) │
└──────────────┘
FIVE frames stacked!
```

### The trampoline pattern (for JavaScript)

Since V8 doesn't implement TCO, we can simulate it with a **trampoline**. Instead of the function calling itself directly, it returns a **thunk** — a function that makes the next call:

```javascript
// Instead of: return sumToTail(n - 1, acc + n)
// Return:     return () => sumToTail(n - 1, acc + n)
```

The trampoline is a loop that keeps calling thunks until it gets a non-function value:

```javascript
function trampoline(fn) {
    return function(...args) {
        let result = fn(...args);
        while (typeof result === "function") {
            result = result();  // Call the thunk
        }
        return result;
    };
}
```

This replaces stack frames with loop iterations — O(1) space, no stack overflow. It's a clever workaround, but it adds overhead. For most practical purposes, just write an iterative version.

### Tail recursion ↔ iteration equivalence

A tail-recursive function maps directly to a while loop:

```
// Tail recursive                    // Iterative
function f(n, acc) {                 function f(n) {
    if (n == 0) return acc;              let acc = initial;
    return f(n-1, update(n, acc));       while (n != 0) {
}                                            acc = update(n, acc);
                                             n = n - 1;
                                         }
                                         return acc;
                                     }
```

The parameters become variables, the recursive call becomes the loop body, and the base case becomes the loop condition.

## Caution

**"I wrote a tail-recursive function but it still overflows in JavaScript."** V8 (Node.js, Chrome) does not implement TCO. Only Safari's JavaScriptCore does. In JS, tail recursion is a code clarity technique, not a performance optimization. Use the trampoline pattern or convert to iteration for large n.

**"I compiled my C code with gcc but the tail call wasn't optimized."** You need optimization flags: `gcc -O2` or `gcc -O3`. Without optimization, gcc generates standard call/return sequences even for tail calls. You can verify with `gcc -S -O2` and checking the assembly for `jmp` instead of `call`.

**"Not every recursive function can be made tail recursive."** True. Tree recursion (like naive Fibonacci) has two recursive calls — only one can be in tail position. Converting tree recursion to tail recursion requires restructuring (like the two-accumulator Fibonacci trick). Some algorithms are fundamentally not tail-recursive.

## Tips

- **Tail recursion is iteration in disguise.** If you can write a tail-recursive version, you can write an iterative version — they're the same structure.
- **The accumulator replaces the stack.** Instead of stacking up pending operations, you pass forward the running result.
- **In practice, write iterative code in JS when performance matters.** Tail recursion is great for understanding, but JS won't optimize it.
- **In C, tail recursion with `-O2` is genuinely useful.** The compiler does the conversion for you, and your code stays readable.
- This completes Phase 05! Next: Phase 06 — Linked Lists, where recursion will feel natural because linked lists ARE recursive structures (a node pointing to another node).

## Practice Exercises

**Exercise 1 — Tail recursive array sum**
Write `arraySumTail(arr, i, acc)` that sums an array using tail recursion. Compare it to the regular recursive version from tutorial 03. In JavaScript, also write a trampolined version and test with a 100,000-element array. Implement in both languages.

**Exercise 2 — Tail recursive reverse**
Write `reverseTail(arr, left, right)` — wait, the recursive reverse from tutorial 03 is already tail recursive! Explain why. Then write a tail-recursive version of `isPalindrome(str, left, right)` that checks if a string reads the same forwards and backwards. Implement in both languages.

**Exercise 3 — GCD (greatest common divisor)**
The Euclidean algorithm is naturally tail recursive: `gcd(a, b) = gcd(b, a % b)` with base case `gcd(a, 0) = a`. Implement it recursively (it's already in tail position!). Then write the iterative equivalent. Verify: `gcd(48, 18) = 6`, `gcd(1071, 462) = 21`. Implement in both languages.
