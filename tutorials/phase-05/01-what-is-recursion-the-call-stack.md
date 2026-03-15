---
id: what-is-recursion
phase: 5
phase_title: Recursion
sequence: 1
title: What Is Recursion — The Call Stack
hints:
  - Every recursive function needs two parts — a base case that stops, and a recursive case that makes the problem smaller
  - The call stack is a real stack (LIFO) that the computer uses to remember where each function call should return to
---

## Description

Recursion is when a function calls itself. That sounds circular — and it would be, if not for one critical rule: **each call must work on a smaller problem**, and there must be a **base case** where the function stops calling itself.

Think of Russian nesting dolls (matryoshka). You open a doll and find a smaller doll inside. You open that one and find an even smaller one. Eventually you reach the tiniest doll — it doesn't open. That's the base case.

```
Open doll:
  If this is the smallest doll → stop (BASE CASE)
  Otherwise → open the next smaller doll (RECURSIVE CASE)
```

### The two required parts

Every recursive function has exactly two parts:

1. **Base case** — the condition where the function returns a result without calling itself. This is what prevents infinite recursion.

2. **Recursive case** — the function calls itself with a **smaller** or **simpler** version of the problem.

```
FUNCTION countdown(n)
    IF n = 0                    // Base case
        PRINT "Go!"
        RETURN
    PRINT n
    CALL countdown(n - 1)       // Recursive case: n gets smaller
```

Trace of `countdown(3)`:
```
countdown(3): prints 3, calls countdown(2)
  countdown(2): prints 2, calls countdown(1)
    countdown(1): prints 1, calls countdown(0)
      countdown(0): prints "Go!", returns
    returns to countdown(1), which returns
  returns to countdown(2), which returns
returns to countdown(3), which returns

Output: 3, 2, 1, Go!
```

### The call stack

When a function calls another function (or itself), the computer needs to remember where to come back to. It does this with a **call stack** — a stack data structure (we'll study stacks in Phase 07) that stores information about each active function call.

Each entry on the call stack is called a **stack frame**. A stack frame contains:
- The function's local variables
- The arguments passed to the function
- The return address (where to go back when this call finishes)

```
countdown(3) calls countdown(2) calls countdown(1) calls countdown(0)

Call stack grows DOWN:
┌──────────────────┐
│ countdown(3)     │  ← called first, waiting for countdown(2)
├──────────────────┤
│ countdown(2)     │  ← waiting for countdown(1)
├──────────────────┤
│ countdown(1)     │  ← waiting for countdown(0)
├──────────────────┤
│ countdown(0)     │  ← currently executing (base case)
└──────────────────┘

countdown(0) returns → its frame is popped
countdown(1) resumes and returns → its frame is popped
countdown(2) resumes and returns → its frame is popped
countdown(3) resumes and returns → its frame is popped
Stack is empty — done!
```

The call stack is **LIFO** (Last In, First Out) — the most recent call finishes first.

## Pseudocode

### Example 1: Sum from 1 to n

```
FUNCTION sumTo(n)
    IF n = 1                    // Base case
        RETURN 1
    RETURN n + sumTo(n - 1)     // Recursive case
```

Trace of `sumTo(4)`:
```
sumTo(4) = 4 + sumTo(3)
         = 4 + (3 + sumTo(2))
         = 4 + (3 + (2 + sumTo(1)))
         = 4 + (3 + (2 + 1))           ← base case reached
         = 4 + (3 + 3)                  ← unwinding begins
         = 4 + 6
         = 10
```

The function "winds up" as it makes deeper calls, then "unwinds" as results flow back.

### Example 2: Power function

```
FUNCTION power(base, exp)
    IF exp = 0                          // Base case: x^0 = 1
        RETURN 1
    RETURN base × power(base, exp - 1)  // Recursive case
```

Trace of `power(2, 4)`:
```
power(2, 4) = 2 × power(2, 3)
            = 2 × (2 × power(2, 2))
            = 2 × (2 × (2 × power(2, 1)))
            = 2 × (2 × (2 × (2 × power(2, 0))))
            = 2 × (2 × (2 × (2 × 1)))     ← base case
            = 2 × (2 × (2 × 2))
            = 2 × (2 × 4)
            = 2 × 8
            = 16
```

### Example 3: String reversal

```
FUNCTION reverseString(s)
    IF length(s) ≤ 1                                   // Base case
        RETURN s
    RETURN reverseString(substring(s, 1)) + s[0]       // Recursive case
```

Trace of `reverseString("cat")`:
```
reverseString("cat") = reverseString("at") + "c"
                     = (reverseString("t") + "a") + "c"
                     = (("t") + "a") + "c"              ← base case
                     = "ta" + "c"
                     = "tac"
```

## JavaScript Implementation

```javascript
// what-is-recursion.js

// === COUNTDOWN ===

function countdown(n) {
    if (n === 0) {
        console.log("Go!");
        return;
    }
    console.log(n);
    countdown(n - 1);
}

console.log("=== Countdown ===");
countdown(5);

// === SUM TO N ===

function sumTo(n) {
    if (n === 1) return 1;
    return n + sumTo(n - 1);
}

console.log("\n=== Sum to N ===");
console.log(`sumTo(1)   = ${sumTo(1)}`);
console.log(`sumTo(5)   = ${sumTo(5)}`);
console.log(`sumTo(10)  = ${sumTo(10)}`);
console.log(`sumTo(100) = ${sumTo(100)}`);
// Compare: n*(n+1)/2 = 100*101/2 = 5050
console.log(`Formula:   ${100 * 101 / 2}`);

// === SUM TO N WITH TRACE ===

function sumToTrace(n, depth = 0) {
    const indent = "  ".repeat(depth);
    console.log(`${indent}sumTo(${n}) called`);

    if (n === 1) {
        console.log(`${indent}  base case: return 1`);
        return 1;
    }

    const result = n + sumToTrace(n - 1, depth + 1);
    console.log(`${indent}  return ${n} + sumTo(${n - 1}) = ${result}`);
    return result;
}

console.log("\n=== Sum to N (traced) ===");
sumToTrace(5);

// === POWER ===

function power(base, exp) {
    if (exp === 0) return 1;
    return base * power(base, exp - 1);
}

console.log("\n=== Power ===");
console.log(`2^0  = ${power(2, 0)}`);
console.log(`2^4  = ${power(2, 4)}`);
console.log(`2^10 = ${power(2, 10)}`);
console.log(`3^5  = ${power(3, 5)}`);

// === STRING REVERSAL ===

function reverseString(s) {
    if (s.length <= 1) return s;
    return reverseString(s.slice(1)) + s[0];
}

console.log("\n=== String reversal ===");
console.log(`reverse("cat")     = "${reverseString("cat")}"`);
console.log(`reverse("hello")   = "${reverseString("hello")}"`);
console.log(`reverse("a")       = "${reverseString("a")}"`);
console.log(`reverse("")        = "${reverseString("")}"`);

// === VISUALIZING THE CALL STACK ===

let stackDepth = 0;
let maxStackDepth = 0;

function sumToStack(n) {
    stackDepth++;
    if (stackDepth > maxStackDepth) maxStackDepth = stackDepth;

    let result;
    if (n === 1) {
        result = 1;
    } else {
        result = n + sumToStack(n - 1);
    }

    stackDepth--;
    return result;
}

console.log("\n=== Call stack depth ===");
for (const n of [5, 10, 50, 100, 500, 1000]) {
    stackDepth = 0;
    maxStackDepth = 0;
    sumToStack(n);
    console.log(`sumTo(${String(n).padStart(4)}): max stack depth = ${maxStackDepth}`);
}
// Stack depth equals n — each call adds one frame

// === WHAT HAPPENS WITHOUT A BASE CASE? ===

console.log("\n=== Missing base case ===");
function infiniteRecursion(n) {
    // DANGER: no base case!
    return n + infiniteRecursion(n - 1);
}

try {
    infiniteRecursion(5);
} catch (e) {
    console.log(`Error: ${e.message}`);
    // "Maximum call stack size exceeded" — stack overflow!
}
// The call stack has a finite size. Without a base case,
// the function calls itself forever until the stack runs out of space.
```

## C99 Implementation

```c
/* what-is-recursion.c */
/* Compile: gcc -std=c99 -Wall what-is-recursion.c -o what-is-recursion */

#include <stdio.h>
#include <string.h>

/* === COUNTDOWN === */

void countdown(int n) {
    if (n == 0) {
        printf("Go!\n");
        return;
    }
    printf("%d\n", n);
    countdown(n - 1);
}

/* === SUM TO N === */

int sumTo(int n) {
    if (n == 1) return 1;
    return n + sumTo(n - 1);
}

/* === SUM TO N WITH TRACE === */

int sumToTrace(int n, int depth) {
    for (int i = 0; i < depth; i++) printf("  ");
    printf("sumTo(%d) called\n", n);

    if (n == 1) {
        for (int i = 0; i < depth; i++) printf("  ");
        printf("  base case: return 1\n");
        return 1;
    }

    int result = n + sumToTrace(n - 1, depth + 1);
    for (int i = 0; i < depth; i++) printf("  ");
    printf("  return %d + sumTo(%d) = %d\n", n, n - 1, result);
    return result;
}

/* === POWER === */

long power(int base, int exp) {
    if (exp == 0) return 1;
    return base * power(base, exp - 1);
}

/* === STRING REVERSAL (in-place, recursive) === */

void reverseHelper(char s[], int left, int right) {
    if (left >= right) return;         /* Base case */

    /* Swap */
    char temp = s[left];
    s[left] = s[right];
    s[right] = temp;

    reverseHelper(s, left + 1, right - 1);  /* Recursive case */
}

void reverseString(char s[]) {
    int len = strlen(s);
    if (len <= 1) return;
    reverseHelper(s, 0, len - 1);
}

/* === CALL STACK DEPTH === */

int maxDepth;

int sumToDepth(int n, int depth) {
    if (depth > maxDepth) maxDepth = depth;

    if (n == 1) return 1;
    return n + sumToDepth(n - 1, depth + 1);
}

int main(void) {
    /* Countdown */
    printf("=== Countdown ===\n");
    countdown(5);

    /* Sum to N */
    printf("\n=== Sum to N ===\n");
    printf("sumTo(1)   = %d\n", sumTo(1));
    printf("sumTo(5)   = %d\n", sumTo(5));
    printf("sumTo(10)  = %d\n", sumTo(10));
    printf("sumTo(100) = %d\n", sumTo(100));
    printf("Formula:   %d\n", 100 * 101 / 2);

    /* Traced */
    printf("\n=== Sum to N (traced) ===\n");
    sumToTrace(5, 0);

    /* Power */
    printf("\n=== Power ===\n");
    printf("2^0  = %ld\n", power(2, 0));
    printf("2^4  = %ld\n", power(2, 4));
    printf("2^10 = %ld\n", power(2, 10));
    printf("3^5  = %ld\n", power(3, 5));

    /* String reversal */
    printf("\n=== String reversal ===\n");
    char s1[] = "cat";
    reverseString(s1);
    printf("reverse(\"cat\")   = \"%s\"\n", s1);

    char s2[] = "hello";
    reverseString(s2);
    printf("reverse(\"hello\") = \"%s\"\n", s2);

    char s3[] = "a";
    reverseString(s3);
    printf("reverse(\"a\")     = \"%s\"\n", s3);

    char s4[] = "";
    reverseString(s4);
    printf("reverse(\"\")      = \"%s\"\n", s4);

    /* Call stack depth */
    printf("\n=== Call stack depth ===\n");
    int sizes[] = {5, 10, 50, 100, 500, 1000};
    for (int s = 0; s < 6; s++) {
        maxDepth = 0;
        sumToDepth(sizes[s], 1);
        printf("sumTo(%4d): max stack depth = %d\n", sizes[s], maxDepth);
    }

    /* Stack overflow note */
    printf("\n=== Stack overflow ===\n");
    printf("In C, calling sumTo(1000000) would likely crash with\n");
    printf("a segmentation fault — the stack overflows silently.\n");
    printf("C has no built-in protection like JavaScript's error.\n");
    printf("Default stack size is typically 1-8 MB (8000-64000 frames).\n");

    return 0;
}
```

## Explanation

### How recursion actually works

When you write `sumTo(4)`, the computer doesn't see the mathematical elegance — it sees function calls:

1. `sumTo(4)` is called. A stack frame is created with `n=4`. The function needs `sumTo(3)` before it can return.
2. `sumTo(3)` is called. A new stack frame is created with `n=3`. Frame for `sumTo(4)` is paused, waiting.
3. `sumTo(2)` is called. Another frame. Now three frames on the stack.
4. `sumTo(1)` is called. Base case! Returns 1. This frame is destroyed.
5. `sumTo(2)` resumes: returns `2 + 1 = 3`. Its frame is destroyed.
6. `sumTo(3)` resumes: returns `3 + 3 = 6`. Its frame is destroyed.
7. `sumTo(4)` resumes: returns `4 + 6 = 10`. Its frame is destroyed.

Each recursive call creates real overhead — memory for the stack frame and time to set it up and tear it down.

### The "trust the recursion" principle

When writing recursive code, don't try to trace every call in your head. Instead:

1. **Define clearly what the function does.** (e.g., "sumTo(n) returns the sum of 1 through n")
2. **Write the base case.** (e.g., "sumTo(1) = 1")
3. **Assume the recursive call works correctly** and use its result. (e.g., "sumTo(n-1) gives me the sum of 1 through n-1, so I just add n")

This is like mathematical induction — prove the base case, assume the inductive hypothesis, prove the inductive step.

### String reversal: two approaches

In JavaScript, we used the "take first character, reverse the rest, append first to end" approach. This creates new strings at each step — O(n) space for the recursion plus O(n) for string copies.

In C, we used the "swap outer characters, recurse on inner" approach. This works in-place — O(n) space only for the recursion stack frames. C makes you think about memory, which is a feature, not a bug.

### Stack frame size

Each stack frame stores:
- Function arguments
- Local variables
- Return address
- Bookkeeping data (frame pointer, etc.)

A typical stack frame is 16-64 bytes. With a default stack size of 1-8 MB:
- ~16,000 to ~500,000 recursive calls before overflow
- The exact limit depends on your system and how many local variables each function has

## Caution

**"My recursive function runs forever."** You're missing a base case, or your recursive case doesn't make the problem smaller. Check: does every recursive call move closer to the base case?

**"Recursion seems wasteful — why not just use a loop?"** For some problems (like `sumTo`), a loop is simpler and faster. We'll compare in tutorial 04. But for problems with recursive structure (trees, divide-and-conquer), recursion is the natural and often simplest solution.

**"I got a stack overflow with large input."** Recursion uses O(n) stack space for linear recursion. For `sumTo(1000000)`, that's a million stack frames. Use iteration for linear problems with large n, or tail recursion (tutorial 05).

## Tips

- **Always write the base case first.** It's the anchor that prevents infinite recursion.
- **The recursive case must make progress toward the base case.** If you call `sumTo(n)` from within `sumTo(n)`, you'll loop forever.
- **For the canvas visualization:** show the call stack growing as frames are pushed, then shrinking as they're popped. Color the currently executing frame differently. Show return values flowing back up.
- Next: factorial and Fibonacci — the classic recursion examples that reveal important patterns.

## Practice Exercises

**Exercise 1 — Multiply recursively**
Write a function `multiply(a, b)` that computes `a * b` using only addition and recursion. For example, `multiply(4, 3) = 4 + 4 + 4 = 12`. Handle the case where `b` is 0. Implement in both languages.

**Exercise 2 — Count digits**
Write a recursive function `countDigits(n)` that returns the number of digits in a positive integer. For example, `countDigits(42) = 2`, `countDigits(7) = 1`, `countDigits(1000) = 4`. Hint: the base case is when `n < 10`. Implement in both languages.

**Exercise 3 — Trace the stack**
Add a `depth` parameter to `power(base, exp)` (like we did with `sumToTrace`). Print the indented call and return at each level. Run `power(2, 5)` and verify the stack grows to depth 5 before unwinding. Implement in both languages.
