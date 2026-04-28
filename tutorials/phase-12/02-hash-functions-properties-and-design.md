---
id: hash-functions-properties-and-design
phase: 12
phase_title: Hash Tables
sequence: 2
title: Hash Functions — Properties and Design
hints:
  - A good hash function is deterministic, uniform, and fast — it should spread keys evenly across all buckets with minimal computation
  - The polynomial rolling hash (multiply by a prime, add character) fixes the anagram collision problem of simple character sums
---

## Description

Last tutorial we used a sum-of-characters hash. It worked, but it was terrible — anagrams collide, and distribution is uneven. Let's build hash functions that actually work.

### What makes a good hash function?

A hash function h(key) → index must have these properties:

1. **Deterministic:** Same key always produces the same hash. If `h("cat") = 5` today, it must be 5 tomorrow.

2. **Uniform distribution:** Keys should spread evenly across all table slots. If your table has 100 slots, each slot should get roughly 1% of the keys — not 50% in slot 0 and 0% everywhere else.

3. **Fast to compute:** The whole point is O(1) lookup. If the hash function itself takes O(n²), you've lost the advantage.

4. **Avalanche effect:** Small changes in the key should produce big changes in the hash. "cat" and "bat" should hash to very different indices, not neighboring ones.

### Integer hashing

For integer keys, the simplest hash is:

```
h(key) = key MOD tableSize
```

This works, but has a subtle problem. If `tableSize = 10` and your keys are all multiples of 10 (10, 20, 30, ...), they all hash to 0. Using a **prime number** for the table size avoids this pattern. If `tableSize = 11`, then 10→10, 20→9, 30→8, 40→7 — nicely spread.

### String hashing: polynomial rolling hash

The standard approach for strings multiplies each character by a power of a prime:

```
h("cat") = 'c'·p² + 'a'·p¹ + 't'·p⁰

With p = 31:
h("cat") = 99·961 + 97·31 + 116·1 = 95139 + 3007 + 116 = 98262
```

The prime multiplier (commonly 31 or 37) ensures that character position matters — "cat" and "tac" get different hashes. This fixes the anagram problem completely.

### Why prime numbers?

Primes are everywhere in hashing:
- **Table size:** A prime table size ensures that keys don't cluster on multiples of common factors.
- **Hash multiplier:** A prime like 31 distributes bits more evenly than, say, 32 (a power of 2).

Java's `String.hashCode()` uses exactly this formula with multiplier 31. It's fast (31 = 32 - 1, so `31 * x` can be computed as `(x << 5) - x` using bit shifts) and distributes well.

## Pseudocode

### Polynomial rolling hash

```
FUNCTION hashString(key, tableSize)
    SET hash ← 0
    SET prime ← 31
    FOR i ← 0 TO length(key) - 1
        SET hash ← hash * prime + ASCII(key[i])
    RETURN hash MOD tableSize
```

### DJB2 hash (Daniel J. Bernstein)

```
FUNCTION djb2(key, tableSize)
    SET hash ← 5381
    FOR each character c IN key
        SET hash ← hash * 33 + ASCII(c)
    RETURN hash MOD tableSize
```

### Integer hash (modular)

```
FUNCTION hashInt(key, tableSize)
    // Multiply by a large prime to spread bits, then mod
    SET hash ← key * 2654435761
    RETURN hash MOD tableSize
```

## JavaScript Implementation

```javascript
// hash-functions.js

// === HASH FUNCTION COLLECTION ===

// 1. Sum of characters (BAD — shown for comparison)
function hashSum(key, size) {
    let h = 0;
    for (let i = 0; i < key.length; i++) h += key.charCodeAt(i);
    return h % size;
}

// 2. Polynomial rolling hash (GOOD)
function hashPoly(key, size) {
    let h = 0;
    const prime = 31;
    for (let i = 0; i < key.length; i++) {
        h = (h * prime + key.charCodeAt(i)) % size;
    }
    return h;
}

// 3. DJB2 (GOOD — widely used)
function hashDJB2(key, size) {
    let h = 5381;
    for (let i = 0; i < key.length; i++) {
        h = ((h * 33) + key.charCodeAt(i)) % size;
    }
    return h;
}

// 4. FNV-1a (GOOD — excellent distribution)
function hashFNV1a(key, size) {
    let h = 2166136261;  // FNV offset basis (32-bit)
    for (let i = 0; i < key.length; i++) {
        h ^= key.charCodeAt(i);
        h = (h * 16777619) % (2 ** 32);  // FNV prime (32-bit)
    }
    return h % size;
}

// === ANAGRAM TEST ===

console.log("=== Anagram test — does character order matter? ===");
const anagrams = ["cat", "act", "tac", "atc", "cta", "tca"];
const tableSize = 100;

console.log("Sum hash (BAD):");
for (const word of anagrams) {
    console.log(`  hash("${word}") = ${hashSum(word, tableSize)}`);
}

console.log("Polynomial hash (GOOD):");
for (const word of anagrams) {
    console.log(`  hash("${word}") = ${hashPoly(word, tableSize)}`);
}

// === AVALANCHE TEST ===

console.log("\n=== Avalanche — small key change, big hash change ===");
const pairs = [["cat", "bat"], ["cat", "car"], ["cat", "cats"], ["abc", "abd"]];

for (const [a, b] of pairs) {
    const ha = hashPoly(a, 1000);
    const hb = hashPoly(b, 1000);
    console.log(`  poly("${a}")=${ha}, poly("${b}")=${hb}, diff=${Math.abs(ha - hb)}`);
}

// === DISTRIBUTION COMPARISON ===

console.log("\n=== Distribution: 10,000 English-like words into 20 buckets ===");

function generateWord() {
    // Generate random word 3-10 chars
    const len = 3 + Math.floor(Math.random() * 8);
    let word = "";
    for (let i = 0; i < len; i++) {
        word += String.fromCharCode(97 + Math.floor(Math.random() * 26));
    }
    return word;
}

function testDistribution(name, hashFn, wordCount, buckets) {
    const dist = new Array(buckets).fill(0);
    const words = [];
    for (let i = 0; i < wordCount; i++) words.push(generateWord());

    for (const word of words) {
        dist[hashFn(word, buckets)]++;
    }

    // Compute standard deviation (lower = more uniform)
    const mean = wordCount / buckets;
    let variance = 0;
    for (let i = 0; i < buckets; i++) {
        variance += (dist[i] - mean) ** 2;
    }
    const stddev = Math.sqrt(variance / buckets);

    console.log(`\n  ${name} (ideal: ${mean} per bucket, stddev: ${stddev.toFixed(1)}):`);
    for (let i = 0; i < buckets; i++) {
        const bar = "#".repeat(Math.round(dist[i] / 25));
        console.log(`    [${String(i).padStart(2)}] ${String(dist[i]).padStart(4)} ${bar}`);
    }
}

testDistribution("Sum (BAD)", hashSum, 10000, 20);
testDistribution("Polynomial", hashPoly, 10000, 20);
testDistribution("DJB2", hashDJB2, 10000, 20);

// === WHY PRIME TABLE SIZE MATTERS ===

console.log("\n=== Prime vs non-prime table size (integer keys) ===");

function hashInt(key, size) {
    return key % size;
}

// Keys that are multiples of 5
const keys = [];
for (let i = 0; i < 100; i++) keys.push(i * 5);

function countUsedBuckets(keys, size) {
    const used = new Set();
    for (const k of keys) used.add(hashInt(k, size));
    return used.size;
}

console.log("  100 keys that are multiples of 5:");
console.log(`    Table size 10 (not prime):  ${countUsedBuckets(keys, 10)} of 10 buckets used`);
console.log(`    Table size 12 (not prime):  ${countUsedBuckets(keys, 12)} of 12 buckets used`);
console.log(`    Table size 11 (prime):      ${countUsedBuckets(keys, 11)} of 11 buckets used`);
console.log(`    Table size 13 (prime):      ${countUsedBuckets(keys, 13)} of 13 buckets used`);

// === POLYNOMIAL HASH INTERNALS ===

console.log("\n=== Polynomial hash — why position matters ===");
function hashPolyTrace(key, size) {
    let h = 0;
    const prime = 31;
    console.log(`  hash("${key}"), prime = ${prime}:`);
    for (let i = 0; i < key.length; i++) {
        const oldH = h;
        h = (h * prime + key.charCodeAt(i)) % size;
        console.log(`    h = ${oldH} * ${prime} + ${key.charCodeAt(i)} ('${key[i]}') = ${h} (mod ${size})`);
    }
    console.log(`    Final: ${h}`);
    return h;
}
hashPolyTrace("cat", 100);
hashPolyTrace("tac", 100);

// Expected output:
// === Anagram test ===
// Sum hash: all anagrams get same value (BAD)
// Polynomial hash: each anagram gets different value (GOOD)
// === Avalanche ===
// Small changes produce large hash differences
// === Distribution ===
// Sum: uneven bars, high stddev
// Polynomial/DJB2: roughly even bars, low stddev
// === Prime table size ===
// Non-prime: fewer buckets used; prime: all buckets used
```

## C99 Implementation

```c
/* hash-functions.c */
/* Compile: gcc -std=c99 -Wall hash-functions.c -o hash-functions -lm */

#include <stdio.h>
#include <string.h>
#include <stdlib.h>
#include <math.h>

/* === HASH FUNCTIONS === */

/* 1. Sum of characters (BAD) */
int hashSum(const char *key, int size) {
    int h = 0;
    for (int i = 0; key[i]; i++) h += (unsigned char)key[i];
    return h % size;
}

/* 2. Polynomial rolling hash (GOOD) */
int hashPoly(const char *key, int size) {
    long h = 0;
    const int prime = 31;
    for (int i = 0; key[i]; i++) {
        h = (h * prime + (unsigned char)key[i]) % size;
    }
    return (int)h;
}

/* 3. DJB2 (GOOD) */
int hashDJB2(const char *key, int size) {
    unsigned long h = 5381;
    for (int i = 0; key[i]; i++) {
        h = h * 33 + (unsigned char)key[i];
    }
    return (int)(h % size);
}

/* 4. FNV-1a (GOOD) */
int hashFNV1a(const char *key, int size) {
    unsigned int h = 2166136261u;
    for (int i = 0; key[i]; i++) {
        h ^= (unsigned char)key[i];
        h *= 16777619u;
    }
    return (int)(h % size);
}

/* Generate random word */
void randomWord(char *buf, int maxLen) {
    int len = 3 + rand() % 8;
    if (len >= maxLen) len = maxLen - 1;
    for (int i = 0; i < len; i++) buf[i] = 'a' + rand() % 26;
    buf[len] = '\0';
}

int main(void) {
    srand(42);

    /* === Anagram test === */
    printf("=== Anagram test — does character order matter? ===\n");
    const char *anagrams[] = {"cat", "act", "tac", "atc", "cta", "tca"};
    int tableSize = 100;

    printf("Sum hash (BAD):\n");
    for (int i = 0; i < 6; i++) {
        printf("  hash(\"%s\") = %d\n", anagrams[i], hashSum(anagrams[i], tableSize));
    }

    printf("Polynomial hash (GOOD):\n");
    for (int i = 0; i < 6; i++) {
        printf("  hash(\"%s\") = %d\n", anagrams[i], hashPoly(anagrams[i], tableSize));
    }

    /* === Avalanche test === */
    printf("\n=== Avalanche — small change, big difference ===\n");
    const char *pairs[][2] = {{"cat","bat"}, {"cat","car"}, {"cat","cats"}, {"abc","abd"}};
    for (int i = 0; i < 4; i++) {
        int ha = hashPoly(pairs[i][0], 1000);
        int hb = hashPoly(pairs[i][1], 1000);
        printf("  poly(\"%s\")=%d, poly(\"%s\")=%d, diff=%d\n",
               pairs[i][0], ha, pairs[i][1], hb, abs(ha - hb));
    }

    /* === Distribution comparison === */
    printf("\n=== Distribution: 10000 words into 20 buckets ===\n");

    int buckets = 20;
    int wordCount = 10000;

    /* Generate words once */
    char words[10000][12];
    for (int i = 0; i < wordCount; i++) {
        randomWord(words[i], 12);
    }

    /* Test each hash function */
    typedef struct { const char *name; int (*fn)(const char*, int); } HashFn;
    HashFn functions[] = {
        {"Sum (BAD)", hashSum},
        {"Polynomial", hashPoly},
        {"DJB2", hashDJB2},
        {"FNV-1a", hashFNV1a}
    };

    for (int f = 0; f < 4; f++) {
        int dist[20] = {0};
        for (int i = 0; i < wordCount; i++) {
            dist[functions[f].fn(words[i], buckets)]++;
        }

        /* Compute standard deviation */
        double mean = (double)wordCount / buckets;
        double variance = 0;
        for (int i = 0; i < buckets; i++) {
            variance += (dist[i] - mean) * (dist[i] - mean);
        }
        double stddev = sqrt(variance / buckets);

        printf("\n  %s (ideal: %.0f per bucket, stddev: %.1f):\n",
               functions[f].name, mean, stddev);
        for (int i = 0; i < buckets; i++) {
            printf("    [%2d] %4d ", i, dist[i]);
            for (int b = 0; b < dist[i] / 25; b++) printf("#");
            printf("\n");
        }
    }

    /* === Prime vs non-prime table size === */
    printf("\n=== Prime vs non-prime table size (integer keys) ===\n");
    printf("  100 keys that are multiples of 5:\n");

    int testSizes[] = {10, 12, 11, 13};
    const char *labels[] = {"10 (not prime)", "12 (not prime)", "11 (prime)", "13 (prime)"};
    for (int s = 0; s < 4; s++) {
        int sz = testSizes[s];
        int used[100] = {0};
        int uniqueBuckets = 0;
        for (int i = 0; i < 100; i++) {
            int idx = (i * 5) % sz;
            if (!used[idx]) { used[idx] = 1; uniqueBuckets++; }
        }
        printf("    Table size %s: %d of %d buckets used\n",
               labels[s], uniqueBuckets, sz);
    }

    /* === Polynomial trace === */
    printf("\n=== Polynomial hash — step by step ===\n");
    const char *traceWords[] = {"cat", "tac"};
    for (int w = 0; w < 2; w++) {
        const char *word = traceWords[w];
        long h = 0;
        int prime = 31;
        printf("  hash(\"%s\"), prime = %d:\n", word, prime);
        for (int i = 0; word[i]; i++) {
            long oldH = h;
            h = (h * prime + (unsigned char)word[i]) % 100;
            printf("    h = %ld * %d + %d ('%c') = %ld (mod 100)\n",
                   oldH, prime, (unsigned char)word[i], word[i], h);
        }
        printf("    Final: %ld\n", h);
    }

    printf("\n=== Summary ===\n");
    printf("Sum of chars:    O(n), but anagrams collide, uneven distribution\n");
    printf("Polynomial (31): O(n), position-aware, good distribution\n");
    printf("DJB2:            O(n), excellent distribution, widely used\n");
    printf("FNV-1a:          O(n), excellent avalanche, XOR + multiply\n");
    printf("Always use a prime table size for best distribution\n");

    return 0;
}

/* Expected output:
   Anagram test shows sum gives same hash for all, poly gives different
   Avalanche shows small key changes produce large hash changes
   Distribution shows sum is uneven, others are roughly uniform
   Prime table sizes use more buckets than non-prime
*/
```

## Explanation

### Why the polynomial hash works

The key insight is that each character is multiplied by a different power of the prime:

```
h("cat") = c·31² + a·31¹ + t·31⁰ = 99·961 + 97·31 + 116
h("tac") = t·31² + a·31¹ + c·31⁰ = 116·961 + 97·31 + 99
```

The position-dependent weights make "cat" ≠ "tac". The sum-of-characters hash gives both the same value because it ignores position entirely.

In code, we compute this iteratively using **Horner's method** (to avoid computing powers explicitly):

```
h = 0
h = h * 31 + 'c'  →  99
h = h * 31 + 'a'  →  99*31 + 97 = 3166
h = h * 31 + 't'  →  3166*31 + 116 = 98262
```

Each multiplication by 31 effectively shifts previous characters left by one "position", making room for the next character. This is the same idea as how the decimal number 123 = 1·100 + 2·10 + 3·1.

### DJB2 — the practical choice

DJB2 was created by Daniel J. Bernstein. It starts with the magic number 5381 (a prime) and uses multiplier 33:

```
h = 5381
h = h * 33 + char
```

Why 5381? Why 33? Bernstein tested many constants empirically and found this combination produced excellent distribution across English words. It's fast, simple, and has been battle-tested for decades.

### FNV-1a — XOR then multiply

FNV-1a (Fowler-Noll-Vo) takes a different approach:

```
h = offset_basis (2166136261)
FOR each byte:
    h = h XOR byte
    h = h * FNV_prime (16777619)
```

The XOR mixes the character bits into the hash, and the multiplication spreads them across all bits. This produces excellent **avalanche** — changing one input bit changes roughly half the output bits.

### Choosing table size

```
Table size 10 with keys 0, 5, 10, 15, 20, 25, 30:
  0 % 10 = 0
  5 % 10 = 5
  10 % 10 = 0    ← collision with 0
  15 % 10 = 5    ← collision with 5
  20 % 10 = 0    ← collision with 0, 10
  ...            Only buckets 0 and 5 are used!

Table size 11 (prime) with same keys:
  0 % 11 = 0
  5 % 11 = 5
  10 % 11 = 10
  15 % 11 = 4
  20 % 11 = 9
  25 % 11 = 3
  30 % 11 = 8    All different buckets!
```

A prime table size has no common factors with the key pattern, so keys can't cluster on multiples.

## Caution

**"A good hash function prevents all collisions."** Impossible. By the **pigeonhole principle**, if you have more keys than slots, at least two keys must share a slot. A good hash function minimizes collisions — it can't eliminate them.

**"Just use a random number as the hash."** A hash must be deterministic — the same key must always produce the same hash. If `h("cat")` returns 5 now and 7 later, you'll never find "cat" again.

**"Bigger table = better performance."** More slots reduce collisions, but waste memory. The sweet spot is a table about 1.3x to 2x the expected number of entries (load factor 0.5–0.75).

**"Hash functions must be complex to be good."** DJB2 is just `h * 33 + c` in a loop — simple and excellent. Complexity doesn't equal quality. What matters is uniform distribution.

## Tips

- **Java uses `h * 31 + c` for `String.hashCode()`.** This is the polynomial hash with prime 31. It's been in Java since version 1.0.
- **For integer keys, multiplicative hashing is common:** multiply by a large prime (like Knuth's 2654435761), then take the top bits. This distributes even sequential keys well.
- **Cryptographic hashes (SHA-256, MD5) are hash functions too**, but they're designed for security (collision resistance), not speed. They're overkill for hash tables — use DJB2 or FNV-1a instead.
- Next: what happens when two keys inevitably collide? We'll handle collisions with chaining (linked lists at each bucket).

## Practice Exercises

**Exercise 1 — Implement and compare three hash functions**
Implement sum-of-characters, polynomial (prime=31), and DJB2 for string keys. Hash the words `["hello", "world", "olleh", "dlrow", "abcde", "edcba"]` into a table of size 17 (prime). Print each hash value and identify which function produces collisions for the anagram pairs. Implement in both languages.

**Exercise 2 — Prime vs composite table sizes**
Generate 1000 random integers between 0 and 10000. Hash them (using key % tableSize) into tables of sizes 100, 101 (prime), 128 (power of 2), and 127 (prime). For each, compute the standard deviation of bucket counts. Which size gives the most uniform distribution? Implement in both languages.

**Exercise 3 — Build your own hash function**
Design a hash function that uses XOR and multiplication (similar to FNV-1a but your own constants). Test it on 5000 random words with table size 50. Compute the standard deviation of the distribution and compare against DJB2. Can you get within 10% of DJB2's uniformity? Implement in both languages.
