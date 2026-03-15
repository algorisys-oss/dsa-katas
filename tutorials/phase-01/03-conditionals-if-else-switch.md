---
id: conditionals-if-else-switch
phase: 1
phase_title: Your First Code
sequence: 3
title: Conditionals — If, Else, Switch
hints:
  - Conditions in real code use == for comparison, not = (that's assignment!)
  - Switch is just a cleaner way to write many else-if branches against the same variable
---

## Description

In Phase 00 Tutorial 05, we wrote conditions in pseudocode:

```
IF temperature > 30
    PRINT "It's hot"
ELSE
    PRINT "It's not hot"
```

Now let's translate this into real code. The concept is identical — selection means choosing which path to take based on a condition. But the syntax has some important differences, especially the distinction between `=` (assignment) and `==` (comparison).

### The equality trap

In pseudocode, we used `←` for assignment and `=` for comparison. Real languages use `=` for assignment, which means they need something else for comparison:

| Operation | Pseudocode | JavaScript | C99 |
|-----------|-----------|-----------|-----|
| Assignment | `SET x ← 5` | `x = 5` | `x = 5;` |
| Comparison | `IF x = 5` | `if (x === 5)` | `if (x == 5)` |

JavaScript uses `===` (strict equality). C99 uses `==`. Accidentally writing `=` instead of `==` in a condition is one of the most common bugs in programming — and one of the hardest to spot.

## Pseudocode

```
FUNCTION classifyGrade(score)
    IF score ≥ 90
        RETURN "A"
    ELSE IF score ≥ 80
        RETURN "B"
    ELSE IF score ≥ 70
        RETURN "C"
    ELSE IF score ≥ 60
        RETURN "D"
    ELSE
        RETURN "F"
```

And a switch-style example — mapping a day number to a name:

```
FUNCTION dayName(dayNumber)
    SWITCH dayNumber
        CASE 1: RETURN "Monday"
        CASE 2: RETURN "Tuesday"
        CASE 3: RETURN "Wednesday"
        CASE 4: RETURN "Thursday"
        CASE 5: RETURN "Friday"
        CASE 6: RETURN "Saturday"
        CASE 7: RETURN "Sunday"
        DEFAULT: RETURN "Invalid day"
```

## JavaScript Implementation

```javascript
// conditionals.js — if/else and switch in JavaScript

// --- IF / ELSE IF / ELSE ---

function classifyGrade(score) {
    if (score >= 90) {
        return "A";
    } else if (score >= 80) {
        return "B";
    } else if (score >= 70) {
        return "C";
    } else if (score >= 60) {
        return "D";
    } else {
        return "F";
    }
}

console.log("Score 95:", classifyGrade(95));   // A
console.log("Score 82:", classifyGrade(82));   // B
console.log("Score 55:", classifyGrade(55));   // F

// --- Comparison operators ---
const a = 10;
const b = 20;

console.log("---");
console.log("a === b:", a === b);     // false (equal?)
console.log("a !== b:", a !== b);     // true  (not equal?)
console.log("a > b:", a > b);        // false
console.log("a < b:", a < b);        // true
console.log("a >= 10:", a >= 10);    // true
console.log("a <= 5:", a <= 5);      // false

// --- Logical operators ---
const age = 16;
const hasPermission = true;

if (age >= 13 && age <= 19) {
    console.log("You are a teenager");
}

if (age >= 18 || hasPermission) {
    console.log("Access granted");
}

if (!hasPermission) {
    console.log("No permission");
} else {
    console.log("Has permission");
}

// --- SWITCH ---

function dayName(dayNumber) {
    switch (dayNumber) {
        case 1: return "Monday";
        case 2: return "Tuesday";
        case 3: return "Wednesday";
        case 4: return "Thursday";
        case 5: return "Friday";
        case 6: return "Saturday";
        case 7: return "Sunday";
        default: return "Invalid day";
    }
}

console.log("---");
console.log("Day 3:", dayName(3));    // Wednesday
console.log("Day 7:", dayName(7));    // Sunday
console.log("Day 9:", dayName(9));    // Invalid day

// Expected output:
// Score 95: A
// Score 82: B
// Score 55: F
// ---
// a === b: false
// a !== b: true
// a > b: false
// a < b: true
// a >= 10: true
// a <= 5: false
// You are a teenager
// Access granted
// Has permission
// ---
// Day 3: Wednesday
// Day 7: Sunday
// Day 9: Invalid day
```

### JavaScript-specific notes

- **`===` vs `==`:** Always use `===` (strict equality). The `==` operator does type coercion — `"5" == 5` is `true`, which is almost never what you want. `"5" === 5` is `false` because a string is not a number.
- **`&&`** means AND, **`||`** means OR, **`!`** means NOT.
- **Switch uses `break` or `return`** to stop. Without either, execution "falls through" to the next case. Since we use `return` in our function, we don't need `break`.

## C99 Implementation

```c
/* conditionals.c — if/else and switch in C99 */
/* Compile: gcc -std=c99 -Wall conditionals.c -o conditionals */

#include <stdio.h>

char classifyGrade(int score) {
    if (score >= 90) {
        return 'A';
    } else if (score >= 80) {
        return 'B';
    } else if (score >= 70) {
        return 'C';
    } else if (score >= 60) {
        return 'D';
    } else {
        return 'F';
    }
}

const char* dayName(int dayNumber) {
    switch (dayNumber) {
        case 1: return "Monday";
        case 2: return "Tuesday";
        case 3: return "Wednesday";
        case 4: return "Thursday";
        case 5: return "Friday";
        case 6: return "Saturday";
        case 7: return "Sunday";
        default: return "Invalid day";
    }
}

int main(void) {
    /* IF / ELSE IF / ELSE */
    printf("Score 95: %c\n", classifyGrade(95));
    printf("Score 82: %c\n", classifyGrade(82));
    printf("Score 55: %c\n", classifyGrade(55));

    /* Comparison operators */
    int a = 10;
    int b = 20;

    printf("---\n");
    printf("a == b: %d\n", a == b);       /* 0 (false) */
    printf("a != b: %d\n", a != b);       /* 1 (true)  */
    printf("a > b: %d\n", a > b);         /* 0 */
    printf("a < b: %d\n", a < b);         /* 1 */
    printf("a >= 10: %d\n", a >= 10);     /* 1 */
    printf("a <= 5: %d\n", a <= 5);       /* 0 */

    /* Logical operators */
    int age = 16;
    int hasPermission = 1;

    if (age >= 13 && age <= 19) {
        printf("You are a teenager\n");
    }

    if (age >= 18 || hasPermission) {
        printf("Access granted\n");
    }

    if (!hasPermission) {
        printf("No permission\n");
    } else {
        printf("Has permission\n");
    }

    /* SWITCH */
    printf("---\n");
    printf("Day 3: %s\n", dayName(3));
    printf("Day 7: %s\n", dayName(7));
    printf("Day 9: %s\n", dayName(9));

    return 0;
}

/* Expected output:
Score 95: A
Score 82: B
Score 55: F
---
a == b: 0
a != b: 1
a > b: 0
a < b: 1
a >= 10: 1
a <= 5: 0
You are a teenager
Access granted
Has permission
---
Day 3: Wednesday
Day 7: Sunday
Day 9: Invalid day
*/
```

### C99-specific notes

- **`==` for comparison** — double equals. Single `=` inside an `if` is assignment and is almost always a bug.
- **Booleans are integers:** `0` is false, anything non-zero is true. `printf` prints `0` or `1` for comparison results.
- **`&&`** (AND), **`||`** (OR), **`!`** (NOT) — same symbols as JavaScript.
- **`char` for single characters** — note single quotes `'A'` for a char, double quotes `"Monday"` for a string.
- **`const char*`** for returning strings from functions — we'll explain pointers fully in Phase 06. For now, just follow the pattern.

## Explanation

### Operator comparison table

| Operator | Pseudocode | JavaScript | C99 |
|----------|-----------|-----------|-----|
| Equal | `=` | `===` | `==` |
| Not equal | `≠` | `!==` | `!=` |
| Greater than | `>` | `>` | `>` |
| Less than | `<` | `<` | `<` |
| Greater or equal | `≥` | `>=` | `>=` |
| Less or equal | `≤` | `<=` | `<=` |
| AND | `AND` | `&&` | `&&` |
| OR | `OR` | `\|\|` | `\|\|` |
| NOT | `NOT` | `!` | `!` |

### When to use switch vs if-else

**Use switch** when you're comparing one variable against many exact values (day numbers, menu choices, status codes).

**Use if-else** when your conditions involve ranges (`score >= 90`), complex logic (`age >= 13 && age <= 19`), or different variables in each condition.

### Short-circuit evaluation

Both languages support **short-circuit evaluation** — in `A && B`, if `A` is false, `B` is never checked (because the whole thing is already false). In `A || B`, if `A` is true, `B` is never checked. This isn't just an optimization — it prevents errors:

```javascript
// Safe: if the array is empty, the second condition is never checked
if (list.length > 0 && list[0] === target) { ... }
```

If `list` is empty and we didn't short-circuit, checking `list[0]` would crash.

## Caution

**"I wrote `if (x = 5)` instead of `if (x == 5)` in C."** This assigns 5 to `x` and then treats 5 as `true` (non-zero). The condition always passes. The compiler with `-Wall` will usually warn you. Some programmers write `if (5 == x)` to catch this — if you accidentally write `5 = x`, the compiler errors out because you can't assign to a literal.

**"My switch in C falls through to the next case."** Without `break` or `return`, C executes the next case too. This is intentional behavior in C, but it catches beginners off guard. Always end each case with `break` (or `return` if inside a function).

**"JavaScript's `==` gave me weird results."** `0 == ""` is `true`. `null == undefined` is `true`. `"0" == false` is `true`. These rules are complex and confusing. Use `===` and you never have to think about them.

## Tips

- **Always use `===` in JavaScript, `==` in C.** Make this a reflex.
- **Handle the default case.** In a switch, always include `default`. In if-else chains, always include a final `else`. This catches unexpected inputs.
- **Keep conditions readable.** If a condition is complex, assign parts to descriptively named variables:
  ```javascript
  const isTeenager = age >= 13 && age <= 19;
  const canDrive = age >= 16 && hasLicense;
  if (isTeenager && canDrive) { ... }
  ```
- Next: loops — translating our pseudocode FOR, WHILE, and FOR EACH into real code.

## Practice Exercises

**Exercise 1 — Absolute value**
Write a function in both JS and C99 that takes a number and returns its absolute value (positive version). For example: `-7` → `7`, `5` → `5`, `0` → `0`. Use an if-else.

**Exercise 2 — Calculator**
Write a program that takes two numbers and an operator (`+`, `-`, `*`, `/`) and prints the result. Use a switch statement. Handle division by zero — print an error message instead of crashing. Implement in both languages.

**Exercise 3 — Leap year**
A year is a leap year if:
- It's divisible by 4 AND
- NOT divisible by 100, UNLESS also divisible by 400

Write a function that returns `true`/`1` for leap years. Test with: 2000 (yes), 1900 (no), 2024 (yes), 2023 (no). Implement in both JS and C99. This exercises nested logical conditions.
