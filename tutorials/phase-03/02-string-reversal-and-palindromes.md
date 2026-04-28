---
id: string-reversal-and-palindromes
phase: 3
phase_title: Strings Foundations
sequence: 2
title: String Reversal and Palindromes
hints:
  - Two pointers — one starting at each end, walking toward each other — is the trick of this whole tutorial
  - A palindrome reads the same when reversed, so the reverse function is half the answer already
---

## Description

Now that strings are just arrays of characters, let us do something useful with them. We will tackle two classic problems: **reverse a string** and **decide if a string is a palindrome**.

A **palindrome** is a word or phrase that reads the same forwards and backwards. `"racecar"` is a palindrome. So is `"madam"`, `"level"`, and the single character `"a"`. Even the empty string `""` is, by convention, a palindrome — there is nothing in it to disagree.

These problems are perfect right now because they introduce a technique you will use forever: the **two-pointer pattern**.

### What is the two-pointer pattern?

Imagine two fingers placed on a string. The **left finger** starts at index 0. The **right finger** starts at the last index. They walk toward each other, comparing or swapping along the way, and stop when they meet in the middle.

```
"racecar"
 ↑     ↑
 L     R       compare 'r' and 'r' — match, move inward

"racecar"
  ↑   ↑
  L   R        compare 'a' and 'a' — match, move inward

"racecar"
   ↑ ↑
   L R         compare 'c' and 'c' — match, move inward

"racecar"
    ↑
   L=R         pointers met — done, all matched
```

Two pointers turn problems that look like nested loops into a single linear scan. We will use them today; you will see them again everywhere.

### Two ways to reverse

There are two natural ways to reverse a string, and they teach different lessons:

1. **Build a new reversed string.** Walk the original from the end backward, copying each character into a new buffer. Easy to write, uses extra space.
2. **Reverse in place using two pointers.** Swap the first and last, then second and second-to-last, and so on. No extra string needed — just one temporary character per swap.

Reversing in place is impossible in JavaScript because strings are immutable (Phase 03 Tutorial 01). So in JavaScript we will build a new string. In C99, where strings are mutable arrays, we will use the in-place two-pointer swap and feel the savings.

### Why does palindrome reuse reversal?

The most obvious palindrome check is: reverse the string, then compare to the original. If equal, palindrome. That works, and it is **O(n)** time and **O(n)** space.

But we can do better with — surprise — two pointers. Walk left and right toward the middle, comparing characters as we go. The moment they disagree, we stop and return false. We never built a reversed copy at all. That is **O(n)** time, **O(1)** space.

### Case sensitivity

`"Racecar"` reversed is `"racecaR"` — *not* the same string, because the capital `R` differs. So a strict, case-sensitive check would say `"Racecar"` is not a palindrome. A case-insensitive check, on the other hand, treats `'R'` and `'r'` as equal, so `"Racecar"` *is* a palindrome.

We will write both versions. The case-insensitive version is the more common one in real interview questions and word puzzles.

## Pseudocode

```
// Build a reversed copy by walking backward
FUNCTION reverseToNewString(text)
    SET result ← empty string
    FOR i ← length(text) - 1 DOWN TO 0
        APPEND text[i] TO result
    RETURN result

// In-place reversal with two pointers
FUNCTION reverseInPlace(buffer)
    SET left ← 0
    SET right ← length(buffer) - 1
    WHILE left < right
        SWAP buffer[left] WITH buffer[right]
        SET left ← left + 1
        SET right ← right - 1

// Case-sensitive palindrome check using two pointers
FUNCTION isPalindrome(text)
    SET left ← 0
    SET right ← length(text) - 1
    WHILE left < right
        IF text[left] ≠ text[right]
            RETURN false
        SET left ← left + 1
        SET right ← right - 1
    RETURN true

// Case-insensitive version: compare lowercased characters
FUNCTION isPalindromeIgnoreCase(text)
    SET left ← 0
    SET right ← length(text) - 1
    WHILE left < right
        IF toLower(text[left]) ≠ toLower(text[right])
            RETURN false
        SET left ← left + 1
        SET right ← right - 1
    RETURN true
```

Trace of `isPalindrome("level")`:

| Step | left | right | text[left] | text[right] | Match? |
|------|------|-------|------------|-------------|--------|
| 1 | 0 | 4 | 'l' | 'l' | Yes |
| 2 | 1 | 3 | 'e' | 'e' | Yes |
| 3 | 2 | 2 | — | — | Loop ends (`left < right` is false) |

Return `true`. We did `length / 2 = 2` comparisons, not 5.

## JavaScript Implementation

```javascript
// reverse-and-palindrome.js — reversal and palindrome with two pointers

// === REVERSE BY BUILDING A NEW STRING ===

function reverseString(text) {
    let result = "";
    for (let i = text.length - 1; i >= 0; i--) {
        result += text[i];
    }
    return result;
}

console.log("=== Reverse (new string) ===");
console.log(reverseString("hello"));        // "olleh"
console.log(reverseString("a"));            // "a"
console.log(reverseString(""));             // ""
console.log(reverseString("racecar"));      // "racecar" (palindrome)

// === REVERSE USING TWO POINTERS ON AN ARRAY OF CHARS ===
// JavaScript strings are immutable, so we work on an array of characters,
// swap with two pointers, then join. Same idea as the C in-place version.

function reverseViaArray(text) {
    const chars = text.split("");        // make a mutable array of characters
    let left = 0;
    let right = chars.length - 1;

    while (left < right) {
        // Swap chars[left] and chars[right]
        const temp = chars[left];
        chars[left] = chars[right];
        chars[right] = temp;
        left++;
        right--;
    }

    return chars.join("");
}

console.log("\n=== Reverse (two-pointer on array) ===");
console.log(reverseViaArray("hello"));      // "olleh"
console.log(reverseViaArray("abcd"));       // "dcba"
console.log(reverseViaArray("a"));          // "a"

// === PALINDROME (CASE-SENSITIVE) ===

function isPalindrome(text) {
    let left = 0;
    let right = text.length - 1;

    while (left < right) {
        if (text[left] !== text[right]) {
            return false;
        }
        left++;
        right--;
    }
    return true;
}

console.log("\n=== Palindrome (case-sensitive) ===");
console.log(isPalindrome("racecar"));       // true
console.log(isPalindrome("level"));         // true
console.log(isPalindrome("hello"));         // false
console.log(isPalindrome("a"));             // true
console.log(isPalindrome(""));              // true (empty is palindrome)
console.log(isPalindrome("Racecar"));       // false ('R' !== 'r')

// === PALINDROME (CASE-INSENSITIVE) ===

function toLowerChar(ch) {
    const code = ch.charCodeAt(0);
    if (code >= 65 && code <= 90) {       // 'A'..'Z' → +32 to get 'a'..'z'
        return String.fromCharCode(code + 32);
    }
    return ch;
}

function isPalindromeIgnoreCase(text) {
    let left = 0;
    let right = text.length - 1;

    while (left < right) {
        if (toLowerChar(text[left]) !== toLowerChar(text[right])) {
            return false;
        }
        left++;
        right--;
    }
    return true;
}

console.log("\n=== Palindrome (case-insensitive) ===");
console.log(isPalindromeIgnoreCase("Racecar"));     // true
console.log(isPalindromeIgnoreCase("Level"));       // true
console.log(isPalindromeIgnoreCase("RaceCar"));     // true
console.log(isPalindromeIgnoreCase("Hello"));       // false

// === SANITY CHECK: REVERSE-AND-COMPARE METHOD ===
// A correct but more expensive way: reverse, then compare.

function isPalindromeViaReverse(text) {
    return text === reverseString(text);
}

console.log("\n=== Cross-check via reverse-and-compare ===");
console.log(isPalindromeViaReverse("racecar"));     // true
console.log(isPalindromeViaReverse("hello"));       // false

// Both methods agree, but two-pointer uses O(1) extra space,
// while reverse-and-compare uses O(n) for the reversed copy.

// Expected output:
// === Reverse (new string) ===
// olleh
// a
//
// racecar
// === Reverse (two-pointer on array) ===
// olleh
// dcba
// a
// === Palindrome (case-sensitive) ===
// true
// true
// false
// true
// true
// false
// === Palindrome (case-insensitive) ===
// true
// true
// true
// false
// === Cross-check via reverse-and-compare ===
// true
// false
```

## C99 Implementation

```c
/* reverse-and-palindrome.c — in-place reversal and palindrome with two pointers */
/* Compile: gcc -std=c99 -Wall reverse-and-palindrome.c -o reverse-and-palindrome */

#include <stdio.h>

/* Manual length, same idea as Tutorial 01 */
int stringLength(const char *text) {
    int count = 0;
    while (text[count] != '\0') count++;
    return count;
}

/* === IN-PLACE REVERSE WITH TWO POINTERS === */
/* buffer must be a writable char array (not a pointer to a literal!) */
void reverseInPlace(char *buffer) {
    int left = 0;
    int right = stringLength(buffer) - 1;

    while (left < right) {
        /* Swap buffer[left] and buffer[right] */
        char temp = buffer[left];
        buffer[left] = buffer[right];
        buffer[right] = temp;
        left++;
        right--;
    }
}

/* === REVERSE INTO A NEW BUFFER === */
/* output must have room for stringLength(input) + 1 bytes */
void reverseToNewBuffer(const char *input, char *output) {
    int len = stringLength(input);
    for (int i = 0; i < len; i++) {
        output[i] = input[len - 1 - i];
    }
    output[len] = '\0';     /* don't forget the terminator */
}

/* === PALINDROME (CASE-SENSITIVE) === */
int isPalindrome(const char *text) {
    int left = 0;
    int right = stringLength(text) - 1;

    while (left < right) {
        if (text[left] != text[right]) {
            return 0;       /* false */
        }
        left++;
        right--;
    }
    return 1;               /* true */
}

/* === LOWERCASE A SINGLE CHAR === */
char toLowerChar(char ch) {
    if (ch >= 'A' && ch <= 'Z') {
        return ch + ('a' - 'A');    /* + 32 */
    }
    return ch;
}

/* === PALINDROME (CASE-INSENSITIVE) === */
int isPalindromeIgnoreCase(const char *text) {
    int left = 0;
    int right = stringLength(text) - 1;

    while (left < right) {
        if (toLowerChar(text[left]) != toLowerChar(text[right])) {
            return 0;
        }
        left++;
        right--;
    }
    return 1;
}

int main(void) {
    /* === IN-PLACE REVERSAL === */
    /* These are arrays (not pointers to literals), so they are writable. */
    char word1[] = "hello";
    char word2[] = "abcd";
    char word3[] = "a";

    printf("=== In-place reverse ===\n");
    printf("Before: %s\n", word1);
    reverseInPlace(word1);
    printf("After:  %s\n", word1);          /* "olleh" */

    printf("Before: %s\n", word2);
    reverseInPlace(word2);
    printf("After:  %s\n", word2);          /* "dcba" */

    printf("Before: %s\n", word3);
    reverseInPlace(word3);
    printf("After:  %s\n", word3);          /* "a" */

    /* === REVERSE INTO A NEW BUFFER === */
    printf("\n=== Reverse to new buffer ===\n");
    char copy[64];
    reverseToNewBuffer("racecar", copy);
    printf("reverse(\"racecar\") = %s\n", copy);    /* "racecar" */
    reverseToNewBuffer("dsa is fun", copy);
    printf("reverse(\"dsa is fun\") = %s\n", copy); /* "nuf si asd" */

    /* === PALINDROME — CASE-SENSITIVE === */
    printf("\n=== Palindrome (case-sensitive) ===\n");
    const char *cases1[] = {
        "racecar", "level", "hello", "a", "", "Racecar"
    };
    for (int i = 0; i < 6; i++) {
        printf("isPalindrome(\"%s\") = %d\n", cases1[i], isPalindrome(cases1[i]));
    }

    /* === PALINDROME — CASE-INSENSITIVE === */
    printf("\n=== Palindrome (case-insensitive) ===\n");
    const char *cases2[] = {
        "Racecar", "Level", "RaceCar", "Hello"
    };
    for (int i = 0; i < 4; i++) {
        printf("isPalindromeIgnoreCase(\"%s\") = %d\n",
               cases2[i], isPalindromeIgnoreCase(cases2[i]));
    }

    /* === COMBINE: REVERSE + COMPARE AS A CROSS-CHECK === */
    /* For a quick sanity check we can reverse and compare manually. */
    printf("\n=== Cross-check ===\n");
    char original[] = "level";
    char reversed[64];
    reverseToNewBuffer(original, reversed);

    /* Compare character by character — we'll formalize this as strcmp later */
    int equal = 1;
    int i = 0;
    while (original[i] != '\0' || reversed[i] != '\0') {
        if (original[i] != reversed[i]) { equal = 0; break; }
        i++;
    }
    printf("\"%s\" reversed is \"%s\" — equal? %d\n", original, reversed, equal);

    return 0;
}

/* Expected output:
=== In-place reverse ===
Before: hello
After:  olleh
Before: abcd
After:  dcba
Before: a
After:  a
=== Reverse to new buffer ===
reverse("racecar") = racecar
reverse("dsa is fun") = nuf si asd
=== Palindrome (case-sensitive) ===
isPalindrome("racecar") = 1
isPalindrome("level") = 1
isPalindrome("hello") = 0
isPalindrome("a") = 1
isPalindrome("") = 1
isPalindrome("Racecar") = 0
=== Palindrome (case-insensitive) ===
isPalindromeIgnoreCase("Racecar") = 1
isPalindromeIgnoreCase("Level") = 1
isPalindromeIgnoreCase("RaceCar") = 1
isPalindromeIgnoreCase("Hello") = 0
=== Cross-check ===
"level" reversed is "level" — equal? 1
*/
```

## Explanation

### Walk through `reverseInPlace("hello")`

Initial: `['h', 'e', 'l', 'l', 'o']`, `left = 0`, `right = 4`.

```
Step 1:  left=0, right=4   swap 'h' and 'o'
         ['o', 'e', 'l', 'l', 'h']
         left=1, right=3

Step 2:  left=1, right=3   swap 'e' and 'l'
         ['o', 'l', 'l', 'e', 'h']
         left=2, right=2

Loop ends (left < right is false).
Result: "olleh"
```

We did 2 swaps to reverse a 5-character string. In general, an `n`-character string takes `floor(n / 2)` swaps. That is the secret of in-place reversal: each swap fixes *two* positions, so we need only half as many operations as you might expect.

### Why `left < right` and not `left <= right`?

If `left == right`, both pointers are on the *same* character. Swapping a character with itself does nothing, and continuing past would just undo earlier swaps. The condition `left < right` stops cleanly when the pointers meet (even-length strings) or cross at the middle character (odd-length strings).

```
even length "abcd"   pointers meet:  L=2, R=1  →  L > R, stop
odd length "abcde"   pointers meet:  L=2, R=2  →  L = R, stop, middle ('c') unchanged
```

### The space difference between methods

| Method | Time | Extra space | Why |
|--------|------|------------|-----|
| `reverseToNewString` (JS) | O(n) | O(n) | A whole new string of length n |
| `reverseViaArray` (JS) | O(n) | O(n) | Array of n chars + new joined string |
| `reverseInPlace` (C) | O(n) | O(1) | One `temp` char, no new buffer |
| `isPalindromeViaReverse` | O(n) | O(n) | Builds a reversed copy |
| `isPalindrome` (two pointers) | O(n) | O(1) | Just `left` and `right` integers |

**O(n)** time means the work grows in proportion to the string length — we must look at every character at least once. **O(1)** space means we use a fixed amount of extra memory no matter how big the string is. Two pointers achieve O(1) space because we only need two integer indices, not a second copy of the data.

### Why is the two-pointer palindrome correct?

A string is a palindrome exactly when `text[i] == text[n-1-i]` for every valid `i`. The two-pointer loop checks pairs `(0, n-1), (1, n-2), ...` until the pointers meet. Each iteration verifies one pair. If any pair fails, the string is not a palindrome and we return immediately. If we make it to the middle without failing, every pair matched and the string is a palindrome.

### Case-insensitive comparison

We could lowercase the entire string first (O(n) extra space). Or — better — we lowercase each character on the fly inside the comparison. The two-pointer version lowercases at most 2 characters per loop iteration, never more than `n` total, and uses O(1) extra space.

## Caution

**"I tried `reverseInPlace` on a string literal in C and my program crashed."** `char *s = "hello"` puts `s` in read-only memory. Writing to it is undefined behavior. Use `char s[] = "hello"` to get a writable array on the stack.

**"My JavaScript reverse function returns `undefined`."** You probably called `text.reverse()` directly. Strings have no `.reverse()` method — that is an *array* method. You must `split("")`, reverse the array, and `join("")`, or use the index-based approach above.

**"My palindrome function says `'aab'` is a palindrome."** You probably wrote `if (text[left] === text[right]) return true;` inside the loop. Returning *true* on the first match is the wrong logic — you should only return true *after* the loop finishes without finding any mismatch. Return *false* immediately on a mismatch; only return *true* after the whole loop runs.

**"My loop runs forever."** You forgot to advance `left++` and `right--` inside the loop. Two-pointer loops are easy to write but easy to get stuck in. Always check that both pointers move every iteration.

**"`'A' == 'a'` returns false and broke my palindrome."** That is correct — case-sensitive comparison sees them as different. Use the case-insensitive version, or lowercase the input before comparing.

## Tips

- **Two pointers is the technique of the entire phase.** You will see it again in tutorial 04 (subsequence checking), in Phase 04 (binary search uses left/right too), and in many sorting and array problems later.
- **In-place is a habit worth building.** When the problem allows it, in-place algorithms save memory and are often faster because they reuse cache-warm data. Always ask: do I need a copy, or can I modify the original?
- **Use `floor(n / 2)` as a sanity counter.** If your in-place reversal does more than `n / 2` swaps, something is wrong — probably your loop condition is `left <= right` instead of `left < right`.
- **Test on edge cases**: empty string `""`, one character `"a"`, two of the same `"aa"`, two different `"ab"`. These four cases catch most bugs.
- Up next: we count character frequencies and check anagrams — another array trick that turns an O(n log n) approach into an O(n) one.

## Practice Exercises

**Exercise 1 — Reverse words in a sentence**
Write `reverseWords("hello world from dsa")` that returns `"dsa from world hello"`. (The *order of words* is reversed, but each word's letters stay in their original direction.) Hint: in JS, you may use `split(" ")`, reverse the array of words manually with two pointers, then `join(" ")`. In C, this is harder — try iterating from right to left and printing each word as you find it (no need to build the result string). State the time and space complexity.

**Exercise 2 — Reverse only letters**
Write `reverseLetters("a-bC-dEf-ghIj")` that returns `"j-Ih-gfE-dCba"`. The letters are reversed while every non-letter stays in its original position. Hint: two pointers — but skip past non-letters before each swap. Implement in both languages.

**Exercise 3 — Alphanumeric palindrome**
Write `isPalindromeAlphanumeric("A man, a plan, a canal: Panama")` that returns `true`. The check should ignore case, spaces, and punctuation — only letters and digits count. Hint: two pointers; advance `left` past any non-alphanumeric character, advance `right` past any non-alphanumeric character, *then* compare the lowercased characters. Implement in both languages, and state the time and space complexity.
