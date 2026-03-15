---
id: variables-assignment-and-state
phase: 0
phase_title: Thinking Like a Programmer
sequence: 4
title: Variables, Assignment, and State
hints:
  - Think of a variable as a labeled box that holds one thing at a time
  - When you put something new in the box, the old thing is gone
---

## Description

You've already been using variables without us formally introducing them. In Tutorial 01, `largest` held the biggest number we'd seen so far. In Tutorial 02, `temp` saved a value before it got overwritten. Now let's understand exactly what variables are and why they're the foundation of everything.

A **variable** is a named container that holds a value. Picture a box with a label on it. The label is the variable's name. The thing inside the box is its value. You can look inside the box (read the value), put something new in it (assign a value), or use what's inside as part of a calculation.

```
┌─────────┐   ┌─────────┐   ┌─────────┐
│  age    │   │  name   │   │  score  │
│         │   │         │   │         │
│   16    │   │ "Alex"  │   │   92    │
└─────────┘   └─────────┘   └─────────┘
```

Three variables. Three labels. Three values. Simple.

### Assignment replaces, it doesn't accumulate

This is the most important thing to understand about variables. When you assign a new value, the old value is **gone**. It's not stored somewhere else. It's not added to a history. It's simply replaced.

```
SET score ← 92
SET score ← 75
// score is now 75. The 92 is gone forever.
```

Remember Tutorial 02? This is exactly why the swap failed without a `temp` variable. Assignment destroys the old value.

### State: the snapshot of all variables at a moment in time

**State** is the complete set of all variable values at any point during your algorithm's execution. Think of it as taking a photograph of every box at a specific step.

When we trace through algorithms with tables, we're tracking state. Each row of the table is a snapshot — the state after that step completes.

Understanding state is critical because algorithms work by **transforming state** step by step. The input is the initial state. The output is the final state. Everything in between is a sequence of state changes.

## Pseudocode

Let's explore three patterns of how variables change over time. These patterns show up in almost every algorithm.

### Pattern 1: The Accumulator

A variable that builds up a result piece by piece.

```
FUNCTION sumOfDigits(number)
    // Takes a positive integer, returns the sum of its digits
    // Example: 385 → 3 + 8 + 5 = 16
    SET sum ← 0
    SET remaining ← number
    WHILE remaining > 0
        SET digit ← remaining % 10         // last digit
        SET sum ← sum + digit              // accumulate
        SET remaining ← remaining / 10     // integer division, drop last digit
    RETURN sum
```

Trace with `number = 385`:

| Step | remaining | digit | sum | What happened? |
|------|-----------|-------|-----|----------------|
| Start | 385 | — | 0 | Initialize |
| Loop 1 | 38 | 5 | 5 | 385 % 10 = 5, add to sum, 385 / 10 = 38 |
| Loop 2 | 3 | 8 | 13 | 38 % 10 = 8, add to sum, 38 / 10 = 3 |
| Loop 3 | 0 | 3 | 16 | 3 % 10 = 3, add to sum, 3 / 10 = 0 |
| End | 0 | — | 16 | remaining is 0, loop stops. Return 16 |

The variable `sum` is an **accumulator** — it starts at zero and grows with each iteration. You saw this in Tutorial 03's `sumPositives` exercise. It's one of the most common patterns in programming.

### Pattern 2: The Counter

A variable that counts how many times something happens.

```
FUNCTION countVowels(text)
    SET count ← 0
    SET vowels ← "aeiou"
    FOR EACH character IN text
        IF character IS IN vowels
            SET count ← count + 1
    RETURN count
```

Trace with `text = "hello"`:

| Step | character | Is vowel? | count |
|------|-----------|-----------|-------|
| Start | — | — | 0 |
| Loop 1 | "h" | No | 0 |
| Loop 2 | "e" | Yes | 1 |
| Loop 3 | "l" | No | 1 |
| Loop 4 | "l" | No | 1 |
| Loop 5 | "o" | Yes | 2 |
| End | — | — | 2 |

A counter is really just a special accumulator that always adds 1. But the pattern is so common it deserves its own name.

### Pattern 3: The Flag

A variable that remembers whether something has happened. It holds only two values: true or false.

```
FUNCTION hasNegative(numbers)
    SET found ← false
    FOR EACH num IN numbers
        IF num < 0
            SET found ← true
    RETURN found
```

Trace with `numbers = [3, 7, -2, 5]`:

| Step | num | num < 0? | found |
|------|-----|----------|-------|
| Start | — | — | false |
| Loop 1 | 3 | No | false |
| Loop 2 | 7 | No | false |
| Loop 3 | -2 | Yes | true |
| Loop 4 | 5 | No | true |
| End | — | — | true |

Notice that once `found` becomes `true`, it stays `true`. The flag "latches" — it records that the event happened, and no future step can undo it. (Could we stop early once we find a negative? Yes! But we'll cover that idea — called **early termination** — properly in the searching tutorials.)

## Explanation

### Why these patterns matter

You'll use accumulators, counters, and flags in nearly every algorithm you write:

| Pattern | Starts as | Changes by | Used for |
|---------|-----------|------------|----------|
| Accumulator | 0 (or empty) | Adding/combining values | Sums, products, building strings/lists |
| Counter | 0 | Adding 1 | Counting matches, tracking iterations |
| Flag | false | Flipping to true | Detecting presence, validity checks |

Recognizing these patterns helps you design algorithms faster. When someone says "count how many..." you immediately know: start a counter at 0, loop through, increment when the condition is true.

### Variables have a lifetime

Not all variables live for the entire algorithm:

- **Input variables** (`number`, `text`, `numbers`) exist from the start.
- **Local variables** (`sum`, `count`, `found`, `temp`) are created during execution and exist until the function ends.
- **Loop variables** (`digit`, `character`, `num`) exist only inside their loop. Each iteration, they take on a new value.

This idea of lifetime becomes very important when we start writing real code. In C99, you'll need to explicitly create and destroy variables. In JavaScript, the language handles cleanup for you. But the concept is the same.

### Multiple variables can interact

Algorithms often need several variables working together. In the `sumOfDigits` example, `remaining` and `digit` work as a team: `remaining` is the part of the number we haven't processed yet, and `digit` is the piece we just extracted. Meanwhile, `sum` accumulates the result. Each variable has a clear role.

When you design an algorithm, ask yourself: **what do I need to remember at each step?** Each answer is a variable.

## Caution

**"Can I reuse a variable name for something different?"** Technically yes, but don't. If `count` meant "number of vowels" and then you reuse `count` to mean "number of consonants" in the same function, your pseudocode becomes confusing and error-prone. Use distinct names: `vowelCount`, `consonantCount`.

**"What's the difference between `SET x ← x + 1` and math?"** In math, `x = x + 1` is a contradiction — no number equals itself plus one. In algorithms, `←` means "take the current value of x, add 1, and store the result back in x." It's an action, not an equation. This trips up many beginners. The `←` symbol helps: it shows direction. The value flows from right to left into the variable.

**"How many variables is too many?"** If you can't track all your variables in a trace table without losing your place, you might have too many. For now, most of our algorithms use 2-4 variables. As algorithms grow more complex, we'll manage this with functions that each handle their own small set of variables.

## Tips

- **Name your variables by their role.** `sum`, `count`, `found`, `largest`, `temp` — each name tells you what the variable does. Avoid names like `x`, `data`, or `thing`.
- **Initialize variables before using them.** An accumulator must start at 0. A flag must start at false. Forgetting to initialize is a classic bug.
- **Track state with tables.** We've done this in every tutorial so far. Don't stop. Even professional programmers trace through tricky code on paper.
- Next up: loops and conditions — the two mechanisms that let algorithms make decisions and repeat work. We've been using them informally; now we'll understand them properly.

## Practice Exercises

**Exercise 1 — Accumulator: product of a list**
Write an algorithm that takes a list of numbers and returns their product (all multiplied together).
- Input: `[2, 3, 5]` → Expected output: `30`
- What should the accumulator start at? (Hint: it's not 0.)
- Trace through your algorithm to verify.

**Exercise 2 — Counter: count how many numbers are above average**
Write an algorithm that:
1. First calculates the average of a list of numbers (sum ÷ count)
2. Then counts how many numbers in the list are strictly above the average
- Input: `[10, 20, 30, 40, 50]` → Average is 30, numbers above: 40 and 50 → Output: `2`
- This requires two passes through the list. Use an accumulator for the sum, then a counter for the count-above.

**Exercise 3 — Flag: check if a list is sorted**
Write an algorithm that checks whether a list of numbers is sorted in ascending order (each number is ≤ the next one).
- Input: `[2, 5, 5, 8, 12]` → Output: `true`
- Input: `[3, 7, 2, 9]` → Output: `false`
- Use a flag. What two consecutive elements do you compare at each step?
