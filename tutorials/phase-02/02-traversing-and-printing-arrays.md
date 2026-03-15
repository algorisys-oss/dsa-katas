---
id: traversing-and-printing-arrays
phase: 2
phase_title: Arrays and Complexity
sequence: 2
title: Traversing and Printing Arrays
hints:
  - Traversal means visiting every element exactly once — it's the most basic array operation
  - Most array algorithms are variations of traversal with different actions per element
---

## Description

**Traversal** means visiting every element in an array, one at a time, from start to end (or end to start). It sounds simple because it is — but almost every array algorithm is built on traversal.

Think about it: `findLargest`, `sumArray`, `countEvens`, `hasNegative` — every function we've written that processes an array does the same thing at its core: walk through each element and do something with it. The "something" changes, but the walk is always the same.

In this tutorial, we'll master the traversal itself and see how different "somethings" produce different results from the same walk.

### Forward vs backward

Most traversals go forward — index 0 to `length - 1`. But sometimes you need to go backward — `length - 1` down to 0. The direction matters when:
- You're printing in reverse order
- You're deleting elements while traversing (next tutorial)
- You're comparing an element to the one before it

### Processing patterns during traversal

We named these in Phase 00. Now let's see them all applied to arrays in real code:

| Pattern | What it does | Starting value |
|---------|-------------|----------------|
| Accumulate | Build up a result (sum, product, string) | 0 or empty |
| Count | Count elements matching a condition | 0 |
| Find | Locate a specific element | -1 (not found) |
| Filter | Collect elements matching a condition | empty array |
| Transform | Create a new array with modified elements | empty array |
| Check | Verify a property of all/any elements | true or false |

## Pseudocode

```
// Forward traversal — visit each element
FUNCTION printAll(numbers)
    FOR i ← 0 TO length(numbers) - 1
        PRINT "Index " + i + ": " + numbers[i]

// Backward traversal — visit each element in reverse
FUNCTION printReverse(numbers)
    FOR i ← length(numbers) - 1 DOWN TO 0
        PRINT numbers[i]

// Filter — collect elements matching a condition
FUNCTION filterPositive(numbers)
    SET result ← empty array
    FOR EACH num IN numbers
        IF num > 0
            APPEND num TO result
    RETURN result

// Transform — create a new array with doubled values
FUNCTION doubleAll(numbers)
    SET result ← empty array
    FOR EACH num IN numbers
        APPEND (num * 2) TO result
    RETURN result

// Check — are all elements positive?
FUNCTION allPositive(numbers)
    FOR EACH num IN numbers
        IF num ≤ 0
            RETURN false       // found a non-positive, done
    RETURN true                // survived the whole loop
```

## JavaScript Implementation

```javascript
// traversal.js — array traversal patterns in JavaScript

const numbers = [4, -2, 7, 0, 3, -1, 8, 5];

// --- FORWARD TRAVERSAL ---

function printAll(arr) {
    for (let i = 0; i < arr.length; i++) {
        console.log(`  [${i}]: ${arr[i]}`);
    }
}

console.log("=== Forward traversal ===");
printAll(numbers);

// --- BACKWARD TRAVERSAL ---

function printReverse(arr) {
    for (let i = arr.length - 1; i >= 0; i--) {
        console.log(`  [${i}]: ${arr[i]}`);
    }
}

console.log("\n=== Backward traversal ===");
printReverse(numbers);

// --- ACCUMULATE: sum and product ---

function sum(arr) {
    let total = 0;
    for (const num of arr) {
        total += num;
    }
    return total;
}

function product(arr) {
    let result = 1;           // multiplicative identity, not 0!
    for (const num of arr) {
        result *= num;
    }
    return result;
}

console.log("\n=== Accumulate ===");
console.log("Sum:", sum(numbers));                    // 24
console.log("Product:", product([2, 3, 4]));          // 24

// --- COUNT: count positives, negatives, zeros ---

function countBySign(arr) {
    let positive = 0;
    let negative = 0;
    let zero = 0;

    for (const num of arr) {
        if (num > 0) positive++;
        else if (num < 0) negative++;
        else zero++;
    }

    return { positive, negative, zero };
}

console.log("\n=== Count ===");
console.log("By sign:", countBySign(numbers));
// { positive: 4, negative: 2, zero: 1 }... wait, let's count: 4,7,3,8,5=5 positive, -2,-1=2 negative, 0=1 zero
// Actually: 4, 7, 3, 8, 5 are positive (5), -2, -1 are negative (2), 0 is zero (1)

// --- FIND: first element matching a condition ---

function findIndex(arr, target) {
    for (let i = 0; i < arr.length; i++) {
        if (arr[i] === target) {
            return i;           // early termination
        }
    }
    return -1;
}

console.log("\n=== Find ===");
console.log("Find 7:", findIndex(numbers, 7));     // 2
console.log("Find 99:", findIndex(numbers, 99));   // -1

// --- FILTER: collect matching elements ---

function filterPositive(arr) {
    const result = [];
    for (const num of arr) {
        if (num > 0) {
            result.push(num);
        }
    }
    return result;
}

console.log("\n=== Filter ===");
console.log("Positives:", filterPositive(numbers));   // [4, 7, 3, 8, 5]

// --- TRANSFORM: create a new array ---

function doubleAll(arr) {
    const result = [];
    for (const num of arr) {
        result.push(num * 2);
    }
    return result;
}

console.log("\n=== Transform ===");
console.log("Doubled:", doubleAll(numbers));
// [8, -4, 14, 0, 6, -2, 16, 10]

// --- CHECK: verify a property ---

function allPositive(arr) {
    for (const num of arr) {
        if (num <= 0) return false;
    }
    return true;
}

function anyNegative(arr) {
    for (const num of arr) {
        if (num < 0) return true;
    }
    return false;
}

console.log("\n=== Check ===");
console.log("All positive?", allPositive(numbers));        // false
console.log("All positive?", allPositive([1, 2, 3]));      // true
console.log("Any negative?", anyNegative(numbers));        // true
console.log("Any negative?", anyNegative([1, 2, 3]));      // false

// --- COMBINING PATTERNS: statistics in one pass ---

function statistics(arr) {
    if (arr.length === 0) return null;

    let min = arr[0];
    let max = arr[0];
    let sum = 0;

    for (const num of arr) {
        if (num < min) min = num;
        if (num > max) max = num;
        sum += num;
    }

    return {
        min,
        max,
        sum,
        average: sum / arr.length,
        range: max - min
    };
}

console.log("\n=== Combined: statistics ===");
console.log(statistics(numbers));

// Expected output:
// === Forward traversal ===
//   [0]: 4
//   [1]: -2
//   [2]: 7
//   [3]: 0
//   [4]: 3
//   [5]: -1
//   [6]: 8
//   [7]: 5
// === Backward traversal ===
//   [7]: 5
//   [6]: 8
//   [5]: -1
//   [4]: 3
//   [3]: 0
//   [2]: 7
//   [1]: -2
//   [0]: 4
// === Accumulate ===
// Sum: 24
// Product: 24
// === Count ===
// By sign: { positive: 5, negative: 2, zero: 1 }
// === Find ===
// Find 7: 2
// Find 99: -1
// === Filter ===
// Positives: [4, 7, 3, 8, 5]
// === Transform ===
// Doubled: [8, -4, 14, 0, 6, -2, 16, 10]
// === Check ===
// All positive? false
// All positive? true
// Any negative? true
// Any negative? false
// === Combined: statistics ===
// { min: -2, max: 8, sum: 24, average: 3, range: 10 }
```

## C99 Implementation

```c
/* traversal.c — array traversal patterns in C99 */
/* Compile: gcc -std=c99 -Wall traversal.c -o traversal */

#include <stdio.h>

/* --- PRINT HELPERS --- */

void printArray(int arr[], int length) {
    printf("[");
    for (int i = 0; i < length; i++) {
        printf("%d", arr[i]);
        if (i < length - 1) printf(", ");
    }
    printf("]\n");
}

/* --- FORWARD TRAVERSAL --- */

void printAll(int arr[], int length) {
    for (int i = 0; i < length; i++) {
        printf("  [%d]: %d\n", i, arr[i]);
    }
}

/* --- BACKWARD TRAVERSAL --- */

void printReverse(int arr[], int length) {
    for (int i = length - 1; i >= 0; i--) {
        printf("  [%d]: %d\n", i, arr[i]);
    }
}

/* --- ACCUMULATE --- */

int sum(int arr[], int length) {
    int total = 0;
    for (int i = 0; i < length; i++) {
        total += arr[i];
    }
    return total;
}

/* --- COUNT --- */

void countBySign(int arr[], int length, int *positive, int *negative, int *zero) {
    *positive = 0;
    *negative = 0;
    *zero = 0;
    for (int i = 0; i < length; i++) {
        if (arr[i] > 0) (*positive)++;
        else if (arr[i] < 0) (*negative)++;
        else (*zero)++;
    }
}

/* --- FIND --- */

int findIndex(int arr[], int length, int target) {
    for (int i = 0; i < length; i++) {
        if (arr[i] == target) {
            return i;
        }
    }
    return -1;
}

/* --- FILTER (returns count, fills result array) --- */

int filterPositive(int arr[], int length, int result[]) {
    int count = 0;
    for (int i = 0; i < length; i++) {
        if (arr[i] > 0) {
            result[count] = arr[i];
            count++;
        }
    }
    return count;    /* caller needs to know how many elements were written */
}

/* --- TRANSFORM (fills result array) --- */

void doubleAll(int arr[], int length, int result[]) {
    for (int i = 0; i < length; i++) {
        result[i] = arr[i] * 2;
    }
}

/* --- CHECK --- */

int allPositive(int arr[], int length) {
    for (int i = 0; i < length; i++) {
        if (arr[i] <= 0) return 0;   /* false */
    }
    return 1;   /* true */
}

int anyNegative(int arr[], int length) {
    for (int i = 0; i < length; i++) {
        if (arr[i] < 0) return 1;    /* true */
    }
    return 0;   /* false */
}

/* --- COMBINED STATISTICS --- */

void statistics(int arr[], int length) {
    if (length == 0) {
        printf("Empty array\n");
        return;
    }

    int min = arr[0];
    int max = arr[0];
    int total = 0;

    for (int i = 0; i < length; i++) {
        if (arr[i] < min) min = arr[i];
        if (arr[i] > max) max = arr[i];
        total += arr[i];
    }

    double avg = (double)total / length;

    printf("Min: %d, Max: %d, Sum: %d, Avg: %.2f, Range: %d\n",
           min, max, total, avg, max - min);
}

int main(void) {
    int numbers[] = {4, -2, 7, 0, 3, -1, 8, 5};
    int len = 8;

    printf("=== Forward traversal ===\n");
    printAll(numbers, len);

    printf("\n=== Backward traversal ===\n");
    printReverse(numbers, len);

    printf("\n=== Accumulate ===\n");
    printf("Sum: %d\n", sum(numbers, len));

    printf("\n=== Count ===\n");
    int pos, neg, zer;
    countBySign(numbers, len, &pos, &neg, &zer);
    printf("Positive: %d, Negative: %d, Zero: %d\n", pos, neg, zer);

    printf("\n=== Find ===\n");
    printf("Find 7: %d\n", findIndex(numbers, len, 7));
    printf("Find 99: %d\n", findIndex(numbers, len, 99));

    printf("\n=== Filter ===\n");
    int positives[8];
    int posCount = filterPositive(numbers, len, positives);
    printf("Positives: ");
    printArray(positives, posCount);

    printf("\n=== Transform ===\n");
    int doubled[8];
    doubleAll(numbers, len, doubled);
    printf("Doubled: ");
    printArray(doubled, len);

    printf("\n=== Check ===\n");
    printf("All positive? %d\n", allPositive(numbers, len));
    int allPos[] = {1, 2, 3};
    printf("All positive [1,2,3]? %d\n", allPositive(allPos, 3));
    printf("Any negative? %d\n", anyNegative(numbers, len));

    printf("\n=== Combined: statistics ===\n");
    statistics(numbers, len);

    return 0;
}

/* Expected output:
=== Forward traversal ===
  [0]: 4
  [1]: -2
  [2]: 7
  [3]: 0
  [4]: 3
  [5]: -1
  [6]: 8
  [7]: 5
=== Backward traversal ===
  [7]: 5
  [6]: 8
  ...
=== Accumulate ===
Sum: 24
=== Count ===
Positive: 5, Negative: 2, Zero: 1
=== Find ===
Find 7: 2
Find 99: -1
=== Filter ===
Positives: [4, 7, 3, 8, 5]
=== Transform ===
Doubled: [8, -4, 14, 0, 6, -2, 16, 10]
=== Check ===
All positive? 0
All positive [1,2,3]? 1
Any negative? 1
=== Combined: statistics ===
Min: -2, Max: 8, Sum: 24, Avg: 3.00, Range: 10
*/
```

## Explanation

### C's filter and transform patterns

In JavaScript, `filterPositive` creates and returns a new array. In C, you can't return a dynamically created array easily. Instead, the caller provides a result array, and the function fills it:

```c
int result[8];                                    // caller allocates
int count = filterPositive(numbers, 8, result);   // function fills
printArray(result, count);                        // caller uses count
```

This pattern — caller allocates, function fills, returns count — is standard C. You'll see it everywhere.

### Returning multiple values in C

`countBySign` needs to return three values (positive, negative, zero counts). C functions can only return one value. The workaround uses **pointers** — `int *positive` means "the address of an integer." The function writes to that address, and the caller sees the change:

```c
int pos, neg, zer;
countBySign(numbers, len, &pos, &neg, &zer);
// &pos means "address of pos" — the function writes to that address
```

We'll explain pointers fully in Phase 06. For now, just follow the pattern: `&variable` passes the address, `*variable` inside the function accesses the value at that address.

### One pass vs multiple passes

The `statistics` function finds min, max, sum, and average in a single traversal. We *could* write separate functions and call them each, but that means walking the array 4 times instead of 1. For 8 elements, it doesn't matter. For 10 million elements, it does. Combining work into one pass is an optimization you'll learn to appreciate as we study complexity.

### "all" vs "any" — the logic duality

```
allPositive:  return FALSE at the first non-positive  → survived the loop → TRUE
anyNegative:  return TRUE at the first negative        → survived the loop → FALSE
```

These are logical duals. "all X" is the same as "not any (not X)". Both use early termination — they stop as soon as the answer is determined.

## Caution

**"I modified the array while traversing it."** This can cause bugs. If you remove an element at index 2, what was at index 3 shifts to index 2, and your loop skips it. The next tutorial covers this in detail.

**"I forgot to pass the length in C."** The function has no way to know when to stop. It will read past the array into random memory. Always pass the length.

**"My filter result array isn't big enough."** In the worst case, every element passes the filter. So the result array must be at least as large as the input. In C, this means you need to allocate enough space upfront.

## Tips

- **Every array algorithm is a traversal with an action.** When you face a new problem, ask: "what do I do at each element?" The traversal structure is always the same.
- **Combine operations when you can.** If you need both min and max, find them in one loop, not two separate loops.
- **Use early termination for "find" and "check" patterns.** No point checking remaining elements once you've found your answer.
- Next: inserting and deleting elements — which reveals why arrays aren't perfect for everything.

## Practice Exercises

**Exercise 1 — Count words by length**
Given an array of strings (JS) or an array of string lengths (C), count how many are "short" (< 4 characters), "medium" (4-7), and "long" (8+). Use the count pattern. Implement in both languages.

**Exercise 2 — Running total**
Write a function that takes an array `[1, 3, 5, 2]` and returns a new array where each element is the sum of all elements up to that point: `[1, 4, 9, 11]`. This is called a **prefix sum** — it comes up again in advanced algorithms. Implement in both languages.

**Exercise 3 — Second largest**
Write a function that finds the second largest element in an array. Do it in a single pass using two tracker variables (`largest` and `secondLargest`). What should you initialize them to? What if the array has duplicates? Implement in both languages.
