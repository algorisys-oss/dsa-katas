---
id: take-or-not-take-dp
phase: 32
phase_title: Dynamic Programming Patterns
sequence: 1
title: "Take or Not Take — 0/1 Choice DP"
hints:
  - At every index, you have exactly two choices — include the current item or skip it. Draw the full decision tree for a tiny input before coding anything.
  - The memoization key is always (index, remaining capacity or remaining target). If two recursive calls reach the same (index, target) pair, they will always return the same answer.
  - To space-optimize from a 2D table to a 1D array, process the inner loop RIGHT to LEFT so that each cell only uses values from the previous row that have not yet been overwritten.
---

## Description

Back in Phase 18 you learned the mechanics of dynamic programming — overlapping subproblems, optimal substructure, memoization, and tabulation. Now we step back and look at DP through the lens of **patterns**. A pattern is a recurring skeleton that appears across dozens of seemingly different problems. Once you recognise the skeleton, you can solve any problem that fits it.

The most fundamental DP pattern is **Take or Not Take** (also called the **0/1 choice** pattern). The idea is dead simple: you walk through a collection of items one at a time, and at each item you ask yourself exactly one question — *"Do I include this item, or do I skip it?"*

Think of it like packing a suitcase with a weight limit. You pick up each item, weigh the trade-off, and either toss it in or leave it behind. You never come back to reconsider an item you already passed (that is what makes it 0/1 — each item is used at most once).

This pattern covers a huge family of problems: the classic 0/1 Knapsack, Partition Equal Subset Sum (LeetCode 416), Target Sum (LeetCode 494), counting subsets with a given sum, and many more.

### The decision tree

Every Take-or-Not-Take problem can be visualised as a binary tree of decisions:

```
                        index 0, target T
                       /                  \
              TAKE item[0]            SKIP item[0]
             /                            \
      index 1, target T-item[0]     index 1, target T
       /          \                  /          \
   TAKE            SKIP          TAKE            SKIP
    ...             ...           ...             ...
```

The tree has depth `n` (one level per item) and up to `2^n` leaves. That is why brute-force is exponential. But many branches land on the **same (index, remaining target)** pair — those are overlapping subproblems, and DP collapses them into a single computation.

### From tree to table

We can flatten this tree into a 2D DP table where rows are items (0 to n) and columns are target values (0 to T):

```
          target ->  0   1   2   3   4   5   6   7
  item 0 (val 3)   [ ]  [ ]  [ ]  [ ]  [ ]  [ ]  [ ]  [ ]
  item 1 (val 4)   [ ]  [ ]  [ ]  [ ]  [ ]  [ ]  [ ]  [ ]
  item 2 (val 7)   [ ]  [ ]  [ ]  [ ]  [ ]  [ ]  [ ]  [ ]

  Each cell dp[i][t] answers: "Using items 0..i, can we hit target t?"
```

Finally, because each row only depends on the row above it, we can compress the table to a single 1D array — but we must iterate the target **right to left** so we do not accidentally reuse an item twice in the same row.

## Pseudocode

### Partition Equal Subset Sum (can we split an array into two subsets of equal sum?)

```
FUNCTION canPartition(nums)
    totalSum ← SUM of all elements in nums
    IF totalSum is odd
        RETURN false
    target ← totalSum / 2
    n ← length(nums)

    // dp[t] = true if we can form sum t using items considered so far
    CREATE array dp of size (target + 1), all false
    dp[0] ← true          // sum 0 is always achievable (take nothing)

    FOR i ← 0 TO n - 1
        // iterate RIGHT to LEFT so each item is used at most once
        FOR t ← target DOWN TO nums[i]
            IF dp[t - nums[i]] = true
                dp[t] ← true

    RETURN dp[target]
```

### Target Sum (count ways to assign + or - to each element to reach a target)

```
FUNCTION findTargetSumWays(nums, target)
    totalSum ← SUM of all elements in nums
    // Let P = sum of elements with +, N = sum with -
    // P - N = target  and  P + N = totalSum
    // So P = (totalSum + target) / 2
    IF (totalSum + target) is odd OR totalSum + target < 0
        RETURN 0
    subsetTarget ← (totalSum + target) / 2

    CREATE array dp of size (subsetTarget + 1), all 0
    dp[0] ← 1             // one way to make sum 0: pick nothing

    FOR i ← 0 TO length(nums) - 1
        FOR t ← subsetTarget DOWN TO nums[i]
            dp[t] ← dp[t] + dp[t - nums[i]]

    RETURN dp[subsetTarget]
```

## JavaScript Implementation

```javascript
/**
 * Partition Equal Subset Sum (LeetCode 416)
 * Given an integer array, determine if it can be partitioned into
 * two subsets with equal sum.
 */
const canPartition = (nums) => {
  const totalSum = nums.reduce((acc, val) => acc + val, 0);
  if (totalSum % 2 !== 0) return false;

  const target = totalSum / 2;
  const dp = new Array(target + 1).fill(false);
  dp[0] = true;

  for (let i = 0; i < nums.length; i++) {
    // Right to left — prevents using nums[i] more than once
    for (let t = target; t >= nums[i]; t--) {
      if (dp[t - nums[i]]) {
        dp[t] = true;
      }
    }
  }

  return dp[target];
};

console.log("=== Partition Equal Subset Sum ===");
console.log(canPartition([1, 5, 11, 5]));  // true  (subsets: {1,5,5} and {11})
console.log(canPartition([1, 2, 3, 5]));   // false (total 11, odd)
console.log(canPartition([3, 3, 3, 4, 5])); // true (subsets: {3,3,3} and {4,5})

/**
 * Target Sum (LeetCode 494)
 * Assign + or - to each element so the result equals target.
 * Return the number of ways.
 */
const findTargetSumWays = (nums, target) => {
  const totalSum = nums.reduce((acc, val) => acc + val, 0);
  const sumPlusTarget = totalSum + target;

  // Impossible cases
  if (sumPlusTarget < 0 || sumPlusTarget % 2 !== 0) return 0;

  const subsetTarget = sumPlusTarget / 2;
  const dp = new Array(subsetTarget + 1).fill(0);
  dp[0] = 1; // one way to make sum 0: choose nothing

  for (let i = 0; i < nums.length; i++) {
    for (let t = subsetTarget; t >= nums[i]; t--) {
      dp[t] += dp[t - nums[i]];
    }
  }

  return dp[subsetTarget];
};

console.log("\n=== Target Sum ===");
console.log(findTargetSumWays([1, 1, 1, 1, 1], 3)); // 5
console.log(findTargetSumWays([1], 1));               // 1
console.log(findTargetSumWays([1, 2, 3], 6));          // 1

// Expected output:
// === Partition Equal Subset Sum ===
// true
// false
// true
//
// === Target Sum ===
// 5
// 1
// 1
```

## C99 Implementation

```c
#include <stdio.h>
#include <stdbool.h>
#include <stdlib.h>
#include <string.h>

/*
 * Partition Equal Subset Sum (LeetCode 416)
 * Returns true if nums can be split into two subsets of equal sum.
 */
bool canPartition(int *nums, int n) {
    int totalSum = 0;
    for (int i = 0; i < n; i++) {
        totalSum += nums[i];
    }
    if (totalSum % 2 != 0) return false;

    int target = totalSum / 2;

    /* dp[t] = can we form sum t from items seen so far? */
    bool *dp = (bool *)calloc(target + 1, sizeof(bool));
    if (!dp) return false;
    dp[0] = true;

    for (int i = 0; i < n; i++) {
        /* Right to left so each item is used at most once */
        for (int t = target; t >= nums[i]; t--) {
            if (dp[t - nums[i]]) {
                dp[t] = true;
            }
        }
    }

    bool result = dp[target];
    free(dp);
    return result;
}

/*
 * Target Sum (LeetCode 494)
 * Count the number of ways to assign + or - to reach target.
 */
int findTargetSumWays(int *nums, int n, int target) {
    int totalSum = 0;
    for (int i = 0; i < n; i++) {
        totalSum += nums[i];
    }

    int sumPlusTarget = totalSum + target;
    if (sumPlusTarget < 0 || sumPlusTarget % 2 != 0) return 0;

    int subsetTarget = sumPlusTarget / 2;

    /* dp[t] = number of subsets that sum to t */
    int *dp = (int *)calloc(subsetTarget + 1, sizeof(int));
    if (!dp) return 0;
    dp[0] = 1;

    for (int i = 0; i < n; i++) {
        for (int t = subsetTarget; t >= nums[i]; t--) {
            dp[t] += dp[t - nums[i]];
        }
    }

    int result = dp[subsetTarget];
    free(dp);
    return result;
}

int main(void) {
    /* --- Partition Equal Subset Sum --- */
    printf("=== Partition Equal Subset Sum ===\n");

    int a1[] = {1, 5, 11, 5};
    printf("%s\n", canPartition(a1, 4) ? "true" : "false");

    int a2[] = {1, 2, 3, 5};
    printf("%s\n", canPartition(a2, 4) ? "true" : "false");

    int a3[] = {3, 3, 3, 4, 5};
    printf("%s\n", canPartition(a3, 5) ? "true" : "false");

    /* --- Target Sum --- */
    printf("\n=== Target Sum ===\n");

    int b1[] = {1, 1, 1, 1, 1};
    printf("%d\n", findTargetSumWays(b1, 5, 3));

    int b2[] = {1};
    printf("%d\n", findTargetSumWays(b2, 1, 1));

    int b3[] = {1, 2, 3};
    printf("%d\n", findTargetSumWays(b3, 3, 6));

    return 0;
}

/* Expected output:
 * === Partition Equal Subset Sum ===
 * true
 * false
 * true
 *
 * === Target Sum ===
 * 5
 * 1
 * 1
 */
```

## Explanation

### Why "Take or Not Take" is a pattern, not just a trick

In Phase 18 you solved the 0/1 Knapsack problem. Partition Equal Subset Sum and Target Sum look different on the surface — one asks a yes/no question, the other counts ways, and neither mentions a "knapsack." But underneath they share the same skeleton:

1. You have a list of items (the array).
2. You have a capacity or target (half the total sum, or a derived subset sum).
3. At each item you choose: include it (reducing the remaining target) or skip it.
4. You want to know whether or how many ways you can exactly hit the target.

Recognising this skeleton lets you skip the struggle of "how do I even start?" and jump straight to defining your DP state and transition.

### Tracing Partition Equal Subset Sum with [1, 5, 11, 5]

Total sum = 22, so target = 11. We need a subset summing to 11.

```
Start: dp = [T, F, F, F, F, F, F, F, F, F, F, F]
                                                    (index 0..11)

Process item 1 (value = 1), right to left:
  dp[1] |= dp[0] => dp[1] = T
  dp = [T, T, F, F, F, F, F, F, F, F, F, F]

Process item 5 (value = 5), right to left:
  dp[6] |= dp[1] => T
  dp[5] |= dp[0] => T
  dp = [T, T, F, F, F, T, T, F, F, F, F, F]

Process item 11 (value = 11), right to left:
  dp[11] |= dp[0] => T
  dp = [T, T, F, F, F, T, T, F, F, F, F, T]   ← found it!

We could stop here. dp[11] is already true.

Process item 5 (value = 5), right to left:
  dp[11] |= dp[6] => already T
  dp[10] |= dp[5] => T
  dp[6]  |= dp[1] => already T
  dp[5]  |= dp[0] => already T
  dp = [T, T, F, F, F, T, T, F, F, F, T, T]
```

Result: `dp[11] = true`. The subset {5, 1, 5} sums to 11, and the remaining {11} also sums to 11.

### Why right to left?

If we iterated left to right, updating `dp[t]` early would let later iterations in the same row see the updated value — effectively allowing the same item to be picked multiple times. Right-to-left ensures we only read values from the "previous row" (before the current item was considered). This single detail is the key difference between the 0/1 pattern and the unbounded pattern you will learn in the next tutorial.

### The Target Sum math trick

Target Sum seems like a different problem, but we can reduce it. If P is the sum of elements assigned `+` and N is the sum of elements assigned `-`, then `P - N = target` and `P + N = totalSum`. Solving: `P = (totalSum + target) / 2`. So the problem becomes: "count subsets with sum P" — a pure Take-or-Not-Take counting problem.

## Caution

**Forgetting the odd-sum check.** If the total sum is odd, you can never split it into two equal integer halves. Always check this first and return early. The same applies to Target Sum: if `(totalSum + target)` is odd, there is no valid assignment.

**Iterating left to right in the 1D array.** This is the single most common bug. Left-to-right iteration in the inner loop turns your 0/1 problem into an unbounded problem. You will get wrong answers without any runtime error — a silent bug that is hard to track down. Always go right to left for the 0/1 pattern.

**Negative numbers in Target Sum.** The mathematical reduction `P = (totalSum + target) / 2` can produce a negative number if `target < -totalSum`. Always check `sumPlusTarget >= 0` before proceeding.

**Integer overflow.** When counting ways (Target Sum), the number of subsets can grow large. In competitive programming you may need to take results modulo 10^9 + 7. In this tutorial the inputs are small enough that standard `int` suffices, but keep this in mind for harder variants.

## Tips

**How to recognise a Take-or-Not-Take problem.** Ask yourself: "Is each element used at most once, and do I have a capacity/target to fill?" If yes, you are looking at this pattern. The question might ask for a boolean (can you?), a count (how many ways?), or an optimum (maximum value?) — the skeleton stays the same.

**From 2D to 1D.** The 2D table has dimensions `n x (target+1)`. Since each row depends only on the row above, you can use a single array of size `target+1`. This drops space from O(n * target) to O(target). Always try this optimisation in interviews — it impresses.

**Debugging DP tables.** When your answer is wrong, print the entire DP array after processing each item. Seeing how the table fills up almost always reveals the bug. This is far more effective than staring at your recurrence.

**Connection to the next tutorial.** In the next tutorial (Infinite Supply / Unbounded Knapsack), the only change is the inner loop direction — left to right instead of right to left. Once you understand WHY the direction matters here, the unbounded variant becomes trivial.

## Practice Exercises

1. **Subset Sum Existence.** Given an array of positive integers and a target sum `S`, return `true` if any subset sums to `S`, or `false` otherwise. Implement it with the 1D space-optimised approach. Test with `nums = [2, 3, 7, 8, 10]`, `S = 11` (answer: true, subset {3, 8}).

2. **Count of Subset Sum.** Given an array of non-negative integers and a target sum `S`, return the number of subsets that sum to exactly `S`. Be careful with zeros in the array — each zero doubles the count because it can be included or excluded without changing the sum. Test with `nums = [1, 2, 3, 0]`, `S = 3` (answer: 4, subsets {3}, {1,2}, {3,0}, {1,2,0}).

3. **Minimum Subset Sum Difference.** Given an array of positive integers, partition it into two subsets such that the absolute difference of their sums is minimised. Return that minimum difference. Hint: use the Take-or-Not-Take DP to find all achievable sums up to `totalSum / 2`, then pick the largest achievable sum `s1` and compute `totalSum - 2 * s1`. Test with `nums = [1, 6, 11, 5]` (answer: 1, subsets {1, 5, 6} and {11}).
