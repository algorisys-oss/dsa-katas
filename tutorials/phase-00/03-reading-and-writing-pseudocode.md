---
id: reading-and-writing-pseudocode
phase: 0
phase_title: Thinking Like a Programmer
sequence: 3
title: Reading and Writing Pseudocode
hints:
  - Pseudocode isn't a real language — it's a way to think clearly
  - Focus on making your steps unambiguous, not on syntax rules
---

## Description

In Tutorials 01 and 02, we wrote pseudocode without formal rules. You probably understood it fine — and that's the point. Pseudocode is meant for humans, not computers. But as our algorithms get more complex, we need consistency so that anyone reading our pseudocode interprets it the same way.

**Pseudocode** is a way of writing algorithms that looks like a programming language but isn't one. You can't run it on a computer. Its purpose is to let you focus on **logic** without getting distracted by the rules of a specific language.

Think of pseudocode as the blueprint for a house. The blueprint isn't the house — you can't live in it. But it shows every room, every wall, every door. A good blueprint lets any builder construct the house correctly. Bad pseudocode is like a blueprint that says "put some rooms here" — useless.

### Why not just write code?

Two reasons:

1. **Code forces you to think about syntax and logic at the same time.** That's like trying to write a story in a foreign language — you spend so much energy on grammar that you lose track of the plot. Pseudocode lets you get the plot right first.

2. **Code ties you to one language.** Pseudocode is universal. Once your algorithm is right in pseudocode, you can translate it into JavaScript, C99, Python, or any language.

Throughout this course, we'll always write pseudocode first, then translate to real code. This habit will save you from countless bugs.

## Pseudocode

Here are the conventions we'll use throughout this course. These aren't universal standards — different books use different styles. What matters is consistency.

### Keywords

Write control flow keywords in UPPERCASE:

| Keyword | Meaning |
|---------|---------|
| `FUNCTION name(params)` | Define a named procedure |
| `RETURN value` | Send a result back and stop |
| `IF condition` | Do the next block only if condition is true |
| `ELSE` | Do this block if the IF was false |
| `ELSE IF condition` | Check another condition |
| `WHILE condition` | Repeat while condition is true |
| `FOR variable ← start TO end` | Repeat with a counter |
| `FOR EACH item IN collection` | Repeat for every item |
| `SET variable ← value` | Assign a value (← means "gets") |
| `PRINT value` | Display output |

### Indentation

Indent nested blocks to show what's inside what:

```
FUNCTION greet(name)
    IF name = ""
        PRINT "Hello, stranger!"
    ELSE
        PRINT "Hello, " + name + "!"
```

Everything indented under `IF` runs only when the condition is true. Everything under `ELSE` runs otherwise. This visual nesting is critical — it shows structure at a glance.

### Symbols

| Symbol | Meaning | Example |
|--------|---------|---------|
| `←` | Assignment (store a value) | `SET count ← 0` |
| `=` | Comparison (are they equal?) | `IF count = 10` |
| `≠` | Not equal | `IF name ≠ ""` |
| `>`, `<`, `≥`, `≤` | Comparisons | `IF age ≥ 18` |
| `AND`, `OR`, `NOT` | Logical operators | `IF age ≥ 13 AND age ≤ 19` |
| `+`, `-`, `*`, `/` | Arithmetic | `SET total ← price * quantity` |
| `%` | Modulo (remainder) | `IF number % 2 = 0` |

### Accessing collections

```
numbers[0]          — first element of the list (0-indexed)
numbers[i]          — element at position i
length(numbers)     — how many elements in the list
```

### Comments

Use `//` for notes that explain *why*, not *what*:

```
SET largest ← numbers[0]    // start with the first as our best guess
```

### Putting it all together

Here's a complete algorithm using our conventions — check if a number is even or odd:

```
FUNCTION checkEvenOdd(number)
    IF number % 2 = 0
        PRINT number + " is even"
    ELSE
        PRINT number + " is odd"
```

And a more involved one — find the sum of all positive numbers in a list:

```
FUNCTION sumPositives(numbers)
    SET total ← 0
    FOR EACH num IN numbers
        IF num > 0
            SET total ← total + num
    RETURN total
```

Let's trace `sumPositives` with input `[3, -1, 4, -2, 7]`:

| Step | num | num > 0? | total | Action |
|------|-----|----------|-------|--------|
| Start | — | — | 0 | Initialize total |
| Loop 1 | 3 | Yes | 3 | Add 3 |
| Loop 2 | -1 | No | 3 | Skip |
| Loop 3 | 4 | Yes | 7 | Add 4 |
| Loop 4 | -2 | No | 7 | Skip |
| Loop 5 | 7 | Yes | 14 | Add 7 |
| End | — | — | 14 | Return 14 |

## Explanation

### Reading pseudocode

When you read pseudocode, follow these steps:

1. **Read the FUNCTION line** — what are the inputs? What does the name suggest it does?
2. **Identify the flow** — is it sequential? Does it branch (IF/ELSE)? Does it loop (FOR/WHILE)?
3. **Trace with a small example** — pick simple input values and walk through step by step, tracking every variable in a table.

Tracing is not optional. It's how you verify your understanding. If you can't trace through an algorithm with pen and paper, you don't understand it yet.

### Writing pseudocode

When you write pseudocode:

1. **Start with input and output** — what goes in, what comes out?
2. **Write the happy path first** — assume everything goes well. Get the basic logic right.
3. **Then handle edge cases** — what if the list is empty? What if the number is negative?
4. **Keep it simple** — if a step feels complicated, break it into smaller steps. Each line should do one thing.

### How much detail is enough?

A good rule: **could someone who has never seen this problem write working code from your pseudocode?** If yes, you have enough detail. If they'd need to guess or make assumptions, add more precision.

Compare these two versions:

**Too vague:**
```
FUNCTION sort(list)
    Sort the list from smallest to largest
    RETURN list
```

**Just right:**
```
FUNCTION findSmallestIndex(list, startFrom)
    SET smallestIndex ← startFrom
    FOR i ← startFrom + 1 TO length(list) - 1
        IF list[i] < list[smallestIndex]
            SET smallestIndex ← i
    RETURN smallestIndex
```

The first one restates the problem. The second one actually solves part of it — finding where the smallest element is. That's the level of detail we aim for.

## Caution

**"My pseudocode looks different from the book's."** That's fine. There is no single standard for pseudocode. What matters is that your pseudocode is clear, consistent, and unambiguous. We use the conventions in this tutorial for consistency across this course, but other courses or textbooks may use slightly different notation.

**"Should I use `←` or `=` for assignment?"** We use `←` for assignment and `=` for comparison to avoid confusion. In most real programming languages, `=` is assignment and `==` is comparison — which is a common source of bugs for beginners. Our pseudocode avoids that trap by using different symbols.

**"I don't know how detailed to make it."** When in doubt, err on the side of more detail. You can always simplify later. But if your pseudocode is too vague, it won't help you write correct code.

## Tips

- **Write pseudocode before code, every time.** Even experienced programmers sketch out logic before typing. It's faster to fix a mistake in pseudocode than in code.
- **Read your pseudocode out loud.** If it sounds like clear instructions a person could follow, it's good. If it sounds vague or confusing, revise it.
- **Use the trace table.** Every time. Even for simple algorithms. This habit will save you hours of debugging when the algorithms get complex.
- Coming up next: we'll look at variables more carefully — how they store state, how they change over time, and how to think about them as labeled boxes in memory.

## Practice Exercises

**Exercise 1 — Read and trace**
Trace through this algorithm with input `numbers = [10, 25, 8, 14, 30]`:

```
FUNCTION mystery(numbers)
    SET result ← 0
    FOR EACH num IN numbers
        IF num > 10 AND num < 30
            SET result ← result + 1
    RETURN result
```

What does this function do? What does it return for the given input? Give the function a better name.

**Exercise 2 — Write your own**
Write pseudocode for an algorithm that takes a list of numbers and returns a new list containing only the even numbers, in the same order.
- Input: `[7, 2, 11, 4, 9, 6]`
- Expected output: `[2, 4, 6]`
- Use `FOR EACH`, `IF`, and build a new list with an "append" operation.

**Exercise 3 — Fix the pseudocode**
This algorithm is supposed to find the average of a list of numbers, but it has two bugs. Find and fix them:

```
FUNCTION average(numbers)
    SET total ← 0
    FOR EACH num IN numbers
        SET total ← num
    SET avg ← total / length(numbers)
    RETURN total
```

(Hint: trace through with `[4, 6, 10]`. Expected average: `6.67`. What do you actually get?)
