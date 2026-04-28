---
id: modular-arithmetic-and-fast-exponentiation
phase: 6
phase_title: Math for DSA
sequence: 4
title: Modular Arithmetic and Fast Exponentiation
hints:
  - You can take a mod whenever you like during a sum or product, the result is the same
  - Squaring an exponent halves it — that's the trick that turns a^b mod m from O(b) to O(log b)
---

## Description

Computers store integers in fixed-width slots. A 32-bit `int` tops out at about 2.1 billion. A 64-bit `long long` tops out at about 9.2 * 10^18. That sounds enormous, but DSA problems can blow past it easily: `2^100` has 31 digits, `100!` has 158 digits, and `(10^9)^2 = 10^18` already nudges the 64-bit ceiling.

The standard fix is to **work modulo some chosen number `m`**. Instead of asking "what is `a^b`?" we ask "what is `a^b mod m`?" — the remainder when `a^b` is divided by `m`. The answer fits in a regular integer (because remainders are smaller than `m`), even when the true value would be astronomical.

In competitive programming and many algorithms problems, you'll see the magic constant **`m = 10^9 + 7`** (one more than a billion). It's a prime, it's just under `2^30`, and it's been adopted as a kind of standard. Whenever a problem says "return the answer modulo `10^9 + 7`," it's telling you "the real answer is huge — just give us its remainder."

### Why does taking `mod` along the way work?

Modular arithmetic has two friendly identities:

```
(a + b) mod m  =  ((a mod m) + (b mod m)) mod m
(a * b) mod m  =  ((a mod m) * (b mod m)) mod m
```

In plain English: **you can take the mod at any point during a sum or product without changing the final answer.** This is huge — it means you never need to hold a giant intermediate value. As long as you mod after each operation, every running value stays below `m`.

Quick check: pretend `m = 10`.
- `(7 + 8) mod 10 = 15 mod 10 = 5`. Compare: `(7 mod 10 + 8 mod 10) mod 10 = (7 + 8) mod 10 = 5`. Same.
- `(7 * 8) mod 10 = 56 mod 10 = 6`. Compare: `(7 mod 10 * 8 mod 10) mod 10 = (7 * 8) mod 10 = 6`. Same.

Subtraction is almost the same, with one twist: `(a - b) mod m` can come out negative if `a mod m < b mod m`. The fix is to add `m` first: `((a - b) mod m + m) mod m`. We won't dwell on subtraction here, just be aware of it.

### Where modular arithmetic shows up

- **Hash functions** — hash the string, take mod table size, get a bucket index (Phase 09).
- **Cyclic structures** — circular buffers, ring queues, days-of-the-week math.
- **Cryptography** — RSA, Diffie-Hellman, and modern signature schemes are pure modular arithmetic.
- **Dynamic programming with huge counts** — "count the number of paths in this graph" can produce numbers larger than 64 bits, so the problem asks for the answer mod `10^9 + 7`.

### Computing `a^b mod m` — naively

Suppose we want `a^b mod m`. The obvious way:

```
result ← 1
for i from 1 to b:
    result ← (result * a) mod m
```

This is O(b). For `b = 10^18`, that's way too slow. Worse, even if you don't use mod, computing `a^b` directly overflows almost instantly: `2^64` already overflows 64-bit unsigned, so a loop multiplying without mod quickly produces nonsense.

### Fast exponentiation (binary exponentiation)

Here's the trick. Notice:

```
a^10  =  (a^5)^2
a^11  =  (a^10) * a  =  ((a^5)^2) * a
```

Squaring doubles the exponent. So if we keep squaring `a` and reading off the bits of the exponent, we can build `a^b` in only `log2(b)` multiplications.

For `b = 13`, in binary that's `1101`. Read bits from least significant to most:

| Bit position | Value at this position | Bit | If bit = 1, multiply result by |
|--------------|------------------------|-----|-------------------------------|
| 0            | a                      | 1   | a                             |
| 1            | a^2                    | 0   | (skip)                        |
| 2            | a^4                    | 1   | a^4                           |
| 3            | a^8                    | 1   | a^8                           |

Multiplying the contributions: `a * a^4 * a^8 = a^(1+4+8) = a^13`. Exactly what we wanted.

This is **binary exponentiation**, also called **fast exponentiation** or **exponentiation by squaring**. It runs in O(log b) multiplications. Combined with `mod m` after each multiplication, it computes `a^b mod m` quickly without overflow.

Take a moment to connect this to Phase 05 (Bit Manipulation): we're literally walking through the bits of `b`, deciding what to multiply based on whether each bit is 0 or 1. Exactly the kind of thing bitwise operators were built for.

### One more overflow trap

When `a` and `b` can be close to `m ≈ 10^9`, the product `a * b` can hit about `10^18`, which fits in `long long` (max ~9.2 * 10^18) but not in 32-bit `int`. So in C99 we use `long long` (or `uint64_t`). In JavaScript, regular numbers are exact only up to `2^53 - 1 ≈ 9 * 10^15`, which **isn't quite enough** for products of two near-`10^9` values. The safe choice in JS is `BigInt`, which has arbitrary precision but is a bit slower.

## Pseudocode

```
// Modular addition
FUNCTION modAdd(a, b, m)
    RETURN ((a mod m) + (b mod m)) mod m

// Modular multiplication
FUNCTION modMul(a, b, m)
    RETURN ((a mod m) * (b mod m)) mod m

// Modular subtraction (handles negatives)
FUNCTION modSub(a, b, m)
    RETURN (((a - b) mod m) + m) mod m

// Naive exponentiation — O(b)
FUNCTION powModNaive(a, b, m)
    SET result ← 1
    FOR i ← 1 TO b
        SET result ← (result * a) mod m
    RETURN result

// Fast (binary) exponentiation — O(log b)
FUNCTION powMod(a, b, m)
    IF m = 1
        RETURN 0
    SET result ← 1
    SET base ← a mod m
    WHILE b > 0
        IF b mod 2 = 1
            SET result ← (result * base) mod m
        SET base ← (base * base) mod m
        SET b ← b shifted right by 1     // halve b, ignore the bit we just used
    RETURN result
```

Trace of `powMod(3, 13, 1000)`:

Start: `result = 1`, `base = 3`, `b = 13` (binary `1101`).

| Iteration | b      | b in binary | b odd? | result before | base before | result after | base after | b after |
|-----------|--------|-------------|--------|---------------|-------------|--------------|------------|---------|
| 1         | 13     | 1101        | yes    | 1             | 3           | 3            | 9          | 6       |
| 2         | 6      | 110         | no     | 3             | 9           | 3            | 81         | 3       |
| 3         | 3      | 11          | yes    | 3             | 81          | 243          | 6561 → 561 | 1       |
| 4         | 1      | 1           | yes    | 243           | 561         | 136323 → 323 | (don't care)| 0       |

Loop ends (b = 0). Return `323`.

Check: `3^13 = 1,594,323`. `1,594,323 mod 1000 = 323`. Correct.

## JavaScript Implementation

```javascript
// modular.js — modular arithmetic and fast exponentiation

// === Modular addition / multiplication ===
// For inputs that fit in regular JS numbers (< 2^26 or so for products),
// these are fine. For inputs near 10^9, switch to the BigInt versions
// below to avoid silent precision loss.

function modAdd(a, b, m) {
    return ((a % m) + (b % m)) % m;
}

function modMul(a, b, m) {
    return ((a % m) * (b % m)) % m;
}

function modSub(a, b, m) {
    // The +m handles the case where a%m < b%m and the difference is negative
    return (((a - b) % m) + m) % m;
}

console.log("=== Modular basics (m = 1000) ===");
console.log("modAdd(987, 654, 1000):", modAdd(987, 654, 1000));   // 641
console.log("modMul(987, 654, 1000):", modMul(987, 654, 1000));   // 498
console.log("modSub(123, 456, 1000):", modSub(123, 456, 1000));   // 667

// === Naive exponentiation — O(b) ===

function powModNaive(a, b, m) {
    let result = 1;
    for (let i = 0; i < b; i++) {
        result = (result * a) % m;
    }
    return result;
}

// === Fast exponentiation — O(log b), iterative ===

function powMod(a, b, m) {
    if (m === 1) return 0;
    let result = 1;
    let base = a % m;
    while (b > 0) {
        // If the current low bit of b is 1, fold base into result
        if (b % 2 === 1) {
            result = (result * base) % m;
        }
        // Square the base — this is "promoting" base from a^k to a^(2k)
        base = (base * base) % m;
        // Shift b right by one — equivalent to integer division by 2
        b = Math.floor(b / 2);
    }
    return result;
}

console.log("\n=== powMod basics ===");
console.log("3^13 mod 1000:", powMod(3, 13, 1000));      // 323
console.log("2^10 mod 1000:", powMod(2, 10, 1000));      // 24  (1024 mod 1000)
console.log("7^0 mod 13:", powMod(7, 0, 13));            // 1
console.log("0^5 mod 13:", powMod(0, 5, 13));            // 0
console.log("5^1 mod 13:", powMod(5, 1, 13));            // 5

// Cross-check: naive vs fast for small inputs
console.log("\n=== Naive vs fast agreement ===");
const m = 100;
let allAgree = true;
for (let a = 0; a <= 10; a++) {
    for (let b = 0; b <= 15; b++) {
        if (powModNaive(a, b, m) !== powMod(a, b, m)) {
            console.log(`Disagree at a=${a}, b=${b}`);
            allAgree = false;
        }
    }
}
console.log("All agree:", allAgree);

// === Why we need fast exponentiation: huge exponents ===

console.log("\n=== 2^60 mod (10^9 + 7) ===");
const MOD = 1_000_000_007;
console.log("powMod(2, 60, MOD):", powMod(2, 60, MOD));
// Naive would loop 2^60 = ~10^18 times — never finishes.

// === BigInt version: safe for a, b near 10^9 ===
//
// Regular JS numbers lose precision above 2^53.
// (10^9) * (10^9) = 10^18, which is past 2^53 ≈ 9 * 10^15.
// Use BigInt when inputs can be large.

function powModBig(a, b, m) {
    a = BigInt(a);
    b = BigInt(b);
    m = BigInt(m);
    if (m === 1n) return 0n;
    let result = 1n;
    let base = a % m;
    while (b > 0n) {
        if (b % 2n === 1n) {
            result = (result * base) % m;
        }
        base = (base * base) % m;
        b = b / 2n;          // BigInt / is integer division
    }
    return result;
}

console.log("\n=== BigInt version: large inputs ===");
const a = 999_999_999n;
const b = 1_000_000_000_000n;       // 10^12
console.log(`(${a})^(${b}) mod (10^9 + 7) =`, powModBig(a, b, 1_000_000_007n));

// === Demo: counting paths modulo a prime ===
//
// Suppose you have a 1-D walk: start at 0, each step goes +1 or -1.
// How many distinct k-step walks are there? It's 2^k.
// Print 2^k mod (10^9 + 7) for several k:

console.log("\n=== 2^k mod (10^9 + 7) ===");
for (const k of [10, 100, 1000, 1_000_000]) {
    console.log(`k = ${k}: ${powMod(2, k, MOD)}`);
}

// Expected output:
// === Modular basics (m = 1000) ===
// modAdd(987, 654, 1000): 641
// modMul(987, 654, 1000): 498
// modSub(123, 456, 1000): 667
// === powMod basics ===
// 3^13 mod 1000: 323
// 2^10 mod 1000: 24
// 7^0 mod 13: 1
// 0^5 mod 13: 0
// 5^1 mod 13: 5
// === Naive vs fast agreement ===
// All agree: true
// === 2^60 mod (10^9 + 7) ===
// powMod(2, 60, MOD): 152921501
// === BigInt version: large inputs ===
// (999999999)^(1000000000000) mod (10^9 + 7) = <some 10-digit BigInt>
// === 2^k mod (10^9 + 7) ===
// k = 10: 1024
// k = 100: 976371285
// k = 1000: 688423210
// k = 1000000: 235042059
```

## C99 Implementation

```c
/* modular.c — modular arithmetic and fast exponentiation */
/* Compile: gcc -std=c99 -Wall modular.c -o modular */

#include <stdio.h>
#include <stdint.h>     /* for uint64_t */

/* === Modular addition / multiplication ===
 *
 * We use uint64_t for products to avoid overflow when a, b are near 10^9.
 * (10^9) * (10^9) = 10^18 fits in uint64_t (max ~1.8 * 10^19) but NOT in
 * uint32_t (max ~4.3 * 10^9).
 */

uint64_t modAdd(uint64_t a, uint64_t b, uint64_t m) {
    return ((a % m) + (b % m)) % m;
}

uint64_t modMul(uint64_t a, uint64_t b, uint64_t m) {
    return ((a % m) * (b % m)) % m;
}

/* Subtraction handles the case where a < b after taking mod */
uint64_t modSub(uint64_t a, uint64_t b, uint64_t m) {
    a %= m;
    b %= m;
    /* If a < b, add m so the result stays non-negative */
    return (a + m - b) % m;
}

/* === Naive exponentiation — O(b) === */

uint64_t powModNaive(uint64_t a, uint64_t b, uint64_t m) {
    uint64_t result = 1;
    for (uint64_t i = 0; i < b; i++) {
        result = (result * a) % m;
    }
    return result;
}

/* === Fast exponentiation — O(log b), iterative ===
 *
 * Reads the bits of b from least significant to most.
 * Maintains base = a^(2^k) mod m for the current bit position k.
 * If bit k is 1, fold base into result.
 */

uint64_t powMod(uint64_t a, uint64_t b, uint64_t m) {
    if (m == 1) return 0;
    uint64_t result = 1;
    uint64_t base = a % m;
    while (b > 0) {
        if (b & 1ULL) {                   /* low bit set? */
            result = (result * base) % m;
        }
        base = (base * base) % m;         /* square */
        b >>= 1;                          /* shift right (halve) */
    }
    return result;
}

int main(void) {
    printf("=== Modular basics (m = 1000) ===\n");
    printf("modAdd(987, 654, 1000): %llu\n",
           (unsigned long long)modAdd(987, 654, 1000));      /* 641 */
    printf("modMul(987, 654, 1000): %llu\n",
           (unsigned long long)modMul(987, 654, 1000));      /* 498 */
    printf("modSub(123, 456, 1000): %llu\n",
           (unsigned long long)modSub(123, 456, 1000));      /* 667 */

    printf("\n=== powMod basics ===\n");
    printf("3^13 mod 1000: %llu\n",
           (unsigned long long)powMod(3, 13, 1000));         /* 323 */
    printf("2^10 mod 1000: %llu\n",
           (unsigned long long)powMod(2, 10, 1000));         /* 24 */
    printf("7^0 mod 13: %llu\n",
           (unsigned long long)powMod(7, 0, 13));            /* 1 */
    printf("0^5 mod 13: %llu\n",
           (unsigned long long)powMod(0, 5, 13));            /* 0 */
    printf("5^1 mod 13: %llu\n",
           (unsigned long long)powMod(5, 1, 13));            /* 5 */

    /* Naive vs fast agreement */
    printf("\n=== Naive vs fast agreement ===\n");
    int allAgree = 1;
    uint64_t m = 100;
    for (uint64_t a = 0; a <= 10; a++) {
        for (uint64_t b = 0; b <= 15; b++) {
            if (powModNaive(a, b, m) != powMod(a, b, m)) {
                printf("Disagree at a=%llu, b=%llu\n",
                       (unsigned long long)a, (unsigned long long)b);
                allAgree = 0;
            }
        }
    }
    printf("All agree: %s\n", allAgree ? "yes" : "no");

    /* Why we need fast exponentiation */
    printf("\n=== 2^60 mod (10^9 + 7) ===\n");
    const uint64_t MOD = 1000000007ULL;
    printf("powMod(2, 60, MOD): %llu\n",
           (unsigned long long)powMod(2, 60, MOD));

    /* Large inputs: a, b near 10^9, exponent up to 10^12 */
    printf("\n=== Large inputs (uint64_t) ===\n");
    printf("999999999^1000000000000 mod (10^9 + 7) = %llu\n",
           (unsigned long long)powMod(999999999ULL, 1000000000000ULL, MOD));

    /* 2^k mod (10^9 + 7) for several k */
    printf("\n=== 2^k mod (10^9 + 7) ===\n");
    uint64_t ks[] = {10, 100, 1000, 1000000};
    for (int i = 0; i < 4; i++) {
        printf("k = %llu: %llu\n",
               (unsigned long long)ks[i],
               (unsigned long long)powMod(2, ks[i], MOD));
    }

    return 0;
}

/* Expected output:
=== Modular basics (m = 1000) ===
modAdd(987, 654, 1000): 641
modMul(987, 654, 1000): 498
modSub(123, 456, 1000): 667
=== powMod basics ===
3^13 mod 1000: 323
2^10 mod 1000: 24
7^0 mod 13: 1
0^5 mod 13: 0
5^1 mod 13: 5
=== Naive vs fast agreement ===
All agree: yes
=== 2^60 mod (10^9 + 7) ===
powMod(2, 60, MOD): 152921501
=== Large inputs (uint64_t) ===
999999999^1000000000000 mod (10^9 + 7) = <some 10-digit value>
=== 2^k mod (10^9 + 7) ===
k = 10: 1024
k = 100: 976371285
k = 1000: 688423210
k = 1000000: 235042059
*/
```

## Explanation

### Walking through `powMod(3, 13, 1000)`

The exponent `13` in binary is `1101`. The bits, from least to most significant, are: 1, 0, 1, 1.

We maintain two variables:

- `base` — equals `a^(2^k) mod m` at iteration `k`. Starts as `a` (which is `a^1 = a^(2^0)`), squares each loop.
- `result` — accumulates the product of `base` whenever the corresponding bit of `b` is 1.

Iteration 1: `b = 13`, lowest bit is 1. Multiply `result` by `base`: `1 * 3 = 3`. Square `base`: `3 * 3 = 9`. Halve `b`: `13 / 2 = 6`.

Iteration 2: `b = 6`, lowest bit is 0. Skip the multiplication. Square `base`: `9 * 9 = 81`. Halve `b`: `6 / 2 = 3`.

Iteration 3: `b = 3`, lowest bit is 1. Multiply: `3 * 81 = 243`. Square `base`: `81 * 81 = 6561 mod 1000 = 561`. Halve `b`: `3 / 2 = 1`.

Iteration 4: `b = 1`, lowest bit is 1. Multiply: `243 * 561 = 136323 mod 1000 = 323`. Square `base` (we won't use it). Halve `b`: `1 / 2 = 0`.

Loop ends. Return `323`. Check: `3^13 = 1,594,323`. `1,594,323 mod 1000 = 323`. Correct.

### Why does this terminate?

`b` halves every iteration (`b >>= 1` in C, `b = Math.floor(b / 2)` in JS). A non-negative integer that halves every step reaches 0 in at most `log2(b) + 1` steps. So the loop runs `O(log b)` times.

### Connection to Phase 05 (Bit Manipulation)

The condition `b & 1` in C tests whether the lowest bit of `b` is 1. The operation `b >>= 1` shifts `b` right by one, dropping that lowest bit. These are exactly the tools you saw in Phase 05 — we're using them here as a clean way to walk through the binary representation of `b`.

In JavaScript we wrote `b % 2 === 1` and `b = Math.floor(b / 2)`, which mean the same thing but avoid 32-bit truncation that JavaScript's bitwise operators force. (JS bitwise ops convert numbers to 32-bit signed integers — that's a problem when `b` is larger than `2^31`.)

### Complexity

| Function | Time | Space |
|----------|------|-------|
| `modAdd`, `modMul`, `modSub` | O(1) | O(1) |
| `powModNaive(a, b, m)`         | O(b) — one multiplication per iteration | O(1) |
| `powMod(a, b, m)`              | O(log b) — exponent halves each iteration | O(1) |

Reasoning for `powMod`: each iteration does one or two modular multiplications (each O(1)) and halves `b`. The number of iterations is `floor(log2(b)) + 1`. So total time is O(log b).

### The overflow story

The three risky multiplications inside `powMod` are:

1. `result * base`
2. `base * base`
3. The implicit final `% m`

Since `result, base < m` after every mod, the products are at most `(m - 1)^2 ≈ m^2`. For `m = 10^9 + 7`, that's about `10^18`, which fits in `uint64_t` (max ~1.8 * 10^19) but doesn't fit in 32-bit `uint32_t` (max ~4.3 * 10^9). That's why we use `uint64_t` (or `long long`) in C and `BigInt` in JavaScript when inputs are this big.

For `m` up to about `2^15 ≈ 32,000`, plain 32-bit ints are safe. For `m` up to about `2^31 ≈ 2 * 10^9`, 64-bit ints are safe. For larger `m`, you need 128-bit math or BigInt-style libraries. Most DSA problems with mod `10^9 + 7` are squarely in the 64-bit regime.

## Caution

**Don't forget the mod after every multiplication.** A single missed mod and your running value blows past `uint64_t` and silently wraps. Every intermediate product must be reduced.

**Beware `0^0`.** Mathematically it's debated, but `powMod(0, 0, m)` in our code returns `1` (the loop runs zero times, leaving `result = 1`). Most languages and contest judges agree on `0^0 = 1` for the convenience of polynomial formulas. If your problem disagrees, special-case it.

**JavaScript number precision.** `(10^9) * (10^9) = 10^18` is past `2^53`, so JS regular numbers lose precision and silently corrupt the answer. If `a` and `b` (the operands of a multiplication, not the exponent) can both reach `10^9`, switch to `BigInt`. Symptoms of silent precision loss: random off-by-one, wrong answers that look almost right.

**Don't use the JavaScript `**` operator for huge exponents.** `2 ** 1000` returns `Infinity`. The point of `powMod` is to never compute the unmod'd value at all.

**`m = 1` is a corner case.** When `m = 1`, every integer is congruent to 0 mod 1. Our code special-cases this with `if (m == 1) return 0;`. Without it, you'd return 1 for `b = 0`, which is wrong (everything is 0 mod 1).

**Negative `b` makes no sense in this version.** `a^(-1) mod m` is the *modular inverse*, a different (and trickier) operation we won't cover here. If `b` could be negative, signal an error rather than letting the loop misbehave.

**Recursive temptation.** The textbook formulation of binary exponentiation is recursive: `pow(a, b) = pow(a, b/2)^2` if `b` even, or `a * pow(a, b-1)` if `b` odd. We're sticking to the iterative form because we haven't covered recursion yet — you'll see the recursive version naturally in Phase 08.

## Tips

- **`m = 10^9 + 7` is the most common modulus in problem sets.** It's prime, so it plays nicely with division (via modular inverse, in later tutorials). Memorise it.
- **Test against `Math.pow` (or pen and paper) for small exponents.** `powMod(2, 10, 10000) = 1024`. If yours disagrees, the bug is local and findable.
- **Fast exponentiation generalises.** Replace "multiply" with any associative operation and you have a way to apply it `b` times in `O(log b)` steps. We'll use this trick later for matrix exponentiation, applying graph transitions, and computing Fibonacci numbers in `O(log n)`.
- **The mod can hide bugs.** Two wrong values can collide on the same residue and look right. Always test with `m` large enough that collisions are unlikely (`10^9 + 7` is fine), and verify against a slow reference implementation on small inputs.
- **`uint64_t` vs `long long`.** Both are 64-bit on every modern platform you'll meet. We used `uint64_t` for clarity (it's exactly 64 bits unsigned, by the C standard). `unsigned long long` is also fine. Just don't mix signed and unsigned without thinking.
- **You'll see modular arithmetic again** in hash tables (Phase 09), in cycle detection algorithms, and as the bedrock of cryptographic protocols.

## Practice Exercises

**Exercise 1 — Last digits of huge powers**
The last `k` decimal digits of an integer `x` are just `x mod 10^k`. Write a function `lastKDigits(a, b, k)` that returns the last `k` decimal digits of `a^b`, using `powMod(a, b, 10^k)`. Test: last 3 digits of `7^100` (should be `001`), last 5 digits of `2^50` (should be `25088`). Note your `m = 10^k` must fit in your integer type — for `k = 9` you need 64-bit. Implement in both JS (with `BigInt`) and C99.

**Exercise 2 — Sum of `i^k mod m` for i = 1..n**
Given `n`, `k`, `m`, compute `(1^k + 2^k + 3^k + ... + n^k) mod m`. Use `powMod` for each term and `modAdd` to accumulate. Test: for `n = 5, k = 2, m = 1000`, the sum is `1 + 4 + 9 + 16 + 25 = 55`. Then time it for `n = 10^6, k = 50, m = 10^9 + 7` — should still be fast because each `powMod(i, 50, m)` is O(log 50) = constant. Implement in both languages.

**Exercise 3 — Counting binary strings without "11"**
Let `f(n)` be the number of binary strings of length `n` that contain no two consecutive 1s. (For `n = 1`: `0, 1` → 2. For `n = 2`: `00, 01, 10` → 3. For `n = 3`: 5. For `n = 4`: 8. These are Fibonacci numbers!) Compute `f(10^6) mod (10^9 + 7)` using a simple iterative loop with `modAdd` (no recursion). Then verify the small values agree with the list above. Implement in both languages.
