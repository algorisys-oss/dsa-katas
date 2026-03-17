---
id: prefix-sum-range-queries
phase: 25
phase_title: Array Scanning Patterns
sequence: 1
title: Prefix Sum — Range Queries in O(1)
hints:
  - Build a cumulative sum array where prefix[i] = sum of elements from index 0 to i
  - Any range sum from index left to right equals prefix[right] - prefix[left - 1]
  - For "subarray sum equals K" problems, combine prefix sums with a hash map
---

## Description

You have spent 24 phases mastering data structures and algorithms. Now we shift gears: this phase is about **patterns** — recurring tricks that show up across hundreds of problems. The first and most important one is the **prefix sum**.

A **prefix sum** (also called a cumulative sum) is a new array built from an original array where each element stores the running total of every element up to that index. If you have the array `[3, 1, 4, 1, 5]`, the prefix sum array is `[3, 4, 8, 9, 14]`. Each entry answers the question: "What is the sum of all elements from the start up to here?"

Think of an odometer on a car. It records the total distance driven since the car was manufactured. If you want to know how far you drove on a road trip, you do not need a log of every second of driving — you just subtract the odometer reading at the start from the reading at the end. That single subtraction gives you the exact distance for any trip. Prefix sums work the same way for arrays.

### The Key Insight

Suppose you need to answer many queries of the form "What is the sum of elements from index `left` to index `right`?" Without prefix sums you would loop from `left` to `right` each time, costing O(n) per query. With prefix sums, you pay O(n) once to build the prefix array, and then every query is answered in O(1) with a single subtraction:

```
rangeSum(left, right) = prefix[right] - prefix[left - 1]
```

When `left` is 0, there is nothing to subtract — the answer is simply `prefix[right]`.

### When to Recognize This Pattern

Reach for prefix sums whenever you see:

- **Multiple range sum queries** on the same array.
- **"Subarray sum equals K"** — counting or finding subarrays whose elements add up to a target.
- **Difference between two cumulative quantities** — anytime the answer can be expressed as "total up to B minus total up to A."

Here is a picture of how the prefix array relates to the original:

```
Original:   [ 3 ][ 1 ][ 4 ][ 1 ][ 5 ]
               |    |    |    |    |
Prefix:     [ 3 ][ 4 ][ 8 ][ 9 ][14 ]

rangeSum(1, 3) = prefix[3] - prefix[0]
               =     9     -     3
               =     6
Check: 1 + 4 + 1 = 6  ✓
```

## Pseudocode

### Build Prefix Sum Array

```
FUNCTION buildPrefix(array)
    n ← length(array)
    prefix ← new array of size n
    prefix[0] ← array[0]
    FOR i ← 1 TO n - 1
        prefix[i] ← prefix[i - 1] + array[i]
    RETURN prefix
```

### Range Sum Query

```
FUNCTION rangeSum(prefix, left, right)
    IF left = 0
        RETURN prefix[right]
    RETURN prefix[right] - prefix[left - 1]
```

### Count Subarrays With Sum Equal to K

This combines prefix sums with a hash map. The idea: as you scan the array, maintain a running prefix sum. If `currentPrefix - K` has been seen before, then there exists a subarray ending at the current index whose sum is exactly K.

```
FUNCTION countSubarraysWithSum(array, K)
    count ← 0
    currentPrefix ← 0
    map ← empty hash map
    map[0] ← 1

    FOR i ← 0 TO length(array) - 1
        currentPrefix ← currentPrefix + array[i]
        IF map contains (currentPrefix - K)
            count ← count + map[currentPrefix - K]
        IF map contains currentPrefix
            map[currentPrefix] ← map[currentPrefix] + 1
        ELSE
            map[currentPrefix] ← 1

    RETURN count
```

## JavaScript Implementation

```javascript
// === 1. Build Prefix Sum and Answer Range Queries ===

function buildPrefix(array) {
    const n = array.length;
    const prefix = new Array(n);
    prefix[0] = array[0];
    for (let i = 1; i < n; i++) {
        prefix[i] = prefix[i - 1] + array[i];
    }
    return prefix;
}

function rangeSum(prefix, left, right) {
    if (left === 0) return prefix[right];
    return prefix[right] - prefix[left - 1];
}

// Demo: multiple range queries on the same array
const nums = [3, 1, 4, 1, 5, 9, 2, 6];
const prefix = buildPrefix(nums);

console.log("Original:", nums.join(", "));
console.log("Prefix:  ", prefix.join(", "));
console.log();

// Query 1: sum of indices 1 to 3 (1 + 4 + 1 = 6)
console.log("rangeSum(1, 3) =", rangeSum(prefix, 1, 3));

// Query 2: sum of indices 0 to 4 (3 + 1 + 4 + 1 + 5 = 14)
console.log("rangeSum(0, 4) =", rangeSum(prefix, 0, 4));

// Query 3: sum of indices 5 to 7 (9 + 2 + 6 = 17)
console.log("rangeSum(5, 7) =", rangeSum(prefix, 5, 7));

console.log();

// === 2. Count Subarrays With Sum Equal to K ===

function countSubarraysWithSum(array, k) {
    let count = 0;
    let currentPrefix = 0;
    const map = new Map();
    // A prefix sum of 0 has occurred once (before the array starts)
    map.set(0, 1);

    for (let i = 0; i < array.length; i++) {
        currentPrefix += array[i];

        // If (currentPrefix - k) was seen before, those occurrences
        // mark starting points of subarrays that sum to k.
        const needed = currentPrefix - k;
        if (map.has(needed)) {
            count += map.get(needed);
        }

        // Record the current prefix sum in the map
        map.set(currentPrefix, (map.get(currentPrefix) || 0) + 1);
    }

    return count;
}

const arr = [1, 2, 3, -1, 1, 2];
const k = 3;
console.log(`Subarrays with sum ${k} in [${arr}]: ${countSubarraysWithSum(arr, k)}`);

// Subarrays that sum to 3: [1,2], [3], [3,-1,1], [-1,1,2+1? no], [1,2] (indices 4-5)
// Wait — let's enumerate:
//   [1,2] = 3        (indices 0-1)
//   [3] = 3          (index 2)
//   [3,-1,1] = 3     (indices 2-4)
//   [1,2] = 3        (indices 4-5)
// Total: 4

console.log();

// === 3. Product of Array Except Self (prefix/suffix products) ===

function productExceptSelf(array) {
    const n = array.length;
    const result = new Array(n);

    // Build prefix products (left to right)
    result[0] = 1;
    for (let i = 1; i < n; i++) {
        result[i] = result[i - 1] * array[i - 1];
    }

    // Multiply by suffix products (right to left)
    let suffixProduct = 1;
    for (let i = n - 1; i >= 0; i--) {
        result[i] *= suffixProduct;
        suffixProduct *= array[i];
    }

    return result;
}

const prodArr = [1, 2, 3, 4];
console.log("productExceptSelf([1,2,3,4]):", productExceptSelf(prodArr).join(", "));

// Expected output:
// Original: 3, 1, 4, 1, 5, 9, 2, 6
// Prefix:   3, 4, 8, 9, 14, 23, 25, 31
//
// rangeSum(1, 3) = 6
// rangeSum(0, 4) = 14
// rangeSum(5, 7) = 17
//
// Subarrays with sum 3 in [1,2,3,-1,1,2]: 4
//
// productExceptSelf([1,2,3,4]): 24, 12, 8, 6
```

## C99 Implementation

```c
#include <stdio.h>
#include <stdlib.h>

/* === 1. Build Prefix Sum and Answer Range Queries === */

void buildPrefix(const int *array, int n, int *prefix) {
    prefix[0] = array[0];
    for (int i = 1; i < n; i++) {
        prefix[i] = prefix[i - 1] + array[i];
    }
}

int rangeSum(const int *prefix, int left, int right) {
    if (left == 0) return prefix[right];
    return prefix[right] - prefix[left - 1];
}

/* === 2. Count Subarrays With Sum Equal to K ===
 *
 * We use a simple hash map (open addressing) to store prefix sum frequencies.
 * For production code you would use a library, but this keeps things
 * self-contained and compilable with just the C99 standard library.
 */

#define MAP_SIZE 10007  /* a prime number for our hash table */

typedef struct {
    int key;
    int value;
    int occupied;
} MapEntry;

typedef struct {
    MapEntry entries[MAP_SIZE];
} HashMap;

void mapInit(HashMap *m) {
    for (int i = 0; i < MAP_SIZE; i++) {
        m->entries[i].occupied = 0;
    }
}

/* Simple hash function that handles negative keys */
static unsigned int hashKey(int key) {
    unsigned int h = (unsigned int)(key + 1000000007);
    h ^= h >> 16;
    h *= 0x45d9f3b;
    h ^= h >> 16;
    return h % MAP_SIZE;
}

int mapGet(HashMap *m, int key, int defaultVal) {
    unsigned int idx = hashKey(key);
    for (int probe = 0; probe < MAP_SIZE; probe++) {
        unsigned int i = (idx + probe) % MAP_SIZE;
        if (!m->entries[i].occupied) return defaultVal;
        if (m->entries[i].key == key) return m->entries[i].value;
    }
    return defaultVal;
}

void mapSet(HashMap *m, int key, int value) {
    unsigned int idx = hashKey(key);
    for (int probe = 0; probe < MAP_SIZE; probe++) {
        unsigned int i = (idx + probe) % MAP_SIZE;
        if (!m->entries[i].occupied) {
            m->entries[i].key = key;
            m->entries[i].value = value;
            m->entries[i].occupied = 1;
            return;
        }
        if (m->entries[i].key == key) {
            m->entries[i].value = value;
            return;
        }
    }
}

int countSubarraysWithSum(const int *array, int n, int k) {
    int count = 0;
    int currentPrefix = 0;

    /* Allocate the hash map on the heap because it is large */
    HashMap *map = (HashMap *)malloc(sizeof(HashMap));
    mapInit(map);
    mapSet(map, 0, 1);  /* prefix sum 0 seen once before array starts */

    for (int i = 0; i < n; i++) {
        currentPrefix += array[i];

        int needed = currentPrefix - k;
        count += mapGet(map, needed, 0);

        int prev = mapGet(map, currentPrefix, 0);
        mapSet(map, currentPrefix, prev + 1);
    }

    free(map);
    return count;
}

/* === 3. Product of Array Except Self === */

void productExceptSelf(const int *array, int n, int *result) {
    /* Prefix products (left to right) */
    result[0] = 1;
    for (int i = 1; i < n; i++) {
        result[i] = result[i - 1] * array[i - 1];
    }

    /* Multiply by suffix products (right to left) */
    int suffixProduct = 1;
    for (int i = n - 1; i >= 0; i--) {
        result[i] *= suffixProduct;
        suffixProduct *= array[i];
    }
}

int main(void) {
    /* --- Range sum queries --- */
    int nums[] = {3, 1, 4, 1, 5, 9, 2, 6};
    int n = sizeof(nums) / sizeof(nums[0]);
    int prefix[8];

    buildPrefix(nums, n, prefix);

    printf("Original:");
    for (int i = 0; i < n; i++) printf(" %d", nums[i]);
    printf("\nPrefix:  ");
    for (int i = 0; i < n; i++) printf(" %d", prefix[i]);
    printf("\n\n");

    printf("rangeSum(1, 3) = %d\n", rangeSum(prefix, 1, 3));
    printf("rangeSum(0, 4) = %d\n", rangeSum(prefix, 0, 4));
    printf("rangeSum(5, 7) = %d\n", rangeSum(prefix, 5, 7));
    printf("\n");

    /* --- Count subarrays with sum = k --- */
    int arr[] = {1, 2, 3, -1, 1, 2};
    int arrLen = sizeof(arr) / sizeof(arr[0]);
    int k = 3;

    printf("Subarrays with sum %d in [1,2,3,-1,1,2]: %d\n\n",
           k, countSubarraysWithSum(arr, arrLen, k));

    /* --- Product except self --- */
    int prodArr[] = {1, 2, 3, 4};
    int prodLen = sizeof(prodArr) / sizeof(prodArr[0]);
    int result[4];

    productExceptSelf(prodArr, prodLen, result);

    printf("productExceptSelf([1,2,3,4]):");
    for (int i = 0; i < prodLen; i++) printf(" %d", result[i]);
    printf("\n");

    return 0;
}

/* Expected output:
 * Original: 3 1 4 1 5 9 2 6
 * Prefix:   3 4 8 9 14 23 25 31
 *
 * rangeSum(1, 3) = 6
 * rangeSum(0, 4) = 14
 * rangeSum(5, 7) = 17
 *
 * Subarrays with sum 3 in [1,2,3,-1,1,2]: 4
 *
 * productExceptSelf([1,2,3,4]): 24 12 8 6
 */
```

## Explanation

### How Building the Prefix Array Works

We walk through the original array once, keeping a running total. Each position in the prefix array stores "the sum of everything from index 0 up to and including this index."

Let us trace through `[3, 1, 4, 1, 5]`:

```
i = 0: prefix[0] = 3                          → [3]
i = 1: prefix[1] = prefix[0] + 1 = 3 + 1 = 4 → [3, 4]
i = 2: prefix[2] = prefix[1] + 4 = 4 + 4 = 8 → [3, 4, 8]
i = 3: prefix[3] = prefix[2] + 1 = 8 + 1 = 9 → [3, 4, 8, 9]
i = 4: prefix[4] = prefix[3] + 5 = 9 + 5 = 14→ [3, 4, 8, 9, 14]
```

### Why the Subtraction Trick Works

`prefix[right]` is the sum of elements from index 0 to `right`. `prefix[left - 1]` is the sum of elements from index 0 to `left - 1`. When you subtract, the overlapping part (indices 0 to `left - 1`) cancels out, leaving exactly the sum from `left` to `right`.

```
prefix[right]     = array[0] + array[1] + ... + array[left-1] + array[left] + ... + array[right]
prefix[left - 1]  = array[0] + array[1] + ... + array[left-1]
───────────────────────────────────────────────────────────────
difference         =                               array[left] + ... + array[right]
```

This is the same logic as the odometer: total distance up to the end of the trip minus total distance at the start equals the trip distance.

### How the Hash Map Approach Works for "Subarray Sum Equals K"

As you scan left to right, you maintain `currentPrefix`, the running sum. At index `i`, if some earlier index `j` had the same prefix sum minus K, then the subarray from `j+1` to `i` sums to exactly K.

Trace through `[1, 2, 3, -1, 1, 2]` with K = 3:

```
Start: map = {0: 1}, currentPrefix = 0, count = 0

i=0: currentPrefix = 1, needed = 1-3 = -2 → not in map
     map = {0:1, 1:1}

i=1: currentPrefix = 3, needed = 3-3 = 0 → in map (1 time) → count = 1
     map = {0:1, 1:1, 3:1}
     Found: [1,2] sums to 3

i=2: currentPrefix = 6, needed = 6-3 = 3 → in map (1 time) → count = 2
     map = {0:1, 1:1, 3:1, 6:1}
     Found: [3] sums to 3

i=3: currentPrefix = 5, needed = 5-3 = 2 → not in map
     map = {0:1, 1:1, 3:1, 6:1, 5:1}

i=4: currentPrefix = 6, needed = 6-3 = 3 → in map (1 time) → count = 3
     map = {0:1, 1:1, 3:1, 6:2, 5:1}
     Found: [3,-1,1] sums to 3

i=5: currentPrefix = 8, needed = 8-3 = 5 → in map (1 time) → count = 4
     map = {0:1, 1:1, 3:1, 6:2, 5:1, 8:1}
     Found: [1,2] (indices 4-5) sums to 3

Result: 4
```

### Complexity

| Operation | Time | Space |
|-----------|------|-------|
| Build prefix array | O(n) | O(n) |
| Range sum query | O(1) | O(1) |
| Count subarrays with sum K | O(n) | O(n) |
| Product except self | O(n) | O(n) — or O(1) extra if result array is not counted |

The beauty of prefix sums is the **O(n) build + O(1) query** tradeoff. If you have Q queries on the same array, brute force costs O(n * Q) while prefix sums cost O(n + Q).

## Caution

**Off-by-one when `left` is 0.** The formula `prefix[right] - prefix[left - 1]` breaks when `left = 0` because `prefix[-1]` does not exist. Always handle this case separately — return `prefix[right]` directly. Some implementations avoid this by creating a prefix array of size `n + 1` with `prefix[0] = 0`, so the formula becomes `prefix[right + 1] - prefix[left]` and works for all values. Both approaches are common; pick one and be consistent.

**0-indexed vs 1-indexed confusion.** Many textbooks and competitive programming sites use 1-indexed prefix arrays. If you see a formula like `prefix[r] - prefix[l - 1]` and your array is 0-indexed, double-check that your indices match. Off-by-one errors here silently give wrong answers — they do not crash.

**Empty arrays.** If the input array is empty, `buildPrefix` will try to access `array[0]` and fail. Always check for empty input before building the prefix array.

**Integer overflow.** If the original array has large values, the prefix sums can overflow `int` in C. Use `long long` when the sum might exceed 2 billion. In JavaScript, numbers are 64-bit floats, so overflow is less of a concern for typical contest inputs, but be aware of precision loss for very large sums.

**Modifying the original array.** Prefix sums assume the underlying array does not change. If the array gets updated between queries, the prefix array becomes stale. For that scenario, you need a more advanced structure like a Fenwick tree (Binary Indexed Tree) or a segment tree — concepts you have already seen.

## Tips

**The "size n+1" trick.** Many experienced programmers define `prefix[0] = 0` and `prefix[i] = prefix[i-1] + array[i-1]` for `i` from 1 to n. This makes every range query use the same formula `prefix[right+1] - prefix[left]` with no special case for `left = 0`. It is slightly harder to read at first but eliminates an entire class of bugs.

**Prefix sums generalize beyond addition.** The same idea works with XOR (prefix XOR), multiplication (prefix product), or any operation that has an inverse. The "Product of Array Except Self" problem is really a prefix-and-suffix product problem.

**2D prefix sums.** For a matrix, you can build a 2D prefix sum table where `prefix[i][j]` stores the sum of all elements in the rectangle from `(0,0)` to `(i,j)`. Any rectangular sub-region sum can then be computed in O(1) using inclusion-exclusion. You will see this in image processing and competitive programming.

**Difference arrays for range updates.** The "inverse" of prefix sum is the difference array. If you need to add a value to every element in a range `[left, right]`, you can do it in O(1) on a difference array and then rebuild the actual array with a prefix sum pass. This is useful when you have many range updates followed by a single read of the final array.

**Pattern recognition shortcut.** When a problem says "find a subarray with sum equal to..." or "answer multiple range sum queries," your first thought should be prefix sums. It is one of the highest-frequency patterns in coding interviews.

## Practice Exercises

**Exercise 1 — Range Sum Query (LeetCode 303)**

Given an integer array `nums`, implement a class that answers multiple range sum queries efficiently. You will receive many calls to `sumRange(left, right)`, so brute-forcing each query is too slow. Build a prefix sum array in the constructor and answer each query in O(1).

Link: [https://leetcode.com/problems/range-sum-query-immutable/](https://leetcode.com/problems/range-sum-query-immutable/)

**Exercise 2 — Subarray Sum Equals K (LeetCode 560)**

Given an array of integers and an integer `k`, return the total number of subarrays whose sum equals `k`. The brute-force approach checks all O(n^2) subarrays — use the prefix sum + hash map technique from this tutorial to solve it in O(n). Pay close attention to initializing your hash map with `{0: 1}` — forgetting this is the most common mistake.

Link: [https://leetcode.com/problems/subarray-sum-equals-k/](https://leetcode.com/problems/subarray-sum-equals-k/)

**Exercise 3 — Product of Array Except Self (LeetCode 238)**

Given an integer array `nums`, return an array `answer` such that `answer[i]` is the product of all elements of `nums` except `nums[i]`. You must solve it in O(n) time **without using division** (division would fail on zeros anyway). Use the prefix product and suffix product approach shown in this tutorial. Bonus challenge: can you do it with O(1) extra space (not counting the output array)?

Link: [https://leetcode.com/problems/product-of-array-except-self/](https://leetcode.com/problems/product-of-array-except-self/)
