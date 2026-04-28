---
id: functions-and-returning-values
phase: 1
phase_title: Your First Code
sequence: 5
title: Functions and Returning Values
hints:
  - A function is a named, reusable algorithm — you define it once and call it many times
  - In C, you must declare the return type. In JavaScript, just return whatever you want.
---

## Description

Every algorithm we've written in pseudocode started with `FUNCTION name(parameters)`. Now it's time to understand functions deeply — because functions are the primary tool for organizing code.

A **function** is a named block of code that:
1. **Takes inputs** (called **parameters** or **arguments**)
2. **Does some work** (the body)
3. **Returns an output** (the return value)

Sound familiar? That's exactly our definition of an algorithm from Tutorial 01. A function *is* an algorithm wrapped in a reusable package.

### Why functions matter

Without functions, you'd copy-paste the same code every time you need it. Need to find the largest number in three different lists? You'd write the same loop three times. With functions, you write it once and call it three times.

But functions do more than avoid repetition. They let you **think in layers**. Instead of holding every detail in your head, you can think "this function finds the largest, this one sorts, this one searches" — each function is a black box with a clear purpose.

This is called **abstraction** — hiding complexity behind a simple interface. You'll use this idea constantly. Every data structure we build will be a collection of functions.

## Pseudocode

```
// A function with a return value
FUNCTION maximum(a, b)
    IF a ≥ b
        RETURN a
    ELSE
        RETURN b

// A function that calls another function
FUNCTION maximumOfThree(a, b, c)
    SET maxAB ← maximum(a, b)
    RETURN maximum(maxAB, c)

// A function with no return value (just performs an action)
PROCEDURE printLine(length)
    SET line ← ""
    FOR i ← 1 TO length
        SET line ← line + "-"
    PRINT line

// Functions can call themselves — we'll explore this deeply in Phase 08
FUNCTION factorial(n)
    IF n ≤ 1
        RETURN 1
    RETURN n * factorial(n - 1)
```

Notice `maximumOfThree` builds on `maximum`. This is composition — combining simple functions to solve harder problems. It's how all complex software is built.

## JavaScript Implementation

```javascript
// functions.js — defining and using functions in JavaScript

// --- FUNCTION DECLARATION ---
// The classic way to define a function

function maximum(a, b) {
    if (a >= b) {
        return a;
    } else {
        return b;
    }
}

// --- BUILDING ON OTHER FUNCTIONS ---

function maximumOfThree(a, b, c) {
    const maxAB = maximum(a, b);
    return maximum(maxAB, c);
}

console.log("=== Maximum ===");
console.log("max(3, 7):", maximum(3, 7));             // 7
console.log("max(10, 4):", maximum(10, 4));            // 10
console.log("max(3, 7, 5):", maximumOfThree(3, 7, 5)); // 7

// --- FUNCTIONS WITH NO RETURN VALUE ---

function printLine(length) {
    let line = "";
    for (let i = 0; i < length; i++) {
        line += "-";
    }
    console.log(line);
}

console.log("\n=== Print line ===");
printLine(20);   // --------------------
printLine(5);    // -----

// --- ARROW FUNCTIONS (modern JavaScript shorthand) ---

const square = (x) => x * x;
const isEven = (n) => n % 2 === 0;

console.log("\n=== Arrow functions ===");
console.log("square(5):", square(5));       // 25
console.log("isEven(4):", isEven(4));       // true
console.log("isEven(7):", isEven(7));       // false

// --- FUNCTIONS THAT TAKE ARRAYS ---

function findLargest(numbers) {
    let largest = numbers[0];
    for (let i = 1; i < numbers.length; i++) {
        if (numbers[i] > largest) {
            largest = numbers[i];
        }
    }
    return largest;
}

function sumArray(numbers) {
    let total = 0;
    for (const num of numbers) {
        total += num;
    }
    return total;
}

function average(numbers) {
    return sumArray(numbers) / numbers.length;
}

console.log("\n=== Array functions ===");
const scores = [85, 92, 78, 95, 88];
console.log("Scores:", scores);
console.log("Largest:", findLargest(scores));   // 95
console.log("Sum:", sumArray(scores));           // 438
console.log("Average:", average(scores));        // 87.6

// --- MULTIPLE RETURN POINTS ---

function classifyAge(age) {
    if (age < 0) return "invalid";
    if (age < 13) return "child";
    if (age < 18) return "teenager";
    if (age < 65) return "adult";
    return "senior";
}

console.log("\n=== Classify age ===");
console.log("Age 8:", classifyAge(8));     // child
console.log("Age 16:", classifyAge(16));   // teenager
console.log("Age 30:", classifyAge(30));   // adult

// --- PUTTING IT ALL TOGETHER ---
// A function that uses accumulator, counter, and early termination

function analyzeNumbers(numbers) {
    if (numbers.length === 0) {
        console.log("Empty list");
        return;
    }

    let sum = 0;
    let positiveCount = 0;
    let largest = numbers[0];

    for (const num of numbers) {
        sum += num;                          // accumulator
        if (num > 0) positiveCount++;        // counter
        if (num > largest) largest = num;    // tracker
    }

    const avg = sum / numbers.length;

    console.log("Count:", numbers.length);
    console.log("Sum:", sum);
    console.log("Average:", avg.toFixed(2));
    console.log("Largest:", largest);
    console.log("Positive count:", positiveCount);
}

console.log("\n=== Analyze numbers ===");
analyzeNumbers([4, -2, 7, 0, 3, -1, 8]);

// Expected output:
// === Maximum ===
// max(3, 7): 7
// max(10, 4): 10
// max(3, 7, 5): 7
// === Print line ===
// --------------------
// -----
// === Arrow functions ===
// square(5): 25
// isEven(4): true
// isEven(7): false
// === Array functions ===
// Scores: [85, 92, 78, 95, 88]
// Largest: 95
// Sum: 438
// Average: 87.6
// === Classify age ===
// Age 8: child
// Age 16: teenager
// Age 30: adult
// === Analyze numbers ===
// Count: 7
// Sum: 19
// Average: 2.71
// Largest: 8
// Positive count: 4
```

## C99 Implementation

```c
/* functions.c — defining and using functions in C99 */
/* Compile: gcc -std=c99 -Wall functions.c -o functions */

#include <stdio.h>

/* --- FUNCTION DECLARATIONS (prototypes) --- */
/* C needs to know about a function before you call it.             */
/* Either define it above main, or declare a prototype and define   */
/* it below. We'll use prototypes — it's the standard practice.     */

int maximum(int a, int b);
int maximumOfThree(int a, int b, int c);
void printLine(int length);
int findLargest(int numbers[], int length);
int sumArray(int numbers[], int length);
double average(int numbers[], int length);
const char* classifyAge(int age);
void analyzeNumbers(int numbers[], int length);

/* --- MAIN --- */

int main(void) {
    printf("=== Maximum ===\n");
    printf("max(3, 7): %d\n", maximum(3, 7));
    printf("max(10, 4): %d\n", maximum(10, 4));
    printf("max(3, 7, 5): %d\n", maximumOfThree(3, 7, 5));

    printf("\n=== Print line ===\n");
    printLine(20);
    printLine(5);

    printf("\n=== Array functions ===\n");
    int scores[] = {85, 92, 78, 95, 88};
    int scoresLen = 5;
    printf("Largest: %d\n", findLargest(scores, scoresLen));
    printf("Sum: %d\n", sumArray(scores, scoresLen));
    printf("Average: %.1f\n", average(scores, scoresLen));

    printf("\n=== Classify age ===\n");
    printf("Age 8: %s\n", classifyAge(8));
    printf("Age 16: %s\n", classifyAge(16));
    printf("Age 30: %s\n", classifyAge(30));

    printf("\n=== Analyze numbers ===\n");
    int nums[] = {4, -2, 7, 0, 3, -1, 8};
    analyzeNumbers(nums, 7);

    return 0;
}

/* --- FUNCTION DEFINITIONS --- */

int maximum(int a, int b) {
    if (a >= b) {
        return a;
    } else {
        return b;
    }
}

int maximumOfThree(int a, int b, int c) {
    int maxAB = maximum(a, b);
    return maximum(maxAB, c);
}

void printLine(int length) {
    for (int i = 0; i < length; i++) {
        printf("-");
    }
    printf("\n");
}

int findLargest(int numbers[], int length) {
    int largest = numbers[0];
    for (int i = 1; i < length; i++) {
        if (numbers[i] > largest) {
            largest = numbers[i];
        }
    }
    return largest;
}

int sumArray(int numbers[], int length) {
    int total = 0;
    for (int i = 0; i < length; i++) {
        total += numbers[i];
    }
    return total;
}

double average(int numbers[], int length) {
    /* Cast to double to get decimal division, not integer division */
    return (double)sumArray(numbers, length) / length;
}

const char* classifyAge(int age) {
    if (age < 0) return "invalid";
    if (age < 13) return "child";
    if (age < 18) return "teenager";
    if (age < 65) return "adult";
    return "senior";
}

void analyzeNumbers(int numbers[], int length) {
    if (length == 0) {
        printf("Empty list\n");
        return;
    }

    int sum = 0;
    int positiveCount = 0;
    int largest = numbers[0];

    for (int i = 0; i < length; i++) {
        sum += numbers[i];
        if (numbers[i] > 0) positiveCount++;
        if (numbers[i] > largest) largest = numbers[i];
    }

    double avg = (double)sum / length;

    printf("Count: %d\n", length);
    printf("Sum: %d\n", sum);
    printf("Average: %.2f\n", avg);
    printf("Largest: %d\n", largest);
    printf("Positive count: %d\n", positiveCount);
}

/* Expected output:
=== Maximum ===
max(3, 7): 7
max(10, 4): 10
max(3, 7, 5): 7
=== Print line ===
--------------------
-----
=== Array functions ===
Largest: 95
Sum: 438
Average: 87.6
=== Classify age ===
Age 8: child
Age 16: teenager
Age 30: adult
=== Analyze numbers ===
Count: 7
Sum: 19
Average: 2.71
Largest: 8
Positive count: 4
*/
```

## Explanation

### Function anatomy comparison

```
JavaScript:                         C99:
function name(params) {             returnType name(params) {
    // body                             // body
    return value;                       return value;
}                                   }
```

| Aspect | JavaScript | C99 |
|--------|-----------|-----|
| Return type | Not declared | Must declare: `int`, `double`, `void`, etc. |
| Parameter types | Not declared | Must declare each: `int a, int b` |
| No return value | Just don't return (or `return;`) | Use `void` as return type |
| Array parameters | `function f(arr)` | `int f(int arr[], int len)` — must pass length |
| Prototypes | Not needed | Required if function is defined after it's called |

### Function prototypes in C

In C, the compiler reads your file top to bottom. If `main` calls `maximum`, but `maximum` is defined below `main`, the compiler hasn't seen it yet and will error.

**Prototypes** solve this. A prototype is a declaration without a body — it tells the compiler "this function exists, here's its signature, I'll define it later":

```c
int maximum(int a, int b);    /* prototype — note the semicolon, no body */
```

This pattern — prototypes at the top, main in the middle, definitions at the bottom — is standard C practice.

### void — functions that don't return

`printLine` doesn't return a value — it just prints. In C, you mark this with `void`. In JavaScript, a function that doesn't return simply returns `undefined` (which you can ignore).

A `void` function can still use `return;` (without a value) to exit early:

```c
void printPositive(int n) {
    if (n <= 0) return;     /* exit early, print nothing */
    printf("%d\n", n);
}
```

### Type casting in C

In the `average` function, we wrote `(double)sum / length`. Without the cast, `sum / length` would be integer division (truncating the decimal). The `(double)` converts `sum` to a double before dividing, giving us a decimal result.

```c
int a = 7, b = 2;
printf("%d\n", a / b);           /* 3 — integer division, decimal lost */
printf("%f\n", (double)a / b);   /* 3.500000 — decimal preserved */
```

### Composition — building with functions

`average` calls `sumArray`. `maximumOfThree` calls `maximum`. Each function does one thing well, and bigger functions compose smaller ones.

This is a design principle: **write small functions that do one thing, then combine them.** We'll follow this throughout the course. When we build a binary search tree, for instance, we'll have separate functions for insert, search, delete, and traverse — each small and focused.

## Caution

**"I forgot to `return` a value in C."** The compiler might not error — it might return garbage. Always make sure every path through your function reaches a `return` statement (or the function is `void`). The `-Wall` flag helps catch this.

**"My function modifies the original array in C."** Yes! When you pass an array to a function in C, you're passing the actual memory location, not a copy. Changes inside the function affect the original. This is important — it means a sorting function actually sorts the original array. We'll use this intentionally, but it can surprise beginners.

**"JavaScript also modifies arrays passed to functions."** Same behavior. Arrays are passed by reference in both languages. If a function does `numbers[0] = 99`, the caller's array changes too.

**"How many parameters is too many?"** If a function takes more than 3-4 parameters, it's doing too much. Break it into smaller functions. For DSA, most functions take an array and maybe 1-2 other values.

## Tips

- **One function, one job.** If you can't describe what a function does in one sentence, it's probably doing too many things. Split it.
- **Name functions by what they return or do.** `findLargest`, `sumArray`, `isEven`, `printLine` — each name tells you exactly what to expect.
- **Test each function independently.** Before combining functions, make sure each one works on its own. This habit will save you enormous debugging time.
- **Phase 01 is complete!** You can now translate any pseudocode algorithm into real, running JavaScript and C99. In Phase 02, we'll dive into arrays — the first real data structure — and learn to measure algorithm performance with Big-O notation.

## Practice Exercises

**Exercise 1 — isPrime function**
Implement the prime-check algorithm from Phase 00 Tutorial 05 as a real function in both JS and C99. Then write a second function `printPrimesUpTo(n)` that prints all prime numbers up to `n` by calling `isPrime` in a loop. Test with `n = 50`.

**Exercise 2 — Reusable statistics**
Write three functions: `minimum(numbers)`, `range(numbers)` (max minus min), and `median(numbers)` (middle value of a sorted list — for now, assume the input is already sorted). Each should build on the others where possible. Implement in both languages.

**Exercise 3 — Password validator**
Write a function `isValidPassword(password)` that checks:
- At least 8 characters long
- Contains at least one digit
- Contains at least one uppercase letter

Return true if all conditions are met. Use helper functions: `hasDigit(text)`, `hasUppercase(text)`. Implement in both JS and C99. In C, you'll need `#include <ctype.h>` for `isdigit()` and `isupper()`.
