---
id: sieve-of-eratosthenes
phase: 6
phase_title: Math for DSA
sequence: 3
title: Sieve of Eratosthenes
hints:
  - Instead of asking "is each number prime?" we mark off all the multiples of every prime we find
  - Trade memory for time — a boolean array of size n+1 lets you find every prime up to n very fast
---

## Description

In the last tutorial we tested numbers one at a time. That's fine for "is 97 prime?" but it's painful for "list every prime up to a million." We'd call `isPrime` a million times, each call doing up to `sqrt(n)` work — about 30 billion modulo operations all together. There's a much better way, and it's been around for over 2200 years.

The **Sieve of Eratosthenes** is named after Eratosthenes of Cyrene, a Greek mathematician who came up with it around 240 BCE. The idea is beautiful: instead of *checking* each number for primality, we **mark** every composite number, leaving only primes unmarked.

### The classroom version

Imagine writing the numbers 2 to 30 on a whiteboard:

```
2  3  4  5  6  7  8  9  10  11  12  13  14  15
16  17  18  19  20  21  22  23  24  25  26  27  28  29  30
```

Now the rules:

1. Find the smallest unmarked number — that's a prime. Circle it.
2. Cross out every multiple of that prime (other than itself).
3. Repeat.

Step 1: smallest unmarked is **2**. Circle it. Cross out 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30.

Step 2: smallest unmarked is **3**. Circle it. Cross out 6 (already gone), 9, 12 (gone), 15, 18 (gone), 21, 24 (gone), 27, 30 (gone). New crossouts: 9, 15, 21, 27.

Step 3: smallest unmarked is **5**. Circle it. Cross out 10, 15, 20, 25, 30 — most already gone. New: 25.

Step 4: smallest unmarked is **7**. Circle it. Cross out 14, 21, 28 — already gone. Nothing new!

At this point we can actually stop. Why? `7 * 7 = 49 > 30`. Any composite in our range that has 7 as its smallest prime factor would have to be at least `7 * 7 = 49`, which is past our range. So every composite ≤ 30 has already been crossed out by 2, 3, or 5.

Whatever's left uncrossed is prime: 2, 3, 5, 7, 11, 13, 17, 19, 23, 29.

### The big idea

We never asked "is 91 prime?" We asked "what are the multiples of 7?" — which is just addition. That's the trick: identifying composites is much cheaper than identifying primes, because composites broadcast themselves as multiples.

### Why is this fast?

For each prime `p`, we cross off `n / p` multiples. Adding those up over all primes up to `sqrt(n)` gives a total of about `n * (1/2 + 1/3 + 1/5 + 1/7 + ...)`. That sum is known to grow like `log log n` — extraordinarily slowly. The total work is therefore **O(n log log n)**, which is "almost linear" in `n`.

For `n = 1,000,000`:

- **Repeated primality testing:** about `n * sqrt(n) ≈ 10^9` operations.
- **Sieve of Eratosthenes:** about `n * log(log(n)) ≈ 3 * 10^6` operations.

That's roughly a 300x speedup. The sieve is the right tool whenever you want every prime up to some bound.

### The cost: memory

The price for this speed is space. We need a boolean array (or bit array) of size `n + 1` to remember which numbers are marked. That's O(n) space — fine for `n = 10^7`, but for `n = 10^12` you can't fit the array in memory and you need fancier techniques (segmented sieve). For everyday DSA problems, the regular sieve is plenty.

## Pseudocode

```
// Sieve of Eratosthenes — find all primes up to n
FUNCTION sieve(n)
    IF n < 2
        RETURN empty list
    SET isComposite ← array of size n + 1, all values false
    // We'll treat true = composite, false = (so far) possibly prime
    // Index 0 and 1 aren't prime, but we'll skip them when collecting

    FOR i ← 2 TO floor(sqrt(n))
        IF isComposite[i] = false
            // i is prime — mark its multiples starting from i*i
            FOR j ← i * i TO n STEP i
                SET isComposite[j] ← true

    SET primes ← empty list
    FOR i ← 2 TO n
        IF isComposite[i] = false
            APPEND i TO primes
    RETURN primes
```

Trace of `sieve(30)`:

Start: `isComposite[0..30]` all false.

- `i = 2`: not composite. Mark 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30 as composite.
- `i = 3`: not composite. Mark 9, 12, 15, 18, 21, 24, 27, 30 — some already marked, doesn't matter.
- `i = 4`: composite (marked by 2). Skip.
- `i = 5`: not composite. `5 * 5 = 25`. Mark 25, 30. (Stops at 30.)
- `i = 6`: composite. Skip. We've reached `i * i = 36 > 30`, so the outer loop ends.

Collect: indices 2..30 with `isComposite[i] = false`: `[2, 3, 5, 7, 11, 13, 17, 19, 23, 29]`.

### Two clever optimisations in the pseudocode

**Outer loop runs to sqrt(n).** Same reasoning as in the primality test — any composite up to `n` has a factor at most `sqrt(n)`, so once we've sieved by every prime up to `sqrt(n)`, all composites are caught. We could keep going to `n`, but it would just check primes that have no multiples left to mark.

**Inner loop starts at `i * i`, not `2 * i`.** Any multiple `k * i` with `k < i` was already marked when we processed the smaller prime `k`. For example, when `i = 5`, the multiples `2*5, 3*5, 4*5` (10, 15, 20) were marked when we processed 2, 3, and... wait, 4 isn't prime — but 4 = 2*2, so 4*5 = 20 was marked when we did 2. The smallest *new* multiple of 5 is `5 * 5 = 25`. This optimisation cuts the inner work roughly in half.

## JavaScript Implementation

```javascript
// sieve.js — Sieve of Eratosthenes

// === Basic sieve ===

function sieve(n) {
    if (n < 2) return [];

    // isComposite[i] = true means we've found a divisor of i
    // Start with all false; size is n + 1 so index n is valid
    const isComposite = new Array(n + 1).fill(false);

    for (let i = 2; i * i <= n; i++) {
        if (!isComposite[i]) {
            // i is prime — mark multiples starting at i*i
            for (let j = i * i; j <= n; j += i) {
                isComposite[j] = true;
            }
        }
    }

    // Collect: every index >= 2 that's still not composite is prime
    const primes = [];
    for (let i = 2; i <= n; i++) {
        if (!isComposite[i]) primes.push(i);
    }
    return primes;
}

console.log("=== Sieve up to 50 ===");
console.log(sieve(50));
// [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47]

console.log("\n=== Sieve up to 100, count ===");
console.log("Count:", sieve(100).length);    // 25

console.log("\n=== Edge cases ===");
console.log("sieve(0):", sieve(0));    // []
console.log("sieve(1):", sieve(1));    // []
console.log("sieve(2):", sieve(2));    // [2]
console.log("sieve(3):", sieve(3));    // [2, 3]

// === Variant: return the boolean array directly ===
// Useful when you want O(1) primality lookup later

function sieveBoolean(n) {
    const isPrime = new Array(n + 1).fill(true);
    isPrime[0] = false;
    isPrime[1] = false;

    for (let i = 2; i * i <= n; i++) {
        if (isPrime[i]) {
            for (let j = i * i; j <= n; j += i) {
                isPrime[j] = false;
            }
        }
    }
    return isPrime;
}

const flags = sieveBoolean(30);
console.log("\n=== Boolean sieve up to 30 ===");
for (let i = 0; i <= 30; i++) {
    if (flags[i]) process.stdout.write(i + " ");
}
console.log();
// 2 3 5 7 11 13 17 19 23 29

// === Compare with repeated primality testing ===

function isPrime(n) {
    if (n < 2) return false;
    if (n === 2 || n === 3) return true;
    if (n % 2 === 0 || n % 3 === 0) return false;
    let i = 5;
    while (i * i <= n) {
        if (n % i === 0 || n % (i + 2) === 0) return false;
        i += 6;
    }
    return true;
}

function primesUpToByTesting(n) {
    const primes = [];
    for (let i = 2; i <= n; i++) {
        if (isPrime(i)) primes.push(i);
    }
    return primes;
}

console.log("\n=== Sieve vs trial-division agreement (n = 200) ===");
const a = sieve(200);
const b = primesUpToByTesting(200);
console.log("Same length?", a.length === b.length);
console.log("All match?", a.every((v, i) => v === b[i]));

// === Timing — informal comparison ===

console.log("\n=== Informal timing for n = 200,000 ===");
const N = 200_000;

const t1 = Date.now();
const sievedPrimes = sieve(N);
const t2 = Date.now();
console.log(`sieve(${N}): ${sievedPrimes.length} primes in ${t2 - t1} ms`);

const t3 = Date.now();
const trialPrimes = primesUpToByTesting(N);
const t4 = Date.now();
console.log(`trial division: ${trialPrimes.length} primes in ${t4 - t3} ms`);

// Expected output (timings vary by machine, but sieve should be much faster):
// === Sieve up to 50 ===
// [
//    2,  3,  5,  7, 11, 13,
//   17, 19, 23, 29, 31, 37,
//   41, 43, 47
// ]
// === Sieve up to 100, count ===
// Count: 25
// === Edge cases ===
// sieve(0): []
// sieve(1): []
// sieve(2): [ 2 ]
// sieve(3): [ 2, 3 ]
// === Boolean sieve up to 30 ===
// 2 3 5 7 11 13 17 19 23 29
// === Sieve vs trial-division agreement (n = 200) ===
// Same length? true
// All match? true
// === Informal timing for n = 200,000 ===
// sieve(200000): 17984 primes in <small> ms
// trial division: 17984 primes in <larger> ms
```

## C99 Implementation

```c
/* sieve.c — Sieve of Eratosthenes */
/* Compile: gcc -std=c99 -Wall sieve.c -o sieve */

#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

/* Sieve writes primes into out[] and returns how many it found.
 * out[] must have room for at least the prime-counting estimate;
 * for safety, allocate n+1 entries.
 */

int sieve(long n, long out[]) {
    if (n < 2) return 0;

    /* isComposite[i] = true if i has been found to have a divisor */
    bool *isComposite = calloc(n + 1, sizeof(bool));
    if (!isComposite) {
        fprintf(stderr, "out of memory\n");
        exit(1);
    }
    /* calloc zero-initialises, so all entries start false */

    for (long i = 2; i * i <= n; i++) {
        if (!isComposite[i]) {
            for (long j = i * i; j <= n; j += i) {
                isComposite[j] = true;
            }
        }
    }

    int count = 0;
    for (long i = 2; i <= n; i++) {
        if (!isComposite[i]) {
            out[count++] = i;
        }
    }

    free(isComposite);
    return count;
}

/* Boolean-array variant: caller provides the array */

void sieveBoolean(long n, bool isPrime[]) {
    for (long i = 0; i <= n; i++) isPrime[i] = true;
    isPrime[0] = false;
    if (n >= 1) isPrime[1] = false;

    for (long i = 2; i * i <= n; i++) {
        if (isPrime[i]) {
            for (long j = i * i; j <= n; j += i) {
                isPrime[j] = false;
            }
        }
    }
}

/* === Reference: trial-division version for comparison === */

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

int main(void) {
    /* Allocate a generous output buffer; n+1 always suffices */
    long *primes = malloc((50 + 1) * sizeof(long));
    int count = sieve(50, primes);

    printf("=== Sieve up to 50 ===\n");
    printf("[");
    for (int i = 0; i < count; i++) {
        printf("%ld", primes[i]);
        if (i < count - 1) printf(", ");
    }
    printf("]\n");
    free(primes);

    /* Sieve up to 100, just count */
    long *p100 = malloc((100 + 1) * sizeof(long));
    int c100 = sieve(100, p100);
    printf("\n=== Sieve up to 100, count ===\n");
    printf("Count: %d\n", c100);
    free(p100);

    /* Edge cases */
    printf("\n=== Edge cases ===\n");
    long tiny[10];
    printf("sieve(0): count = %d\n", sieve(0, tiny));    /* 0 */
    printf("sieve(1): count = %d\n", sieve(1, tiny));    /* 0 */
    printf("sieve(2): count = %d (first = %ld)\n",
           sieve(2, tiny), tiny[0]);                     /* 1, 2 */
    printf("sieve(3): count = %d\n", sieve(3, tiny));    /* 2 */

    /* Boolean variant */
    long n = 30;
    bool *flags = malloc((n + 1) * sizeof(bool));
    sieveBoolean(n, flags);
    printf("\n=== Boolean sieve up to 30 ===\n");
    for (long i = 0; i <= n; i++) {
        if (flags[i]) printf("%ld ", i);
    }
    printf("\n");
    free(flags);

    /* Cross-check */
    printf("\n=== Sieve vs trial-division agreement (n = 200) ===\n");
    long *sieved = malloc(201 * sizeof(long));
    int sc = sieve(200, sieved);

    bool agree = true;
    int tc = 0;
    for (long i = 2; i <= 200; i++) {
        if (isPrime(i)) {
            if (tc >= sc || sieved[tc] != i) { agree = false; break; }
            tc++;
        }
    }
    if (tc != sc) agree = false;
    printf("Agree: %s\n", agree ? "yes" : "no");
    free(sieved);

    return 0;
}

/* Expected output:
=== Sieve up to 50 ===
[2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47]
=== Sieve up to 100, count ===
Count: 25
=== Edge cases ===
sieve(0): count = 0
sieve(1): count = 0
sieve(2): count = 1 (first = 2)
sieve(3): count = 2
=== Boolean sieve up to 30 ===
2 3 5 7 11 13 17 19 23 29
=== Sieve vs trial-division agreement (n = 200) ===
Agree: yes
*/
```

## Explanation

### Trace of `sieve(50)`

The outer loop runs while `i * i <= 50`, so `i` goes 2, 3, 4, 5, 6, 7. (At `i = 8`, `64 > 50`, stop.)

| i | isComposite[i] before | Action | Multiples marked |
|---|----------------------|--------|------------------|
| 2 | false                | prime  | 4, 6, 8, 10, 12, ..., 50 |
| 3 | false                | prime  | 9, 12, 15, 18, 21, 24, 27, 30, 33, 36, 39, 42, 45, 48 |
| 4 | true (set by 2)      | skip   | — |
| 5 | false                | prime  | 25, 30, 35, 40, 45, 50 |
| 6 | true (set by 2)      | skip   | — |
| 7 | false                | prime  | 49 |

After the loop, the unmarked indices from 2 to 50 are exactly the primes: 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47.

### Why does the inner loop start at `i * i`?

When we process `i = 5`, the multiples `2*5 = 10`, `3*5 = 15`, `4*5 = 20` were already marked composite earlier:

- `10 = 2 * 5` — marked when `i = 2`.
- `15 = 3 * 5` — marked when `i = 3`.
- `20 = 4 * 5 = 2 * 2 * 5` — marked when `i = 2`.

In general, any multiple `k * i` with `k < i` has a smaller prime factor (namely the smallest prime factor of `k`), which means it was already marked. So we can safely start at `i * i`. This isn't required for correctness — starting at `2 * i` works too, just slower.

### Why does the outer loop stop at `sqrt(n)`?

If `c` is composite and `c ≤ n`, then `c` has a prime factor `p ≤ sqrt(c) ≤ sqrt(n)`. So once we've sieved with every prime `p ≤ sqrt(n)`, every composite up to `n` has been caught. Continuing past `sqrt(n)` is harmless but wasteful — the inner loop wouldn't mark anything new (because `i * i > n` means there's no multiple of `i` in `[i*i, n]`).

### Comparing to repeated primality testing

| Method | Time | Space |
|--------|------|-------|
| Repeated `isPrime` for 2..n | O(n * sqrt(n)) | O(1) extra (output not counted) |
| Sieve of Eratosthenes      | O(n log log n) | O(n) |

For `n = 10^6`:

- Trial division: ~ `10^6 * 10^3 = 10^9` operations.
- Sieve: ~ `10^6 * log log 10^6 ≈ 10^6 * 3 = 3 * 10^6` operations.

The sieve uses more memory but is several hundred times faster. **This is a classic time–space tradeoff** — and it's the right choice almost any time you want every prime in a range.

### Total complexity

- **Time:** O(n log log n). Reasoning: for each prime `p` up to `n`, the inner loop runs `n/p` times. Summing `n/p` over all primes up to `n` gives `n * (1/2 + 1/3 + 1/5 + 1/7 + ...)`. The sum of reciprocals of primes up to `n` is known to grow like `log log n`. So total work is `n * log log n`.
- **Space:** O(n). The boolean array of size `n + 1` dominates. The output list of primes contains roughly `n / ln(n)` entries (the prime-counting function), which is asymptotically smaller than `n`.

For most DSA problems where `n` ≤ 10^7, the sieve is the right answer.

## Caution

**Off-by-one in the array size.** The array must have `n + 1` entries because we use indices `0` through `n`. Allocating `n` entries and writing to `isComposite[n]` is a buffer overflow waiting to happen.

**Don't forget to initialise.** The C version uses `calloc`, which zero-initialises (so all entries start `false`). If you use `malloc`, the memory is uninitialised and your sieve will behave randomly. The JS version uses `.fill(false)` for the same reason.

**Memory grows linearly.** A boolean array of `10^9` entries needs about a gigabyte of RAM (or 125 MB if you pack 8 booleans per byte). For very large `n`, regular sieving runs out of memory; segmented sieves break the range into pieces small enough to fit in cache. That's beyond this tutorial.

**`i * i` can overflow.** For 32-bit `int`, when `i ≥ 46341`, `i * i` overflows. Use `long` (or `long long`) when `n` may be above ~2 billion. Our C99 code already uses `long` for safety.

**Confusing "composite" and "prime" arrays.** Two common conventions exist:
- `isComposite[i] = true` means `i` is composite. `false` means prime (or untested).
- `isPrime[i] = true` means `i` is prime. `false` means composite.

Both are fine. Pick one and stick with it. We used `isComposite` in the basic sieve and `isPrime` in the boolean variant — both shown so you recognise the patterns when you see them in other code.

## Tips

- **The sieve is one of the most cited beautiful algorithms.** Two thousand years old, still optimal up to constant factors. Worth memorising.
- **Cache the sieve when you'll need primality lookups repeatedly.** The boolean-array variant gives O(1) primality checks — much faster than calling `isPrime(n)` each time.
- **For "all primes up to n", sieve. For "is this one specific number prime?", trial division.** The right tool depends on the question.
- **Many problems become easy once you have a sieve.** "How many primes between 100 and 200?" "Sum of all primes below 1000?" "Smallest prime factor of every number up to n?" (Yes, the sieve can produce that as a free side product — see Exercise 3.)
- **Recursion isn't useful here either.** The sieve is a beautifully iterative algorithm with two nested for-loops. Phase 08 will introduce recursion, but the sieve itself doesn't benefit from it.

## Practice Exercises

**Exercise 1 — Sum of primes**
Write a function `sumOfPrimesBelow(n)` that returns the sum of all primes strictly less than `n`. Use the sieve so you don't recompute primality. Test: `sumOfPrimesBelow(10)` → `2 + 3 + 5 + 7 = 17`. `sumOfPrimesBelow(100)` → `1060`. Implement in both JS and C99.

**Exercise 2 — n-th prime**
Write a function `nthPrime(k)` that returns the k-th prime (1-indexed). So `nthPrime(1) = 2`, `nthPrime(6) = 13`, `nthPrime(100) = 541`. The tricky part: how big should your sieve be? Use the bound: the k-th prime is at most `k * (ln k + ln ln k)` for `k ≥ 6`. For small `k`, just use `100`. Implement in both languages.

**Exercise 3 — Smallest prime factor table**
Modify the sieve so that, instead of a boolean array, you fill an integer array `spf[]` where `spf[i]` is the smallest prime factor of `i`. Hint: when you mark `j = i * i, i*i + i, ...` as composite, only set `spf[j] = i` if `spf[j]` hasn't been set yet. Then write a function that uses `spf[]` to factorise any number up to `n` in O(log n) time (much faster than trial division). Test on `60`, `97`, `1024`. Implement in both languages.
