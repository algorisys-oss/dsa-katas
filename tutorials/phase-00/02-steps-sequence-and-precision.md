---
id: steps-sequence-and-precision
phase: 0
phase_title: Thinking Like a Programmer
sequence: 2
title: Steps, Sequence, and Precision
hints:
  - What happens if you swap two steps in a recipe?
  - Can two different sequences of steps produce the same result?
---

## Description

In the last tutorial, we learned that an algorithm is a set of precise steps that takes an input and produces an output. But there's something we glossed over — the **order** of those steps matters enormously.

Think about getting dressed in the morning. You put on socks, then shoes. If you reverse that — shoes first, then socks — you get a very different (and silly) result. The steps are identical. The sequence changed everything.

In algorithms, this idea has a name: **sequence** — the order in which steps execute, one after another, from top to bottom. This is the most basic way a program flows. Step 1 happens, then step 2, then step 3. No skipping, no jumping around.

But sequence alone isn't enough. You also need **precision** — saying exactly what you mean at every step. "Add some salt" is imprecise. "Add 5 grams of salt" is precise. Computers don't understand "some."

Let's see how sequence and precision work together — and how getting either one wrong breaks everything.

### The three building blocks of flow

Every algorithm, no matter how complex, is built from just three flow patterns:

1. **Sequence** — do this, then this, then this (one after another)
2. **Selection** — IF something is true, do this; OTHERWISE, do that (making decisions)
3. **Iteration** — REPEAT these steps until a condition is met (loops)

We used all three in our "find the largest" algorithm from Tutorial 01 without naming them. The initial setup was **sequence**. The "IF this number > largest" was **selection**. The "FOR each number" was **iteration**.

Today we focus on sequence and precision. Selection and iteration get their own tutorials next.

## Pseudocode

Here's a problem: given two numbers, swap their values.

It sounds trivial. But watch what happens when precision is missing.

### Attempt 1 — The wrong way

```
ALGORITHM swapWrong

INPUT: two values, a and b
OUTPUT: a and b with their values exchanged

STEPS:
  1. SET a ← b
  2. SET b ← a
```

Let's trace with `a = 5` and `b = 8`:

| Step | a | b | What happened? |
|------|---|---|----------------|
| Start | 5 | 8 | |
| 1 | 8 | 8 | a gets b's value. But now a's old value (5) is lost! |
| 2 | 8 | 8 | b gets a's value — but a is already 8. Nothing changes. |

**Result:** Both are 8. The swap failed.

The steps were in the wrong sequence? Actually, no — the problem is deeper. No reordering of these two steps will work. We need a **third step** that we were too imprecise to think of.

### Attempt 2 — The right way

```
ALGORITHM swapCorrect

INPUT: two values, a and b
OUTPUT: a and b with their values exchanged

STEPS:
  1. SET temp ← a        (save a's value before we overwrite it)
  2. SET a ← b
  3. SET b ← temp
```

Trace with `a = 5` and `b = 8`:

| Step | a | b | temp | What happened? |
|------|---|---|------|----------------|
| Start | 5 | 8 | — | |
| 1 | 5 | 8 | 5 | Save a's value in temp |
| 2 | 8 | 8 | 5 | Copy b into a |
| 3 | 8 | 5 | 5 | Copy temp (old a) into b |

**Result:** `a = 8`, `b = 5`. Swap succeeded.

The key insight: **when a step destroys information, you must save it first.** This is a precision issue — we didn't think carefully enough about what "swap" actually requires.

### Sequence matters: reordering breaks it

What if we kept all three steps but changed the order to 2, 1, 3?

```
  1. SET a ← b            (a is now 8, old value 5 is lost)
  2. SET temp ← a         (temp is now 8, not 5!)
  3. SET b ← temp         (b is now 8)
```

**Result:** Both are 8. Broken again. Same steps, wrong order.

## Explanation

This tutorial teaches two lessons that will follow you through every algorithm you ever write:

### Lesson 1: Sequence is not optional

Steps execute in the order you write them. Each step sees the world as it was **after** the previous step, not as it was at the beginning. When step 1 changes `a`, step 2 sees the *changed* `a`, not the original.

This is why tracing through your algorithm with actual values is so important. You can't hold the whole state in your head. Write it down. Use a table. Track every variable at every step.

### Lesson 2: Precision forces you to find hidden steps

The wrong swap had two steps. The right swap had three. The difference was one line — but without that line, the algorithm is completely broken.

When your algorithm doesn't work, the fix is often not changing what you have, but realizing **what you're missing**. Precision means asking: "what exactly happens at this step? What gets destroyed? What do I need to save?"

### Connection to programming

In real programs, this exact swap problem appears constantly. When you sort a list, you swap elements. Every swap needs a temporary variable (in most languages). Getting this wrong is one of the most common beginner bugs.

You'll implement this for real in Phase 01 when we write our first JavaScript and C99 code.

## Caution

**"Why can't the computer just swap them?"** Because a computer doesn't understand "swap" as a concept. It only knows "copy a value from one place to another." Swapping is a *human* idea that we must decompose into copy operations.

**"Do I always need a temp variable?"** In most languages, yes. Some languages have shortcuts (like JavaScript's destructuring `[a, b] = [b, a]`), but under the hood, temporary storage is still being used. Understanding the manual way first is essential.

**"This seems too simple to matter."** The swap is trivially small, but the *thinking pattern* it teaches is huge. Every time data depends on other data that's about to change, you'll need to think about order and preservation. This shows up in linked list operations, tree rotations, graph algorithms — everywhere.

## Tips

- **Always trace your algorithm by hand.** Use a table with one column per variable and one row per step. This is the single most effective debugging technique at any skill level.
- **When something doesn't work, ask: "what information am I losing?"** If a step overwrites a value you need later, you need to save it first.
- **Name your variables precisely.** We called it `temp` because it's temporary — it exists only to hold a value between steps. Naming things well is a form of precision.
- Next up: we'll formalize how to write pseudocode with clear rules — so your algorithms are consistent and readable by anyone.

## Practice Exercises

**Exercise 1 — Rotate three values**
You have three variables: `a`, `b`, and `c`. Write an algorithm to rotate their values to the left:
- `a` gets `b`'s value
- `b` gets `c`'s value
- `c` gets `a`'s old value

Trace through with `a = 1, b = 2, c = 3`. Expected result: `a = 2, b = 3, c = 1`.
How many temporary variables do you need?

**Exercise 2 — Sequence detective**
The following algorithm is supposed to double a number and then add 3:

```
INPUT: x = 4
  1. SET x ← x + 3
  2. SET x ← x * 2
```

Trace through it. Does it produce the correct result? If not, fix the sequence.
(Hint: "double then add 3" for input 4 should give 11.)

**Exercise 3 — The copy trap**
You have two lists, `listA = [1, 2, 3]` and `listB = [4, 5, 6]`. Write an algorithm that swaps the contents of the two lists. Think carefully: can you swap them element by element, or do you need a third list? Trace through your solution to verify.
