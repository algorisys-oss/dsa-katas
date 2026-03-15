---
id: linear-search
phase: 3
phase_title: Searching
sequence: 1
title: Linear Search
hints:
  - Linear search is what you naturally do — check each item one by one
  - It works on any array, sorted or not, but that flexibility has a cost
---

## Description

You've already implemented linear search — you just didn't call it that. The `findIndex` function from Phase 02 Tutorial 02? That's linear search. The `findFirst` from Phase 01? Also linear search.

**Linear search** is the simplest searching algorithm: start at the beginning of the array and check each element, one by one, until you find the target or reach the end.

Imagine looking for a specific book on an unsorted bookshelf. You start at the left, check each book's title, and move right until you find it or run out of books. There's no shortcut — you might get lucky and find it first, or unlucky and find it last.

### Performance

- **Best case:** Target is the first element → O(1)
- **Worst case:** Target is the last element or not present → O(n)
- **Average case:** Target is somewhere in the middle → O(n/2) → still O(n)
- **Space:** O(1) — just a loop counter

Linear search is the baseline. Every search algorithm we learn later will be compared against it. It's not fast, but it's reliable — it works on any array, sorted or not, with any kind of data.

### When to use linear search

- The array is **unsorted** (you have no choice — binary search requires sorted data)
- The array is **small** (under ~100 elements, the overhead of fancier algorithms isn't worth it)
- You only search **once** (sorting the array first to use binary search only pays off if you search many times)

## Pseudocode

```
// Basic linear search — return index of target, or -1 if not found
FUNCTION linearSearch(array, target)
    FOR i ← 0 TO length(array) - 1
        IF array[i] = target
            RETURN i
    RETURN -1

// Linear search returning all indices where target appears
FUNCTION linearSearchAll(array, target)
    SET indices ← empty list
    FOR i ← 0 TO length(array) - 1
        IF array[i] = target
            APPEND i TO indices
    RETURN indices

// Linear search with a condition (find first element matching a rule)
FUNCTION findFirstWhere(array, condition)
    FOR i ← 0 TO length(array) - 1
        IF condition(array[i]) = true
            RETURN i
    RETURN -1
```

Trace of `linearSearch([4, 9, 2, 7, 5], 7)`:

| Step | i | array[i] | = target (7)? | Action |
|------|---|----------|---------------|--------|
| 1 | 0 | 4 | No | Continue |
| 2 | 1 | 9 | No | Continue |
| 3 | 2 | 2 | No | Continue |
| 4 | 3 | 7 | **Yes** | Return 3 |

Found at index 3 after 4 comparisons.

Trace of `linearSearch([4, 9, 2, 7, 5], 6)`:

| Step | i | array[i] | = target (6)? | Action |
|------|---|----------|---------------|--------|
| 1 | 0 | 4 | No | Continue |
| 2 | 1 | 9 | No | Continue |
| 3 | 2 | 2 | No | Continue |
| 4 | 3 | 7 | No | Continue |
| 5 | 4 | 5 | No | Continue |
| End | — | — | — | Return -1 |

Not found after 5 comparisons (checked every element).

## JavaScript Implementation

```javascript
// linear-search.js — the simplest search algorithm

// === BASIC LINEAR SEARCH ===

function linearSearch(arr, target) {
    for (let i = 0; i < arr.length; i++) {
        if (arr[i] === target) {
            return i;     // found — return index
        }
    }
    return -1;            // not found
}

console.log("=== Basic linear search ===");
const numbers = [4, 9, 2, 7, 5, 1, 8, 3];

console.log("Find 7:", linearSearch(numbers, 7));    // 3
console.log("Find 1:", linearSearch(numbers, 1));    // 5
console.log("Find 6:", linearSearch(numbers, 6));    // -1
console.log("Find 4:", linearSearch(numbers, 4));    // 0 (first element)
console.log("Find 3:", linearSearch(numbers, 3));    // 7 (last element)

// === SEARCH WITH COMPARISON COUNTER ===

function linearSearchCounted(arr, target) {
    let comparisons = 0;

    for (let i = 0; i < arr.length; i++) {
        comparisons++;
        if (arr[i] === target) {
            return { index: i, comparisons };
        }
    }
    return { index: -1, comparisons };
}

console.log("\n=== Counting comparisons ===");
console.log("Find 7:", linearSearchCounted(numbers, 7));
// { index: 3, comparisons: 4 }
console.log("Find 6:", linearSearchCounted(numbers, 6));
// { index: -1, comparisons: 8 } — checked all 8 elements

// === FIND ALL OCCURRENCES ===

function linearSearchAll(arr, target) {
    const indices = [];
    for (let i = 0; i < arr.length; i++) {
        if (arr[i] === target) {
            indices.push(i);    // don't stop — keep looking
        }
    }
    return indices;
}

console.log("\n=== Find all occurrences ===");
const repeats = [3, 7, 3, 1, 7, 3, 9, 7];
console.log("All 3s:", linearSearchAll(repeats, 3));   // [0, 2, 5]
console.log("All 7s:", linearSearchAll(repeats, 7));   // [1, 4, 7]
console.log("All 5s:", linearSearchAll(repeats, 5));   // []

// === CONDITIONAL SEARCH (find first matching a rule) ===

function findFirstWhere(arr, condition) {
    for (let i = 0; i < arr.length; i++) {
        if (condition(arr[i])) {
            return i;
        }
    }
    return -1;
}

console.log("\n=== Conditional search ===");
console.log("First even:", findFirstWhere(numbers, n => n % 2 === 0));  // 1 (value 9? no, 4 at 0... wait)
// numbers = [4, 9, 2, 7, 5, 1, 8, 3]
// 4 is even → index 0
console.log("First > 6:", findFirstWhere(numbers, n => n > 6));         // 1 (value 9)
console.log("First > 100:", findFirstWhere(numbers, n => n > 100));     // -1

// === SEARCH IN STRINGS ===

function searchString(text, char) {
    for (let i = 0; i < text.length; i++) {
        if (text[i] === char) {
            return i;
        }
    }
    return -1;
}

console.log("\n=== String search ===");
console.log("'a' in 'banana':", searchString("banana", "a"));   // 1
console.log("'z' in 'banana':", searchString("banana", "z"));   // -1

// === SEARCH ON OBJECTS ===

function findByProperty(arr, key, value) {
    for (let i = 0; i < arr.length; i++) {
        if (arr[i][key] === value) {
            return arr[i];     // return the object, not just index
        }
    }
    return null;
}

console.log("\n=== Object search ===");
const students = [
    { name: "Alice", grade: 92 },
    { name: "Bob", grade: 85 },
    { name: "Charlie", grade: 78 },
];
console.log("Find Bob:", findByProperty(students, "name", "Bob"));
// { name: 'Bob', grade: 85 }

// === PERFORMANCE: LINEAR SEARCH AT SCALE ===

console.log("\n=== Performance at scale ===");

function makeArray(size) {
    const arr = [];
    for (let i = 0; i < size; i++) arr.push(i);
    return arr;
}

for (const size of [100, 10000, 1000000]) {
    const arr = makeArray(size);

    // Best case: target at index 0
    const best = linearSearchCounted(arr, 0);

    // Worst case: target not in array
    const worst = linearSearchCounted(arr, -1);

    // Average case: target in the middle
    const avg = linearSearchCounted(arr, Math.floor(size / 2));

    console.log(`n=${size}: best=${best.comparisons}, avg=${avg.comparisons}, worst=${worst.comparisons}`);
}

// Expected output:
// n=100: best=1, avg=51, worst=100
// n=10000: best=1, avg=5001, worst=10000
// n=1000000: best=1, avg=500001, worst=1000000
```

## C99 Implementation

```c
/* linear-search.c — the simplest search algorithm */
/* Compile: gcc -std=c99 -Wall linear-search.c -o linear-search */

#include <stdio.h>
#include <string.h>

void printArray(int arr[], int length) {
    printf("[");
    for (int i = 0; i < length; i++) {
        printf("%d", arr[i]);
        if (i < length - 1) printf(", ");
    }
    printf("]");
}

/* === BASIC LINEAR SEARCH === */

int linearSearch(int arr[], int length, int target) {
    for (int i = 0; i < length; i++) {
        if (arr[i] == target) {
            return i;
        }
    }
    return -1;
}

/* === SEARCH WITH COMPARISON COUNTER === */

int linearSearchCounted(int arr[], int length, int target, int *comparisons) {
    *comparisons = 0;
    for (int i = 0; i < length; i++) {
        (*comparisons)++;
        if (arr[i] == target) {
            return i;
        }
    }
    return -1;
}

/* === FIND ALL OCCURRENCES === */

int linearSearchAll(int arr[], int length, int target, int results[]) {
    int count = 0;
    for (int i = 0; i < length; i++) {
        if (arr[i] == target) {
            results[count++] = i;
        }
    }
    return count;
}

/* === CONDITIONAL SEARCH: first element greater than threshold === */

int findFirstGreaterThan(int arr[], int length, int threshold) {
    for (int i = 0; i < length; i++) {
        if (arr[i] > threshold) {
            return i;
        }
    }
    return -1;
}

/* === SEARCH IN STRINGS === */

int searchChar(const char *text, char target) {
    for (int i = 0; text[i] != '\0'; i++) {
        if (text[i] == target) {
            return i;
        }
    }
    return -1;
}

int main(void) {
    int numbers[] = {4, 9, 2, 7, 5, 1, 8, 3};
    int len = 8;

    /* Basic search */
    printf("=== Basic linear search ===\n");
    printf("Array: ");
    printArray(numbers, len);
    printf("\n");
    printf("Find 7: %d\n", linearSearch(numbers, len, 7));    /* 3 */
    printf("Find 1: %d\n", linearSearch(numbers, len, 1));    /* 5 */
    printf("Find 6: %d\n", linearSearch(numbers, len, 6));    /* -1 */

    /* Counted search */
    printf("\n=== Counting comparisons ===\n");
    int comps;
    int idx;

    idx = linearSearchCounted(numbers, len, 7, &comps);
    printf("Find 7: index=%d, comparisons=%d\n", idx, comps);

    idx = linearSearchCounted(numbers, len, 6, &comps);
    printf("Find 6: index=%d, comparisons=%d\n", idx, comps);

    /* Find all occurrences */
    printf("\n=== Find all occurrences ===\n");
    int repeats[] = {3, 7, 3, 1, 7, 3, 9, 7};
    int repeatsLen = 8;
    int results[8];

    int count = linearSearchAll(repeats, repeatsLen, 3, results);
    printf("All 3s: ");
    printArray(results, count);
    printf("\n");

    count = linearSearchAll(repeats, repeatsLen, 7, results);
    printf("All 7s: ");
    printArray(results, count);
    printf("\n");

    /* Conditional search */
    printf("\n=== Conditional search ===\n");
    printf("First > 6: index %d (value %d)\n",
           findFirstGreaterThan(numbers, len, 6),
           numbers[findFirstGreaterThan(numbers, len, 6)]);

    /* String search */
    printf("\n=== String search ===\n");
    printf("'a' in \"banana\": %d\n", searchChar("banana", 'a'));
    printf("'z' in \"banana\": %d\n", searchChar("banana", 'z'));

    /* Performance at scale */
    printf("\n=== Performance at scale ===\n");

    int sizes[] = {100, 10000, 100000};
    for (int s = 0; s < 3; s++) {
        int size = sizes[s];
        int *arr = malloc(size * sizeof(int));
        for (int i = 0; i < size; i++) arr[i] = i;

        int bestComps, worstComps, avgComps;

        linearSearchCounted(arr, size, 0, &bestComps);          /* best: first */
        linearSearchCounted(arr, size, -1, &worstComps);        /* worst: not found */
        linearSearchCounted(arr, size, size / 2, &avgComps);    /* avg: middle */

        printf("n=%6d: best=%d, avg=%d, worst=%d\n",
               size, bestComps, avgComps, worstComps);

        free(arr);
    }

    return 0;
}

/* Expected output:
=== Basic linear search ===
Array: [4, 9, 2, 7, 5, 1, 8, 3]
Find 7: 3
Find 1: 5
Find 6: -1
=== Counting comparisons ===
Find 7: index=3, comparisons=4
Find 6: index=-1, comparisons=8
=== Find all occurrences ===
All 3s: [0, 2, 5]
All 7s: [1, 4, 7]
=== Conditional search ===
First > 6: index 1 (value 9)
=== String search ===
'a' in "banana": 1
'z' in "banana": -1
=== Performance at scale ===
n=   100: best=1, avg=51, worst=100
n= 10000: best=1, avg=5001, worst=10000
n=100000: best=1, avg=50001, worst=100000
*/
```

## Explanation

### Why -1 for "not found"?

Valid array indices are 0, 1, 2, ... — all non-negative. Returning `-1` is a convention that means "no valid index." It's a **sentinel value** — a special value outside the normal range that signals a condition. You'll see this pattern everywhere in DSA.

### Linear search is a building block

Many algorithms use linear search internally:

| Algorithm | Uses linear search for... |
|-----------|--------------------------|
| Insert into sorted array (Phase 02) | Finding the insertion position |
| Delete by value (Phase 02) | Finding the element to delete |
| Bubble sort (Phase 04) | Not exactly, but similar scanning |
| Hash table collision (Phase 09) | Searching the chain at a bucket |
| Graph adjacency list (Phase 14) | Checking if an edge exists |

### The "find all" variant skips early termination

Notice the difference:
- `linearSearch` returns immediately when it finds a match (early termination)
- `linearSearchAll` keeps going because there might be more matches

This is a design choice. "Find first" can stop early. "Find all" cannot — it must always check every element. Both are O(n) worst case, but "find first" is often faster in practice.

### Conditional search is powerful

Instead of searching for a specific value, `findFirstWhere` searches for any element matching a condition. In JavaScript, we pass the condition as a function (a **callback**). This pattern — searching with a predicate — is how `Array.prototype.find` and `Array.prototype.findIndex` work internally.

C doesn't have callbacks as easily, so we write specialized functions like `findFirstGreaterThan`. In Phase 06, we'll see how C function pointers can achieve something similar.

## Caution

**"Linear search is too slow for my use case."** Probably. If you're searching a sorted array repeatedly, use binary search (next tutorial). If you're searching by key frequently, use a hash table (Phase 09). Linear search is the fallback when no structure helps.

**"I forgot to handle the 'not found' case."** Always check for -1 (or null) before using the result. `arr[linearSearch(arr, target)]` crashes if the target isn't found and the function returns -1.

**"My linear search found the wrong duplicate."** `linearSearch` finds the *first* occurrence. If you want the last, search backward. If you want all, use `linearSearchAll`.

## Tips

- **Linear search is O(n) and there's no way around it for unsorted data.** The element could be anywhere, so you must potentially check everywhere.
- **For sorted data, you can do much better.** The next tutorial introduces binary search — O(log n). For 1 million elements, that's 20 comparisons instead of 500,000.
- **Use linear search as your correctness baseline.** When you implement a fancier search, test it against linear search to verify both give the same answer.
- Next: binary search — the algorithm that makes sorted data incredibly powerful.

## Practice Exercises

**Exercise 1 — Last occurrence**
Write a `linearSearchLast` function that returns the index of the *last* occurrence of the target. Example: `[3, 7, 3, 1, 7, 3]`, target `3` → returns `5`. Two approaches: search backward, or search forward but don't return early (update the result each time). Which is more efficient? Implement both in JS and C99.

**Exercise 2 — Search with minimum**
Write a function that finds the index of the minimum value in a subarray (from index `start` to index `end`). This is exactly what selection sort needs (Phase 04). Example: `[4, 9, 2, 7, 5]`, start=1, end=4 → returns `2` (value 2 is smallest in that range). Implement in both languages.

**Exercise 3 — Sentinel search**
There's a micro-optimization for linear search: place the target at the end of the array (as a **sentinel**), which eliminates the bounds check inside the loop. Implement this variant:
1. Save the last element
2. Place target at the last position
3. Search without checking `i < length`
4. If found at last position, check if it was the real last element or our sentinel
Compare the loop body of normal vs sentinel search — how many checks per iteration? Implement in both languages.
