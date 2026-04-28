---
id: sliding-window-fixed-size
phase: 28
phase_title: Array Scanning Patterns
sequence: 2
title: Sliding Window — Fixed Size
hints:
  - Instead of recalculating from scratch, add the new element and remove the old one
  - The window always has exactly K elements — slide it one position at a time
  - This turns an O(n × k) brute force into O(n)
---

## Description

Imagine you're sitting on a train, looking out through a window. The window has a fixed width — it always shows the same number of buildings, fields, or whatever is outside. As the train moves forward, new scenery enters from one side and old scenery disappears from the other. You don't need to take a fresh photograph of the entire landscape every time the train moves an inch. You just note what appeared and what vanished.

That's exactly how the **sliding window** technique works on arrays. When you need to examine every contiguous subarray of size K, the brute-force approach recalculates the answer from scratch for each subarray. The sliding window approach is smarter: it adjusts the previous answer by adding the new element entering the window and removing the element leaving it.

### Why this matters

Consider the problem: "Find the maximum sum of any contiguous subarray of size K." With brute force, you'd compute the sum of each subarray independently:

```
Array: [2, 1, 5, 1, 3, 2]   k = 3

Brute force:
  sum(2, 1, 5) = 8    — 3 additions
  sum(1, 5, 1) = 7    — 3 additions
  sum(5, 1, 3) = 9    — 3 additions
  sum(1, 3, 2) = 6    — 3 additions
  Total: 12 additions → O(n × k)
```

With a sliding window, you compute the first sum once, then slide:

```
Sliding window:
  sum(2, 1, 5) = 8        — 3 additions (initial window)
  8 - 2 + 1 = 7           — 1 subtraction + 1 addition
  7 - 1 + 3 = 9           — 1 subtraction + 1 addition
  9 - 5 + 2 = 6           — 1 subtraction + 1 addition
  Total: 3 + 3×2 = 9 ops → O(n)
```

For small K the difference is negligible, but when K is large (say 10,000) and the array has millions of elements, this goes from billions of operations down to millions. That's the power of the pattern.

### The pattern trigger

When you see a problem that says any of the following, think "fixed-size sliding window":

- "Find the max/min/average of all contiguous subarrays of size K"
- "Check if any subarray of size K satisfies a condition"
- "Count something across all windows of size K"

The key phrase is **contiguous subarray of fixed size**.

### Visual walkthrough

Here's the window sliding step by step:

```
Array: [2, 1, 5, 1, 3, 2]   k = 3

Step 1:  [2, 1, 5, 1, 3, 2]
          ─────────
          window = {2, 1, 5}   sum = 8

Step 2:  [2, 1, 5, 1, 3, 2]
             ─────────
          window = {1, 5, 1}   sum = 8 - 2 + 1 = 7
                                    old ↗       ↖ new

Step 3:  [2, 1, 5, 1, 3, 2]
                ─────────
          window = {5, 1, 3}   sum = 7 - 1 + 3 = 9
                                    old ↗       ↖ new

Step 4:  [2, 1, 5, 1, 3, 2]
                   ─────────
          window = {1, 3, 2}   sum = 9 - 5 + 2 = 6
                                    old ↗       ↖ new

Maximum sum = 9 (from subarray [5, 1, 3])
```

Notice how at each step, one element **leaves** the left side of the window (we subtract it) and one element **enters** the right side (we add it). The window always contains exactly K elements.

## Pseudocode

### Maximum sum subarray of size K

```
FUNCTION maxSumSubarray(array, k)
    n ← length(array)
    IF n < k
        RETURN -1

    // Build the first window
    windowSum ← 0
    FOR i ← 0 TO k - 1
        windowSum ← windowSum + array[i]

    maxSum ← windowSum

    // Slide the window from left to right
    FOR i ← k TO n - 1
        windowSum ← windowSum + array[i] - array[i - k]
        IF windowSum > maxSum
            maxSum ← windowSum

    RETURN maxSum
```

### Maximum average subarray of size K

```
FUNCTION maxAverageSubarray(array, k)
    n ← length(array)
    IF n < k
        RETURN -Infinity

    windowSum ← 0
    FOR i ← 0 TO k - 1
        windowSum ← windowSum + array[i]

    maxSum ← windowSum

    FOR i ← k TO n - 1
        windowSum ← windowSum + array[i] - array[i - k]
        IF windowSum > maxSum
            maxSum ← windowSum

    RETURN maxSum / k
```

### Check if any subarray of size K has average >= threshold

```
FUNCTION hasSubarrayAboveThreshold(array, k, threshold)
    n ← length(array)
    IF n < k
        RETURN false

    targetSum ← threshold × k

    windowSum ← 0
    FOR i ← 0 TO k - 1
        windowSum ← windowSum + array[i]

    IF windowSum >= targetSum
        RETURN true

    FOR i ← k TO n - 1
        windowSum ← windowSum + array[i] - array[i - k]
        IF windowSum >= targetSum
            RETURN true

    RETURN false
```

## JavaScript Implementation

```javascript
/**
 * Sliding Window — Fixed Size
 *
 * Three classic problems solved with the fixed-size sliding window pattern.
 */

// ─── Problem 1: Maximum Sum Subarray of Size K ────────────────────────

function maxSumSubarray(arr, k) {
  const n = arr.length;
  if (n < k) return -1;

  // Build the first window of size k
  let windowSum = 0;
  for (let i = 0; i < k; i++) {
    windowSum += arr[i];
  }

  let maxSum = windowSum;

  // Slide: add the element entering, remove the element leaving
  for (let i = k; i < n; i++) {
    windowSum += arr[i] - arr[i - k];
    if (windowSum > maxSum) {
      maxSum = windowSum;
    }
  }

  return maxSum;
}

// ─── Problem 2: Maximum Average Subarray of Size K (LC 643) ──────────

function findMaxAverage(arr, k) {
  const n = arr.length;
  if (n < k) return -Infinity;

  let windowSum = 0;
  for (let i = 0; i < k; i++) {
    windowSum += arr[i];
  }

  let maxSum = windowSum;

  for (let i = k; i < n; i++) {
    windowSum += arr[i] - arr[i - k];
    if (windowSum > maxSum) {
      maxSum = windowSum;
    }
  }

  return maxSum / k;
}

// ─── Problem 3: Subarray Average >= Threshold ────────────────────────

function numOfSubarrays(arr, k, threshold) {
  const n = arr.length;
  if (n < k) return 0;

  const targetSum = threshold * k;
  let count = 0;

  let windowSum = 0;
  for (let i = 0; i < k; i++) {
    windowSum += arr[i];
  }

  if (windowSum >= targetSum) count++;

  for (let i = k; i < n; i++) {
    windowSum += arr[i] - arr[i - k];
    if (windowSum >= targetSum) count++;
  }

  return count;
}

// ─── Test all three ──────────────────────────────────────────────────

const arr1 = [2, 1, 5, 1, 3, 2];
console.log("=== Maximum Sum Subarray ===");
console.log(`Array: [${arr1}], k=3`);
console.log(`Max sum: ${maxSumSubarray(arr1, 3)}`);
// Max sum: 9

const arr2 = [1, 12, -5, -6, 50, 3];
console.log("\n=== Maximum Average Subarray ===");
console.log(`Array: [${arr2}], k=4`);
console.log(`Max average: ${findMaxAverage(arr2, 4)}`);
// Max average: 12.75

const arr3 = [2, 2, 2, 2, 5, 5, 5, 8];
console.log("\n=== Subarrays with Average >= Threshold ===");
console.log(`Array: [${arr3}], k=3, threshold=4`);
console.log(`Count: ${numOfSubarrays(arr3, 3, 4)}`);
// Count: 3

const arr4 = [11, 13, 17, 23, 29, 31, 7, 5, 2, 3];
console.log("\n=== Additional test ===");
console.log(`Array: [${arr4}], k=5`);
console.log(`Max sum of size 5: ${maxSumSubarray(arr4, 5)}`);
// Max sum of size 5: 123

// Expected output:
// === Maximum Sum Subarray ===
// Array: [2,1,5,1,3,2], k=3
// Max sum: 9
//
// === Maximum Average Subarray ===
// Array: [1,12,-5,-6,50,3], k=4
// Max average: 12.75
//
// === Subarrays with Average >= Threshold ===
// Array: [2,2,2,2,5,5,5,8], k=3, threshold=4
// Count: 3
//
// === Additional test ===
// Array: [11,13,17,23,29,31,7,5,2,3], k=5
// Max sum of size 5: 123
```

## C99 Implementation

```c
/*
 * Sliding Window — Fixed Size
 *
 * Three classic problems solved with the fixed-size sliding window pattern.
 * Compile: gcc -std=c99 -Wall -o sliding_window sliding_window.c
 */

#include <stdio.h>
#include <limits.h>

/* ─── Problem 1: Maximum Sum Subarray of Size K ──────────────────── */

long long maxSumSubarray(const int arr[], int n, int k) {
    if (n < k) return LLONG_MIN;

    /* Build the first window */
    long long windowSum = 0;
    for (int i = 0; i < k; i++) {
        windowSum += arr[i];
    }

    long long maxSum = windowSum;

    /* Slide the window */
    for (int i = k; i < n; i++) {
        windowSum += arr[i] - arr[i - k];
        if (windowSum > maxSum) {
            maxSum = windowSum;
        }
    }

    return maxSum;
}

/* ─── Problem 2: Maximum Average Subarray of Size K ──────────────── */

double findMaxAverage(const int arr[], int n, int k) {
    if (n < k) return -1e18;

    long long windowSum = 0;
    for (int i = 0; i < k; i++) {
        windowSum += arr[i];
    }

    long long maxSum = windowSum;

    for (int i = k; i < n; i++) {
        windowSum += arr[i] - arr[i - k];
        if (windowSum > maxSum) {
            maxSum = windowSum;
        }
    }

    return (double)maxSum / k;
}

/* ─── Problem 3: Count Subarrays with Average >= Threshold ───────── */

int numOfSubarrays(const int arr[], int n, int k, int threshold) {
    if (n < k) return 0;

    long long targetSum = (long long)threshold * k;
    int count = 0;

    long long windowSum = 0;
    for (int i = 0; i < k; i++) {
        windowSum += arr[i];
    }

    if (windowSum >= targetSum) count++;

    for (int i = k; i < n; i++) {
        windowSum += arr[i] - arr[i - k];
        if (windowSum >= targetSum) count++;
    }

    return count;
}

/* ─── Main ───────────────────────────────────────────────────────── */

int main(void) {
    /* Test 1: Maximum sum subarray */
    int arr1[] = {2, 1, 5, 1, 3, 2};
    int n1 = sizeof(arr1) / sizeof(arr1[0]);
    printf("=== Maximum Sum Subarray ===\n");
    printf("Array: [2, 1, 5, 1, 3, 2], k=3\n");
    printf("Max sum: %lld\n", maxSumSubarray(arr1, n1, 3));

    /* Test 2: Maximum average subarray */
    int arr2[] = {1, 12, -5, -6, 50, 3};
    int n2 = sizeof(arr2) / sizeof(arr2[0]);
    printf("\n=== Maximum Average Subarray ===\n");
    printf("Array: [1, 12, -5, -6, 50, 3], k=4\n");
    printf("Max average: %.2f\n", findMaxAverage(arr2, n2, 4));

    /* Test 3: Subarrays with average >= threshold */
    int arr3[] = {2, 2, 2, 2, 5, 5, 5, 8};
    int n3 = sizeof(arr3) / sizeof(arr3[0]);
    printf("\n=== Subarrays with Average >= Threshold ===\n");
    printf("Array: [2, 2, 2, 2, 5, 5, 5, 8], k=3, threshold=4\n");
    printf("Count: %d\n", numOfSubarrays(arr3, n3, 3, 4));

    /* Test 4: Additional test */
    int arr4[] = {11, 13, 17, 23, 29, 31, 7, 5, 2, 3};
    int n4 = sizeof(arr4) / sizeof(arr4[0]);
    printf("\n=== Additional test ===\n");
    printf("Array: [11, 13, 17, 23, 29, 31, 7, 5, 2, 3], k=5\n");
    printf("Max sum of size 5: %lld\n", maxSumSubarray(arr4, n4, 5));

    return 0;
}

/*
 * Expected output:
 * === Maximum Sum Subarray ===
 * Array: [2, 1, 5, 1, 3, 2], k=3
 * Max sum: 9
 *
 * === Maximum Average Subarray ===
 * Array: [1, 12, -5, -6, 50, 3], k=4
 * Max average: 12.75
 *
 * === Subarrays with Average >= Threshold ===
 * Array: [2, 2, 2, 2, 5, 5, 5, 8], k=3, threshold=4
 * Count: 3
 *
 * === Additional test ===
 * Array: [11, 13, 17, 23, 29, 31, 7, 5, 2, 3], k=5
 * Max sum of size 5: 123
 */
```

## Explanation

Let's trace through the maximum sum subarray problem with `[2, 1, 5, 1, 3, 2]` and `k = 3` to see exactly what happens at each step.

### Step 1: Build the initial window

We sum the first K elements to create our starting window:

```
Index:   0    1    2    3    4    5
Array: [ 2 ][ 1 ][ 5 ][ 1 ][ 3 ][ 2 ]
       └──────────────┘
       window sum = 2 + 1 + 5 = 8
       maxSum = 8
```

This costs K additions. We do this exactly once.

### Step 2: Slide to position 1

The window moves one position right. Element at index 0 (value 2) leaves; element at index 3 (value 1) enters:

```
Index:   0    1    2    3    4    5
Array: [ 2 ][ 1 ][ 5 ][ 1 ][ 3 ][ 2 ]
        ↑    └──────────────┘
       leaves                enters? No —
                              i=3, arr[3]=1 enters
                              i-k=0, arr[0]=2 leaves

windowSum = 8 + arr[3] - arr[0] = 8 + 1 - 2 = 7
maxSum = max(8, 7) = 8
```

### Step 3: Slide to position 2

Element at index 1 (value 1) leaves; element at index 4 (value 3) enters:

```
Index:   0    1    2    3    4    5
Array: [ 2 ][ 1 ][ 5 ][ 1 ][ 3 ][ 2 ]
              ↑    └──────────────┘
            leaves              enters

windowSum = 7 + arr[4] - arr[1] = 7 + 3 - 1 = 9
maxSum = max(8, 9) = 9
```

### Step 4: Slide to position 3

Element at index 2 (value 5) leaves; element at index 5 (value 2) enters:

```
Index:   0    1    2    3    4    5
Array: [ 2 ][ 1 ][ 5 ][ 1 ][ 3 ][ 2 ]
                    ↑    └──────────────┘
                  leaves              enters

windowSum = 9 + arr[5] - arr[2] = 9 + 2 - 5 = 6
maxSum = max(9, 6) = 9
```

We've reached the end of the array. The answer is 9.

### Why this is O(n)

Building the first window takes K operations. Then we slide (n - K) times, each slide costing exactly 2 operations (one addition, one subtraction). Total work: K + 2(n - K) = 2n - K, which is O(n). Compare this to brute force, which recomputes the entire K-element sum for each of the (n - K + 1) positions, giving O(n * K).

### The threshold trick

In `hasSubarrayAboveThreshold`, notice that we compare `windowSum >= threshold * k` instead of `windowSum / k >= threshold`. This avoids floating-point division entirely. Multiplying the threshold by K once and comparing integers is both faster and avoids precision issues.

**Time complexity:** O(n) for all three problems.

**Space complexity:** O(1) — we only use a constant number of variables regardless of input size.

## Caution

### Off-by-one on window boundaries

The most common bug is getting the loop bounds wrong. Remember:

- The initial window covers indices `0` to `k - 1` (that's K elements).
- The sliding loop starts at `i = k` (the first element that enters a new window).
- The element leaving the window is at `i - k`, not `i - k + 1`.

If you're off by one, you'll either miss the last window or include an extra element.

### Forgetting to handle arrays smaller than K

If the array has fewer than K elements, there's no valid window at all. Always check `n < k` before doing anything. Forgetting this leads to accessing negative indices or producing garbage results.

### Integer overflow in sum for large arrays

In C99, if K is large and the values are large, the running sum can overflow `int`. That's why our C implementation uses `long long` for `windowSum`. In JavaScript, numbers are 64-bit floats, so overflow isn't an issue for typical contest sizes, but for very large integers you might lose precision past 2^53.

### Confusing fixed-size and variable-size windows

Fixed-size sliding window means the window always has exactly K elements. If the problem says "find the smallest subarray whose sum exceeds X," that's a **variable-size** window — a different technique entirely (covered in the next tutorial). Don't mix them up.

### Not tracking the position of the best window

Many problems ask "which subarray gives the maximum sum," not just the maximum sum itself. If you only track the sum and forget to record the starting index of the best window, you'll need to redo work. Store the best starting index alongside the best sum.

## Tips

### Fixed window is the foundation

This is the simpler cousin of the variable-size sliding window (next tutorial). Master this pattern first. Once you can effortlessly slide a fixed window, the variable version just adds the logic for when to grow and when to shrink.

### It works on strings too

Many string problems use fixed-size sliding windows: "Find the longest substring of size K with no repeating characters," "Count distinct characters in every window of size K." Instead of summing numbers, you maintain a frequency map. The slide operation adds the new character's count and removes the old character's count.

### Combine with other data structures

For harder problems, the sliding window pattern combines with other structures:

- **Hash map** in the window to track frequencies (e.g., count distinct elements in each window of size K).
- **Monotonic deque** to find the max/min in each window in O(1) per slide (you'll see this in the LC 239 practice problem).
- **Multiset / balanced BST** to maintain sorted order within the window.

The window itself is always the same — what changes is what you're tracking inside it.

### A mental checklist for fixed-size window problems

1. Is the subarray size fixed at K? If yes, use this pattern.
2. What aggregate am I computing? (sum, average, count, max, min, distinct elements)
3. How do I update that aggregate when one element enters and one leaves?
4. What edge cases exist? (array smaller than K, empty array, all negative values)

If you can answer these four questions, you can solve any fixed-size window problem.

## Practice Exercises

### Exercise 1: Maximum Average Subarray I (LeetCode 643)

Given an integer array `nums` and an integer `k`, find the contiguous subarray of length `k` that has the maximum average value, and return that average.

**Example:** `nums = [1, 12, -5, -6, 50, 3]`, `k = 4` returns `12.75` (subarray `[12, -5, -6, 50]`).

This is a direct application of the pattern from this tutorial. Implement it and verify against the LeetCode judge.

### Exercise 2: Maximum Number of Vowels in a Substring of Given Length (LeetCode 1456)

Given a string `s` and an integer `k`, return the maximum number of vowel letters (`a`, `e`, `i`, `o`, `u`) in any substring of `s` with length `k`.

**Example:** `s = "abciiidef"`, `k = 3` returns `3` (substring `"iii"`).

Hint: Instead of tracking a sum, track a count. When the element entering is a vowel, increment the count. When the element leaving is a vowel, decrement it.

### Exercise 3: Sliding Window Maximum (LeetCode 239) — Hard

Given an array `nums` and a sliding window of size `k` moving from left to right, return an array of the maximum value in each window position.

**Example:** `nums = [1, 3, -1, -3, 5, 3, 6, 7]`, `k = 3` returns `[3, 3, 5, 5, 6, 7]`.

This is a harder problem because you can't just add and subtract to maintain a maximum — the element leaving might be the current max. The efficient solution uses a **monotonic deque** (double-ended queue) to track candidates. We'll cover monotonic structures later, but try it now as a challenge. A brute-force O(n * k) solution using the basic sliding window with a manual max scan is a valid starting point.
