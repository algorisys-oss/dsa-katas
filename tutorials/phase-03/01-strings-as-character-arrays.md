---
id: strings-as-character-arrays
phase: 3
phase_title: Strings Foundations
sequence: 1
title: Strings as Character Arrays
hints:
  - A string is a sequence of characters, and a sequence with random access is just an array
  - In C, the secret extra character at the end is what tells code where the string stops
---

## Description

You've been printing words and sentences since Phase 01 — `"Hello, world!"`, `"Alice"`, `"banana"`. Now we slow down and ask: what is a string, *really*?

A **string** is a sequence of characters. A **character** is a single symbol — a letter, a digit, a space, a punctuation mark, an emoji. The word `"cat"` is a string of three characters: `'c'`, `'a'`, `'t'`.

Here is the key idea for this whole phase: **a string is a character array with extra rules.** Once you see that, every string algorithm becomes an array algorithm — and you already know arrays from Phase 02.

### Two very different worlds: JavaScript and C99

In **JavaScript**, a string is its own built-in type. You can index it like an array (`name[0]`), but you cannot change a single character — strings are **immutable**. To "change" a string, you build a new one.

```javascript
const greeting = "hello";
console.log(greeting[0]);     // 'h'
greeting[0] = "H";            // silently does nothing — strings are immutable
console.log(greeting);        // still "hello"
```

In **C99**, a string is literally an array of `char` values, with one rule: the array ends at a special marker called the **null terminator**, written `'\0'` (a single character whose numeric value is 0). This terminator is how C functions know where the string stops.

```
The string "cat" in C memory:

Index:    0     1     2     3
        ┌─────┬─────┬─────┬─────┐
        │ 'c' │ 'a' │ 't' │'\0' │
        └─────┴─────┴─────┴─────┘
```

Three visible characters, but four slots in memory. Forget the `'\0'` and your code will keep reading garbage past the end of the string. This is one of the most common bugs in C, and we will treat it with respect.

### Characters are just numbers

Every character is stored as a number. A long time ago, people agreed on a table that maps characters to numbers — **ASCII** (American Standard Code for Information Interchange). In ASCII:

- `'A'` is 65, `'B'` is 66, ..., `'Z'` is 90
- `'a'` is 97, `'b'` is 98, ..., `'z'` is 122
- `'0'` is 48, `'1'` is 49, ..., `'9'` is 57
- `' '` (space) is 32
- `'\0'` (null) is 0

Notice two beautiful patterns: lowercase letters are exactly 32 above their uppercase versions (`'a' - 'A' = 32`), and the digit characters are *not* the numbers they represent — `'5'` is the number 53, not 5. To get the actual digit value you subtract `'0'`: `'5' - '0' = 5`. We will use these tricks constantly.

JavaScript uses a bigger system called **UTF-16** so it can represent letters from every language plus emoji. For plain English letters, UTF-16 numbers match ASCII (`'A'` is still 65). The method `"A".charCodeAt(0)` gives you the number; `String.fromCharCode(65)` converts it back.

### What can we do with strings?

The same things we did with arrays in Phase 02:

- **Length** — how many characters? `s.length` in JS, a custom loop or `strlen` in C.
- **Indexing** — get the character at position `i`.
- **Traversing** — visit each character with a `for` loop.
- **Comparing** — is character X equal to character Y?

We will not use any built-in string methods like `.toUpperCase()` or `strcat`. We are going to *build* those ideas from scratch using only loops and indexing.

## Pseudocode

```
// Find the length of a string by counting characters until the end
FUNCTION stringLength(text)
    SET count ← 0
    WHILE text[count] is not the end-of-string marker
        SET count ← count + 1
    RETURN count

// Print every character with its index
FUNCTION printEachCharacter(text)
    FOR i ← 0 TO stringLength(text) - 1
        PRINT i, text[i]

// Count how many times a specific character appears
FUNCTION countCharacter(text, target)
    SET count ← 0
    FOR i ← 0 TO stringLength(text) - 1
        IF text[i] = target
            SET count ← count + 1
    RETURN count

// Convert a single lowercase letter to uppercase using char codes
FUNCTION toUpperChar(ch)
    IF ch >= 'a' AND ch <= 'z'
        RETURN charFromCode(codeOf(ch) - 32)
    RETURN ch
```

In JavaScript, "the end-of-string marker" is when `text[count]` is `undefined`. In C, it is when `text[count] == '\0'`. The pseudocode hides this difference on purpose — the *idea* is the same.

## JavaScript Implementation

```javascript
// strings-as-arrays.js — strings are sequences of characters

// === LENGTH AND INDEXING ===

const greeting = "hello";

console.log("=== Length and indexing ===");
console.log("greeting:", greeting);
console.log("length:", greeting.length);            // 5
console.log("greeting[0]:", greeting[0]);           // 'h'
console.log("greeting[4]:", greeting[4]);           // 'o' — last char
console.log("greeting[10]:", greeting[10]);         // undefined — out of range

// === IMMUTABILITY ===

console.log("\n=== Immutability ===");
const word = "cat";
console.log("Before:", word);
word[0] = "B";                  // silently fails — strings cannot be mutated
console.log("After fake change:", word);     // still "cat"

// To change a string, build a new one
const changed = "B" + word.slice(1);
console.log("Built new string:", changed);   // "Bat"

// === TRAVERSING WITH A FOR LOOP ===

console.log("\n=== Traversing ===");
function printEachCharacter(text) {
    for (let i = 0; i < text.length; i++) {
        console.log("  [" + i + "] = '" + text[i] + "'");
    }
}
printEachCharacter("code");

// === CHARACTER CODES ===

console.log("\n=== Character codes ===");
console.log("'A'.charCodeAt(0):", "A".charCodeAt(0));     // 65
console.log("'a'.charCodeAt(0):", "a".charCodeAt(0));     // 97
console.log("'0'.charCodeAt(0):", "0".charCodeAt(0));     // 48
console.log("' '.charCodeAt(0):", " ".charCodeAt(0));     // 32
console.log("From code 65:", String.fromCharCode(65));    // "A"
console.log("From code 97:", String.fromCharCode(97));    // "a"

// === COUNTING A CHARACTER ===

function countCharacter(text, target) {
    let count = 0;
    for (let i = 0; i < text.length; i++) {
        if (text[i] === target) {
            count++;
        }
    }
    return count;
}

console.log("\n=== Counting ===");
console.log("'a' in 'banana':", countCharacter("banana", "a"));   // 3
console.log("'n' in 'banana':", countCharacter("banana", "n"));   // 2
console.log("'z' in 'banana':", countCharacter("banana", "z"));   // 0

// === BUILDING UPPERCASE FROM SCRATCH ===

function toUpperChar(ch) {
    const code = ch.charCodeAt(0);
    // 'a' is 97, 'z' is 122 — subtract 32 to land on 'A'..'Z'
    if (code >= 97 && code <= 122) {
        return String.fromCharCode(code - 32);
    }
    return ch;
}

function toUpperString(text) {
    let result = "";
    for (let i = 0; i < text.length; i++) {
        result += toUpperChar(text[i]);
    }
    return result;
}

console.log("\n=== Manual uppercase ===");
console.log(toUpperString("hello world"));    // "HELLO WORLD"
console.log(toUpperString("abc123!"));         // "ABC123!"

// === STRING vs SINGLE CHARACTER ===

console.log("\n=== String vs character ===");
const oneChar = "x";              // a string of length 1
const fromIndex = "abc"[1];       // a string of length 1 ("b")
console.log("typeof oneChar:", typeof oneChar);         // "string"
console.log("typeof fromIndex:", typeof fromIndex);     // "string"
console.log("oneChar.length:", oneChar.length);         // 1
// JavaScript has NO separate "char" type — every character is a 1-length string

// Expected output:
// === Length and indexing ===
// greeting: hello
// length: 5
// greeting[0]: h
// greeting[4]: o
// greeting[10]: undefined
// === Immutability ===
// Before: cat
// After fake change: cat
// Built new string: Bat
// === Traversing ===
//   [0] = 'c'
//   [1] = 'o'
//   [2] = 'd'
//   [3] = 'e'
// === Character codes ===
// 'A'.charCodeAt(0): 65
// 'a'.charCodeAt(0): 97
// '0'.charCodeAt(0): 48
// ' '.charCodeAt(0): 32
// From code 65: A
// From code 97: a
// === Counting ===
// 'a' in 'banana': 3
// 'n' in 'banana': 2
// 'z' in 'banana': 0
// === Manual uppercase ===
// HELLO WORLD
// ABC123!
// === String vs character ===
// typeof oneChar: string
// typeof fromIndex: string
// oneChar.length: 1
```

## C99 Implementation

```c
/* strings-as-arrays.c — strings as null-terminated char arrays */
/* Compile: gcc -std=c99 -Wall strings-as-arrays.c -o strings-as-arrays */

#include <stdio.h>

/* === MEASURE LENGTH BY HAND === */
/* Walk forward until we hit '\0', counting steps */
int stringLength(const char *text) {
    int count = 0;
    while (text[count] != '\0') {
        count++;
    }
    return count;
}

/* === PRINT EACH CHARACTER WITH INDEX === */
void printEachCharacter(const char *text) {
    int len = stringLength(text);
    for (int i = 0; i < len; i++) {
        /* %c prints a single character, %d prints its numeric code */
        printf("  [%d] = '%c' (code %d)\n", i, text[i], text[i]);
    }
}

/* === COUNT OCCURRENCES OF A CHARACTER === */
int countCharacter(const char *text, char target) {
    int count = 0;
    for (int i = 0; text[i] != '\0'; i++) {
        if (text[i] == target) {
            count++;
        }
    }
    return count;
}

/* === SINGLE-CHARACTER UPPERCASE === */
char toUpperChar(char ch) {
    /* In ASCII, lowercase letters are 32 higher than uppercase */
    if (ch >= 'a' && ch <= 'z') {
        return ch - 32;
    }
    return ch;
}

/* === UPPERCASE A WHOLE STRING IN A NEW BUFFER === */
/* The caller provides 'output' big enough to hold the result + '\0' */
void toUpperString(const char *input, char *output) {
    int i = 0;
    while (input[i] != '\0') {
        output[i] = toUpperChar(input[i]);
        i++;
    }
    output[i] = '\0';   /* CRITICAL: terminate the new string */
}

int main(void) {
    /* === DECLARING A STRING === */
    /* Two equivalent forms: */
    char greeting[] = "hello";        /* size inferred as 6 (5 chars + '\0') */
    const char *word = "cat";          /* pointer to a string literal */

    printf("=== Length and indexing ===\n");
    printf("greeting: %s\n", greeting);
    printf("length: %d\n", stringLength(greeting));     /* 5 */
    printf("greeting[0]: '%c'\n", greeting[0]);          /* 'h' */
    printf("greeting[4]: '%c'\n", greeting[4]);          /* 'o' */
    printf("greeting[5]: code %d (the null terminator)\n", greeting[5]);  /* 0 */

    /* === C STRINGS ARE MUTABLE (when stored in an array) === */
    printf("\n=== Mutability (only on writable buffers) ===\n");
    printf("Before: %s\n", greeting);
    greeting[0] = 'H';        /* OK: greeting is a char array we own */
    printf("After greeting[0] = 'H': %s\n", greeting);    /* "Hello" */

    /* WARNING: do NOT do this with a string literal pointer:           */
    /* word[0] = 'B';   <- undefined behavior — literals are read-only  */

    /* === TRAVERSING === */
    printf("\n=== Traversing ===\n");
    printEachCharacter("code");

    /* === CHARACTER CODES === */
    printf("\n=== Character codes ===\n");
    printf("'A' = %d\n", 'A');         /* 65 */
    printf("'a' = %d\n", 'a');         /* 97 */
    printf("'0' = %d\n", '0');         /* 48 */
    printf("' ' = %d\n", ' ');         /* 32 */
    printf("Code 65 as char: %c\n", 65);    /* 'A' */
    printf("'a' - 'A' = %d\n", 'a' - 'A');  /* 32 */
    printf("'5' - '0' = %d\n", '5' - '0');  /* 5 — get the digit value */

    /* === COUNTING === */
    printf("\n=== Counting ===\n");
    printf("'a' in \"banana\": %d\n", countCharacter("banana", 'a'));   /* 3 */
    printf("'n' in \"banana\": %d\n", countCharacter("banana", 'n'));   /* 2 */
    printf("'z' in \"banana\": %d\n", countCharacter("banana", 'z'));   /* 0 */

    /* === MANUAL UPPERCASE === */
    printf("\n=== Manual uppercase ===\n");
    char upperBuffer[64];   /* enough room for our test strings */
    toUpperString("hello world", upperBuffer);
    printf("%s\n", upperBuffer);
    toUpperString("abc123!", upperBuffer);
    printf("%s\n", upperBuffer);

    /* === STRING vs CHAR — A REAL DISTINCTION IN C === */
    printf("\n=== String vs char ===\n");
    char singleChar = 'x';            /* single char: 1 byte, no '\0' */
    char shortString[] = "x";          /* string: 2 bytes ('x' and '\0') */
    printf("sizeof(singleChar) = %lu\n", sizeof(singleChar));     /* 1 */
    printf("sizeof(shortString) = %lu\n", sizeof(shortString));   /* 2 */
    /* Mistake to avoid: printf("%s\n", singleChar) — %s expects a string,    */
    /* not a single char. Use %c for a char and %s for a null-terminated     */
    /* string. Mixing them up is a classic C bug.                            */

    return 0;
}

/* Expected output:
=== Length and indexing ===
greeting: hello
length: 5
greeting[0]: 'h'
greeting[4]: 'o'
greeting[5]: code 0 (the null terminator)
=== Mutability (only on writable buffers) ===
Before: hello
After greeting[0] = 'H': Hello
=== Traversing ===
  [0] = 'c' (code 99)
  [1] = 'o' (code 111)
  [2] = 'd' (code 100)
  [3] = 'e' (code 101)
=== Character codes ===
'A' = 65
'a' = 97
'0' = 48
' ' = 32
Code 65 as char: A
'a' - 'A' = 32
'5' - '0' = 5
=== Counting ===
'a' in "banana": 3
'n' in "banana": 2
'z' in "banana": 0
=== Manual uppercase ===
HELLO WORLD
ABC123!
=== String vs char ===
sizeof(singleChar) = 1
sizeof(shortString) = 2
*/
```

## Explanation

### The mental model

In both languages, treat a string as **a read-only array of code numbers**. Every operation in this phase will be a loop over those numbers.

```
"hello" ───► [104, 101, 108, 108, 111]   (the codes for 'h','e','l','l','o')
                ↑    ↑    ↑    ↑    ↑
              index  index index index index
                0    1    2    3    4
```

### Why JavaScript hides the terminator and C does not

JavaScript stores the length next to the string, so it always knows where the end is. C, designed in the 1970s when every byte mattered, picked a different trick: a single sentinel byte (`'\0'`) at the end. That trade-off is why `strlen` is O(n) in C — it has to walk the string to count — while `s.length` in JavaScript is O(1).

### Tracing `stringLength("cat")` in C

```
text:  ['c', 'a', 't', '\0']
        idx 0 idx 1 idx 2 idx 3

count = 0    text[0] = 'c'   not '\0'   count = 1
count = 1    text[1] = 'a'   not '\0'   count = 2
count = 2    text[2] = 't'   not '\0'   count = 3
count = 3    text[3] = '\0'  STOP        return 3
```

We touched 4 cells (indices 0 through 3) to find the length 3. That is **O(n)** time, **O(1)** space — n is the string length, and we only used one extra integer (`count`).

### The `'a' - 32 = 'A'` trick

Subtracting 32 from a lowercase ASCII code gives the uppercase code. We did not memorize that 'A' is 65 — we wrote `code - 32`, which works for the whole alphabet because the table was designed that way. Using character arithmetic instead of magic numbers makes your code clearer: `ch - '0'` says "the digit value of ch", which is much friendlier than `ch - 48`.

### Time and space complexity

| Operation | Time | Space | Why |
|-----------|------|-------|-----|
| Index `s[i]` | O(1) | O(1) | One arithmetic step into memory |
| `s.length` in JS | O(1) | O(1) | Stored alongside the string |
| `strlen(s)` in C | O(n) | O(1) | Walk until `'\0'` |
| Traverse + count | O(n) | O(1) | Touch every char once, one counter |
| Build uppercase copy | O(n) | O(n) | Each input char produces one output char |

## Caution

**"In C, my string printed weird garbage at the end."** You forgot the null terminator. If you write characters into a buffer one by one, you must place `'\0'` after the last real character, or every `printf("%s", buffer)` will keep reading until it stumbles on a zero byte somewhere in memory.

**"I tried to change a JavaScript string with `s[0] = 'X'` and nothing happened."** Strings are immutable in JavaScript. The assignment is silently ignored (or throws in strict mode). Build a new string by concatenation or using `slice`.

**"I declared `char *word = \"cat\"` and then tried `word[0] = 'B'` and my program crashed."** String literals like `"cat"` live in read-only memory. To get a writable string, use `char word[] = "cat"` (an array). The pointer-to-literal form is for read-only use.

**"My loop counts the `'\0'` character in C."** A loop like `for (int i = 0; i <= strlen(s); i++)` goes one too far — it visits the terminator. Use `i < strlen(s)`, or — even cleaner — `for (int i = 0; s[i] != '\0'; i++)`.

**"I confused the character `'5'` with the number 5."** They are different. `'5'` has the code 53. To convert the digit character into the integer it represents, subtract `'0'`.

## Tips

- **In C, walking until `'\0'` is often cleaner than calling `strlen` first.** A loop like `for (int i = 0; text[i] != '\0'; i++)` is O(n) total. Calling `strlen` then looping is *also* O(n), but it walks the string twice.
- **Memorize three character-arithmetic tricks**: `ch - '0'` gives the digit value of a digit character; `ch - 'a'` gives a number 0..25 for a lowercase letter (great for sizing arrays — you'll see this in tutorial 03); `ch + ('a' - 'A')` converts uppercase to lowercase.
- **JavaScript's `charCodeAt` and `String.fromCharCode` are inverses.** Use them when you need to do math on characters.
- **Always allocate one extra byte in C for the terminator.** A buffer that needs to hold 10 characters must be `char buf[11]`. Forgetting this single byte causes more bugs than almost any other mistake in C.
- You'll use everything in this tutorial when we reverse strings, check palindromes, count anagrams, and find substrings in the next three lessons.

## Practice Exercises

**Exercise 1 — Manual length**
Write a `myLength(text)` function (in both JS and C99) that returns the number of characters without using `text.length` (JS) or `strlen` (C). Test on `""`, `"a"`, and `"hello world"`. State the time and space complexity and explain why.

**Exercise 2 — Vowel counter**
Write `countVowels(text)` that returns how many of the characters are `a, e, i, o, u` (lowercase only for now). Use a single loop and a chain of `if` / `||` (JS) or `||` (C) checks. Test on `"banana"` (3), `"rhythm"` (0), and `"queueing"` (5). Implement in both languages.

**Exercise 3 — Toggle case**
Write `toggleCase(text)` that returns a new string where every uppercase letter becomes lowercase and every lowercase letter becomes uppercase. Non-letters stay the same. Use the `+ 32` / `- 32` trick. In C, accept an output buffer parameter and remember to terminate it. Example: `"Hello, World!"` becomes `"hELLO, wORLD!"`.
