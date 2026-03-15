---
id: counting-steps-introduction-to-big-o
phase: 2
phase_title: Arrays and Complexity
sequence: 4
title: Counting Steps — Introduction to Big-O
hints:
  - Don't count exact steps — count how the number of steps grows as the input gets bigger
  - The question isn't "how fast is it?" but "how much slower does it get as the input doubles?"
---

## Description

In the last tutorial, we said inserting at the end of an array takes "1 step" and inserting at the beginning takes "n steps." But what do we actually mean by "steps"? And why do we care?

### Why measuring matters

Imagine two students each write a function to find duplicates in a list. Both give the correct answer. But Student A's function takes 1 second for 1,000 items and 100 seconds for 10,000 items. Student B's function takes 1 second for 1,000 items and 2 seconds for 10,000 items.

Both are "correct." But for real-world data sizes, Student A's approach is unusable. Measuring how algorithms scale tells you which ones will survive when data grows.

### Counting operations, not seconds

We don't measure time in seconds because that depends on your computer's speed. Instead, we count **operations** — comparisons, assignments, arithmetic. These are the same no matter what computer you use.

Let's count operations in `findLargest`:

```
FUNCTION findLargest(numbers)
    SET largest ← numbers[0]          // 1 assignment
    FOR i ← 1 TO length(numbers) - 1  // loop runs (n - 1) times
        IF numbers[i] > largest        //   1 comparison per iteration
            SET largest ← numbers[i]   //   0 or 1 assignment per iteration
    RETURN largest                     // 1 return
```

For an array of `n` elements:
- 1 initial assignment
- `n - 1` comparisons (one per loop iteration)
- Up to `n - 1` assignments (worst case: every element is larger than the previous)
- 1 return

Total: roughly `2n` operations in the worst case. But we don't actually care about the exact count...

### Big-O: what matters is the growth pattern

**Big-O notation** describes how the number of operations grows as the input size grows. It ignores constants and focuses on the dominant term.

`2n` operations → **O(n)** ("order n" or "linear")

Why drop the 2? Because when `n` goes from 1 million to 2 million, the difference between `2n` and `3n` doesn't matter — what matters is that both grow linearly. Double the input, double the work.

Big-O answers the question: **"If I double the input size, how much more work does the algorithm do?"**

| Big-O | Name | Double input means... |
|-------|------|----------------------|
| O(1) | Constant | Same work |
| O(log n) | Logarithmic | Tiny bit more work |
| O(n) | Linear | Double the work |
| O(n log n) | Linearithmic | Slightly more than double |
| O(n²) | Quadratic | Four times the work |
| O(2ⁿ) | Exponential | Impossibly more work |

## Pseudocode

Let's count steps in three algorithms and determine their Big-O:

```
// Algorithm 1: Get first element
FUNCTION getFirst(numbers)
    RETURN numbers[0]
// Operations: 1 (always, regardless of array size)
// Big-O: O(1) — constant

// Algorithm 2: Find maximum (our old friend)
FUNCTION findMax(numbers)
    SET max ← numbers[0]
    FOR EACH num IN numbers
        IF num > max
            SET max ← num
    RETURN max
// Operations: ~n comparisons
// Big-O: O(n) — linear

// Algorithm 3: Check for duplicates
FUNCTION hasDuplicates(numbers)
    FOR i ← 0 TO length(numbers) - 2
        FOR j ← i + 1 TO length(numbers) - 1
            IF numbers[i] = numbers[j]
                RETURN true
    RETURN false
// Operations: ~n²/2 comparisons (every pair)
// Big-O: O(n²) — quadratic
```

## JavaScript Implementation

```javascript
// big-o.js — counting operations and measuring growth

// --- O(1): CONSTANT TIME ---

function getFirst(arr) {
    return arr[0];
}

// Doesn't matter if the array has 5 or 5 million elements.
// One access, one return. Always the same.

// --- O(n): LINEAR TIME ---

function findMax(arr) {
    let max = arr[0];
    let comparisons = 0;

    for (let i = 1; i < arr.length; i++) {
        comparisons++;
        if (arr[i] > max) {
            max = arr[i];
        }
    }

    return { max, comparisons };
}

// --- O(n²): QUADRATIC TIME ---

function hasDuplicates(arr) {
    let comparisons = 0;

    for (let i = 0; i < arr.length - 1; i++) {
        for (let j = i + 1; j < arr.length; j++) {
            comparisons++;
            if (arr[i] === arr[j]) {
                return { found: true, comparisons };
            }
        }
    }

    return { found: false, comparisons };
}

// --- LET'S COUNT AND COMPARE ---

// Generate arrays of different sizes
function makeArray(size) {
    const arr = [];
    for (let i = 0; i < size; i++) {
        arr.push(Math.floor(Math.random() * size * 10));
    }
    return arr;
}

console.log("=== Counting comparisons ===");
console.log("Size | findMax (O(n)) | hasDuplicates (O(n²))");
console.log("-----|----------------|----------------------");

const sizes = [10, 100, 1000, 10000];
for (const size of sizes) {
    const arr = makeArray(size);

    const maxResult = findMax(arr);
    const dupResult = hasDuplicates(arr);

    console.log(
        `${String(size).padStart(5)} | ` +
        `${String(maxResult.comparisons).padStart(14)} | ` +
        `${String(dupResult.comparisons).padStart(20)}`
    );
}

// --- VISUAL: how growth patterns compare ---

console.log("\n=== Growth patterns for n = 1 to 10 ===");
console.log("  n | O(1) | O(n) | O(n²) |  O(2^n)");
console.log("----|------|------|-------|--------");

for (let n = 1; n <= 10; n++) {
    const o1 = 1;
    const on = n;
    const on2 = n * n;
    const o2n = Math.pow(2, n);

    console.log(
        `${String(n).padStart(3)} | ` +
        `${String(o1).padStart(4)} | ` +
        `${String(on).padStart(4)} | ` +
        `${String(on2).padStart(5)} | ` +
        `${String(o2n).padStart(6)}`
    );
}

// --- TIMING REAL OPERATIONS ---

console.log("\n=== Timing: insert at beginning vs end ===");

function timeInsertEnd(n) {
    const arr = [];
    const start = performance.now();
    for (let i = 0; i < n; i++) {
        arr.push(i);        // O(1) per operation
    }
    return performance.now() - start;
}

function timeInsertBeginning(n) {
    const arr = [];
    const start = performance.now();
    for (let i = 0; i < n; i++) {
        arr.unshift(i);     // O(n) per operation → O(n²) total
    }
    return performance.now() - start;
}

for (const n of [1000, 5000, 10000, 20000]) {
    const endTime = timeInsertEnd(n).toFixed(2);
    const beginTime = timeInsertBeginning(n).toFixed(2);
    console.log(`n=${String(n).padStart(5)}: push=${endTime}ms, unshift=${beginTime}ms`);
}

// Expected output pattern:
// === Counting comparisons ===
// Size | findMax (O(n)) | hasDuplicates (O(n²))
// -----|----------------|----------------------
//    10 |             9 |          (small number)
//   100 |            99 |         ~4950
//  1000 |           999 |       ~499500
// 10000 |          9999 |     ~49995000
//
// Notice: findMax grows 10x when input grows 10x (linear)
//         hasDuplicates grows 100x when input grows 10x (quadratic)
```

## C99 Implementation

```c
/* big-o.c — counting operations and measuring growth */
/* Compile: gcc -std=c99 -Wall big-o.c -o big-o */

#include <stdio.h>
#include <time.h>
#include <stdlib.h>

/* --- O(1): CONSTANT TIME --- */

int getFirst(int arr[]) {
    return arr[0];    /* 1 operation, always */
}

/* --- O(n): LINEAR TIME --- */

int findMax(int arr[], int length, int *comparisons) {
    int max = arr[0];
    *comparisons = 0;

    for (int i = 1; i < length; i++) {
        (*comparisons)++;
        if (arr[i] > max) {
            max = arr[i];
        }
    }

    return max;
}

/* --- O(n²): QUADRATIC TIME --- */

int hasDuplicates(int arr[], int length, long *comparisons) {
    *comparisons = 0;

    for (int i = 0; i < length - 1; i++) {
        for (int j = i + 1; j < length; j++) {
            (*comparisons)++;
            if (arr[i] == arr[j]) {
                return 1;   /* found */
            }
        }
    }

    return 0;   /* no duplicates */
}

/* --- Helper: fill array with random numbers --- */

void fillRandom(int arr[], int length) {
    for (int i = 0; i < length; i++) {
        arr[i] = rand() % (length * 10);
    }
}

/* --- Helper: insert at beginning (O(n) per call) --- */

void insertAtBeginning(int arr[], int *size, int value) {
    for (int i = *size - 1; i >= 0; i--) {
        arr[i + 1] = arr[i];
    }
    arr[0] = value;
    (*size)++;
}

int main(void) {
    srand(42);

    /* --- Count comparisons at different sizes --- */
    printf("=== Counting comparisons ===\n");
    printf("%6s | %14s | %20s\n", "Size", "findMax O(n)", "hasDupes O(n²)");
    printf("-------|----------------|----------------------\n");

    int sizes[] = {10, 100, 1000, 10000};

    for (int s = 0; s < 4; s++) {
        int size = sizes[s];
        int *arr = malloc(size * sizeof(int));
        fillRandom(arr, size);

        int maxComps;
        findMax(arr, size, &maxComps);

        long dupComps;
        hasDuplicates(arr, size, &dupComps);

        printf("%6d | %14d | %20ld\n", size, maxComps, dupComps);
        free(arr);
    }

    /* --- Growth pattern table --- */
    printf("\n=== Growth patterns for n = 1 to 10 ===\n");
    printf("  n | O(1) | O(n) | O(n²) |  O(2^n)\n");
    printf("----|------|------|-------|---------\n");

    for (int n = 1; n <= 10; n++) {
        int o1 = 1;
        int on = n;
        int on2 = n * n;
        int o2n = 1 << n;    /* 2^n using bit shift */

        printf("%3d | %4d | %4d | %5d | %7d\n", n, o1, on, on2, o2n);
    }

    /* --- Timing: insert at end vs beginning --- */
    printf("\n=== Timing: insert at end vs beginning ===\n");

    int timingSizes[] = {1000, 5000, 10000, 20000};

    for (int s = 0; s < 4; s++) {
        int n = timingSizes[s];

        /* Insert at end: O(1) per operation */
        int *arrEnd = malloc(n * sizeof(int));
        clock_t start = clock();
        for (int i = 0; i < n; i++) {
            arrEnd[i] = i;     /* direct assignment = O(1) */
        }
        double endTime = (double)(clock() - start) / CLOCKS_PER_SEC * 1000;
        free(arrEnd);

        /* Insert at beginning: O(n) per operation = O(n²) total */
        int *arrBegin = malloc((n + 1) * sizeof(int));
        int beginSize = 0;
        start = clock();
        for (int i = 0; i < n; i++) {
            insertAtBeginning(arrBegin, &beginSize, i);
        }
        double beginTime = (double)(clock() - start) / CLOCKS_PER_SEC * 1000;
        free(arrBegin);

        printf("n=%5d: end=%.2fms, beginning=%.2fms\n", n, endTime, beginTime);
    }

    return 0;
}

/* Expected output pattern:
=== Counting comparisons ===
  Size |   findMax O(n) |      hasDupes O(n²)
-------|----------------|----------------------
    10 |             9  |                   45
   100 |            99  |                 4950
  1000 |           999  |               499500
 10000 |          9999  |            49995000

findMax:      10x input → 10x comparisons    (linear growth)
hasDuplicates: 10x input → 100x comparisons  (quadratic growth)
*/
```

## Explanation

### The rules of Big-O

**Rule 1: Drop constants.** `3n + 5` → O(n). The `3` and `5` don't change the growth pattern.

**Rule 2: Drop lower-order terms.** `n² + 5n + 10` → O(n²). When n is large, n² dominates so completely that 5n is negligible.

**Rule 3: Worst case matters.** If `findMax` sometimes does n comparisons and sometimes does n/2, we say O(n). Big-O describes the worst case — the guarantee that it will never be *worse* than this.

### Why we care about growth, not exact count

For n = 10:
- O(n) = 10 operations
- O(n²) = 100 operations
- Difference: 90. Not a big deal.

For n = 1,000,000:
- O(n) = 1,000,000 operations
- O(n²) = 1,000,000,000,000 operations (one trillion)
- Difference: a million times more work

At small sizes, everything is fast. At large sizes, the growth pattern is everything.

### Counting the comparisons proves it

Look at the comparison counts from our code:

| n | findMax (O(n)) | hasDuplicates (O(n²)) | Ratio |
|---|---------------|----------------------|-------|
| 10 | 9 | 45 | 5x |
| 100 | 99 | 4,950 | 50x |
| 1,000 | 999 | 499,500 | 500x |
| 10,000 | 9,999 | 49,995,000 | 5,000x |

As n grows by 10x, findMax grows by 10x (linear). hasDuplicates grows by 100x (quadratic). The gap widens catastrophically.

### Applying this to arrays

| Array operation | Big-O | Why |
|----------------|-------|-----|
| Access `arr[i]` | O(1) | Direct address calculation |
| Modify `arr[i] = x` | O(1) | Direct write |
| Insert/delete at end | O(1) | No shifting |
| Insert/delete at beginning | O(n) | Shift all elements |
| Insert/delete in middle | O(n) | Shift elements after position |
| Find by value (unsorted) | O(n) | Must check each element |
| Find largest/smallest | O(n) | Must check each element |
| Check for duplicates (naive) | O(n²) | Compare every pair |

## Caution

**"Is O(n) always fast enough?"** For most practical cases, yes. O(n) means you can process a million items in about a million operations — typically under a second. O(n²) for a million items means a trillion operations — possibly hours or more.

**"Does Big-O tell me the exact time?"** No. O(n) could be 1 millisecond or 10 seconds for the same n, depending on the constant factor and what each operation does. Big-O tells you how time *scales*, not the actual time.

**"My O(n²) algorithm runs fast on small inputs."** That's expected. For n < 100, even O(n³) is typically fast enough. Big-O becomes critical when data grows. In DSA courses and interviews, you'll often be asked to handle inputs of 10⁵ or 10⁶ elements — that's where O(n²) breaks down.

## Tips

- **Always ask "what happens if the input doubles?"** This question reveals the growth pattern instantly.
- **Count the loops.** One loop over n elements → probably O(n). Two nested loops → probably O(n²). No loops → probably O(1). This is a rough heuristic, not a rule.
- **Best case, worst case, average case** all exist. Big-O typically describes the worst case unless stated otherwise. We'll see average case analysis when we study quicksort in Phase 08.
- Next: we'll see O(1), O(n), and O(n²) side by side on concrete problems — making the differences visceral.

## Practice Exercises

**Exercise 1 — Count the operations**
For each function below, count the operations and determine the Big-O:

```
a) function sumFirstAndLast(arr) { return arr[0] + arr[arr.length-1]; }
b) function sumAll(arr) { let s=0; for(let x of arr) s+=x; return s; }
c) function printPairs(arr) {
     for(let i=0; i<arr.length; i++)
       for(let j=0; j<arr.length; j++)
         console.log(arr[i], arr[j]);
   }
```

**Exercise 2 — Predict the growth**
An algorithm takes 5 seconds for 1,000 items. How long will it take for 10,000 items if it's:
a) O(n)
b) O(n²)
c) O(n log n)
Show your reasoning.

**Exercise 3 — Find the bottleneck**
This function has two parts. What's the overall Big-O? Why?

```javascript
function mysteryFunction(arr) {
    // Part 1
    let sum = 0;
    for (const x of arr) sum += x;

    // Part 2
    for (let i = 0; i < arr.length; i++)
        for (let j = i+1; j < arr.length; j++)
            if (arr[i] + arr[j] === sum) return [i, j];

    return null;
}
```
(Hint: Part 1 is O(n), Part 2 is O(n²). What's the total?)
