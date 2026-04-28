---
id: recursion-on-arrays
phase: 8
phase_title: Recursion
sequence: 3
title: Recursion on Arrays — Sum, Max, Reverse
hints:
  - The recursive pattern for arrays — process one element, recurse on the rest
  - Most array recursion uses either shrinking indices or shrinking subarrays to make the problem smaller
---

## Description

You already know how to traverse arrays with loops. Now let's do it recursively. The pattern is simple:

1. **Base case:** empty array (or single element)
2. **Recursive case:** process one element, then recurse on the rest

This "process one, recurse on rest" pattern is the array equivalent of `n → n-1` for numbers. Instead of making `n` smaller, we make the array shorter.

There are two common ways to "shrink" an array recursively:

**Approach 1: Pass start/end indices**
```
FUNCTION sum(array, index)
    IF index = length(array)      // Base: past the end
        RETURN 0
    RETURN array[index] + sum(array, index + 1)
```

**Approach 2: First element + rest**
```
FUNCTION sum(array)
    IF length(array) = 0          // Base: empty
        RETURN 0
    RETURN array[0] + sum(rest(array))    // rest = everything except first
```

Approach 1 is better in practice (no copying), but Approach 2 is cleaner conceptually. In C, we'll always use indices since there's no easy "rest of array."

## Pseudocode

### Sum of array

```
FUNCTION arraySum(array, index)
    IF index = length(array)
        RETURN 0
    RETURN array[index] + arraySum(array, index + 1)
```

Trace of `arraySum([3, 7, 2, 5], 0)`:
```
arraySum([3,7,2,5], 0) = 3 + arraySum([3,7,2,5], 1)
                       = 3 + (7 + arraySum([3,7,2,5], 2))
                       = 3 + (7 + (2 + arraySum([3,7,2,5], 3)))
                       = 3 + (7 + (2 + (5 + arraySum([3,7,2,5], 4))))
                       = 3 + (7 + (2 + (5 + 0)))    ← base case
                       = 3 + (7 + (2 + 5))
                       = 3 + (7 + 7)
                       = 3 + 14
                       = 17
```

### Maximum of array

```
FUNCTION arrayMax(array, index)
    IF index = length(array) - 1         // Last element — it's the max of itself
        RETURN array[index]
    SET restMax ← arrayMax(array, index + 1)
    IF array[index] > restMax
        RETURN array[index]
    ELSE
        RETURN restMax
```

### Reverse an array (in-place)

```
FUNCTION arrayReverse(array, left, right)
    IF left ≥ right                      // Base case: pointers met or crossed
        RETURN
    SWAP array[left] AND array[right]
    CALL arrayReverse(array, left + 1, right - 1)
```

This is the two-pointer technique from Phase 04 — but recursive! Each call swaps the outer pair and recurses on the inner portion.

### Check if array is sorted

```
FUNCTION isSorted(array, index)
    IF index ≥ length(array) - 1         // Base: reached last element
        RETURN true
    IF array[index] > array[index + 1]   // Out of order
        RETURN false
    RETURN isSorted(array, index + 1)    // Check the rest
```

### Count occurrences

```
FUNCTION countOccurrences(array, index, target)
    IF index = length(array)
        RETURN 0
    SET count ← countOccurrences(array, index + 1, target)
    IF array[index] = target
        RETURN 1 + count
    ELSE
        RETURN count
```

## JavaScript Implementation

```javascript
// recursion-on-arrays.js

// === ARRAY SUM ===

function arraySum(arr, i = 0) {
    if (i === arr.length) return 0;
    return arr[i] + arraySum(arr, i + 1);
}

console.log("=== Array sum ===");
console.log(`sum([3, 7, 2, 5])    = ${arraySum([3, 7, 2, 5])}`);
console.log(`sum([10])            = ${arraySum([10])}`);
console.log(`sum([])              = ${arraySum([])}`);
console.log(`sum([1, 2, 3, 4, 5]) = ${arraySum([1, 2, 3, 4, 5])}`);

// === ARRAY SUM WITH TRACE ===

function arraySumTrace(arr, i = 0, depth = 0) {
    const indent = "  ".repeat(depth);
    console.log(`${indent}arraySum(arr, ${i})`);

    if (i === arr.length) {
        console.log(`${indent}  base case → 0`);
        return 0;
    }

    const rest = arraySumTrace(arr, i + 1, depth + 1);
    const result = arr[i] + rest;
    console.log(`${indent}  ${arr[i]} + ${rest} = ${result}`);
    return result;
}

console.log("\n=== Sum traced ===");
arraySumTrace([3, 7, 2, 5]);

// === ARRAY MAX ===

function arrayMax(arr, i = 0) {
    if (i === arr.length - 1) return arr[i];

    const restMax = arrayMax(arr, i + 1);
    return arr[i] > restMax ? arr[i] : restMax;
}

console.log("\n=== Array max ===");
console.log(`max([3, 7, 2, 5])     = ${arrayMax([3, 7, 2, 5])}`);
console.log(`max([42])             = ${arrayMax([42])}`);
console.log(`max([1, 9, 3, 7, 5])  = ${arrayMax([1, 9, 3, 7, 5])}`);
console.log(`max([-3, -1, -7, -2]) = ${arrayMax([-3, -1, -7, -2])}`);

// === ARRAY REVERSE (IN-PLACE) ===

function arrayReverse(arr, left = 0, right = arr.length - 1) {
    if (left >= right) return;

    const temp = arr[left];
    arr[left] = arr[right];
    arr[right] = temp;

    arrayReverse(arr, left + 1, right - 1);
}

console.log("\n=== Array reverse ===");

let a1 = [1, 2, 3, 4, 5];
console.log(`Before: [${a1}]`);
arrayReverse(a1);
console.log(`After:  [${a1}]`);

let a2 = [10, 20, 30];
arrayReverse(a2);
console.log(`[10, 20, 30] → [${a2}]`);

let a3 = [42];
arrayReverse(a3);
console.log(`[42] → [${a3}]`);

// === IS SORTED ===

function isSorted(arr, i = 0) {
    if (i >= arr.length - 1) return true;
    if (arr[i] > arr[i + 1]) return false;
    return isSorted(arr, i + 1);
}

console.log("\n=== Is sorted ===");
console.log(`[1, 2, 3, 4, 5] sorted? ${isSorted([1, 2, 3, 4, 5])}`);
console.log(`[1, 3, 2, 4, 5] sorted? ${isSorted([1, 3, 2, 4, 5])}`);
console.log(`[5, 4, 3, 2, 1] sorted? ${isSorted([5, 4, 3, 2, 1])}`);
console.log(`[42]            sorted? ${isSorted([42])}`);
console.log(`[]              sorted? ${isSorted([])}`);

// === COUNT OCCURRENCES ===

function countOccurrences(arr, target, i = 0) {
    if (i === arr.length) return 0;
    const rest = countOccurrences(arr, target, i + 1);
    return (arr[i] === target ? 1 : 0) + rest;
}

console.log("\n=== Count occurrences ===");
console.log(`count([1,3,5,3,3,7], 3) = ${countOccurrences([1, 3, 5, 3, 3, 7], 3)}`);
console.log(`count([1,3,5,3,3,7], 9) = ${countOccurrences([1, 3, 5, 3, 3, 7], 9)}`);
console.log(`count([5,5,5,5,5], 5)   = ${countOccurrences([5, 5, 5, 5, 5], 5)}`);

// === RECURSIVE LINEAR SEARCH ===

function linearSearch(arr, target, i = 0) {
    if (i === arr.length) return -1;       // Not found
    if (arr[i] === target) return i;       // Found
    return linearSearch(arr, target, i + 1);
}

console.log("\n=== Recursive linear search ===");
console.log(`search([10,20,30,40], 30) = index ${linearSearch([10, 20, 30, 40], 30)}`);
console.log(`search([10,20,30,40], 50) = index ${linearSearch([10, 20, 30, 40], 50)}`);

// === RECURSIVE BINARY SEARCH ===

function binarySearch(arr, target, low = 0, high = arr.length - 1) {
    if (low > high) return -1;

    const mid = low + Math.floor((high - low) / 2);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) return binarySearch(arr, target, mid + 1, high);
    return binarySearch(arr, target, low, mid - 1);
}

console.log("\n=== Recursive binary search ===");
const sorted = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91];
console.log(`search(sorted, 23)  = index ${binarySearch(sorted, 23)}`);
console.log(`search(sorted, 100) = index ${binarySearch(sorted, 100)}`);

// === DEPTH COMPARISON ===

console.log("\n=== Stack depth comparison ===");
console.log("Linear search for last element in n-element array: depth = n");
console.log("Binary search for any element in n-element array: depth = log₂(n)");
console.log("n=1000: linear depth=1000, binary depth≈10");
console.log("n=1000000: linear depth=1000000 (overflow!), binary depth≈20");
```

## C99 Implementation

```c
/* recursion-on-arrays.c */
/* Compile: gcc -std=c99 -Wall recursion-on-arrays.c -o recursion-on-arrays */

#include <stdio.h>

void printArray(int arr[], int length) {
    printf("[");
    for (int i = 0; i < length; i++) {
        printf("%d", arr[i]);
        if (i < length - 1) printf(", ");
    }
    printf("]");
}

/* === ARRAY SUM === */

int arraySum(int arr[], int length, int i) {
    if (i == length) return 0;
    return arr[i] + arraySum(arr, length, i + 1);
}

/* === ARRAY SUM WITH TRACE === */

int arraySumTrace(int arr[], int length, int i, int depth) {
    for (int d = 0; d < depth; d++) printf("  ");
    printf("arraySum(arr, %d)\n", i);

    if (i == length) {
        for (int d = 0; d < depth; d++) printf("  ");
        printf("  base case -> 0\n");
        return 0;
    }

    int rest = arraySumTrace(arr, length, i + 1, depth + 1);
    int result = arr[i] + rest;
    for (int d = 0; d < depth; d++) printf("  ");
    printf("  %d + %d = %d\n", arr[i], rest, result);
    return result;
}

/* === ARRAY MAX === */

int arrayMax(int arr[], int length, int i) {
    if (i == length - 1) return arr[i];

    int restMax = arrayMax(arr, length, i + 1);
    return arr[i] > restMax ? arr[i] : restMax;
}

/* === ARRAY REVERSE (IN-PLACE) === */

void arrayReverse(int arr[], int left, int right) {
    if (left >= right) return;

    int temp = arr[left];
    arr[left] = arr[right];
    arr[right] = temp;

    arrayReverse(arr, left + 1, right - 1);
}

/* === IS SORTED === */

int isSorted(int arr[], int length, int i) {
    if (i >= length - 1) return 1;
    if (arr[i] > arr[i + 1]) return 0;
    return isSorted(arr, length, i + 1);
}

/* === COUNT OCCURRENCES === */

int countOccurrences(int arr[], int length, int target, int i) {
    if (i == length) return 0;
    int rest = countOccurrences(arr, length, target, i + 1);
    return (arr[i] == target ? 1 : 0) + rest;
}

/* === RECURSIVE LINEAR SEARCH === */

int linearSearch(int arr[], int length, int target, int i) {
    if (i == length) return -1;
    if (arr[i] == target) return i;
    return linearSearch(arr, length, target, i + 1);
}

/* === RECURSIVE BINARY SEARCH === */

int binarySearch(int arr[], int target, int low, int high) {
    if (low > high) return -1;

    int mid = low + (high - low) / 2;
    if (arr[mid] == target) return mid;
    if (arr[mid] < target) return binarySearch(arr, target, mid + 1, high);
    return binarySearch(arr, target, low, mid - 1);
}

int main(void) {
    /* Array sum */
    printf("=== Array sum ===\n");
    int a1[] = {3, 7, 2, 5};
    printf("sum([3, 7, 2, 5])    = %d\n", arraySum(a1, 4, 0));

    int a2[] = {10};
    printf("sum([10])            = %d\n", arraySum(a2, 1, 0));

    printf("sum([])              = %d\n", arraySum(a1, 0, 0));

    int a3[] = {1, 2, 3, 4, 5};
    printf("sum([1, 2, 3, 4, 5]) = %d\n", arraySum(a3, 5, 0));

    /* Sum traced */
    printf("\n=== Sum traced ===\n");
    arraySumTrace(a1, 4, 0, 0);

    /* Array max */
    printf("\n=== Array max ===\n");
    printf("max([3, 7, 2, 5])     = %d\n", arrayMax(a1, 4, 0));

    int a4[] = {42};
    printf("max([42])             = %d\n", arrayMax(a4, 1, 0));

    int a5[] = {1, 9, 3, 7, 5};
    printf("max([1, 9, 3, 7, 5])  = %d\n", arrayMax(a5, 5, 0));

    int a6[] = {-3, -1, -7, -2};
    printf("max([-3, -1, -7, -2]) = %d\n", arrayMax(a6, 4, 0));

    /* Array reverse */
    printf("\n=== Array reverse ===\n");
    int r1[] = {1, 2, 3, 4, 5};
    printf("Before: "); printArray(r1, 5); printf("\n");
    arrayReverse(r1, 0, 4);
    printf("After:  "); printArray(r1, 5); printf("\n");

    int r2[] = {10, 20, 30};
    arrayReverse(r2, 0, 2);
    printf("[10, 20, 30] -> "); printArray(r2, 3); printf("\n");

    /* Is sorted */
    printf("\n=== Is sorted ===\n");
    int s1[] = {1, 2, 3, 4, 5};
    printf("[1, 2, 3, 4, 5] sorted? %s\n", isSorted(s1, 5, 0) ? "true" : "false");

    int s2[] = {1, 3, 2, 4, 5};
    printf("[1, 3, 2, 4, 5] sorted? %s\n", isSorted(s2, 5, 0) ? "true" : "false");

    int s3[] = {5, 4, 3, 2, 1};
    printf("[5, 4, 3, 2, 1] sorted? %s\n", isSorted(s3, 5, 0) ? "true" : "false");

    /* Count occurrences */
    printf("\n=== Count occurrences ===\n");
    int c1[] = {1, 3, 5, 3, 3, 7};
    printf("count([1,3,5,3,3,7], 3) = %d\n", countOccurrences(c1, 6, 3, 0));
    printf("count([1,3,5,3,3,7], 9) = %d\n", countOccurrences(c1, 6, 9, 0));

    /* Recursive linear search */
    printf("\n=== Recursive linear search ===\n");
    int l1[] = {10, 20, 30, 40};
    printf("search([10,20,30,40], 30) = index %d\n", linearSearch(l1, 4, 30, 0));
    printf("search([10,20,30,40], 50) = index %d\n", linearSearch(l1, 4, 50, 0));

    /* Recursive binary search */
    printf("\n=== Recursive binary search ===\n");
    int b1[] = {2, 5, 8, 12, 16, 23, 38, 56, 72, 91};
    printf("search(sorted, 23)  = index %d\n", binarySearch(b1, 23, 0, 9));
    printf("search(sorted, 100) = index %d\n", binarySearch(b1, 100, 0, 9));

    /* Depth comparison */
    printf("\n=== Stack depth comparison ===\n");
    printf("Linear search: depth = n (one call per element)\n");
    printf("Binary search: depth = log2(n) (halve each call)\n");
    printf("n=1000: linear=1000, binary~10\n");
    printf("n=1000000: linear=1000000 (overflow!), binary~20\n");

    return 0;
}
```

## Explanation

### The recursive pattern for arrays

Every recursive array function follows the same skeleton:

```
FUNCTION process(array, index)
    IF index reaches boundary → RETURN base value
    DO something with array[index]
    COMBINE with process(array, index + 1)
```

| Operation | Base value | Combine |
|-----------|-----------|---------|
| Sum | 0 | `arr[i] + recurse` |
| Max | `arr[last]` | `max(arr[i], recurse)` |
| Count | 0 | `(match ? 1 : 0) + recurse` |
| Search | -1 (not found) | `found ? i : recurse` |
| Is sorted | true | `in_order ? recurse : false` |

### Reverse uses a different pattern

Reverse doesn't process "one element then the rest." It uses two pointers that move inward — exactly like the iterative two-pointer approach from Phase 04, but expressed recursively:

```
[1, 2, 3, 4, 5]    left=0, right=4 → swap → [5, 2, 3, 4, 1]
[5, 2, 3, 4, 1]    left=1, right=3 → swap → [5, 4, 3, 2, 1]
[5, 4, 3, 2, 1]    left=2, right=2 → done (base case)
```

Stack depth is O(n/2) = O(n), same as the linear patterns.

### Binary search is naturally recursive

Binary search from Phase 04 maps perfectly to recursion:
- **Base case:** `low > high` → not found
- **Recursive case:** check middle, then recurse on left or right half

The recursive version is arguably clearer than the iterative version because it mirrors the definition directly. And the stack depth is only O(log n) — even for a million elements, only ~20 recursive calls.

### When to use recursive vs iterative array processing

For simple linear traversals (sum, max, search), the iterative version is better:
- No stack overhead
- No risk of stack overflow for large arrays
- Usually simpler code

But recursion shines when the problem has **recursive structure** — when it naturally breaks into smaller subproblems. Binary search is a great example. Merge sort and quicksort (Phase 11) are even better ones.

## Caution

**"My recursive sum overflows the stack on large arrays."** Linear array recursion has depth O(n). An array of 100,000 elements needs 100,000 stack frames. That will likely crash. For linear traversals, prefer loops.

**"arrayMax crashes on an empty array."** Our base case is "last element," which doesn't exist for an empty array. You'd need to either require non-empty input or handle the empty case separately.

**"The recursive binary search returns a different index than the iterative one."** They should return the same result. If they differ, check your midpoint calculation and the `low`/`high` adjustments — off-by-one errors are common.

## Tips

- **Most array recursion is linear recursion** — one recursive call, O(n) depth, O(n) time. It's doing the same work as a `for` loop, just with stack frames instead of a loop variable.
- **Binary search is O(log n) recursion** — each call halves the problem, so only O(log n) stack frames. This is the power of divide-and-conquer.
- **For the canvas visualization:** show the array with a pointer at the current index advancing with each recursive call. For reverse, show two pointers closing in.
- Next: recursion vs iteration — a systematic comparison of when to use each.

## Practice Exercises

**Exercise 1 — Recursive minimum**
Write `arrayMin(arr, i)` that finds the minimum element recursively. Test with arrays containing negative numbers. Implement in both languages.

**Exercise 2 — Recursive includes (any/all)**
Write `arrayAny(arr, i, target)` that returns true if any element equals the target, and `arrayAll(arr, i, target)` that returns true if all elements equal the target. Both should short-circuit (return early when the answer is known). Implement in both languages.

**Exercise 3 — Recursive filter**
Write `filterPositive(arr, i)` that returns a new array containing only the positive numbers from the original array. In JavaScript, return a new array. In C, write the results into an output array and return the count. Test with `[-3, 5, -1, 8, 0, -2, 7]`. Implement in both languages.
