---
id: what-is-an-algorithm
phase: 0
phase_title: Thinking Like a Programmer
sequence: 1
title: What Is an Algorithm
hints:
  - Think about something you do every day that has exact steps
  - What happens if you skip a step or do them out of order?
---

## Description

Imagine you want to make a peanut butter sandwich. You probably do it without thinking — grab bread, spread peanut butter, put the slices together. But if you had to explain it to a robot that has never seen a sandwich before, you'd need to be very precise. "Grab bread" isn't enough. Which hand? Where is the bread? How do you open the bag?

An **algorithm** is a set of clear, step-by-step instructions that takes some input and produces a desired output. That's it. No magic, no complex math — just precise steps.

Every algorithm has three properties:

1. **Input** — what you start with (ingredients for a sandwich, a list of numbers to sort)
2. **Process** — the exact steps to follow, in order
3. **Output** — the result you get at the end (a sandwich, a sorted list)

You already use algorithms every day. Following a recipe is an algorithm. Giving someone directions to your house is an algorithm. The difference in computer science is that we write algorithms so precisely that a machine — which has zero common sense — can follow them.

### Why does precision matter?

A human can figure out what you mean when you say "put the peanut butter on the bread." A computer cannot. If you tell a computer to "find the biggest number," it doesn't know what "biggest" means unless you define it step by step: compare the first number to the second, keep the larger one, compare it to the third, keep the larger one, and so on until you've checked every number.

This is the core skill of programming: **breaking a problem into steps so small and so clear that even a machine can follow them.**

## Pseudocode

Let's write our first algorithm. Given a list of numbers, find the largest one.

```
ALGORITHM findLargest

INPUT: a list of numbers called "numbers" (at least one number)
OUTPUT: the largest number in the list

STEPS:
  1. SET largest ← first number in the list
  2. FOR each remaining number in the list:
       a. IF this number > largest
            SET largest ← this number
  3. RETURN largest
```

Let's trace through it with an example.

**Input:** `[3, 7, 2, 9, 4]`

| Step | Current number | largest | What happened? |
|------|---------------|---------|----------------|
| 1 | — | 3 | Start with the first number |
| 2a | 7 | 7 | 7 > 3, so update largest |
| 2a | 2 | 7 | 2 < 7, no change |
| 2a | 9 | 9 | 9 > 7, so update largest |
| 2a | 4 | 9 | 4 < 9, no change |
| 3 | — | 9 | Done. Return 9 |

**Output:** `9`

## Explanation

Notice what we did:

1. **We started somewhere.** We didn't try to look at all the numbers at once. We picked the first number and called it our best guess so far.

2. **We went through the list one at a time.** We compared each number to our current best. This is called **iteration** — doing something repeatedly.

3. **We updated when we found something better.** If the current number beat our best, we replaced it. Otherwise, we moved on.

4. **We stopped when we ran out of numbers.** The answer was whatever we were holding at the end.

This pattern — start with a guess, improve it as you go, stop when done — shows up everywhere in algorithms. You'll see it again and again throughout this course.

### What makes this an algorithm and not just "instructions"?

Three things:

- **It's unambiguous.** Every step has exactly one meaning. There's no room for interpretation.
- **It terminates.** It doesn't run forever. It ends when the list runs out.
- **It's correct.** For any list of numbers, it will always find the largest one. (Think about why — every number gets compared, so nothing gets skipped.)

## Caution

**"I can just look at the list and see the answer."** You can, because the list is small and you're a human. But what if the list has 10 million numbers? You can't eyeball that. Algorithms work for *any* size input — that's their power.

**"What if the list is empty?"** Good question! Our algorithm says "at least one number" in the input. This is called a **precondition** — something that must be true before the algorithm starts. If someone hands you an empty list, the algorithm doesn't apply. Handling edge cases like this is something we'll get better at over time.

**"Does the order of the list matter?"** No. Our algorithm checks every number regardless of order. Whether the biggest number is first, last, or in the middle, we'll find it.

## Tips

- When you encounter a new problem, resist the urge to think about code. First ask: **what are the inputs, what is the output, and what are the steps in between?**
- Practice writing algorithms for everyday tasks: making tea, brushing your teeth, finding a word in a dictionary. The sillier the task, the more you realize how much detail a computer needs.
- In the next tutorial, we'll look more closely at how the *sequence* and *precision* of steps can change the outcome completely.

## Practice Exercises

**Exercise 1 — Smallest number**
Write an algorithm (in the same pseudocode style above) to find the *smallest* number in a list. Trace through it with the input `[5, 1, 8, 3]`.

**Exercise 2 — Count the matches**
Write an algorithm that counts how many times a specific number appears in a list.
- Input: a list of numbers and a target number
- Output: how many times the target appears
- Trace through with `[4, 2, 4, 7, 4]` and target `4`. (Expected output: 3)

**Exercise 3 — Is it in the list?**
Write an algorithm that checks whether a target number exists in a list.
- Input: a list of numbers and a target number
- Output: YES or NO
- Think about this: can you stop early, or do you always need to check every number?
