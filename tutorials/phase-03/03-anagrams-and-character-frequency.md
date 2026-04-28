---
id: anagrams-and-character-frequency
phase: 3
phase_title: Strings Foundations
sequence: 3
title: Anagrams and Character Frequency
hints:
  - A small fixed-size array indexed by character code is the simplest possible map from chars to counts
  - Two strings are anagrams exactly when their character counts match — that is the whole problem
---

## Description

Two questions for the price of one in this tutorial.

**Question 1: How many times does each character appear in a string?**

The string `"banana"` has one `'b'`, three `'a'`s, and two `'n'`s. The output we want is a map: `b → 1, a → 3, n → 2`.

**Question 2: Are two strings anagrams of each other?**

An **anagram** is one word formed by rearranging the letters of another. `"listen"` and `"silent"` are anagrams. So are `"binary"` and `"brainy"`, and `"the eyes"` and `"they see"`. They contain *exactly the same letters with the same counts*, just in a different order.

That second sentence is the entire trick. Two strings are anagrams **if and only if** their character frequencies are identical. So once we can solve question 1, question 2 is almost free.

### A small array as a tiny map

We do not yet have a real hash table — that is a much later phase. But we can build a *miniature* hash table using something we already know: an array.

Recall from Tutorial 01 that every character has a numeric code. We can use that code as an *index* into an array of counters:

```
For lowercase English letters only, codes 'a'..'z' span 97..122.
Subtracting 'a' maps them to 0..25 — perfect indices for a 26-slot array.

  index:    0    1    2   ...   25
            ┌────┬────┬────┬─────┬────┐
  count:   │ 0  │ 0  │ 0  │ ... │ 0  │     ← starts all zeros
            └────┴────┴────┴─────┴────┘
            'a'  'b'  'c'  ...  'z'
```

To count the character `'b'` in `"banana"`, we increment `counts['b' - 'a']`, which is `counts[1]`. By the time we have walked the whole string, the array holds the frequency of every letter.

Indexing is O(1). Updating is O(1). Counting one character is O(1). Counting all characters in an n-character string is O(n). This little array *is* a hash table — a hash table with the simplest possible "hash function": "subtract `'a'`."

For ASCII text in general we use a 128-slot array (every ASCII code is 0..127). For Unicode we'd need something cleverer, but we won't go there in this phase.

### Why this beats sorting

A perfectly valid way to check anagrams is: **sort both strings, then compare.** "listen" sorts to "eilnst", and so does "silent". If they match, anagrams.

That works, but sorting takes **O(n log n)** time (we will study why in Phase 05+). The frequency-array approach takes **O(n)** time. For a string of one million characters, the difference is roughly 20× — not nothing.

There is a deeper lesson here: **picking the right data structure changes the complexity class.** We turn an O(n log n) problem into an O(n) one just by choosing to count instead of sort. This is the kind of move you will make over and over in real DSA.

### Space complexity is special here

Counting takes a 26-slot or 128-slot array. That sounds like O(n) space until you realize: the array's size does **not** depend on the input length. It is fixed by the alphabet, not by `n`. So the space complexity is **O(1)** — constant, with respect to input size.

(If we cared about every Unicode code point, we'd revisit that. For now, ASCII gives us O(1) extra space.)

## Pseudocode

```
// Count occurrences of every lowercase letter
FUNCTION countLowercaseLetters(text)
    SET counts ← array of 26 zeros
    FOR i ← 0 TO length(text) - 1
        SET ch ← text[i]
        IF ch >= 'a' AND ch <= 'z'
            SET index ← codeOf(ch) - codeOf('a')
            SET counts[index] ← counts[index] + 1
    RETURN counts

// Check if two strings are anagrams (lowercase letters only)
FUNCTION areAnagrams(a, b)
    IF length(a) ≠ length(b)
        RETURN false
    SET countsA ← countLowercaseLetters(a)
    SET countsB ← countLowercaseLetters(b)
    FOR i ← 0 TO 25
        IF countsA[i] ≠ countsB[i]
            RETURN false
    RETURN true

// Smarter: one pass with one counter array
FUNCTION areAnagramsOnePass(a, b)
    IF length(a) ≠ length(b)
        RETURN false
    SET counts ← array of 26 zeros
    FOR i ← 0 TO length(a) - 1
        SET counts[codeOf(a[i]) - codeOf('a')] ← counts[codeOf(a[i]) - codeOf('a')] + 1
        SET counts[codeOf(b[i]) - codeOf('a')] ← counts[codeOf(b[i]) - codeOf('a')] - 1
    FOR i ← 0 TO 25
        IF counts[i] ≠ 0
            RETURN false
    RETURN true
```

The one-pass version is a clever shortcut: we add for every character of `a` and subtract for every character of `b`. If the strings are anagrams, every counter cancels out to zero.

Trace of `areAnagramsOnePass("ab", "ba")`:

| Step | char from a | char from b | counts after step |
|------|-------------|-------------|-------------------|
| start | — | — | all zeros |
| 1 | 'a' (+1) | 'b' (−1) | counts[0]=1, counts[1]=−1 |
| 2 | 'b' (+1) | 'a' (−1) | counts[0]=0, counts[1]=0 |
| check | — | — | all zeros → return true |

## JavaScript Implementation

```javascript
// anagrams.js — counting characters and checking anagrams

// === COUNT LOWERCASE LETTERS ===

function countLowercaseLetters(text) {
    const counts = new Array(26).fill(0);
    const codeA = "a".charCodeAt(0);

    for (let i = 0; i < text.length; i++) {
        const code = text.charCodeAt(i);
        // 'a' is 97, 'z' is 122
        if (code >= 97 && code <= 122) {
            counts[code - codeA]++;
        }
    }
    return counts;
}

function printCounts(label, counts) {
    const codeA = "a".charCodeAt(0);
    const parts = [];
    for (let i = 0; i < counts.length; i++) {
        if (counts[i] > 0) {
            parts.push(String.fromCharCode(codeA + i) + "=" + counts[i]);
        }
    }
    console.log(label + ": { " + parts.join(", ") + " }");
}

console.log("=== Letter counts ===");
printCounts("banana", countLowercaseLetters("banana"));
// banana: { a=3, b=1, n=2 }
printCounts("hello", countLowercaseLetters("hello"));
// hello: { e=1, h=1, l=2, o=1 }
printCounts("", countLowercaseLetters(""));
// "": {  }

// === COUNT ALL ASCII CHARACTERS (NOT JUST LETTERS) ===

function countAscii(text) {
    const counts = new Array(128).fill(0);   // 128 ASCII codes
    for (let i = 0; i < text.length; i++) {
        const code = text.charCodeAt(i);
        if (code < 128) {
            counts[code]++;
        }
    }
    return counts;
}

console.log("\n=== ASCII counts ===");
const asciiCounts = countAscii("Hi, Hi!");
console.log("'H' (code 72):", asciiCounts[72]);     // 2
console.log("'i' (code 105):", asciiCounts[105]);    // 2
console.log("',' (code 44):", asciiCounts[44]);      // 1
console.log("' ' (code 32):", asciiCounts[32]);      // 1
console.log("'!' (code 33):", asciiCounts[33]);      // 1

// === ANAGRAM — TWO-PASS, TWO-ARRAY VERSION ===

function areAnagrams(a, b) {
    if (a.length !== b.length) return false;

    const countsA = countLowercaseLetters(a);
    const countsB = countLowercaseLetters(b);

    for (let i = 0; i < 26; i++) {
        if (countsA[i] !== countsB[i]) return false;
    }
    return true;
}

console.log("\n=== Anagrams (two-array) ===");
console.log(areAnagrams("listen", "silent"));       // true
console.log(areAnagrams("binary", "brainy"));       // true
console.log(areAnagrams("apple", "pleap"));         // true
console.log(areAnagrams("hello", "world"));         // false
console.log(areAnagrams("aabb", "ab"));             // false (different lengths)

// === ANAGRAM — ONE-PASS, ONE-ARRAY VERSION ===
// Add for each char of a, subtract for each char of b.
// If anagrams, all counts cancel to zero.

function areAnagramsOnePass(a, b) {
    if (a.length !== b.length) return false;

    const counts = new Array(26).fill(0);
    const codeA = "a".charCodeAt(0);

    for (let i = 0; i < a.length; i++) {
        counts[a.charCodeAt(i) - codeA]++;
        counts[b.charCodeAt(i) - codeA]--;
    }

    for (let i = 0; i < 26; i++) {
        if (counts[i] !== 0) return false;
    }
    return true;
}

console.log("\n=== Anagrams (one-pass) ===");
console.log(areAnagramsOnePass("listen", "silent"));    // true
console.log(areAnagramsOnePass("hello", "world"));      // false
console.log(areAnagramsOnePass("a", "a"));              // true
console.log(areAnagramsOnePass("", ""));                // true

// === COMPARE WITH THE SORT-BASED METHOD ===
// This works but is O(n log n) because of sorting.

function areAnagramsBySort(a, b) {
    if (a.length !== b.length) return false;
    const sortedA = a.split("").sort().join("");
    const sortedB = b.split("").sort().join("");
    return sortedA === sortedB;
}

console.log("\n=== Cross-check with sorting (O(n log n)) ===");
console.log(areAnagramsBySort("listen", "silent"));     // true
console.log(areAnagramsBySort("hello", "world"));       // false

// Both methods agree, but the frequency-array methods are O(n)
// while the sort-based method is O(n log n).

// Expected output:
// === Letter counts ===
// banana: { a=3, b=1, n=2 }
// hello: { e=1, h=1, l=2, o=1 }
// "": {  }
// === ASCII counts ===
// 'H' (code 72): 2
// 'i' (code 105): 2
// ',' (code 44): 1
// ' ' (code 32): 1
// '!' (code 33): 1
// === Anagrams (two-array) ===
// true
// true
// true
// false
// false
// === Anagrams (one-pass) ===
// true
// false
// true
// true
// === Cross-check with sorting (O(n log n)) ===
// true
// false
```

## C99 Implementation

```c
/* anagrams.c — frequency arrays and anagram checks */
/* Compile: gcc -std=c99 -Wall anagrams.c -o anagrams */

#include <stdio.h>

int stringLength(const char *text) {
    int count = 0;
    while (text[count] != '\0') count++;
    return count;
}

/* === FILL counts[26] WITH LOWERCASE-LETTER FREQUENCIES === */
/* counts must have at least 26 slots and start all zero. */
void countLowercaseLetters(const char *text, int counts[26]) {
    for (int i = 0; i < 26; i++) counts[i] = 0;

    for (int i = 0; text[i] != '\0'; i++) {
        char ch = text[i];
        if (ch >= 'a' && ch <= 'z') {
            counts[ch - 'a']++;
        }
    }
}

void printCounts(const char *label, const int counts[26]) {
    printf("%s: { ", label);
    int first = 1;
    for (int i = 0; i < 26; i++) {
        if (counts[i] > 0) {
            if (!first) printf(", ");
            printf("%c=%d", 'a' + i, counts[i]);
            first = 0;
        }
    }
    printf(" }\n");
}

/* === FILL counts[128] WITH FULL-ASCII FREQUENCIES === */
void countAscii(const char *text, int counts[128]) {
    for (int i = 0; i < 128; i++) counts[i] = 0;

    for (int i = 0; text[i] != '\0'; i++) {
        unsigned char ch = (unsigned char) text[i];
        if (ch < 128) {
            counts[ch]++;
        }
    }
}

/* === ANAGRAM — TWO-ARRAY VERSION === */
int areAnagrams(const char *a, const char *b) {
    if (stringLength(a) != stringLength(b)) return 0;

    int countsA[26], countsB[26];
    countLowercaseLetters(a, countsA);
    countLowercaseLetters(b, countsB);

    for (int i = 0; i < 26; i++) {
        if (countsA[i] != countsB[i]) return 0;
    }
    return 1;
}

/* === ANAGRAM — ONE-PASS, ONE-ARRAY VERSION === */
int areAnagramsOnePass(const char *a, const char *b) {
    int lenA = stringLength(a);
    int lenB = stringLength(b);
    if (lenA != lenB) return 0;

    int counts[26] = {0};       /* all zeros */
    for (int i = 0; i < lenA; i++) {
        /* We assume both strings are lowercase letters; in real code,
           validate the input or skip non-letters explicitly. */
        counts[a[i] - 'a']++;
        counts[b[i] - 'a']--;
    }

    for (int i = 0; i < 26; i++) {
        if (counts[i] != 0) return 0;
    }
    return 1;
}

int main(void) {
    /* === LETTER COUNTS === */
    printf("=== Letter counts ===\n");
    int counts[26];

    countLowercaseLetters("banana", counts);
    printCounts("banana", counts);
    /* { a=3, b=1, n=2 } */

    countLowercaseLetters("hello", counts);
    printCounts("hello", counts);
    /* { e=1, h=1, l=2, o=1 } */

    countLowercaseLetters("", counts);
    printCounts("(empty)", counts);
    /* {  } */

    /* === ASCII COUNTS === */
    printf("\n=== ASCII counts ===\n");
    int asciiCounts[128];
    countAscii("Hi, Hi!", asciiCounts);
    printf("'H' (code 72): %d\n", asciiCounts[72]);     /* 2 */
    printf("'i' (code 105): %d\n", asciiCounts[105]);    /* 2 */
    printf("',' (code 44): %d\n", asciiCounts[44]);      /* 1 */
    printf("' ' (code 32): %d\n", asciiCounts[32]);      /* 1 */
    printf("'!' (code 33): %d\n", asciiCounts[33]);      /* 1 */

    /* === ANAGRAMS — TWO-ARRAY === */
    printf("\n=== Anagrams (two-array) ===\n");
    printf("listen / silent: %d\n", areAnagrams("listen", "silent"));   /* 1 */
    printf("binary / brainy: %d\n", areAnagrams("binary", "brainy"));   /* 1 */
    printf("apple  / pleap : %d\n", areAnagrams("apple", "pleap"));     /* 1 */
    printf("hello  / world : %d\n", areAnagrams("hello", "world"));     /* 0 */
    printf("aabb   / ab    : %d\n", areAnagrams("aabb", "ab"));         /* 0 */

    /* === ANAGRAMS — ONE-PASS === */
    printf("\n=== Anagrams (one-pass) ===\n");
    printf("listen / silent: %d\n", areAnagramsOnePass("listen", "silent")); /* 1 */
    printf("hello  / world : %d\n", areAnagramsOnePass("hello", "world"));   /* 0 */
    printf("a      / a     : %d\n", areAnagramsOnePass("a", "a"));           /* 1 */
    printf("       /       : %d\n", areAnagramsOnePass("", ""));             /* 1 */

    return 0;
}

/* Expected output:
=== Letter counts ===
banana: { a=3, b=1, n=2 }
hello: { e=1, h=1, l=2, o=1 }
(empty): {  }
=== ASCII counts ===
'H' (code 72): 2
'i' (code 105): 2
',' (code 44): 1
' ' (code 32): 1
'!' (code 33): 1
=== Anagrams (two-array) ===
listen / silent: 1
binary / brainy: 1
apple  / pleap : 1
hello  / world : 0
aabb   / ab    : 0
=== Anagrams (one-pass) ===
listen / silent: 1
hello  / world : 0
a      / a     : 1
       /       : 1
*/
```

## Explanation

### Why a 26-slot array works as a map

A map (we'll formally call it a *hash table* in a much later phase) is anything that turns a key into a value quickly. For our problem, the *key* is a character and the *value* is its count.

If we know the keys can only be `'a'`..`'z'`, we can use the character itself — minus `'a'` — as a direct array index. There is no collision, no probing, no fancy machinery:

```
'a' - 'a' = 0    counts[0] holds count of 'a'
'b' - 'a' = 1    counts[1] holds count of 'b'
'c' - 'a' = 2    counts[2] holds count of 'c'
...
'z' - 'a' = 25   counts[25] holds count of 'z'
```

This is sometimes called a **direct-address table**. It is the gold-standard fast lookup, available whenever the universe of keys is small and known in advance.

### Trace of `countLowercaseLetters("banana")`

```
text:    b   a   n   a   n   a

Initial: counts[0..25] = all 0

i=0  ch='b'  index=1   counts[1]++  →  counts: a=0, b=1, n=0
i=1  ch='a'  index=0   counts[0]++  →  counts: a=1, b=1, n=0
i=2  ch='n'  index=13  counts[13]++ →  counts: a=1, b=1, n=1
i=3  ch='a'  index=0   counts[0]++  →  counts: a=2, b=1, n=1
i=4  ch='n'  index=13  counts[13]++ →  counts: a=2, b=1, n=2
i=5  ch='a'  index=0   counts[0]++  →  counts: a=3, b=1, n=2

Final: a=3, b=1, n=2
```

We touched each of the 6 characters exactly once and did O(1) work per character, plus an O(26) initialization pass. Total time: O(n + 26) = **O(n)**. Space: a 26-slot array regardless of input length, so **O(1)**.

### The one-pass insight

The two-array version is straightforward but uses two arrays. The one-pass version replaces them with a single array used as a *running difference*. After processing both strings, every counter is 0 if and only if the multisets of characters were equal — which is the exact definition of anagrams.

```
"ab" vs "ba"

i=0:  +a  -b   →   a=+1, b=-1
i=1:  +b  -a   →   a=0,  b=0       all zero — anagrams!

"ab" vs "cd"

i=0:  +a  -c   →   a=+1, c=-1
i=1:  +b  -d   →   a=+1, b=+1, c=-1, d=-1   not all zero — not anagrams.
```

### Time and space complexity, side by side

| Approach | Time | Space | Notes |
|----------|------|-------|-------|
| Sort-based (`areAnagramsBySort`) | O(n log n) | O(n) | Sorting takes log time; building sorted copies takes linear space |
| Two-array frequency | O(n) | O(1) | Two 26-int arrays, fixed size |
| One-pass frequency | O(n) | O(1) | One 26-int array, fixed size |

For an `n`-character input:
- The frequency-array versions touch each character exactly once.
- The sort-based version touches each character about `log₂(n)` times, on average.
- For n = 1,000,000 that's ~20× more work for sorting.

The key insight is that **specialized data structures beat general-purpose ones whenever the structure of the problem allows it**. We did not need ordering, only counts — so a counter array beat a sort.

### Length check first

Both anagram functions begin with `if (length(a) != length(b)) return false;`. This is a constant-time short-circuit. If the lengths don't match the strings can't be anagrams, and we save ourselves an entire scan.

## Caution

**"My counts came out wrong because the input had uppercase letters."** The simple version assumes lowercase input. If your input mixes cases, lowercase each character first (`toLowerChar` from Tutorial 02). Or expand to a 128-slot ASCII array.

**"My one-pass anagram check returns true for `\"abc\"` and `\"ABC\"`."** The same case bug — `'A' - 'a'` is `-32`, which is a negative index. **In C, that is undefined behavior** (you'd write outside the array). Always validate or normalize the input first.

**"My counts array gave random numbers."** In C, `int counts[26];` does *not* automatically zero out the array. Either initialize with `int counts[26] = {0};` (sets all to 0) or run a loop to zero them. Forgetting this is a classic C bug — the array is filled with whatever bytes happened to be in that stack slot.

**"I used a 26-slot array but my input includes punctuation."** Spaces, commas, and `'!'` all have ASCII codes well outside `'a'`..`'z'`. They would either be skipped (if you check first) or cause negative indices (if you don't). Use the 128-slot version when you don't fully control the input.

**"`'banana'.length` returned 6 but I only see 6 letters."** That is correct! The displayed string `"banana"` has 6 characters. Don't confuse this with the C terminator — JavaScript's length excludes any hidden bytes.

## Tips

- **Whenever you find yourself counting things keyed by a small set, reach for a fixed-size array.** It is the simplest possible map, faster than any hash table because there is no hashing.
- **The `ch - 'a'` trick is portable across the lowercase alphabet.** Use it instead of `charCodeAt(0) - 97` — it is more readable and the compiler/runtime computes the same thing.
- **The "add for one, subtract for the other" pattern shows up beyond strings.** It is a tiny example of a much bigger idea you'll meet later: using one data structure to encode a difference between two collections.
- **Sort-based anagram is fine for very short strings.** O(n log n) on a 5-character word is less than 12 operations. Don't over-optimize before you measure.
- **The 128-array generalizes to any ASCII problem.** Counting digits in a phone number? Counting punctuation in a sentence? Same array, same `O(n)` time.
- Coming up: substrings and subsequences — vocabulary and patterns you'll use for years to come.

## Practice Exercises

**Exercise 1 — Most frequent character**
Write `mostFrequent(text)` that returns the character that appears the most often in `text` (ties broken in favor of the smaller character). Use a 128-slot ASCII frequency array. Example: `"banana"` → `'a'` (appears 3 times). State the time and space complexity. Implement in both languages.

**Exercise 2 — First non-repeated character**
Write `firstNonRepeated(text)` that returns the first character whose frequency is exactly 1 — or a special value (e.g. `'\0'` in C, `null` in JS) if no such character exists. Hint: build the frequency array in one pass, then walk the *string* a second time and return the first character with count 1. Example: `"aabbcdd"` → `'c'`. Why is this two passes total but still O(n)?

**Exercise 3 — Group anagrams**
Given an array of words, group the anagrams together. Example: `["eat", "tea", "tan", "ate", "nat", "bat"]` should produce groups `[["eat","tea","ate"], ["tan","nat"], ["bat"]]`. Hint: a "signature" per word is the sorted version of its letters — anagrams share a signature. (For a strict O(n) version per word, the 26-count array stringified into "1,0,0,...,1" works as a signature too.) Implement in JavaScript only — the data-structure machinery in C is harder than the algorithm.
