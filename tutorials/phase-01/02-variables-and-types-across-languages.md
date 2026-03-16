---
id: variables-and-types-across-languages
phase: 1
phase_title: Your First Code
sequence: 2
title: Variables and Types Across Languages
hints:
  - In pseudocode, a box can hold anything. In real languages, boxes sometimes have size restrictions.
  - JavaScript figures out the type for you. C99 requires you to declare it upfront.
---

## Description

In Tutorial 04 of Phase 00, we described variables as labeled boxes. That model still holds, but now we need to add a detail: **types**.

A **type** tells the computer what kind of value a variable holds — a whole number, a decimal number, a piece of text, or a true/false value. Why does this matter? Because the computer stores numbers differently than text, and it needs to know how much memory to reserve.

JavaScript and C99 handle types very differently:

- **JavaScript is dynamically typed.** You don't tell the language what type a variable is. It figures it out from the value you assign. You can even change a variable from a number to a string later (though you shouldn't).
- **C99 is statically typed.** You must declare the type when you create a variable. Once a variable is an `int`, it's always an `int`. The compiler checks this before your program runs.

Think of it this way: in JavaScript, the box can hold anything — the label just says `score`. In C99, the box has a specific shape — the label says `int score`, and only integers fit inside.

## Pseudocode

```
ALGORITHM demonstrateTypes

STEPS:
  1. SET age ← 16                      // integer (whole number)
  2. SET height ← 5.8                  // decimal number
  3. SET name ← "Alex"                 // text (string)
  4. SET isStudent ← true              // boolean (true or false)
  5. PRINT name + " is " + age + " years old"
  6. PRINT "Height: " + height
  7. PRINT "Student: " + isStudent
```

Four types, four variables. Let's see how each language handles them.

## JavaScript Implementation

```javascript
// types.js — variables and types in JavaScript

// Declaring variables with const (won't change) and let (will change)
const name = "Alex";
const age = 16;
const height = 5.8;
const isStudent = true;

console.log(name + " is " + age + " years old");
console.log("Height: " + height);
console.log("Student: " + isStudent);

// typeof tells you what type a value is
console.log("---");
console.log("Type of age:", typeof age);           // "number"
console.log("Type of height:", typeof height);     // "number"
console.log("Type of name:", typeof name);         // "string"
console.log("Type of isStudent:", typeof isStudent); // "boolean"

// JavaScript doesn't distinguish integers from decimals — both are "number"

// let vs const
let score = 92;        // let — this value can change later
score = 75;            // OK: reassigning a let variable
console.log("Score:", score);

// const pi = 3.14;
// pi = 3.14159;       // ERROR: cannot reassign a const variable

// Expected output:
// Alex is 16 years old
// Height: 5.8
// Student: true
// ---
// Type of age: number
// Type of height: number
// Type of name: string
// Type of isStudent: boolean
// Score: 75
```

### Key points

- **`const`** declares a variable that cannot be reassigned. Use it by default.
- **`let`** declares a variable that can be reassigned. Use it when the value will change (counters, accumulators, flags).
- **Never use `var`** — it's the old way and has confusing scoping rules. Pretend it doesn't exist.
- JavaScript has one `number` type for both integers (16) and decimals (5.8). No distinction.

## C99 Implementation

```c
/* types.c — variables and types in C99 */
/* Compile: gcc -std=c99 -Wall types.c -o types */

#include <stdio.h>

int main(void) {
    /* Declaring variables — you MUST specify the type */
    int age = 16;
    double height = 5.8;
    char name[] = "Alex";      /* character array = string in C */
    int isStudent = 1;         /* C99 added <stdbool.h> for bool/true/false, but under the hood it's still an integer (0 = false, non-zero = true). Many C programs use plain int. */

    printf("%s is %d years old\n", name, age);
    printf("Height: %.1f\n", height);
    printf("Student: %d\n", isStudent);

    /* Changing a variable's value */
    int score = 92;
    printf("Score before: %d\n", score);
    score = 75;
    printf("Score after: %d\n", score);

    /* Type sizes — how many bytes each type uses in memory */
    printf("---\n");
    printf("Size of int: %zu bytes\n", sizeof(int));
    printf("Size of double: %zu bytes\n", sizeof(double));
    printf("Size of char: %zu bytes\n", sizeof(char));

    return 0;
}

/* Expected output:
Alex is 16 years old
Height: 5.8
Student: 1
Score before: 92
Score after: 75
---
Size of int: 4 bytes
Size of double: 8 bytes
Size of char: 1 byte
*/
```

### Key points

- You **must** declare the type: `int`, `double`, `char`, etc.
- **`int`** — whole numbers (typically 4 bytes, range roughly -2 billion to +2 billion)
- **`double`** — decimal numbers (8 bytes, high precision)
- **`char`** — a single character (1 byte). A string is an array of `char`.
- **Boolean:** C99 added `<stdbool.h>` which provides `bool`, `true`, and `false`. Under the hood, it's still an integer (0 = false, non-zero = true). Many C programs use plain `int` for boolean logic.
- **`printf` format specifiers:** `%d` for int, `%f` for double (`.1f` means 1 decimal place), `%s` for string, `%zu` for sizes.
- **`sizeof()`** tells you how many bytes a type uses. This matters because C gives you direct access to memory.

## Explanation

### The type comparison table

| Concept | JavaScript | C99 |
|---------|-----------|-----|
| Integer | `number` | `int` |
| Decimal | `number` (same type) | `double` or `float` |
| Text | `string` | `char[]` (array of characters) |
| Boolean | `boolean` (`true`/`false`) | `bool` via `<stdbool.h>` (or `int` `1`/`0`) |
| Type declaration | Not needed — inferred | Required before use |
| Type checking | At runtime (while running) | At compile time (before running) |

### Why C makes you declare types

When you write `int age = 16;` in C, the compiler reserves exactly 4 bytes of memory for that variable. It knows `int` means 4 bytes. If you wrote `double age = 16;` instead, it would reserve 8 bytes.

JavaScript handles this behind the scenes. You don't think about bytes or memory — the engine figures it out. This is convenient but hides what's really happening.

For learning DSA, understanding memory matters. When we build arrays and linked lists, we'll need to know how much space our data uses. C makes this explicit.

### printf format specifiers — why they exist

In JavaScript, `console.log` can print anything — it figures out how to display it. In C, `printf` needs you to tell it what type of value you're inserting:

```c
printf("Name: %s, Age: %d, Height: %.2f\n", name, age, height);
```

Each `%` placeholder matches one argument, in order. Use the wrong specifier (like `%d` for a `double`) and you'll get garbage output — C won't catch this mistake for you.

| Specifier | Type | Example |
|-----------|------|---------|
| `%d` | int | `printf("%d", 42)` → `42` |
| `%f` | double/float | `printf("%f", 3.14)` → `3.140000` |
| `%.2f` | double, 2 decimal places | `printf("%.2f", 3.14)` → `3.14` |
| `%s` | string (char array) | `printf("%s", "hello")` → `hello` |
| `%c` | single char | `printf("%c", 'A')` → `A` |
| `%zu` | size_t (sizeof result) | `printf("%zu", sizeof(int))` → `4` |

### Variables are assignment, not equations (revisited)

In Phase 00 Tutorial 04, we said `SET x ← x + 1` is not math. Now see it in real code:

```javascript
let count = 0;
count = count + 1;  // count is now 1
count += 1;         // shorthand: same thing, count is now 2
count++;            // even shorter: count is now 3
```

```c
int count = 0;
count = count + 1;  /* count is now 1 */
count += 1;         /* shorthand: count is now 2 */
count++;            /* even shorter: count is now 3 */
```

Both languages support the same shorthands. `count++` is the most common — you'll see it in every loop.

## Caution

**"I mixed up `%d` and `%f` in C and got weird numbers."** This is a classic. `printf("%d", 3.14)` doesn't print 3 — it prints garbage because it interprets the bytes of a `double` as an `int`. Always match the specifier to the type.

**"I tried to put a decimal into an `int` in C."** C will silently truncate: `int x = 5.9;` makes `x` equal to `5`. No warning, no error (unless you use `-Wall`, which gives a warning). The decimal part is simply lost.

**"JavaScript let me add a number to a string."** JavaScript converts the number to text automatically: `"age: " + 16` becomes `"age: 16"`. This is convenient but can cause bugs. `"5" + 3` gives `"53"` (string), not `8` (number). Be careful with `+` when mixing types.

**"Why `char name[]` and not just `char name`?"** A `char` holds exactly one character. A string is a *sequence* of characters, so you need an array — `char name[]`. We'll cover arrays properly in Phase 02.

## Tips

- **Default to `const` in JavaScript.** Only use `let` when the value truly needs to change. This prevents accidental reassignment.
- **Use `-Wall` every time you compile C.** It catches type mismatches, missing returns, and other subtle bugs. Think of it as an extra pair of eyes.
- **Practice `printf` format specifiers.** They feel awkward at first but become second nature. Try printing the same variable with different specifiers to see what happens.
- Next: conditions — translating our pseudocode IF/ELSE into real JavaScript and C99 code.

## Practice Exercises

**Exercise 1 — Personal info card**
Create variables for a person's name, age, grade, GPA (decimal), and whether they play sports (boolean). Print everything in a formatted way in both JS and C99. In C99, display the GPA with exactly 2 decimal places.

**Exercise 2 — Type exploration**
In JavaScript, use `typeof` to find the type of: `42`, `3.14`, `"hello"`, `true`, `null`, `undefined`. Which ones surprise you?

In C99, use `sizeof` to print the size of: `int`, `short`, `long`, `float`, `double`, `char`. How do the sizes relate to the range of values each type can hold?

**Exercise 3 — Swap with real code**
Implement the swap algorithm from Phase 00 Tutorial 02 in both JavaScript and C99. Start with two variables `a = 5` and `b = 8`. Print before and after to verify. Remember — you need a `temp` variable.
