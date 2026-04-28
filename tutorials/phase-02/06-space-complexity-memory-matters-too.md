---
id: space-complexity-memory-matters-too
phase: 2
phase_title: Arrays and Complexity
sequence: 6
title: Space Complexity — Memory Matters Too
hints:
  - Time complexity asks "how many steps?" — space complexity asks "how much memory?"
  - Creating a new array of size n costs O(n) space. Using a few variables costs O(1).
---

## Description

So far, we've measured algorithms by how many *operations* they perform — time complexity. But algorithms also consume *memory*. An algorithm that's fast but uses 10 GB of RAM to process a 1 MB file might be worse than a slower one that uses barely any memory.

**Space complexity** measures how much extra memory an algorithm needs, beyond the input itself. The key word is *extra* — the input is already in memory. We're asking: how much *additional* space does the algorithm need to do its work?

### The time-space tradeoff

In Tutorial 05, we solved the pair-sum problem two ways:

| Approach | Time | Space | Strategy |
|----------|------|-------|----------|
| Brute force (nested loops) | O(n²) | O(1) | Slow, but uses no extra memory |
| Set-based lookup | O(n) | O(n) | Fast, but stores all seen values |

The set approach traded space for time. This is one of the most fundamental tradeoffs in computer science: you can often make an algorithm faster by using more memory, or use less memory by accepting slower speed.

### How to measure space

Count the extra memory in terms of input size `n`:

- **O(1) space** — uses a fixed number of variables regardless of input size (a counter, a temporary variable, a few pointers)
- **O(n) space** — creates a new data structure proportional to the input size (a copy of the array, a set of all elements, a frequency map)
- **O(n²) space** — creates a 2D structure proportional to n² (a matrix for all pairs)

## Pseudocode

Three approaches to reversing an array, each with different space characteristics:

```
// APPROACH 1: Create a new reversed array
// Time: O(n), Space: O(n) — the new array uses n slots
FUNCTION reverseNew(numbers)
    CREATE result ← empty array of size length(numbers)
    FOR i ← 0 TO length(numbers) - 1
        SET result[length(numbers) - 1 - i] ← numbers[i]
    RETURN result

// APPROACH 2: Reverse in place using swaps
// Time: O(n), Space: O(1) — only one temp variable
FUNCTION reverseInPlace(numbers)
    SET left ← 0
    SET right ← length(numbers) - 1
    WHILE left < right
        SWAP numbers[left] AND numbers[right]
        SET left ← left + 1
        SET right ← right - 1

// APPROACH 3: Using recursion (preview of Phase 08)
// Time: O(n), Space: O(n) — the call stack uses n frames
FUNCTION reverseRecursive(numbers, left, right)
    IF left ≥ right
        RETURN
    SWAP numbers[left] AND numbers[right]
    reverseRecursive(numbers, left + 1, right - 1)
```

All three are O(n) time. But their space usage differs dramatically.

## JavaScript Implementation

```javascript
// space-complexity.js — measuring memory usage

// ============================================================
// O(1) SPACE — constant extra memory
// ============================================================

// Reverse in place: only uses left, right, temp
function reverseInPlace(arr) {
    let left = 0;
    let right = arr.length - 1;

    while (left < right) {
        const temp = arr[left];
        arr[left] = arr[right];
        arr[right] = temp;
        left++;
        right--;
    }
    // Extra space: 3 variables (left, right, temp) = O(1)
}

// Find max: only uses one tracker variable
function findMax(arr) {
    let max = arr[0];
    for (let i = 1; i < arr.length; i++) {
        if (arr[i] > max) max = arr[i];
    }
    return max;
    // Extra space: 2 variables (max, i) = O(1)
}

// Check if sorted: only uses loop counter
function isSorted(arr) {
    for (let i = 0; i < arr.length - 1; i++) {
        if (arr[i] > arr[i + 1]) return false;
    }
    return true;
    // Extra space: 1 variable (i) = O(1)
}

console.log("=== O(1) Space Examples ===");
const nums = [5, 2, 8, 1, 9];
console.log("Before reverse:", [...nums]);
reverseInPlace(nums);
console.log("After reverse:", [...nums]);
console.log("Max:", findMax(nums));
console.log("Is sorted?", isSorted(nums));

// ============================================================
// O(n) SPACE — extra memory proportional to input
// ============================================================

// Reverse by creating new array
function reverseNew(arr) {
    const result = new Array(arr.length);
    for (let i = 0; i < arr.length; i++) {
        result[arr.length - 1 - i] = arr[i];
    }
    return result;
    // Extra space: n-element array = O(n)
}

// Remove duplicates using a Set
// A Set is a collection that stores unique values and can quickly check if
// a value exists. We'll build our own in Phase 12 — for now, just know it
// works like a checklist.
function removeDuplicates(arr) {
    const seen = new Set();
    const result = [];

    for (const item of arr) {
        if (!seen.has(item)) {
            seen.add(item);
            result.push(item);
        }
    }
    return result;
    // Extra space: Set (up to n) + result array (up to n) = O(n)
}

// Frequency count using a Map
// A Map is like a Set, but each entry also stores a value alongside the key.
// Think of it as a dictionary: look up a word (key) and get its definition (value).
// We'll explore Maps fully in Phase 12.
function frequencyCount(arr) {
    const freq = new Map();

    for (const item of arr) {
        freq.set(item, (freq.get(item) || 0) + 1);
    }
    return freq;
    // Extra space: Map with up to n entries = O(n)
}

console.log("\n=== O(n) Space Examples ===");
const original = [3, 1, 4, 1, 5, 9, 2, 6, 5, 3];
console.log("Original:", original);
console.log("Reversed (new):", reverseNew(original));
console.log("Original unchanged:", original);
console.log("No duplicates:", removeDuplicates(original));
console.log("Frequencies:", Object.fromEntries(frequencyCount(original)));

// ============================================================
// O(n²) SPACE — quadratic extra memory
// ============================================================

// Generate all pair sums as a matrix
function pairSumMatrix(arr) {
    const n = arr.length;
    const matrix = [];

    for (let i = 0; i < n; i++) {
        matrix[i] = [];
        for (let j = 0; j < n; j++) {
            matrix[i][j] = arr[i] + arr[j];
        }
    }
    return matrix;
    // Extra space: n × n matrix = O(n²)
}

console.log("\n=== O(n²) Space Example ===");
const small = [1, 2, 3];
const sums = pairSumMatrix(small);
console.log("Pair sum matrix for [1,2,3]:");
for (let i = 0; i < small.length; i++) {
    console.log(`  ${sums[i]}`);
}
// [[2,3,4], [3,4,5], [4,5,6]]

// ============================================================
// THE TRADEOFF IN ACTION
// ============================================================

console.log("\n=== Time-Space Tradeoff: Two Sum ===");

// O(n²) time, O(1) space
function twoSumBrute(arr, target) {
    for (let i = 0; i < arr.length - 1; i++) {
        for (let j = i + 1; j < arr.length; j++) {
            if (arr[i] + arr[j] === target) {
                return [i, j];
            }
        }
    }
    return null;
}

// O(n) time, O(n) space
function twoSumHash(arr, target) {
    const map = new Map();   // stores value → index (see Map explanation above)

    for (let i = 0; i < arr.length; i++) {
        const complement = target - arr[i];
        if (map.has(complement)) {
            return [map.get(complement), i];
        }
        map.set(arr[i], i);
    }
    return null;
}

const data = [2, 7, 11, 15, 23, 42, 8, 19];
console.log("Brute (O(n²) time, O(1) space):", twoSumBrute(data, 49));
console.log("Hash  (O(n) time, O(n) space):", twoSumHash(data, 49));

// ============================================================
// IN-PLACE vs OUT-OF-PLACE COMPARISON
// ============================================================

console.log("\n=== In-place vs Out-of-place ===");

// Out-of-place filter: creates new array
function filterEvenNew(arr) {
    const result = [];
    for (const num of arr) {
        if (num % 2 === 0) result.push(num);
    }
    return result;   // O(n) space: new array
}

// In-place filter: modifies original, returns new length
function filterEvenInPlace(arr) {
    let writeIndex = 0;
    for (let readIndex = 0; readIndex < arr.length; readIndex++) {
        if (arr[readIndex] % 2 === 0) {
            arr[writeIndex] = arr[readIndex];
            writeIndex++;
        }
    }
    arr.length = writeIndex;   // shrink array
    return arr;   // O(1) space: only uses two index variables
}

const arr1 = [1, 2, 3, 4, 5, 6, 7, 8];
console.log("Out-of-place filter:", filterEvenNew(arr1));
console.log("Original preserved:", arr1);

const arr2 = [1, 2, 3, 4, 5, 6, 7, 8];
filterEvenInPlace(arr2);
console.log("In-place filter:", arr2);
console.log("Original modified — that's the tradeoff");

// Expected output:
// === O(1) Space Examples ===
// Before reverse: [5, 2, 8, 1, 9]
// After reverse: [9, 1, 8, 2, 5]
// Max: 9
// Is sorted? false
// === O(n) Space Examples ===
// Original: [3, 1, 4, 1, 5, 9, 2, 6, 5, 3]
// Reversed (new): [3, 5, 6, 2, 9, 5, 1, 4, 1, 3]
// Original unchanged: [3, 1, 4, 1, 5, 9, 2, 6, 5, 3]
// No duplicates: [3, 1, 4, 5, 9, 2, 6]
// Frequencies: { 3: 2, 1: 2, 4: 1, 5: 2, 9: 1, 2: 1, 6: 1 }
// === O(n²) Space Example ===
// Pair sum matrix for [1,2,3]:
//   [2,3,4]
//   [3,4,5]
//   [4,5,6]
// === Time-Space Tradeoff: Two Sum ===
// Brute (O(n²) time, O(1) space): [1, 5]  (7 + 42 = 49)
// Hash  (O(n) time, O(n) space): [1, 5]
// === In-place vs Out-of-place ===
// Out-of-place filter: [2, 4, 6, 8]
// Original preserved: [1, 2, 3, 4, 5, 6, 7, 8]
// In-place filter: [2, 4, 6, 8]
// Original modified — that's the tradeoff
```

## C99 Implementation

```c
/* space-complexity.c — measuring memory usage */
/* Compile: gcc -std=c99 -Wall space-complexity.c -o space */

#include <stdio.h>
#include <stdlib.h>

void printArray(int arr[], int length) {
    printf("[");
    for (int i = 0; i < length; i++) {
        printf("%d", arr[i]);
        if (i < length - 1) printf(", ");
    }
    printf("]");
}

/* === O(1) SPACE: reverse in place === */

void reverseInPlace(int arr[], int length) {
    int left = 0;
    int right = length - 1;

    while (left < right) {
        int temp = arr[left];
        arr[left] = arr[right];
        arr[right] = temp;
        left++;
        right--;
    }
    /* Extra space: 3 variables = O(1) */
}

/* === O(n) SPACE: reverse creating new array === */

void reverseNew(int arr[], int length, int result[]) {
    for (int i = 0; i < length; i++) {
        result[length - 1 - i] = arr[i];
    }
    /* Extra space: result array of n elements = O(n) */
    /* (Caller allocated it, but it's still O(n) extra) */
}

/* === O(1) SPACE: find max === */

int findMax(int arr[], int length) {
    int max = arr[0];
    for (int i = 1; i < length; i++) {
        if (arr[i] > max) max = arr[i];
    }
    return max;
    /* Extra space: 2 variables = O(1) */
}

/* === O(n) SPACE: remove duplicates (for small value ranges) === */

int removeDuplicates(int arr[], int length, int result[]) {
    /* Use a "seen" array — works for values 0 to maxVal */
    int maxVal = 0;
    for (int i = 0; i < length; i++) {
        if (arr[i] > maxVal) maxVal = arr[i];
    }

    /* calloc allocates memory AND initializes all bytes to zero (unlike malloc) */
    int *seen = calloc(maxVal + 1, sizeof(int));
    int count = 0;

    for (int i = 0; i < length; i++) {
        if (!seen[arr[i]]) {
            seen[arr[i]] = 1;
            result[count++] = arr[i];
        }
    }

    free(seen);
    return count;
    /* Extra space: seen array (up to maxVal) + result = O(n) */
}

/* === O(1) SPACE: in-place filter === */

int filterEvenInPlace(int arr[], int length) {
    int writeIndex = 0;
    for (int readIndex = 0; readIndex < length; readIndex++) {
        if (arr[readIndex] % 2 == 0) {
            arr[writeIndex] = arr[readIndex];
            writeIndex++;
        }
    }
    return writeIndex;   /* new length */
    /* Extra space: 2 index variables = O(1) */
}

/* === O(n) SPACE: out-of-place filter === */

int filterEvenNew(int arr[], int length, int result[]) {
    int count = 0;
    for (int i = 0; i < length; i++) {
        if (arr[i] % 2 == 0) {
            result[count++] = arr[i];
        }
    }
    return count;
    /* Extra space: result array = O(n) */
}

int main(void) {
    /* O(1) space examples */
    printf("=== O(1) Space: Reverse in-place ===\n");
    int nums[] = {5, 2, 8, 1, 9};
    int len = 5;

    printf("Before: ");
    printArray(nums, len);
    printf("\n");

    reverseInPlace(nums, len);

    printf("After:  ");
    printArray(nums, len);
    printf("\n");
    printf("Max: %d\n", findMax(nums, len));

    /* O(n) space examples */
    printf("\n=== O(n) Space: Reverse new array ===\n");
    int original[] = {10, 20, 30, 40, 50};
    int origLen = 5;
    int reversed[5];

    reverseNew(original, origLen, reversed);
    printf("Original:  ");
    printArray(original, origLen);
    printf("\n");
    printf("Reversed:  ");
    printArray(reversed, origLen);
    printf("\n");
    printf("Original unchanged — that's the benefit of O(n) space\n");

    /* Remove duplicates */
    printf("\n=== O(n) Space: Remove duplicates ===\n");
    int withDups[] = {3, 1, 4, 1, 5, 9, 2, 6, 5, 3};
    int withDupsLen = 10;
    int noDups[10];
    int noDupsLen = removeDuplicates(withDups, withDupsLen, noDups);

    printf("With duplicates: ");
    printArray(withDups, withDupsLen);
    printf("\n");
    printf("Without:         ");
    printArray(noDups, noDupsLen);
    printf("\n");

    /* In-place vs out-of-place filter */
    printf("\n=== In-place vs Out-of-place filter ===\n");

    int arr1[] = {1, 2, 3, 4, 5, 6, 7, 8};
    int arr1Len = 8;
    int evens[8];
    int evensLen = filterEvenNew(arr1, arr1Len, evens);

    printf("Out-of-place: ");
    printArray(evens, evensLen);
    printf("\n");
    printf("Original:     ");
    printArray(arr1, arr1Len);
    printf(" (preserved)\n");

    int arr2[] = {1, 2, 3, 4, 5, 6, 7, 8};
    int arr2Len = 8;
    int newLen = filterEvenInPlace(arr2, arr2Len);

    printf("In-place:     ");
    printArray(arr2, newLen);
    printf("\n");
    printf("Original modified — uses O(1) extra space\n");

    /* Memory comparison */
    printf("\n=== Memory at scale ===\n");
    printf("For an array of 1,000,000 ints (4 bytes each):\n");
    printf("  O(1) extra space:  ~12 bytes (a few variables)\n");
    printf("  O(n) extra space:  ~4 MB (a copy of the array)\n");
    printf("  O(n²) extra space: ~4 TB (a pair matrix — won't fit in RAM!)\n");

    return 0;
}

/* Expected output:
=== O(1) Space: Reverse in-place ===
Before: [5, 2, 8, 1, 9]
After:  [9, 1, 8, 2, 5]
Max: 9
=== O(n) Space: Reverse new array ===
Original:  [10, 20, 30, 40, 50]
Reversed:  [50, 40, 30, 20, 10]
Original unchanged — that's the benefit of O(n) space
=== O(n) Space: Remove duplicates ===
With duplicates: [3, 1, 4, 1, 5, 9, 2, 6, 5, 3]
Without:         [3, 1, 4, 5, 9, 2, 6]
=== In-place vs Out-of-place filter ===
Out-of-place: [2, 4, 6, 8]
Original:     [1, 2, 3, 4, 5, 6, 7, 8] (preserved)
In-place:     [2, 4, 6, 8]
Original modified — uses O(1) extra space
=== Memory at scale ===
For an array of 1,000,000 ints (4 bytes each):
  O(1) extra space:  ~12 bytes (a few variables)
  O(n) extra space:  ~4 MB (a copy of the array)
  O(n²) extra space: ~4 TB (a pair matrix — won't fit in RAM!)
*/
```

## Explanation

### The complete complexity picture

From now on, we'll state both time and space complexity for every algorithm:

| Algorithm | Time | Space | Notes |
|-----------|------|-------|-------|
| Find max | O(n) | O(1) | One pass, one variable |
| Reverse (in-place) | O(n) | O(1) | Swap from both ends |
| Reverse (new array) | O(n) | O(n) | Preserves original |
| Remove duplicates (set) | O(n) | O(n) | Set stores seen values |
| Two sum (brute) | O(n²) | O(1) | No extra structure |
| Two sum (hash) | O(n) | O(n) | Map stores complements |
| Pair sum matrix | O(n²) | O(n²) | Full n×n matrix |

### In-place vs out-of-place

**In-place** algorithms modify the input directly. They use O(1) extra space but destroy the original data. Use when: you don't need the original, or memory is constrained.

**Out-of-place** algorithms create new data structures, leaving the input untouched. They use O(n) or more extra space but preserve the original. Use when: you need both versions, or immutability matters.

The choice is a design decision, not a right-or-wrong question.

### The read-write pointer technique

The in-place filter uses two pointers:

```
readIndex:   scans every element (moves forward always)
writeIndex:  tracks where to write the next kept element (moves forward only on keep)

Array: [1, 2, 3, 4, 5, 6, 7, 8]

read=0, write=0: 1 is odd, skip     → [1, 2, 3, 4, 5, 6, 7, 8]
read=1, write=0: 2 is even, write   → [2, 2, 3, 4, 5, 6, 7, 8]
read=2, write=1: 3 is odd, skip     → [2, 2, 3, 4, 5, 6, 7, 8]
read=3, write=1: 4 is even, write   → [2, 4, 3, 4, 5, 6, 7, 8]
read=4, write=2: 5 is odd, skip     → [2, 4, 3, 4, 5, 6, 7, 8]
read=5, write=2: 6 is even, write   → [2, 4, 6, 4, 5, 6, 7, 8]
read=6, write=3: 7 is odd, skip     → [2, 4, 6, 4, 5, 6, 7, 8]
read=7, write=3: 8 is even, write   → [2, 4, 6, 8, 5, 6, 7, 8]

Final (first 4 elements): [2, 4, 6, 8]
```

This technique appears constantly: in-place filtering, removing duplicates from sorted arrays, partitioning in quicksort. Learn it well.

### Hidden space: the call stack

Recursive functions (which we'll study in Phase 08) use space on the **call stack** — each recursive call adds a frame. A recursive reverse with n calls uses O(n) stack space, even though it creates no arrays. This hidden cost is important and often overlooked.

## Caution

**"O(1) space is always better."** Not necessarily. In-place algorithms modify the original data. If you need the original later, you're stuck. Sometimes O(n) space is the right choice for correctness and clarity.

**"My algorithm uses O(1) space but is O(n²) time."** That's a valid tradeoff in memory-constrained environments (embedded systems, mobile devices). But usually, trading O(n) space for O(n) time is worth it.

**"Does the input array count as space?"** No. Space complexity measures *extra* memory beyond the input. The input is a given — it's already in memory before your algorithm starts.

**"My function creates a fixed-size array of 100 elements."** That's O(1) space — it doesn't grow with the input size. A `char buffer[100]` is constant space whether you're processing 10 or 10 million elements.

## Tips

- **State both complexities.** From now on, when you analyze an algorithm, always say "O(n) time, O(1) space" — not just "O(n)."
- **Prefer in-place when possible, out-of-place when needed.** Default to not creating extra structures. But if preserving the original matters, don't hesitate to use extra space.
- **The read-write pointer technique is your friend.** It turns many O(n)-space algorithms into O(1)-space. Practice it until it's natural.
- **Phase 02 is complete!** You now understand arrays and complexity analysis. In Phase 04, we'll apply this knowledge to searching — finding elements efficiently. Linear search is O(n). Binary search is O(log n). The difference will blow your mind.

## Practice Exercises

**Exercise 1 — Analyze space**
For each algorithm, state the space complexity:
a) Find the sum of an array → `?`
b) Create a sorted copy of an array → `?`
c) Check if two arrays have any common element (using a set) → `?`
d) Rotate an array left by 1 position in-place → `?`

**Exercise 2 — In-place remove**
Write a function that removes all occurrences of a given value from an array in-place, returning the new length. Use the read-write pointer technique. Example: `[3, 2, 3, 4, 3, 5]`, remove `3` → `[2, 4, 5]`, return `3`. Implement in both JS and C99.

**Exercise 3 — Space-efficient duplicate check**
In Tutorial 05, we checked for duplicates using O(n²) time and O(1) space (nested loops), or O(n) time and O(n) space (using a set). Can you think of a middle ground — an O(n log n) time, O(1) space approach? (Hint: what if you sort the array first? Adjacent elements would be equal if there are duplicates. We haven't learned sorting yet — just describe the approach in pseudocode.)
