---
id: bits-and-binary-representation
phase: 5
phase_title: Bit Manipulation
sequence: 1
title: Bits and Binary Representation
hints:
  - A bit is the smallest possible piece of information — a single yes-or-no
  - Every number, character, and pixel in your computer is just a pattern of bits
---

## Description

So far we've treated numbers as numbers and characters as characters. But underneath, your computer doesn't actually know what a "5" is. It only knows two things: **on** and **off**. Everything else is built from that single distinction.

A **bit** (short for "binary digit") is a single value that is either `0` or `1`. That's it. One bit. One yes-or-no. One on-or-off.

Imagine a row of light switches:

```
Switches:   off  off  on   off  on   on   off  on
Bits:        0    0    1    0    1    1    0    1
```

That's an 8-bit pattern. By itself it's just a sequence of switches. But once we agree on a rule for how to read it as a number, it stops being switches and starts being information.

### Why a 16-year-old needs this

You learned arrays and searching. You know what `7 + 3` does. But you've never asked: how does the computer actually store the `7`? Why does an `int` in C have a maximum value? Why does `array[i]` work in O(1)? Why is hashing fast? All of these questions have the same answer: **bits**.

In Phase 12 we'll build hash tables that use bit operations for speed. In dynamic programming we'll represent small sets as a single integer. In graph algorithms we'll mark visited nodes using a bitmask. The whole rest of this curriculum sits on top of the idea you'll learn here.

### Decimal vs binary — the same idea, different base

You already know **positional notation** in base 10. The number `347` means:

```
   3        4        1
   ↓        ↓        ↓
3 × 100 + 4 × 10 + 1 × 1   =  341
   10²      10¹     10⁰
```

Each position is worth ten times the one to its right. We have ten digits (0-9), so the **base** is 10.

Binary works exactly the same way, except the base is 2 and we only have two digits (0 and 1). Each position is worth twice the one to its right.

```
Position:    7    6    5    4    3    2    1    0
Value:      128   64   32   16    8    4    2    1
            (2⁷) (2⁶) (2⁵) (2⁴) (2³) (2²) (2¹) (2⁰)
```

So the binary pattern `00101101` reads as:

```
0×128 + 0×64 + 1×32 + 0×16 + 1×8 + 1×4 + 0×2 + 1×1
   0  +  0  +  32  +  0  +  8  +  4  +  0  +  1   =  45
```

The bit at position 0 is called the **least significant bit (LSB)**. The bit at the highest position is the **most significant bit (MSB)**. We read binary numbers left-to-right just like decimal — MSB on the left, LSB on the right.

### Decimal → Binary by repeated division

To convert a decimal number to binary, divide by 2 over and over and collect the remainders **from bottom to top**:

```
45 ÷ 2 = 22 remainder 1   ← LSB
22 ÷ 2 = 11 remainder 0
11 ÷ 2 =  5 remainder 1
 5 ÷ 2 =  2 remainder 1
 2 ÷ 2 =  1 remainder 0
 1 ÷ 2 =  0 remainder 1   ← MSB

Read upward: 101101  →  00101101 (padded to 8 bits)
```

### Bytes and word sizes

Bits come in standard groupings:

| Name | Bits | Distinct values | Typical use |
|------|------|----------------|-------------|
| nibble | 4 | 16 | one hex digit |
| byte | 8 | 256 | a character, a small number |
| short / int16 | 16 | 65,536 | medium counter |
| int / int32 | 32 | ~4.29 billion | typical integer |
| long / int64 | 64 | ~1.8 × 10¹⁹ | big counter, timestamps |

An `n`-bit number can represent **2ⁿ** distinct values. That's why doubling the bit count squares the range, not doubles it.

### Signed numbers and two's complement (briefly)

How does the computer store a negative number? The standard trick is called **two's complement**.

For an 8-bit signed integer:
- The top bit (position 7) is reinterpreted as worth `-128` instead of `+128`.
- All other bits keep their normal positive values.

```
Bit pattern: 11111111
            -128 + 64 + 32 + 16 + 8 + 4 + 2 + 1 = -1

Bit pattern: 10000000
            -128 + 0 + 0 + 0 + 0 + 0 + 0 + 0 = -128

Bit pattern: 01111111
              0 + 64 + 32 + 16 + 8 + 4 + 2 + 1 = +127
```

So an 8-bit **signed** integer covers `-128` to `+127`. An 8-bit **unsigned** integer covers `0` to `255`. Same bits, different agreement about how to read them.

You don't need to memorize how two's complement arithmetic works internally yet. Just remember: in C, an `int` defaults to signed and the top bit means negative; an `unsigned int` doesn't have that special top bit.

### Characters as bit patterns (ASCII)

Computers store text as numbers. The classic agreement is **ASCII** — a table that maps each character to a number 0-127.

| Char | Decimal | Binary (8 bits) |
|------|---------|-----------------|
| `'A'` | 65 | `01000001` |
| `'B'` | 66 | `01000010` |
| `'a'` | 97 | `01100001` |
| `'0'` | 48 | `00110000` |
| `' '` | 32 | `00100000` |

Notice that `'a'` (97) is exactly `'A'` (65) plus 32. In binary, that's bit 5 flipped. We'll exploit this in Tutorial 03.

### JS gotcha: bitwise ops are 32-bit

JavaScript stores all numbers as 64-bit floats. **But the moment you use a bitwise operator** (`&`, `|`, `^`, `~`, `<<`, `>>`), JavaScript silently converts the value to a **signed 32-bit integer**, performs the operation, and converts back to a float. This means:

- The largest value you can safely use with bit ops is `2³¹ − 1 = 2147483647`.
- `1 << 31` is `-2147483648`, not `2147483648`, because the top bit is signed.
- Anything above 32 bits gets truncated to 32 bits.

For numbers larger than 32 bits, use **BigInt** (`1n << 50n`). We'll see this again in Tutorial 02.

## Pseudocode

```
// Convert decimal to binary as a string
FUNCTION decimalToBinary(n)
    IF n = 0
        RETURN "0"
    SET result ← ""
    WHILE n > 0
        SET bit ← n MOD 2
        SET result ← bit + result          // prepend, so MSB ends up first
        SET n ← n DIV 2                    // integer division
    RETURN result

// Convert binary string to decimal
FUNCTION binaryToDecimal(bits)
    SET value ← 0
    FOR i ← 0 TO length(bits) - 1
        SET value ← value × 2 + digit(bits[i])  // shift left, then add this bit
    RETURN value

// Print the bits of an integer (fixed width)
FUNCTION printBinary(n, width)
    FOR i ← width - 1 DOWN TO 0
        IF (n DIV 2^i) MOD 2 = 1
            PRINT "1"
        ELSE
            PRINT "0"
```

Trace `decimalToBinary(13)`:

| Step | n | n MOD 2 | result | n DIV 2 |
|------|---|---------|--------|---------|
| 1 | 13 | 1 | "1" | 6 |
| 2 | 6 | 0 | "01" | 3 |
| 3 | 3 | 1 | "101" | 1 |
| 4 | 1 | 1 | "1101" | 0 |

`13` in binary is `1101`. Verify: `8 + 4 + 0 + 1 = 13`. Correct.

## JavaScript Implementation

```javascript
// bits-and-binary.js — see what numbers really look like underneath

// === DECIMAL ↔ BINARY ===

function decimalToBinary(n) {
    if (n === 0) return "0";
    let result = "";
    let value = n;
    while (value > 0) {
        const bit = value % 2;        // grab least significant bit
        result = bit + result;        // prepend it
        value = Math.floor(value / 2); // shift right by one position
    }
    return result;
}

function binaryToDecimal(bits) {
    let value = 0;
    for (let i = 0; i < bits.length; i++) {
        const digit = bits[i] === "1" ? 1 : 0;
        value = value * 2 + digit;     // shift left, then add new bit
    }
    return value;
}

console.log("=== Decimal ↔ Binary ===");
for (const n of [0, 1, 2, 5, 13, 45, 128, 255]) {
    const bin = decimalToBinary(n);
    const back = binaryToDecimal(bin);
    console.log(`${n} -> ${bin} -> ${back}`);
}

// === FIXED-WIDTH BINARY (zero padded) ===

function toBinary(n, width = 8) {
    // The built-in toString(2) gives us the bits without the padding
    const raw = (n >>> 0).toString(2);   // >>> 0 forces unsigned 32-bit view
    return raw.padStart(width, "0");
}

console.log("\n=== Fixed-width 8-bit ===");
for (const n of [0, 1, 5, 13, 45, 128, 255]) {
    console.log(`${String(n).padStart(3)} = ${toBinary(n, 8)}`);
}

// === ASCII CHARACTERS AS BITS ===

console.log("\n=== ASCII characters ===");
for (const ch of ["A", "B", "a", "0", " "]) {
    const code = ch.charCodeAt(0);
    console.log(`'${ch}'  code=${code}  bits=${toBinary(code, 8)}`);
}

// 'a' (97) vs 'A' (65) — note bit 5 is the case bit
console.log("\nCase difference:");
console.log(`'A' = ${toBinary("A".charCodeAt(0), 8)}`);
console.log(`'a' = ${toBinary("a".charCodeAt(0), 8)}`);
console.log("Difference: bit 5 (the 32 column) flips");

// === HOW MANY VALUES FIT IN N BITS? ===

console.log("\n=== Bit width vs range ===");
for (const w of [4, 8, 16, 32]) {
    const values = 2 ** w;
    console.log(`${w} bits -> ${values} distinct values, unsigned range 0..${values - 1}`);
}

// === SIGNED VS UNSIGNED IN JS ===

console.log("\n=== JS bitwise ops are 32-bit signed ===");
console.log("1 << 30 =", 1 << 30);          // 1073741824 — fits, positive
console.log("1 << 31 =", 1 << 31);          // -2147483648 — top bit set, becomes negative
console.log("(1 << 31) >>> 0 =", (1 << 31) >>> 0);   // 2147483648 — unsigned view
console.log("1 << 32 =", 1 << 32);           // 1 — shifted off the end, equivalent to 1 << 0

// For values needing more than 32 bits, use BigInt:
console.log("\n=== BigInt for bigger values ===");
console.log("1n << 40n =", (1n << 40n).toString());   // 1099511627776
console.log("1n << 60n =", (1n << 60n).toString());   // 1152921504606846976

// === DECIMAL IN BINARY: TRACE TABLE ===

function traceConversion(n) {
    console.log(`\nConverting ${n} to binary by repeated division:`);
    console.log("step |  n  | n%2 | n/2 ");
    console.log("-----+-----+-----+-----");
    let step = 1;
    let value = n;
    let bits = "";
    while (value > 0) {
        const r = value % 2;
        const q = Math.floor(value / 2);
        console.log(`  ${step}  | ${String(value).padStart(3)} |  ${r}  | ${String(q).padStart(3)} `);
        bits = r + bits;
        value = q;
        step++;
    }
    console.log(`Result: ${bits}`);
}

traceConversion(13);
traceConversion(45);

// Expected output:
// === Decimal ↔ Binary ===
// 0 -> 0 -> 0
// 1 -> 1 -> 1
// 2 -> 10 -> 2
// 5 -> 101 -> 5
// 13 -> 1101 -> 13
// 45 -> 101101 -> 45
// 128 -> 10000000 -> 128
// 255 -> 11111111 -> 255
// === Fixed-width 8-bit ===
//   0 = 00000000
//   1 = 00000001
//   5 = 00000101
//  13 = 00001101
//  45 = 00101101
// 128 = 10000000
// 255 = 11111111
// === ASCII characters ===
// 'A'  code=65  bits=01000001
// 'B'  code=66  bits=01000010
// 'a'  code=97  bits=01100001
// '0'  code=48  bits=00110000
// ' '  code=32  bits=00100000
// Case difference:
// 'A' = 01000001
// 'a' = 01100001
// Difference: bit 5 (the 32 column) flips
// === Bit width vs range ===
// 4 bits -> 16 distinct values, unsigned range 0..15
// 8 bits -> 256 distinct values, unsigned range 0..255
// 16 bits -> 65536 distinct values, unsigned range 0..65535
// 32 bits -> 4294967296 distinct values, unsigned range 0..4294967295
// === JS bitwise ops are 32-bit signed ===
// 1 << 30 = 1073741824
// 1 << 31 = -2147483648
// (1 << 31) >>> 0 = 2147483648
// 1 << 32 = 1
// === BigInt for bigger values ===
// 1n << 40n = 1099511627776
// 1n << 60n = 1152921504606846976
```

## C99 Implementation

```c
/* bits-and-binary.c — see what numbers really look like underneath */
/* Compile: gcc -std=c99 -Wall bits-and-binary.c -o bits-and-binary */

#include <stdio.h>
#include <stdint.h>
#include <string.h>

/* === PRINT N AS A BINARY STRING (FIXED WIDTH) === */

void printBinary(uint32_t n, int width) {
    /* Walk from the highest bit down to bit 0, printing each one */
    for (int i = width - 1; i >= 0; i--) {
        uint32_t bit = (n >> i) & 1U;       /* shift the bit we want to position 0, mask it */
        printf("%u", bit);
    }
}

/* === DECIMAL TO BINARY VIA REPEATED DIVISION === */

void decimalToBinaryStr(uint32_t n, char *out) {
    if (n == 0) {
        strcpy(out, "0");
        return;
    }
    char tmp[33];           /* up to 32 bits + null terminator */
    int len = 0;
    while (n > 0) {
        tmp[len++] = (char)('0' + (n % 2));
        n /= 2;
    }
    /* tmp now holds bits in reverse order — reverse them into out */
    for (int i = 0; i < len; i++) {
        out[i] = tmp[len - 1 - i];
    }
    out[len] = '\0';
}

/* === BINARY STRING TO DECIMAL === */

uint32_t binaryToDecimal(const char *bits) {
    uint32_t value = 0;
    for (int i = 0; bits[i] != '\0'; i++) {
        value = value * 2 + (uint32_t)(bits[i] - '0');
    }
    return value;
}

int main(void) {
    /* === Decimal ↔ binary roundtrip === */
    printf("=== Decimal <-> Binary ===\n");
    uint32_t samples[] = {0, 1, 2, 5, 13, 45, 128, 255};
    for (int i = 0; i < 8; i++) {
        char buf[33];
        decimalToBinaryStr(samples[i], buf);
        uint32_t back = binaryToDecimal(buf);
        printf("%3u -> %s -> %u\n", samples[i], buf, back);
    }

    /* === Fixed-width 8-bit === */
    printf("\n=== Fixed-width 8-bit ===\n");
    for (int i = 0; i < 8; i++) {
        printf("%3u = ", samples[i]);
        printBinary(samples[i], 8);
        printf("\n");
    }

    /* === ASCII characters as bits === */
    printf("\n=== ASCII characters ===\n");
    char chars[] = {'A', 'B', 'a', '0', ' '};
    for (int i = 0; i < 5; i++) {
        char ch = chars[i];
        printf("'%c'  code=%3d  bits=", ch, ch);
        printBinary((uint32_t)(unsigned char)ch, 8);
        printf("\n");
    }

    printf("\nCase difference:\n");
    printf("'A' = ");
    printBinary((uint32_t)'A', 8);
    printf("\n'a' = ");
    printBinary((uint32_t)'a', 8);
    printf("\n(bit 5 — the 32 column — is the only difference)\n");

    /* === Range of an n-bit unsigned value === */
    printf("\n=== Bit width vs range ===\n");
    int widths[] = {4, 8, 16, 32};
    for (int i = 0; i < 4; i++) {
        int w = widths[i];
        if (w < 32) {
            uint32_t values = 1U << w;
            printf("%2d bits -> %u distinct values, unsigned range 0..%u\n",
                   w, values, values - 1);
        } else {
            /* 1U << 32 is undefined for 32-bit unsigned int; use a fixed message */
            printf("32 bits -> 4294967296 distinct values, unsigned range 0..4294967295\n");
        }
    }

    /* === Signed vs unsigned for the same bit pattern === */
    printf("\n=== Same bits, signed vs unsigned ===\n");
    uint32_t bits = 0xFFFFFFFFU;        /* all 32 bits set */
    int32_t  asSigned   = (int32_t)bits;
    uint32_t asUnsigned = bits;
    printf("Pattern: ");
    printBinary(bits, 32);
    printf("\n");
    printf("  as int32_t  = %d\n", asSigned);     /* -1 in two's complement */
    printf("  as uint32_t = %u\n", asUnsigned);    /* 4294967295 */

    /* The top bit alone */
    bits = 0x80000000U;                  /* only bit 31 set */
    printf("\nPattern: ");
    printBinary(bits, 32);
    printf("\n");
    printf("  as int32_t  = %d\n", (int32_t)bits); /* -2147483648 */
    printf("  as uint32_t = %u\n", bits);          /* 2147483648 */

    return 0;
}

/* Expected output:
=== Decimal <-> Binary ===
  0 -> 0 -> 0
  1 -> 1 -> 1
  2 -> 10 -> 2
  5 -> 101 -> 5
 13 -> 1101 -> 13
 45 -> 101101 -> 45
128 -> 10000000 -> 128
255 -> 11111111 -> 255
=== Fixed-width 8-bit ===
  0 = 00000000
  1 = 00000001
  2 = 00000010
  5 = 00000101
 13 = 00001101
 45 = 00101101
128 = 10000000
255 = 11111111
=== ASCII characters ===
'A'  code= 65  bits=01000001
'B'  code= 66  bits=01000010
'a'  code= 97  bits=01100001
'0'  code= 48  bits=00110000
' '  code= 32  bits=00100000
Case difference:
'A' = 01000001
'a' = 01100001
(bit 5 — the 32 column — is the only difference)
=== Bit width vs range ===
 4 bits -> 16 distinct values, unsigned range 0..15
 8 bits -> 256 distinct values, unsigned range 0..255
16 bits -> 65536 distinct values, unsigned range 0..65535
32 bits -> 4294967296 distinct values, unsigned range 0..4294967295
=== Same bits, signed vs unsigned ===
Pattern: 11111111111111111111111111111111
  as int32_t  = -1
  as uint32_t = 4294967295

Pattern: 10000000000000000000000000000000
  as int32_t  = -2147483648
  as uint32_t = 2147483648
*/
```

## Explanation

### Why the conversion algorithm works

When you write `45 = 32 + 8 + 4 + 1`, you're saying "45 has a 32, has an 8, has a 4, has a 1." In other words, in binary positions 5, 3, 2, and 0 are 1; the rest are 0. That gives `00101101`.

Repeated division by 2 extracts one bit at a time from the bottom:
- `45 % 2 = 1` — the value at position 0 is 1.
- `45 / 2 = 22`. We now ask the same question of `22`: what's *its* bit 0? That's actually bit 1 of the original 45.
- And so on. Each remainder is the next-higher bit.

That's why we collect the remainders bottom-up.

### Big-O of conversion

For a number `n`, the loop runs `⌊log₂(n)⌋ + 1` times — once per bit. So:

- **Time:** O(log n). Each iteration removes one bit. A 32-bit number has at most 32 iterations.
- **Space:** O(log n) for the output string. The integer `n` itself uses O(1) machine words, but the *string of bits* is proportional to the number of bits.

### Why `(n >>> 0)` in JavaScript

When JS converts a number for bitwise ops, the top bit becomes a sign bit. So `(-1).toString(2)` returns `"-1"` — JavaScript prints the sign and the magnitude, not the underlying bit pattern. The trick `(n >>> 0)` forces an **unsigned 32-bit** interpretation, so `(-1 >>> 0).toString(2)` returns `"11111111111111111111111111111111"` — the actual 32 bits.

### Why `unsigned int` / `uint32_t` in C

In C, shifting a signed integer left into the sign bit is *undefined behavior*, and shifting a negative integer right is *implementation-defined*. Both mean the compiler is allowed to surprise you. Using `unsigned int` (or `uint32_t` from `<stdint.h>`) makes the behavior portable and predictable: shifts always fill with zeros, no special meaning for the top bit.

`uint32_t` is even better than `unsigned int` because it's exactly 32 bits everywhere — on every platform, in every compiler. It's the right choice when bit count matters.

## Caution

**"`1 << 31` should be 2147483648, but JavaScript says it's negative."** Yes — JavaScript's bitwise ops are signed 32-bit. The top bit becomes the sign bit, so the result wraps to a negative number. Use `(1 << 31) >>> 0` to view it as unsigned, or use `BigInt` (`1n << 31n`) for proper big numbers.

**"My C shift is doing weird things."** You probably shifted a signed integer or shifted by 32 (or more). Both are not portable. Use `unsigned int` and keep shift amounts in the range `0..31` (or `0..63` for 64-bit types).

**"I confused MSB and LSB."** When we write `01000001` we read it left-to-right with MSB on the left. Position 0 is on the *right*. The expression `n >> i & 1` extracts bit `i`, where bit 0 is the rightmost.

**"Two's complement looks like dark magic."** It's just an agreement: "for a signed `n`-bit type, the top bit is worth `−2ⁿ⁻¹` instead of `+2ⁿ⁻¹`." That's the entire trick. Try it out: `1111` interpreted as 4-bit signed is `−8 + 4 + 2 + 1 = −1`.

## Tips

- **Memorize the powers of two up to 2¹⁰ (1024).** You'll see them everywhere: array sizes, hash table buckets, image dimensions, network buffers. If a number looks like 256, 512, 1024, 4096, or 65536, it's a power of two on purpose.
- **`8 bits = 1 byte` is non-negotiable in modern systems.** Memory sizes (KB, MB, GB) are all multiples of bytes.
- **Train your eye to read 8-bit patterns.** Practice converting random bytes to decimal and back. After a week it becomes effortless.
- You'll use this every single tutorial in this phase. The next one introduces operators that work directly on these bit patterns.

## Practice Exercises

**Exercise 1 — By-hand conversions**
Without writing any code, convert these numbers to 8-bit binary, then check using your `toBinary` function: 1, 2, 7, 10, 16, 31, 100, 200. Then convert these binary strings to decimal: `00000001`, `00001000`, `01010101`, `10101010`, `11110000`, `00001111`. Do the by-hand work first; the program is just for verification.

**Exercise 2 — Counting bits set the slow way**
Write `countOnes(n)` that returns how many `1` bits are in `n`'s binary representation. Use a loop that checks `n % 2` and divides by 2. Examples: `countOnes(0) = 0`, `countOnes(7) = 3`, `countOnes(255) = 8`, `countOnes(45) = 4`. State the time and space complexity. Implement in both languages. (We'll see a faster version in Tutorial 04.)

**Exercise 3 — Binary palindrome**
Write `isBinaryPalindrome(n)` that returns true if `n`'s binary representation reads the same forward and backward (ignoring leading zeros). Examples: `9` is `1001` — palindrome. `5` is `101` — palindrome. `6` is `110` — not a palindrome. Implement in both languages. State the time and space complexity in terms of the number of bits.
