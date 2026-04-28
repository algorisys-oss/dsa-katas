---
id: prime-numbers-and-primality
phase: 6
phase_title: Math for DSA
sequence: 2
title: Prime Numbers and Primality Tests
hints:
  - To check if n is prime you only need to try divisors up to the square root of n
  - Every composite number has at least one factor at or below its square root — that's the key insight
---

## Description

A **prime number** is a positive integer greater than 1 whose only positive divisors are 1 and itself. The first few are 2, 3, 5, 7, 11, 13, 17, 19, 23, 29. Numbers that aren't prime (and aren't 1) are called **composite** — they can be broken into a product of smaller factors. So 12 = 2 * 2 * 3 is composite, but 13 has no factors other than 1 and 13.

The number 1 is special: by convention, it's neither prime nor composite. The number 2 is the only even prime — every other even number is divisible by 2.

### Why primes show up in DSA

Primes are the atoms of the integers. Many algorithms either rely on primes directly or use them as a tool:

- **Hashing** — choosing a prime as the table size spreads keys more evenly (Phase 09).
- **Cryptography** — RSA's security rests on the difficulty of factoring a product of two large primes.
- **Number theory problems** — counting primes, finding prime factorisations, checking divisibility.
- **Modular arithmetic** — primes have nice properties when used as moduli (the next tutorial covers this).

Today's job is simple: given a number `n`, decide whether it's prime. This is called a **primality test**.

### The naive approach: try every divisor

If `n` is prime, no integer between 2 and `n - 1` divides it evenly. The straightforward test:

```
For each i from 2 to n - 1:
    if i divides n, return "not prime"
return "prime"
```

This works. It's also slow. For `n` near a billion, that's a billion divisions. Let's do better.

### The square root optimisation

Here's the key observation. Suppose `n` is composite, so `n = a * b` for some integers `a, b > 1`. **At least one of `a` or `b` must be less than or equal to `sqrt(n)`.** Why? If both were strictly greater than `sqrt(n)`, their product would be strictly greater than `n` — contradiction.

So if `n` has any factor at all, it has one no larger than `sqrt(n)`. We only need to test divisors up to `sqrt(n)`:

```
For each i from 2 to sqrt(n):
    if i divides n, return "not prime"
return "prime"
```

For `n = 1,000,000`, this drops the work from one million divisions to about one thousand. That's a thousand-fold speedup, just from one piece of math.

### The 6k ± 1 trick (small extra speedup)

After ruling out 2 and 3, every prime greater than 3 has the form `6k - 1` or `6k + 1` for some integer `k ≥ 1`. The reason: any integer falls into one of six residue classes modulo 6 — `6k`, `6k+1`, `6k+2`, `6k+3`, `6k+4`, `6k+5`. Of those, `6k`, `6k+2`, `6k+4` are divisible by 2, and `6k+3` is divisible by 3. That leaves only `6k+1` and `6k+5` (which is `6k-1` shifted) as candidates.

So after checking 2 and 3, we can skip every multiple of 2 and 3 by stepping through `5, 7, 11, 13, 17, 19, 23, 25, ...` — that's `+2, +4, +2, +4, ...` from 5 onward. This roughly cuts the work by another factor of 3 compared to "check all odd numbers."

```
- Trial division by 2..n-1:           O(n)
- Trial division by 2..sqrt(n):       O(sqrt(n))
- 6k ± 1 trial division:              O(sqrt(n) / 3)  — same big-O, smaller constant
```

We'll use the sqrt(n) version with the 6k ± 1 step.

## Pseudocode

```
// Naive primality test — try every divisor
FUNCTION isPrimeNaive(n)
    IF n < 2
        RETURN false
    FOR i ← 2 TO n - 1
        IF n mod i = 0
            RETURN false
    RETURN true

// sqrt(n) primality test — only try up to the square root
FUNCTION isPrimeSqrt(n)
    IF n < 2
        RETURN false
    FOR i ← 2 TO floor(sqrt(n))
        IF n mod i = 0
            RETURN false
    RETURN true

// 6k ± 1 primality test
FUNCTION isPrime(n)
    IF n < 2
        RETURN false
    IF n = 2 OR n = 3
        RETURN true
    IF n mod 2 = 0 OR n mod 3 = 0
        RETURN false
    SET i ← 5
    WHILE i * i ≤ n
        IF n mod i = 0 OR n mod (i + 2) = 0
            RETURN false
        SET i ← i + 6
    RETURN true

// Generate the first count prime numbers
FUNCTION firstPrimes(count)
    SET primes ← empty list
    SET candidate ← 2
    WHILE length(primes) < count
        IF isPrime(candidate)
            APPEND candidate TO primes
        SET candidate ← candidate + 1
    RETURN primes
```

Trace of `isPrime(29)`:

- `n = 29`. Not less than 2. Not 2 or 3. `29 % 2 = 1` (not divisible). `29 % 3 = 2` (not divisible).
- Loop: `i = 5`. Check `i * i = 25 ≤ 29`? Yes.
  - `29 % 5 = 4` (no). `29 % 7 = 1` (no).
- Increment: `i = 11`. Check `121 ≤ 29`? No. Exit loop.
- Return true. 29 is prime.

Trace of `isPrime(91)` (a sneaky composite):

- `91 % 2 = 1`, `91 % 3 = 1`. Continue.
- `i = 5`. `25 ≤ 91`. `91 % 5 = 1`, `91 % 7 = 0`. Found a divisor — return false.

So 91 = 7 * 13. Beginners often think 91 is prime because it doesn't "look composite." That's exactly why we need the algorithm.

## JavaScript Implementation

```javascript
// primality.js — primality tests and prime generation

// === NAIVE: trial division up to n - 1 ===

function isPrimeNaive(n) {
    if (n < 2) return false;
    for (let i = 2; i < n; i++) {
        if (n % i === 0) return false;
    }
    return true;
}

// === BETTER: trial division up to sqrt(n) ===

function isPrimeSqrt(n) {
    if (n < 2) return false;
    // i * i <= n is the same as i <= sqrt(n) but avoids floating-point math
    for (let i = 2; i * i <= n; i++) {
        if (n % i === 0) return false;
    }
    return true;
}

// === FAST: 6k ± 1 trial division ===

function isPrime(n) {
    if (n < 2) return false;
    if (n === 2 || n === 3) return true;
    if (n % 2 === 0 || n % 3 === 0) return false;

    let i = 5;
    while (i * i <= n) {
        // Check 6k - 1 and 6k + 1 (i and i + 2)
        if (n % i === 0 || n % (i + 2) === 0) return false;
        i += 6;
    }
    return true;
}

console.log("=== isPrime checks ===");
const tests = [1, 2, 3, 4, 5, 9, 11, 15, 17, 25, 29, 91, 97, 100];
for (const n of tests) {
    console.log(`isPrime(${n}):`, isPrime(n));
}

// === Generate the first N primes ===

function firstPrimes(count) {
    const primes = [];
    let candidate = 2;
    while (primes.length < count) {
        if (isPrime(candidate)) {
            primes.push(candidate);
        }
        candidate++;
    }
    return primes;
}

console.log("\n=== First 20 primes ===");
console.log(firstPrimes(20));

// === Primes in a range ===

function primesInRange(low, high) {
    const result = [];
    for (let n = low; n <= high; n++) {
        if (isPrime(n)) result.push(n);
    }
    return result;
}

console.log("\n=== Primes between 50 and 100 ===");
console.log(primesInRange(50, 100));

// === Counting primes up to N ===

function countPrimes(n) {
    let count = 0;
    for (let i = 2; i <= n; i++) {
        if (isPrime(i)) count++;
    }
    return count;
}

console.log("\n=== Prime counts ===");
console.log("Primes up to 10:", countPrimes(10));     // 4
console.log("Primes up to 100:", countPrimes(100));   // 25
console.log("Primes up to 1000:", countPrimes(1000)); // 168

// === Sanity check: all three versions agree ===

console.log("\n=== Cross-check naive vs sqrt vs 6k±1 ===");
for (let n = 0; n <= 50; n++) {
    const a = isPrimeNaive(n);
    const b = isPrimeSqrt(n);
    const c = isPrime(n);
    if (a !== b || b !== c) {
        console.log(`DISAGREEMENT at ${n}: naive=${a}, sqrt=${b}, fast=${c}`);
    }
}
console.log("All three versions agree for n = 0..50");

// Expected output:
// === isPrime checks ===
// isPrime(1): false
// isPrime(2): true
// isPrime(3): true
// isPrime(4): false
// isPrime(5): true
// isPrime(9): false
// isPrime(11): true
// isPrime(15): false
// isPrime(17): true
// isPrime(25): false
// isPrime(29): true
// isPrime(91): false
// isPrime(97): true
// isPrime(100): false
// === First 20 primes ===
// [
//    2,  3,  5,  7, 11, 13, 17, 19,
//   23, 29, 31, 37, 41, 43, 47, 53,
//   59, 61, 67, 71
// ]
// === Primes between 50 and 100 ===
// [
//   53, 59, 61, 67,
//   71, 73, 79, 83,
//   89, 97
// ]
// === Prime counts ===
// Primes up to 10: 4
// Primes up to 100: 25
// Primes up to 1000: 168
// === Cross-check naive vs sqrt vs 6k±1 ===
// All three versions agree for n = 0..50
```

## C99 Implementation

```c
/* primality.c — primality tests and prime generation */
/* Compile: gcc -std=c99 -Wall primality.c -o primality */

#include <stdio.h>
#include <stdbool.h>

/* === NAIVE: trial division up to n - 1 === */

bool isPrimeNaive(long n) {
    if (n < 2) return false;
    for (long i = 2; i < n; i++) {
        if (n % i == 0) return false;
    }
    return true;
}

/* === BETTER: trial division up to sqrt(n) ===
 * We compare i * i <= n instead of i <= sqrt(n). This avoids a floating-
 * point sqrt call and any rounding error around the boundary.
 */

bool isPrimeSqrt(long n) {
    if (n < 2) return false;
    for (long i = 2; i * i <= n; i++) {
        if (n % i == 0) return false;
    }
    return true;
}

/* === FAST: 6k ± 1 trial division === */

bool isPrime(long n) {
    if (n < 2) return false;
    if (n == 2 || n == 3) return true;
    if (n % 2 == 0 || n % 3 == 0) return false;

    long i = 5;
    while (i * i <= n) {
        if (n % i == 0 || n % (i + 2) == 0) return false;
        i += 6;
    }
    return true;
}

/* === Fill an array with the first count primes === */

void firstPrimes(int count, long primes[]) {
    int found = 0;
    long candidate = 2;
    while (found < count) {
        if (isPrime(candidate)) {
            primes[found++] = candidate;
        }
        candidate++;
    }
}

/* === Count primes up to n === */

int countPrimes(long n) {
    int count = 0;
    for (long i = 2; i <= n; i++) {
        if (isPrime(i)) count++;
    }
    return count;
}

void printLongArray(long arr[], int length) {
    printf("[");
    for (int i = 0; i < length; i++) {
        printf("%ld", arr[i]);
        if (i < length - 1) printf(", ");
    }
    printf("]\n");
}

int main(void) {
    printf("=== isPrime checks ===\n");
    long tests[] = {1, 2, 3, 4, 5, 9, 11, 15, 17, 25, 29, 91, 97, 100};
    int testCount = sizeof(tests) / sizeof(tests[0]);
    for (int i = 0; i < testCount; i++) {
        printf("isPrime(%ld): %s\n", tests[i], isPrime(tests[i]) ? "true" : "false");
    }

    printf("\n=== First 20 primes ===\n");
    long primes[20];
    firstPrimes(20, primes);
    printLongArray(primes, 20);

    printf("\n=== Primes between 50 and 100 ===\n");
    long range[50];
    int rangeCount = 0;
    for (long n = 50; n <= 100; n++) {
        if (isPrime(n)) range[rangeCount++] = n;
    }
    printLongArray(range, rangeCount);

    printf("\n=== Prime counts ===\n");
    printf("Primes up to 10:   %d\n", countPrimes(10));
    printf("Primes up to 100:  %d\n", countPrimes(100));
    printf("Primes up to 1000: %d\n", countPrimes(1000));

    printf("\n=== Cross-check naive vs sqrt vs 6k+/-1 ===\n");
    bool agree = true;
    for (long n = 0; n <= 50; n++) {
        bool a = isPrimeNaive(n);
        bool b = isPrimeSqrt(n);
        bool c = isPrime(n);
        if (a != b || b != c) {
            printf("DISAGREEMENT at %ld\n", n);
            agree = false;
        }
    }
    if (agree) printf("All three versions agree for n = 0..50\n");

    return 0;
}

/* Expected output:
=== isPrime checks ===
isPrime(1): false
isPrime(2): true
isPrime(3): true
isPrime(4): false
isPrime(5): true
isPrime(9): false
isPrime(11): true
isPrime(15): false
isPrime(17): true
isPrime(25): false
isPrime(29): true
isPrime(91): false
isPrime(97): true
isPrime(100): false
=== First 20 primes ===
[2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71]
=== Primes between 50 and 100 ===
[53, 59, 61, 67, 71, 73, 79, 83, 89, 97]
=== Prime counts ===
Primes up to 10:   4
Primes up to 100:  25
Primes up to 1000: 168
=== Cross-check naive vs sqrt vs 6k+/-1 ===
All three versions agree for n = 0..50
*/
```

## Explanation

### Why `i * i <= n` instead of `i <= sqrt(n)`?

Both express the same condition, but `i * i <= n` is preferable for two reasons:

1. **No floating-point.** `Math.sqrt` and the C `sqrt` function return floats, which can be slightly off due to rounding. For `n = 25`, `sqrt(n)` might come back as `4.999999...` or `5.000001`, and a sloppy comparison can miss the divisor `5` (which is exactly the boundary case for perfect squares).
2. **Speed.** Integer multiplication is faster than computing a square root.

The trade-off: `i * i` can overflow when `i` is huge. For 64-bit `long`, `i * i` is safe as long as `i < 2^31`, which means `n < 2^62` — large enough for almost all practical inputs.

### Walking through `isPrime(29)`

- `n = 29`. Not less than 2. Not 2 or 3. `29 % 2 != 0`. `29 % 3 != 0`. So we enter the main loop.
- `i = 5`. `5 * 5 = 25 ≤ 29`. Check `29 % 5 = 4` (nope) and `29 % 7 = 1` (nope). Increment `i` to 11.
- `i = 11`. `11 * 11 = 121 > 29`. Exit loop. Return `true`.

Only 4 modulo operations to confirm 29 is prime. Compare to `isPrimeNaive(29)` which would do 27 modulo operations.

### Walking through `firstPrimes(5)`

We loop through candidates starting at 2, calling `isPrime` on each:

| Candidate | isPrime? | primes so far |
|-----------|----------|---------------|
| 2         | yes      | [2]           |
| 3         | yes      | [2, 3]        |
| 4         | no       | [2, 3]        |
| 5         | yes      | [2, 3, 5]     |
| 6         | no       | [2, 3, 5]     |
| 7         | yes      | [2, 3, 5, 7]  |
| 8         | no       | [2, 3, 5, 7]  |
| 9         | no       | [2, 3, 5, 7]  |
| 10        | no       | [2, 3, 5, 7]  |
| 11        | yes      | [2, 3, 5, 7, 11] |

Stop. Return `[2, 3, 5, 7, 11]`.

### Complexity analysis

| Function | Time | Space |
|----------|------|-------|
| `isPrimeNaive(n)` | O(n) — try every divisor | O(1) |
| `isPrimeSqrt(n)`  | O(sqrt(n)) — try up to square root | O(1) |
| `isPrime(n)` (6k±1) | O(sqrt(n)) — same big-O, ~3x smaller constant | O(1) |
| `firstPrimes(k)`   | O(k * sqrt(p_k)) where p_k is the k-th prime | O(k) for output |
| `countPrimes(n)`   | O(n * sqrt(n)) — test every number up to n | O(1) |

`countPrimes(1000)` does 1000 primality tests, each up to `sqrt(1000) ≈ 32` operations — so around 32,000 modulo operations. That's still fast on modern hardware. But if you needed primes up to a million, you'd want a smarter algorithm, which is exactly the topic of the next tutorial.

## Caution

**`n < 2` is not prime.** Make this the very first check. The numbers 0, 1, and negatives are all not prime. Forgetting this and starting your loop at `i = 2` returns `true` for `n = 1` because the loop never runs.

**The boundary at perfect squares.** For `n = 25`, your loop must include `i = 5`. With `i * i <= n` (25 ≤ 25), it does. With `i < sqrt(n)` it might not, depending on how your language rounds. Always use `i * i <= n` to be safe.

**The 6k ± 1 trick still needs the sqrt bound.** Don't write `while (i + 2 <= n)` instead of `while (i * i <= n)` — that's the slow version with a fancy step. The whole point of the optimisation is the square root cutoff.

**Big numbers need bigger types.** `int` in C tops out at about 2.1 billion. If you're testing numbers near or above this, use `long` or `long long`. In JavaScript, regular numbers are exact integers only up to `2^53 - 1`. For larger inputs, use `BigInt` (we'll meet it in the next tutorial).

**Trial division is not the fastest test for huge numbers.** For numbers with hundreds of digits, professional algorithms (Miller-Rabin, AKS) are needed. Trial division is fine for numbers up to about 10^12 or so on a fast machine.

## Tips

- **Memorise the first ten primes:** 2, 3, 5, 7, 11, 13, 17, 19, 23, 29. Recognising them at a glance saves time on contests and reading code.
- **Watch for "looks prime but isn't" numbers:** 51 = 3 * 17, 91 = 7 * 13, 119 = 7 * 17. The 6k ± 1 form (`51 = 6*9 - 3`... wait, no, 51 = 6*8 + 3, so it's a multiple of 3 anyway. But 91 = 6*15 + 1 — passes the 6k ± 1 filter but is composite.) The filter narrows candidates; it doesn't decide primality on its own.
- **For "is `n` prime?" with `n` up to about 10^12, the sqrt method is fine.** For "list all primes up to `n`," the next tutorial's sieve is dramatically faster.
- **Recursion isn't useful here.** Trial division is a clean iterative loop. If you've heard that "every algorithm has a recursive form" — true, but for primality the recursive form just adds overhead. We'll meet recursion properly in Phase 08.
- **Primality tests are a gateway to factorisation.** Once you can ask "is `n` prime?" you can also ask "what are `n`'s prime factors?" — extend the `isPrime` loop to record divisors instead of returning early.

## Practice Exercises

**Exercise 1 — Prime factorisation**
Write a function `primeFactors(n)` that returns an array of `n`'s prime factors, with repetition. Example: `primeFactors(60)` → `[2, 2, 3, 5]` (because `60 = 2 * 2 * 3 * 5`). Hint: divide out each prime as many times as possible before moving on. Use a loop similar to `isPrime` but record divisors. Implement in both JS and C99.

**Exercise 2 — Twin primes**
Two primes are **twin primes** if they differ by 2 (like 11 and 13, or 17 and 19). Write a function `twinPrimesUpTo(n)` that returns all twin prime pairs with both members at most `n`. Example: `twinPrimesUpTo(20)` → `[[3, 5], [5, 7], [11, 13], [17, 19]]`. Implement in both languages.

**Exercise 3 — Goldbach check**
Goldbach's conjecture says every even integer greater than 2 can be written as the sum of two primes. Write a function `goldbach(n)` that, for an even `n > 2`, returns one such pair `[p, q]` with `p + q = n` and both prime. Example: `goldbach(10)` → `[3, 7]` (or `[5, 5]`). Walk `p` from 2 upward, and check whether `n - p` is also prime. Implement in both languages and verify on the first 20 even numbers.
