---
id: pattern-printing-with-nested-loops
phase: 1
phase_title: Your First Code
sequence: 6
title: Pattern Printing with Nested Loops
hints:
  - The outer loop controls rows. The inner loop controls what gets printed on each row.
  - When the inner loop's bound depends on the outer loop's variable, the shape changes per row — that is how triangles emerge.
---

## Description

In Tutorial 04 we learned `for`, `while`, and `do-while`. The exercise at the end asked you to print a right triangle of stars — that needed a loop inside a loop. This tutorial is dedicated to that one idea: **nested loops**.

A **nested loop** is a loop placed inside the body of another loop. The inner loop runs to completion *for every single iteration* of the outer loop. If the outer loop runs 5 times and the inner loop runs 5 times, the inner body executes 5 × 5 = 25 times.

Why spend a whole tutorial on this? Two reasons:

1. **Pattern printing is a muscle-builder.** The output is visual — you can see at a glance whether your loop bounds are right. If you typed `i <= n` instead of `i < n`, the shape will be wrong. Bugs are obvious.
2. **The skill transfers everywhere.** Almost every grid problem, every comparison-based algorithm, every "for each pair of items" computation uses nested loops. Learning to think in two coordinates — row and column — is something you will use forever.

In this tutorial we will print five shapes:

- A solid square (n × n stars)
- A right-angled triangle
- An inverted right-angled triangle
- A hollow square
- Pascal's triangle (numbers, not stars)

For each one, the key question is the same: **how does the inner loop's behavior depend on the outer loop's variable?**

## Pseudocode

```
// Solid n × n square of stars
FUNCTION solidSquare(n)
    FOR row ← 1 TO n
        FOR col ← 1 TO n
            PRINT "*"           // no newline
        PRINT newline           // end the row

// Right-angled triangle — row r has r stars
FUNCTION rightTriangle(n)
    FOR row ← 1 TO n
        FOR col ← 1 TO row      // bound depends on outer variable
            PRINT "*"
        PRINT newline

// Inverted triangle — row r has (n - r + 1) stars
FUNCTION invertedTriangle(n)
    FOR row ← 1 TO n
        FOR col ← 1 TO (n - row + 1)
            PRINT "*"
        PRINT newline

// Hollow square — star on the border, space inside
FUNCTION hollowSquare(n)
    FOR row ← 1 TO n
        FOR col ← 1 TO n
            IF row = 1 OR row = n OR col = 1 OR col = n
                PRINT "*"
            ELSE
                PRINT " "
        PRINT newline

// Pascal's triangle — numbers, first n rows
// Each row r has (r + 1) numbers. Each entry C(r, c) is built from
// the row above: C(r, c) ← C(r - 1, c - 1) + C(r - 1, c)
// Edges (c = 0 and c = r) are always 1.
FUNCTION pascalsTriangle(n)
    FOR row ← 0 TO n - 1
        SET value ← 1
        FOR col ← 0 TO row
            PRINT value + " "
            // next entry from current using formula:
            // value ← value * (row - col) / (col + 1)
            SET value ← value * (row - col) / (col + 1)
        PRINT newline
```

The pattern to internalise: **the outer loop is the row counter; the inner loop is the column counter.** When the inner loop's upper bound mentions the outer variable, the row gets shorter or longer as you go.

## JavaScript Implementation

```javascript
// patterns.js — pattern printing with nested loops

// process.stdout.write prints WITHOUT a trailing newline.
// console.log adds a newline. We use both deliberately.

function solidSquare(n) {
    for (let row = 0; row < n; row++) {
        for (let col = 0; col < n; col++) {
            process.stdout.write("*");
        }
        console.log();              // newline ends the row
    }
}

function rightTriangle(n) {
    for (let row = 1; row <= n; row++) {
        for (let col = 1; col <= row; col++) {   // bound uses row
            process.stdout.write("*");
        }
        console.log();
    }
}

function invertedTriangle(n) {
    for (let row = 1; row <= n; row++) {
        for (let col = 1; col <= n - row + 1; col++) {
            process.stdout.write("*");
        }
        console.log();
    }
}

function hollowSquare(n) {
    for (let row = 0; row < n; row++) {
        for (let col = 0; col < n; col++) {
            const onBorder =
                row === 0 || row === n - 1 ||
                col === 0 || col === n - 1;
            process.stdout.write(onBorder ? "*" : " ");
        }
        console.log();
    }
}

function pascalsTriangle(n) {
    for (let row = 0; row < n; row++) {
        let value = 1;
        for (let col = 0; col <= row; col++) {
            process.stdout.write(value + " ");
            // Slide to the next entry on the same row using the
            // multiplicative formula. Order matters: multiply BEFORE
            // dividing so we stay on whole numbers.
            value = (value * (row - col)) / (col + 1);
        }
        console.log();
    }
}

// --- Run them all ---

console.log("=== Solid 4x4 square ===");
solidSquare(4);

console.log("\n=== Right triangle, n = 5 ===");
rightTriangle(5);

console.log("\n=== Inverted triangle, n = 5 ===");
invertedTriangle(5);

console.log("\n=== Hollow 5x5 square ===");
hollowSquare(5);

console.log("\n=== Pascal's triangle, 6 rows ===");
pascalsTriangle(6);

// Expected output:
// === Solid 4x4 square ===
// ****
// ****
// ****
// ****
// === Right triangle, n = 5 ===
// *
// **
// ***
// ****
// *****
// === Inverted triangle, n = 5 ===
// *****
// ****
// ***
// **
// *
// === Hollow 5x5 square ===
// *****
// *   *
// *   *
// *   *
// *****
// === Pascal's triangle, 6 rows ===
// 1
// 1 1
// 1 2 1
// 1 3 3 1
// 1 4 6 4 1
// 1 5 10 10 5 1
```

### JavaScript notes

- **`process.stdout.write`** prints text without a newline. `console.log` always adds one. To build a row character-by-character, write each character with `process.stdout.write`, then call `console.log()` at the end of the row to break the line.
- **Conditional (ternary) operator** `condition ? a : b` is shorthand for `if (condition) a else b`. Useful when picking between two characters.
- **Pascal's triangle math note.** The formula `value * (row - col) / (col + 1)` produces the next number in the row from the current one. It works because of how binomial coefficients are related — but you don't need to prove that today. Just trust it and verify with the output.

## C99 Implementation

```c
/* patterns.c — pattern printing with nested loops */
/* Compile: gcc -std=c99 -Wall patterns.c -o patterns */

#include <stdio.h>

void solidSquare(int n) {
    for (int row = 0; row < n; row++) {
        for (int col = 0; col < n; col++) {
            printf("*");
        }
        printf("\n");                /* end the row */
    }
}

void rightTriangle(int n) {
    for (int row = 1; row <= n; row++) {
        for (int col = 1; col <= row; col++) {   /* bound uses row */
            printf("*");
        }
        printf("\n");
    }
}

void invertedTriangle(int n) {
    for (int row = 1; row <= n; row++) {
        for (int col = 1; col <= n - row + 1; col++) {
            printf("*");
        }
        printf("\n");
    }
}

void hollowSquare(int n) {
    for (int row = 0; row < n; row++) {
        for (int col = 0; col < n; col++) {
            int onBorder =
                row == 0 || row == n - 1 ||
                col == 0 || col == n - 1;
            if (onBorder) {
                printf("*");
            } else {
                printf(" ");
            }
        }
        printf("\n");
    }
}

void pascalsTriangle(int n) {
    for (int row = 0; row < n; row++) {
        int value = 1;
        for (int col = 0; col <= row; col++) {
            printf("%d ", value);
            /* Multiply BEFORE dividing — integer division truncates,
               so dividing first would lose information. */
            value = value * (row - col) / (col + 1);
        }
        printf("\n");
    }
}

int main(void) {
    printf("=== Solid 4x4 square ===\n");
    solidSquare(4);

    printf("\n=== Right triangle, n = 5 ===\n");
    rightTriangle(5);

    printf("\n=== Inverted triangle, n = 5 ===\n");
    invertedTriangle(5);

    printf("\n=== Hollow 5x5 square ===\n");
    hollowSquare(5);

    printf("\n=== Pascal's triangle, 6 rows ===\n");
    pascalsTriangle(6);

    return 0;
}

/* Expected output:
=== Solid 4x4 square ===
****
****
****
****
=== Right triangle, n = 5 ===
*
**
***
****
*****
=== Inverted triangle, n = 5 ===
*****
****
***
**
*
=== Hollow 5x5 square ===
*****
*   *
*   *
*   *
*****
=== Pascal's triangle, 6 rows ===
1
1 1
1 2 1
1 3 3 1
1 4 6 4 1
1 5 10 10 5 1
*/
```

### C99 notes

- **`printf("*")`** prints a single character with no newline. **`printf("\n")`** prints a newline only. C does not have a separate "write without newline" function — `printf` already does that. JavaScript's `console.log` is the unusual one for forcing a newline every time.
- **Integer division truncation.** In `value * (row - col) / (col + 1)`, the multiplication runs left-to-right before the division. Because every Pascal number is a whole number, the division always comes out exact — but only because we multiplied first. If you wrote `value * ((row - col) / (col + 1))` you would lose digits.

## Explanation

### Tracing the right triangle for n = 4

Let's walk the outer/inner loop step by step:

| Outer `row` | Inner runs `col = 1..row` | Output for the row |
|-------------|--------------------------|--------------------|
| 1           | col = 1                   | `*`                |
| 2           | col = 1, 2                | `**`               |
| 3           | col = 1, 2, 3             | `***`              |
| 4           | col = 1, 2, 3, 4          | `****`             |

After each row, we print a newline. Total stars printed: 1 + 2 + 3 + 4 = 10.

### Why the inverted triangle uses `n - row + 1`

We want row 1 to have `n` stars, row 2 to have `n - 1`, …, row `n` to have 1 star. Plug in:

- row = 1 → bound = n - 1 + 1 = n ✓
- row = 2 → bound = n - 2 + 1 = n - 1 ✓
- row = n → bound = n - n + 1 = 1 ✓

Translating "I want this many on row r" into a bound formula is a small algebra step you'll do over and over.

### The hollow square is conditional logic on coordinates

A hollow square has the same loop structure as a solid square — the change is *what* we print on each cell. We ask: is `(row, col)` on the border? A cell is on the border if its row is the first or last, OR its column is the first or last. Otherwise it is interior, and we print a space.

This is your first taste of treating the screen like a 2D grid where each cell is decided by a rule. We will reuse this pattern when we visualize matrices and when we draw graphs.

### Counting the work — first taste of complexity

How many times does the inner body run?

- **Solid square**: exactly n × n = n² times. Print n² stars.
- **Right triangle**: 1 + 2 + … + n = n(n+1)/2 times. About n²/2.
- **Inverted triangle**: same total, n(n+1)/2.
- **Hollow square**: n × n decisions, but only 4n − 4 stars actually printed (the border).
- **Pascal's row r** has r + 1 entries, total entries 1 + 2 + … + n = n(n+1)/2.

Every one of these grows like **n²** as n grows. We are not formally introducing Big-O yet — that comes later — but already you can feel it: nested loops where each loop runs about `n` times do roughly `n²` work. Doubling `n` quadruples the work.

## Caution

**"My triangle is sideways or one row off."** The most common bug is `for (col = 1; col < row; col++)` instead of `<= row`. With `<` you get one fewer star per row and the first row is empty. Read your bound out loud: "from 1 up to and including row" → `<=`. "From 0 up to but not including n" → `<`.

**"My whole shape is on one line."** You forgot the newline after the inner loop. The newline must come from the **outer** loop body, *after* the inner loop finishes — not from inside the inner loop, and not after the outer loop ends.

**"Pascal's triangle has a stray decimal in JavaScript."** JavaScript's `/` is floating-point division. The Pascal formula always yields whole numbers when computed in the multiply-first order — but if you reorder the operations, you can get values like `2.999999999`. Keep `value * (row - col) / (col + 1)` exactly as written.

**"My hollow square has a star in the middle."** Check your border condition. It must be an `OR` of four cases (first row, last row, first column, last column). If you use `AND`, only the corners will be stars.

**"I wrote `i++` in the outer loop and `i++` in the inner loop."** Reusing the same variable name for both loops is a recipe for bugs. Use `row` and `col`, or `i` and `j`. Never the same letter twice.

## Tips

- **Sketch the shape on paper first.** Number the rows. For each row, write down how many characters it has and what they are. *Then* write the loop. Working bottom-up from the picture saves time.
- **Print a small case first.** Always test with `n = 3` or `n = 4` before trying `n = 50`. Small outputs are easy to read; you can spot a missing star instantly.
- **Two loop variables, two distinct names.** `row` and `col` are clearest. `i` and `j` are acceptable when the meaning is obvious. Never reuse the same variable.
- **Newline discipline.** Decide once and for all: stars go through `process.stdout.write` / `printf("*")`; line breaks go through `console.log()` / `printf("\n")`. Mixing them up is the #1 cause of broken patterns.
- **The shape comes from the inner bound.** Once you see that, every new pattern is just a new formula in the inner loop's condition. Diamond? That's two triangles glued together. Pyramid centered with spaces? Inner loop prints spaces, then stars. You already have the tools.

## Practice Exercises

**Exercise 1 — Number triangle**
Print this pattern for `n = 5` (each row r prints the digits 1 through r):

```
1
1 2
1 2 3
1 2 3 4
1 2 3 4 5
```

Implement in both JavaScript and C99. Hint: the outer loop is the row, and the inner loop prints `col` followed by a space, for `col` from 1 to `row`.

**Exercise 2 — Centered pyramid**
Print a pyramid for `n = 5`:

```
    *
   ***
  *****
 *******
*********
```

Row `r` (1-indexed) has `n - r` leading spaces and `2r - 1` stars. You will need *two* inner loops one after the other inside the outer loop: the first prints spaces, the second prints stars. Implement in both languages.

**Exercise 3 — Multiplication grid**
Print a 5 × 5 multiplication table where cell `(row, col)` contains `row * col`, padded so columns line up:

```
 1  2  3  4  5
 2  4  6  8 10
 3  6  9 12 15
 4  8 12 16 20
 5 10 15 20 25
```

In C, use `printf("%3d", row * col)` to right-align each number in a width-3 field. In JavaScript, build a string with `String(value).padStart(3, " ")`. This is your first encounter with formatted output — useful for every visualization to come.
