---
id: binary-search-on-answer-space
phase: 31
phase_title: Binary Search and Stack Patterns
sequence: 2
title: Binary Search on the Answer Space
hints:
  - Instead of searching in the input array, binary search the range of possible answers
  - The pattern works when you can write a feasibility check function — "can I do it with this value?"
  - Define the search space [lo, hi] as the minimum and maximum possible answers
---

## Description

Everything you have done with binary search so far has been searching *inside* an array — looking for a target value or a special position. This tutorial flips that idea on its head. Instead of binary searching the input, you binary search the **answer**.

Here is the mind-bending insight. Suppose someone asks: "What is the minimum speed at which Koko can eat all the bananas in H hours?" The answer is some integer between 1 and the size of the largest pile. You could try every possible speed from 1 upward, but that is linear. Instead, you notice something magical: if Koko can finish at speed 5, she can definitely finish at speed 6, 7, 8, and so on. If she cannot finish at speed 5, she certainly cannot finish at speed 4, 3, 2, or 1 either. The answers form a **monotonic** sequence of "no, no, no, ... yes, yes, yes." And whenever you have a monotonic yes/no boundary, you can binary search it.

The template looks like this:

```
lo ← minimum possible answer
hi ← maximum possible answer

WHILE lo < hi
    mid ← lo + (hi - lo) / 2
    IF canDo(mid) is true
        hi ← mid          // mid works, try smaller
    ELSE
        lo ← mid + 1      // mid doesn't work, need bigger

Answer is lo
```

The entire difficulty shifts from the binary search (which is always the same template) to writing the `canDo(mid)` function. That function asks: "Given this candidate answer, is it feasible?"

We will solve three classic problems with this pattern:

1. **Koko Eating Bananas** (LeetCode 875) — binary search on eating speed.
2. **Capacity to Ship Packages Within D Days** (LeetCode 1011) — binary search on ship capacity.
3. **Split Array Largest Sum** (LeetCode 410) — binary search on the maximum subarray sum.

```
Answer Space Visualization:

Speed:   1   2   3   4   5   6   7   8   9  10  11
canDo:   N   N   N   N   N   Y   Y   Y   Y   Y   Y
                              ^
                              |
                     First "Yes" = optimal answer

Binary search finds this boundary in O(log(range)) steps.
```

## Pseudocode

### Koko Eating Bananas (LC 875)

```
FUNCTION canFinish(piles, speed, maxHours)
    totalHours ← 0
    FOR each pile IN piles
        totalHours ← totalHours + ceil(pile / speed)
    IF totalHours <= maxHours
        RETURN true
    RETURN false

FUNCTION minEatingSpeed(piles, maxHours)
    lo ← 1
    hi ← max(piles)

    WHILE lo < hi
        mid ← lo + (hi - lo) / 2
        IF canFinish(piles, mid, maxHours)
            hi ← mid
        ELSE
            lo ← mid + 1

    RETURN lo
```

### Capacity to Ship Packages Within D Days (LC 1011)

```
FUNCTION canShip(weights, capacity, maxDays)
    days ← 1
    currentLoad ← 0
    FOR each weight IN weights
        IF currentLoad + weight > capacity
            days ← days + 1
            currentLoad ← 0
        currentLoad ← currentLoad + weight
    IF days <= maxDays
        RETURN true
    RETURN false

FUNCTION shipWithinDays(weights, maxDays)
    lo ← max(weights)
    hi ← sum(weights)

    WHILE lo < hi
        mid ← lo + (hi - lo) / 2
        IF canShip(weights, mid, maxDays)
            hi ← mid
        ELSE
            lo ← mid + 1

    RETURN lo
```

### Split Array Largest Sum (LC 410)

```
FUNCTION canSplit(nums, maxSum, maxParts)
    parts ← 1
    currentSum ← 0
    FOR each num IN nums
        IF currentSum + num > maxSum
            parts ← parts + 1
            currentSum ← 0
        currentSum ← currentSum + num
    IF parts <= maxParts
        RETURN true
    RETURN false

FUNCTION splitArray(nums, k)
    lo ← max(nums)
    hi ← sum(nums)

    WHILE lo < hi
        mid ← lo + (hi - lo) / 2
        IF canSplit(nums, mid, k)
            hi ← mid
        ELSE
            lo ← mid + 1

    RETURN lo
```

## JavaScript Implementation

```javascript
/**
 * Problem 1: Koko Eating Bananas (LC 875)
 *
 * Koko has piles of bananas. She can eat at speed K bananas/hour.
 * Each hour she picks one pile and eats K bananas from it (or finishes it).
 * Find the minimum K so she finishes all piles within H hours.
 *
 * Time: O(n * log(max(piles)))   Space: O(1)
 */
const canFinish = (piles, speed, maxHours) => {
    let totalHours = 0;
    for (const pile of piles) {
        totalHours += Math.ceil(pile / speed);
    }
    return totalHours <= maxHours;
};

const minEatingSpeed = (piles, maxHours) => {
    let lo = 1;
    let hi = Math.max(...piles);

    while (lo < hi) {
        const mid = lo + Math.floor((hi - lo) / 2);
        if (canFinish(piles, mid, maxHours)) {
            hi = mid;   // mid speed works — try slower
        } else {
            lo = mid + 1; // mid speed too slow — need faster
        }
    }

    return lo;
};

/**
 * Problem 2: Capacity to Ship Packages Within D Days (LC 1011)
 *
 * Packages must be shipped in order. Find the minimum ship capacity
 * so all packages are shipped within D days.
 *
 * Time: O(n * log(sum(weights)))   Space: O(1)
 */
const canShip = (weights, capacity, maxDays) => {
    let days = 1;
    let currentLoad = 0;

    for (const weight of weights) {
        if (currentLoad + weight > capacity) {
            days++;
            currentLoad = 0;
        }
        currentLoad += weight;
    }

    return days <= maxDays;
};

const shipWithinDays = (weights, maxDays) => {
    let lo = Math.max(...weights);              // must hold at least the heaviest package
    let hi = weights.reduce((a, b) => a + b, 0); // ship everything in one day

    while (lo < hi) {
        const mid = lo + Math.floor((hi - lo) / 2);
        if (canShip(weights, mid, maxDays)) {
            hi = mid;   // this capacity works — try smaller
        } else {
            lo = mid + 1; // not enough capacity — need bigger
        }
    }

    return lo;
};

/**
 * Problem 3: Split Array Largest Sum (LC 410)
 *
 * Split nums into k contiguous subarrays to minimize the largest subarray sum.
 * Return that minimized largest sum.
 *
 * Time: O(n * log(sum(nums)))   Space: O(1)
 */
const canSplit = (nums, maxSum, maxParts) => {
    let parts = 1;
    let currentSum = 0;

    for (const num of nums) {
        if (currentSum + num > maxSum) {
            parts++;
            currentSum = 0;
        }
        currentSum += num;
    }

    return parts <= maxParts;
};

const splitArray = (nums, k) => {
    let lo = Math.max(...nums);                   // at least the largest element
    let hi = nums.reduce((a, b) => a + b, 0);     // entire array in one part

    while (lo < hi) {
        const mid = lo + Math.floor((hi - lo) / 2);
        if (canSplit(nums, mid, k)) {
            hi = mid;   // can split with this max sum — try smaller
        } else {
            lo = mid + 1; // cannot split — need to allow larger sums
        }
    }

    return lo;
};

// --- Tests ---
console.log("=== Koko Eating Bananas ===");
console.log(minEatingSpeed([3, 6, 7, 11], 8));     // 4
console.log(minEatingSpeed([30, 11, 23, 4, 20], 5)); // 30
console.log(minEatingSpeed([30, 11, 23, 4, 20], 6)); // 23

console.log("\n=== Capacity to Ship Packages ===");
console.log(shipWithinDays([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5)); // 15
console.log(shipWithinDays([3, 2, 2, 4, 1, 4], 3));                // 6
console.log(shipWithinDays([1, 2, 3, 1, 1], 4));                   // 3

console.log("\n=== Split Array Largest Sum ===");
console.log(splitArray([7, 2, 5, 10, 8], 2));   // 18
console.log(splitArray([1, 2, 3, 4, 5], 2));     // 9
console.log(splitArray([1, 4, 4], 3));            // 4

// Expected output:
// === Koko Eating Bananas ===
// 4
// 30
// 23
//
// === Capacity to Ship Packages ===
// 15
// 6
// 3
//
// === Split Array Largest Sum ===
// 18
// 9
// 4
```

## C99 Implementation

```c
#include <stdio.h>
#include <stdbool.h>

/* ---- Utility functions ---- */

int maxElement(int arr[], int size) {
    int result = arr[0];
    for (int i = 1; i < size; i++) {
        if (arr[i] > result) {
            result = arr[i];
        }
    }
    return result;
}

long sumElements(int arr[], int size) {
    long result = 0;
    for (int i = 0; i < size; i++) {
        result += arr[i];
    }
    return result;
}

/* ceil(a / b) for positive integers */
int ceilDiv(int a, int b) {
    return (a + b - 1) / b;
}

/* ---- Problem 1: Koko Eating Bananas (LC 875) ---- */

bool canFinish(int piles[], int size, int speed, int maxHours) {
    int totalHours = 0;
    for (int i = 0; i < size; i++) {
        totalHours += ceilDiv(piles[i], speed);
    }
    return totalHours <= maxHours;
}

int minEatingSpeed(int piles[], int size, int maxHours) {
    int lo = 1;
    int hi = maxElement(piles, size);

    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (canFinish(piles, size, mid, maxHours)) {
            hi = mid;
        } else {
            lo = mid + 1;
        }
    }

    return lo;
}

/* ---- Problem 2: Capacity to Ship Packages (LC 1011) ---- */

bool canShip(int weights[], int size, int capacity, int maxDays) {
    int days = 1;
    int currentLoad = 0;

    for (int i = 0; i < size; i++) {
        if (currentLoad + weights[i] > capacity) {
            days++;
            currentLoad = 0;
        }
        currentLoad += weights[i];
    }

    return days <= maxDays;
}

int shipWithinDays(int weights[], int size, int maxDays) {
    int lo = maxElement(weights, size);
    int hi = (int)sumElements(weights, size);

    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (canShip(weights, size, mid, maxDays)) {
            hi = mid;
        } else {
            lo = mid + 1;
        }
    }

    return lo;
}

/* ---- Problem 3: Split Array Largest Sum (LC 410) ---- */

bool canSplit(int nums[], int size, int maxSum, int maxParts) {
    int parts = 1;
    int currentSum = 0;

    for (int i = 0; i < size; i++) {
        if (currentSum + nums[i] > maxSum) {
            parts++;
            currentSum = 0;
        }
        currentSum += nums[i];
    }

    return parts <= maxParts;
}

int splitArray(int nums[], int size, int k) {
    int lo = maxElement(nums, size);
    int hi = (int)sumElements(nums, size);

    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (canSplit(nums, size, mid, k)) {
            hi = mid;
        } else {
            lo = mid + 1;
        }
    }

    return lo;
}

int main(void) {
    /* --- Koko Eating Bananas --- */
    printf("=== Koko Eating Bananas ===\n");
    int p1[] = {3, 6, 7, 11};
    printf("%d\n", minEatingSpeed(p1, 4, 8));       /* 4  */

    int p2[] = {30, 11, 23, 4, 20};
    printf("%d\n", minEatingSpeed(p2, 5, 5));       /* 30 */

    int p3[] = {30, 11, 23, 4, 20};
    printf("%d\n", minEatingSpeed(p3, 5, 6));       /* 23 */

    /* --- Capacity to Ship Packages --- */
    printf("\n=== Capacity to Ship Packages ===\n");
    int w1[] = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10};
    printf("%d\n", shipWithinDays(w1, 10, 5));      /* 15 */

    int w2[] = {3, 2, 2, 4, 1, 4};
    printf("%d\n", shipWithinDays(w2, 6, 3));       /* 6  */

    int w3[] = {1, 2, 3, 1, 1};
    printf("%d\n", shipWithinDays(w3, 5, 4));       /* 3  */

    /* --- Split Array Largest Sum --- */
    printf("\n=== Split Array Largest Sum ===\n");
    int s1[] = {7, 2, 5, 10, 8};
    printf("%d\n", splitArray(s1, 5, 2));           /* 18 */

    int s2[] = {1, 2, 3, 4, 5};
    printf("%d\n", splitArray(s2, 5, 2));           /* 9  */

    int s3[] = {1, 4, 4};
    printf("%d\n", splitArray(s3, 3, 3));           /* 4  */

    return 0;
}

/* Expected output:
 * === Koko Eating Bananas ===
 * 4
 * 30
 * 23
 *
 * === Capacity to Ship Packages ===
 * 15
 * 6
 * 3
 *
 * === Split Array Largest Sum ===
 * 18
 * 9
 * 4
 */
```

## Explanation

### The universal template

All three problems follow the exact same skeleton. The only thing that changes is (a) how you set `lo` and `hi`, and (b) what the `canDo` function checks.

```
lo ← smallest possible answer
hi ← largest possible answer
WHILE lo < hi
    mid ← lo + (hi - lo) / 2
    IF canDo(mid)
        hi ← mid       // mid works, try to do better (smaller)
    ELSE
        lo ← mid + 1   // mid fails, need a bigger answer
RETURN lo
```

The loop invariant is: the optimal answer is always in the range `[lo, hi]`. Each iteration cuts the range in half. When `lo == hi`, you have found it.

### Tracing through Koko Eating Bananas

Input: `piles = [3, 6, 7, 11]`, `maxHours = 8`.

The answer (eating speed) must be between 1 and 11.

```
lo=1, hi=11, mid=6
  canFinish at speed 6? ceil(3/6)+ceil(6/6)+ceil(7/6)+ceil(11/6) = 1+1+2+2 = 6 <= 8  YES
  hi = 6

lo=1, hi=6, mid=3
  canFinish at speed 3? ceil(3/3)+ceil(6/3)+ceil(7/3)+ceil(11/3) = 1+2+3+4 = 10 > 8  NO
  lo = 4

lo=4, hi=6, mid=5
  canFinish at speed 5? ceil(3/5)+ceil(6/5)+ceil(7/5)+ceil(11/5) = 1+2+2+3 = 8 <= 8  YES
  hi = 5

lo=4, hi=5, mid=4
  canFinish at speed 4? ceil(3/4)+ceil(6/4)+ceil(7/4)+ceil(11/4) = 1+2+2+3 = 8 <= 8  YES
  hi = 4

lo=4, hi=4 --> loop ends. Answer: 4.
```

### Why lo and hi are set the way they are

For each problem, the bounds reflect the physically possible answers:

- **Koko**: The slowest speed that makes sense is 1 banana/hour. The fastest speed needed is `max(piles)` — at that speed, every pile takes exactly 1 hour.
- **Ship capacity**: The capacity must be at least `max(weights)` (otherwise you cannot even load the heaviest package). At most `sum(weights)` (ship everything in one day).
- **Split array**: The maximum subarray sum is at least `max(nums)` (a subarray with one element). At most `sum(nums)` (no split at all).

Notice the pattern: `lo = max(input)` and `hi = sum(input)` appears in both the shipping and splitting problems. This is not a coincidence — these problems are structurally identical.

### The "greedy packing" canDo function

Look at `canShip` and `canSplit`. They both do the same thing: iterate through the array, greedily add elements to the current group until adding the next one would exceed the limit, then start a new group. They count how many groups are needed and check if it is within the allowed number. This greedy approach works because the order of elements is fixed (you cannot rearrange packages or split points).

## Caution

**1. Getting lo and hi wrong.** If `lo` is too high, you might miss the optimal answer. If `hi` is too low, the answer might not be in your search range at all. Always reason about the absolute minimum and maximum possible answers.

**2. Using `lo <= hi` instead of `lo < hi`.** The answer-space binary search template uses `lo < hi` (not `lo <= hi`). This is because `hi = mid` (not `hi = mid - 1`), so when `lo == hi`, you have converged. If you use `lo <= hi` with `hi = mid`, you risk an infinite loop when `lo == hi == mid`.

**3. Forgetting that canDo must be monotonic.** The entire approach relies on the fact that if `canDo(x)` is true, then `canDo(x + 1)` is also true (or vice versa). If the feasibility function is not monotonic — if it bounces between true and false — binary search will give wrong results. Always verify monotonicity before applying this pattern.

**4. Integer overflow in sumElements.** When computing `hi = sum(array)`, the sum can overflow a 32-bit integer if the array is large with big values. In the C99 implementation, we use `long` for the sum. In JavaScript this is not an issue for typical contest constraints since numbers are 64-bit floats.

**5. Off-by-one in ceilDiv.** Computing `ceil(a / b)` as `(a + b - 1) / b` works for positive integers. If either value could be zero or negative, this formula breaks. In our problems all values are positive, so it is safe.

## Tips

- **Recognize the pattern by the question format.** If a problem asks "What is the minimum X such that ..." or "What is the maximum Y such that ...", and you can write a yes/no check for any candidate answer, it is almost certainly an answer-space binary search problem.

- **The canDo function is the hard part.** Spend most of your time getting the feasibility check right. The binary search wrapper is always the same three lines. Write and test `canDo` separately before plugging it into the binary search.

- **Minimizing vs maximizing.** When you want the *minimum* feasible answer, use `hi = mid` when `canDo` returns true (squeeze down). When you want the *maximum* feasible answer, flip it: use `lo = mid` when `canDo` returns true and `hi = mid - 1` when it does not (but be careful with the `mid` formula — use `mid = lo + (hi - lo + 1) / 2` to avoid infinite loops when rounding down).

- **Time complexity is O(n * log(range)).** You do O(log(range)) binary search steps, and each step calls `canDo` which scans the array in O(n). For most problems, `range` is at most 10^9, so `log(range)` is about 30 — very fast.

- **This pattern connects to many advanced topics.** Binary search on the answer space appears in computational geometry (smallest enclosing circle), optimization (minimizing cost), and even system design (finding the right threshold). It is one of the most versatile algorithmic patterns you will ever learn.

## Practice Exercises

**Exercise 1: Magnetic balls in a row (LC 1552 — Magnetic Force Between Two Balls).**
You have `n` positions along a line and `m` balls. Place the balls so that the minimum distance between any two balls is maximized. Binary search the answer: the "minimum distance" ranges from 1 to `(max(positions) - min(positions)) / (m - 1)`. Write a `canPlace(minDist)` function that greedily places balls left to right, skipping positions that are too close.

**Exercise 2: Minimize the maximum pages assigned (variant of LC 410).**
You have `n` books with `pages[i]` pages each and `k` students. Assign contiguous books to students so that the maximum pages any student reads is minimized. This is exactly the Split Array Largest Sum problem with different wording. Implement it from scratch without looking at the solution above, to build muscle memory.

**Exercise 3: Aggressive cows (classic).**
You have `n` stalls at positions along a line and `c` cows. Place the cows in stalls so that the minimum distance between any two cows is maximized. Sort the positions first, then binary search on the minimum distance. Write the feasibility check: greedily place cows, and count how many you can fit with the given minimum distance. This is structurally identical to Exercise 1 but gives you more practice with the pattern.
