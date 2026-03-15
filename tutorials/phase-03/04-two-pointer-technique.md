---
id: two-pointer-technique
phase: 3
phase_title: Searching
sequence: 4
title: Two Pointer Technique
hints:
  - Two pointers moving toward each other (from ends) or in the same direction (fast/slow) can replace nested loops
  - If you see an O(n²) problem on a sorted array, ask "can two pointers solve this in O(n)?"
---

## Description

You've already used two pointers without knowing the name. The in-place array reverse from Phase 02? Two pointers — one at the start, one at the end, moving toward each other. The read-write filter? Two pointers — one scanning, one writing.

The **two-pointer technique** is a pattern where you maintain two index variables that move through an array in a coordinated way. It typically turns an O(n²) brute-force solution into an O(n) solution.

There are two main variants:

### 1. Opposite-direction pointers
One pointer starts at the beginning, one at the end. They move toward each other until they meet.

```
[2, 5, 8, 12, 16, 23, 38, 56]
 ↑                          ↑
left                      right
```

Used for: pair sum on sorted arrays, palindrome checking, container problems.

### 2. Same-direction pointers (fast/slow)
Both pointers start at the beginning. The "fast" pointer scans ahead while the "slow" pointer tracks a condition.

```
[1, 1, 2, 2, 3, 4, 4, 5]
 ↑
slow
 ↑
fast → → →
```

Used for: removing duplicates, partitioning, detecting cycles (Phase 06).

## Pseudocode

```
// PROBLEM 1: Pair sum on a SORTED array
// Given sorted array and target, find two elements that sum to target
// Brute force: O(n²). Two pointers: O(n).
FUNCTION twoSumSorted(array, target)
    SET left ← 0
    SET right ← length(array) - 1

    WHILE left < right
        SET sum ← array[left] + array[right]
        IF sum = target
            RETURN [left, right]
        ELSE IF sum < target
            SET left ← left + 1       // need a bigger sum
        ELSE
            SET right ← right - 1     // need a smaller sum

    RETURN "not found"

// PROBLEM 2: Remove duplicates from sorted array in-place
FUNCTION removeDuplicates(array)
    IF length(array) ≤ 1
        RETURN length(array)

    SET slow ← 0
    FOR fast ← 1 TO length(array) - 1
        IF array[fast] ≠ array[slow]
            SET slow ← slow + 1
            SET array[slow] ← array[fast]

    RETURN slow + 1    // new length

// PROBLEM 3: Is this string a palindrome?
FUNCTION isPalindrome(text)
    SET left ← 0
    SET right ← length(text) - 1

    WHILE left < right
        IF text[left] ≠ text[right]
            RETURN false
        SET left ← left + 1
        SET right ← right - 1

    RETURN true
```

### Trace: twoSumSorted([1, 3, 5, 7, 9, 11], target 12)

```
 [1, 3, 5, 7, 9, 11]
  ↑               ↑     sum = 1+11 = 12 = target → FOUND [0, 5]
```

Found immediately! But let's trace target 10:

| left | right | arr[left] | arr[right] | sum | Action |
|------|-------|-----------|-----------|-----|--------|
| 0 | 5 | 1 | 11 | 12 | 12 > 10, right-- |
| 0 | 4 | 1 | 9 | 10 | 10 = 10, FOUND [0, 4] |

Only 2 steps. Brute force would check up to 15 pairs.

### Why does opposite-direction work on sorted data?

If the sum is too big, we need smaller values. The largest value is at `right`, so decrementing `right` gives a smaller element. If the sum is too small, incrementing `left` gives a larger element. Because the array is sorted, these moves always go in the right direction.

## JavaScript Implementation

```javascript
// two-pointers.js — opposite-direction and same-direction patterns

// ============================================================
// OPPOSITE DIRECTION: Pair sum on sorted array
// ============================================================

function twoSumSorted(arr, target) {
    let left = 0;
    let right = arr.length - 1;
    let steps = 0;

    while (left < right) {
        steps++;
        const sum = arr[left] + arr[right];

        if (sum === target) {
            return { indices: [left, right], values: [arr[left], arr[right]], steps };
        } else if (sum < target) {
            left++;       // need bigger sum
        } else {
            right--;      // need smaller sum
        }
    }
    return { indices: null, steps };
}

console.log("=== Two Sum (sorted) ===");
const sorted = [1, 3, 5, 7, 9, 11, 15, 20];
console.log("Array:", sorted);
console.log("Target 12:", twoSumSorted(sorted, 12));
console.log("Target 16:", twoSumSorted(sorted, 16));
console.log("Target 100:", twoSumSorted(sorted, 100));

// Compare with brute force
function twoSumBrute(arr, target) {
    let steps = 0;
    for (let i = 0; i < arr.length - 1; i++) {
        for (let j = i + 1; j < arr.length; j++) {
            steps++;
            if (arr[i] + arr[j] === target) {
                return { indices: [i, j], steps };
            }
        }
    }
    return { indices: null, steps };
}

console.log("\nBrute force target 16:", twoSumBrute(sorted, 16));
console.log("Two-pointer target 16:", twoSumSorted(sorted, 16));
// Notice: two-pointer uses fewer steps

// ============================================================
// OPPOSITE DIRECTION: Palindrome check
// ============================================================

function isPalindrome(str) {
    let left = 0;
    let right = str.length - 1;

    while (left < right) {
        if (str[left] !== str[right]) {
            return false;
        }
        left++;
        right--;
    }
    return true;
}

console.log("\n=== Palindrome ===");
console.log("'racecar':", isPalindrome("racecar"));     // true
console.log("'hello':", isPalindrome("hello"));           // false
console.log("'abcba':", isPalindrome("abcba"));           // true
console.log("'a':", isPalindrome("a"));                   // true
console.log("'':", isPalindrome(""));                      // true

// ============================================================
// OPPOSITE DIRECTION: Container with most water
// ============================================================
// Given heights, find two lines that form a container holding the most water
// Water = min(height[left], height[right]) × (right - left)

function maxWater(heights) {
    let left = 0;
    let right = heights.length - 1;
    let maxArea = 0;

    while (left < right) {
        const width = right - left;
        const height = Math.min(heights[left], heights[right]);
        const area = width * height;

        if (area > maxArea) {
            maxArea = area;
        }

        // Move the shorter side — it's the bottleneck
        if (heights[left] < heights[right]) {
            left++;
        } else {
            right--;
        }
    }
    return maxArea;
}

console.log("\n=== Max water ===");
console.log("Heights [1,8,6,2,5,4,8,3,7]:", maxWater([1, 8, 6, 2, 5, 4, 8, 3, 7]));  // 49

// ============================================================
// SAME DIRECTION: Remove duplicates from sorted array
// ============================================================

function removeDuplicates(arr) {
    if (arr.length <= 1) return arr.length;

    let slow = 0;
    for (let fast = 1; fast < arr.length; fast++) {
        if (arr[fast] !== arr[slow]) {
            slow++;
            arr[slow] = arr[fast];
        }
    }

    const newLength = slow + 1;
    arr.length = newLength;    // shrink
    return newLength;
}

console.log("\n=== Remove duplicates (sorted) ===");
const withDups = [1, 1, 2, 2, 3, 4, 4, 5, 5, 5];
console.log("Before:", [...withDups]);
const newLen = removeDuplicates(withDups);
console.log("After:", withDups, "length:", newLen);
// [1, 2, 3, 4, 5], length: 5

// ============================================================
// SAME DIRECTION: Move zeros to end
// ============================================================

function moveZerosToEnd(arr) {
    let slow = 0;    // next position for a non-zero element

    // Fast pointer scans for non-zeros
    for (let fast = 0; fast < arr.length; fast++) {
        if (arr[fast] !== 0) {
            // Swap to put non-zero at slow's position
            const temp = arr[slow];
            arr[slow] = arr[fast];
            arr[fast] = temp;
            slow++;
        }
    }
}

console.log("\n=== Move zeros to end ===");
const zeros = [0, 1, 0, 3, 12, 0, 7];
console.log("Before:", [...zeros]);
moveZerosToEnd(zeros);
console.log("After:", zeros);
// [1, 3, 12, 7, 0, 0, 0]

// ============================================================
// SAME DIRECTION: Merge two sorted arrays
// ============================================================

function mergeSorted(arr1, arr2) {
    const result = [];
    let i = 0;     // pointer for arr1
    let j = 0;     // pointer for arr2

    while (i < arr1.length && j < arr2.length) {
        if (arr1[i] <= arr2[j]) {
            result.push(arr1[i]);
            i++;
        } else {
            result.push(arr2[j]);
            j++;
        }
    }

    // Remaining elements (one array is exhausted)
    while (i < arr1.length) result.push(arr1[i++]);
    while (j < arr2.length) result.push(arr2[j++]);

    return result;
}

console.log("\n=== Merge sorted arrays ===");
console.log(mergeSorted([1, 4, 7, 10], [2, 3, 5, 8, 9]));
// [1, 2, 3, 4, 5, 7, 8, 9, 10]

// Expected output:
// === Two Sum (sorted) ===
// Array: [1, 3, 5, 7, 9, 11, 15, 20]
// Target 12: { indices: [1, 4], values: [3, 9], steps: 3 }
// Target 16: { indices: [1, 6], values: [3, 15]... (or other valid pair) }
// ...
// === Palindrome ===
// 'racecar': true
// 'hello': false
// ...
// === Remove duplicates (sorted) ===
// Before: [1, 1, 2, 2, 3, 4, 4, 5, 5, 5]
// After: [1, 2, 3, 4, 5] length: 5
// === Move zeros to end ===
// Before: [0, 1, 0, 3, 12, 0, 7]
// After: [1, 3, 12, 7, 0, 0, 0]
// === Merge sorted arrays ===
// [1, 2, 3, 4, 5, 7, 8, 9, 10]
```

## C99 Implementation

```c
/* two-pointers.c */
/* Compile: gcc -std=c99 -Wall two-pointers.c -o two-pointers */

#include <stdio.h>
#include <string.h>

void printArray(int arr[], int length) {
    printf("[");
    for (int i = 0; i < length; i++) {
        printf("%d", arr[i]);
        if (i < length - 1) printf(", ");
    }
    printf("]\n");
}

/* === OPPOSITE: Two sum sorted === */

int twoSumSorted(int arr[], int length, int target, int *idx1, int *idx2) {
    int left = 0, right = length - 1;

    while (left < right) {
        int sum = arr[left] + arr[right];
        if (sum == target) {
            *idx1 = left;
            *idx2 = right;
            return 1;
        } else if (sum < target) {
            left++;
        } else {
            right--;
        }
    }
    return 0;   /* not found */
}

/* === OPPOSITE: Palindrome === */

int isPalindrome(const char *str) {
    int left = 0;
    int right = strlen(str) - 1;

    while (left < right) {
        if (str[left] != str[right]) return 0;
        left++;
        right--;
    }
    return 1;
}

/* === SAME: Remove duplicates in sorted array === */

int removeDuplicates(int arr[], int length) {
    if (length <= 1) return length;

    int slow = 0;
    for (int fast = 1; fast < length; fast++) {
        if (arr[fast] != arr[slow]) {
            slow++;
            arr[slow] = arr[fast];
        }
    }
    return slow + 1;
}

/* === SAME: Move zeros to end === */

void moveZerosToEnd(int arr[], int length) {
    int slow = 0;

    for (int fast = 0; fast < length; fast++) {
        if (arr[fast] != 0) {
            int temp = arr[slow];
            arr[slow] = arr[fast];
            arr[fast] = temp;
            slow++;
        }
    }
}

/* === SAME DIRECTION (two arrays): Merge sorted === */

int mergeSorted(int arr1[], int len1, int arr2[], int len2, int result[]) {
    int i = 0, j = 0, k = 0;

    while (i < len1 && j < len2) {
        if (arr1[i] <= arr2[j]) {
            result[k++] = arr1[i++];
        } else {
            result[k++] = arr2[j++];
        }
    }

    while (i < len1) result[k++] = arr1[i++];
    while (j < len2) result[k++] = arr2[j++];

    return k;
}

/* === OPPOSITE: Reverse array (the original two-pointer!) === */

void reverseArray(int arr[], int length) {
    int left = 0, right = length - 1;
    while (left < right) {
        int temp = arr[left];
        arr[left] = arr[right];
        arr[right] = temp;
        left++;
        right--;
    }
}

int main(void) {
    /* Two sum */
    printf("=== Two Sum (sorted) ===\n");
    int sorted[] = {1, 3, 5, 7, 9, 11, 15, 20};
    int idx1, idx2;

    if (twoSumSorted(sorted, 8, 12, &idx1, &idx2)) {
        printf("Target 12: [%d, %d] → %d + %d\n",
               idx1, idx2, sorted[idx1], sorted[idx2]);
    }

    /* Palindrome */
    printf("\n=== Palindrome ===\n");
    printf("'racecar': %d\n", isPalindrome("racecar"));    /* 1 */
    printf("'hello': %d\n", isPalindrome("hello"));         /* 0 */
    printf("'abcba': %d\n", isPalindrome("abcba"));         /* 1 */

    /* Remove duplicates */
    printf("\n=== Remove duplicates ===\n");
    int dups[] = {1, 1, 2, 2, 3, 4, 4, 5, 5, 5};
    printf("Before: ");
    printArray(dups, 10);
    int newLen = removeDuplicates(dups, 10);
    printf("After:  ");
    printArray(dups, newLen);

    /* Move zeros */
    printf("\n=== Move zeros to end ===\n");
    int zeros[] = {0, 1, 0, 3, 12, 0, 7};
    printf("Before: ");
    printArray(zeros, 7);
    moveZerosToEnd(zeros, 7);
    printf("After:  ");
    printArray(zeros, 7);

    /* Merge sorted */
    printf("\n=== Merge sorted ===\n");
    int a[] = {1, 4, 7, 10};
    int b[] = {2, 3, 5, 8, 9};
    int merged[9];
    int mergedLen = mergeSorted(a, 4, b, 5, merged);
    printf("Merged: ");
    printArray(merged, mergedLen);

    /* Reverse */
    printf("\n=== Reverse (the original two-pointer) ===\n");
    int rev[] = {10, 20, 30, 40, 50};
    printf("Before: ");
    printArray(rev, 5);
    reverseArray(rev, 5);
    printf("After:  ");
    printArray(rev, 5);

    return 0;
}
```

## Explanation

### Pattern cheat sheet

| Pattern | Pointers | Movement | Time | Use case |
|---------|----------|----------|------|----------|
| Opposite (converge) | left=0, right=end | Move toward center | O(n) | Pair sum, palindrome, reverse |
| Same (fast/slow) | both start at 0 | Fast scans, slow tracks | O(n) | Remove dups, partition, filter |
| Two arrays | one per array | Each advances independently | O(n+m) | Merge sorted, intersection |

### Why two pointers beat brute force

**Pair sum brute force:** Two nested loops = O(n²). Check every pair.
**Pair sum two-pointer:** One pass from both ends = O(n). Each pointer moves at most n times total.

The insight: on sorted data, the comparison tells you *which* pointer to move. The brute force approach ignores the sorted structure.

### The merge pattern previews merge sort

The `mergeSorted` function takes two sorted arrays and produces one sorted array. This is exactly the **merge** step of merge sort (Phase 08). Understanding it now means you're already halfway to understanding one of the most important sorting algorithms.

### Same-direction pointer: slow is the "writer"

In `removeDuplicates` and `moveZerosToEnd`, the slow pointer marks "where to write next." The fast pointer scouts ahead. This is the read-write technique from Phase 02 Tutorial 06 — now with a name.

```
removeDuplicates([1, 1, 2, 2, 3]):

  fast=0: arr[0]=1, slow=0. Same as arr[slow]? No (first element).
  fast=1: arr[1]=1, arr[slow]=1. Same? Yes → skip.
  fast=2: arr[2]=2, arr[slow]=1. Different → slow++, write. arr=[1,2,2,2,3]
  fast=3: arr[3]=2, arr[slow]=2. Same? Yes → skip.
  fast=4: arr[4]=3, arr[slow]=2. Different → slow++, write. arr=[1,2,3,2,3]

  Result (first slow+1 elements): [1, 2, 3]
```

## Caution

**"I used two pointers on an unsorted array for pair sum."** It won't work. Opposite-direction two-pointer for pair sum requires sorted data. For unsorted data, use the hash set approach from Phase 02.

**"My pointers crossed without finding the answer."** That means no valid pair/match exists. Always handle the "not found" case.

**"I forgot `left < right` and used `left <= right` in palindrome check."** For palindrome, both work — but `left < right` is correct because when they meet at the same index (odd-length string), the middle character matches itself and doesn't need checking.

**"The merge function creates a new array — is there an in-place version?"** Yes, but it's much more complex. The standard merge always uses O(n) extra space. We'll see this when we study merge sort.

## Tips

- **Whenever you see a sorted array problem solvable in O(n²), ask: "Can two pointers solve this in O(n)?"** The answer is often yes.
- **The two-pointer technique is one of the most asked patterns in coding interviews.** Master pair sum, palindrome, remove duplicates, and merge — these cover most applications.
- **Phase 03 is complete!** You now have a solid searching toolkit: linear search O(n) for unsorted data, binary search O(log n) for sorted data, binary search variants for boundaries, and two pointers for pair/partition problems. In Phase 04, we'll sort arrays — which enables binary search on any data.

## Practice Exercises

**Exercise 1 — Three sum**
Given a sorted array, find three elements that sum to a target. Strategy: fix one element with a loop, then use two pointers on the remaining elements. Time: O(n²) — which is better than the O(n³) brute force. Implement in both languages.

Example: `[1, 2, 3, 4, 5, 6]`, target `10` → `[1, 3, 6]` or `[1, 4, 5]` or `[2, 3, 5]`.

**Exercise 2 — Sorted squares**
Given a sorted array that may contain negatives, return a new array of each element squared, in sorted order. Example: `[-4, -1, 0, 3, 10]` → `[0, 1, 9, 16, 100]`. Use opposite-direction two pointers (the largest squares come from the extremes). Time: O(n). Implement in both languages.

**Exercise 3 — Intersection of two sorted arrays**
Given two sorted arrays, find all elements that appear in both. Example: `[1, 2, 4, 5, 6]` and `[2, 3, 5, 7]` → `[2, 5]`. Use the two-array pointer pattern (like merge, but only collect matches). Time: O(n + m). Implement in both languages.
