---
id: classic-bit-tricks
phase: 5
phase_title: Bit Manipulation
sequence: 4
title: Classic Bit Tricks — Counting, Power of Two, Single Number
hints:
  - `n & (n - 1)` is the magic that drops the lowest set bit — it's the heart of three different tricks
  - XOR of pairs cancels out, leaving the loner — perfect for finding a unique value among duplicates
---

## Description

You now have all the building blocks: bit patterns, six operators, and the four canonical idioms. This tutorial puts them together into four classic tricks that show up over and over in real algorithms and interview problems:

1. **Counting set bits** with Brian Kernighan's algorithm.
2. **Detecting a power of two** in one expression.
3. **Finding the unique number** in an array where every other number appears twice (XOR all).
4. **Enumerating all subsets** of an n-element set using bitmasks (the trick we'll lean on later for dynamic programming).

These all share a flavor: replace a slow obvious approach with a one-liner that exploits how bits behave.

### The magic identity: `n & (n − 1)` drops the lowest set bit

Subtracting 1 from `n` flips the **lowest 1 bit to 0** and sets every bit below it to 1. AND'ing with the original `n` keeps only the bits that didn't change — i.e., everything *above* that lowest 1, with the lowest 1 itself now turned off.

```
n      = 01011100
n - 1  = 01011011        ← bit 2 (the lowest 1) flipped to 0; bits below became 1
n&(n-1)= 01011000        ← lowest set bit dropped; everything else preserved
```

Why does subtracting 1 work this way? Imagine the lowest 1 bit is at position `k`. Bits below position `k` are all 0. Subtracting 1 borrows down from position `k`: position `k` becomes 0, and every position below it borrows back to 1.

This single identity powers tricks 1, 2, and 3 below.

### Trick 1 — Brian Kernighan's set-bit count

The naive way to count set bits walks every bit position (32 iterations for a 32-bit int). Brian Kernighan noticed that `n & (n − 1)` removes one set bit per step, so you can iterate **once per set bit**, not once per bit position.

```
n          = 0b1011010   (4 set bits)
step 1: n &= n-1 -> 0b1011000 (3 set bits)
step 2: n &= n-1 -> 0b1010000 (2 set bits)
step 3: n &= n-1 -> 0b1000000 (1 set bit)
step 4: n &= n-1 -> 0b0000000 (0 set bits)
4 iterations.  Naive walk-every-bit would have been 32.
```

For sparse values (few 1-bits) this is a big win. For dense values it's the same as the naive count. Worst case is still O(w) where `w` is the bit width; best case (`n = 0`) is O(1).

### Trick 2 — Power of two in one expression

A power of two has *exactly one* bit set. Examples: 1 (`00000001`), 2 (`00000010`), 4 (`00000100`), 8 (`00001000`). For any of these, `n & (n − 1)` is 0 (we just dropped the only set bit).

So:

```
isPowerOfTwo(n) = (n > 0) AND (n & (n - 1) == 0)
```

The `n > 0` guard is necessary because `0 & −1 == 0` would otherwise call 0 a power of two — and zero is not a power of two.

```
n = 8  = 00001000
n-1=7  = 00000111
n&(n-1)= 00000000   ← yes, power of two

n = 6  = 00000110
n-1=5  = 00000101
n&(n-1)= 00000100   ← non-zero, NOT a power of two
```

### Trick 3 — Single number via XOR

Given an array where every value appears exactly twice except for one value that appears once, find the loner.

The naive approach: hash table or sort. Both work but use O(n) extra space or O(n log n) time. There's a beautiful O(n)-time, O(1)-space trick that uses only XOR.

XOR has three properties we'll use:
- `x ^ x = 0` (a value cancels itself)
- `x ^ 0 = x` (zero is the identity)
- XOR is commutative and associative (you can XOR in any order)

If we XOR every element of the array together, the duplicates cancel in pairs and only the loner survives:

```
[4, 1, 2, 1, 2]
4 ^ 1 ^ 2 ^ 1 ^ 2
= 4 ^ (1 ^ 1) ^ (2 ^ 2)        // rearrange — XOR is commutative/associative
= 4 ^ 0 ^ 0
= 4                             ← the unique element
```

One pass through the array, no extra storage.

### Trick 4 — Enumerate all subsets using bitmasks

A set of `n` elements has `2ⁿ` subsets. We can represent each subset as an `n`-bit integer: bit `i` is `1` iff element `i` is in the subset.

```
n = 3 elements: A, B, C
Subset bitmask 000 = {}
Subset bitmask 001 = {A}
Subset bitmask 010 = {B}
Subset bitmask 011 = {A, B}
Subset bitmask 100 = {C}
Subset bitmask 101 = {A, C}
Subset bitmask 110 = {B, C}
Subset bitmask 111 = {A, B, C}
```

To loop through every subset of an `n`-element set, just count from `0` to `2ⁿ − 1`:

```
FOR mask ← 0 TO (1 << n) - 1
    process the subset described by mask
```

Inside the body, you check `mask & (1 << i)` to ask "is element `i` in this subset?"

This pattern is the foundation of an entire family of techniques you'll use again — including representing visited sets in graph search and "bitmask DP," a major dynamic programming technique.

## Pseudocode

```
// Brian Kernighan: count set bits in n
FUNCTION popcount(n)
    SET count ← 0
    WHILE n ≠ 0
        SET n ← n AND (n - 1)        // drop lowest set bit
        SET count ← count + 1
    RETURN count

// Is n a positive power of two?
FUNCTION isPowerOfTwo(n)
    RETURN (n > 0) AND ((n AND (n - 1)) = 0)

// Find the unique value where every other value appears twice
FUNCTION singleNumber(arr)
    SET result ← 0
    FOR each value IN arr
        SET result ← result XOR value
    RETURN result

// Iterate every subset of {0, 1, ..., n-1}
FUNCTION forEachSubset(n)
    FOR mask ← 0 TO (1 << n) - 1
        FOR i ← 0 TO n - 1
            IF (mask AND (1 << i)) ≠ 0
                element i is in this subset
        // ... use the subset ...

// Isolate the lowest set bit (1 << k where k is the lowest 1 in n)
FUNCTION lowestSetBit(n)
    RETURN n AND (-n)            // works on two's-complement integers
```

Trace `popcount(0b1011010)` (= 90):

| Step | n (binary) | n - 1 | n & (n-1) | count |
|------|------------|-------|-----------|-------|
| 1 | 1011010 | 1011001 | 1011000 | 1 |
| 2 | 1011000 | 1010111 | 1010000 | 2 |
| 3 | 1010000 | 1001111 | 1000000 | 3 |
| 4 | 1000000 | 0111111 | 0000000 | 4 |
| End | 0 | — | — | 4 |

Four iterations for four set bits. The naive walk-all-32-positions version would have done 32 iterations regardless.

## JavaScript Implementation

```javascript
// classic-bit-tricks.js — popcount, power of two, single number, subsets

const toBin = (n, w = 8) => (n >>> 0).toString(2).padStart(w, "0");

// === BRIAN KERNIGHAN'S POPCOUNT ===

function popcount(n) {
    // Treat n as unsigned 32-bit
    let value = n >>> 0;
    let count = 0;
    while (value !== 0) {
        value = value & (value - 1);    // drop the lowest set bit
        count++;
    }
    return count;
}

console.log("=== Popcount (Brian Kernighan) ===");
const popSamples = [0, 1, 2, 3, 7, 0b1011010, 255, 0xFFFFFFFF];
for (const n of popSamples) {
    console.log(`popcount(${(n >>> 0).toString().padStart(10)}) = ${popcount(n)}` +
                `  (${toBin(n, 32)})`);
}

// === POWER OF TWO ===

function isPowerOfTwo(n) {
    return n > 0 && (n & (n - 1)) === 0;
}

console.log("\n=== Power of two ===");
for (const n of [0, 1, 2, 3, 4, 5, 8, 9, 16, 31, 32, 1024, 1025]) {
    console.log(`isPowerOfTwo(${String(n).padStart(4)}) = ${isPowerOfTwo(n)}`);
}

// === SINGLE NUMBER (XOR all) ===

function singleNumber(arr) {
    let result = 0;
    for (const x of arr) result ^= x;
    return result;
}

console.log("\n=== Single number ===");
console.log("singleNumber([4, 1, 2, 1, 2])         =", singleNumber([4, 1, 2, 1, 2]));
console.log("singleNumber([7, 7, 7, 7, 9])         =", singleNumber([7, 7, 7, 7, 9]));
// Pairs: every other element appears twice. The unique one is the answer.
console.log("singleNumber([3, 5, 4, 3, 5])         =", singleNumber([3, 5, 4, 3, 5]));
console.log("singleNumber([42])                    =", singleNumber([42]));
// XOR is order-independent — same answer for any permutation
console.log("singleNumber([1, 2, 3, 1, 2])         =", singleNumber([1, 2, 3, 1, 2]));
console.log("singleNumber([2, 1, 2, 3, 1])         =", singleNumber([2, 1, 2, 3, 1]));

// === ENUMERATE ALL SUBSETS ===

function forEachSubset(elements, callback) {
    const n = elements.length;
    const total = 1 << n;
    for (let mask = 0; mask < total; mask++) {
        const subset = [];
        for (let i = 0; i < n; i++) {
            if ((mask >> i) & 1) subset.push(elements[i]);
        }
        callback(mask, subset);
    }
}

console.log("\n=== All subsets of {A, B, C} ===");
forEachSubset(["A", "B", "C"], (mask, subset) => {
    console.log(`  mask=${toBin(mask, 3)} -> {${subset.join(",")}}`);
});

// === SUM OF ALL SUBSET SUMS ===

function sumOfAllSubsetSums(arr) {
    const n = arr.length;
    let total = 0;
    const numSubsets = 1 << n;
    for (let mask = 0; mask < numSubsets; mask++) {
        let subsetSum = 0;
        for (let i = 0; i < n; i++) {
            if ((mask >> i) & 1) subsetSum += arr[i];
        }
        total += subsetSum;
    }
    return total;
}

console.log("\n=== Sum of all subset sums ===");
console.log("[1, 2, 4]:", sumOfAllSubsetSums([1, 2, 4]));   // (0+1+2+3+4+5+6+7) = 28
console.log("[3, 5]:   ", sumOfAllSubsetSums([3, 5]));      // 0+3+5+8 = 16

// === LOWEST SET BIT ===

function lowestSetBit(n) {
    // n & -n  isolates the lowest 1 bit
    // In JS, -n already does two's complement on 32-bit values for bitwise purposes
    return n & -n;
}

console.log("\n=== Lowest set bit isolation ===");
for (const n of [0b1011010, 0b1010000, 0b1000000, 0b0000001, 0b1111111]) {
    console.log(`n = ${toBin(n, 8)}  lowestSetBit = ${toBin(lowestSetBit(n), 8)}`);
}

// === COMPARING NAIVE VS KERNIGHAN COUNT ===

function popcountNaive(n) {
    let value = n >>> 0;
    let count = 0;
    for (let i = 0; i < 32; i++) {
        if ((value >> i) & 1) count++;
    }
    return count;
}

console.log("\n=== Naive vs Kernighan ===");
console.log("Both should give the same answer:");
for (const n of [0, 1, 7, 0b1011010, 255, 0xFFFFFFFF]) {
    console.log(`n=${(n >>> 0).toString().padStart(10)} naive=${popcountNaive(n)} kern=${popcount(n)}`);
}

// === ITERATION COUNT COMPARISON ===

function popcountKernighanIters(n) {
    let value = n >>> 0;
    let iters = 0;
    while (value !== 0) {
        value = value & (value - 1);
        iters++;
    }
    return iters;
}

console.log("\n=== Iteration cost (Kernighan = popcount, naive = 32) ===");
for (const n of [0, 1, 0b1011010, 0xFF, 0xFFFFFFFF]) {
    console.log(`n=${(n >>> 0).toString().padStart(10)}: kernighan iters=${popcountKernighanIters(n)}, naive iters=32`);
}

// Expected output:
// === Popcount (Brian Kernighan) ===
// popcount(         0) = 0  (00000000000000000000000000000000)
// popcount(         1) = 1  (00000000000000000000000000000001)
// popcount(         2) = 1  (00000000000000000000000000000010)
// popcount(         3) = 2  (00000000000000000000000000000011)
// popcount(         7) = 3  (00000000000000000000000000000111)
// popcount(        90) = 4  (00000000000000000000000001011010)
// popcount(       255) = 8  (00000000000000000000000011111111)
// popcount(4294967295) = 32 (11111111111111111111111111111111)
// === Power of two ===
// isPowerOfTwo(   0) = false
// isPowerOfTwo(   1) = true
// isPowerOfTwo(   2) = true
// isPowerOfTwo(   3) = false
// isPowerOfTwo(   4) = true
// isPowerOfTwo(   5) = false
// isPowerOfTwo(   8) = true
// isPowerOfTwo(   9) = false
// isPowerOfTwo(  16) = true
// isPowerOfTwo(  31) = false
// isPowerOfTwo(  32) = true
// isPowerOfTwo(1024) = true
// isPowerOfTwo(1025) = false
// === Single number ===
// singleNumber([4, 1, 2, 1, 2])         = 4
// singleNumber([7, 7, 7, 7, 9])         = 9
// singleNumber([3, 5, 4, 3, 5])         = 4
// singleNumber([42])                    = 42
// singleNumber([1, 2, 3, 1, 2])         = 3
// singleNumber([2, 1, 2, 3, 1])         = 3
// === All subsets of {A, B, C} ===
//   mask=000 -> {}
//   mask=001 -> {A}
//   mask=010 -> {B}
//   mask=011 -> {A,B}
//   mask=100 -> {C}
//   mask=101 -> {A,C}
//   mask=110 -> {B,C}
//   mask=111 -> {A,B,C}
// === Sum of all subset sums ===
// [1, 2, 4]: 28
// [3, 5]:    16
// === Lowest set bit isolation ===
// n = 01011010  lowestSetBit = 00000010
// n = 01010000  lowestSetBit = 00010000
// n = 01000000  lowestSetBit = 01000000
// n = 00000001  lowestSetBit = 00000001
// n = 01111111  lowestSetBit = 00000001
```

## C99 Implementation

```c
/* classic-bit-tricks.c — popcount, power of two, single number, subsets */
/* Compile: gcc -std=c99 -Wall classic-bit-tricks.c -o classic-bit-tricks */

#include <stdio.h>
#include <stdint.h>
#include <stdbool.h>

void printBinary(uint32_t n, int width) {
    for (int i = width - 1; i >= 0; i--) {
        printf("%u", (n >> i) & 1U);
    }
}

/* === Brian Kernighan's popcount === */

int popcount(uint32_t n) {
    int count = 0;
    while (n != 0) {
        n &= (n - 1);          /* drop the lowest set bit */
        count++;
    }
    return count;
}

/* === Power of two === */

bool isPowerOfTwo(uint32_t n) {
    return (n > 0U) && ((n & (n - 1U)) == 0U);
}

/* === Single number — XOR all === */

int singleNumber(const int *arr, int length) {
    int result = 0;
    for (int i = 0; i < length; i++) result ^= arr[i];
    return result;
}

/* === Enumerate all subsets of n elements === */

void forEachSubset(int n) {
    uint32_t total = 1U << n;
    for (uint32_t mask = 0; mask < total; mask++) {
        printf("  mask=");
        printBinary(mask, n);
        printf(" -> {");
        bool first = true;
        for (int i = 0; i < n; i++) {
            if ((mask >> i) & 1U) {
                if (!first) printf(",");
                printf("%c", 'A' + i);
                first = false;
            }
        }
        printf("}\n");
    }
}

/* === Sum of all subset sums === */

long sumOfAllSubsetSums(const int *arr, int length) {
    long total = 0;
    uint32_t numSubsets = 1U << length;
    for (uint32_t mask = 0; mask < numSubsets; mask++) {
        long s = 0;
        for (int i = 0; i < length; i++) {
            if ((mask >> i) & 1U) s += arr[i];
        }
        total += s;
    }
    return total;
}

/* === Lowest set bit ===
 * n & (-n) isolates the lowest 1 bit. We need unsigned negation for portability.
 * 0U - n is the unsigned analogue of -n: it produces the two's complement bit
 * pattern without invoking signed-overflow undefined behavior.
 */

uint32_t lowestSetBit(uint32_t n) {
    return n & (0U - n);
}

int main(void) {
    /* === Popcount === */
    printf("=== Popcount (Brian Kernighan) ===\n");
    uint32_t pop[] = {0U, 1U, 2U, 3U, 7U, 0x5AU /* 0b1011010 */, 0xFFU, 0xFFFFFFFFU};
    for (int i = 0; i < 8; i++) {
        printf("popcount(%10u) = %2d  (", pop[i], popcount(pop[i]));
        printBinary(pop[i], 32);
        printf(")\n");
    }

    /* === Power of two === */
    printf("\n=== Power of two ===\n");
    uint32_t pow2[] = {0U, 1U, 2U, 3U, 4U, 5U, 8U, 9U, 16U, 31U, 32U, 1024U, 1025U};
    for (int i = 0; i < 13; i++) {
        printf("isPowerOfTwo(%4u) = %s\n", pow2[i], isPowerOfTwo(pow2[i]) ? "true" : "false");
    }

    /* === Single number === */
    printf("\n=== Single number ===\n");
    int a[] = {4, 1, 2, 1, 2};
    int b[] = {7, 7, 7, 7, 9};
    int c[] = {3, 5, 4, 3, 5};
    int d[] = {42};
    int e[] = {1, 2, 3, 1, 2};
    int f[] = {2, 1, 2, 3, 1};
    printf("singleNumber([4,1,2,1,2])  = %d\n", singleNumber(a, 5));
    printf("singleNumber([7,7,7,7,9])  = %d\n", singleNumber(b, 5));
    printf("singleNumber([3,5,4,3,5])  = %d\n", singleNumber(c, 5));
    printf("singleNumber([42])         = %d\n", singleNumber(d, 1));
    printf("singleNumber([1,2,3,1,2])  = %d\n", singleNumber(e, 5));
    printf("singleNumber([2,1,2,3,1])  = %d  (order doesn't matter)\n", singleNumber(f, 5));

    /* === All subsets of {A, B, C} === */
    printf("\n=== All subsets of {A, B, C} ===\n");
    forEachSubset(3);

    /* === Sum of all subset sums === */
    printf("\n=== Sum of all subset sums ===\n");
    int s1[] = {1, 2, 4};
    int s2[] = {3, 5};
    printf("[1, 2, 4]: %ld\n", sumOfAllSubsetSums(s1, 3));      /* 28 */
    printf("[3, 5]:    %ld\n", sumOfAllSubsetSums(s2, 2));      /* 16 */

    /* === Lowest set bit === */
    printf("\n=== Lowest set bit isolation ===\n");
    uint32_t lsb[] = {0x5AU /* 01011010 */, 0x50U /* 01010000 */,
                      0x40U /* 01000000 */, 0x01U /* 00000001 */,
                      0x7FU /* 01111111 */};
    for (int i = 0; i < 5; i++) {
        printf("n = "); printBinary(lsb[i], 8);
        printf("  lowestSetBit = "); printBinary(lowestSetBit(lsb[i]), 8);
        printf("\n");
    }

    /* === Iteration counts: Kernighan vs naive === */
    printf("\n=== Iteration cost ===\n");
    uint32_t cmp[] = {0U, 1U, 0x5AU, 0xFFU, 0xFFFFFFFFU};
    for (int i = 0; i < 5; i++) {
        printf("n=%10u: kernighan iters=%2d, naive iters=32\n", cmp[i], popcount(cmp[i]));
    }

    return 0;
}

/* Expected output:
=== Popcount (Brian Kernighan) ===
popcount(         0) =  0  (00000000000000000000000000000000)
popcount(         1) =  1  (00000000000000000000000000000001)
popcount(         2) =  1  (00000000000000000000000000000010)
popcount(         3) =  2  (00000000000000000000000000000011)
popcount(         7) =  3  (00000000000000000000000000000111)
popcount(        90) =  4  (00000000000000000000000001011010)
popcount(       255) =  8  (00000000000000000000000011111111)
popcount(4294967295) = 32  (11111111111111111111111111111111)

=== Power of two ===
isPowerOfTwo(   0) = false
isPowerOfTwo(   1) = true
isPowerOfTwo(   2) = true
isPowerOfTwo(   3) = false
isPowerOfTwo(   4) = true
isPowerOfTwo(   5) = false
isPowerOfTwo(   8) = true
isPowerOfTwo(   9) = false
isPowerOfTwo(  16) = true
isPowerOfTwo(  31) = false
isPowerOfTwo(  32) = true
isPowerOfTwo(1024) = true
isPowerOfTwo(1025) = false

=== Single number ===
singleNumber([4,1,2,1,2])  = 4
singleNumber([7,7,7,7,9])  = 9
singleNumber([3,5,4,3,5])  = 4
singleNumber([42])         = 42
singleNumber([1,2,3,1,2])  = 3
singleNumber([2,1,2,3,1])  = 3  (order doesn't matter)

=== All subsets of {A, B, C} ===
  mask=000 -> {}
  mask=001 -> {A}
  mask=010 -> {B}
  mask=011 -> {A,B}
  mask=100 -> {C}
  mask=101 -> {A,C}
  mask=110 -> {B,C}
  mask=111 -> {A,B,C}

=== Sum of all subset sums ===
[1, 2, 4]: 28
[3, 5]:    16

=== Lowest set bit isolation ===
n = 01011010  lowestSetBit = 00000010
n = 01010000  lowestSetBit = 00010000
n = 01000000  lowestSetBit = 01000000
n = 00000001  lowestSetBit = 00000001
n = 01111111  lowestSetBit = 00000001

=== Iteration cost ===
n=         0: kernighan iters= 0, naive iters=32
n=         1: kernighan iters= 1, naive iters=32
n=        90: kernighan iters= 4, naive iters=32
n=       255: kernighan iters= 8, naive iters=32
n=4294967295: kernighan iters=32, naive iters=32
*/
```

## Explanation

### Why `n & (n − 1)` works (formal version)

Write `n` in binary as `... a b c d 1 0 0 ... 0`, where the rightmost `1` is at position `k` and there are `k` zeros after it.

- `n − 1`: the borrow from position `k` flips it to `0`, and the `k` zeros below all become `1`. So `n − 1 = ... a b c d 0 1 1 ... 1`.
- `n & (n − 1)`: every bit above position `k` is the same in both, so it's preserved. Bit `k` is `1 AND 0 = 0`. Every bit below `k` is `0 AND 1 = 0`. Result: `... a b c d 0 0 0 ... 0`.

The lowest set bit was dropped; everything else is identical. That's why the loop terminates in popcount-many steps and that's why the trick detects powers of two.

### Why `n & −n` isolates the lowest set bit

In two's complement, `−n` is `~n + 1`. So `−n` flips every bit of `n` and adds 1. The "add 1" propagates through the trailing zeros of `~n` (which are the trailing ones of... wait, those are the trailing zeros of `n` flipped — meaning the trailing zeros below the lowest set bit) until it hits the lowest 0 of `~n` (which is the lowest 1 of `n`). When you AND `n` with `−n`:

- Bits below the lowest set bit: `0 AND 1 = 0`.
- The lowest set bit itself: `1 AND 1 = 1`.
- Bits above the lowest set bit: `b AND ~b = 0`.

Only the lowest set bit survives. The same trick is used to navigate Fenwick trees later in the curriculum.

### Why XOR of pairs reveals the loner

XOR is commutative and associative, so we can rearrange the array and group duplicates together:

```
a₁ ^ a₂ ^ ... ^ aₙ
= (loner) ^ (pair₁ ^ pair₁) ^ (pair₂ ^ pair₂) ^ ...
= (loner) ^ 0 ^ 0 ^ ...
= loner
```

The same idea works if you have *triples plus one loner* and use a slightly cleverer accumulator, or if there are exactly *two* loners — a more advanced version.

### Complexity summary

| Trick | Time | Space | Notes |
|-------|------|-------|-------|
| Brian Kernighan popcount | O(popcount(n)) — at most O(w) | O(1) | One iteration per set bit |
| Naive popcount | O(w) | O(1) | Always w iterations regardless of value |
| isPowerOfTwo | O(1) | O(1) | A constant number of operations |
| singleNumber | O(n) | O(1) | One pass, one accumulator |
| Hash-table singleNumber | O(n) | O(n) | Same time, much more space |
| forEachSubset (n elements) | O(n × 2ⁿ) | O(1) extra | 2ⁿ subsets, n bits each to inspect |

For subsets, notice the cost: 2ⁿ grows fast. n=20 means about a million subsets — feasible. n=30 is about a billion — only feasible at the limit. n=40 is a trillion — out of reach. **Bitmask techniques shine for small n (~20-25) and become unusable beyond that.** That's actually a feature: when you see a problem constrained to "n ≤ 20," it's a strong hint that bitmask enumeration or bitmask DP is the intended approach.

### Why JS `n & -n` works despite signed casts

In JS, the bitwise operators force a signed 32-bit cast. `-n` for a positive integer becomes the two's complement of `n`, which is exactly the bit pattern we want. `n & -n` therefore isolates the lowest set bit just like in C. (The result is signed in JS — bit 31 isolated would come back negative — but the *bits* are correct. Use `(result >>> 0)` if you want the unsigned view.)

## Caution

**"My popcount loop never terminates."** You probably wrote `n & n - 1` without parentheses. Operator precedence makes that `n & (n - 1)`, which happens to be what you wanted — but `n &= n - 1` is what guarantees the assignment. If you wrote `n = n & (n - 1)` and forgot to update `n`, you have an infinite loop. Always re-check the assignment.

**"isPowerOfTwo(0) returned true."** That's why we have the `n > 0` guard. Don't drop it. `0 & −1` is `0`, which would otherwise look like a valid power of two — but mathematically zero is not a power of anything.

**"singleNumber gave the wrong answer."** Double-check that *every* number except one really appears *exactly twice*. The trick assumes pairs. If a number appears three times, or two numbers each appear once, the XOR sum won't isolate a single element. Different problem, different technique.

**"My subset enumeration is way too slow."** 2ⁿ grows astronomically. If `n` is more than 25, this approach is the wrong tool. For larger `n`, you'll need different algorithms (greedy, dynamic programming on different state) — we'll meet those later.

**"`1 << n` overflowed when n was 32."** Shifting by the type's width is undefined in C and ambiguous in JS. For `n` up to 30, `(1 << n)` is safe in both. For `n = 31`, in C use `1U << 31`. For larger `n`, use BigInt in JS or 64-bit types in C.

## Tips

- **`n & (n − 1)` is one of the most useful identities you'll learn.** Memorize it. It's the heart of popcount, power-of-two detection, and Fenwick-tree navigation.
- **XOR-as-cancellation is a recurring pattern.** Whenever you see "every element appears twice except…," reach for XOR. Whenever you see "swap without a temp," reach for XOR. Whenever you see "same value seen twice," reach for XOR.
- **Subset bitmasks are how you handle small sets fast.** A 20-element set fits in a 32-bit int. You'll use this for "given a graph with ≤ 20 nodes, find the shortest tour" later in dynamic programming.
- **Print the iteration table when in doubt.** All of these tricks have short, finite traces. Five lines of trace usually convince you a trick really works.
- **Most modern CPUs have a hardware `popcount` instruction.** GCC exposes it as `__builtin_popcount(n)`. JS doesn't have one built in. The Brian Kernighan version is portable and fast enough for almost everything.
- That's the end of Phase 05. Next phase moves to mathematical foundations (GCD, primes, modular arithmetic). Bit tricks will keep showing up — counting set bits is how you compute the size of a bitmask in O(popcount); shifts are how you implement fast multiplication in arbitrary-precision math; and the subset enumeration pattern reappears the moment we cover dynamic programming.

## Practice Exercises

**Exercise 1 — Hamming distance**
The **Hamming distance** between two integers is the number of bit positions where they differ. Examples: `hamming(0b1101, 0b1011) = 2` (positions 1 and 2 differ). Implement `hammingDistance(a, b)` using *exactly one XOR and one popcount* — no extra loops. State the time and space complexity. Implement in both languages.

**Exercise 2 — Power of four**
Write `isPowerOfFour(n)` that returns true iff `n` is a positive power of 4 (1, 4, 16, 64, 256, ...). Hint: every power of 4 is a power of 2 (use the trick from this tutorial), AND its only set bit is at an *even* position. The mask `0x55555555` has 1s at even positions. Combine the two checks. Implement in both languages.

**Exercise 3 — Single number, three-times version**
Given an array where every value appears exactly three times except for one value that appears once, find the loner in O(n) time and O(1) space. The plain XOR trick won't work because XOR'ing three copies of `x` gives `x`, not 0. Hint: track each bit position independently — count how many times each bit position is set, take that count `mod 3`. The result's bits are the bits of the loner. Implement in both languages and explain why it's still O(n) time, O(1) space.

**Exercise 4 — Subset sum equals target**
Given an array `arr` of up to 20 non-negative integers and a target `T`, decide whether *some subset* sums to exactly `T`. Use the bitmask enumeration pattern: for each `mask` from `0` to `2ⁿ − 1`, compute the sum of the elements indicated by the mask. Return true the moment you find a match; return false if none match. Time complexity? Space complexity? Why is this approach a bad idea for n = 50? Implement in both languages.
