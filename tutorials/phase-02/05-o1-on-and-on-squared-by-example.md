---
id: o1-on-on-squared-by-example
phase: 2
phase_title: Arrays and Complexity
sequence: 5
title: O(1), O(n), and O(n²) by Example
hints:
  - O(1) means the input size doesn't matter at all
  - O(n) means you touch each element once
  - O(n²) means you touch each pair of elements
---

## Description

In Tutorial 04, we introduced Big-O and saw numbers in a table. Now let's make it visceral. We'll solve the same problem three different ways, each with a different complexity, and watch the difference unfold.

### The problem: Is there a pair that sums to a target?

Given an array of numbers and a target sum, determine if any two elements add up to the target.

```
Array: [2, 7, 11, 15]
Target: 9
Answer: YES — 2 + 7 = 9

Array: [1, 3, 5, 8]
Target: 12
Answer: NO — no pair sums to 12.
        (1+3=4, 1+5=6, 1+8=9, 3+5=8, 3+8=11, 5+8=13 — none equal 12.)
```

We'll solve this three ways:
1. **O(n²)** — check every pair (brute force)
2. **O(n)** — use a set for instant lookup
3. **O(1)** — not possible for this problem (we'll explain why)

Then we'll look at other classic examples of each complexity class.

## Pseudocode

```
// APPROACH 1: Brute force — check every pair
// Time: O(n²)
FUNCTION hasPairSumBrute(numbers, target)
    FOR i ← 0 TO length(numbers) - 2
        FOR j ← i + 1 TO length(numbers) - 1
            IF numbers[i] + numbers[j] = target
                RETURN true
    RETURN false

// APPROACH 2: Use a set for instant lookup
// Time: O(n)
FUNCTION hasPairSumSet(numbers, target)
    CREATE seen ← empty set
    FOR EACH num IN numbers
        SET complement ← target - num
        IF complement IS IN seen
            RETURN true
        ADD num TO seen
    RETURN false
```

**How the set approach works:**

For each number, we calculate what its partner would need to be (`target - num`). If we've already seen that partner, we found a pair. Otherwise, we remember this number for future checks.

Trace with `[2, 7, 11, 15]`, target `9`:

| num | complement (9 - num) | In seen? | seen after |
|-----|---------------------|----------|------------|
| 2 | 7 | No (seen is empty) | {2} |
| 7 | 2 | **Yes!** | — |

Found! `2 + 7 = 9`. Only 2 iterations instead of 6.

## JavaScript Implementation

```javascript
// complexity-examples.js — O(1), O(n), O(n²) side by side

// ============================================================
// O(n²) — QUADRATIC: Check every pair
// ============================================================

function hasPairSumBrute(arr, target) {
    let operations = 0;
    for (let i = 0; i < arr.length - 1; i++) {
        for (let j = i + 1; j < arr.length; j++) {
            operations++;
            if (arr[i] + arr[j] === target) {
                return { found: true, operations };
            }
        }
    }
    return { found: false, operations };
}

// ============================================================
// O(n) — LINEAR: Use a Set for instant lookup
// A Set is a collection that stores unique values and can
// quickly check if a value exists. We'll build our own in
// Phase 12 — for now, just know it works like a checklist.
// ============================================================

function hasPairSumSet(arr, target) {
    const seen = new Set();
    let operations = 0;

    for (const num of arr) {
        operations++;
        const complement = target - num;
        if (seen.has(complement)) {
            return { found: true, operations };
        }
        seen.add(num);
    }
    return { found: false, operations };
}

// ============================================================
// COMPARISON
// ============================================================

function makeArray(size) {
    const arr = [];
    for (let i = 0; i < size; i++) {
        arr.push(i * 2);    // even numbers: [0, 2, 4, 6, ...]
    }
    return arr;
}

console.log("=== Pair Sum: O(n²) vs O(n) ===");
console.log("(Target = -1, so no pair exists — forces worst case)\n");
console.log("  Size | O(n²) ops  | O(n) ops   | Ratio");
console.log("-------|------------|------------|------");

for (const size of [10, 100, 1000, 5000]) {
    const arr = makeArray(size);
    const target = -1;   // impossible target — forces full scan

    const brute = hasPairSumBrute(arr, target);
    const setMethod = hasPairSumSet(arr, target);

    const ratio = Math.round(brute.operations / setMethod.operations);
    console.log(
        `${String(size).padStart(6)} | ` +
        `${String(brute.operations).padStart(10)} | ` +
        `${String(setMethod.operations).padStart(10)} | ` +
        `${String(ratio).padStart(4)}x`
    );
}

// ============================================================
// CLASSIC O(1) EXAMPLES
// ============================================================

console.log("\n=== O(1) — Constant Time Examples ===");

// Array access by index
function getElement(arr, index) {
    return arr[index];     // 1 operation, always
}

// Check if a number is even
function isEven(n) {
    return n % 2 === 0;    // 1 operation, always
}

// Get array size
function getSize(arr) {
    return arr.length;     // 1 operation, always
}

// Stack peek (look at top without removing)
function peek(stack) {
    return stack[stack.length - 1];   // 1 operation, always
}

const bigArray = makeArray(1000000);
console.log("First element of 1M array:", getElement(bigArray, 0));
console.log("Last element of 1M array:", getElement(bigArray, 999999));
console.log("Is 42 even?", isEven(42));
console.log("Size of 1M array:", getSize(bigArray));
// All instant, regardless of array size

// ============================================================
// CLASSIC O(n) EXAMPLES
// ============================================================

console.log("\n=== O(n) — Linear Time Examples ===");

// Sum all elements
function sumAll(arr) {
    let total = 0;
    for (const num of arr) total += num;
    return total;
}

// Find minimum
function findMin(arr) {
    let min = arr[0];
    for (let i = 1; i < arr.length; i++) {
        if (arr[i] < min) min = arr[i];
    }
    return min;
}

// Count occurrences
function countOccurrences(arr, target) {
    let count = 0;
    for (const item of arr) {
        if (item === target) count++;
    }
    return count;
}

// Reverse an array
function reverseArray(arr) {
    const result = [];
    for (let i = arr.length - 1; i >= 0; i--) {
        result.push(arr[i]);
    }
    return result;
}

const sample = [4, 2, 7, 2, 9, 2, 1];
console.log("Sum:", sumAll(sample));
console.log("Min:", findMin(sample));
console.log("Count of 2:", countOccurrences(sample, 2));
console.log("Reversed:", reverseArray(sample));

// ============================================================
// CLASSIC O(n²) EXAMPLES
// ============================================================

console.log("\n=== O(n²) — Quadratic Time Examples ===");

// Check all pairs
function allPairSums(arr) {
    const pairs = [];
    for (let i = 0; i < arr.length; i++) {
        for (let j = i + 1; j < arr.length; j++) {
            pairs.push(`${arr[i]}+${arr[j]}=${arr[i] + arr[j]}`);
        }
    }
    return pairs;
}

// Bubble sort preview (we'll study this in Phase 07)
function bubbleSort(arr) {
    const a = [...arr];
    let swaps = 0;
    for (let i = 0; i < a.length - 1; i++) {
        for (let j = 0; j < a.length - 1 - i; j++) {
            if (a[j] > a[j + 1]) {
                const temp = a[j];
                a[j] = a[j + 1];
                a[j + 1] = temp;
                swaps++;
            }
        }
    }
    return { sorted: a, swaps };
}

console.log("All pair sums of [1,2,3,4]:", allPairSums([1, 2, 3, 4]));

const unsorted = [64, 34, 25, 12, 22, 11, 90];
const sortResult = bubbleSort(unsorted);
console.log("Bubble sort:", sortResult.sorted, `(${sortResult.swaps} swaps)`);

// ============================================================
// THE VISUAL — operations as n grows
// ============================================================

console.log("\n=== Visual: operations at scale ===");
console.log("If each operation takes 1 microsecond:\n");

const scenarios = [100, 10000, 1000000];
for (const n of scenarios) {
    const o1 = 1;
    const on = n;
    const on2 = n * n;

    function formatTime(microseconds) {
        if (microseconds < 1000) return `${microseconds}μs`;
        if (microseconds < 1000000) return `${(microseconds / 1000).toFixed(1)}ms`;
        if (microseconds < 1000000000) return `${(microseconds / 1000000).toFixed(1)}s`;
        return `${(microseconds / 60000000).toFixed(1)}min`;
    }

    console.log(`n = ${n.toLocaleString()}:`);
    console.log(`  O(1)  = ${formatTime(o1)}`);
    console.log(`  O(n)  = ${formatTime(on)}`);
    console.log(`  O(n²) = ${formatTime(on2)}`);
    console.log();
}

// Expected output pattern:
// n = 100:
//   O(1)  = 1μs
//   O(n)  = 100μs
//   O(n²) = 10000μs = 10ms
//
// n = 10,000:
//   O(1)  = 1μs
//   O(n)  = 10ms
//   O(n²) = 100s (almost 2 minutes!)
//
// n = 1,000,000:
//   O(1)  = 1μs
//   O(n)  = 1s
//   O(n²) = 11.6 days!!
```

## C99 Implementation

```c
/* complexity-examples.c — O(1), O(n), O(n²) side by side */
/* Compile: gcc -std=c99 -Wall complexity-examples.c -o complexity -lm */

#include <stdio.h>
#include <stdlib.h>
#include <time.h>

/* --- O(n²): brute force pair sum --- */

long hasPairSumBrute(int arr[], int length, int target, int *found) {
    long operations = 0;
    *found = 0;

    for (int i = 0; i < length - 1; i++) {
        for (int j = i + 1; j < length; j++) {
            operations++;
            if (arr[i] + arr[j] == target) {
                *found = 1;
                return operations;
            }
        }
    }
    return operations;
}

/* --- O(n): using a simple hash (mark seen values) --- */
/* We'll use a basic boolean array as a "set" for non-negative values */

long hasPairSumLinear(int arr[], int length, int target, int *found) {
    long operations = 0;
    *found = 0;

    /* Allocate a "seen" array — works when values are in a known range */
    int maxVal = 0;
    for (int i = 0; i < length; i++) {
        if (arr[i] > maxVal) maxVal = arr[i];
    }

    int *seen = calloc(maxVal + 1, sizeof(int));   /* all zeros */

    for (int i = 0; i < length; i++) {
        operations++;
        int complement = target - arr[i];
        if (complement >= 0 && complement <= maxVal && seen[complement]) {
            *found = 1;
            free(seen);
            return operations;
        }
        seen[arr[i]] = 1;
    }

    free(seen);
    return operations;
}

/* --- O(1) examples --- */

int getElement(int arr[], int index) {
    return arr[index];
}

int isEven(int n) {
    return n % 2 == 0;
}

/* --- O(n) examples --- */

int sumAll(int arr[], int length) {
    int total = 0;
    for (int i = 0; i < length; i++) {
        total += arr[i];
    }
    return total;
}

int findMin(int arr[], int length) {
    int min = arr[0];
    for (int i = 1; i < length; i++) {
        if (arr[i] < min) min = arr[i];
    }
    return min;
}

int countOccurrences(int arr[], int length, int target) {
    int count = 0;
    for (int i = 0; i < length; i++) {
        if (arr[i] == target) count++;
    }
    return count;
}

/* --- O(n²) example --- */

int bubbleSort(int arr[], int length) {
    int swaps = 0;
    for (int i = 0; i < length - 1; i++) {
        for (int j = 0; j < length - 1 - i; j++) {
            if (arr[j] > arr[j + 1]) {
                int temp = arr[j];
                arr[j] = arr[j + 1];
                arr[j + 1] = temp;
                swaps++;
            }
        }
    }
    return swaps;
}

void printArray(int arr[], int length) {
    printf("[");
    for (int i = 0; i < length; i++) {
        printf("%d", arr[i]);
        if (i < length - 1) printf(", ");
    }
    printf("]");
}

int main(void) {
    /* --- Pair sum comparison --- */
    printf("=== Pair Sum: O(n²) vs O(n) ===\n");
    printf("(Target = -1, forces worst case)\n\n");
    printf("%6s | %12s | %12s | Ratio\n", "Size", "O(n²) ops", "O(n) ops");
    printf("-------|--------------|--------------|------\n");

    int sizes[] = {10, 100, 1000, 5000};

    for (int s = 0; s < 4; s++) {
        int size = sizes[s];
        int *arr = malloc(size * sizeof(int));
        for (int i = 0; i < size; i++) arr[i] = i * 2;

        int found1, found2;
        long bruteOps = hasPairSumBrute(arr, size, -1, &found1);
        long linearOps = hasPairSumLinear(arr, size, -1, &found2);

        long ratio = linearOps > 0 ? bruteOps / linearOps : 0;
        printf("%6d | %12ld | %12ld | %4ldx\n", size, bruteOps, linearOps, ratio);

        free(arr);
    }

    /* --- O(1) examples --- */
    printf("\n=== O(1) — Constant Time ===\n");
    int bigArr[5] = {10, 20, 30, 40, 50};
    printf("Element at index 3: %d\n", getElement(bigArr, 3));
    printf("Is 42 even? %d\n", isEven(42));

    /* --- O(n) examples --- */
    printf("\n=== O(n) — Linear Time ===\n");
    int sample[] = {4, 2, 7, 2, 9, 2, 1};
    int sampleLen = 7;
    printf("Sum: %d\n", sumAll(sample, sampleLen));
    printf("Min: %d\n", findMin(sample, sampleLen));
    printf("Count of 2: %d\n", countOccurrences(sample, sampleLen, 2));

    /* --- O(n²) example --- */
    printf("\n=== O(n²) — Quadratic Time ===\n");
    int unsorted[] = {64, 34, 25, 12, 22, 11, 90};
    int unsortedLen = 7;
    printf("Before sort: ");
    printArray(unsorted, unsortedLen);
    printf("\n");

    int swaps = bubbleSort(unsorted, unsortedLen);
    printf("After sort:  ");
    printArray(unsorted, unsortedLen);
    printf(" (%d swaps)\n", swaps);

    /* --- Scale visualization --- */
    printf("\n=== If each operation = 1 microsecond ===\n");
    long nValues[] = {100, 10000, 1000000};
    for (int i = 0; i < 3; i++) {
        long n = nValues[i];
        printf("\nn = %ld:\n", n);
        printf("  O(1)  = 1 microsecond\n");
        printf("  O(n)  = %ld microseconds\n", n);
        printf("  O(n²) = %ld microseconds", n * n);

        /* Convert to human-readable time */
        double seconds = (double)(n * n) / 1000000.0;
        if (seconds < 1.0)
            printf(" (%.1f ms)\n", seconds * 1000);
        else if (seconds < 60.0)
            printf(" (%.1f seconds)\n", seconds);
        else if (seconds < 3600.0)
            printf(" (%.1f minutes)\n", seconds / 60.0);
        else
            printf(" (%.1f days)\n", seconds / 86400.0);
    }

    return 0;
}
```

## Explanation

### The pair-sum problem demonstrates why complexity matters

Both solutions give the correct answer. But the O(n) solution uses a clever insight: instead of checking every pair, it remembers what it's seen and checks if the missing piece exists.

This is a pattern you'll see repeatedly in DSA: **trading space for time**. The set uses extra memory to avoid extra comparisons. We'll formalize this tradeoff in the next tutorial on space complexity.

### How to recognize each complexity

**O(1) — Constant:** No loops that depend on input size. Direct calculation or lookup.
```javascript
return arr[0];                    // always 1 step
return arr[arr.length - 1];       // always 1 step
return n % 2 === 0;               // always 1 step
```

**O(n) — Linear:** One loop through the input.
```javascript
for (const x of arr) { ... }     // touches each element once
```

**O(n²) — Quadratic:** Two nested loops, both depending on input size.
```javascript
for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++)  // n × n iterations
        { ... }
```

### The scale makes it real

If each operation takes 1 microsecond:

| n | O(1) | O(n) | O(n²) |
|---|------|------|-------|
| 100 | 1μs | 100μs | 10ms |
| 10,000 | 1μs | 10ms | 1.7 minutes |
| 1,000,000 | 1μs | 1 second | **11.6 days** |

At n = 1 million, the O(n²) algorithm takes nearly 12 days. The O(n) algorithm takes 1 second. Same problem, same correct answer, astronomical difference in time.

### Not every problem can be solved in O(1)

Finding a pair that sums to a target *requires* looking at the data. You can't know the answer without examining elements. The question is: how many elements do you need to examine?

- O(n²) examines every *pair* — wasteful
- O(n) examines each element *once* — optimal for this problem

Some problems genuinely require O(n²) or worse. The art of algorithms is finding the best possible complexity for each problem.

## Caution

**"I'll just use the O(n²) version since it's simpler."** For learning, yes — start simple. But in practice, the simple version can be unusably slow. The pair-sum O(n²) approach fails for 100,000 elements. The O(n) approach handles it in milliseconds. Always consider: how big will my data get?

**"The O(n) pair-sum uses a Set — that's cheating."** It's not cheating — it's the fundamental technique of using the right data structure. A Set provides O(1) lookup, which is what makes the overall algorithm O(n). We'll build our own hash-based set in Phase 12.

**"What about O(n log n)?"** That's between O(n) and O(n²). You'll see it when we learn merge sort and quicksort in Phase 11. For the pair-sum problem, sorting the array first gives an O(n log n) solution — better than O(n²) but not as good as the set approach.

## Tips

- **When you see nested loops, think "can I avoid the inner loop?"** The answer is often yes, using a set, hash map, or sorted data.
- **Build intuition by counting.** Before analyzing Big-O formally, just count operations for n=10 and n=100. If the count goes from 100 to 10,000, that's quadratic.
- **The examples in this tutorial will return.** Pair-sum appears in Phase 12 (hash tables). Bubble sort appears in Phase 07 (sorting). Reverse appears in Phase 09 (linked lists). Each time, we'll deepen the understanding.
- Next: space complexity — because time isn't the only resource algorithms consume.

## Practice Exercises

**Exercise 1 — Classify these algorithms**
Determine the Big-O of each:
a) Check if a number is in an array → `?`
b) Check if an array is a palindrome (reads same forward and backward) → `?`
c) Print all triplets (i, j, k) from an array → `?`
d) Get the middle element of an array → `?`

**Exercise 2 — Improve the complexity**
This function finds the most frequent element in an array using O(n²) time. Rewrite it to use O(n) time with a frequency counter (object/map in JS, or an auxiliary array in C for known value ranges).

```javascript
function mostFrequent(arr) {
    let maxCount = 0;
    let maxItem = arr[0];
    for (let i = 0; i < arr.length; i++) {
        let count = 0;
        for (let j = 0; j < arr.length; j++) {
            if (arr[j] === arr[i]) count++;
        }
        if (count > maxCount) {
            maxCount = count;
            maxItem = arr[i];
        }
    }
    return maxItem;
}
```

**Exercise 3 — Measure it yourself**
Write a program that times an O(n) operation and an O(n²) operation for n = 100, 1000, 10000, 50000. Plot the results (on paper or in a spreadsheet). Does the quadratic growth curve become obvious visually? Implement in either JS or C99.
