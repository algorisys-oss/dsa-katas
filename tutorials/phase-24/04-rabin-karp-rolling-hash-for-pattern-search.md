---
id: rabin-karp-rolling-hash
phase: 24
phase_title: Tries and String Algorithms
sequence: 4
title: Rabin-Karp — Rolling Hash for Pattern Search
hints:
  - Instead of comparing characters one by one, compute a hash of the pattern and slide a window across the text, updating the hash in O(1) using the rolling hash formula
  - Hash collisions mean equal hashes don't guarantee equal strings — always verify with a character-by-character comparison when hashes match
---

## Description

In Tutorial 03, you learned brute force (O(nm)) and KMP (O(n+m)) for string matching. Now meet **Rabin-Karp**, a completely different approach: instead of comparing characters, compare **hash values**.

### The big idea

Imagine you're looking for the number 42 in a long sequence of numbers. Instead of carefully comparing digit by digit, you just check: "Is this number 42? No. Next number. Is this one 42? Yes!"

Rabin-Karp does the same for strings:
1. Compute a hash of the pattern
2. Slide a window of the same length across the text
3. Compute the hash of each window
4. If hashes match → probably a match (verify with actual comparison)
5. If hashes differ → definitely not a match (skip immediately)

```
Pattern: "CAT"  → hash = 67+65+84 = 216

Text: "THE CAT SAT"
      "THE" → hash = 232  ≠ 216 → skip
       "HE " → hash = 141 ≠ 216 → skip
        "E C" → hash = 136 ≠ 216 → skip
         " CA" → hash = 163 ≠ 216 → skip
          "CAT" → hash = 216 = 216 → verify! ✓ MATCH!
```

### Rolling hash — the clever trick

Computing a fresh hash for each window would be O(m) per position — no better than brute force. The key insight is the **rolling hash**: update the hash in O(1) by removing the outgoing character and adding the incoming one.

```
Window: [A B C D] → hash(ABCD)
Next:     [B C D E] → hash(BCDE)

Rolling update:
  hash(BCDE) = hash(ABCD) - contribution of A + contribution of E

Like a conveyor belt: one item falls off the left, one joins the right.
```

For this to work mathematically, we use **polynomial hashing**:

```
hash("ABC") = A × d² + B × d¹ + C × d⁰    (d = base, like 256)

hash("BCD") = (hash("ABC") - A × d²) × d + D

Step 1: Remove 'A' from the highest position
Step 2: Shift everything left (multiply by d)
Step 3: Add 'D' at the lowest position
```

All arithmetic is done modulo a large prime to prevent overflow and keep hashes bounded.

### Why use Rabin-Karp over KMP?

| | KMP | Rabin-Karp |
|---|-----|------------|
| Worst case | O(n + m) always | O(nm) with bad hash |
| Average case | O(n + m) | O(n + m) |
| Multiple patterns | Run once per pattern | Natural extension! |
| Implementation | Failure function (tricky) | Hashing (simpler) |

Rabin-Karp really shines for **multiple pattern search** — checking if ANY of k patterns appear in a text. With KMP, you'd run k separate searches. With Rabin-Karp, you hash all k patterns and check each window against the set of pattern hashes.

## Pseudocode

```
// --- Polynomial rolling hash ---

CONSTANTS:
    BASE ← 256            // number of possible characters
    MOD ← 1000000007      // large prime to prevent overflow

FUNCTION rabinKarp(text, pattern):
    n ← length(text)
    m ← length(pattern)
    IF m > n: RETURN []

    // Precompute BASE^(m-1) mod MOD
    highPower ← 1
    FOR i ← 0 TO m - 2:
        highPower ← (highPower × BASE) mod MOD

    // Compute hash of pattern and first window
    patternHash ← 0
    windowHash ← 0
    FOR i ← 0 TO m - 1:
        patternHash ← (patternHash × BASE + pattern[i]) mod MOD
        windowHash ← (windowHash × BASE + text[i]) mod MOD

    matches ← []

    FOR i ← 0 TO n - m:
        IF windowHash = patternHash:
            // Hashes match — verify character by character
            IF text[i..i+m-1] = pattern:
                APPEND i TO matches

        // Compute hash for next window (rolling update)
        IF i < n - m:
            windowHash ← windowHash - text[i] × highPower
            windowHash ← windowHash × BASE + text[i + m]
            windowHash ← windowHash mod MOD
            IF windowHash < 0: windowHash ← windowHash + MOD

    RETURN matches


// --- Multiple pattern search ---

FUNCTION multiPatternSearch(text, patterns):
    patternHashes ← SET
    FOR each pattern IN patterns:
        hash ← computeHash(pattern)
        ADD (hash, pattern) TO patternHashes

    // Slide window for each pattern length (group by length)
    // ... (see implementation below)
```

## JavaScript implementation

```javascript
// === Rabin-Karp String Matching ===

const BASE = 256;
const MOD = 1000000007; // large prime

// Modular arithmetic helper (handles negative values)
function mod(n, m) {
    return ((n % m) + m) % m;
}

function rabinKarp(text, pattern) {
    const n = text.length;
    const m = pattern.length;
    const matches = [];
    let comparisons = 0;
    let hashComparisons = 0;

    if (m > n) return { matches, comparisons, hashComparisons };

    // Precompute BASE^(m-1) mod MOD
    let highPower = 1;
    for (let i = 0; i < m - 1; i++) {
        highPower = mod(highPower * BASE, MOD);
    }

    // Compute initial hashes
    let patternHash = 0;
    let windowHash = 0;
    for (let i = 0; i < m; i++) {
        patternHash = mod(patternHash * BASE + pattern.charCodeAt(i), MOD);
        windowHash = mod(windowHash * BASE + text.charCodeAt(i), MOD);
    }

    // Slide the window
    for (let i = 0; i <= n - m; i++) {
        hashComparisons++;

        if (windowHash === patternHash) {
            // Hash match — verify character by character
            let match = true;
            for (let j = 0; j < m; j++) {
                comparisons++;
                if (text[i + j] !== pattern[j]) {
                    match = false;
                    break;
                }
            }
            if (match) matches.push(i);
        }

        // Rolling hash update for next window
        if (i < n - m) {
            windowHash = mod(
                (windowHash - text.charCodeAt(i) * highPower) * BASE + text.charCodeAt(i + m),
                MOD
            );
        }
    }

    return { matches, comparisons, hashComparisons };
}

// === Multiple Pattern Search ===

function multiPatternRabinKarp(text, patterns) {
    const n = text.length;
    const results = new Map(); // pattern → [positions]

    // Group patterns by length
    const byLength = new Map();
    for (const pat of patterns) {
        if (!byLength.has(pat.length)) byLength.set(pat.length, []);
        byLength.get(pat.length).push(pat);
    }

    // For each pattern length, do one pass over the text
    for (const [m, pats] of byLength) {
        if (m > n) {
            for (const p of pats) results.set(p, []);
            continue;
        }

        // Hash all patterns of this length
        const patHashes = new Map();
        for (const pat of pats) {
            let h = 0;
            for (let i = 0; i < m; i++) {
                h = mod(h * BASE + pat.charCodeAt(i), MOD);
            }
            if (!patHashes.has(h)) patHashes.set(h, []);
            patHashes.get(h).push(pat);
            results.set(pat, []);
        }

        // Precompute highPower
        let highPower = 1;
        for (let i = 0; i < m - 1; i++) {
            highPower = mod(highPower * BASE, MOD);
        }

        // Compute initial window hash
        let windowHash = 0;
        for (let i = 0; i < m; i++) {
            windowHash = mod(windowHash * BASE + text.charCodeAt(i), MOD);
        }

        // Slide
        for (let i = 0; i <= n - m; i++) {
            if (patHashes.has(windowHash)) {
                // Check all patterns with this hash
                for (const pat of patHashes.get(windowHash)) {
                    if (text.substring(i, i + m) === pat) {
                        results.get(pat).push(i);
                    }
                }
            }

            if (i < n - m) {
                windowHash = mod(
                    (windowHash - text.charCodeAt(i) * highPower) * BASE + text.charCodeAt(i + m),
                    MOD
                );
            }
        }
    }

    return results;
}

// === Demonstrations ===

// Demo 1: Basic Rabin-Karp
console.log("=== Rabin-Karp — Basic ===\n");

const text1 = "the cat sat on the mat";
const pat1 = "the";

const rk1 = rabinKarp(text1, pat1);
console.log(`Text:    "${text1}"`);
console.log(`Pattern: "${pat1}"`);
console.log(`Found at: [${rk1.matches}]`);
console.log(`Hash comparisons: ${rk1.hashComparisons}`);
console.log(`Character comparisons: ${rk1.comparisons}`);

// Demo 2: Rolling hash step-by-step
console.log("\n=== Rolling Hash — Step by Step ===\n");

function rollingHashTrace(text, pattern) {
    const m = pattern.length;

    let highPower = 1;
    for (let i = 0; i < m - 1; i++) {
        highPower = mod(highPower * BASE, MOD);
    }

    let patHash = 0;
    for (let i = 0; i < m; i++) {
        patHash = mod(patHash * BASE + pattern.charCodeAt(i), MOD);
    }
    console.log(`Pattern "${pattern}" hash: ${patHash}\n`);

    let winHash = 0;
    for (let i = 0; i < m; i++) {
        winHash = mod(winHash * BASE + text.charCodeAt(i), MOD);
    }

    for (let i = 0; i <= text.length - m; i++) {
        const window = text.substring(i, i + m);
        const match = winHash === patHash ? " ← HASH MATCH!" : "";
        console.log(`  [${i}] "${window}" hash=${winHash}${match}`);

        if (i < text.length - m) {
            const oldChar = text[i];
            const newChar = text[i + m];
            winHash = mod(
                (winHash - text.charCodeAt(i) * highPower) * BASE + text.charCodeAt(i + m),
                MOD
            );
        }
    }
}

rollingHashTrace("ABCABD", "ABD");

// Demo 3: Worst case — many hash collisions
console.log("\n=== Hash Collision Scenario ===\n");

const worstText = "AAAAAAAAAA"; // 10 A's
const worstPat = "AAA";
const rkWorst = rabinKarp(worstText, worstPat);

console.log(`Text:    "${worstText}"`);
console.log(`Pattern: "${worstPat}"`);
console.log(`Found at: [${rkWorst.matches}]`);
console.log(`Hash comparisons: ${rkWorst.hashComparisons}`);
console.log(`Character comparisons: ${rkWorst.comparisons}`);
console.log("(All windows hash the same → must verify every position)");

// Demo 4: Multiple pattern search
console.log("\n=== Multiple Pattern Search ===\n");

const multiText = "the quick brown fox jumps over the lazy dog";
const patterns = ["the", "fox", "dog", "cat", "lazy", "quick"];

console.log(`Text: "${multiText}"`);
console.log(`Patterns: [${patterns.join(", ")}]\n`);

const multiResults = multiPatternRabinKarp(multiText, patterns);
for (const [pat, positions] of multiResults) {
    console.log(`  "${pat}": ${positions.length > 0 ? `found at [${positions}]` : "not found"}`);
}

// Demo 5: Comparing algorithms
console.log("\n=== Algorithm Comparison ===\n");

// Brute force for comparison
function bruteForce(text, pattern) {
    const matches = [];
    let comparisons = 0;
    for (let i = 0; i <= text.length - pattern.length; i++) {
        let j = 0;
        while (j < pattern.length && text[i + j] === pattern[j]) {
            comparisons++;
            j++;
        }
        if (j < pattern.length) comparisons++;
        if (j === pattern.length) matches.push(i);
    }
    return { matches, comparisons };
}

const testCases = [
    { text: "ABABABABAB", pattern: "ABAB", label: "Repetitive" },
    { text: "ABCDEFGHIJ", pattern: "GHI", label: "No repeats" },
    { text: "AAAAAAAAB", pattern: "AAAB", label: "Worst case" },
];

console.log("Text             Pattern  BF comps  RK hash  RK char");
console.log("───────────────  ───────  ────────  ───────  ───────");
for (const { text, pattern, label } of testCases) {
    const bf = bruteForce(text, pattern);
    const rk = rabinKarp(text, pattern);
    console.log(`${text.padEnd(17)}${pattern.padEnd(9)}${String(bf.comparisons).padEnd(10)}${String(rk.hashComparisons).padEnd(9)}${rk.comparisons}`);
}

// Demo 6: Why we need verification
console.log("\n=== Why Verification Matters ===\n");

console.log("Two different strings can have the same hash (collision).");
console.log("Example with a tiny modulus (MOD=7):\n");

const tinyMod = 7;
function tinyHash(s) {
    let h = 0;
    for (const ch of s) h = (h * 256 + ch.charCodeAt(0)) % tinyMod;
    return h;
}

const testStrings = ["AB", "CD", "EF", "GH", "IJ", "KL"];
for (const s of testStrings) {
    console.log(`  hash("${s}") mod ${tinyMod} = ${tinyHash(s)}`);
}
console.log("\nWith a large prime MOD (10^9+7), collisions are extremely rare.");
console.log("But they CAN happen, so always verify character-by-character!");

// Expected output:
// === Rabin-Karp — Basic ===
//
// Text:    "the cat sat on the mat"
// Pattern: "the"
// Found at: [0, 15]
// Hash comparisons: 20
// Character comparisons: 6
// ...
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define BASE 256
#define MOD 1000000007L

/* Modular arithmetic (handles negative values) */
long mod(long n, long m) {
    return ((n % m) + m) % m;
}

/* === Rabin-Karp Search === */

int rabin_karp(const char *text, const char *pattern, int matches[], int max_matches) {
    int n = (int)strlen(text);
    int m = (int)strlen(pattern);
    int count = 0;

    if (m > n) return 0;

    /* Precompute BASE^(m-1) mod MOD */
    long high_power = 1;
    for (int i = 0; i < m - 1; i++) {
        high_power = mod(high_power * BASE, MOD);
    }

    /* Compute initial hashes */
    long pat_hash = 0, win_hash = 0;
    for (int i = 0; i < m; i++) {
        pat_hash = mod(pat_hash * BASE + pattern[i], MOD);
        win_hash = mod(win_hash * BASE + text[i], MOD);
    }

    /* Slide the window */
    for (int i = 0; i <= n - m; i++) {
        if (win_hash == pat_hash) {
            /* Verify character by character */
            if (strncmp(text + i, pattern, m) == 0) {
                if (count < max_matches) {
                    matches[count++] = i;
                }
            }
        }

        /* Rolling hash update */
        if (i < n - m) {
            win_hash = mod(
                (win_hash - (long)text[i] * high_power) * BASE + text[i + m],
                MOD
            );
        }
    }

    return count;
}

/* === Hash computation for demonstration === */

long compute_hash(const char *s, int len) {
    long h = 0;
    for (int i = 0; i < len; i++) {
        h = mod(h * BASE + s[i], MOD);
    }
    return h;
}

int main(void) {
    int matches[100];

    /* === Basic search === */
    printf("=== Rabin-Karp ===\n\n");

    const char *text1 = "the cat sat on the mat";
    const char *pat1 = "the";

    int count = rabin_karp(text1, pat1, matches, 100);
    printf("Text:    \"%s\"\n", text1);
    printf("Pattern: \"%s\"\n", pat1);
    printf("Found at:");
    for (int i = 0; i < count; i++) printf(" %d", matches[i]);
    printf("\n");

    /* === Rolling hash trace === */
    printf("\n=== Rolling Hash Trace ===\n\n");

    const char *text2 = "ABCABD";
    const char *pat2 = "ABD";
    int m = (int)strlen(pat2);

    long high_power = 1;
    for (int i = 0; i < m - 1; i++) {
        high_power = mod(high_power * BASE, MOD);
    }

    long pat_hash = compute_hash(pat2, m);
    printf("Pattern \"%s\" hash: %ld\n\n", pat2, pat_hash);

    long win_hash = compute_hash(text2, m);
    int n = (int)strlen(text2);

    for (int i = 0; i <= n - m; i++) {
        printf("  [%d] \"%.3s\" hash=%ld%s\n",
               i, text2 + i, win_hash,
               win_hash == pat_hash ? " <- HASH MATCH!" : "");

        if (i < n - m) {
            win_hash = mod(
                (win_hash - (long)text2[i] * high_power) * BASE + text2[i + m],
                MOD
            );
        }
    }

    /* === Multiple patterns === */
    printf("\n=== Multiple Pattern Search ===\n\n");

    const char *multi_text = "the quick brown fox jumps over the lazy dog";
    const char *multi_pats[] = {"the", "fox", "dog", "cat"};
    int num_pats = 4;

    printf("Text: \"%s\"\n\n", multi_text);

    for (int p = 0; p < num_pats; p++) {
        count = rabin_karp(multi_text, multi_pats[p], matches, 100);
        printf("  \"%s\": ", multi_pats[p]);
        if (count > 0) {
            printf("found at");
            for (int i = 0; i < count; i++) printf(" %d", matches[i]);
        } else {
            printf("not found");
        }
        printf("\n");
    }

    /* === Worst case === */
    printf("\n=== Worst Case (all A's) ===\n\n");

    char worst_text[101];
    memset(worst_text, 'A', 100);
    worst_text[100] = '\0';

    count = rabin_karp(worst_text, "AAAB", matches, 100);
    printf("Text: 100 A's, Pattern: \"AAAB\"\n");
    printf("Matches: %d (none expected)\n", count);
    printf("Every window hashes the same -> every position requires verification\n");

    /* === Hash collision demo === */
    printf("\n=== Hash Collision Risk ===\n\n");
    printf("With MOD = %ld:\n", MOD);
    printf("  hash(\"AB\") = %ld\n", compute_hash("AB", 2));
    printf("  hash(\"CD\") = %ld\n", compute_hash("CD", 2));
    printf("  hash(\"the\") = %ld\n", compute_hash("the", 3));
    printf("  hash(\"cat\") = %ld\n", compute_hash("cat", 3));
    printf("Different strings, different hashes (usually).\n");
    printf("Large MOD makes collisions rare but not impossible.\n");

    return 0;
}

/* Expected output:
   === Rabin-Karp ===

   Text:    "the cat sat on the mat"
   Pattern: "the"
   Found at: 0 15

   === Rolling Hash Trace ===

   Pattern "ABD" hash: ...

     [0] "ABC" hash=...
     [1] "BCA" hash=...
     [2] "CAB" hash=...
     [3] "ABD" hash=... <- HASH MATCH!
   ...
*/
```

## Explanation

### The polynomial hash function

We treat each character as a digit in a base-d number system:

```
hash("ABC") = A × d² + B × d¹ + C × d⁰

With d = 256 (one byte per character):
hash("ABC") = 65 × 256² + 66 × 256 + 67
            = 65 × 65536 + 66 × 256 + 67
            = 4,259,840 + 16,896 + 67
            = 4,276,803

To prevent overflow: hash mod p (where p is a large prime)
hash("ABC") = 4,276,803 mod 1,000,000,007 = 4,276,803
```

### The rolling update formula

To slide the window one position right:

```
Window: text[i..i+m-1] → text[i+1..i+m]

Remove text[i] from the highest position:
  hash = hash - text[i] × d^(m-1)

Shift everything up one position:
  hash = hash × d

Add new character at the lowest position:
  hash = hash + text[i+m]

All mod p.

Formula: hash_new = (hash_old - text[i] × d^(m-1)) × d + text[i+m]  (mod p)
```

This is O(1) — just arithmetic, no matter how long the pattern is.

### Trace through an example

```
Text: "A B C A B D", Pattern: "ABD", d=256, p=10^9+7

d^(m-1) = 256^2 = 65536

Pattern hash: 65×65536 + 66×256 + 68 = 4,276,804

Window [0]: "ABC" = 65×65536 + 66×256 + 67 = 4,276,803
  4,276,803 ≠ 4,276,804 → skip

Window [1]: "BCA"
  Remove A: 4,276,803 - 65×65536 = 17,027
  Shift:    17,027 × 256 = 4,358,912
  Add A:    4,358,912 + 65 = 4,358,977
  4,358,977 ≠ 4,276,804 → skip

Window [2]: "CAB"
  (rolling update...)
  ≠ 4,276,804 → skip

Window [3]: "ABD"
  (rolling update...)
  = 4,276,804 → HASH MATCH!
  Verify: "ABD" = "ABD"? Yes → found at position 3!
```

### Why we need the modulus

Without mod, hash values grow exponentially:
```
hash("ABCDEFGHIJ") with d=256:
= 65 × 256⁹ + 66 × 256⁸ + ...
= a number with ~22 digits → overflows 64-bit integers!
```

The modulus keeps values bounded. We choose a large prime (10⁹+7) to minimize collisions.

### Collision probability

With modulus p and random strings, the probability of a false positive at any position is 1/p. Over n positions, expected false positives ≈ n/p.

With p = 10⁹+7 and n = 10⁶: expected false positives ≈ 0.001 — almost zero.

To further reduce collisions, use **double hashing**: compute two independent hashes with different bases and moduli. Both must match for a candidate.

### Complexity analysis

| Case | Time | When |
|------|------|------|
| Best/Average | O(n + m) | Few hash collisions |
| Worst | O(n × m) | Every window matches hash (e.g., "AAAA..." pattern "AA") |

**Space: O(1)** extra (just a few variables). This is better than KMP's O(m) for the failure table.

### Rabin-Karp for multiple patterns

The killer feature of Rabin-Karp: searching for k patterns simultaneously.

```
Patterns: "cat", "bat", "rat" (all length 3)

1. Hash all patterns → {hash("cat"), hash("bat"), hash("rat")}
2. Slide one window of length 3 across the text
3. At each position, check if window hash is in the set

Time: O(n + k×m) for preprocessing + O(n) for searching
      vs O(k × n) for running KMP k times
```

This is the idea behind tools like `grep -F` (searching for multiple fixed strings).

## Caution

- **Never skip verification.** Hash equality does NOT mean string equality. Always verify with character comparison when hashes match. Skipping this gives incorrect results.
- **Negative modular arithmetic.** The expression `(hash - char × highPower) × BASE` can go negative before mod. In C, `%` on negative numbers is implementation-defined. Use a helper: `((n % m) + m) % m`.
- **Integer overflow.** In C, `char × highPower` can overflow `int`. Use `long` or `long long` for all hash arithmetic.
- **Worst case is real.** Searching for "AAA" in "AAAAAAA..." hits O(nm) because every window matches the hash. KMP doesn't have this problem. If you need guaranteed O(n+m), use KMP.
- **The modulus must be prime.** Using a non-prime modulus (like 2³²) dramatically increases collision probability. Always use a large prime.

## Tips

- You've now seen three string matching algorithms: brute force (O(nm)), KMP (O(n+m) guaranteed), and Rabin-Karp (O(n+m) average). In practice, the choice depends on the situation:
  - **Single pattern, guaranteed performance:** KMP
  - **Multiple patterns:** Rabin-Karp
  - **Simple implementation, typical text:** Brute force (seriously — it's fast enough for most real-world text)
- The rolling hash technique appears beyond string matching — it's used in:
  - **Plagiarism detection:** Hash every k-word window of two documents and find matching hashes
  - **File deduplication (rsync):** Rolling hashes identify matching blocks between versions
  - **Git:** Content-addressable storage uses hashing extensively
- Looking back at this phase: tries (Tutorials 01-02) solve "find strings by prefix," while KMP and Rabin-Karp solve "find pattern within text." These are complementary tools for string processing.
- In Phase 25, you'll learn about more advanced data structures. The hashing ideas from Rabin-Karp connect to the hash tables you built in Phase 12.

## Practice exercises

1. **Implement double hashing:** Modify Rabin-Karp to use two different (base, modulus) pairs. Only report a match when BOTH hashes agree. Test with a text that causes a collision with single hashing.

2. **Plagiarism detector:** Given two documents (strings), find all common substrings of length k. Use Rabin-Karp to hash every k-length window of both documents, then find matching hashes. What's the time complexity?

3. **2D pattern matching:** Given a 2D text grid (n×n) and a 2D pattern (m×m), find all positions where the pattern appears. Extend Rabin-Karp: compute a rolling hash for each row, then combine row hashes into a column hash. What's the total time complexity?
