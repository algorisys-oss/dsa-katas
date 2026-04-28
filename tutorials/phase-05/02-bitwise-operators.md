---
id: bitwise-operators
phase: 5
phase_title: Bit Manipulation
sequence: 2
title: Bitwise Operators — AND, OR, XOR, NOT, Shifts
hints:
  - Bitwise operators run on every bit position independently — like 32 tiny logic gates running in parallel
  - A left shift by k multiplies by 2^k; a right shift by k divides by 2^k
---

## Description

In Tutorial 01 you learned that every value in your computer is a pattern of bits. Now we'll learn the operators that act on those bits **directly**, position by position, all in parallel.

Six operators do almost everything you'll ever need:

| Symbol | Name | What it does |
|--------|------|--------------|
| `&` | AND | Bit is 1 only if both inputs are 1 |
| `\|` | OR | Bit is 1 if either input is 1 |
| `^` | XOR | Bit is 1 if inputs differ |
| `~` | NOT | Flips every bit |
| `<<` | Left shift | Move all bits left, fill with 0 on the right |
| `>>` | Right shift | Move all bits right |

You should think of these as **32 tiny operations running at once**, not as one operation on a number. When you write `a & b`, the CPU produces a result whose bit `i` is `a_i AND b_i` — for every `i` from 0 to 31, simultaneously.

### Truth tables

A truth table lists every input combination and the resulting output.

```
AND (&)        OR (|)        XOR (^)        NOT (~)
A B | A&B      A B | A|B      A B | A^B      A | ~A
----+-----     ----+-----     ----+-----     --+----
0 0 |  0       0 0 |  0       0 0 |  0       0 |  1
0 1 |  0       0 1 |  1       0 1 |  1       1 |  0
1 0 |  0       1 0 |  1       1 0 |  1
1 1 |  1       1 1 |  1       1 1 |  0
```

In English:
- **AND** asks "are *both* bits on?"
- **OR** asks "is *at least one* bit on?"
- **XOR** asks "are the bits *different*?"
- **NOT** asks "what's the opposite of this bit?"

### Worked example

```
  A = 12  =  00001100
  B = 10  =  00001010
  -------------------
  A & B  =  00001000  =  8     (only bit 3 is set in both)
  A | B  =  00001110  = 14     (bits 1, 2, 3 are set in at least one)
  A ^ B  =  00000110  =  6     (bits 1 and 2 differ; bit 3 matches)
 ~A      =  11110011  = 0xFFFFFFF3 (in 32-bit)
```

### Shifts

A **left shift** `n << k` moves every bit `k` positions toward the high end. New bits on the right are filled with zeros. Old bits that fall off the high end are lost.

```
n     = 00001101  = 13
n << 1 = 00011010 = 26       (each bit moved left by 1)
n << 2 = 00110100 = 52       (each bit moved left by 2)
n << 3 = 01101000 = 104      (each bit moved left by 3)
```

Notice the pattern: `n << k` is exactly `n × 2ᵏ` (as long as nothing falls off the top). Shifting left by 1 doubles the number; shifting by 2 multiplies by 4; etc.

A **right shift** `n >> k` moves bits the other way. Bits falling off the low end are lost.

```
n      = 01101000 = 104
n >> 1 = 00110100 = 52
n >> 2 = 00011010 = 26
n >> 3 = 00001101 = 13
```

Each right shift halves the value (rounding down toward zero for non-negatives).

#### Two flavors of right shift

For positive numbers there's no ambiguity. For *negative* numbers, two conventions exist:

- **Arithmetic right shift** (the `>>` operator in C and JS) — fills the high end with copies of the original sign bit, so negatives stay negative.
- **Logical right shift** (the `>>>` operator in JS only) — always fills the high end with 0, treating the value as if it were unsigned.

```
n       = -8                                 (32-bit two's complement)
        = 11111111 11111111 11111111 11111000
n >> 1  = 11111111 11111111 11111111 11111100 = -4   (arithmetic — sign extended)
n >>> 1 = 01111111 11111111 11111111 11111100 = 2147483644 (logical — zero filled)
```

C only has `>>`. The result of `>>` on a *signed* negative integer is implementation-defined — that's why we'll keep using `unsigned` and `uint32_t` for portable bit code.

### JS gotcha (revisited)

Bitwise operators in JS truncate to 32-bit signed first. So:

```javascript
1 << 31        // -2147483648 (top bit signed)
(1 << 31) >>> 0 // 2147483648 (logical shift converts to unsigned 32-bit)
1 << 32         // 1   — shift count is taken mod 32, so this is 1 << 0
1 << -1         // -2147483648 — shift count is taken mod 32, so this is 1 << 31
```

Anything bigger than 32 bits needs **BigInt** (`1n`, `2n`, ..., or `BigInt(x)`):

```javascript
1n << 50n   // 1125899906842624n
```

## Pseudocode

```
// Multiply x by 2^k using a shift
FUNCTION multiplyByPowerOfTwo(x, k)
    RETURN x << k

// Divide x by 2^k using a shift (for non-negative x)
FUNCTION dividePowerOfTwo(x, k)
    RETURN x >> k

// Swap two integers using XOR — no temporary variable needed
FUNCTION xorSwap(a, b)
    SET a ← a XOR b
    SET b ← a XOR b           // b is now the original a
    SET a ← a XOR b           // a is now the original b
    RETURN (a, b)

// Extract the low 4 bits of x
FUNCTION lowNibble(x)
    RETURN x AND 0b00001111

// Extract the high 4 bits of an 8-bit value
FUNCTION highNibble(x)
    RETURN (x >> 4) AND 0b00001111

// Test if integer is even using AND
FUNCTION isEven(x)
    RETURN (x AND 1) = 0
```

## JavaScript Implementation

```javascript
// bitwise-operators.js — AND, OR, XOR, NOT, and shifts in action

const toBin = (n, w = 8) => (n >>> 0).toString(2).padStart(w, "0");

// === TRUTH TABLES ===

console.log("=== Truth tables (one bit at a time) ===");
console.log("A B | A&B  A|B  A^B  ~A");
for (const a of [0, 1]) {
    for (const b of [0, 1]) {
        const notA = (~a) & 1;     // mask to 1 bit so we don't see all 32
        console.log(`${a} ${b} |  ${a & b}    ${a | b}    ${a ^ b}    ${notA}`);
    }
}

// === BITWISE ON 8-BIT VALUES ===

const A = 12;   // 00001100
const B = 10;   // 00001010

console.log("\n=== Bitwise on whole numbers ===");
console.log(`A     = ${A}  = ${toBin(A, 8)}`);
console.log(`B     = ${B}  = ${toBin(B, 8)}`);
console.log(`A & B = ${A & B}  = ${toBin(A & B, 8)}`);
console.log(`A | B = ${A | B}  = ${toBin(A | B, 8)}`);
console.log(`A ^ B = ${A ^ B}  = ${toBin(A ^ B, 8)}`);
console.log(`~A    = ${~A}  (top 24 bits all 1, that's why it looks negative in 32-bit)`);
console.log(`~A as 8-bit = ${toBin((~A) & 0xFF, 8)}`);   // mask to keep just 8 bits

// === SHIFTS ===

console.log("\n=== Left shift: multiply by 2^k ===");
const n = 13;            // 00001101
for (let k = 0; k <= 4; k++) {
    const shifted = n << k;
    console.log(`${n} << ${k} = ${shifted.toString().padStart(4)}  = ${toBin(shifted, 12)}`);
}

console.log("\n=== Right shift: integer divide by 2^k ===");
const big = 104;         // 01101000
for (let k = 0; k <= 4; k++) {
    const shifted = big >> k;
    console.log(`${big} >> ${k} = ${shifted.toString().padStart(3)} = ${toBin(shifted, 8)}`);
}

console.log("\n=== Arithmetic vs logical right shift ===");
const neg = -8;          // 11111111 ... 11111000
console.log(`neg          = ${neg}`);
console.log(`neg >> 1     = ${neg >> 1}`);            // -4 (sign extended)
console.log(`neg >>> 1    = ${neg >>> 1}`);           // 2147483644 (zero filled)
console.log(`(neg) bits   = ${toBin(neg, 32)}`);
console.log(`(neg>>1)     = ${toBin(neg >> 1, 32)}`);
console.log(`(neg>>>1)    = ${toBin(neg >>> 1, 32)}`);

// === CHECKING EVEN/ODD WITH AND 1 ===

console.log("\n=== Even/odd via AND 1 ===");
for (let i = 0; i < 6; i++) {
    const isOdd = (i & 1) === 1;
    console.log(`${i} -> last bit = ${i & 1} -> ${isOdd ? "odd" : "even"}`);
}

// === XOR SWAP — SWAP TWO NUMBERS WITH NO TEMP ===

function xorSwap(a, b) {
    a = a ^ b;
    b = a ^ b;        // (a^b)^b = a — so b is now the original a
    a = a ^ b;        // (a^b)^a = b — so a is now the original b
    return [a, b];
}

console.log("\n=== XOR swap ===");
console.log("xorSwap(15, 99) =", xorSwap(15, 99));    // [99, 15]
console.log("xorSwap(0, 42)  =", xorSwap(0, 42));     // [42, 0]
console.log("xorSwap(7, 7)   =", xorSwap(7, 7));      // [7, 7] still works

// === MASKING — EXTRACT THE LOW NIBBLE OF A BYTE ===

function lowNibble(x) { return x & 0x0F; }            // 0x0F = 00001111
function highNibble(x) { return (x >> 4) & 0x0F; }

console.log("\n=== Masking nibbles ===");
for (const v of [0xA5, 0x3C, 0xFF, 0x00, 0x12]) {
    console.log(`v = 0x${v.toString(16).padStart(2, "0").toUpperCase()} = ${toBin(v, 8)}` +
                `  high=${highNibble(v)}  low=${lowNibble(v)}`);
}

// === MULTIPLY/DIVIDE BY POWERS OF 2 ===

console.log("\n=== Shift as fast multiply/divide ===");
console.log("7 * 8 =", 7 * 8, "  vs  7 << 3 =", 7 << 3);
console.log("100 / 4 =", Math.floor(100 / 4), "  vs  100 >> 2 =", 100 >> 2);
console.log("(works for non-negative numbers; for negatives, >> rounds toward -∞ not 0)");

// === BIGINT FOR > 32 BITS ===

console.log("\n=== BigInt for large bit widths ===");
const bigMask = (1n << 50n) - 1n;        // 50 ones
console.log("(1n << 50n) - 1n =", bigMask.toString());
console.log("0xDEADBEEFCAFE & bigMask =", (0xDEADBEEFCAFEn & bigMask).toString(16));

// Expected output:
// === Truth tables (one bit at a time) ===
// A B | A&B  A|B  A^B  ~A
// 0 0 |  0    0    0    1
// 0 1 |  0    1    1    1
// 1 0 |  0    1    1    0
// 1 1 |  1    1    0    0
// === Bitwise on whole numbers ===
// A     = 12  = 00001100
// B     = 10  = 00001010
// A & B = 8  = 00001000
// A | B = 14  = 00001110
// A ^ B = 6  = 00000110
// ~A    = -13  (top 24 bits all 1, that's why it looks negative in 32-bit)
// ~A as 8-bit = 11110011
// === Left shift: multiply by 2^k ===
// 13 << 0 =   13  = 000000001101
// 13 << 1 =   26  = 000000011010
// 13 << 2 =   52  = 000000110100
// 13 << 3 =  104  = 000001101000
// 13 << 4 =  208  = 000011010000
// === Right shift: integer divide by 2^k ===
// 104 >> 0 = 104 = 01101000
// 104 >> 1 =  52 = 00110100
// 104 >> 2 =  26 = 00011010
// 104 >> 3 =  13 = 00001101
// 104 >> 4 =   6 = 00000110
// === Arithmetic vs logical right shift ===
// neg          = -8
// neg >> 1     = -4
// neg >>> 1    = 2147483644
// (neg) bits   = 11111111111111111111111111111000
// (neg>>1)     = 11111111111111111111111111111100
// (neg>>>1)    = 01111111111111111111111111111100
// === Even/odd via AND 1 ===
// 0 -> last bit = 0 -> even
// 1 -> last bit = 1 -> odd
// 2 -> last bit = 0 -> even
// 3 -> last bit = 1 -> odd
// 4 -> last bit = 0 -> even
// 5 -> last bit = 1 -> odd
// === XOR swap ===
// xorSwap(15, 99) = [ 99, 15 ]
// xorSwap(0, 42)  = [ 42, 0 ]
// xorSwap(7, 7)   = [ 7, 7 ]
// === Masking nibbles ===
// v = 0xA5 = 10100101  high=10  low=5
// v = 0x3C = 00111100  high=3  low=12
// v = 0xFF = 11111111  high=15  low=15
// v = 0x00 = 00000000  high=0  low=0
// v = 0x12 = 00010010  high=1  low=2
// === Shift as fast multiply/divide ===
// 7 * 8 = 56   vs  7 << 3 = 56
// 100 / 4 = 25   vs  100 >> 2 = 25
// (works for non-negative numbers; for negatives, >> rounds toward -∞ not 0)
// === BigInt for large bit widths ===
// (1n << 50n) - 1n = 1125899906842623
// 0xDEADBEEFCAFE & bigMask = 2deadbeefcafe — actual value depends on mask width
```

## C99 Implementation

```c
/* bitwise-operators.c — AND, OR, XOR, NOT, and shifts */
/* Compile: gcc -std=c99 -Wall bitwise-operators.c -o bitwise-operators */

#include <stdio.h>
#include <stdint.h>

void printBinary(uint32_t n, int width) {
    for (int i = width - 1; i >= 0; i--) {
        printf("%u", (n >> i) & 1U);
    }
}

/* Truth tables on a single bit — each bit independently */

void truthTables(void) {
    printf("=== Truth tables ===\n");
    printf("A B | A&B  A|B  A^B  ~A\n");
    for (uint32_t a = 0; a < 2; a++) {
        for (uint32_t b = 0; b < 2; b++) {
            uint32_t notA = (~a) & 1U;
            printf("%u %u |  %u    %u    %u    %u\n",
                   a, b, a & b, a | b, a ^ b, notA);
        }
    }
}

/* XOR swap — works on any bit pattern, including 0 and equal values */

void xorSwap(uint32_t *a, uint32_t *b) {
    *a = *a ^ *b;
    *b = *a ^ *b;       /* now *b == original *a */
    *a = *a ^ *b;       /* now *a == original *b */
}

uint32_t lowNibble(uint32_t x)  { return x & 0x0FU; }
uint32_t highNibble(uint32_t x) { return (x >> 4) & 0x0FU; }

int main(void) {
    truthTables();

    /* === Whole-number bitwise === */
    uint32_t A = 12;    /* 00001100 */
    uint32_t B = 10;    /* 00001010 */

    printf("\n=== Whole-number bitwise ===\n");
    printf("A     = %2u  = ", A); printBinary(A, 8); printf("\n");
    printf("B     = %2u  = ", B); printBinary(B, 8); printf("\n");
    printf("A & B = %2u  = ", A & B); printBinary(A & B, 8); printf("\n");
    printf("A | B = %2u  = ", A | B); printBinary(A | B, 8); printf("\n");
    printf("A ^ B = %2u  = ", A ^ B); printBinary(A ^ B, 8); printf("\n");

    uint32_t notA = ~A;            /* full 32 bits inverted */
    printf("~A           = "); printBinary(notA, 32); printf(" = %u\n", notA);
    printf("~A & 0xFF    = "); printBinary(notA & 0xFFU, 8);
    printf(" = %u (only the low 8 bits)\n", notA & 0xFFU);

    /* === Left shift: multiply by 2^k === */
    printf("\n=== Left shift ===\n");
    uint32_t n = 13;
    for (int k = 0; k <= 4; k++) {
        uint32_t shifted = n << k;
        printf("%2u << %d = %4u = ", n, k, shifted);
        printBinary(shifted, 12);
        printf("\n");
    }

    /* === Right shift: divide by 2^k === */
    printf("\n=== Right shift ===\n");
    uint32_t big = 104;
    for (int k = 0; k <= 4; k++) {
        uint32_t shifted = big >> k;
        printf("%3u >> %d = %3u = ", big, k, shifted);
        printBinary(shifted, 8);
        printf("\n");
    }

    /* === Even/odd test via AND 1 === */
    printf("\n=== Even/odd via AND 1 ===\n");
    for (uint32_t i = 0; i < 6; i++) {
        printf("%u -> last bit = %u -> %s\n", i, i & 1U, (i & 1U) ? "odd" : "even");
    }

    /* === XOR swap === */
    printf("\n=== XOR swap ===\n");
    uint32_t x = 15, y = 99;
    printf("Before: x=%u, y=%u\n", x, y);
    xorSwap(&x, &y);
    printf("After:  x=%u, y=%u\n", x, y);

    x = 7; y = 7;
    printf("Before: x=%u, y=%u\n", x, y);
    xorSwap(&x, &y);
    printf("After:  x=%u, y=%u  (still 7,7 — XOR swap is safe with equal values)\n", x, y);

    /* === Masking nibbles === */
    printf("\n=== Masking nibbles ===\n");
    uint32_t bytes[] = {0xA5U, 0x3CU, 0xFFU, 0x00U, 0x12U};
    for (int i = 0; i < 5; i++) {
        printf("v = 0x%02X = ", bytes[i]); printBinary(bytes[i], 8);
        printf("  high=%2u  low=%2u\n", highNibble(bytes[i]), lowNibble(bytes[i]));
    }

    /* === Shift as fast multiply/divide === */
    printf("\n=== Shift as fast multiply/divide ===\n");
    printf("7 * 8   = %d  vs  7 << 3   = %d\n", 7 * 8, 7 << 3);
    printf("100 / 4 = %d  vs  100 >> 2 = %d\n", 100 / 4, 100 >> 2);

    /* === Caution: shifting by an amount equal to the width is UB === */
    printf("\n=== Width caution ===\n");
    uint32_t one = 1U;
    /* DO NOT do: one << 32  -- undefined behavior on uint32_t. */
    /* If you need 'all bits clear' use 0; for 'all bits set' use ~0U. */
    printf("All bits set:   ~0U = %u (=2^32-1)\n", ~one ^ ~one ? ~0U : ~0U);
    printf("All bits clear: 0   = 0\n");

    return 0;
}

/* Expected output:
=== Truth tables ===
A B | A&B  A|B  A^B  ~A
0 0 |  0    0    0    1
0 1 |  0    1    1    1
1 0 |  0    1    1    0
1 1 |  1    1    0    0

=== Whole-number bitwise ===
A     = 12  = 00001100
B     = 10  = 00001010
A & B =  8  = 00001000
A | B = 14  = 00001110
A ^ B =  6  = 00000110
~A           = 11111111111111111111111111110011 = 4294967283
~A & 0xFF    = 11110011 = 243 (only the low 8 bits)

=== Left shift ===
13 << 0 =   13 = 000000001101
13 << 1 =   26 = 000000011010
13 << 2 =   52 = 000000110100
13 << 3 =  104 = 000001101000
13 << 4 =  208 = 000011010000

=== Right shift ===
104 >> 0 = 104 = 01101000
104 >> 1 =  52 = 00110100
104 >> 2 =  26 = 00011010
104 >> 3 =  13 = 00001101
104 >> 4 =   6 = 00000110

=== Even/odd via AND 1 ===
0 -> last bit = 0 -> even
1 -> last bit = 1 -> odd
2 -> last bit = 0 -> even
3 -> last bit = 1 -> odd
4 -> last bit = 0 -> even
5 -> last bit = 1 -> odd

=== XOR swap ===
Before: x=15, y=99
After:  x=99, y=15
Before: x=7, y=7
After:  x=7, y=7  (still 7,7 — XOR swap is safe with equal values)

=== Masking nibbles ===
v = 0xA5 = 10100101  high=10  low= 5
v = 0x3C = 00111100  high= 3  low=12
v = 0xFF = 11111111  high=15  low=15
v = 0x00 = 00000000  high= 0  low= 0
v = 0x12 = 00010010  high= 1  low= 2

=== Shift as fast multiply/divide ===
7 * 8   = 56  vs  7 << 3   = 56
100 / 4 = 25  vs  100 >> 2 = 25

=== Width caution ===
All bits set:   ~0U = 4294967295 (=2^32-1)
All bits clear: 0   = 0
*/
```

## Explanation

### Why XOR swap works

Three identities make XOR swap work:

1. `x ^ x = 0` — anything XOR'd with itself is zero.
2. `x ^ 0 = x` — anything XOR'd with zero is itself.
3. XOR is associative and commutative — `(a ^ b) ^ c = a ^ (b ^ c)` and `a ^ b = b ^ a`.

Now trace it. Start with `a = A`, `b = B`.

```
Step 1: a = a ^ b           // a = A ^ B,   b = B
Step 2: b = a ^ b           // b = (A^B) ^ B = A ^ (B^B) = A ^ 0 = A
Step 3: a = a ^ b           // a = (A^B) ^ A = B ^ (A^A) = B ^ 0 = B
End:    a = B,  b = A
```

The same trick is the basis of "the unique element" puzzle in Tutorial 04 — XOR cancels duplicates.

### Why shifting is multiplication and division

Look at how positional notation works in binary: bit `i` is worth `2ⁱ`. If every bit moves one position to the left, every contribution doubles:

```
Before:  b₃ b₂ b₁ b₀  (worth 8b₃ + 4b₂ + 2b₁ + b₀)
After:   b₃ b₂ b₁ b₀ 0  (worth 16b₃ + 8b₂ + 4b₁ + 2b₀ + 0)
```

That's exactly `2 × original`. Each shift by 1 doubles. Shift by `k`, multiply by `2ᵏ`.

Right shift is the reverse — except for one quirk: it always rounds *down*. `7 >> 1 = 3`, not `3.5`. For non-negative numbers, `n >> k` is `Math.floor(n / 2^k)`. For negatives, `>>` (arithmetic) rounds toward `−∞`: `-7 >> 1 = -4`, not `-3`. Don't use right shift as a substitute for division by 2 on possibly-negative values.

### Complexity

All bitwise operators on a fixed-width integer are O(1) — a single CPU instruction. They don't depend on the value, only on the width of the type. This is why they're so attractive: any time you can replace an O(n) loop with bit math, you've collapsed `n` operations into one.

| Operation | Time | Space |
|-----------|------|-------|
| `a & b`, `a \| b`, `a ^ b`, `~a` | O(1) | O(1) |
| `a << k`, `a >> k` | O(1) | O(1) |
| Masking, even/odd, sign test | O(1) | O(1) |
| XOR swap | O(1) | O(1) — no temp variable |

When we work with arbitrary-width values (BigInt or arrays of words), each of these becomes O(w) where `w` is the number of words. For 32- or 64-bit fixed types, treat them as O(1).

### Reading hex literals

You'll see hex (base 16) constants everywhere in bit code: `0xFF`, `0x0F`, `0xDEAD`. Each hex digit is exactly 4 bits, so hex is a compact way to write bit patterns:

| Hex | Binary |
|-----|--------|
| `0` | `0000` |
| `5` | `0101` |
| `A` | `1010` |
| `F` | `1111` |

So `0xA5 = 1010 0101`. Once you internalize the 16-entry hex-to-bits table, reading `0xDEADBEEF` becomes as natural as reading `12345678`.

## Caution

**"`A | B` gave me 0 instead of OR'ing the bits."** You probably wrote `||` (logical OR) instead of `|` (bitwise OR). `||` returns one of the two operands as a whole truth value; `|` operates on every bit. The same trap exists with `&&` vs `&` and `!` vs `~`.

**"`~5` is `-6`, not `2`."** `~` flips *all* the bits — all 32 of them. The visible-low bits of `~5` look like `...11111010`, which is `−6` in two's complement. To see only the low byte, mask: `~5 & 0xFF` gives `250` (`11111010`).

**"My shift by 32 produced something weird."** Shifting an `n`-bit type by `n` or more is undefined behavior in C (and in JS the count is taken `mod 32`). Keep shift counts in `[0, 31]` for 32-bit values and `[0, 63]` for 64-bit values.

**"I tried `n / 2` for negative `n` and got a different answer than `n >> 1`."** That's expected. Integer division rounds toward zero (`-7 / 2 = -3`); arithmetic right shift rounds toward `−∞` (`-7 >> 1 = -4`). They agree on non-negative values only.

**"My JS bitwise op silently truncated my number."** JS bitwise ops convert to signed 32-bit before operating. Anything above `2³¹ − 1` will be wrong. Use BigInt for wider values.

## Tips

- **Memorize the operator symbols.** `&`, `|`, `^`, `~`, `<<`, `>>`, `>>>` (JS only). It's a small set, you'll use them constantly.
- **Use hex for bit constants, not decimal.** `0xFF` is obviously 8 bits. `255` doesn't tell you anything about its bit pattern.
- **Print before you debug.** When a bit operation goes wrong, print both operands and the result in binary using `printBinary`. The bug becomes visible.
- **Trust the truth tables.** When you're stuck, go column by column: "what does this op produce when both bits are X?" Reasoning bit-by-bit always works.
- The next tutorial uses these operators to build the four canonical bit operations: set, clear, toggle, and test a single bit.

## Practice Exercises

**Exercise 1 — Bit-level arithmetic verification**
Write a function that, for two 8-bit unsigned values `a` and `b`, prints all six results: `a&b`, `a|b`, `a^b`, `~a` (low 8 bits), `a<<1`, `a>>1`. Each should be printed as both decimal and 8-bit binary. Test with a few pairs by hand first, then verify with the program. Implement in both languages.

**Exercise 2 — Toggle case using bit 5**
You learned that `'A'` and `'a'` differ only in bit 5 (value 32). Write `flipCase(c)` that converts an uppercase letter to lowercase and vice versa using exactly one XOR. (Hint: `c ^ 0x20`.) Then write `toLower(c)` (force bit 5 on, with `|`) and `toUpper(c)` (force bit 5 off, with `& ~0x20`). Test with `'A'`, `'z'`, `'M'`, `'q'`. State the time complexity. Implement in both languages.

**Exercise 3 — Pack two values into one word**
You have a temperature value in the range 0..255 and a humidity value in the range 0..255. Pack them into a single 16-bit number with temperature in the high byte and humidity in the low byte. Then write the unpacker. Use only `<<`, `>>`, `&`, and `|`. Example: `pack(72, 33) = 0x4821 = 18465`; `unpack(18465) = (72, 33)`. Implement in both languages.

**Exercise 4 — XOR swap with arrays**
Use `xorSwap` to reverse an array in place — swap `arr[0]` with `arr[n-1]`, `arr[1]` with `arr[n-2]`, etc. Compare to a normal swap with a temp variable. Both are O(n) time, O(1) extra space. Implement in both languages. (Note: if both indices point to the same element, XOR swap zeroes it out — guard against that.)
