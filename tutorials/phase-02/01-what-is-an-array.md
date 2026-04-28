---
id: what-is-an-array
phase: 2
phase_title: Arrays and Complexity
sequence: 1
title: What Is an Array
hints:
  - An array is a row of boxes side by side in memory, each with a number on it
  - Accessing any box by its number is instant — that's the superpower of arrays
---

## Description

You've already used arrays — we passed `[3, 7, 2, 9, 4]` to our `findLargest` function back in Phase 00. But we never stopped to ask: what *is* an array, and why is it the most fundamental data structure in computing?

An **array** is a collection of values stored in contiguous (side-by-side) memory locations. Each value has a numbered position called an **index**, starting from 0.

Picture a row of lockers in a hallway:

```
Index:    0       1       2       3       4
       ┌───────┬───────┬───────┬───────┬───────┐
       │  10   │  25   │   8   │  14   │  30   │
       └───────┴───────┴───────┴───────┴───────┘
```

Locker 0 holds 10. Locker 3 holds 14. You can go directly to any locker by its number — you don't need to walk past the others. This is the array's superpower: **random access**. Getting the value at any index takes the same amount of time, whether it's the first element or the millionth.

### Why contiguous memory matters

When you create an array of 5 integers, the computer reserves 5 slots of memory right next to each other. Because they're next to each other, the computer can calculate exactly where any element is:

```
Address of element[i] = starting address + (i × size of each element)
```

Element 0 is at the start. Element 3 is at start + (3 × 4 bytes) = start + 12 bytes. No searching needed — just arithmetic. This is why array access is so fast.

### Zero-based indexing

Arrays start at index 0, not 1. This confuses every beginner, but there's a reason: the index represents the **offset** from the beginning. The first element has an offset of 0 (it's at the start). The second element has an offset of 1 (one position from the start).

```
Element:    first   second   third   fourth   fifth
Index:        0       1        2       3        4
Offset:    +0      +1       +2      +3       +4
```

An array of `n` elements has indices from `0` to `n - 1`. This is why our loops always use `i < length`, not `i <= length`.

## Pseudocode

```
// Creating and accessing an array
ALGORITHM arrayBasics

STEPS:
  1. CREATE numbers ← [10, 25, 8, 14, 30]
  2. PRINT numbers[0]              // 10 — first element
  3. PRINT numbers[4]              // 30 — last element
  4. PRINT numbers[length(numbers) - 1]  // same: last element
  5. SET numbers[2] ← 99           // change element at index 2
  6. PRINT numbers                  // [10, 25, 99, 14, 30]

// Finding the length
  7. PRINT length(numbers)          // 5
```

Key operations:
- **Access** `numbers[i]` — get the value at index `i`
- **Modify** `numbers[i] ← value` — set the value at index `i`
- **Length** `length(numbers)` — how many elements

## JavaScript Implementation

```javascript
// arrays.js — creating and using arrays in JavaScript

// --- CREATING ARRAYS ---

const numbers = [10, 25, 8, 14, 30];
const names = ["Alice", "Bob", "Charlie"];
const mixed = [42, "hello", true, 3.14];    // JS allows mixed types (avoid this)
const empty = [];                            // empty array

console.log("=== Access ===");
console.log("numbers:", numbers);
console.log("First element:", numbers[0]);        // 10
console.log("Last element:", numbers[4]);          // 30
console.log("Last (dynamic):", numbers[numbers.length - 1]);  // 30
console.log("Length:", numbers.length);             // 5

// --- MODIFYING ELEMENTS ---

console.log("\n=== Modify ===");
console.log("Before:", [...numbers]);
numbers[2] = 99;                              // change index 2
console.log("After numbers[2] = 99:", [...numbers]);  // [10, 25, 99, 14, 30]

// --- OUT OF BOUNDS ---

console.log("\n=== Out of bounds ===");
console.log("numbers[10]:", numbers[10]);      // undefined (no crash, just undefined)
console.log("numbers[-1]:", numbers[-1]);       // undefined

// --- CREATING ARRAYS OF A SPECIFIC SIZE ---

const zeros = new Array(5).fill(0);            // [0, 0, 0, 0, 0]
console.log("Zeros:", zeros);

// --- ARRAY OF ARRAYS (2D) ---

const grid = [
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 9]
];
console.log("\n=== 2D array ===");
console.log("grid[0][0]:", grid[0][0]);        // 1
console.log("grid[1][2]:", grid[1][2]);        // 6
console.log("grid[2][1]:", grid[2][1]);        // 8

// --- USING OUR PHASE 01 PATTERNS ---

function printArray(arr) {
    let output = "[";
    for (let i = 0; i < arr.length; i++) {
        output += arr[i];
        if (i < arr.length - 1) output += ", ";
    }
    output += "]";
    console.log(output);
}

console.log("\n=== Print formatted ===");
printArray(numbers);           // [10, 25, 99, 14, 30]
printArray(empty);             // []
printArray([1]);               // [1]

// Expected output:
// === Access ===
// numbers: [10, 25, 8, 14, 30]
// First element: 10
// Last element: 30
// Last (dynamic): 30
// Length: 5
// === Modify ===
// Before: [10, 25, 8, 14, 30]
// After numbers[2] = 99: [10, 25, 99, 14, 30]
// === Out of bounds ===
// numbers[10]: undefined
// numbers[-1]: undefined
// Zeros: [0, 0, 0, 0, 0]
// === 2D array ===
// grid[0][0]: 1
// grid[1][2]: 6
// grid[2][1]: 8
// === Print formatted ===
// [10, 25, 99, 14, 30]
// []
// [1]
```

## C99 Implementation

```c
/* arrays.c — creating and using arrays in C99 */
/* Compile: gcc -std=c99 -Wall arrays.c -o arrays */

#include <stdio.h>

void printArray(int arr[], int length) {
    printf("[");
    for (int i = 0; i < length; i++) {
        printf("%d", arr[i]);
        if (i < length - 1) printf(", ");
    }
    printf("]\n");
}

int main(void) {
    /* --- CREATING ARRAYS --- */
    /* In C, you must declare the size or initialize with values */
    int numbers[] = {10, 25, 8, 14, 30};     /* size inferred: 5 */
    int length = sizeof(numbers) / sizeof(numbers[0]);  /* calculate length */

    printf("=== Access ===\n");
    printArray(numbers, length);
    printf("First element: %d\n", numbers[0]);         /* 10 */
    printf("Last element: %d\n", numbers[4]);           /* 30 */
    printf("Last (dynamic): %d\n", numbers[length - 1]); /* 30 */
    printf("Length: %d\n", length);                      /* 5 */

    /* --- MODIFYING ELEMENTS --- */
    printf("\n=== Modify ===\n");
    printf("Before: ");
    printArray(numbers, length);
    numbers[2] = 99;
    printf("After numbers[2] = 99: ");
    printArray(numbers, length);                /* [10, 25, 99, 14, 30] */

    /* --- OUT OF BOUNDS --- */
    /* WARNING: C does NOT check bounds. Accessing numbers[10] reads     */
    /* random memory. This is undefined behavior — it might crash,       */
    /* return garbage, or seem to work. NEVER do this intentionally.     */
    /* printf("numbers[10]: %d\n", numbers[10]);  <-- DANGEROUS! */

    /* --- CREATING ARRAYS OF A SPECIFIC SIZE --- */
    printf("\n=== Fixed-size arrays ===\n");
    int zeros[5] = {0};           /* all 5 elements initialized to 0 */
    printArray(zeros, 5);          /* [0, 0, 0, 0, 0] */

    int partial[5] = {1, 2};      /* remaining elements default to 0 */
    printArray(partial, 5);        /* [1, 2, 0, 0, 0] */

    /* --- 2D ARRAY --- */
    printf("\n=== 2D array ===\n");
    int grid[3][3] = {
        {1, 2, 3},
        {4, 5, 6},
        {7, 8, 9}
    };
    printf("grid[0][0]: %d\n", grid[0][0]);    /* 1 */
    printf("grid[1][2]: %d\n", grid[1][2]);    /* 6 */
    printf("grid[2][1]: %d\n", grid[2][1]);    /* 8 */

    /* --- KEY DIFFERENCE: FIXED SIZE --- */
    /* In C, array size is fixed at creation. You cannot add or remove   */
    /* elements. To "grow" an array, you need dynamic memory (malloc),   */
    /* which we'll cover in Phase 09 with linked lists.                  */

    /* This array has room for 10 ints, but we only use some of them */
    int buffer[10] = {0};
    int usedCount = 0;

    buffer[usedCount++] = 42;      /* buffer[0] = 42, usedCount = 1 */
    buffer[usedCount++] = 17;      /* buffer[1] = 17, usedCount = 2 */
    buffer[usedCount++] = 88;      /* buffer[2] = 88, usedCount = 3 */

    printf("\n=== Buffer pattern ===\n");
    printf("Used %d of %d slots: ", usedCount, 10);
    printArray(buffer, usedCount);  /* [42, 17, 88] */

    return 0;
}

/* Expected output:
=== Access ===
[10, 25, 8, 14, 30]
First element: 10
Last element: 30
Last (dynamic): 30
Length: 5
=== Modify ===
Before: [10, 25, 8, 14, 30]
After numbers[2] = 99: [10, 25, 99, 14, 30]
=== Fixed-size arrays ===
[0, 0, 0, 0, 0]
[1, 2, 0, 0, 0]
=== 2D array ===
grid[0][0]: 1
grid[1][2]: 6
grid[2][1]: 8
=== Buffer pattern ===
Used 3 of 10 slots: [42, 17, 88]
*/
```

## Explanation

### The critical differences

| Feature | JavaScript | C99 |
|---------|-----------|-----|
| Size | Dynamic — grows/shrinks automatically | Fixed at creation |
| Length | `arr.length` — built-in | Calculate with `sizeof` or track manually |
| Out of bounds | Returns `undefined` (no crash) | **Undefined behavior** — crashes, garbage, or silent corruption |
| Element types | Can mix types (but don't) | All elements must be the same type |
| Memory | Managed automatically | You manage it (for dynamic arrays) |

### sizeof trick in C

```c
int numbers[] = {10, 25, 8, 14, 30};
int length = sizeof(numbers) / sizeof(numbers[0]);
```

`sizeof(numbers)` gives the total bytes of the array (5 × 4 = 20). `sizeof(numbers[0])` gives the size of one element (4 bytes). Dividing gives the count (5). **This only works in the same scope where the array is declared** — inside a function that receives the array as a parameter, `sizeof` gives the pointer size, not the array size. That's why we always pass length separately.

### The buffer pattern in C

Since C arrays are fixed-size, a common pattern is to allocate more space than you need and track how much you've used:

```
Capacity: 10 (total slots available)
Used: 3 (slots currently filled)

Index:  0     1     2     3     4     5  ...  9
     ┌─────┬─────┬─────┬─────┬─────┬─────────────┐
     │ 42  │ 17  │ 88  │  0  │  0  │  0   ...  0  │
     └─────┴─────┴─────┴─────┴─────┴─────────────┘
     ←── used ──→ ←────── available ──────────────→
```

This is exactly how dynamic arrays (like JavaScript's arrays or C++'s `vector`) work internally — they allocate extra space and resize when needed.

### Memory layout visualization

When you create `int numbers[5]` in C, memory looks like this (assuming 4 bytes per int):

```
Address:   1000    1004    1008    1012    1016
         ┌───────┬───────┬───────┬───────┬───────┐
         │  10   │  25   │   8   │  14   │  30   │
         └───────┴───────┴───────┴───────┴───────┘
Index:      [0]     [1]     [2]     [3]     [4]

numbers[3] = *(1000 + 3 × 4) = *(1012) = 14
```

The computer doesn't search for element 3. It calculates: start + offset. This arithmetic is why array access is instant, no matter the index. We'll formalize this as **O(1)** — constant time — in Tutorial 04.

## Caution

**"I accessed `numbers[5]` in a 5-element array."** The valid indices are 0-4. Index 5 is out of bounds. JavaScript returns `undefined`. C reads whatever happens to be at that memory address — this is a **buffer overflow**, one of the most dangerous bugs in computing. Many security vulnerabilities are caused by this exact mistake.

**"I tried to resize a C array."** You can't. `int arr[5]` is always 5 elements. To get a resizable array in C, you need `malloc` and `realloc` (dynamic memory allocation), which we'll cover later. For now, use the buffer pattern — allocate more than you need.

**"JavaScript arrays seem way more convenient."** They are! But that convenience has a cost: JavaScript arrays are more complex internally and use more memory. C arrays are bare-metal — they teach you exactly what's happening. Understanding C arrays makes you appreciate what JavaScript does for you.

## Tips

- **Always check bounds before accessing.** Before `arr[i]`, verify `i >= 0 && i < length`. This prevents the most common array bug.
- **Remember: last valid index is `length - 1`.** Off-by-one errors with arrays are extremely common. When in doubt, trace through with a 2-element array — it makes the boundaries obvious.
- **Use the `printArray` helper.** We wrote it in both languages. Use it liberally to see your array's state during debugging.
- Next: we'll traverse arrays — visiting every element in order — and learn the patterns for processing array data.

## Practice Exercises

**Exercise 1 — Initialize and print**
Create an array of your 5 favorite numbers. Print each element with its index in the format `[0]: 42`. Implement in both JS and C99.

**Exercise 2 — Reverse read**
Write a function that prints an array's elements in reverse order (without modifying the array). Use a for loop that counts backwards from `length - 1` to `0`. Implement in both languages.

**Exercise 3 — 2D grid sum**
Create a 3×3 grid of numbers. Write a function that calculates the sum of all elements using nested loops. Then write a function that sums just the diagonal elements (indices where row equals column). Implement in both languages.
