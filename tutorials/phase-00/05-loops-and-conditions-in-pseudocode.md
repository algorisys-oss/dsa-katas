---
id: loops-and-conditions-in-pseudocode
phase: 0
phase_title: Thinking Like a Programmer
sequence: 5
title: Loops and Conditions in Pseudocode
hints:
  - A condition asks a yes/no question about the current state
  - A loop repeats a block of steps — but something must change each time, or it runs forever
---

## Description

In Tutorial 02, we named the three building blocks of flow: **sequence**, **selection**, and **iteration**. We've been using all three informally ever since. Now it's time to understand selection (conditions) and iteration (loops) properly — because every algorithm you'll ever write is built from these pieces.

### Selection: making decisions

A **condition** is a yes-or-no question about the current state. "Is this number greater than 10?" "Is the list empty?" "Have we reached the end?"

**Selection** means choosing which steps to execute based on a condition:

```
IF it is raining
    take an umbrella
ELSE
    wear sunglasses
```

Only one of these paths runs. Which one depends on the state of the world when the algorithm reaches this point.

### Iteration: repeating work

A **loop** repeats a block of steps. Without loops, you'd have to write separate code for each element in a list — impossible when you don't know how many elements there are.

But a loop without a stopping condition is dangerous. If nothing changes, the condition stays true forever, and the loop never ends. This is called an **infinite loop** — it's one of the most common bugs in programming.

Every loop needs:
1. **An initial state** — where does the loop start?
2. **A condition** — when should the loop keep going?
3. **Progress** — what changes each time to move toward the end?

If any of these three is missing, the loop is broken.

## Pseudocode

### IF / ELSE IF / ELSE — choosing a path

The simplest form:

```
IF condition
    // do this when condition is true
```

With an alternative:

```
IF condition
    // do this when true
ELSE
    // do this when false
```

With multiple branches:

```
IF temperature > 30
    PRINT "It's hot"
ELSE IF temperature > 20
    PRINT "It's warm"
ELSE IF temperature > 10
    PRINT "It's cool"
ELSE
    PRINT "It's cold"
```

**Important:** conditions are checked in order, and only the first matching branch runs. If `temperature` is 35, it matches `> 30` and prints "It's hot." It doesn't also check `> 20` even though 35 is also greater than 20.

### Nested conditions

Conditions can go inside other conditions:

```
IF age ≥ 18
    IF hasLicense = true
        PRINT "You can drive"
    ELSE
        PRINT "Get a license first"
ELSE
    PRINT "Too young to drive"
```

Read nested conditions from the outside in. First check age, then within the "18 or older" branch, check for a license. Indentation makes the nesting visible.

### WHILE — repeat while true

```
WHILE condition
    // do this block
    // something here must eventually make the condition false
```

Example — count down from a number:

```
FUNCTION countdown(start)
    SET current ← start
    WHILE current > 0
        PRINT current
        SET current ← current - 1
    PRINT "Go!"
```

Trace with `start = 3`:

| Step | current | current > 0? | Output |
|------|---------|--------------|--------|
| Start | 3 | Yes | |
| Loop 1 | 2 | — | 3 |
| Check | 2 | Yes | |
| Loop 2 | 1 | — | 2 |
| Check | 1 | Yes | |
| Loop 3 | 0 | — | 1 |
| Check | 0 | No | |
| After | 0 | — | Go! |

The **progress** is `current ← current - 1`. Each iteration, `current` gets closer to 0. When it hits 0, the condition `current > 0` becomes false, and the loop stops.

### FOR — repeat a known number of times

```
FOR i ← 0 TO 4
    PRINT i
```

This prints: `0, 1, 2, 3, 4`. The variable `i` starts at 0, and the loop runs as long as `i ≤ 4`, incrementing `i` by 1 after each iteration.

A FOR loop is really a WHILE loop in disguise:

```
// This FOR loop...
FOR i ← 0 TO 4
    PRINT i

// ...is identical to this WHILE loop:
SET i ← 0
WHILE i ≤ 4
    PRINT i
    SET i ← i + 1
```

Use FOR when you know how many iterations you need. Use WHILE when the number of iterations depends on a condition you can't predict in advance.

### FOR EACH — iterate over a collection

```
FOR EACH item IN collection
    // do something with item
```

This is the most natural loop for processing lists. You don't manage a counter — the loop gives you each element one at a time.

```
FOR EACH fruit IN ["apple", "banana", "cherry"]
    PRINT "I like " + fruit
```

Output:
```
I like apple
I like banana
I like cherry
```

### Combining loops and conditions

The real power comes from putting them together. Here's an algorithm that finds the first negative number in a list and returns its position:

```
FUNCTION findFirstNegative(numbers)
    FOR i ← 0 TO length(numbers) - 1
        IF numbers[i] < 0
            RETURN i              // stop immediately — we found it
    RETURN -1                     // reached the end, no negatives found
```

Trace with `numbers = [4, 7, -3, 2, -8]`:

| Step | i | numbers[i] | < 0? | Action |
|------|---|-----------|------|--------|
| Loop 1 | 0 | 4 | No | Continue |
| Loop 2 | 1 | 7 | No | Continue |
| Loop 3 | 2 | -3 | Yes | Return 2 |

The algorithm stops at index 2. It never checks index 3 or 4. This is **early termination** — the idea we hinted at in Tutorial 04's flag exercise. When you've found what you're looking for, there's no point continuing.

Compare this to the flag approach from Tutorial 04:

```
// Flag approach — always checks every element
FUNCTION hasNegative(numbers)
    SET found ← false
    FOR EACH num IN numbers
        IF num < 0
            SET found ← true
    RETURN found
```

The flag version checks every element even after finding a negative. The early termination version stops as soon as it finds one. Both are correct, but early termination is more efficient. We'll measure this difference precisely when we learn about complexity in Phase 02.

## Explanation

### Choosing the right loop

| Situation | Best loop | Why |
|-----------|-----------|-----|
| Process every item in a list | FOR EACH | Cleanest, no counter to manage |
| Need the index of each item | FOR i ← 0 TO ... | Counter gives you the position |
| Don't know how many iterations | WHILE | Condition-based, flexible |
| Read input until a sentinel value | WHILE | Stop when you see the special value |

### Common loop patterns

Here's a summary of patterns you've now seen across all five tutorials:

| Pattern | First seen | Loop + variable role |
|---------|-----------|---------------------|
| Find the largest/smallest | Tutorial 01 | FOR EACH + tracker variable |
| Swap values | Tutorial 02 | Sequence (no loop) + temp variable |
| Accumulator (sum, product) | Tutorial 04 | FOR EACH + running total |
| Counter | Tutorial 04 | FOR EACH + count variable |
| Flag (detect presence) | Tutorial 04 | FOR EACH + boolean flag |
| Early termination (find first) | This tutorial | FOR + RETURN inside IF |

These patterns are your toolkit. Most algorithms you'll write in the coming phases combine two or three of these.

### Infinite loops — what goes wrong

```
// BUG: infinite loop — current never changes
SET current ← 5
WHILE current > 0
    PRINT current
    // forgot: SET current ← current - 1
```

This prints `5` forever. The condition `current > 0` is always true because nothing modifies `current`. Always check: **does something inside the loop bring it closer to ending?**

### Nested loops

Sometimes you need a loop inside a loop. Here's an algorithm to check if a list has any duplicate values:

```
FUNCTION hasDuplicates(numbers)
    FOR i ← 0 TO length(numbers) - 2
        FOR j ← i + 1 TO length(numbers) - 1
            IF numbers[i] = numbers[j]
                RETURN true
    RETURN false
```

The outer loop picks each element. The inner loop compares it against every element that comes after it. If any pair matches, we found a duplicate and return immediately.

Trace with `numbers = [3, 7, 3]`:

| Outer (i) | Inner (j) | Compare | Match? | Action |
|-----------|-----------|---------|--------|--------|
| 0 | 1 | 3 vs 7 | No | Continue |
| 0 | 2 | 3 vs 3 | Yes | Return true |

Nested loops are powerful but expensive. Each element in the outer loop triggers a full pass of the inner loop. For a list of 100 elements, that's up to 100 × 99 / 2 = 4,950 comparisons. We'll quantify this as O(n²) in Phase 02.

## Caution

**"When do I use WHILE vs FOR?"** If you know the number of iterations beforehand (e.g., iterate over a list of known length), use FOR. If you don't (e.g., keep dividing until the number reaches 0), use WHILE. When in doubt, WHILE is always safe — FOR is just a convenience.

**"Can a loop run zero times?"** Yes! If the condition is false from the start:
```
SET x ← 0
WHILE x > 10       // false immediately
    PRINT x         // never executes
```
This is not a bug. It's a valid and sometimes intentional behavior — for example, processing an empty list.

**"RETURN inside a loop feels weird."** It shouldn't. RETURN ends the function immediately, no matter where you are. Using RETURN inside a loop is the cleanest way to implement early termination. You'll see this constantly in searching algorithms.

## Tips

- **Every WHILE loop needs a progress step.** Before you write a WHILE loop, identify what changes each iteration and why it eventually makes the condition false.
- **Avoid deeply nested code.** If you have more than 2-3 levels of nesting (IF inside FOR inside WHILE), your algorithm might be doing too much. Consider breaking it into smaller functions.
- **Test with boundary inputs.** What happens with an empty list? A list with one element? A list where every element is the same? These edge cases catch bugs that normal inputs miss.
- **Phase 00 is complete!** You now have the mental toolkit to think algorithmically: precise steps (T01), correct sequencing (T02), pseudocode notation (T03), variables and state (T04), and loops and conditions (T05). In Phase 01, we'll translate all of this into real, runnable JavaScript and C99 code.

## Practice Exercises

**Exercise 1 — FizzBuzz**
Write an algorithm that prints numbers from 1 to a given `n`, but:
- If the number is divisible by 3, print "Fizz" instead
- If the number is divisible by 5, print "Buzz" instead
- If divisible by both 3 and 5, print "FizzBuzz" instead
- Otherwise, print the number itself

Trace through with `n = 15`. (Hint: check "both" first — why does the order of your IF/ELSE IF conditions matter?)

**Exercise 2 — Reverse a list**
Write an algorithm that reverses a list in place (without creating a new list).
- Input: `[1, 2, 3, 4, 5]` → Output: `[5, 4, 3, 2, 1]`
- Hint: use two pointers — one at the start, one at the end. Swap and move inward. When should the loop stop?
- This combines the swap from Tutorial 02 with a loop. Trace through to verify.

**Exercise 3 — Prime check**
Write an algorithm that checks whether a number is prime (divisible only by 1 and itself).
- Input: `7` → Output: `true`
- Input: `12` → Output: `false`
- You need a loop that tries dividing by 2, 3, 4, ... up to some limit. But what's the limit? Do you need to check all the way up to `number - 1`? Think about when you can stop early.
- Bonus: this algorithm combines a loop, a condition, and early termination. Identify all three.
