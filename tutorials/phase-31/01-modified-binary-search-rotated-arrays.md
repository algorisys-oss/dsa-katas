---
id: modified-binary-search-rotated-arrays
phase: 31
phase_title: Binary Search and Stack Patterns
sequence: 1
title: Modified Binary Search — Rotated Arrays
hints:
  - In a rotated sorted array, one half is always sorted — use that to decide which half to search
  - Compare mid with the leftmost element to determine which half is sorted
  - Find minimum in rotated array is a special case — search toward the unsorted half
---

## Description

Back in Phase 04 you learned basic binary search: pick the middle, compare, throw away half the array. That worked because the array was fully sorted. But what if someone took a sorted array, chopped it at some point, and moved the front piece to the back? That is a **rotated sorted array**.

Imagine a clock face with the numbers 1 through 12. Now imagine someone spun the inner ring so that it reads `[7, 8, 9, 10, 11, 12, 1, 2, 3, 4, 5, 6]`. The numbers are still "in order" — they just wrap around. A rotated sorted array works the same way.

The beautiful insight is this: even after rotation, **at least one half of the array (left or right of mid) is always sorted**. If you can figure out which half is sorted, you can decide whether your target lives in that sorted half or in the other (unsorted) half. That single check is the engine behind every problem in this tutorial.

We will tackle three classic problems:

1. **Search in Rotated Sorted Array** (LeetCode 33) — find a target value, no duplicates.
2. **Find Minimum in Rotated Sorted Array** (LeetCode 153) — find the smallest element, no duplicates.
3. **Search in Rotated Sorted Array II** (LeetCode 81) — find a target value, duplicates allowed.

Here is what a rotated sorted array looks like if you plot the values:

```
Value
  |         *
  |       *
  |     *
  |   *               <-- "mountain" drops here (the rotation point)
  |                 *
  |               *
  |             *
  |           *
  +-----------------------------> Index
      0  1  2  3  4  5  6  7

  Array: [4, 5, 6, 7, 0, 1, 2, 3]
  Rotation point (minimum) is at index 4.
```

Notice the "cliff" — values rise, then suddenly drop, then rise again. The drop is where the rotation happened. Everything to the left of the drop is one sorted segment, everything to the right is another sorted segment.

## Pseudocode

### Search in Rotated Sorted Array (no duplicates)

```
FUNCTION searchRotated(nums, target)
    lo ← 0
    hi ← length(nums) - 1

    WHILE lo <= hi
        mid ← lo + (hi - lo) / 2

        IF nums[mid] = target
            RETURN mid

        // Determine which half is sorted
        IF nums[lo] <= nums[mid]
            // Left half [lo..mid] is sorted
            IF nums[lo] <= target AND target < nums[mid]
                hi ← mid - 1          // target is in the sorted left half
            ELSE
                lo ← mid + 1          // target is in the right half
        ELSE
            // Right half [mid..hi] is sorted
            IF nums[mid] < target AND target <= nums[hi]
                lo ← mid + 1          // target is in the sorted right half
            ELSE
                hi ← mid - 1          // target is in the left half

    RETURN -1
```

### Find Minimum in Rotated Sorted Array (no duplicates)

```
FUNCTION findMin(nums)
    lo ← 0
    hi ← length(nums) - 1

    WHILE lo < hi
        mid ← lo + (hi - lo) / 2

        IF nums[mid] > nums[hi]
            // Minimum is in the right half (after the cliff)
            lo ← mid + 1
        ELSE
            // Minimum is in the left half (or is mid itself)
            hi ← mid

    RETURN nums[lo]
```

### Search in Rotated Sorted Array with Duplicates

```
FUNCTION searchRotatedDuplicates(nums, target)
    lo ← 0
    hi ← length(nums) - 1

    WHILE lo <= hi
        mid ← lo + (hi - lo) / 2

        IF nums[mid] = target
            RETURN true

        // When duplicates make it ambiguous, shrink from both ends
        IF nums[lo] = nums[mid] AND nums[mid] = nums[hi]
            lo ← lo + 1
            hi ← hi - 1
        ELSE IF nums[lo] <= nums[mid]
            IF nums[lo] <= target AND target < nums[mid]
                hi ← mid - 1
            ELSE
                lo ← mid + 1
        ELSE
            IF nums[mid] < target AND target <= nums[hi]
                lo ← mid + 1
            ELSE
                hi ← mid - 1

    RETURN false
```

## JavaScript Implementation

```javascript
/**
 * Problem 1: Search in Rotated Sorted Array (LC 33)
 * Given a rotated sorted array with unique values, find the target's index.
 * Returns -1 if not found.
 * Time: O(log n)   Space: O(1)
 */
const searchRotated = (nums, target) => {
    let lo = 0;
    let hi = nums.length - 1;

    while (lo <= hi) {
        const mid = lo + Math.floor((hi - lo) / 2);

        if (nums[mid] === target) {
            return mid;
        }

        // Check which half is sorted
        if (nums[lo] <= nums[mid]) {
            // Left half is sorted
            if (nums[lo] <= target && target < nums[mid]) {
                hi = mid - 1; // target is in the sorted left half
            } else {
                lo = mid + 1; // target must be in the right half
            }
        } else {
            // Right half is sorted
            if (nums[mid] < target && target <= nums[hi]) {
                lo = mid + 1; // target is in the sorted right half
            } else {
                hi = mid - 1; // target must be in the left half
            }
        }
    }

    return -1;
};

/**
 * Problem 2: Find Minimum in Rotated Sorted Array (LC 153)
 * Given a rotated sorted array with unique values, find the minimum element.
 * Time: O(log n)   Space: O(1)
 */
const findMin = (nums) => {
    let lo = 0;
    let hi = nums.length - 1;

    while (lo < hi) {
        const mid = lo + Math.floor((hi - lo) / 2);

        if (nums[mid] > nums[hi]) {
            // The cliff is to the right of mid, so minimum is there
            lo = mid + 1;
        } else {
            // mid could be the minimum, so keep it in the range
            hi = mid;
        }
    }

    return nums[lo];
};

/**
 * Problem 3: Search in Rotated Sorted Array II (LC 81)
 * Same as Problem 1 but duplicates are allowed. Returns true/false.
 * Time: O(log n) average, O(n) worst case   Space: O(1)
 */
const searchRotatedDuplicates = (nums, target) => {
    let lo = 0;
    let hi = nums.length - 1;

    while (lo <= hi) {
        const mid = lo + Math.floor((hi - lo) / 2);

        if (nums[mid] === target) {
            return true;
        }

        // Ambiguous case: lo, mid, and hi all equal — shrink from both ends
        if (nums[lo] === nums[mid] && nums[mid] === nums[hi]) {
            lo++;
            hi--;
        } else if (nums[lo] <= nums[mid]) {
            // Left half is sorted
            if (nums[lo] <= target && target < nums[mid]) {
                hi = mid - 1;
            } else {
                lo = mid + 1;
            }
        } else {
            // Right half is sorted
            if (nums[mid] < target && target <= nums[hi]) {
                lo = mid + 1;
            } else {
                hi = mid - 1;
            }
        }
    }

    return false;
};

// --- Tests ---
console.log("=== Search in Rotated Sorted Array ===");
console.log(searchRotated([4, 5, 6, 7, 0, 1, 2], 0));   // 4
console.log(searchRotated([4, 5, 6, 7, 0, 1, 2], 3));   // -1
console.log(searchRotated([1], 0));                       // -1
console.log(searchRotated([6, 7, 1, 2, 3, 4, 5], 7));   // 1

console.log("\n=== Find Minimum in Rotated Sorted Array ===");
console.log(findMin([3, 4, 5, 1, 2]));                   // 1
console.log(findMin([4, 5, 6, 7, 0, 1, 2]));             // 0
console.log(findMin([11, 13, 15, 17]));                   // 11 (not rotated)

console.log("\n=== Search with Duplicates ===");
console.log(searchRotatedDuplicates([2, 5, 6, 0, 0, 1, 2], 0));  // true
console.log(searchRotatedDuplicates([2, 5, 6, 0, 0, 1, 2], 3));  // false
console.log(searchRotatedDuplicates([1, 1, 1, 1, 1, 1, 1], 1));  // true

// Expected output:
// === Search in Rotated Sorted Array ===
// 4
// -1
// -1
// 1
//
// === Find Minimum in Rotated Sorted Array ===
// 1
// 0
// 11
//
// === Search with Duplicates ===
// true
// false
// true
```

## C99 Implementation

```c
#include <stdio.h>
#include <stdbool.h>

/*
 * Problem 1: Search in Rotated Sorted Array (LC 33)
 * Time: O(log n)   Space: O(1)
 */
int searchRotated(int nums[], int size, int target) {
    int lo = 0;
    int hi = size - 1;

    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;

        if (nums[mid] == target) {
            return mid;
        }

        if (nums[lo] <= nums[mid]) {
            /* Left half is sorted */
            if (nums[lo] <= target && target < nums[mid]) {
                hi = mid - 1;
            } else {
                lo = mid + 1;
            }
        } else {
            /* Right half is sorted */
            if (nums[mid] < target && target <= nums[hi]) {
                lo = mid + 1;
            } else {
                hi = mid - 1;
            }
        }
    }

    return -1;
}

/*
 * Problem 2: Find Minimum in Rotated Sorted Array (LC 153)
 * Time: O(log n)   Space: O(1)
 */
int findMin(int nums[], int size) {
    int lo = 0;
    int hi = size - 1;

    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;

        if (nums[mid] > nums[hi]) {
            lo = mid + 1;
        } else {
            hi = mid;
        }
    }

    return nums[lo];
}

/*
 * Problem 3: Search in Rotated Sorted Array II (LC 81)
 * Time: O(log n) average, O(n) worst case   Space: O(1)
 */
bool searchRotatedDuplicates(int nums[], int size, int target) {
    int lo = 0;
    int hi = size - 1;

    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;

        if (nums[mid] == target) {
            return true;
        }

        /* Ambiguous case: all three are equal, shrink both ends */
        if (nums[lo] == nums[mid] && nums[mid] == nums[hi]) {
            lo++;
            hi--;
        } else if (nums[lo] <= nums[mid]) {
            /* Left half is sorted */
            if (nums[lo] <= target && target < nums[mid]) {
                hi = mid - 1;
            } else {
                lo = mid + 1;
            }
        } else {
            /* Right half is sorted */
            if (nums[mid] < target && target <= nums[hi]) {
                lo = mid + 1;
            } else {
                hi = mid - 1;
            }
        }
    }

    return false;
}

int main(void) {
    /* --- Search in Rotated Sorted Array --- */
    printf("=== Search in Rotated Sorted Array ===\n");
    int a1[] = {4, 5, 6, 7, 0, 1, 2};
    printf("%d\n", searchRotated(a1, 7, 0));   /* 4  */

    int a2[] = {4, 5, 6, 7, 0, 1, 2};
    printf("%d\n", searchRotated(a2, 7, 3));   /* -1 */

    int a3[] = {1};
    printf("%d\n", searchRotated(a3, 1, 0));   /* -1 */

    int a4[] = {6, 7, 1, 2, 3, 4, 5};
    printf("%d\n", searchRotated(a4, 7, 7));   /* 1  */

    /* --- Find Minimum in Rotated Sorted Array --- */
    printf("\n=== Find Minimum in Rotated Sorted Array ===\n");
    int b1[] = {3, 4, 5, 1, 2};
    printf("%d\n", findMin(b1, 5));            /* 1  */

    int b2[] = {4, 5, 6, 7, 0, 1, 2};
    printf("%d\n", findMin(b2, 7));            /* 0  */

    int b3[] = {11, 13, 15, 17};
    printf("%d\n", findMin(b3, 4));            /* 11 */

    /* --- Search with Duplicates --- */
    printf("\n=== Search with Duplicates ===\n");
    int c1[] = {2, 5, 6, 0, 0, 1, 2};
    printf("%s\n", searchRotatedDuplicates(c1, 7, 0) ? "true" : "false");  /* true  */

    int c2[] = {2, 5, 6, 0, 0, 1, 2};
    printf("%s\n", searchRotatedDuplicates(c2, 7, 3) ? "true" : "false");  /* false */

    int c3[] = {1, 1, 1, 1, 1, 1, 1};
    printf("%s\n", searchRotatedDuplicates(c3, 7, 1) ? "true" : "false");  /* true  */

    return 0;
}

/* Expected output:
 * === Search in Rotated Sorted Array ===
 * 4
 * -1
 * -1
 * 1
 *
 * === Find Minimum in Rotated Sorted Array ===
 * 1
 * 0
 * 11
 *
 * === Search with Duplicates ===
 * true
 * false
 * true
 */
```

## Explanation

### Why does the "one half is always sorted" trick work?

Picture the rotated array as two ascending staircases glued together, with the second staircase starting lower than where the first one ended. When you pick `mid`, you split the array into a left part `[lo..mid]` and a right part `[mid..hi]`. One of these parts is entirely within one staircase (sorted), and the other part straddles the "cliff" (unsorted).

Let us trace through `searchRotated([4, 5, 6, 7, 0, 1, 2], 0)`:

```
Step 1: lo=0, hi=6, mid=3
        nums = [4, 5, 6, 7, 0, 1, 2]
                lo       mid       hi
        nums[lo]=4 <= nums[mid]=7  -->  left half [4,5,6,7] is sorted
        Is 4 <= 0 < 7?  No.       -->  target is NOT in the sorted left half
        Move lo = mid + 1 = 4

Step 2: lo=4, hi=6, mid=5
        nums = [4, 5, 6, 7, 0, 1, 2]
                            lo mid hi
        nums[lo]=0 <= nums[mid]=1  -->  left half [0,1] is sorted
        Is 0 <= 0 < 1?  Yes!      -->  target IS in the sorted left half
        Move hi = mid - 1 = 4

Step 3: lo=4, hi=4, mid=4
        nums[mid]=0 == target=0   -->  Found! Return 4.
```

### How does findMin work?

The minimum element is at the rotation point — the "cliff." We compare `nums[mid]` with `nums[hi]`:

- If `nums[mid] > nums[hi]`, the cliff is somewhere to the right of `mid`, so the minimum is in `[mid+1..hi]`.
- Otherwise, the minimum is in `[lo..mid]` (mid itself could be the minimum, so we set `hi = mid`, not `hi = mid - 1`).

### Why do duplicates ruin everything?

Consider `[1, 1, 1, 0, 1]`. Here `nums[lo] = 1`, `nums[mid] = 1`, `nums[hi] = 1`. You cannot tell which half is sorted — both look identical from the endpoints. The only safe move is to shrink the window by incrementing `lo` and decrementing `hi`. This means in the worst case (all duplicates) you visit every element, giving O(n).

## Caution

**1. Off-by-one in the boundary checks.** The conditions `nums[lo] <= target` and `target < nums[mid]` use `<=` on one side and strict `<` on the other. Mixing these up is the number one source of bugs. Remember: `mid` has already been checked (it is not the target), so you exclude it with `<`. But `lo` has NOT been checked against target yet, so you include it with `<=`.

**2. Using `lo < hi` vs `lo <= hi`.** For `searchRotated`, you use `lo <= hi` because you need to check every index including the case where `lo == hi`. For `findMin`, you use `lo < hi` because when `lo == hi` you have already narrowed down to one element — that is the answer. Using the wrong loop condition will cause infinite loops or missed elements.

**3. Integer overflow in mid calculation.** Always write `mid = lo + (hi - lo) / 2` instead of `mid = (lo + hi) / 2`. In C99, if `lo` and `hi` are both large, their sum can overflow a 32-bit int. JavaScript does not have this problem with typical array sizes (numbers are 64-bit floats), but the safe formula is a good habit.

**4. Forgetting the "not rotated" case.** An array like `[1, 2, 3, 4, 5]` is technically "rotated by 0." All three algorithms handle this correctly because the left half will always be identified as sorted and the logic proceeds normally. But if you add special-case code, make sure it does not break this scenario.

**5. Duplicates worst case.** With duplicates, your O(log n) guarantee disappears. An array like `[1, 1, 1, 1, 1, 1]` with target `2` will degrade to O(n). There is no way around this — be aware of it in interviews.

## Tips

- **Draw the "mountain" diagram.** When you are stuck on a rotated array problem, sketch the value-vs-index plot. The two ascending segments and the cliff between them make the logic visual and intuitive.

- **Template for rotated search.** The pattern is always: (1) compute mid, (2) check if mid is the answer, (3) figure out which half is sorted, (4) check if target is in the sorted half, (5) move `lo` or `hi`. Memorize this five-step skeleton and you can handle any variant.

- **findMin is simpler than search.** You do not need to track a target — you only need to move toward the unsorted side. Compare `nums[mid]` with `nums[hi]` and you are done.

- **Connect to the next tutorial.** In Tutorial 02, you will see that binary search does not even need an array — you can binary search the *answer space*. The core idea (eliminate half the possibilities each step) is the same; only the domain changes.

- **Test edge cases.** Always test: single element, two elements, not rotated at all, rotated by 1, rotated by `n-1`, target at boundaries.

## Practice Exercises

**Exercise 1: Find the rotation count.**
Given a rotated sorted array with unique elements, determine how many times it was rotated. For example, `[4, 5, 6, 7, 0, 1, 2]` was rotated 4 times (the minimum is at index 4). Hint: the index of the minimum element equals the rotation count.

**Exercise 2: Search in a rotated array and return the original index.**
Given a rotated sorted array and a target, return the index the target would have had in the *original* (non-rotated) sorted array. For `[4, 5, 6, 7, 0, 1, 2]` with target `0`, the rotated index is 4, the rotation count is 4, and the original index is `(4 - 4 + 7) % 7 = 0`. Implement this using your `searchRotated` and `findMin` functions together.

**Exercise 3: Find the peak in a "mountain array."**
A mountain array rises to a peak then falls: `[1, 3, 5, 7, 6, 4, 2]`. Use binary search to find the peak element's index. Hint: compare `nums[mid]` with `nums[mid + 1]` to decide which direction the peak is in. This is like findMin but inverted — you are looking for the maximum instead.
