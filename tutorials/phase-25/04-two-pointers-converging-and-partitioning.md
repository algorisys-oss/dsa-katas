---
id: two-pointers-converging-and-partitioning
phase: 25
phase_title: Array Scanning Patterns
sequence: 4
title: Two Pointers — Converging and Partitioning
hints:
  - 3Sum reduces to two-pointer pair sum inside a loop — sort first and skip duplicates
  - For container and trapping rain water, always move the pointer at the shorter side
  - Dutch National Flag uses three pointers to partition into exactly three groups in one pass
---

## Description

Back in Phase 03, Tutorial 04, you learned the two-pointer technique: two indices moving through an array in a coordinated way — either converging from both ends or advancing in the same direction. You used it for pair sums on sorted arrays and for palindrome checking. That was the foundation.

Now we take it further. This tutorial covers the four hardest and most frequently asked two-pointer problems in coding interviews. Each one layers a new idea on top of the basic converging-pointer pattern you already know.

Here is what we will tackle:

1. **3Sum** — Fix one element, then run two-pointer pair sum on the rest. The trick is handling duplicates.
2. **Container With Most Water** — Converging pointers where you always move the shorter side. The trick is proving why the greedy choice is correct.
3. **Sort Colors (Dutch National Flag)** — Three pointers that partition an array into exactly three groups in a single pass.
4. **Trapping Rain Water** — Converging pointers that track running maximums from both sides. Often called the hardest array problem in interviews.

Two pattern-recognition rules to memorize:

- **Sorted array + pair/triplet constraint = two pointers.** If the problem involves finding pairs or triplets that satisfy some sum condition and the array is sorted (or you can sort it), two pointers will almost certainly work.
- **Partition into groups = three pointers.** If you need to rearrange elements into two or three categories in-place, think Dutch National Flag.

## Pseudocode

### 3Sum

Given an array `nums`, find all unique triplets `[a, b, c]` such that `a + b + c = 0`. The key insight: sort the array, fix one element, then use two-pointer pair sum on the remaining subarray. Skip duplicates at every level.

```
FUNCTION threeSum(nums)
    SORT nums
    result ← empty list

    FOR i ← 0 TO length(nums) - 3
        IF i > 0 AND nums[i] = nums[i - 1]
            CONTINUE                        // skip duplicate fixed element

        target ← -nums[i]
        left ← i + 1
        right ← length(nums) - 1

        WHILE left < right
            sum ← nums[left] + nums[right]
            IF sum = target
                APPEND [nums[i], nums[left], nums[right]] TO result
                left ← left + 1
                right ← right - 1
                WHILE left < right AND nums[left] = nums[left - 1]
                    left ← left + 1         // skip duplicate left
                WHILE left < right AND nums[right] = nums[right + 1]
                    right ← right - 1       // skip duplicate right
            ELSE IF sum < target
                left ← left + 1
            ELSE
                right ← right - 1

    RETURN result
```

### Container With Most Water

Given an array `height` where `height[i]` is the height of the i-th vertical line, find two lines that form the container holding the most water. Start from the ends and always move the shorter side inward.

```
FUNCTION maxArea(height)
    left ← 0
    right ← length(height) - 1
    best ← 0

    WHILE left < right
        width ← right - left
        h ← min(height[left], height[right])
        area ← width * h
        best ← max(best, area)

        IF height[left] <= height[right]
            left ← left + 1
        ELSE
            right ← right - 1

    RETURN best
```

### Sort Colors (Dutch National Flag)

Given an array containing only 0s, 1s, and 2s, sort it in-place in a single pass. Use three pointers: `low` marks where the next 0 should go, `mid` scans the array, and `high` marks where the next 2 should go.

```
FUNCTION sortColors(nums)
    low ← 0
    mid ← 0
    high ← length(nums) - 1

    WHILE mid <= high
        IF nums[mid] = 0
            SWAP nums[low] AND nums[mid]
            low ← low + 1
            mid ← mid + 1
        ELSE IF nums[mid] = 1
            mid ← mid + 1
        ELSE    // nums[mid] = 2
            SWAP nums[mid] AND nums[high]
            high ← high - 1
            // do NOT advance mid — the swapped element is unexamined
```

### Trapping Rain Water

Given an array `height` representing an elevation map, compute how much water is trapped after raining. Use two pointers from both ends, tracking `leftMax` and `rightMax` as you go.

```
FUNCTION trap(height)
    left ← 0
    right ← length(height) - 1
    leftMax ← 0
    rightMax ← 0
    water ← 0

    WHILE left < right
        IF height[left] <= height[right]
            IF height[left] >= leftMax
                leftMax ← height[left]
            ELSE
                water ← water + (leftMax - height[left])
            left ← left + 1
        ELSE
            IF height[right] >= rightMax
                rightMax ← height[right]
            ELSE
                water ← water + (rightMax - height[right])
            right ← right - 1

    RETURN water
```

## JavaScript Implementation

```javascript
// --- 1. 3Sum ---
function threeSum(nums) {
    nums.sort((a, b) => a - b);
    const result = [];

    for (let i = 0; i < nums.length - 2; i++) {
        // Skip duplicate fixed element
        if (i > 0 && nums[i] === nums[i - 1]) continue;

        const target = -nums[i];
        let left = i + 1;
        let right = nums.length - 1;

        while (left < right) {
            const sum = nums[left] + nums[right];

            if (sum === target) {
                result.push([nums[i], nums[left], nums[right]]);
                left++;
                right--;

                // Skip duplicates on both sides
                while (left < right && nums[left] === nums[left - 1]) left++;
                while (left < right && nums[right] === nums[right + 1]) right--;
            } else if (sum < target) {
                left++;
            } else {
                right--;
            }
        }
    }

    return result;
}

// --- 2. Container With Most Water ---
function maxArea(height) {
    let left = 0;
    let right = height.length - 1;
    let best = 0;

    while (left < right) {
        const width = right - left;
        const h = Math.min(height[left], height[right]);
        best = Math.max(best, width * h);

        // Always move the shorter side — it is the bottleneck
        if (height[left] <= height[right]) {
            left++;
        } else {
            right--;
        }
    }

    return best;
}

// --- 3. Sort Colors (Dutch National Flag) ---
function sortColors(nums) {
    let low = 0;        // boundary: everything before low is 0
    let mid = 0;        // current scanner
    let high = nums.length - 1;  // boundary: everything after high is 2

    while (mid <= high) {
        if (nums[mid] === 0) {
            // Swap to the low region
            [nums[low], nums[mid]] = [nums[mid], nums[low]];
            low++;
            mid++;
        } else if (nums[mid] === 1) {
            // 1 is already in the right place
            mid++;
        } else {
            // Swap to the high region — do NOT advance mid
            [nums[mid], nums[high]] = [nums[high], nums[mid]];
            high--;
        }
    }

    return nums;
}

// --- 4. Trapping Rain Water ---
function trap(height) {
    let left = 0;
    let right = height.length - 1;
    let leftMax = 0;
    let rightMax = 0;
    let water = 0;

    while (left < right) {
        if (height[left] <= height[right]) {
            // Left side is the bottleneck
            if (height[left] >= leftMax) {
                leftMax = height[left];
            } else {
                water += leftMax - height[left];
            }
            left++;
        } else {
            // Right side is the bottleneck
            if (height[right] >= rightMax) {
                rightMax = height[right];
            } else {
                water += rightMax - height[right];
            }
            right--;
        }
    }

    return water;
}

// --- Demo ---
console.log("=== 3Sum ===");
console.log(JSON.stringify(threeSum([-1, 0, 1, 2, -1, -4])));
// [[-1,-1,2],[-1,0,1]]
console.log(JSON.stringify(threeSum([0, 0, 0, 0])));
// [[0,0,0]]
console.log(JSON.stringify(threeSum([1, 2, -2, -1])));
// []

console.log("\n=== Container With Most Water ===");
console.log(maxArea([1, 8, 6, 2, 5, 4, 8, 3, 7]));  // 49
console.log(maxArea([1, 1]));                          // 1

console.log("\n=== Sort Colors ===");
console.log(sortColors([2, 0, 2, 1, 1, 0]));  // [0, 0, 1, 1, 2, 2]
console.log(sortColors([2, 0, 1]));            // [0, 1, 2]

console.log("\n=== Trapping Rain Water ===");
console.log(trap([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]));  // 6
console.log(trap([4, 2, 0, 3, 2, 5]));                      // 9

// Expected output:
// === 3Sum ===
// [[-1,-1,2],[-1,0,1]]
// [[0,0,0]]
// []
//
// === Container With Most Water ===
// 49
// 1
//
// === Sort Colors ===
// [ 0, 0, 1, 1, 2, 2 ]
// [ 0, 1, 2 ]
//
// === Trapping Rain Water ===
// 6
// 9
```

## C99 Implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* ─── Helper: comparison function for qsort ─── */

int compareInts(const void *a, const void *b) {
    int x = *(const int *)a;
    int y = *(const int *)b;
    return (x > y) - (x < y);
}

/* ─── 1. 3Sum ─── */

/* We store triplets in a flat array: result[k], result[k+1], result[k+2].
   Returns the number of triplets found. */

int threeSum(int *nums, int numsSize, int result[][3]) {
    qsort(nums, numsSize, sizeof(int), compareInts);
    int count = 0;

    for (int i = 0; i < numsSize - 2; i++) {
        /* Skip duplicate fixed element */
        if (i > 0 && nums[i] == nums[i - 1]) continue;

        int target = -nums[i];
        int left = i + 1;
        int right = numsSize - 1;

        while (left < right) {
            int sum = nums[left] + nums[right];

            if (sum == target) {
                result[count][0] = nums[i];
                result[count][1] = nums[left];
                result[count][2] = nums[right];
                count++;
                left++;
                right--;

                /* Skip duplicates on both sides */
                while (left < right && nums[left] == nums[left - 1]) left++;
                while (left < right && nums[right] == nums[right + 1]) right--;
            } else if (sum < target) {
                left++;
            } else {
                right--;
            }
        }
    }

    return count;
}

/* ─── 2. Container With Most Water ─── */

int maxArea(const int *height, int n) {
    int left = 0;
    int right = n - 1;
    int best = 0;

    while (left < right) {
        int width = right - left;
        int h = height[left] < height[right] ? height[left] : height[right];
        int area = width * h;
        if (area > best) best = area;

        if (height[left] <= height[right]) {
            left++;
        } else {
            right--;
        }
    }

    return best;
}

/* ─── 3. Sort Colors (Dutch National Flag) ─── */

void sortColors(int *nums, int numsSize) {
    int low = 0;
    int mid = 0;
    int high = numsSize - 1;

    while (mid <= high) {
        if (nums[mid] == 0) {
            /* Swap to the low region */
            int tmp = nums[low];
            nums[low] = nums[mid];
            nums[mid] = tmp;
            low++;
            mid++;
        } else if (nums[mid] == 1) {
            mid++;
        } else {
            /* Swap to the high region — do NOT advance mid */
            int tmp = nums[mid];
            nums[mid] = nums[high];
            nums[high] = tmp;
            high--;
        }
    }
}

/* ─── 4. Trapping Rain Water ─── */

int trap(const int *height, int n) {
    if (n < 3) return 0;

    int left = 0;
    int right = n - 1;
    int leftMax = 0;
    int rightMax = 0;
    int water = 0;

    while (left < right) {
        if (height[left] <= height[right]) {
            if (height[left] >= leftMax) {
                leftMax = height[left];
            } else {
                water += leftMax - height[left];
            }
            left++;
        } else {
            if (height[right] >= rightMax) {
                rightMax = height[right];
            } else {
                water += rightMax - height[right];
            }
            right--;
        }
    }

    return water;
}

/* ─── Helper: print an array ─── */

void printArray(const int *arr, int n) {
    printf("[");
    for (int i = 0; i < n; i++) {
        printf("%d", arr[i]);
        if (i < n - 1) printf(", ");
    }
    printf("]\n");
}

/* ─── Demo ─── */

int main(void) {
    printf("=== 3Sum ===\n");

    int nums1[] = {-1, 0, 1, 2, -1, -4};
    int result1[20][3];
    int count1 = threeSum(nums1, 6, result1);
    printf("[");
    for (int i = 0; i < count1; i++) {
        printf("[%d,%d,%d]", result1[i][0], result1[i][1], result1[i][2]);
        if (i < count1 - 1) printf(",");
    }
    printf("]\n");
    /* [[-1,-1,2],[-1,0,1]] */

    int nums2[] = {0, 0, 0, 0};
    int result2[20][3];
    int count2 = threeSum(nums2, 4, result2);
    printf("[");
    for (int i = 0; i < count2; i++) {
        printf("[%d,%d,%d]", result2[i][0], result2[i][1], result2[i][2]);
        if (i < count2 - 1) printf(",");
    }
    printf("]\n");
    /* [[0,0,0]] */

    printf("\n=== Container With Most Water ===\n");
    int h1[] = {1, 8, 6, 2, 5, 4, 8, 3, 7};
    printf("%d\n", maxArea(h1, 9));    /* 49 */
    int h2[] = {1, 1};
    printf("%d\n", maxArea(h2, 2));    /* 1 */

    printf("\n=== Sort Colors ===\n");
    int c1[] = {2, 0, 2, 1, 1, 0};
    sortColors(c1, 6);
    printArray(c1, 6);                 /* [0, 0, 1, 1, 2, 2] */
    int c2[] = {2, 0, 1};
    sortColors(c2, 3);
    printArray(c2, 3);                 /* [0, 1, 2] */

    printf("\n=== Trapping Rain Water ===\n");
    int w1[] = {0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1};
    printf("%d\n", trap(w1, 12));      /* 6 */
    int w2[] = {4, 2, 0, 3, 2, 5};
    printf("%d\n", trap(w2, 6));       /* 9 */

    return 0;
}

// Expected output:
// === 3Sum ===
// [[-1,-1,2],[-1,0,1]]
// [[0,0,0]]
//
// === Container With Most Water ===
// 49
// 1
//
// === Sort Colors ===
// [0, 0, 1, 1, 2, 2]
// [0, 1, 2]
//
// === Trapping Rain Water ===
// 6
// 9
```

## Explanation

### 3Sum: Fix One, Two-Pointer the Rest

The brute force for finding three numbers that sum to zero requires three nested loops — O(n^3). By sorting the array first, we reduce the inner two loops to a single two-pointer pass.

Here is how it works on `[-1, 0, 1, 2, -1, -4]`:

**Step 1: Sort.** The array becomes `[-4, -1, -1, 0, 1, 2]`.

**Step 2: Fix element and two-pointer scan.**

```
Fixed: nums[0] = -4, target = 4
  left=1 (-1), right=5 (2): sum=1 < 4 → move left
  left=2 (-1), right=5 (2): sum=1 < 4 → move left
  left=3 (0),  right=5 (2): sum=2 < 4 → move left
  left=4 (1),  right=5 (2): sum=3 < 4 → move left
  left=5 >= right=5 → done, no triplet with -4

Fixed: nums[1] = -1, target = 1
  left=2 (-1), right=5 (2): sum=1 = 1 → FOUND [-1, -1, 2]
    skip left duplicates: left=3
    skip right duplicates: right=4
  left=3 (0), right=4 (1): sum=1 = 1 → FOUND [-1, 0, 1]
    left=4, right=3 → done

Fixed: nums[2] = -1 → SKIP (same as nums[1])

Fixed: nums[3] = 0, target = 0
  left=4 (1), right=5 (2): sum=3 > 0 → move right
  left=4 >= right=4 → done

Result: [[-1,-1,2], [-1,0,1]]
```

The duplicate-skipping logic is critical. Without it, you would get `[-1,-1,2]` twice (once for each `-1` at index 1 and index 2).

**Time complexity:** O(n^2). Sorting is O(n log n). The outer loop runs n times, and each inner two-pointer pass is O(n). Total: O(n log n + n^2) = O(n^2).

**Space complexity:** O(1) extra (excluding the output array and sort stack).

### Container With Most Water: Why Moving the Shorter Side Works

```
height: [1, 8, 6, 2, 5, 4, 8, 3, 7]
index:   0  1  2  3  4  5  6  7  8

Step 1: left=0 (h=1), right=8 (h=7)
  area = min(1,7) * 8 = 8    best=8
  height[left]=1 is shorter → move left

Step 2: left=1 (h=8), right=8 (h=7)
  area = min(8,7) * 7 = 49   best=49
  height[right]=7 is shorter → move right

Step 3: left=1 (h=8), right=7 (h=3)
  area = min(8,3) * 6 = 18   best=49
  ...continues but never beats 49
```

Why is it safe to move the shorter side? Consider the moment when `left=0` with height 1 and `right=8` with height 7. The area is `min(1, 7) * 8 = 8`. Could any container using index 0 on the left ever do better? No! Moving `right` inward would shrink the width, and the height is still capped at `height[0] = 1`. So every container with `left=0` and a smaller `right` has area <= `1 * (right - 0)`, which is less than or equal to 8 for any `right < 8`. We can safely discard all those pairs.

This is the "move the bottleneck" principle: the shorter line is the bottleneck. Moving it might find something taller. Moving the taller line cannot possibly help, because the height is still limited by the shorter side and the width is shrinking.

**Time complexity:** O(n). Each step moves one pointer inward; at most n steps total.

**Space complexity:** O(1).

### Sort Colors (Dutch National Flag): Three-Way Partitioning

The array is divided into four regions during the algorithm:

```
[  0s  |  1s  | unexamined |  2s  ]
  0..low-1  low..mid-1  mid..high  high+1..n-1
```

Trace through `[2, 0, 2, 1, 1, 0]`:

```
Initial:  [2, 0, 2, 1, 1, 0]   low=0 mid=0 high=5

mid=0: nums[0]=2 → swap with high
  [0, 0, 2, 1, 1, 2]   low=0 mid=0 high=4
  Wait — we swapped index 0 with index 5 (value 0).
  Actually: swap nums[0] and nums[5] → [0, 0, 2, 1, 1, 2]
  high=4, mid stays at 0

mid=0: nums[0]=0 → swap with low (both are 0, no visible change)
  [0, 0, 2, 1, 1, 2]   low=1 mid=1 high=4

mid=1: nums[1]=0 → swap with low
  [0, 0, 2, 1, 1, 2]   low=2 mid=2 high=4

mid=2: nums[2]=2 → swap with high
  [0, 0, 1, 1, 2, 2]   low=2 mid=2 high=3

mid=2: nums[2]=1 → mid++
  low=2 mid=3 high=3

mid=3: nums[3]=1 → mid++
  low=2 mid=4 high=3

mid=4 > high=3 → DONE

Result: [0, 0, 1, 1, 2, 2]
```

The critical detail: when you swap `nums[mid]` with `nums[high]`, you do NOT advance `mid`. The element that was at `high` is now at `mid`, and you have not examined it yet. It could be a 0, 1, or 2. But when you swap `nums[mid]` with `nums[low]`, you CAN advance `mid` because the element that came from `low` is guaranteed to be a 1 (it was already in the examined region between `low` and `mid`).

**Time complexity:** O(n). Each iteration either advances `mid` or decrements `high`. Together they can happen at most n times.

**Space complexity:** O(1).

### Trapping Rain Water: The Classic Hard Problem

First, let us understand the problem visually. Given `height = [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]`:

```
Index:     0   1   2   3   4   5   6   7   8   9  10  11

           3                       #
           2           #~~~~~~~~~~~#  #~~~~~#
           1       #~~~#  #~~~#  # #  #  #  #  #
           0    #  #  #  #  #  #  #  #  #  #  #  #
          ───┬───┬───┬───┬───┬───┬───┬───┬───┬───┬───┬───
              0   1   2   3   4   5   6   7   8   9  10  11

  # = wall block     ~ = trapped water
```

The water above index 2 is 2 (leftMax=1, rightMax=3, but the bottleneck is leftMax=1... actually let us be precise). For any position `i`, the water trapped above it is:

```
water[i] = max(0, min(leftMax[i], rightMax[i]) - height[i])
```

where `leftMax[i]` is the tallest bar to the left of (or at) `i`, and `rightMax[i]` is the tallest bar to the right of (or at) `i`. The water level at position `i` cannot exceed the shorter of the two tallest walls enclosing it.

The two-pointer approach avoids computing `leftMax` and `rightMax` arrays separately. Here is the key insight: if `height[left] <= height[right]`, then we know `rightMax >= height[right] >= height[left]`. So the water at position `left` is determined entirely by `leftMax` — the right side is guaranteed to be at least as tall. We do not need to know the exact `rightMax`. Symmetrically, when `height[right] < height[left]`, the water at position `right` is determined by `rightMax`.

Trace through the example:

```
height: [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]
         L                                   R    lMax=0 rMax=0 water=0

L=0: h[0]=0 <= h[11]=1 → leftSide
  h[0]=0 < lMax=0? No, lMax=0 → no water. left++
  lMax=0, water=0

L=1: h[1]=1 <= h[11]=1 → leftSide
  h[1]=1 >= lMax=0 → lMax=1. left++
  water=0

L=2: h[2]=0 <= h[11]=1 → leftSide
  h[2]=0 < lMax=1 → water += 1-0 = 1. left++
  water=1

L=3: h[3]=2 > h[11]=1 → rightSide
  h[11]=1 >= rMax=0 → rMax=1. right--
  water=1

R=10: h[3]=2 > h[10]=2? No, equal → leftSide
  h[3]=2 >= lMax=1 → lMax=2. left++
  water=1

L=4: h[4]=1 <= h[10]=2 → leftSide
  h[4]=1 < lMax=2 → water += 2-1 = 1. left++
  water=2

L=5: h[5]=0 <= h[10]=2 → leftSide
  h[5]=0 < lMax=2 → water += 2-0 = 2. left++
  water=4

L=6: h[6]=1 <= h[10]=2 → leftSide
  h[6]=1 < lMax=2 → water += 2-1 = 1. left++
  water=5

L=7: h[7]=3 > h[10]=2 → rightSide
  h[10]=2 >= rMax=1 → rMax=2. right--
  water=5

R=9: h[7]=3 > h[9]=1 → rightSide
  h[9]=1 < rMax=2 → water += 2-1 = 1. right--
  water=6

R=8: h[7]=3 > h[8]=2 → rightSide
  h[8]=2 >= rMax=2 → rMax=2. right--
  water=6

R=7: left=7, right=7 → left < right is false → DONE

Answer: 6
```

**Time complexity:** O(n). Each step moves one pointer; at most n steps.

**Space complexity:** O(1). No auxiliary arrays needed.

## Caution

**Duplicate handling in 3Sum is the #1 source of bugs.** There are three places where you must skip duplicates: (1) the fixed element `nums[i]`, (2) the left pointer after finding a match, and (3) the right pointer after finding a match. Missing any one of these produces duplicate triplets in your output. A common mistake is skipping duplicates for `i` but forgetting the left/right skips, or vice versa. Another subtle bug: when skipping duplicates for `i`, the condition must be `i > 0 AND nums[i] == nums[i-1]`, not `nums[i] == nums[i+1]`. The latter skips the first occurrence and keeps the last, which still works — but it skips valid triplets if the duplicate itself is part of the answer (like `[-1, -1, 2]` where both `-1`s are needed).

**In Sort Colors, do not advance `mid` after swapping with `high`.** The element that arrived from `high` has not been examined yet. If you advance `mid`, you skip it entirely. This is the most common bug in Dutch National Flag implementations. When swapping with `low`, you CAN advance `mid` because everything between `low` and `mid-1` is guaranteed to be 1.

**Understanding why the greedy choice works for Container With Most Water is important for interviews.** Interviewers often ask you to prove correctness. The proof: when you move the shorter pointer inward, you discard all remaining pairs that include the current shorter line. But none of those pairs could have been better, because (a) the width would be smaller and (b) the height is still capped by the shorter line. So you lose nothing.

**In Trapping Rain Water, the two-pointer approach only works because we process the "safer" side first.** If `height[left] <= height[right]`, we know the right boundary is at least `height[right]`, so the water level at `left` is bounded by `leftMax`. If you process the wrong side, the calculation breaks. Do not mix up the condition.

**Pointer crossing in Dutch National Flag.** The loop condition is `mid <= high`, not `mid < high`. If `mid == high`, there is still one unexamined element. Changing `<=` to `<` can leave one element unsorted.

## Tips

**3Sum is a top-5 interview question across all companies.** It appears on virtually every list of "must-know" problems. Master it completely, including the duplicate-skipping logic, and you will also be ready for 4Sum (add one more outer loop) and kSum (recursive generalization).

**Container With Most Water and Trapping Rain Water both use "move the bottleneck" reasoning.** In Container, the bottleneck is the shorter line. In Trapping Rain Water, the bottleneck is the side with the smaller running maximum. Train yourself to ask: "What is limiting the answer right now? Can I move that limiter to potentially improve things?"

**Sort Colors generalizes to any three-way partition problem.** Whenever you need to rearrange elements into three categories in-place and in one pass — negative/zero/positive, less-than/equal/greater-than a pivot — Dutch National Flag is your tool. Quicksort with three-way partitioning uses exactly this technique to handle duplicate pivot values efficiently. You saw this in Phase 08.

**For Trapping Rain Water, know all three approaches.** The two-pointer solution is O(n) time and O(1) space, which is optimal. But interviewers sometimes ask for alternatives: (1) precompute `leftMax[]` and `rightMax[]` arrays — O(n) time, O(n) space, easier to understand; (2) monotonic stack — O(n) time, O(n) space, processes water in horizontal layers. Understanding all three shows depth.

**When you see "two pointers" in an interview, classify the pattern immediately.** Is it converging (start from both ends)? Is it same-direction (fast/slow from Phase 03)? Is it three-pointer partitioning? The classification determines the template you use, and templates prevent bugs.

## Practice Exercises

1. **LeetCode 15 — 3Sum** (Medium). Implement the 3Sum algorithm from this tutorial. Test with arrays containing many duplicates, such as `[0, 0, 0, 0, 0]` and `[-2, -2, 0, 0, 2, 2]`. Verify that your duplicate-skipping logic produces no repeated triplets. Once you have it working, try LeetCode 18 (4Sum) by adding one more outer loop.

2. **LeetCode 11 — Container With Most Water** (Medium). Implement the converging two-pointer solution. After getting it accepted, write a brief proof (in comments or on paper) of why moving the shorter pointer is always safe. Try to construct a counterexample where the greedy approach fails — you will not find one, but the attempt deepens your understanding.

3. **LeetCode 75 — Sort Colors** (Medium). Implement Dutch National Flag partitioning. Test carefully with arrays that are already sorted, reverse-sorted, all one color, and two colors only. Pay special attention to the case where `mid == high` — make sure that element gets examined. After solving it, generalize: write a function that partitions an array into elements less than, equal to, and greater than a given pivot value.

4. **LeetCode 42 — Trapping Rain Water** (Hard). Implement the two-pointer solution from this tutorial. Then, as a bonus exercise, implement the precomputed `leftMax[]`/`rightMax[]` approach and verify both give the same answer. Draw the ASCII art elevation map for your test cases and manually count the water to build intuition. This problem is a favorite in interviews at top companies — solve it until you can write it from memory.
