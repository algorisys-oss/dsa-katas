---
id: set-clear-toggle-test-a-bit
phase: 5
phase_title: Bit Manipulation
sequence: 3
title: Set, Clear, Toggle, and Test a Bit
hints:
  - All four operations build on the same idea — make a mask `1 << k` that targets bit k
  - One 32-bit integer can hold 32 yes/no flags packed tightly together
---

## Description

The operators from Tutorial 02 work on whole numbers. Now we'll narrow our focus to **a single bit at a chosen position**. There are exactly four things you can do to one bit:

| Operation | Meaning | Operator | Idiom |
|-----------|---------|----------|-------|
| **Set** | Force bit `k` to 1 | OR | `n \| (1 << k)` |
| **Clear** | Force bit `k` to 0 | AND with NOT | `n & ~(1 << k)` |
| **Toggle** | Flip bit `k` | XOR | `n ^ (1 << k)` |
| **Test** | Read bit `k` (0 or 1) | AND, then shift | `(n >> k) & 1` |

These four idioms are the bread and butter of bit manipulation. Memorize them.

### The mask: `1 << k`

Each operation starts by building a **mask** — an integer that has exactly one `1` bit at position `k` and zeros everywhere else.

```
1       = 00000000 00000000 00000000 00000001    (bit 0 set)
1 << 0  = 00000000 00000000 00000000 00000001    (bit 0 set)
1 << 1  = 00000000 00000000 00000000 00000010    (bit 1 set)
1 << 2  = 00000000 00000000 00000000 00000100    (bit 2 set)
1 << 5  = 00000000 00000000 00000000 00100000    (bit 5 set)
```

The mask is the "spotlight" — it tells the operation which bit you care about.

### How each idiom works

**Set bit `k`:** OR with the mask. OR'ing with 1 turns the bit on; OR'ing with 0 leaves the other bits alone.

```
n   = 01001100
mask= 00010000   (1 << 4)
n|m = 01011100   ← bit 4 is now 1
```

**Clear bit `k`:** AND with the *inverse* of the mask. AND'ing with 0 turns the bit off; AND'ing with 1 leaves the other bits alone.

```
n     = 01011100
~mask = 11101111   (NOT (1 << 4))
n & ~m= 01001100   ← bit 4 is now 0
```

**Toggle bit `k`:** XOR with the mask. XOR'ing with 1 flips the bit; XOR'ing with 0 leaves the bit alone.

```
n     = 01001100
mask  = 00010000   (1 << 4)
n^m   = 01011100   ← bit 4 was 0, now 1

n     = 01011100
n^m   = 01001100   ← bit 4 was 1, now 0
```

**Test bit `k`:** Shift the bit you want down to position 0, then mask off everything else.

```
n          = 01011100
n >> 4     = 00000101
(n>>4) & 1 = 1     ← bit 4 of original was 1
```

A common alternative is `(n & mask) != 0`. Both work; pick whichever you find more readable.

### Why this matters: packed flags

A single 32-bit integer can store 32 boolean flags. Compare the two representations:

```
// 32 separate bool variables — 32 bytes
bool fileReadable;
bool fileWritable;
bool fileExecutable;
bool fileHidden;
... 28 more ...

// 1 int — 4 bytes — and bit operations are O(1)
uint32_t fileFlags;
```

This isn't just a memory optimization — it makes whole-set operations trivial. Want to know if a file has any flag set? `flags != 0`. Want to combine two sets of flags? `flags1 | flags2`. Want the flags common to both? `flags1 & flags2`.

This is how **bitsets** work — and it's the foundation of bitmask techniques you'll use heavily later, including representing small sets as a single integer for fast subset enumeration.

### Real-world example: file permissions

Unix file permissions are exactly this pattern. There are three permission bits (read, write, execute) for three different audiences (owner, group, others), packed into 9 bits:

```
       owner   group   other
       r w x   r w x   r w x
bit:   8 7 6   5 4 3   2 1 0
```

A file with mode `755` in octal (the classic permission for an executable) corresponds to:

```
binary: 111 101 101
        owner: r w x   group: r _ x   other: r _ x
```

We'll see in the implementation how to set, clear, toggle, and test specific permissions.

### JS gotcha — bit positions 0..30 are safe

Because JS bitwise ops are 32-bit signed, only positions 0..30 act intuitively. Bit 31 sets the sign bit and turns your value negative. For more than 31 flags, use BigInt: `1n << 31n`, `1n << 50n`, etc.

## Pseudocode

```
// Make the mask for bit k
FUNCTION mask(k)
    RETURN 1 << k

// Set bit k of n (force to 1)
FUNCTION setBit(n, k)
    RETURN n OR (1 << k)

// Clear bit k of n (force to 0)
FUNCTION clearBit(n, k)
    RETURN n AND (NOT (1 << k))

// Toggle bit k of n (flip)
FUNCTION toggleBit(n, k)
    RETURN n XOR (1 << k)

// Test bit k of n (return 0 or 1)
FUNCTION testBit(n, k)
    RETURN (n >> k) AND 1

// Update bit k to a given value (0 or 1) without branching
FUNCTION updateBit(n, k, value)            // value must be 0 or 1
    SET cleared ← n AND (NOT (1 << k))     // first, clear bit k
    RETURN cleared OR (value << k)         // then OR in the new value at bit k
```

Trace `setBit(0b01000010, 4)`:

```
n      = 01000010
1 << 4 = 00010000
OR     = 01010010   ← bit 4 is now 1; bit 1 still 1; everything else unchanged
```

Trace `clearBit(0b01010010, 1)`:

```
n        = 01010010
1 << 1   = 00000010
~(1<<1)  = 11111101
n & ~mask= 01010000   ← bit 1 is now 0; everything else unchanged
```

## JavaScript Implementation

```javascript
// set-clear-toggle-test.js — the four canonical bit operations

const toBin = (n, w = 8) => (n >>> 0).toString(2).padStart(w, "0");

// === FOUR CORE OPERATIONS ===

function setBit(n, k)    { return n | (1 << k); }
function clearBit(n, k)  { return n & ~(1 << k); }
function toggleBit(n, k) { return n ^ (1 << k); }
function testBit(n, k)   { return (n >> k) & 1; }

// Branchless update: clear, then OR in the desired value at position k
function updateBit(n, k, value) {
    const cleared = n & ~(1 << k);
    return cleared | ((value & 1) << k);
}

// === DEMO ===

console.log("=== The four operations on a single bit ===");
let n = 0b01000010;          // 66
console.log(`start: n = ${toBin(n, 8)} (${n})`);

n = setBit(n, 4);            // turn on bit 4
console.log(`set bit 4:    ${toBin(n, 8)} (${n})`);

n = setBit(n, 0);            // turn on bit 0
console.log(`set bit 0:    ${toBin(n, 8)} (${n})`);

n = clearBit(n, 1);          // turn off bit 1
console.log(`clear bit 1:  ${toBin(n, 8)} (${n})`);

n = toggleBit(n, 6);         // flip bit 6 (was 1, now 0)
console.log(`toggle bit 6: ${toBin(n, 8)} (${n})`);

n = toggleBit(n, 6);         // flip bit 6 again (back to 1)
console.log(`toggle bit 6: ${toBin(n, 8)} (${n})`);

console.log("\nTesting individual bits:");
for (let k = 0; k < 8; k++) {
    console.log(`  bit ${k}: ${testBit(n, k)}`);
}

// === FILE PERMISSIONS — A REAL EXAMPLE ===

// 9-bit permissions: owner(rwx) group(rwx) other(rwx)
const PERM_OTHER_X = 0;   // bit position
const PERM_OTHER_W = 1;
const PERM_OTHER_R = 2;
const PERM_GROUP_X = 3;
const PERM_GROUP_W = 4;
const PERM_GROUP_R = 5;
const PERM_OWNER_X = 6;
const PERM_OWNER_W = 7;
const PERM_OWNER_R = 8;

function permsToString(p) {
    let s = "";
    for (const k of [PERM_OWNER_R, PERM_OWNER_W, PERM_OWNER_X,
                     PERM_GROUP_R, PERM_GROUP_W, PERM_GROUP_X,
                     PERM_OTHER_R, PERM_OTHER_W, PERM_OTHER_X]) {
        const letter = (k % 3 === 2) ? "r" : (k % 3 === 1) ? "w" : "x";
        s += testBit(p, k) ? letter : "-";
    }
    return s;
}

console.log("\n=== File permissions ===");

let perms = 0;
console.log(`Empty:           ${permsToString(perms)}  octal=${perms.toString(8).padStart(3, "0")}`);

// rwxr-xr-x  (mode 755 — typical executable)
perms = setBit(perms, PERM_OWNER_R);
perms = setBit(perms, PERM_OWNER_W);
perms = setBit(perms, PERM_OWNER_X);
perms = setBit(perms, PERM_GROUP_R);
perms = setBit(perms, PERM_GROUP_X);
perms = setBit(perms, PERM_OTHER_R);
perms = setBit(perms, PERM_OTHER_X);
console.log(`Mode 755:        ${permsToString(perms)}  octal=${perms.toString(8).padStart(3, "0")}`);

// Remove the owner's write permission (rwx -> r-x)
perms = clearBit(perms, PERM_OWNER_W);
console.log(`After w- owner:  ${permsToString(perms)}  octal=${perms.toString(8).padStart(3, "0")}`);

// Toggle group write — was 0, now 1
perms = toggleBit(perms, PERM_GROUP_W);
console.log(`Toggle group w:  ${permsToString(perms)}  octal=${perms.toString(8).padStart(3, "0")}`);

// Test: can the group execute?
console.log(`Group can execute? ${testBit(perms, PERM_GROUP_X) ? "yes" : "no"}`);
console.log(`Owner can write?   ${testBit(perms, PERM_OWNER_W) ? "yes" : "no"}`);

// === BITMASK AS A SET OF SMALL ELEMENTS ===

// Represent the set of vowels in {a, b, c, ..., z} as a 26-bit integer.
// Bit k is set iff the (k+1)-th letter is in the set.
function letterSetFromString(s) {
    let mask = 0;
    for (const ch of s.toLowerCase()) {
        const k = ch.charCodeAt(0) - "a".charCodeAt(0);
        if (k >= 0 && k < 26) {
            mask = setBit(mask, k);
        }
    }
    return mask;
}

function letterSetToString(mask) {
    let s = "{";
    let first = true;
    for (let k = 0; k < 26; k++) {
        if (testBit(mask, k)) {
            if (!first) s += ",";
            s += String.fromCharCode("a".charCodeAt(0) + k);
            first = false;
        }
    }
    return s + "}";
}

console.log("\n=== Bitmask as a set ===");
const vowels = letterSetFromString("aeiou");
const word   = letterSetFromString("algorithm");
console.log("vowels =", letterSetToString(vowels));
console.log("word   =", letterSetToString(word));
console.log("union  =", letterSetToString(vowels | word));      // a, e, g, h, i, l, m, o, r, t
console.log("intersect =", letterSetToString(vowels & word));   // a, i, o
console.log("word \\ vowels =", letterSetToString(word & ~vowels));  // g, h, l, m, r, t

// === COUNT FLAGS THE OBVIOUS WAY ===

function countFlags(n) {
    let count = 0;
    for (let k = 0; k < 32; k++) {
        if (testBit(n, k)) count++;
    }
    return count;
}

console.log("\n=== Counting flags set ===");
console.log("countFlags(0)        =", countFlags(0));      // 0
console.log("countFlags(1)        =", countFlags(1));      // 1
console.log("countFlags(0b101010) =", countFlags(0b101010));// 3
console.log("countFlags(255)      =", countFlags(255));    // 8

// === GOTCHA: BIT 31 IN JS ===
console.log("\n=== Bit 31 is the sign bit in JS ===");
console.log("setBit(0, 31) =", setBit(0, 31));            // -2147483648
console.log("setBit(0, 31) >>> 0 =", setBit(0, 31) >>> 0); // 2147483648
console.log("Use BigInt for >31 bits: 1n << 31n =", (1n << 31n).toString());

// Expected output:
// === The four operations on a single bit ===
// start: n = 01000010 (66)
// set bit 4:    01010010 (82)
// set bit 0:    01010011 (83)
// clear bit 1:  01010001 (81)
// toggle bit 6: 00010001 (17)
// toggle bit 6: 01010001 (81)
// Testing individual bits:
//   bit 0: 1
//   bit 1: 0
//   bit 2: 0
//   bit 3: 0
//   bit 4: 1
//   bit 5: 0
//   bit 6: 1
//   bit 7: 0
// === File permissions ===
// Empty:           ---------  octal=000
// Mode 755:        rwxr-xr-x  octal=755
// After w- owner:  r-xr-xr-x  octal=555
// Toggle group w:  r-xrwxr-x  octal=575
// Group can execute? yes
// Owner can write?   no
// === Bitmask as a set ===
// vowels = {a,e,i,o,u}
// word   = {a,g,h,i,l,m,o,r,t}
// union  = {a,e,g,h,i,l,m,o,r,t,u}
// intersect = {a,i,o}
// word \ vowels = {g,h,l,m,r,t}
// === Counting flags set ===
// countFlags(0)        = 0
// countFlags(1)        = 1
// countFlags(0b101010) = 3
// countFlags(255)      = 8
// === Bit 31 is the sign bit in JS ===
// setBit(0, 31) = -2147483648
// setBit(0, 31) >>> 0 = 2147483648
// Use BigInt for >31 bits: 1n << 31n = 2147483648
```

## C99 Implementation

```c
/* set-clear-toggle-test.c — the four canonical bit operations */
/* Compile: gcc -std=c99 -Wall set-clear-toggle-test.c -o set-clear-toggle-test */

#include <stdio.h>
#include <stdint.h>

void printBinary(uint32_t n, int width) {
    for (int i = width - 1; i >= 0; i--) {
        printf("%u", (n >> i) & 1U);
    }
}

/* === The four operations === */

static inline uint32_t setBit(uint32_t n, int k)    { return n | (1U << k); }
static inline uint32_t clearBit(uint32_t n, int k)  { return n & ~(1U << k); }
static inline uint32_t toggleBit(uint32_t n, int k) { return n ^ (1U << k); }
static inline uint32_t testBit(uint32_t n, int k)   { return (n >> k) & 1U; }

/* Branchless update: clear, then OR in the desired value at position k */
static inline uint32_t updateBit(uint32_t n, int k, uint32_t value) {
    uint32_t cleared = n & ~(1U << k);
    return cleared | ((value & 1U) << k);
}

/* === File permissions example === */

enum {
    PERM_OTHER_X = 0,
    PERM_OTHER_W = 1,
    PERM_OTHER_R = 2,
    PERM_GROUP_X = 3,
    PERM_GROUP_W = 4,
    PERM_GROUP_R = 5,
    PERM_OWNER_X = 6,
    PERM_OWNER_W = 7,
    PERM_OWNER_R = 8
};

void printPerms(uint32_t p) {
    int order[9] = {PERM_OWNER_R, PERM_OWNER_W, PERM_OWNER_X,
                    PERM_GROUP_R, PERM_GROUP_W, PERM_GROUP_X,
                    PERM_OTHER_R, PERM_OTHER_W, PERM_OTHER_X};
    char letters[3] = {'r', 'w', 'x'};
    for (int i = 0; i < 9; i++) {
        int k = order[i];
        char letter = letters[2 - (k % 3)];
        putchar(testBit(p, k) ? letter : '-');
    }
    /* Print as octal (3 digits) — owner|group|other naturally split into 3-bit groups */
    printf("  octal=%03o", p);
}

/* === Letter set: bit k means letter (k+1) is in the set === */

uint32_t letterSetFromString(const char *s) {
    uint32_t mask = 0;
    for (int i = 0; s[i] != '\0'; i++) {
        char c = s[i];
        if (c >= 'A' && c <= 'Z') c = (char)(c + ('a' - 'A'));
        if (c >= 'a' && c <= 'z') {
            mask = setBit(mask, c - 'a');
        }
    }
    return mask;
}

void printLetterSet(uint32_t mask) {
    putchar('{');
    int first = 1;
    for (int k = 0; k < 26; k++) {
        if (testBit(mask, k)) {
            if (!first) putchar(',');
            putchar((char)('a' + k));
            first = 0;
        }
    }
    putchar('}');
}

/* === Count set bits the obvious way === */

int countFlags(uint32_t n) {
    int count = 0;
    for (int k = 0; k < 32; k++) {
        if (testBit(n, k)) count++;
    }
    return count;
}

int main(void) {
    /* === Demo of the four operations === */
    printf("=== Four operations on a single bit ===\n");
    uint32_t n = 0x42U;        /* 01000010 */

    printf("start:        "); printBinary(n, 8); printf(" (%u)\n", n);

    n = setBit(n, 4);
    printf("set bit 4:    "); printBinary(n, 8); printf(" (%u)\n", n);

    n = setBit(n, 0);
    printf("set bit 0:    "); printBinary(n, 8); printf(" (%u)\n", n);

    n = clearBit(n, 1);
    printf("clear bit 1:  "); printBinary(n, 8); printf(" (%u)\n", n);

    n = toggleBit(n, 6);
    printf("toggle bit 6: "); printBinary(n, 8); printf(" (%u)\n", n);

    n = toggleBit(n, 6);
    printf("toggle bit 6: "); printBinary(n, 8); printf(" (%u)\n", n);

    printf("\nTesting individual bits:\n");
    for (int k = 0; k < 8; k++) {
        printf("  bit %d: %u\n", k, testBit(n, k));
    }

    /* === File permissions === */
    printf("\n=== File permissions ===\n");
    uint32_t perms = 0;
    printf("Empty:           "); printPerms(perms); printf("\n");

    /* Mode 755 — owner rwx, group r-x, other r-x */
    perms = setBit(perms, PERM_OWNER_R);
    perms = setBit(perms, PERM_OWNER_W);
    perms = setBit(perms, PERM_OWNER_X);
    perms = setBit(perms, PERM_GROUP_R);
    perms = setBit(perms, PERM_GROUP_X);
    perms = setBit(perms, PERM_OTHER_R);
    perms = setBit(perms, PERM_OTHER_X);
    printf("Mode 755:        "); printPerms(perms); printf("\n");

    perms = clearBit(perms, PERM_OWNER_W);
    printf("After w- owner:  "); printPerms(perms); printf("\n");

    perms = toggleBit(perms, PERM_GROUP_W);
    printf("Toggle group w:  "); printPerms(perms); printf("\n");

    printf("Group can execute? %s\n", testBit(perms, PERM_GROUP_X) ? "yes" : "no");
    printf("Owner can write?   %s\n", testBit(perms, PERM_OWNER_W) ? "yes" : "no");

    /* === Letter set === */
    printf("\n=== Bitmask as a set ===\n");
    uint32_t vowels = letterSetFromString("aeiou");
    uint32_t word   = letterSetFromString("algorithm");

    printf("vowels = "); printLetterSet(vowels); printf("\n");
    printf("word   = "); printLetterSet(word);   printf("\n");
    printf("union     = "); printLetterSet(vowels | word);    printf("\n");
    printf("intersect = "); printLetterSet(vowels & word);    printf("\n");
    printf("word \\ vowels = "); printLetterSet(word & ~vowels); printf("\n");

    /* === Counting flags === */
    printf("\n=== Counting flags set ===\n");
    uint32_t samples[] = {0U, 1U, 0x2AU /* 0b101010 */, 0xFFU};
    for (int i = 0; i < 4; i++) {
        printf("countFlags(%3u) = %d\n", samples[i], countFlags(samples[i]));
    }

    /* === updateBit demo === */
    printf("\n=== updateBit (branchless write) ===\n");
    uint32_t v = 0;
    v = updateBit(v, 3, 1);   /* set bit 3 */
    printf("update(0, 3, 1) = "); printBinary(v, 8); printf(" (%u)\n", v);
    v = updateBit(v, 3, 0);   /* clear bit 3 */
    printf("update(_, 3, 0) = "); printBinary(v, 8); printf(" (%u)\n", v);
    v = updateBit(v, 5, 1);   /* set bit 5 */
    v = updateBit(v, 5, 1);   /* setting again is harmless */
    printf("update twice    = "); printBinary(v, 8); printf(" (%u)\n", v);

    return 0;
}

/* Expected output:
=== Four operations on a single bit ===
start:        01000010 (66)
set bit 4:    01010010 (82)
set bit 0:    01010011 (83)
clear bit 1:  01010001 (81)
toggle bit 6: 00010001 (17)
toggle bit 6: 01010001 (81)

Testing individual bits:
  bit 0: 1
  bit 1: 0
  bit 2: 0
  bit 3: 0
  bit 4: 1
  bit 5: 0
  bit 6: 1
  bit 7: 0

=== File permissions ===
Empty:           ---------  octal=000
Mode 755:        rwxr-xr-x  octal=755
After w- owner:  r-xr-xr-x  octal=555
Toggle group w:  r-xrwxr-x  octal=575
Group can execute? yes
Owner can write?   no

=== Bitmask as a set ===
vowels = {a,e,i,o,u}
word   = {a,g,h,i,l,m,o,r,t}
union     = {a,e,g,h,i,l,m,o,r,t,u}
intersect = {a,i,o}
word \ vowels = {g,h,l,m,r,t}

=== Counting flags set ===
countFlags(  0) = 0
countFlags(  1) = 1
countFlags( 42) = 3
countFlags(255) = 8

=== updateBit (branchless write) ===
update(0, 3, 1) = 00001000 (8)
update(_, 3, 0) = 00000000 (0)
update twice    = 00100000 (32)
*/
```

## Explanation

### Why these particular operators

Each operation needs an operator that has a "neutral element" so the *other* bits aren't disturbed.

- **OR with 0 is neutral.** `x | 0 = x`. So OR'ing with a mask of mostly zeros only touches the 1-bits in the mask.
- **AND with 1 is neutral.** `x & 1 = x`. So AND'ing with a mask of mostly ones only touches the 0-bits in the mask. To clear bit `k`, we need exactly one zero (at position `k`) and ones elsewhere — that's what `~(1 << k)` produces.
- **XOR with 0 is neutral.** `x ^ 0 = x`. XOR'ing with a one-bit mask flips that one bit and leaves the rest alone.

This is the deep reason the four idioms are correct, and why no fifth operation is needed — `set`, `clear`, `toggle`, `test` cover every change you can make to one bit.

### The set/intersection mental model

When you hold a 32-bit integer in your head as a *set* of which bits are on, the bitwise operators become set operations:

| Bit op | Set op | Meaning |
|--------|--------|---------|
| `a \| b` | `a ∪ b` | Union |
| `a & b` | `a ∩ b` | Intersection |
| `a & ~b` | `a \ b` | Set difference |
| `a ^ b` | `(a ∪ b) \ (a ∩ b)` | Symmetric difference |
| `~a` | complement | Everything not in `a` |

This is exactly what the letter-set demo shows. Forty years of operating systems, compilers, and games run on this idea. We'll see this used heavily for subset enumeration in the next tutorial.

### Complexity

| Operation | Time | Space |
|-----------|------|-------|
| `setBit`, `clearBit`, `toggleBit`, `testBit` | O(1) | O(1) |
| `updateBit` | O(1) | O(1) |
| `countFlags` (the loop version) | O(w) where w = bit width | O(1) |

Everything except `countFlags` is a constant number of CPU instructions. `countFlags` here loops once per bit, so for a 32-bit value that's 32 iterations — still O(1) for a *fixed* width, but proportional to the width if you're working with arbitrarily wide types. In Tutorial 04 you'll see Brian Kernighan's trick that runs proportional to the *number of set bits* instead.

### `updateBit` — clear-then-set

`updateBit(n, k, value)` first clears bit `k` (so we don't accidentally OR an already-set bit), then OR's the new value (`0` or `1`, shifted into position `k`). This works without any `if` statement — useful when you don't want to branch (modern CPUs run faster on branchless code).

### Why `1U` and `static inline` in C

- `1U` makes the literal *unsigned*. `1 << 31` on a signed `int` is undefined behavior; `1U << 31` is fine.
- `static inline` tells the compiler "feel free to inline this function and don't expose it outside this file." For one-line bit functions, inlining means there's literally zero function call overhead — the operation becomes a single instruction.

## Caution

**"I used `1` instead of `1U` and got a sign warning."** In C, `1 << 31` is undefined behavior because the result doesn't fit in a *signed* 32-bit int. Always use `1U` (or `(uint32_t)1`) when shifting into the high bit. JS has the same issue but doesn't warn — `1 << 31` silently becomes negative.

**"`testBit` returned `8`, not `1`, and now my `if` is wrong."** You probably wrote `n & (1 << k)` instead of `(n >> k) & 1`. The first form returns `mask` if the bit is set, `0` if not — which is *truthy*-correct in C and JS but not equal to `1`. Be explicit when you need a 0/1 result: `((n >> k) & 1)` or `(n & (1 << k)) != 0`.

**"I tried to clear with `&` and `1`, not `& ~`."** `n & 1` keeps only bit 0 and zeros everything else — that's not what you want. You need to AND with a mask that has 0 only at the target bit and 1 everywhere else: `~(1 << k)`.

**"I'm out of bits — my flags don't all fit."** A 32-bit int holds 32 flags, a 64-bit int holds 64. For more than that, use an array of integers (a "bitset" structure). The same four idioms work; you just compute `wordIndex = k / 32; bitInWord = k % 32` first.

**"My JS bitmask of 31 elements suddenly went negative."** Bit 31 is the sign bit. For 32+ flags use BigInt: `1n << 31n`, `mask & 1n`, etc.

## Tips

- **Always verify with a print.** The first few times you write `n & ~(1 << k)`, mistakes are easy. Print `n`, the mask, and the result in binary and trace by eye until you trust the idiom.
- **Wrap them in functions and use the function names.** `setBit(n, 4)` reads better than `n |= 1 << 4`. Once you trust your `setBit`, you'll never write the raw expression again.
- **Use `enum` (C) or named constants (JS) for bit positions.** `setBit(perms, PERM_OWNER_W)` reads clearly; `setBit(perms, 7)` is a magic number.
- **Bitmasks make set operations O(1).** Unioning two sets of 32 elements is one OR, intersecting is one AND. We'll exploit this in the next tutorial when we enumerate subsets.
- The next tutorial uses these idioms to build classic algorithmic tricks: counting bits in O(popcount) time, detecting powers of two in one expression, and finding the unique element in an array using XOR.

## Practice Exercises

**Exercise 1 — Even/odd, again**
You already wrote `isEven`. Rewrite it using `testBit`. Then write `isMultipleOfFour(n)` that returns true iff bits 0 and 1 are both 0. (Hint: `n & 3 == 0` — explain why.) Implement in both languages.

**Exercise 2 — Pack a date into 16 bits**
Encode (year_offset, month, day) into one 16-bit unsigned integer:
- bits 0..4: day (5 bits, range 1..31)
- bits 5..8: month (4 bits, range 1..12)
- bits 9..15: year_offset (7 bits, range 0..127, "years since 2000")

Write `packDate(yearOffset, month, day)` and `unpackDate(p)` that returns `(yearOffset, month, day)`. Use only the four canonical operations and shifts. Test with `packDate(26, 4, 28)` (today's date in 2026). Implement in both languages.

**Exercise 3 — Symmetric difference of two sets**
Using the letter-set representation, write `symDiff(a, b)` that returns the letters in exactly one of the two sets (i.e., union minus intersection). Use a *single* bitwise operator. Verify with examples like `symDiff("aeiou", "vowel")`. State the time complexity. Implement in both languages.

**Exercise 4 — Toggle a range of bits**
Write `toggleRange(n, lo, hi)` that toggles bits at positions `lo` through `hi` (inclusive), leaving the rest unchanged. (Hint: build a mask with ones at positions `lo..hi`, then XOR.) For example, `toggleRange(0, 2, 5)` should produce binary `00111100` = 60. Implement in both languages and state the complexity.
