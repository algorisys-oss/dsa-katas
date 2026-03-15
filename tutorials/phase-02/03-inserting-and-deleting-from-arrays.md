---
id: inserting-and-deleting-from-arrays
phase: 2
phase_title: Arrays and Complexity
sequence: 3
title: Inserting and Deleting from Arrays
hints:
  - Inserting in the middle means shifting everything after it to the right
  - Deleting from the middle means shifting everything after it to the left
  - The end of the array is the cheap spot — no shifting needed
---

## Description

Accessing an array element by index is instant. But what about adding or removing elements? This is where arrays reveal their weakness.

Imagine a row of people sitting in chairs numbered 0-7. Everyone is seated with no gaps.

**Inserting in the middle:** You want to seat a new person at chair 3. Everyone in chairs 3-7 must stand up and move one chair to the right to make room. That's 5 people moving. The more people to the right, the more work.

```
Before insert at index 3:
[A][B][C][D][E][F][G][H]
 0  1  2  3  4  5  6  7

Step 1: Shift right from the end
[A][B][C][D][E][F][G][ ][H]  → H moves to 8
[A][B][C][D][E][F][ ][G][H]  → G moves to 7
[A][B][C][D][E][ ][F][G][H]  → F moves to 6
[A][B][C][D][ ][E][F][G][H]  → E moves to 5
[A][B][C][ ][D][E][F][G][H]  → D moves to 4

Step 2: Place new element
[A][B][C][X][D][E][F][G][H]
```

**Deleting from the middle:** Remove the person at chair 3. Everyone in chairs 4-7 must shift left to close the gap. Again, the more people to the right, the more work.

**Inserting/deleting at the end:** No shifting needed. Just add to or remove from the last position. This is fast.

This is the key tradeoff of arrays: **access is fast everywhere, but modification is fast only at the end.**

## Pseudocode

```
// Insert value at a specific index, shifting elements right
FUNCTION insertAt(array, size, index, value)
    // Shift elements right, starting from the end
    FOR i ← size - 1 DOWN TO index
        SET array[i + 1] ← array[i]
    // Place the new value
    SET array[index] ← value
    RETURN size + 1

// Delete element at a specific index, shifting elements left
FUNCTION deleteAt(array, size, index)
    // Shift elements left, starting from the deleted position
    FOR i ← index TO size - 2
        SET array[i] ← array[i + 1]
    RETURN size - 1

// Insert at end — no shifting needed
FUNCTION insertEnd(array, size, value)
    SET array[size] ← value
    RETURN size + 1

// Delete from end — no shifting needed
FUNCTION deleteEnd(array, size)
    RETURN size - 1
```

Notice `insertEnd` and `deleteEnd` don't need loops. They're one step. `insertAt` and `deleteAt` need loops that can touch every element. This difference is the first hint of complexity — which we'll formalize in Tutorial 04.

## JavaScript Implementation

```javascript
// insert-delete.js — inserting and deleting from arrays

// --- MANUAL INSERT (to understand what's happening) ---

function insertAt(arr, index, value) {
    // Shift elements right from the end
    for (let i = arr.length - 1; i >= index; i--) {
        arr[i + 1] = arr[i];
    }
    arr[index] = value;
}

const numbers = [10, 20, 30, 40, 50];
console.log("=== Manual insert ===");
console.log("Before:", [...numbers]);

insertAt(numbers, 2, 99);
console.log("After insert 99 at index 2:", [...numbers]);
// [10, 20, 99, 30, 40, 50]

// --- MANUAL DELETE ---

function deleteAt(arr, index) {
    // Shift elements left from the deleted position
    for (let i = index; i < arr.length - 1; i++) {
        arr[i] = arr[i + 1];
    }
    arr.length--;    // shrink array by 1
}

console.log("\n=== Manual delete ===");
console.log("Before:", [...numbers]);

deleteAt(numbers, 2);
console.log("After delete at index 2:", [...numbers]);
// [10, 20, 30, 40, 50]

// --- JAVASCRIPT BUILT-IN METHODS ---
// JavaScript provides these methods, but now you know what they do internally

const fruits = ["apple", "banana", "cherry", "date"];
console.log("\n=== Built-in methods ===");
console.log("Start:", [...fruits]);

// push — insert at end (fast)
fruits.push("elderberry");
console.log("push('elderberry'):", [...fruits]);

// pop — delete from end (fast)
const removed = fruits.pop();
console.log("pop():", removed, "→", [...fruits]);

// unshift — insert at beginning (slow — shifts everything)
fruits.unshift("avocado");
console.log("unshift('avocado'):", [...fruits]);

// shift — delete from beginning (slow — shifts everything)
const shifted = fruits.shift();
console.log("shift():", shifted, "→", [...fruits]);

// splice — insert or delete at any position
fruits.splice(2, 0, "blueberry");   // at index 2, delete 0, insert "blueberry"
console.log("splice(2, 0, 'blueberry'):", [...fruits]);

fruits.splice(1, 1);                // at index 1, delete 1 element
console.log("splice(1, 1):", [...fruits]);

// --- COST COMPARISON ---

console.log("\n=== Operation costs ===");
const big = [];
const SIZE = 10000;

// Insert at end — fast
let startTime = performance.now();
for (let i = 0; i < SIZE; i++) {
    big.push(i);
}
let endTime = performance.now();
console.log(`Push ${SIZE} elements: ${(endTime - startTime).toFixed(2)}ms`);

// Insert at beginning — slow (shifts everything each time)
const big2 = [];
startTime = performance.now();
for (let i = 0; i < SIZE; i++) {
    big2.unshift(i);
}
endTime = performance.now();
console.log(`Unshift ${SIZE} elements: ${(endTime - startTime).toFixed(2)}ms`);

// Expected output:
// === Manual insert ===
// Before: [10, 20, 30, 40, 50]
// After insert 99 at index 2: [10, 20, 99, 30, 40, 50]
// === Manual delete ===
// Before: [10, 20, 99, 30, 40, 50]
// After delete at index 2: [10, 20, 30, 40, 50]
// === Built-in methods ===
// Start: [apple, banana, cherry, date]
// push('elderberry'): [apple, banana, cherry, date, elderberry]
// pop(): elderberry → [apple, banana, cherry, date]
// unshift('avocado'): [avocado, apple, banana, cherry, date]
// shift(): avocado → [apple, banana, cherry, date]
// splice(2, 0, 'blueberry'): [apple, banana, blueberry, cherry, date]
// splice(1, 1): [apple, blueberry, cherry, date]
// === Operation costs ===
// Push 10000 elements: ~1ms (fast)
// Unshift 10000 elements: ~50-200ms (much slower)
```

## C99 Implementation

```c
/* insert-delete.c — inserting and deleting from arrays in C99 */
/* Compile: gcc -std=c99 -Wall insert-delete.c -o insert-delete */

#include <stdio.h>

void printArray(int arr[], int length) {
    printf("[");
    for (int i = 0; i < length; i++) {
        printf("%d", arr[i]);
        if (i < length - 1) printf(", ");
    }
    printf("]\n");
}

/* Insert value at index, return new size */
int insertAt(int arr[], int size, int index, int value) {
    /* Shift elements right, starting from the end */
    for (int i = size - 1; i >= index; i--) {
        arr[i + 1] = arr[i];
    }
    arr[index] = value;
    return size + 1;
}

/* Delete element at index, return new size */
int deleteAt(int arr[], int size, int index) {
    /* Shift elements left */
    for (int i = index; i < size - 1; i++) {
        arr[i] = arr[i + 1];
    }
    return size - 1;
}

/* Insert at end — no shifting */
int insertEnd(int arr[], int size, int value) {
    arr[size] = value;
    return size + 1;
}

/* Delete from end — no shifting */
int deleteEnd(int size) {
    return size - 1;
}

/* Delete first occurrence of a value */
int deleteValue(int arr[], int size, int value) {
    /* First, find it */
    int index = -1;
    for (int i = 0; i < size; i++) {
        if (arr[i] == value) {
            index = i;
            break;
        }
    }

    if (index == -1) return size;    /* not found, nothing to delete */

    /* Then delete it */
    return deleteAt(arr, size, index);
}

int main(void) {
    /* Use a buffer larger than needed — room to insert */
    int numbers[20] = {10, 20, 30, 40, 50};
    int size = 5;

    printf("=== Insert at index ===\n");
    printf("Before: ");
    printArray(numbers, size);

    size = insertAt(numbers, size, 2, 99);
    printf("Insert 99 at index 2: ");
    printArray(numbers, size);
    /* [10, 20, 99, 30, 40, 50] */

    printf("\n=== Delete at index ===\n");
    printf("Before: ");
    printArray(numbers, size);

    size = deleteAt(numbers, size, 2);
    printf("Delete at index 2: ");
    printArray(numbers, size);
    /* [10, 20, 30, 40, 50] */

    printf("\n=== Insert at end ===\n");
    size = insertEnd(numbers, size, 60);
    printf("Insert 60 at end: ");
    printArray(numbers, size);
    /* [10, 20, 30, 40, 50, 60] */

    printf("\n=== Delete from end ===\n");
    size = deleteEnd(size);
    printf("Delete from end: ");
    printArray(numbers, size);
    /* [10, 20, 30, 40, 50] */

    printf("\n=== Delete by value ===\n");
    size = deleteValue(numbers, size, 30);
    printf("Delete value 30: ");
    printArray(numbers, size);
    /* [10, 20, 40, 50] */

    size = deleteValue(numbers, size, 99);
    printf("Delete value 99 (not found): ");
    printArray(numbers, size);
    /* [10, 20, 40, 50] — unchanged */

    printf("\n=== Step-by-step trace: insert 77 at index 1 ===\n");
    int demo[10] = {5, 15, 25, 35};
    int demoSize = 4;
    printf("Start: ");
    printArray(demo, demoSize);

    /* Show each shift */
    printf("Shifting:\n");
    for (int i = demoSize - 1; i >= 1; i--) {
        demo[i + 1] = demo[i];
        printf("  Move [%d]→[%d]: ", i, i + 1);
        printArray(demo, demoSize + 1);
    }
    demo[1] = 77;
    demoSize++;
    printf("Place 77 at [1]: ");
    printArray(demo, demoSize);

    return 0;
}

/* Expected output:
=== Insert at index ===
Before: [10, 20, 30, 40, 50]
Insert 99 at index 2: [10, 20, 99, 30, 40, 50]
=== Delete at index ===
Before: [10, 20, 99, 30, 40, 50]
Delete at index 2: [10, 20, 30, 40, 50]
=== Insert at end ===
Insert 60 at end: [10, 20, 30, 40, 50, 60]
=== Delete from end ===
Delete from end: [10, 20, 30, 40, 50]
=== Delete by value ===
Delete value 30: [10, 20, 40, 50]
Delete value 99 (not found): [10, 20, 40, 50]
=== Step-by-step trace: insert 77 at index 1 ===
Start: [5, 15, 25, 35]
Shifting:
  Move [3]→[4]: [5, 15, 25, 35, 35]
  Move [2]→[3]: [5, 15, 25, 25, 35]
  Move [1]→[2]: [5, 15, 15, 25, 35]
Place 77 at [1]: [5, 77, 15, 25, 35]
*/
```

## Explanation

### Operation cost summary

| Operation | Work required | Why |
|-----------|--------------|-----|
| Access `arr[i]` | 1 step | Direct calculation from address |
| Modify `arr[i] = x` | 1 step | Direct write to known address |
| Insert at end | 1 step | No shifting — just place it |
| Delete from end | 1 step | No shifting — just shrink |
| Insert at beginning | `n` steps | Shift every element right by 1 |
| Delete from beginning | `n` steps | Shift every element left by 1 |
| Insert at middle | `n/2` steps average | Shift elements after the position |
| Delete from middle | `n/2` steps average | Shift elements after the position |

Where `n` is the number of elements. This table foreshadows Big-O notation — the topic of Tutorial 04.

### Why shift right-to-left for insert?

When inserting, we shift from the **end** toward the insertion point. Why not the other direction?

```
Wrong (left to right):
[5, 15, 25, 35] — insert at index 1
  arr[2] = arr[1] → [5, 15, 15, 35]    ← arr[1] copied BEFORE arr[2] was saved!
  arr[3] = arr[2] → [5, 15, 15, 15]    ← overwritten, data lost!
```

This is the same problem as the swap in Phase 00 Tutorial 02! Copying in the wrong direction destroys data before it's saved. Right-to-left ensures each element is moved to safety before its slot is overwritten.

### The buffer pattern revisited

In C, we declare `int numbers[20]` but only use 5 slots initially. The extra 15 slots are room to grow. The variable `size` tracks how many slots are actually used. This is the same buffer pattern from Tutorial 01 of this phase.

```
Capacity: 20 (allocated)
Size: 5 (in use)

[10, 20, 30, 40, 50, ?, ?, ?, ... ]
 ←── size = 5 ──→  ←── unused ──→
```

After inserting, size becomes 6. After deleting, it becomes 4. The capacity stays 20. If size ever equals capacity, the array is full and you can't insert anymore (unless you allocate a bigger array — which we'll cover with dynamic memory).

### JavaScript hides the complexity

JavaScript's `push`, `pop`, `splice`, `shift`, and `unshift` do the same shifting we wrote manually. The timing comparison at the end of the JS code proves it: `push` (end) is much faster than `unshift` (beginning) because unshift must shift every element.

Understanding the manual version means you know the true cost of these operations, even in languages that hide it.

## Caution

**"I shifted left-to-right when inserting."** Data gets overwritten. Always shift from the far end toward the insertion point. For insert: right-to-left. For delete: left-to-right.

**"I forgot to update `size` after insert/delete in C."** Without updating size, your functions think the array is a different length than it actually is. In C, this leads to reading garbage or missing elements.

**"My C array overflowed."** If `size` equals the array capacity and you insert, you write past the end of the array — buffer overflow. Always check `size < capacity` before inserting.

**"I deleted while iterating forward and skipped an element."** Classic bug. When you delete index 3, what was at index 4 shifts to index 3. If your loop then increments to index 4, it skips the element that just moved. Solution: iterate backward when deleting, or adjust the index after deletion.

## Tips

- **Prefer end operations when possible.** If order doesn't matter, swap the element to delete with the last element and remove from the end — this avoids all shifting.
- **The shift direction rule:** Insert shifts right-to-left. Delete shifts left-to-right. This mirrors the swap lesson: save data before overwriting.
- **This is why other data structures exist.** Arrays are great for access but expensive for insertion/deletion in the middle. Linked lists (Phase 06) solve this — but at a different cost. No data structure is perfect for everything.
- Next: we'll formalize these "costs" with Big-O notation — a way to measure and compare algorithm efficiency.

## Practice Exercises

**Exercise 1 — Insert sorted**
Write a function that inserts a value into an already-sorted array while keeping it sorted. Example: `[2, 5, 8, 12]` + insert `7` → `[2, 5, 7, 8, 12]`. First find the correct position, then shift and insert. Implement in both JS and C99.

**Exercise 2 — Remove duplicates (sorted)**
Given a sorted array `[1, 1, 2, 3, 3, 3, 5]`, remove duplicate values in-place to get `[1, 2, 3, 5]`. Return the new size. Do it without creating a second array. Implement in both languages. (Hint: use a read pointer and a write pointer.)

**Exercise 3 — Swap delete**
Write a `deleteAtFast` function that deletes an element by swapping it with the last element and shrinking the array. This doesn't preserve order but is much faster. Compare: call `deleteAt` and `deleteAtFast` on the same array and print the results. When is this tradeoff acceptable? Implement in both languages.
