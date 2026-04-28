---
id: gcd-and-lcm
phase: 6
phase_title: Math for DSA
sequence: 1
title: GCD and LCM — Euclid's Algorithm
hints:
  - The greatest common divisor of two numbers stays the same if you replace the bigger one with its remainder when divided by the smaller one
  - LCM and GCD are linked — once you know one, the other is just one division away
---

## Description

You already know how to find common factors of two numbers — you've done it in math class with prime factorisation. Take 12 and 18: factor each, pick the shared primes, multiply them. That works, but it's slow and clumsy for larger numbers. There's an algorithm older than algebra itself that does it in a handful of steps. It was written down by Euclid around 300 BCE and is still the fastest practical way to do this on a computer today.

The **greatest common divisor** (GCD) of two non-negative integers `a` and `b` is the largest integer that divides both of them with no remainder. The GCD of 12 and 18 is 6. The GCD of 17 and 13 is 1 (they share no common factor other than 1, so we call them **coprime**).

The **least common multiple** (LCM) is the smallest positive integer that is a multiple of both. The LCM of 4 and 6 is 12. The LCM of 12 and 18 is 36.

### Why this matters

GCD and LCM show up constantly in DSA problems:

- **Simplifying fractions.** `12/18 = 2/3` because dividing top and bottom by `gcd(12, 18) = 6` gives the simplest form.
- **Scheduling repeating events.** Bus A arrives every 12 minutes, bus B every 18 minutes. Both arrive together every `lcm(12, 18) = 36` minutes.
- **Cycle detection in number theory and modular arithmetic** — coming up later in this phase.
- **Tiling and grid problems.** The smallest square that tiles a 12-by-18 rectangle has side `gcd(12, 18) = 6`.

### The big idea behind Euclid's algorithm

Suppose `a > b > 0`. Any number `d` that divides both `a` and `b` must also divide their difference `a - b`. Why? If `a = d * k` and `b = d * m`, then `a - b = d * (k - m)`. So `d` divides `a - b` too.

This means the set of common divisors of `(a, b)` is exactly the same as the set of common divisors of `(b, a - b)`. Therefore the **greatest** common divisor is the same too:

```
gcd(a, b) = gcd(b, a - b)     // when a > b
```

Repeated subtraction works, but it's slow when `a` is much bigger than `b` (imagine `gcd(1000000, 3)` — that's a third of a million subtractions). The shortcut is to do all the subtractions of `b` from `a` in one step using the modulo operator: `a mod b` is what's left after removing as many copies of `b` as possible.

```
gcd(a, b) = gcd(b, a mod b)
```

The remainder `a mod b` is strictly less than `b`. Each step shrinks the numbers fast. Eventually the second number becomes 0, and at that moment the first number is the answer.

### Connecting GCD to LCM

There's a neat identity:

```
a * b = gcd(a, b) * lcm(a, b)
```

Rearranged:

```
lcm(a, b) = (a * b) / gcd(a, b)
```

So once you have GCD, LCM is one multiplication and one division away.

## Pseudocode

```
// Iterative Euclidean algorithm
FUNCTION gcd(a, b)
    WHILE b ≠ 0
        SET temp ← b
        SET b ← a mod b
        SET a ← temp
    RETURN a

// LCM via GCD — naive form
FUNCTION lcmNaive(a, b)
    IF a = 0 OR b = 0
        RETURN 0
    RETURN (a * b) / gcd(a, b)

// LCM via GCD — overflow-safe form
// Divide first to keep the intermediate value smaller
FUNCTION lcm(a, b)
    IF a = 0 OR b = 0
        RETURN 0
    RETURN (a / gcd(a, b)) * b
```

Trace of `gcd(48, 18)`:

| Step | a  | b  | a mod b |
|------|----|----|---------|
| 1    | 48 | 18 | 12      |
| 2    | 18 | 12 | 6       |
| 3    | 12 | 6  | 0       |
| 4    | 6  | 0  | stop    |

Answer: 6. Notice how fast the numbers shrink — only 3 modulo operations, not 48 subtractions.

## JavaScript Implementation

```javascript
// gcd-lcm.js — Euclid's algorithm and least common multiple

// === GCD: iterative Euclidean algorithm ===

function gcd(a, b) {
    // Handle negatives by taking absolute values — GCD is always non-negative
    a = Math.abs(a);
    b = Math.abs(b);

    while (b !== 0) {
        const temp = b;
        b = a % b;       // remainder of a divided by b
        a = temp;        // shift: old b becomes new a
    }
    return a;            // when b is 0, a holds the GCD
}

console.log("=== GCD examples ===");
console.log("gcd(48, 18):", gcd(48, 18));     // 6
console.log("gcd(18, 48):", gcd(18, 48));     // 6 (order doesn't matter)
console.log("gcd(17, 13):", gcd(17, 13));     // 1 (coprime)
console.log("gcd(100, 75):", gcd(100, 75));   // 25
console.log("gcd(0, 7):", gcd(0, 7));         // 7 (gcd with 0 is the other number)
console.log("gcd(7, 0):", gcd(7, 0));         // 7
console.log("gcd(0, 0):", gcd(0, 0));         // 0 (by convention)

// === Trace version: see the steps ===

function gcdTraced(a, b) {
    a = Math.abs(a);
    b = Math.abs(b);
    let step = 0;
    console.log(`  start: a=${a}, b=${b}`);
    while (b !== 0) {
        step++;
        const r = a % b;
        console.log(`  step ${step}: ${a} mod ${b} = ${r}`);
        a = b;
        b = r;
    }
    console.log(`  result: ${a}`);
    return a;
}

console.log("\n=== Trace gcd(252, 105) ===");
gcdTraced(252, 105);

// === LCM via GCD ===

// Naive — risks overflow for large a*b
function lcmNaive(a, b) {
    if (a === 0 || b === 0) return 0;
    return (a * b) / gcd(a, b);
}

// Safer — divide first, then multiply, keeping intermediate values smaller
function lcm(a, b) {
    if (a === 0 || b === 0) return 0;
    return (a / gcd(a, b)) * b;
}

console.log("\n=== LCM examples ===");
console.log("lcm(4, 6):", lcm(4, 6));         // 12
console.log("lcm(12, 18):", lcm(12, 18));     // 36
console.log("lcm(7, 5):", lcm(7, 5));         // 35 (coprime → product)
console.log("lcm(100, 75):", lcm(100, 75));   // 300

// === Real-world: simplifying fractions ===

function simplifyFraction(num, den) {
    const g = gcd(num, den);
    return [num / g, den / g];
}

console.log("\n=== Simplifying fractions ===");
console.log("12/18 →", simplifyFraction(12, 18));   // [2, 3]
console.log("100/75 →", simplifyFraction(100, 75)); // [4, 3]
console.log("17/13 →", simplifyFraction(17, 13));   // [17, 13] (already simplified)

// === Real-world: when do two repeating events coincide? ===

function nextMeeting(intervalA, intervalB) {
    return lcm(intervalA, intervalB);
}

console.log("\n=== Bus schedule ===");
console.log("Bus A every 12 min, Bus B every 18 min →",
    nextMeeting(12, 18), "minutes between meetings");   // 36
console.log("Class every 50 min, break every 15 min →",
    nextMeeting(50, 15), "minutes");                    // 150

// Expected output:
// === GCD examples ===
// gcd(48, 18): 6
// gcd(18, 48): 6
// gcd(17, 13): 1
// gcd(100, 75): 25
// gcd(0, 7): 7
// gcd(7, 0): 7
// gcd(0, 0): 0
// === Trace gcd(252, 105) ===
//   start: a=252, b=105
//   step 1: 252 mod 105 = 42
//   step 2: 105 mod 42 = 21
//   step 3: 42 mod 21 = 0
//   result: 21
// === LCM examples ===
// lcm(4, 6): 12
// lcm(12, 18): 36
// lcm(7, 5): 35
// lcm(100, 75): 300
// === Simplifying fractions ===
// 12/18 → [ 2, 3 ]
// 100/75 → [ 4, 3 ]
// 17/13 → [ 17, 13 ]
// === Bus schedule ===
// Bus A every 12 min, Bus B every 18 min → 36 minutes between meetings
// Class every 50 min, break every 15 min → 150 minutes
```

## C99 Implementation

```c
/* gcd-lcm.c — Euclid's algorithm and least common multiple */
/* Compile: gcc -std=c99 -Wall gcd-lcm.c -o gcd-lcm */

#include <stdio.h>
#include <stdlib.h>     /* for abs() */

/* === GCD: iterative Euclidean algorithm === */

long gcd(long a, long b) {
    /* GCD is always non-negative */
    if (a < 0) a = -a;
    if (b < 0) b = -b;

    while (b != 0) {
        long temp = b;
        b = a % b;       /* remainder */
        a = temp;        /* shift */
    }
    return a;
}

/* === LCM via GCD ===
 * Order matters: divide first, multiply after, to avoid overflow when
 * a and b are large. (a / gcd) * b fits in long for much bigger inputs
 * than (a * b) / gcd.
 */
long lcm(long a, long b) {
    if (a == 0 || b == 0) return 0;
    return (a / gcd(a, b)) * b;
}

/* === Trace helper: prints each step === */

long gcdTraced(long a, long b) {
    if (a < 0) a = -a;
    if (b < 0) b = -b;

    int step = 0;
    printf("  start: a=%ld, b=%ld\n", a, b);
    while (b != 0) {
        step++;
        long r = a % b;
        printf("  step %d: %ld mod %ld = %ld\n", step, a, b, r);
        a = b;
        b = r;
    }
    printf("  result: %ld\n", a);
    return a;
}

/* === Fraction simplifier — writes results through pointers === */

void simplifyFraction(long num, long den, long *outNum, long *outDen) {
    long g = gcd(num, den);
    *outNum = num / g;
    *outDen = den / g;
}

int main(void) {
    printf("=== GCD examples ===\n");
    printf("gcd(48, 18) = %ld\n", gcd(48, 18));     /* 6 */
    printf("gcd(18, 48) = %ld\n", gcd(18, 48));     /* 6 */
    printf("gcd(17, 13) = %ld\n", gcd(17, 13));     /* 1 */
    printf("gcd(100, 75) = %ld\n", gcd(100, 75));   /* 25 */
    printf("gcd(0, 7) = %ld\n", gcd(0, 7));         /* 7 */
    printf("gcd(7, 0) = %ld\n", gcd(7, 0));         /* 7 */
    printf("gcd(0, 0) = %ld\n", gcd(0, 0));         /* 0 */

    printf("\n=== Trace gcd(252, 105) ===\n");
    gcdTraced(252, 105);

    printf("\n=== LCM examples ===\n");
    printf("lcm(4, 6) = %ld\n", lcm(4, 6));         /* 12 */
    printf("lcm(12, 18) = %ld\n", lcm(12, 18));     /* 36 */
    printf("lcm(7, 5) = %ld\n", lcm(7, 5));         /* 35 */
    printf("lcm(100, 75) = %ld\n", lcm(100, 75));   /* 300 */

    printf("\n=== Simplifying fractions ===\n");
    long n, d;
    simplifyFraction(12, 18, &n, &d);
    printf("12/18 -> %ld/%ld\n", n, d);             /* 2/3 */
    simplifyFraction(100, 75, &n, &d);
    printf("100/75 -> %ld/%ld\n", n, d);            /* 4/3 */
    simplifyFraction(17, 13, &n, &d);
    printf("17/13 -> %ld/%ld\n", n, d);             /* 17/13 */

    printf("\n=== Bus schedule ===\n");
    printf("Bus A every 12 min, Bus B every 18 min -> %ld min between meetings\n",
           lcm(12, 18));                            /* 36 */
    printf("Class every 50 min, break every 15 min -> %ld min\n",
           lcm(50, 15));                            /* 150 */

    return 0;
}

/* Expected output:
=== GCD examples ===
gcd(48, 18) = 6
gcd(18, 48) = 6
gcd(17, 13) = 1
gcd(100, 75) = 25
gcd(0, 7) = 7
gcd(7, 0) = 7
gcd(0, 0) = 0
=== Trace gcd(252, 105) ===
  start: a=252, b=105
  step 1: 252 mod 105 = 42
  step 2: 105 mod 42 = 21
  step 3: 42 mod 21 = 0
  result: 21
=== LCM examples ===
lcm(4, 6) = 12
lcm(12, 18) = 36
lcm(7, 5) = 35
lcm(100, 75) = 300
=== Simplifying fractions ===
12/18 -> 2/3
100/75 -> 4/3
17/13 -> 17/13
=== Bus schedule ===
Bus A every 12 min, Bus B every 18 min -> 36 min between meetings
Class every 50 min, break every 15 min -> 150 min
*/
```

## Explanation

### Walking through `gcd(48, 18)`

Initial: `a = 48`, `b = 18`.

- `b != 0`, so enter the loop.
- `temp = 18`. Compute `48 % 18 = 12` (since `48 = 2 * 18 + 12`). Now `b = 12`, `a = 18`.
- `b != 0`. `temp = 12`. `18 % 12 = 6`. Now `b = 6`, `a = 12`.
- `b != 0`. `temp = 6`. `12 % 6 = 0`. Now `b = 0`, `a = 6`.
- `b = 0`, loop exits. Return `a = 6`.

The pair `(a, b)` shrinks every iteration. Each new `b` is the remainder from the previous division, which is always strictly smaller than the previous `b`. The numbers can never grow.

### Why does this terminate?

After each iteration `b` becomes `a mod b`, which is strictly less than the old `b` (because remainders are smaller than the divisor). A sequence of non-negative integers that strictly decreases each step must reach 0 eventually. So the loop always ends.

### Why is it fast?

After two iterations, `b` is at most half of what it started as. (This is a consequence of how the Fibonacci numbers act as the worst case — you don't need to memorise this, just trust it.) So the number of steps is roughly `log(min(a, b))`. For 32-bit numbers that's at most around 45 iterations, regardless of how big the inputs are.

- **Time complexity:** O(log(min(a, b))) — the smaller number roughly halves every two steps. We use this analysis pattern: count how many times we can divide before reaching 1.
- **Space complexity:** O(1) — we use a constant number of variables (`a`, `b`, `temp`), nothing grows with the input.

### Why `(a / gcd) * b` instead of `(a * b) / gcd` for LCM?

If `a` and `b` are both close to the maximum value your number type can hold, then `a * b` overflows — it produces garbage because the result doesn't fit. But `a / gcd(a, b)` is always a divisor of `b`'s LCM partner and is much smaller. Multiplying that by `b` keeps the intermediate result smaller too. Both forms give the same final answer when there's no overflow; the safer form just avoids the overflow trap.

You might wonder: what if `a` isn't divisible by `gcd(a, b)`? It always is — that's the definition of GCD. So `a / gcd(a, b)` is always an exact integer division, no rounding error.

### The base case `gcd(a, 0) = a`

When `b` reaches 0, the loop exits and returns `a`. This is consistent with the math: every integer divides 0 evenly (because `0 = a * 0`). So the largest integer that divides both `a` and `0` is `a` itself. The convention `gcd(0, 0) = 0` is just a tidy edge case.

## Caution

**Negative numbers.** Mathematically, GCD is defined for non-negative integers. If your input might be negative, take absolute values first (as we do). Otherwise `a % b` in C and JavaScript follows the sign of `a`, which can give surprising results.

**Integer division in JavaScript.** JavaScript's `/` always gives a floating-point result. For LCM, dividing first and then multiplying still gives the right integer because GCD is guaranteed to divide `a` exactly. But if you're chaining many divisions, prefer `Math.floor((a / gcd) * b)` or `BigInt` to avoid any drift. For inputs that fit in a regular number, our code is fine.

**Don't confuse GCD with LCM.** GCD shrinks the numbers (it's always between 1 and `min(a, b)`). LCM grows them (it's always between `max(a, b)` and `a * b`). If your "GCD" is bigger than the inputs, you've computed LCM by mistake.

**Order doesn't matter, but it converges differently.** `gcd(18, 48)` and `gcd(48, 18)` both return 6. If you call `gcd(18, 48)`, the first iteration computes `18 % 48 = 18`, swaps, and effectively becomes `gcd(48, 18)` after one wasted step. Either way, correct.

## Tips

- **Check small cases by hand.** `gcd(6, 9) = 3`. `gcd(8, 12) = 4`. If your function disagrees with mental arithmetic on these, your loop has a bug.
- **The modulo operator `%` is your friend in number theory.** You'll use it constantly in this phase. Make sure you understand: `a % b` is the remainder when `a` is divided by `b`, with the same sign as `a` in JS and C.
- **Recursion is the natural way to write Euclid's algorithm.** A function that calls itself with `gcd(b, a % b)` is shorter and arguably clearer. We're sticking to iterative `while` loops here because we haven't covered recursion yet — you'll see the recursive version naturally in Phase 08.
- **GCD pops up in surprising places.** Reducing fractions, finding the smallest tile that fills a rectangle, the Stern-Brocot tree of rational numbers, RSA cryptography (Phase 22). Pay attention — it's everywhere.

## Practice Exercises

**Exercise 1 — GCD of three or more numbers**
Write a function `gcdMany(arr)` that returns the GCD of all numbers in an array. Hint: `gcd(a, b, c) = gcd(gcd(a, b), c)`. Walk through the array and combine pairwise. Test on `[12, 18, 24]` (should give 6) and `[15, 25, 35]` (should give 5). Implement in both JavaScript and C99.

**Exercise 2 — Coprime checker**
Two numbers are coprime if their GCD is 1. Write `areCoprime(a, b)` that returns true or false. Then write a function that, given a number `n`, returns how many integers from 1 to `n` are coprime with `n`. Test with `n = 9` (answer is 6: the numbers 1, 2, 4, 5, 7, 8 are coprime with 9). Implement in both languages.

**Exercise 3 — Subtraction-only Euclid**
Implement an alternate version `gcdSubtraction(a, b)` that uses only subtraction (no modulo): repeatedly subtract the smaller from the larger until they're equal. Test it gives the same answers as the modulo version. Then time both on `gcd(1000000, 7)` — which is dramatically slower, and why? Implement in both languages.
