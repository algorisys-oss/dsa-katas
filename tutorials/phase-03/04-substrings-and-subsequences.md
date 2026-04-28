---
id: substrings-and-subsequences
phase: 3
phase_title: Strings Foundations
sequence: 4
title: Substrings and Subsequences
hints:
  - A substring is a contiguous slice — pick a start and an end, take everything between
  - A subsequence keeps the original order but is allowed to skip characters
---

## Description

Two words sound alike but mean very different things. Getting them right now will save you confusion in many later phases.

### Substring: a contiguous slice

A **substring** of a string is a contiguous sequence of characters from it. "Contiguous" means *no gaps*. If you pick a starting index and an ending index, the substring is everything between them, in order, with nothing skipped.

The substrings of `"cat"` are:

```
length 0:  ""              (the empty substring, technically valid)
length 1:  "c", "a", "t"
length 2:  "ca", "at"
length 3:  "cat"
```

Picture grabbing a piece of tape with a single cut on each side — you cannot skip characters.

```
"hello"
 ^^^                "hel" — substring starting at 0, length 3
   ^^^              "llo" — substring starting at 2, length 3
```

### Subsequence: order kept, gaps allowed

A **subsequence** of a string is a sequence of characters from it in the same relative order, but you may skip any characters you like.

Subsequences of `"abc"`:

```
length 0:  ""
length 1:  "a", "b", "c"
length 2:  "ab", "ac", "bc"     (note "bc" — we skipped 'a'; that's allowed)
length 3:  "abc"
```

Crucially, `"ba"` is **not** a subsequence of `"abc"`. The order has to be preserved.

Picture taking a highlighter to the original string and marking some characters — those marked characters, in the order they appear, form a subsequence.

```
"a b r a c a d a b r a"
 *     *     *     *               picks out "aaaa" — a subsequence
```

### Why does this distinction matter?

These two ideas drive entire branches of algorithms. Phase 22 will study **dynamic programming on strings** — problems like *Longest Common Subsequence* or *Edit Distance* — and Phase 24 will study **substring search** — algorithms like KMP and Rabin–Karp. Knowing the vocabulary and a few core scans now makes those phases dramatically easier.

For today, we will master four concrete tasks:

1. **How many substrings does a string of length n have?** A formula falls out of counting (start, end) pairs.
2. **Generate all substrings.** Two nested loops; useful for testing later algorithms.
3. **Check if one string is a substring of another.** A nested-loop scan — slow but clear.
4. **Check if one string is a *sub*sequence of another.** A two-pointer scan — fast and clean.

### How many substrings?

A substring is determined by a starting index `i` and a length `len ≥ 1`. For a string of length `n`, the count of non-empty substrings is:

```
substrings of length 1:  n         (positions 0..n-1)
substrings of length 2:  n - 1     (positions 0..n-2)
substrings of length 3:  n - 2
...
substrings of length n:  1

Total = n + (n-1) + (n-2) + ... + 1 = n(n+1) / 2
```

That is **O(n²)** substrings. For `n = 5`, that's 15. For `n = 1000`, that's 500,500. Generating them all is expensive — keep this in mind whenever a problem statement says "consider all substrings."

The number of subsequences is even worse: `2^n` (each character is independently in or out). For `n = 30` that's already over a billion. We almost never enumerate all subsequences directly.

## Pseudocode

```
// Total count of non-empty substrings
FUNCTION countSubstrings(text)
    SET n ← length(text)
    RETURN n × (n + 1) / 2

// Generate every substring of text and call visit() on each
FUNCTION forEachSubstring(text, visit)
    SET n ← length(text)
    FOR start ← 0 TO n - 1
        FOR end ← start TO n - 1
            visit(text[start..end])         // characters from start through end inclusive

// Is needle a substring of haystack? Naive nested-loop scan
FUNCTION isSubstring(haystack, needle)
    IF length(needle) = 0
        RETURN true
    SET hLen ← length(haystack)
    SET nLen ← length(needle)
    FOR start ← 0 TO hLen - nLen
        SET matched ← true
        FOR i ← 0 TO nLen - 1
            IF haystack[start + i] ≠ needle[i]
                SET matched ← false
                BREAK inner loop
        IF matched
            RETURN true
    RETURN false

// Is needle a subsequence of haystack? Two-pointer scan
FUNCTION isSubsequence(haystack, needle)
    SET i ← 0       // pointer in haystack
    SET j ← 0       // pointer in needle
    WHILE i < length(haystack) AND j < length(needle)
        IF haystack[i] = needle[j]
            SET j ← j + 1
        SET i ← i + 1
    RETURN j = length(needle)
```

Trace of `isSubsequence("abracadabra", "aaa")`:

| Step | i | j | haystack[i] | needle[j] | Match? | After |
|------|---|---|-------------|-----------|--------|-------|
| 1 | 0 | 0 | 'a' | 'a' | yes | i=1, j=1 |
| 2 | 1 | 1 | 'b' | 'a' | no | i=2, j=1 |
| 3 | 2 | 1 | 'r' | 'a' | no | i=3, j=1 |
| 4 | 3 | 1 | 'a' | 'a' | yes | i=4, j=2 |
| 5 | 4 | 2 | 'c' | 'a' | no | i=5, j=2 |
| 6 | 5 | 2 | 'a' | 'a' | yes | i=6, j=3 |

Now `j == 3 == length(needle)`. Loop ends, return `true`.

We picked out `'a'`, `'a'`, `'a'` at positions 0, 3, 5 — a valid subsequence.

## JavaScript Implementation

```javascript
// substrings-subsequences.js — substring vs subsequence patterns

// === COUNT NON-EMPTY SUBSTRINGS ===

function countSubstrings(text) {
    const n = text.length;
    return (n * (n + 1)) / 2;
}

console.log("=== Count of non-empty substrings ===");
for (const word of ["", "a", "ab", "cat", "hello"]) {
    console.log("'" + word + "' has " + countSubstrings(word) + " substrings");
}

// === GENERATE ALL SUBSTRINGS ===

function allSubstrings(text) {
    const result = [];
    const n = text.length;
    for (let start = 0; start < n; start++) {
        for (let end = start; end < n; end++) {
            // characters from index 'start' through 'end' (inclusive on both ends)
            let piece = "";
            for (let k = start; k <= end; k++) {
                piece += text[k];
            }
            result.push(piece);
        }
    }
    return result;
}

console.log("\n=== All substrings of 'cat' ===");
console.log(allSubstrings("cat"));
// ['c', 'ca', 'cat', 'a', 'at', 't']
console.log("count:", allSubstrings("cat").length);   // 6 = 3*4/2

// === IS NEEDLE A SUBSTRING OF HAYSTACK? (NAIVE NESTED LOOP) ===

function isSubstring(haystack, needle) {
    if (needle.length === 0) return true;
    if (needle.length > haystack.length) return false;

    const hLen = haystack.length;
    const nLen = needle.length;

    for (let start = 0; start <= hLen - nLen; start++) {
        let matched = true;
        for (let i = 0; i < nLen; i++) {
            if (haystack[start + i] !== needle[i]) {
                matched = false;
                break;
            }
        }
        if (matched) return true;
    }
    return false;
}

console.log("\n=== isSubstring ===");
console.log(isSubstring("hello world", "world"));    // true
console.log(isSubstring("hello world", "hello"));    // true
console.log(isSubstring("hello world", "lo wo"));    // true
console.log(isSubstring("hello world", "World"));    // false (case matters)
console.log(isSubstring("aaaa", "aa"));              // true
console.log(isSubstring("abc", "abcd"));             // false (needle longer)
console.log(isSubstring("anything", ""));            // true (empty always matches)

// === IS NEEDLE A SUBSEQUENCE OF HAYSTACK? (TWO POINTERS) ===

function isSubsequence(haystack, needle) {
    let i = 0;     // pointer in haystack
    let j = 0;     // pointer in needle

    while (i < haystack.length && j < needle.length) {
        if (haystack[i] === needle[j]) {
            j++;        // matched needle[j], move to next needle char
        }
        i++;            // always advance in haystack
    }
    return j === needle.length;
}

console.log("\n=== isSubsequence ===");
console.log(isSubsequence("abcdef", "ace"));         // true (a..c..e)
console.log(isSubsequence("abracadabra", "aaa"));    // true
console.log(isSubsequence("abc", "ac"));             // true
console.log(isSubsequence("abc", "ba"));             // false (wrong order)
console.log(isSubsequence("abc", "abcd"));           // false (needle too long)
console.log(isSubsequence("anything", ""));          // true (empty is subsequence)

// === SHOW THAT SUBSTRING IMPLIES SUBSEQUENCE BUT NOT VICE VERSA ===

console.log("\n=== Substring vs subsequence ===");
const haystack = "abcdef";
const needle = "ace";
console.log("'" + needle + "' is substring of '" + haystack + "'?",
            isSubstring(haystack, needle));        // false
console.log("'" + needle + "' is subsequence of '" + haystack + "'?",
            isSubsequence(haystack, needle));      // true

const needle2 = "cde";
console.log("'" + needle2 + "' is substring of '" + haystack + "'?",
            isSubstring(haystack, needle2));       // true
console.log("'" + needle2 + "' is subsequence of '" + haystack + "'?",
            isSubsequence(haystack, needle2));     // true (every substring is a subsequence)

// Expected output:
// === Count of non-empty substrings ===
// '' has 0 substrings
// 'a' has 1 substrings
// 'ab' has 3 substrings
// 'cat' has 6 substrings
// 'hello' has 15 substrings
// === All substrings of 'cat' ===
// [ 'c', 'ca', 'cat', 'a', 'at', 't' ]
// count: 6
// === isSubstring ===
// true
// true
// true
// false
// true
// false
// true
// === isSubsequence ===
// true
// true
// true
// false
// false
// true
// === Substring vs subsequence ===
// 'ace' is substring of 'abcdef'? false
// 'ace' is subsequence of 'abcdef'? true
// 'cde' is substring of 'abcdef'? true
// 'cde' is subsequence of 'abcdef'? true
```

## C99 Implementation

```c
/* substrings-subsequences.c — substring vs subsequence patterns */
/* Compile: gcc -std=c99 -Wall substrings-subsequences.c -o substrings-subsequences */

#include <stdio.h>

int stringLength(const char *text) {
    int count = 0;
    while (text[count] != '\0') count++;
    return count;
}

/* === COUNT NON-EMPTY SUBSTRINGS === */
long countSubstrings(const char *text) {
    long n = stringLength(text);
    return (n * (n + 1)) / 2;
}

/* === PRINT EVERY SUBSTRING === */
/* We don't store them all (would need n^2 buffers). We just print as we go. */
void printAllSubstrings(const char *text) {
    int n = stringLength(text);
    printf("[");
    int first = 1;
    for (int start = 0; start < n; start++) {
        for (int end = start; end < n; end++) {
            if (!first) printf(", ");
            printf("'");
            for (int k = start; k <= end; k++) {
                printf("%c", text[k]);
            }
            printf("'");
            first = 0;
        }
    }
    printf("]\n");
}

/* === IS NEEDLE A SUBSTRING OF HAYSTACK? === */
int isSubstring(const char *haystack, const char *needle) {
    int hLen = stringLength(haystack);
    int nLen = stringLength(needle);

    if (nLen == 0) return 1;
    if (nLen > hLen) return 0;

    for (int start = 0; start <= hLen - nLen; start++) {
        int matched = 1;
        for (int i = 0; i < nLen; i++) {
            if (haystack[start + i] != needle[i]) {
                matched = 0;
                break;
            }
        }
        if (matched) return 1;
    }
    return 0;
}

/* === IS NEEDLE A SUBSEQUENCE OF HAYSTACK? (TWO POINTERS) === */
int isSubsequence(const char *haystack, const char *needle) {
    int i = 0, j = 0;
    int hLen = stringLength(haystack);
    int nLen = stringLength(needle);

    while (i < hLen && j < nLen) {
        if (haystack[i] == needle[j]) {
            j++;
        }
        i++;
    }
    return j == nLen;
}

int main(void) {
    /* === COUNT === */
    printf("=== Count of non-empty substrings ===\n");
    const char *words[] = {"", "a", "ab", "cat", "hello"};
    for (int k = 0; k < 5; k++) {
        printf("'%s' has %ld substrings\n", words[k], countSubstrings(words[k]));
    }

    /* === GENERATE === */
    printf("\n=== All substrings of 'cat' ===\n");
    printAllSubstrings("cat");
    /* ['c', 'ca', 'cat', 'a', 'at', 't'] */

    /* === isSubstring === */
    printf("\n=== isSubstring ===\n");
    printf("'world' in 'hello world': %d\n", isSubstring("hello world", "world"));   /* 1 */
    printf("'hello' in 'hello world': %d\n", isSubstring("hello world", "hello"));   /* 1 */
    printf("'lo wo' in 'hello world': %d\n", isSubstring("hello world", "lo wo"));   /* 1 */
    printf("'World' in 'hello world': %d\n", isSubstring("hello world", "World"));   /* 0 */
    printf("'aa'    in 'aaaa'        : %d\n", isSubstring("aaaa", "aa"));             /* 1 */
    printf("'abcd'  in 'abc'         : %d\n", isSubstring("abc", "abcd"));            /* 0 */
    printf("''      in 'anything'    : %d\n", isSubstring("anything", ""));           /* 1 */

    /* === isSubsequence === */
    printf("\n=== isSubsequence ===\n");
    printf("'ace'  in 'abcdef'     : %d\n", isSubsequence("abcdef", "ace"));      /* 1 */
    printf("'aaa'  in 'abracadabra': %d\n", isSubsequence("abracadabra", "aaa")); /* 1 */
    printf("'ac'   in 'abc'        : %d\n", isSubsequence("abc", "ac"));          /* 1 */
    printf("'ba'   in 'abc'        : %d\n", isSubsequence("abc", "ba"));          /* 0 */
    printf("'abcd' in 'abc'        : %d\n", isSubsequence("abc", "abcd"));        /* 0 */
    printf("''     in 'anything'   : %d\n", isSubsequence("anything", ""));       /* 1 */

    /* === COMPARISON === */
    printf("\n=== Substring vs subsequence ===\n");
    printf("'ace' substring of 'abcdef'?   %d\n", isSubstring("abcdef", "ace"));   /* 0 */
    printf("'ace' subsequence of 'abcdef'? %d\n", isSubsequence("abcdef", "ace")); /* 1 */
    printf("'cde' substring of 'abcdef'?   %d\n", isSubstring("abcdef", "cde"));   /* 1 */
    printf("'cde' subsequence of 'abcdef'? %d\n", isSubsequence("abcdef", "cde")); /* 1 */

    return 0;
}

/* Expected output:
=== Count of non-empty substrings ===
'' has 0 substrings
'a' has 1 substrings
'ab' has 3 substrings
'cat' has 6 substrings
'hello' has 15 substrings
=== All substrings of 'cat' ===
['c', 'ca', 'cat', 'a', 'at', 't']
=== isSubstring ===
'world' in 'hello world': 1
'hello' in 'hello world': 1
'lo wo' in 'hello world': 1
'World' in 'hello world': 0
'aa'    in 'aaaa'        : 1
'abcd'  in 'abc'         : 0
''      in 'anything'    : 1
=== isSubsequence ===
'ace'  in 'abcdef'     : 1
'aaa'  in 'abracadabra': 1
'ac'   in 'abc'        : 1
'ba'   in 'abc'        : 0
'abcd' in 'abc'        : 0
''     in 'anything'   : 1
=== Substring vs subsequence ===
'ace' substring of 'abcdef'?   0
'ace' subsequence of 'abcdef'? 1
'cde' substring of 'abcdef'?   1
'cde' subsequence of 'abcdef'? 1
*/
```

## Explanation

### A picture for the difference

```
haystack: a b c d e f

substring "cde":     . . c d e .       contiguous block, no gaps
subsequence "ace":   a . c . e .       a, then c, then e — gaps allowed

every substring is a subsequence,
but most subsequences are NOT substrings.
```

This containment hierarchy — substring ⊂ subsequence — is worth memorizing. Whenever a problem says "subsequence," it is harder to spot than "substring," because there are vastly more of them.

### Why `isSubstring` has the bound `start <= hLen - nLen`

If our needle has length `nLen`, the latest position where it could fit inside the haystack is `hLen - nLen`. Going past that, there are not enough characters left to contain the needle. Off-by-one bugs here are common. Try `haystack = "abc"`, `needle = "bc"`: `hLen = 3`, `nLen = 2`, the loop runs `start = 0, 1`. At `start = 1` we check `haystack[1..2] = "bc"` — match.

### Why the two-pointer subsequence scan is O(n)

Look at the loop body of `isSubsequence`:

- `i` advances every iteration.
- `j` advances only on a match.

Since `i` advances every iteration and the loop ends when `i == hLen`, the loop runs at most `hLen` times. That gives **O(n)** time where `n = hLen`. Each iteration does O(1) work — one comparison, one or two increments. Space is **O(1)** — just two integer indices.

The substring check, by contrast, has a worst-case time of `O(hLen × nLen)` — for each of `hLen - nLen + 1` start positions, we may compare up to `nLen` characters. That is fine for small inputs but does not scale. Better algorithms (KMP, Rabin–Karp) achieve O(hLen + nLen), but they require techniques we will build in much later phases.

### Why the subsequence check is correct

We need to find `needle[0]`, `needle[1]`, ... in haystack in that order, using each haystack character at most once. The greedy two-pointer scan does exactly this: it always grabs the **earliest** possible match. The key insight (which we'll revisit informally in many later phases) is that taking the earliest match never hurts — if a later match would work, the earlier one would too. So if the greedy scan can't finish, no scheme could.

### Trace `isSubsequence("abc", "ba")`

| Step | i | j | haystack[i] | needle[j] | Match? | After |
|------|---|---|-------------|-----------|--------|-------|
| 1 | 0 | 0 | 'a' | 'b' | no | i=1, j=0 |
| 2 | 1 | 0 | 'b' | 'b' | yes | i=2, j=1 |
| 3 | 2 | 1 | 'c' | 'a' | no | i=3, j=1 |
| end | — | — | — | — | — | i=3 (out of haystack) |

`j = 1 ≠ length(needle) = 2`, so return false. Correct — there is no `'a'` *after* the `'b'` in `"abc"`.

### Time and space summary

| Operation | Time | Space | Why |
|-----------|------|-------|-----|
| `countSubstrings` | O(1) | O(1) | A formula |
| `allSubstrings` | O(n³) total work / O(n²) outputs | O(n²) | n² substrings of average length n/2 |
| `isSubstring` (naive) | O(hLen × nLen) | O(1) | Nested compare loop |
| `isSubsequence` | O(hLen) | O(1) | One pass, two indices |

The `O(n²)` count of substrings versus the `2^n` count of subsequences is one of the most important asymptotic differences in string algorithms. Substring problems are usually tractable; full-subsequence problems usually need clever dynamic programming, which is exactly why Phase 22 exists.

## Caution

**"My substring search said 'aa' is in 'aba' but it isn't."** Make sure your inner loop compares each character: `haystack[start + i]` against `needle[i]`. Off-by-one in the index calculation breaks the scan silently.

**"My subsequence check returned the wrong answer because I advanced both pointers every iteration."** A careful read of the code matters. We always advance `i`, but only advance `j` on a match. If you advance `j` every time, you are testing for *substring*, not subsequence — and incorrectly at that.

**"I confused 'substring' and 'subsequence' on a test."** Memory aid: **substring sticks together** (both start with "s..s.."). Subsequence is **a sequence of selected characters in order**.

**"My empty-string edge cases were wrong."** Both functions should return `true` when the needle is empty. Place that check at the top, before any indexing — otherwise you may compute negative loop bounds.

**"`allSubstrings` of a 1000-char string ran out of memory."** That is `O(n²)` substrings. Avoid storing them all when you can — process each substring as you generate it, or rethink whether you need them all.

## Tips

- **The two-pointer subsequence scan is one of the most useful patterns you will own.** It will come back in array problems (merge two sorted arrays, three-sum), in linked-list problems (Phase 06), and in graph traversal helpers later on.
- **When you read a problem statement, circle "substring" or "subsequence" before you start coding.** They lead to completely different algorithms.
- **Use the substring count formula `n(n+1)/2` to estimate cost before you code.** If you would generate billions of substrings, the algorithm is wrong — you need a smarter approach.
- **Practice writing the two-pointer scan from scratch in both languages.** It is short and beautiful, and you should be able to type it without thinking by the end of this phase.
- **Phase 03 wraps here.** Coming up: Phase 04, where we begin formal *searching* — starting with a small upgrade of the linear scan, then jumping into binary search on sorted arrays. The two-pointer pattern you just learned will reappear there in a slightly different form.

## Practice Exercises

**Exercise 1 — Longest substring of all 'a'**
Write `longestRunOfA(text)` that returns the length of the longest contiguous run of `'a'` characters. Example: `"aabaaabbaa"` → 3 (the middle "aaa"). Use a single-pass scan with two integer trackers: `currentRun` and `bestRun`. State the time and space complexity. Implement in both languages.

**Exercise 2 — Count occurrences of a substring**
Write `countOccurrences(haystack, needle)` that returns how many times `needle` appears as a substring in `haystack`, allowing overlapping matches. Example: `countOccurrences("aaaa", "aa")` returns 3 (positions 0, 1, 2). Hint: extend the naive `isSubstring` from this tutorial — instead of returning on the first match, count and continue. State the worst-case time and space complexity. Implement in both languages.

**Exercise 3 — Shortest haystack-prefix containing the needle as subsequence**
Write `shortestPrefixSubsequence(haystack, needle)` that returns the smallest `k` such that `needle` is a subsequence of `haystack[0..k-1]`, or `-1` if none exists. Example: for `haystack = "abracadabra"` and `needle = "aaa"`, the answer is 6 (we needed positions 0, 3, and 5, so the prefix "abraca" of length 6 suffices). Hint: run the two-pointer scan and remember the value of `i + 1` at the moment `j` reaches `length(needle)`. Implement in both languages.
