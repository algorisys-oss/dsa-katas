---
id: binary-search-variants
phase: 4
phase_title: Searching
sequence: 3
title: Binary Search Variants — First, Last, Closest
hints:
  - Standard binary search finds ANY occurrence — variants control WHICH one
  - The key trick is not stopping when you find a match — keep narrowing to find the boundary
---

## Description

Standard binary search finds *an* element matching the target. But what if the array has duplicates?

```
Array: [1, 3, 5, 5, 5, 5, 8, 9]
Target: 5
Standard binary search might return index 2, 3, 4, or 5 — whichever mid happens to land on.
```

In practice, you often need:
- **First occurrence** — the leftmost matching index (index 2 above)
- **Last occurrence** — the rightmost matching index (index 5 above)
- **Insertion point** — where would the target go to keep the array sorted?
- **Closest value** — the element nearest to the target if it's not present

All of these are binary search with a twist: instead of returning immediately when you find a match, you **keep searching** to find the exact boundary.

### The mental model

Think of standard binary search as: "Is the target here? Found it!" The variants think differently:

- **Find first:** "Found a match, but is there an earlier one? Keep looking left."
- **Find last:** "Found a match, but is there a later one? Keep looking right."
- **Insertion point:** "Where does the sorted order break for this value?"

## Pseudocode

```
// Find the FIRST (leftmost) occurrence of target
FUNCTION findFirst(array, target)
    SET left ← 0
    SET right ← length(array) - 1
    SET result ← -1

    WHILE left ≤ right
        SET mid ← left + (right - left) / 2
        IF array[mid] = target
            SET result ← mid       // record this, but keep looking left
            SET right ← mid - 1
        ELSE IF array[mid] < target
            SET left ← mid + 1
        ELSE
            SET right ← mid - 1

    RETURN result

// Find the LAST (rightmost) occurrence of target
FUNCTION findLast(array, target)
    SET left ← 0
    SET right ← length(array) - 1
    SET result ← -1

    WHILE left ≤ right
        SET mid ← left + (right - left) / 2
        IF array[mid] = target
            SET result ← mid       // record this, but keep looking right
            SET left ← mid + 1
        ELSE IF array[mid] < target
            SET left ← mid + 1
        ELSE
            SET right ← mid - 1

    RETURN result

// Lower bound: first index where array[i] >= target
// (insertion point to keep array sorted)
FUNCTION lowerBound(array, target)
    SET left ← 0
    SET right ← length(array)     // note: can return length (past the end)
    WHILE left < right
        SET mid ← left + (right - left) / 2
        IF array[mid] < target
            SET left ← mid + 1
        ELSE
            SET right ← mid
    RETURN left
```

### Trace: findFirst on [1, 3, 5, 5, 5, 5, 8, 9], target 5

| Step | left | right | mid | arr[mid] | Action | result |
|------|------|-------|-----|----------|--------|--------|
| 1 | 0 | 7 | 3 | 5 | Match! Save 3, go left | 3 |
| 2 | 0 | 2 | 1 | 3 | 3 < 5, go right | 3 |
| 3 | 2 | 2 | 2 | 5 | Match! Save 2, go left | 2 |
| 4 | 2 | 1 | — | — | left > right, stop | 2 |

Returns 2 — the first occurrence.

### Trace: findLast on same array, target 5

| Step | left | right | mid | arr[mid] | Action | result |
|------|------|-------|-----|----------|--------|--------|
| 1 | 0 | 7 | 3 | 5 | Match! Save 3, go right | 3 |
| 2 | 4 | 7 | 5 | 5 | Match! Save 5, go right | 5 |
| 3 | 6 | 7 | 6 | 8 | 8 > 5, go left | 5 |
| 4 | 6 | 5 | — | — | left > right, stop | 5 |

Returns 5 — the last occurrence.

## JavaScript Implementation

```javascript
// binary-search-variants.js — first, last, bounds, closest

const arr = [1, 3, 5, 5, 5, 5, 8, 9];

// === FIND FIRST OCCURRENCE ===

function findFirst(arr, target) {
    let left = 0;
    let right = arr.length - 1;
    let result = -1;

    while (left <= right) {
        const mid = left + Math.floor((right - left) / 2);
        if (arr[mid] === target) {
            result = mid;         // save and keep looking left
            right = mid - 1;
        } else if (arr[mid] < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }
    return result;
}

// === FIND LAST OCCURRENCE ===

function findLast(arr, target) {
    let left = 0;
    let right = arr.length - 1;
    let result = -1;

    while (left <= right) {
        const mid = left + Math.floor((right - left) / 2);
        if (arr[mid] === target) {
            result = mid;         // save and keep looking right
            left = mid + 1;
        } else if (arr[mid] < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }
    return result;
}

// === COUNT OCCURRENCES (using first and last) ===

function countOccurrences(arr, target) {
    const first = findFirst(arr, target);
    if (first === -1) return 0;
    const last = findLast(arr, target);
    return last - first + 1;
}

console.log("=== First and Last ===");
console.log("Array:", arr);
console.log("First 5:", findFirst(arr, 5));     // 2
console.log("Last 5:", findLast(arr, 5));       // 5
console.log("Count of 5:", countOccurrences(arr, 5));  // 4
console.log("First 3:", findFirst(arr, 3));     // 1
console.log("Last 3:", findLast(arr, 3));       // 1 (only one occurrence)
console.log("First 7:", findFirst(arr, 7));     // -1 (not found)

// === LOWER BOUND: first index where arr[i] >= target ===

function lowerBound(arr, target) {
    let left = 0;
    let right = arr.length;

    while (left < right) {
        const mid = left + Math.floor((right - left) / 2);
        if (arr[mid] < target) {
            left = mid + 1;
        } else {
            right = mid;
        }
    }
    return left;
}

// === UPPER BOUND: first index where arr[i] > target ===

function upperBound(arr, target) {
    let left = 0;
    let right = arr.length;

    while (left < right) {
        const mid = left + Math.floor((right - left) / 2);
        if (arr[mid] <= target) {
            left = mid + 1;
        } else {
            right = mid;
        }
    }
    return left;
}

console.log("\n=== Bounds ===");
console.log("Array:", arr);
console.log("lowerBound(5):", lowerBound(arr, 5));  // 2 (first ≥ 5)
console.log("upperBound(5):", upperBound(arr, 5));  // 6 (first > 5)
console.log("lowerBound(6):", lowerBound(arr, 6));  // 6 (insertion point for 6)
console.log("upperBound(6):", upperBound(arr, 6));  // 6
console.log("lowerBound(0):", lowerBound(arr, 0));  // 0 (before everything)
console.log("lowerBound(10):", lowerBound(arr, 10)); // 8 (past the end)

// Count using bounds: upper - lower = count of target
console.log("Count of 5 via bounds:", upperBound(arr, 5) - lowerBound(arr, 5)); // 4

// === FIND CLOSEST VALUE ===

function findClosest(arr, target) {
    if (arr.length === 0) return -1;

    let left = 0;
    let right = arr.length - 1;

    while (left < right) {
        const mid = left + Math.floor((right - left) / 2);
        if (arr[mid] === target) return mid;

        if (arr[mid] < target) {
            left = mid + 1;
        } else {
            right = mid;
        }
    }

    // left is now the insertion point
    // Check left and left-1 to find which is closer
    if (left === 0) return 0;
    if (left === arr.length) return arr.length - 1;

    const diffLeft = Math.abs(arr[left] - target);
    const diffPrev = Math.abs(arr[left - 1] - target);

    return diffPrev <= diffLeft ? left - 1 : left;
}

console.log("\n=== Find closest ===");
const nums = [2, 5, 8, 12, 16, 23, 38, 56];
console.log("Array:", nums);
console.log("Closest to 10:", findClosest(nums, 10), "→", nums[findClosest(nums, 10)]);  // 8 or 12
console.log("Closest to 20:", findClosest(nums, 20), "→", nums[findClosest(nums, 20)]);  // 16 or 23
console.log("Closest to 1:", findClosest(nums, 1), "→", nums[findClosest(nums, 1)]);     // 2
console.log("Closest to 100:", findClosest(nums, 100), "→", nums[findClosest(nums, 100)]); // 56

// === PRACTICAL EXAMPLE: search in a range ===

function searchRange(arr, target) {
    const first = findFirst(arr, target);
    if (first === -1) return [-1, -1];
    const last = findLast(arr, target);
    return [first, last];
}

console.log("\n=== Search range ===");
const grades = [60, 70, 70, 75, 80, 80, 80, 85, 90, 90, 95, 100];
console.log("Range of 80:", searchRange(grades, 80));    // [4, 6]
console.log("Range of 90:", searchRange(grades, 90));    // [8, 9]
console.log("Range of 77:", searchRange(grades, 77));    // [-1, -1]

// Expected output:
// === First and Last ===
// Array: [1, 3, 5, 5, 5, 5, 8, 9]
// First 5: 2
// Last 5: 5
// Count of 5: 4
// First 3: 1
// Last 3: 1
// First 7: -1
// === Bounds ===
// lowerBound(5): 2
// upperBound(5): 6
// lowerBound(6): 6
// ...
// === Find closest ===
// Closest to 10: 2 → 8
// ...
// === Search range ===
// Range of 80: [4, 6]
// Range of 90: [8, 9]
// Range of 77: [-1, -1]
```

## C99 Implementation

```c
/* binary-search-variants.c */
/* Compile: gcc -std=c99 -Wall binary-search-variants.c -o bsv */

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

/* === FIND FIRST === */

int findFirst(int arr[], int length, int target) {
    int left = 0, right = length - 1, result = -1;

    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (arr[mid] == target) {
            result = mid;
            right = mid - 1;      /* keep looking left */
        } else if (arr[mid] < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }
    return result;
}

/* === FIND LAST === */

int findLast(int arr[], int length, int target) {
    int left = 0, right = length - 1, result = -1;

    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (arr[mid] == target) {
            result = mid;
            left = mid + 1;       /* keep looking right */
        } else if (arr[mid] < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }
    return result;
}

/* === LOWER BOUND === */

int lowerBound(int arr[], int length, int target) {
    int left = 0, right = length;

    while (left < right) {
        int mid = left + (right - left) / 2;
        if (arr[mid] < target) {
            left = mid + 1;
        } else {
            right = mid;
        }
    }
    return left;
}

/* === UPPER BOUND === */

int upperBound(int arr[], int length, int target) {
    int left = 0, right = length;

    while (left < right) {
        int mid = left + (right - left) / 2;
        if (arr[mid] <= target) {
            left = mid + 1;
        } else {
            right = mid;
        }
    }
    return left;
}

/* === FIND CLOSEST === */

int findClosest(int arr[], int length, int target) {
    if (length == 0) return -1;

    int pos = lowerBound(arr, length, target);

    if (pos == 0) return 0;
    if (pos == length) return length - 1;

    int diffRight = arr[pos] - target;
    int diffLeft = target - arr[pos - 1];

    return diffLeft <= diffRight ? pos - 1 : pos;
}

int main(void) {
    int arr[] = {1, 3, 5, 5, 5, 5, 8, 9};
    int len = 8;

    printf("Array: ");
    printArray(arr, len);
    printf("\n");

    /* First and Last */
    printf("\n=== First and Last ===\n");
    printf("First 5: %d\n", findFirst(arr, len, 5));     /* 2 */
    printf("Last 5: %d\n", findLast(arr, len, 5));       /* 5 */

    int first = findFirst(arr, len, 5);
    int last = findLast(arr, len, 5);
    printf("Count of 5: %d\n", first == -1 ? 0 : last - first + 1);  /* 4 */

    printf("First 7: %d\n", findFirst(arr, len, 7));     /* -1 */

    /* Bounds */
    printf("\n=== Bounds ===\n");
    printf("lowerBound(5): %d\n", lowerBound(arr, len, 5));    /* 2 */
    printf("upperBound(5): %d\n", upperBound(arr, len, 5));    /* 6 */
    printf("lowerBound(6): %d\n", lowerBound(arr, len, 6));    /* 6 */
    printf("Count via bounds: %d\n",
           upperBound(arr, len, 5) - lowerBound(arr, len, 5)); /* 4 */

    /* Closest */
    printf("\n=== Closest ===\n");
    int nums[] = {2, 5, 8, 12, 16, 23, 38, 56};
    int numsLen = 8;
    int idx;

    idx = findClosest(nums, numsLen, 10);
    printf("Closest to 10: index %d → value %d\n", idx, nums[idx]);

    idx = findClosest(nums, numsLen, 20);
    printf("Closest to 20: index %d → value %d\n", idx, nums[idx]);

    idx = findClosest(nums, numsLen, 1);
    printf("Closest to 1: index %d → value %d\n", idx, nums[idx]);

    /* Search range */
    printf("\n=== Search range ===\n");
    int grades[] = {60, 70, 70, 75, 80, 80, 80, 85, 90, 90, 95, 100};
    int gradesLen = 12;

    first = findFirst(grades, gradesLen, 80);
    last = findLast(grades, gradesLen, 80);
    printf("Range of 80: [%d, %d]\n", first, last);    /* [4, 6] */

    first = findFirst(grades, gradesLen, 77);
    last = findLast(grades, gradesLen, 77);
    printf("Range of 77: [%d, %d]\n", first, last);    /* [-1, -1] */

    return 0;
}
```

## Explanation

### The key difference: what happens on a match

| Variant | On match (`arr[mid] == target`) | Effect |
|---------|--------------------------------|--------|
| Standard | `return mid` | Stops immediately |
| Find first | `result = mid; right = mid - 1` | Saves result, searches left for earlier match |
| Find last | `result = mid; left = mid + 1` | Saves result, searches right for later match |
| Lower bound | `right = mid` | Narrows to first position ≥ target |
| Upper bound | `left = mid + 1` | Narrows to first position > target |

### Lower bound vs upper bound

```
Array: [1, 3, 5, 5, 5, 5, 8, 9]
Index:  0  1  2  3  4  5  6  7

lowerBound(5) = 2   ← first index where arr[i] >= 5
upperBound(5) = 6   ← first index where arr[i] > 5

The range [lowerBound, upperBound) contains all 5s: indices 2, 3, 4, 5
Count = upperBound - lowerBound = 6 - 2 = 4
```

Lower bound answers: "where does the target start?" Upper bound answers: "where does the target end?" Together, they define the range of all occurrences.

These are the same as C++'s `std::lower_bound` and `std::upper_bound`, and Python's `bisect_left` and `bisect_right`.

### Find closest: using lower bound as a building block

To find the closest value to a target:
1. Find the lower bound (insertion point)
2. The closest value is either at that position or the one before it
3. Compare distances to both and return the nearer one

Edge cases: if the insertion point is 0 (target is smaller than everything), the closest is the first element. If it's `length` (target is larger than everything), the closest is the last element.

### All variants are O(log n)

Every variant performs the same halving — at most log₂(n) iterations. The difference is only what happens when a match is found: stop vs continue. The continue variants might do a few more iterations, but still at most log₂(n) total.

## Caution

**"I mixed up `<` and `<=` in the lower bound loop."** Lower bound uses `while (left < right)` — NOT `left <= right`. Using `<=` here can cause an infinite loop because when `left == right`, `mid == left == right` and the loop never terminates.

**"My findFirst sometimes returns the wrong index."** Make sure you're using `right = mid - 1` (not `right = mid`) after saving the result. Without the `-1`, you might re-check the same element forever.

**"Lower bound returned `arr.length` — that's out of bounds!"** That's valid. It means the target is larger than every element. The lower bound is "past the end" — the position where you'd insert the target. Check for this before using it as an array index.

## Tips

- **findFirst + findLast = searchRange.** Many interview problems ask for the range of a target in a sorted array. Use both variants.
- **lowerBound is the most versatile variant.** It answers: "where would this value go?" — useful for insert-sorted, floor/ceiling, and nearest-value queries.
- **Practice all variants until they're instinctive.** The subtle differences (which direction to continue, `<` vs `<=`, `mid` vs `mid ± 1`) trip up even experienced programmers.
- Next: the two-pointer technique — another powerful pattern for working with sorted arrays.

## Practice Exercises

**Exercise 1 — Floor and ceiling**
Given a sorted array and a target:
- **Floor:** the largest element ≤ target
- **Ceiling:** the smallest element ≥ target
Example: `[2, 5, 8, 12, 16]`, target `10` → floor = 8, ceiling = 12.
Implement using lowerBound. Handle edge cases: target smaller than all elements (no floor), target larger than all (no ceiling). Both languages.

**Exercise 2 — Count in range**
Write a function that counts how many elements in a sorted array fall within a range `[low, high]`. Example: `[1, 3, 5, 7, 9, 11]`, low=4, high=9 → elements 5, 7, 9 → count = 3. Use lowerBound and upperBound. Time: O(log n). Both languages.

**Exercise 3 — Search in rotated sorted array**
A sorted array has been "rotated" — some elements from the beginning were moved to the end: `[4, 5, 6, 7, 0, 1, 2]` (originally `[0, 1, 2, 4, 5, 6, 7]`). Write a function to search for a target in O(log n). Hint: one half of the array is always sorted. Check which half the target could be in. Implement in both languages.
