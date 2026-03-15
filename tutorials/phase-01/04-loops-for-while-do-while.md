---
id: loops-for-while-do-while
phase: 1
phase_title: Your First Code
sequence: 4
title: Loops — For, While, Do-While
hints:
  - A for loop is a while loop with the setup and progress built into one line
  - do-while always runs at least once — while checks before, do-while checks after
---

## Description

In Phase 00 Tutorial 05, we wrote loops in pseudocode — WHILE, FOR, and FOR EACH. We traced through them with tables, learned about infinite loops, and practiced early termination. Now let's write real loops.

The concepts are the same. The syntax is new. The biggest shift is that real code makes you manage the loop mechanics explicitly — initialization, condition, and progress — all in precise syntax.

### The three loop types

| Loop | Use when | Runs at least once? |
|------|---------|-------------------|
| `for` | You know how many times to repeat | No (zero iterations possible) |
| `while` | You don't know — repeat until a condition changes | No |
| `do-while` | Same as while, but must run at least once | Yes — always |

`do-while` is new — we didn't cover it in pseudocode because it's rarely needed. But it solves a specific problem: when you need to execute the body before checking the condition.

## Pseudocode

Three algorithms demonstrating each loop type:

```
// FOR — print multiplication table for a number
FUNCTION multiplicationTable(n)
    FOR i ← 1 TO 10
        PRINT n + " x " + i + " = " + (n * i)

// WHILE — count digits in a number
FUNCTION countDigits(number)
    SET count ← 0
    SET remaining ← number
    IF remaining = 0
        RETURN 1                    // special case: 0 has one digit
    WHILE remaining > 0
        SET remaining ← remaining / 10   // integer division
        SET count ← count + 1
    RETURN count

// DO-WHILE — keep asking until valid input
FUNCTION getPositiveNumber()
    DO
        PRINT "Enter a positive number: "
        READ number
    WHILE number ≤ 0
    RETURN number
```

## JavaScript Implementation

```javascript
// loops.js — for, while, do-while in JavaScript

// --- FOR LOOP ---
// Syntax: for (initialization; condition; progress)

function multiplicationTable(n) {
    for (let i = 1; i <= 10; i++) {
        console.log(`${n} x ${i} = ${n * i}`);
    }
}

console.log("=== Multiplication table for 7 ===");
multiplicationTable(7);

// Breaking down the for loop:
//   let i = 1    → initialization (runs once, before the loop)
//   i <= 10      → condition (checked before EACH iteration)
//   i++          → progress (runs after EACH iteration)

// --- WHILE LOOP ---

function countDigits(number) {
    if (number === 0) return 1;

    let count = 0;
    let remaining = Math.abs(number);   // handle negative numbers

    while (remaining > 0) {
        remaining = Math.floor(remaining / 10);  // integer division
        count++;
    }
    return count;
}

console.log("\n=== Count digits ===");
console.log("Digits in 0:", countDigits(0));       // 1
console.log("Digits in 42:", countDigits(42));     // 2
console.log("Digits in 12345:", countDigits(12345)); // 5

// --- DO-WHILE LOOP ---
// The body runs FIRST, then the condition is checked

function sumUntilZero(numbers) {
    // Sum numbers from the list, but stop when we hit a zero
    // Process at least the first number even if it's zero
    let i = 0;
    let sum = 0;

    do {
        sum += numbers[i];
        i++;
    } while (i < numbers.length && numbers[i - 1] !== 0);

    return sum;
}

console.log("\n=== Do-while: sum until zero ===");
console.log("Sum of [3, 5, 0, 7]:", sumUntilZero([3, 5, 0, 7]));   // 8
console.log("Sum of [1, 2, 3]:", sumUntilZero([1, 2, 3]));          // 6

// --- FOR...OF (JavaScript's FOR EACH) ---

function printFruits(fruits) {
    for (const fruit of fruits) {
        console.log("I like " + fruit);
    }
}

console.log("\n=== For...of ===");
printFruits(["apple", "banana", "cherry"]);

// --- LOOP PATTERNS FROM PHASE 00, NOW IN REAL CODE ---

// Accumulator
function sum(numbers) {
    let total = 0;
    for (const num of numbers) {
        total += num;
    }
    return total;
}

// Counter
function countEvens(numbers) {
    let count = 0;
    for (const num of numbers) {
        if (num % 2 === 0) {
            count++;
        }
    }
    return count;
}

// Early termination
function findFirst(numbers, target) {
    for (let i = 0; i < numbers.length; i++) {
        if (numbers[i] === target) {
            return i;
        }
    }
    return -1;
}

console.log("\n=== Patterns ===");
console.log("Sum:", sum([10, 20, 30]));                   // 60
console.log("Even count:", countEvens([1, 2, 3, 4, 5]));  // 2
console.log("Find 4:", findFirst([7, 3, 4, 9], 4));       // 2
console.log("Find 6:", findFirst([7, 3, 4, 9], 6));       // -1

// Expected output:
// === Multiplication table for 7 ===
// 7 x 1 = 7
// 7 x 2 = 14
// ... (through 7 x 10 = 70)
// === Count digits ===
// Digits in 0: 1
// Digits in 42: 2
// Digits in 12345: 5
// === Do-while: sum until zero ===
// Sum of [3, 5, 0, 7]: 8
// Sum of [1, 2, 3]: 6
// === For...of ===
// I like apple
// I like banana
// I like cherry
// === Patterns ===
// Sum: 60
// Even count: 2
// Find 4: 2
// Find 6: -1
```

### JavaScript loop notes

- **`for...of`** iterates over values — use it to process each element. This is JavaScript's version of FOR EACH.
- **`for...in`** iterates over keys/indices — avoid it for arrays (it has quirks). Use `for...of` instead.
- **Template literals:** `` `${n} x ${i} = ${n * i}` `` — backtick strings let you embed expressions with `${}`. Cleaner than string concatenation.
- **`Math.floor()`** for integer division — JavaScript has no integer division operator.

## C99 Implementation

```c
/* loops.c — for, while, do-while in C99 */
/* Compile: gcc -std=c99 -Wall loops.c -o loops */

#include <stdio.h>

/* --- FOR LOOP --- */
void multiplicationTable(int n) {
    for (int i = 1; i <= 10; i++) {
        printf("%d x %d = %d\n", n, i, n * i);
    }
}

/* --- WHILE LOOP --- */
int countDigits(int number) {
    if (number == 0) return 1;

    int count = 0;
    int remaining = number;
    if (remaining < 0) remaining = -remaining;   /* handle negatives */

    while (remaining > 0) {
        remaining = remaining / 10;   /* integer division is automatic for int */
        count++;
    }
    return count;
}

/* --- DO-WHILE LOOP --- */
int sumUntilZero(int numbers[], int length) {
    int i = 0;
    int sum = 0;

    do {
        sum += numbers[i];
        i++;
    } while (i < length && numbers[i - 1] != 0);

    return sum;
}

/* --- LOOP PATTERNS --- */

int sum(int numbers[], int length) {
    int total = 0;
    for (int i = 0; i < length; i++) {
        total += numbers[i];
    }
    return total;
}

int countEvens(int numbers[], int length) {
    int count = 0;
    for (int i = 0; i < length; i++) {
        if (numbers[i] % 2 == 0) {
            count++;
        }
    }
    return count;
}

int findFirst(int numbers[], int length, int target) {
    for (int i = 0; i < length; i++) {
        if (numbers[i] == target) {
            return i;
        }
    }
    return -1;
}

int main(void) {
    printf("=== Multiplication table for 7 ===\n");
    multiplicationTable(7);

    printf("\n=== Count digits ===\n");
    printf("Digits in 0: %d\n", countDigits(0));
    printf("Digits in 42: %d\n", countDigits(42));
    printf("Digits in 12345: %d\n", countDigits(12345));

    printf("\n=== Do-while: sum until zero ===\n");
    int nums1[] = {3, 5, 0, 7};
    int nums2[] = {1, 2, 3};
    printf("Sum of [3, 5, 0, 7]: %d\n", sumUntilZero(nums1, 4));
    printf("Sum of [1, 2, 3]: %d\n", sumUntilZero(nums2, 3));

    printf("\n=== Patterns ===\n");
    int nums3[] = {10, 20, 30};
    int nums4[] = {1, 2, 3, 4, 5};
    int nums5[] = {7, 3, 4, 9};
    printf("Sum: %d\n", sum(nums3, 3));
    printf("Even count: %d\n", countEvens(nums4, 5));
    printf("Find 4: %d\n", findFirst(nums5, 4, 4));
    printf("Find 6: %d\n", findFirst(nums5, 4, 6));

    return 0;
}

/* Expected output:
=== Multiplication table for 7 ===
7 x 1 = 7
7 x 2 = 14
... (through 7 x 10 = 70)
=== Count digits ===
Digits in 0: 1
Digits in 42: 2
Digits in 12345: 5
=== Do-while: sum until zero ===
Sum of [3, 5, 0, 7]: 8
Sum of [1, 2, 3]: 6
=== Patterns ===
Sum: 60
Even count: 2
Find 4: 2
Find 6: -1
*/
```

### C99 loop notes

- **Integer division is automatic** for `int` — `385 / 10` gives `38`, not `38.5`. No `Math.floor` needed.
- **No for-each** in C. You always use index-based `for` loops with `numbers[i]`.
- **Arrays don't know their length** in C. You must pass the length as a separate parameter. This is a fundamental difference from JavaScript — and a common source of bugs.
- **`void` return type** means the function doesn't return anything (like `multiplicationTable`).

## Explanation

### for loop anatomy — side by side

```javascript
// JavaScript                      // C99
for (let i = 0; i < 5; i++) {     for (int i = 0; i < 5; i++) {
    console.log(i);                    printf("%d\n", i);
}                                  }
```

Nearly identical. The for loop has three parts in both languages:

```
for (INIT; CONDITION; PROGRESS) {
    BODY
}
```

Execution order:
1. INIT runs once
2. Check CONDITION — if false, stop
3. Run BODY
4. Run PROGRESS
5. Go to step 2

### C must pass array lengths — why?

In JavaScript, `numbers.length` gives you the array size. In C, an array passed to a function is just a memory address — the function has no way to know how many elements exist. You must tell it.

This seems annoying, but it teaches something important: **data and metadata are separate**. The array is the data. The length is metadata *about* the data. JavaScript bundles them together for convenience. C makes you handle both explicitly. When we build our own data structures (linked lists, trees), we'll manage metadata ourselves — this C pattern prepares you for that.

### break and continue

Two additional loop controls:

```javascript
// break — exit the loop immediately
for (let i = 0; i < 100; i++) {
    if (i === 5) break;     // stops at i = 5
    console.log(i);          // prints 0, 1, 2, 3, 4
}

// continue — skip the rest of this iteration, go to the next
for (let i = 0; i < 5; i++) {
    if (i === 2) continue;  // skips i = 2
    console.log(i);          // prints 0, 1, 3, 4
}
```

Same syntax in C99. `break` is how you implement early termination when you can't use `return` (because you're not ready to exit the whole function). `continue` is useful for skipping invalid items.

## Caution

**"I used `i <= length` instead of `i < length`."** Off-by-one error! If an array has 5 elements, valid indices are 0 through 4. Using `i <= 5` tries to access index 5, which doesn't exist. In C, this reads random memory. In JavaScript, you get `undefined`. Always: `i < length`.

**"My while loop runs forever."** Check: does something inside the loop change the condition? If not, the loop can never end. Add a `console.log` or `printf` inside to see what's happening.

**"I declared `let i` outside a for loop and it persists."** In JavaScript and C99, `for (let i = 0; ...)` / `for (int i = 0; ...)` scopes `i` to the loop. It doesn't exist outside. If you need `i` after the loop, declare it before.

**"When do I use do-while?"** Rarely. The classic use is input validation: show a prompt, get input, check if it's valid, repeat if not. The prompt must show at least once, so do-while fits. For DSA, you'll almost always use `for` or `while`.

## Tips

- **Default to `for` when iterating over arrays.** It's the most common loop in DSA.
- **Default to `while` for condition-based repetition** where the number of iterations isn't known (like `countDigits`).
- **Avoid nesting more than 2 loops.** If you need 3 nested loops, consider if there's a better approach. (We'll learn better approaches throughout this course.)
- **The patterns from Phase 00 are now real code.** Accumulator, counter, flag, early termination — you've now implemented all of them. These are your building blocks for every algorithm going forward.
- Next: functions — how to break algorithms into reusable pieces and why that changes everything.

## Practice Exercises

**Exercise 1 — FizzBuzz in real code**
Implement the FizzBuzz algorithm from Phase 00 Exercise 1 in both JavaScript and C99. Print numbers from 1 to 30, replacing multiples of 3 with "Fizz", multiples of 5 with "Buzz", and multiples of both with "FizzBuzz".

**Exercise 2 — Reverse a number**
Write a function that takes an integer and returns it reversed. Example: `1234` → `4321`. Use a while loop and the `% 10` / `/ 10` technique from the `sumOfDigits` algorithm in Phase 00 Tutorial 04. Implement in both languages.

**Exercise 3 — Nested loop: print a triangle**
Write a program that takes a number `n` and prints a right triangle of stars:
```
n = 5:
*
**
***
****
*****
```
You'll need a loop inside a loop — the outer loop controls rows, the inner loop controls how many stars per row. Implement in both JS and C99.
