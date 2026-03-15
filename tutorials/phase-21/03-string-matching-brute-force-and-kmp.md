---
id: string-matching-kmp
phase: 21
phase_title: Tries and String Algorithms
sequence: 3
title: String Matching — Brute Force and KMP
hints:
  - Brute force checks every position in the text as a potential match start — this gives O(n×m) worst case when the pattern has repeating characters
  - KMP preprocesses the pattern into a failure function that tells you how far back to shift on a mismatch — this avoids rechecking characters and gives O(n+m) time
---

## Description

You've used "Find" (Ctrl+F) in a text editor thousands of times. Type a word, and it instantly highlights every occurrence in the document. How does this work?

This is the **string matching** (or **pattern searching**) problem: given a text of length n and a pattern of length m, find all positions where the pattern appears in the text.

```
Text:    "the cat sat on the mat"
Pattern: "the"
Matches: positions 0 and 15

Text:    "AAAAAAB"
Pattern: "AAAB"
Matches: position 3
```

### Brute force — the obvious approach

Try every starting position in the text. At each position, compare characters one by one.

```
Text:    A B C A B C A B D
Pattern: A B C A B D

Position 0: A B C A B C  ← mismatch at index 5 (C ≠ D)
Position 1:   B ← mismatch at index 0 (B ≠ A)
Position 2:     C ← mismatch (C ≠ A)
Position 3:       A B C A B D ← MATCH!
```

This works, but consider the worst case:

```
Text:    A A A A A A A A A B     (n=10)
Pattern: A A A A B               (m=5)

Position 0: A A A A B? No (A≠B). Checked 5 chars, found nothing.
Position 1: A A A A B? No. Another 5 checks.
Position 2: A A A A B? No. Another 5 checks.
...
Position 5: A A A A B? Yes! But we did 5×6 = 30 comparisons.
```

Worst case: O(n × m). For a 1-million-character text and 1000-character pattern, that's a billion comparisons.

### KMP — the clever fix

**Knuth-Morris-Pratt (KMP)** makes a key observation: when a mismatch occurs, we've already matched some characters. Those matched characters tell us where the next possible match could start — we don't need to go back in the text.

```
Text:    A B C A B C A B D
Pattern: A B C A B D
                   ^ mismatch at position 5

We matched "ABCAB" before the mismatch.
The longest proper prefix of "ABCAB" that is also a suffix: "AB"

         A B C A B C A B D
             A B C A B D        ← shift pattern so "AB" aligns
                       ^ continue from here (no backtracking in text!)
```

KMP never goes backward in the text. It achieves **O(n + m)** time.

## Pseudocode

```
// --- Brute force string matching ---

FUNCTION bruteForceSearch(text, pattern):
    n ← length(text)
    m ← length(pattern)
    matches ← []

    FOR i ← 0 TO n - m:
        j ← 0
        WHILE j < m AND text[i + j] = pattern[j]:
            j ← j + 1
        IF j = m:
            APPEND i TO matches     // full match at position i

    RETURN matches


// --- KMP: Build failure function (partial match table) ---

FUNCTION buildFailureFunction(pattern):
    m ← length(pattern)
    failure ← ARRAY of size m, filled with 0
    length ← 0          // length of previous longest prefix-suffix
    i ← 1

    WHILE i < m:
        IF pattern[i] = pattern[length]:
            length ← length + 1
            failure[i] ← length
            i ← i + 1
        ELSE:
            IF length ≠ 0:
                length ← failure[length - 1]   // fall back
            ELSE:
                failure[i] ← 0
                i ← i + 1

    RETURN failure


// --- KMP: Search ---

FUNCTION kmpSearch(text, pattern):
    n ← length(text)
    m ← length(pattern)
    failure ← buildFailureFunction(pattern)

    matches ← []
    j ← 0               // index in pattern

    FOR i ← 0 TO n - 1:
        WHILE j > 0 AND text[i] ≠ pattern[j]:
            j ← failure[j - 1]    // fall back using failure function

        IF text[i] = pattern[j]:
            j ← j + 1

        IF j = m:
            APPEND (i - m + 1) TO matches   // match found
            j ← failure[j - 1]              // continue searching

    RETURN matches
```

## JavaScript implementation

```javascript
// === Brute Force String Matching ===

function bruteForceSearch(text, pattern) {
    const n = text.length;
    const m = pattern.length;
    const matches = [];
    let comparisons = 0;

    for (let i = 0; i <= n - m; i++) {
        let j = 0;
        while (j < m && text[i + j] === pattern[j]) {
            comparisons++;
            j++;
        }
        if (j < m) comparisons++; // the failing comparison

        if (j === m) {
            matches.push(i);
        }
    }

    return { matches, comparisons };
}

// === KMP Algorithm ===

// Build the failure function (also called LPS array)
function buildFailureFunction(pattern) {
    const m = pattern.length;
    const failure = new Array(m).fill(0);
    let len = 0; // length of the previous longest prefix-suffix
    let i = 1;

    while (i < m) {
        if (pattern[i] === pattern[len]) {
            len++;
            failure[i] = len;
            i++;
        } else {
            if (len !== 0) {
                len = failure[len - 1]; // fall back
            } else {
                failure[i] = 0;
                i++;
            }
        }
    }

    return failure;
}

// KMP search
function kmpSearch(text, pattern) {
    const n = text.length;
    const m = pattern.length;
    const failure = buildFailureFunction(pattern);
    const matches = [];
    let comparisons = 0;
    let j = 0; // index in pattern

    for (let i = 0; i < n; i++) {
        while (j > 0 && text[i] !== pattern[j]) {
            j = failure[j - 1];
            comparisons++;
        }

        comparisons++;
        if (text[i] === pattern[j]) {
            j++;
        }

        if (j === m) {
            matches.push(i - m + 1);
            j = failure[j - 1];
        }
    }

    return { matches, comparisons };
}

// === Demonstrations ===

// Demo 1: Basic pattern matching
console.log("=== String Matching — Basic ===\n");

const text1 = "the cat sat on the mat";
const pattern1 = "the";

const bf1 = bruteForceSearch(text1, pattern1);
const kmp1 = kmpSearch(text1, pattern1);

console.log(`Text:    "${text1}"`);
console.log(`Pattern: "${pattern1}"`);
console.log(`Brute force: found at [${bf1.matches}] (${bf1.comparisons} comparisons)`);
console.log(`KMP:         found at [${kmp1.matches}] (${kmp1.comparisons} comparisons)`);

// Demo 2: Worst case for brute force
console.log("\n=== Worst Case Comparison ===\n");

for (const size of [20, 50, 100]) {
    const worstText = "A".repeat(size);
    const worstPattern = "A".repeat(Math.floor(size / 4)) + "B";

    const bf = bruteForceSearch(worstText, worstPattern);
    const kmp = kmpSearch(worstText, worstPattern);

    console.log(`Text: "${"A".repeat(8)}..." (${size} chars), Pattern: "${"A".repeat(4)}B" (${worstPattern.length} chars)`);
    console.log(`  Brute force: ${bf.comparisons} comparisons`);
    console.log(`  KMP:         ${kmp.comparisons} comparisons`);
    console.log(`  Ratio:       ${(bf.comparisons / kmp.comparisons).toFixed(1)}x`);
}

// Demo 3: Failure function explained
console.log("\n=== Failure Function (LPS Array) ===\n");

function explainFailure(pattern) {
    const failure = buildFailureFunction(pattern);
    console.log(`Pattern: "${pattern}"`);
    console.log("Index:   ", [...pattern].map((_, i) => i).join("  "));
    console.log("Char:    ", [...pattern].join("  "));
    console.log("LPS:     ", failure.join("  "));

    // Explain each value
    for (let i = 0; i < pattern.length; i++) {
        const prefix = pattern.substring(0, i + 1);
        if (failure[i] > 0) {
            const lps = pattern.substring(0, failure[i]);
            console.log(`  failure[${i}] = ${failure[i]}: "${prefix}" has prefix "${lps}" = suffix "${prefix.slice(-failure[i])}"`);
        }
    }
    console.log("");
}

explainFailure("ABCABD");
explainFailure("AAABAAAB");
explainFailure("ABABABAB");

// Demo 4: Step-by-step KMP trace
console.log("=== KMP Step-by-Step ===\n");

function kmpTrace(text, pattern) {
    const failure = buildFailureFunction(pattern);
    console.log(`Text:    "${text}"`);
    console.log(`Pattern: "${pattern}"`);
    console.log(`LPS:     [${failure.join(", ")}]\n`);

    let j = 0;

    for (let i = 0; i < text.length; i++) {
        while (j > 0 && text[i] !== pattern[j]) {
            console.log(`  i=${i}: text[${i}]='${text[i]}' ≠ pattern[${j}]='${pattern[j]}' → fall back: j=${failure[j-1]}`);
            j = failure[j - 1];
        }

        if (text[i] === pattern[j]) {
            console.log(`  i=${i}: text[${i}]='${text[i]}' = pattern[${j}]='${pattern[j]}' → j=${j+1}`);
            j++;
        } else {
            console.log(`  i=${i}: text[${i}]='${text[i]}' ≠ pattern[${j}]='${pattern[j]}' → skip`);
        }

        if (j === pattern.length) {
            console.log(`  *** MATCH at position ${i - pattern.length + 1} ***`);
            j = failure[j - 1];
        }
    }
}

kmpTrace("ABCABCABD", "ABCABD");

// Demo 5: Real-world example
console.log("\n=== Finding DNA Subsequence ===\n");

const dna = "ATCGATCGATCGATCGATCG";
const gene = "GATCG";

const bfDna = bruteForceSearch(dna, gene);
const kmpDna = kmpSearch(dna, gene);

console.log(`DNA:     "${dna}"`);
console.log(`Pattern: "${gene}"`);
console.log(`Found at positions: [${kmpDna.matches}]`);
console.log(`Brute force: ${bfDna.comparisons} comparisons`);
console.log(`KMP:         ${kmpDna.comparisons} comparisons`);

// Expected output:
// === String Matching — Basic ===
//
// Text:    "the cat sat on the mat"
// Pattern: "the"
// Brute force: found at [0, 15] (...)
// KMP:         found at [0, 15] (...)
// ...
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* === Brute Force === */

int brute_force(const char *text, const char *pattern, int matches[], int max_matches) {
    int n = (int)strlen(text);
    int m = (int)strlen(pattern);
    int count = 0;
    int comparisons = 0;

    for (int i = 0; i <= n - m && count < max_matches; i++) {
        int j = 0;
        while (j < m && text[i + j] == pattern[j]) {
            comparisons++;
            j++;
        }
        if (j < m) comparisons++;

        if (j == m) {
            matches[count++] = i;
        }
    }

    printf("  (%d comparisons)\n", comparisons);
    return count;
}

/* === KMP: Failure Function === */

void build_failure(const char *pattern, int m, int failure[]) {
    failure[0] = 0;
    int len = 0;
    int i = 1;

    while (i < m) {
        if (pattern[i] == pattern[len]) {
            len++;
            failure[i] = len;
            i++;
        } else {
            if (len != 0) {
                len = failure[len - 1];
            } else {
                failure[i] = 0;
                i++;
            }
        }
    }
}

/* === KMP: Search === */

int kmp_search(const char *text, const char *pattern, int matches[], int max_matches) {
    int n = (int)strlen(text);
    int m = (int)strlen(pattern);

    int *failure = malloc(m * sizeof(int));
    build_failure(pattern, m, failure);

    int count = 0;
    int comparisons = 0;
    int j = 0;

    for (int i = 0; i < n; i++) {
        while (j > 0 && text[i] != pattern[j]) {
            j = failure[j - 1];
            comparisons++;
        }

        comparisons++;
        if (text[i] == pattern[j]) {
            j++;
        }

        if (j == m) {
            if (count < max_matches) {
                matches[count++] = i - m + 1;
            }
            j = failure[j - 1];
        }
    }

    printf("  (%d comparisons)\n", comparisons);
    free(failure);
    return count;
}

int main(void) {
    int matches[100];

    /* === Basic matching === */
    printf("=== String Matching ===\n\n");

    const char *text1 = "the cat sat on the mat";
    const char *pat1 = "the";

    printf("Text:    \"%s\"\n", text1);
    printf("Pattern: \"%s\"\n\n", pat1);

    printf("Brute force: ");
    int bf_count = brute_force(text1, pat1, matches, 100);
    printf("  Found at: ");
    for (int i = 0; i < bf_count; i++) printf("%d ", matches[i]);
    printf("\n");

    printf("KMP:         ");
    int kmp_count = kmp_search(text1, pat1, matches, 100);
    printf("  Found at: ");
    for (int i = 0; i < kmp_count; i++) printf("%d ", matches[i]);
    printf("\n");

    /* === Worst case === */
    printf("\n=== Worst Case ===\n\n");

    char worst_text[201];
    memset(worst_text, 'A', 200);
    worst_text[200] = '\0';

    char worst_pat[51];
    memset(worst_pat, 'A', 49);
    worst_pat[49] = 'B';
    worst_pat[50] = '\0';

    printf("Text: 200 A's, Pattern: 49 A's + B\n");
    printf("Brute force: ");
    brute_force(worst_text, worst_pat, matches, 100);
    printf("KMP:         ");
    kmp_search(worst_text, worst_pat, matches, 100);

    /* === Failure function === */
    printf("\n=== Failure Function ===\n\n");

    const char *patterns[] = {"ABCABD", "AAABAAAB", "ABABABAB"};

    for (int p = 0; p < 3; p++) {
        int m = (int)strlen(patterns[p]);
        int *failure = malloc(m * sizeof(int));
        build_failure(patterns[p], m, failure);

        printf("Pattern: \"%s\"\n", patterns[p]);
        printf("  Index: ");
        for (int i = 0; i < m; i++) printf("%d ", i);
        printf("\n  Char:  ");
        for (int i = 0; i < m; i++) printf("%c ", patterns[p][i]);
        printf("\n  LPS:   ");
        for (int i = 0; i < m; i++) printf("%d ", failure[i]);
        printf("\n\n");

        free(failure);
    }

    /* === DNA search === */
    printf("=== DNA Pattern Search ===\n\n");

    const char *dna = "ATCGATCGATCGATCGATCG";
    const char *gene = "GATCG";

    printf("DNA:     \"%s\"\n", dna);
    printf("Pattern: \"%s\"\n\n", gene);

    printf("KMP: ");
    int dna_count = kmp_search(dna, gene, matches, 100);
    printf("  Found at: ");
    for (int i = 0; i < dna_count; i++) printf("%d ", matches[i]);
    printf("\n");

    return 0;
}

/* Expected output:
   === String Matching ===

   Text:    "the cat sat on the mat"
   Pattern: "the"

   Brute force:   (... comparisons)
     Found at: 0 15
   KMP:           (... comparisons)
     Found at: 0 15

   === Worst Case ===

   Text: 200 A's, Pattern: 49 A's + B
   Brute force:   (... many comparisons)
   KMP:           (... far fewer comparisons)
   ...
*/
```

## Explanation

### Understanding the failure function (LPS array)

The failure function is the heart of KMP. For each position `i` in the pattern, `failure[i]` answers: "What is the length of the longest proper prefix of `pattern[0..i]` that is also a suffix?"

**What does "proper prefix = suffix" mean?**

```
Pattern: "ABCABD"

i=0: "A"       → no proper prefix = suffix → failure[0] = 0
i=1: "AB"      → "A" ≠ "B" → failure[1] = 0
i=2: "ABC"     → none match → failure[2] = 0
i=3: "ABCA"    → "A" = "A" ✓ → failure[3] = 1
i=4: "ABCAB"   → "AB" = "AB" ✓ → failure[4] = 2
i=5: "ABCABD"  → "AB" ≠ "BD", "A" ≠ "D" → failure[5] = 0

Failure: [0, 0, 0, 1, 2, 0]
```

**A trickier example:**

```
Pattern: "AAABAAAB"

i=0: "A"         → failure[0] = 0
i=1: "AA"        → "A" = "A" → failure[1] = 1
i=2: "AAA"       → "AA" = "AA" → failure[2] = 2
i=3: "AAAB"      → none → failure[3] = 0
i=4: "AAABA"     → "A" = "A" → failure[4] = 1
i=5: "AAABAA"    → "AA" = "AA" → failure[5] = 2
i=6: "AAABAAA"   → "AAA" = "AAA" → failure[6] = 3
i=7: "AAABAAAB"  → "AAAB" = "AAAB" → failure[7] = 4

Failure: [0, 1, 2, 0, 1, 2, 3, 4]
```

### How KMP uses the failure function

When a mismatch occurs at `pattern[j]`, the failure function tells us: "the last `failure[j-1]` characters you matched are also a prefix of the pattern, so jump `j` to `failure[j-1]` and keep going."

```
Text:    A B C A B C A B D
Pattern: A B C A B D
j:       0 1 2 3 4 5

i=5: text[5]='C', pattern[5]='D' → MISMATCH!
  failure[4] = 2 → set j = 2
  Why? We matched "ABCAB" and "AB" is both a prefix and suffix.
  So "AB" at the end of what we matched = "AB" at the start of pattern.

Text:    A B C A B C A B D
Pattern:       A B C A B D      ← shifted, j=2 (already matched "AB")
               0 1 2 3 4 5

i=5: text[5]='C', pattern[2]='C' → match! j=3
i=6: text[6]='A', pattern[3]='A' → match! j=4
i=7: text[7]='B', pattern[4]='B' → match! j=5
i=8: text[8]='D', pattern[5]='D' → match! j=6 = m → FOUND at position 3!
```

The text pointer `i` **never goes backward**. That's why KMP is O(n + m).

### Complexity analysis

| Algorithm | Preprocessing | Searching | Total | Space |
|-----------|--------------|-----------|-------|-------|
| Brute force | None | O(n × m) worst | O(n × m) | O(1) |
| KMP | O(m) | O(n) | O(n + m) | O(m) |

- **Brute force best case:** O(n) when every mismatch happens at the first character
- **Brute force worst case:** O(n × m) when pattern is like "AAAAAB" and text is "AAAA...A"
- **KMP:** Always O(n + m) regardless of input

### When KMP matters

For most everyday text searches, brute force is fine — English text rarely has the pathological patterns that trigger worst-case behavior. KMP shines when:

- Searching in repetitive data (DNA sequences: "ATATATAT...")
- The pattern has repeating prefixes ("ABCABCABC")
- You need guaranteed O(n) worst-case performance
- You're building a text editor or search tool

## Caution

- **The failure function is tricky to implement correctly.** The `len = failure[len - 1]` fallback is the subtlest part. Trace through "AAABAAAB" by hand to make sure you understand it.
- **Off-by-one errors.** The match position is `i - m + 1`, not `i - m`. Double-check with a simple example.
- **Empty pattern.** Both algorithms should handle `pattern = ""` as a special case (it matches everywhere, or you return empty results).
- **Don't confuse KMP's failure function with other "prefix" tables.** Some references use a different indexing convention (shifted by one). Make sure you know which convention your code uses.

## Tips

- Tutorial 04 covers Rabin-Karp, another O(n + m) string matching algorithm that uses hashing instead of the failure function. KMP is deterministic (always O(n+m)); Rabin-Karp has O(n×m) worst case but is simpler to implement and works well for multiple pattern search.
- The failure function has a beautiful connection to automata theory — the KMP algorithm is essentially a finite state machine where the failure function defines the transitions.
- In competitive programming, KMP is rarely needed for simple pattern matching (most judges don't have worst-case brute-force tests). But the failure function itself is useful for problems about string periodicity and repeated patterns.
- Real text editors use Boyer-Moore (not covered here), which is even faster than KMP in practice because it can skip large chunks of text. KMP's advantage is simplicity and guaranteed O(n+m).

## Practice exercises

1. **Count pattern occurrences:** Use KMP to count how many times "ABA" appears in "ABABABABABA". Be careful: occurrences can overlap! What does the failure function tell you about overlapping matches?

2. **Repeated substring (LeetCode #459):** Given a string `s`, check if it can be constructed by repeating a substring. Example: "abcabc" → true ("abc" repeated). Use the failure function: if `n % (n - failure[n-1]) === 0`, the string is periodic with period `n - failure[n-1]`.

3. **Implement both algorithms** for case-insensitive search. Test with text "The Quick Brown Fox" and pattern "the". How many additional comparisons does case conversion add?
