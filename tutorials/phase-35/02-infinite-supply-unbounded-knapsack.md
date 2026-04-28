---
id: infinite-supply-unbounded-dp
phase: 35
phase_title: Dynamic Programming Patterns
sequence: 2
title: "Infinite Supply — Unbounded Knapsack"
hints:
  - The only structural change from the 0/1 pattern is the inner loop direction. In 1D space-optimised DP, iterate LEFT to RIGHT so that updated cells feed into later cells in the same row — allowing an item to be reused.
  - For "minimum coins" problems, initialise every cell to Infinity (or a large sentinel) except dp[0] = 0. For "count ways" problems, initialise dp[0] = 1 and the rest to 0.
  - When the problem asks for the minimum number of items, the recurrence is dp[t] = min(dp[t], dp[t - coin] + 1). When it asks for the number of combinations, the recurrence is dp[t] = dp[t] + dp[t - coin].
---

## Description

In the previous tutorial you learned the Take-or-Not-Take pattern, where every item can be used **at most once**. Now we flip one constraint: every item can be used **as many times as you like**. This is the **Unbounded Knapsack** pattern, and it appears in a huge number of problems — coin change, rod cutting, ribbon cutting, and more.

Imagine you are at a shop buying stamps. The shop has unlimited copies of each denomination — you can buy five 3-cent stamps if you want. Compare this to the 0/1 scenario where each stamp is a unique collectable: once you take it, it is gone.

The beautiful thing is that the code change is tiny. In the 1D space-optimised DP, you simply switch the inner loop from **right to left** (0/1) to **left to right** (unbounded). That single change allows each item to contribute to the same cell multiple times within a single pass.

### Why does the loop direction matter?

```
0/1 (right to left):        Unbounded (left to right):

  dp[7] uses old dp[4]        dp[4] is updated first
  dp[6] uses old dp[3]        dp[7] then uses the NEW dp[4]
  dp[5] uses old dp[2]        — so the coin that updated dp[4]
  dp[4] uses old dp[1]          can contribute AGAIN to dp[7]
    ...                          (coin reused!)
```

```
Unbounded DP table with coins {1, 3, 4}, target = 7 (min coins):

  target:    0   1   2   3   4   5   6   7
  ─────────────────────────────────────────
  init:      0   ∞   ∞   ∞   ∞   ∞   ∞   ∞

  coin 1:    0   1   2   3   4   5   6   7
                 ↑       ↑           ↑
                 └───────┴───────────┘  (coin 1 reused many times)

  coin 3:    0   1   2   1   2   3   2   3
                         ↑               ↑
                    dp[3]=min(3,dp[0]+1)  dp[7]=min(7,dp[4]+1)
                         =1               =3

  coin 4:    0   1   2   1   1   2   2   2
                             ↑           ↑
                    dp[4]=min(2,dp[0]+1)  dp[7]=min(3,dp[3]+1)
                         =1               =2

  Answer: dp[7] = 2  (coins 3 + 4)
```

## Pseudocode

### Coin Change — minimum coins (LeetCode 322)

```
FUNCTION coinChange(coins, amount)
    CREATE array dp of size (amount + 1), all set to INFINITY
    dp[0] ← 0             // 0 coins needed to make amount 0

    FOR each coin IN coins
        FOR t ← coin TO amount        // LEFT to RIGHT (unbounded)
            IF dp[t - coin] + 1 < dp[t]
                dp[t] ← dp[t - coin] + 1

    IF dp[amount] = INFINITY
        RETURN -1          // impossible
    RETURN dp[amount]
```

### Coin Change II — count combinations (LeetCode 518)

```
FUNCTION change(amount, coins)
    CREATE array dp of size (amount + 1), all 0
    dp[0] ← 1             // one way to make amount 0: use no coins

    FOR each coin IN coins
        FOR t ← coin TO amount        // LEFT to RIGHT (unbounded)
            dp[t] ← dp[t] + dp[t - coin]

    RETURN dp[amount]
```

### Perfect Squares — minimum count (LeetCode 279)

```
FUNCTION numSquares(n)
    CREATE array dp of size (n + 1), all set to INFINITY
    dp[0] ← 0

    FOR sq ← 1 WHILE sq * sq <= n
        squareVal ← sq * sq
        FOR t ← squareVal TO n        // LEFT to RIGHT
            IF dp[t - squareVal] + 1 < dp[t]
                dp[t] ← dp[t - squareVal] + 1

    RETURN dp[n]
```

## JavaScript Implementation

```javascript
/**
 * Coin Change — minimum coins (LeetCode 322)
 * Return the fewest coins needed to make `amount`, or -1 if impossible.
 */
const coinChange = (coins, amount) => {
  const dp = new Array(amount + 1).fill(Infinity);
  dp[0] = 0;

  for (const coin of coins) {
    // Left to right: each coin can be reused
    for (let t = coin; t <= amount; t++) {
      if (dp[t - coin] + 1 < dp[t]) {
        dp[t] = dp[t - coin] + 1;
      }
    }
  }

  return dp[amount] === Infinity ? -1 : dp[amount];
};

console.log("=== Coin Change (min coins) ===");
console.log(coinChange([1, 3, 4], 7));   // 2  (3 + 4)
console.log(coinChange([1, 5, 10, 25], 30)); // 2  (5 + 25)
console.log(coinChange([2], 3));          // -1  (impossible)
console.log(coinChange([1], 0));          // 0

/**
 * Coin Change II — count combinations (LeetCode 518)
 * Return the number of combinations that make up `amount`.
 */
const change = (amount, coins) => {
  const dp = new Array(amount + 1).fill(0);
  dp[0] = 1; // one way to make 0: use nothing

  for (const coin of coins) {
    for (let t = coin; t <= amount; t++) {
      dp[t] += dp[t - coin];
    }
  }

  return dp[amount];
};

console.log("\n=== Coin Change II (count ways) ===");
console.log(change(5, [1, 2, 5]));  // 4  ({5},{2+2+1},{2+1+1+1},{1+1+1+1+1})
console.log(change(3, [2]));        // 0  (impossible)
console.log(change(0, [7]));        // 1  (empty set)

/**
 * Perfect Squares (LeetCode 279)
 * Return the least number of perfect squares that sum to n.
 */
const numSquares = (n) => {
  const dp = new Array(n + 1).fill(Infinity);
  dp[0] = 0;

  for (let sq = 1; sq * sq <= n; sq++) {
    const squareVal = sq * sq;
    for (let t = squareVal; t <= n; t++) {
      if (dp[t - squareVal] + 1 < dp[t]) {
        dp[t] = dp[t - squareVal] + 1;
      }
    }
  }

  return dp[n];
};

console.log("\n=== Perfect Squares ===");
console.log(numSquares(12));  // 3  (4 + 4 + 4)
console.log(numSquares(13));  // 2  (4 + 9)
console.log(numSquares(1));   // 1

// Expected output:
// === Coin Change (min coins) ===
// 2
// 2
// -1
// 0
//
// === Coin Change II (count ways) ===
// 4
// 0
// 1
//
// === Perfect Squares ===
// 3
// 2
// 1
```

## C99 Implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <limits.h>

/*
 * Coin Change — minimum coins (LeetCode 322)
 * Returns the fewest coins to make amount, or -1 if impossible.
 */
int coinChange(int *coins, int numCoins, int amount) {
    int *dp = (int *)malloc((amount + 1) * sizeof(int));
    if (!dp) return -1;

    /* Fill with a large value. INT_MAX would overflow on +1, so use amount+1. */
    for (int i = 0; i <= amount; i++) {
        dp[i] = amount + 1;
    }
    dp[0] = 0;

    for (int c = 0; c < numCoins; c++) {
        /* Left to right: allows reuse of coins[c] */
        for (int t = coins[c]; t <= amount; t++) {
            if (dp[t - coins[c]] + 1 < dp[t]) {
                dp[t] = dp[t - coins[c]] + 1;
            }
        }
    }

    int result = dp[amount] > amount ? -1 : dp[amount];
    free(dp);
    return result;
}

/*
 * Coin Change II — count combinations (LeetCode 518)
 * Returns the number of combinations that sum to amount.
 */
int change(int amount, int *coins, int numCoins) {
    int *dp = (int *)calloc(amount + 1, sizeof(int));
    if (!dp) return 0;
    dp[0] = 1;

    for (int c = 0; c < numCoins; c++) {
        for (int t = coins[c]; t <= amount; t++) {
            dp[t] += dp[t - coins[c]];
        }
    }

    int result = dp[amount];
    free(dp);
    return result;
}

/*
 * Perfect Squares (LeetCode 279)
 * Returns the least number of perfect squares summing to n.
 */
int numSquares(int n) {
    int *dp = (int *)malloc((n + 1) * sizeof(int));
    if (!dp) return -1;

    for (int i = 0; i <= n; i++) {
        dp[i] = n + 1; /* safe large value */
    }
    dp[0] = 0;

    for (int sq = 1; sq * sq <= n; sq++) {
        int squareVal = sq * sq;
        for (int t = squareVal; t <= n; t++) {
            if (dp[t - squareVal] + 1 < dp[t]) {
                dp[t] = dp[t - squareVal] + 1;
            }
        }
    }

    int result = dp[n];
    free(dp);
    return result;
}

int main(void) {
    /* --- Coin Change (min coins) --- */
    printf("=== Coin Change (min coins) ===\n");

    int c1[] = {1, 3, 4};
    printf("%d\n", coinChange(c1, 3, 7));    /* 2 */

    int c2[] = {1, 5, 10, 25};
    printf("%d\n", coinChange(c2, 4, 30));   /* 2 */

    int c3[] = {2};
    printf("%d\n", coinChange(c3, 1, 3));    /* -1 */

    int c4[] = {1};
    printf("%d\n", coinChange(c4, 1, 0));    /* 0 */

    /* --- Coin Change II (count ways) --- */
    printf("\n=== Coin Change II (count ways) ===\n");

    int d1[] = {1, 2, 5};
    printf("%d\n", change(5, d1, 3));        /* 4 */

    int d2[] = {2};
    printf("%d\n", change(3, d2, 1));        /* 0 */

    int d3[] = {7};
    printf("%d\n", change(0, d3, 1));        /* 1 */

    /* --- Perfect Squares --- */
    printf("\n=== Perfect Squares ===\n");
    printf("%d\n", numSquares(12));           /* 3 */
    printf("%d\n", numSquares(13));           /* 2 */
    printf("%d\n", numSquares(1));            /* 1 */

    return 0;
}

/* Expected output:
 * === Coin Change (min coins) ===
 * 2
 * 2
 * -1
 * 0
 *
 * === Coin Change II (count ways) ===
 * 4
 * 0
 * 1
 *
 * === Perfect Squares ===
 * 3
 * 2
 * 1
 */
```

## Explanation

### The core insight: loop direction controls reuse

This is worth repeating because it is the single most important idea in this tutorial. In a 1D DP array:

- **Right to left** (0/1 pattern): When you compute `dp[t]`, the value `dp[t - coin]` still reflects the state *before* the current coin was processed. The coin can only contribute once.
- **Left to right** (unbounded pattern): When you compute `dp[t]`, the value `dp[t - coin]` may have *already been updated* in this same pass. That means the coin has already been used to reach `t - coin`, and now it is being used again to reach `t`. The coin is reused.

### Tracing Coin Change with coins = [1, 3, 4], amount = 7

```
Initial dp:  [0, ∞, ∞, ∞, ∞, ∞, ∞, ∞]

Process coin = 1 (left to right):
  t=1: dp[1] = min(∞, dp[0]+1) = 1
  t=2: dp[2] = min(∞, dp[1]+1) = 2   ← dp[1] was just updated!
  t=3: dp[3] = min(∞, dp[2]+1) = 3
  t=4: dp[4] = min(∞, dp[3]+1) = 4
  t=5: dp[5] = min(∞, dp[4]+1) = 5
  t=6: dp[6] = min(∞, dp[5]+1) = 6
  t=7: dp[7] = min(∞, dp[6]+1) = 7
  dp: [0, 1, 2, 3, 4, 5, 6, 7]

Process coin = 3 (left to right):
  t=3: dp[3] = min(3, dp[0]+1) = 1    ← one coin of 3
  t=4: dp[4] = min(4, dp[1]+1) = 2
  t=5: dp[5] = min(5, dp[2]+1) = 3
  t=6: dp[6] = min(6, dp[3]+1) = 2    ← dp[3] is now 1, so 1+1 = 2
  t=7: dp[7] = min(7, dp[4]+1) = 3
  dp: [0, 1, 2, 1, 2, 3, 2, 3]

Process coin = 4 (left to right):
  t=4: dp[4] = min(2, dp[0]+1) = 1    ← one coin of 4
  t=5: dp[5] = min(3, dp[1]+1) = 2
  t=6: dp[6] = min(2, dp[2]+1) = 2    ← no improvement
  t=7: dp[7] = min(3, dp[3]+1) = 2    ← coin 4 + coin 3 = 7
  dp: [0, 1, 2, 1, 1, 2, 2, 2]
```

Answer: `dp[7] = 2`. We use coins 3 and 4.

### Coin Change II: combinations, not permutations

A subtle point: by iterating over **coins in the outer loop** and **amounts in the inner loop**, we count **combinations** (order does not matter). The combination {1, 2, 2} is counted once, not as three permutations {1,2,2}, {2,1,2}, {2,2,1}.

If you swapped the loops (amounts outer, coins inner), you would count permutations instead. This is a common interview follow-up question, so be prepared for it.

### Perfect Squares as unbounded knapsack

Perfect Squares might not look like a knapsack problem at first glance. But think of the perfect squares (1, 4, 9, 16, ...) as "coins" and `n` as the "amount." Each square can be used unlimited times, and you want the minimum number of squares. It maps directly to the Coin Change (min coins) pattern.

## Caution

**Using INT_MAX as the sentinel in C.** If you set `dp[i] = INT_MAX` and then compute `dp[t - coin] + 1`, the addition overflows. Use `amount + 1` (or `n + 1`) as the "impossible" sentinel — it is safely larger than any valid answer but will not overflow when you add 1.

**Confusing combinations with permutations.** If the problem asks "how many ways" and order matters, you need amounts in the outer loop and coins in the inner loop. If order does not matter (as in Coin Change II), coins go in the outer loop. Getting this backwards gives a numerically different — and wrong — answer.

**Forgetting to handle amount = 0.** When the target amount is 0, the answer for "count ways" is 1 (the empty set) and for "min coins" is 0. Make sure your base case handles this correctly.

**Applying the 0/1 loop direction to an unbounded problem.** If you iterate right to left when items can be reused, you will under-count or get a sub-optimal answer. The code will run without errors — another silent bug. Always double-check: "Can items repeat? If yes, go left to right."

## Tips

**The two-question diagnostic.** When you see a new DP problem, ask: (1) Can each item be used at most once, or unlimited times? (2) Am I minimising, maximising, or counting? The answer to question 1 determines your loop direction. The answer to question 2 determines your recurrence (min, max, or sum) and your base case.

**Rod Cutting is unbounded knapsack in disguise.** Given a rod of length `n` and a price table for each length 1..n, find the maximum revenue from cutting. Each "cut length" is an item that can be reused (you can cut multiple pieces of length 3). The recurrence is `dp[t] = max(dp[t], dp[t - len] + price[len])`.

**Printing the actual solution.** To recover which coins were used (not just the count), maintain a parallel array `choice[t]` that records which coin was last used to reach amount `t`. Then backtrack from `choice[amount]` to reconstruct the full list.

**Connection to the next tutorial.** The Longest Increasing Subsequence pattern (next tutorial) is structurally different — it is not a knapsack variant. It introduces a new DP skeleton where each element looks backwards at all previous elements, and has a clever O(n log n) optimisation using binary search.

## Practice Exercises

1. **Unbounded Knapsack (classic).** You have items with weights `[2, 3, 5]` and values `[6, 8, 15]`, and a knapsack capacity of 10. Each item can be used unlimited times. Find the maximum total value. Implement with a 1D DP array iterating left to right. (Answer: 30, using two items of weight 5.)

2. **Minimum Cost to Climb Stairs (variant).** You are climbing a staircase of `n` steps. From each step you can climb 1, 3, or 5 steps. Each step `i` has a cost `cost[i]`. Find the minimum cost to reach step `n`. Note that this is unbounded in the sense that the "step sizes" {1, 3, 5} can each be used many times. Test with `cost = [0, 10, 15, 20, 5, 30, 10]`, `n = 6` (answer: 25, path 0 -> 1 -> 4 -> 5 -> 6 costs 0 + 10 + 5 + 10 = 25).

3. **Word Break (LeetCode 139).** Given a string `s` and a dictionary of words, return `true` if `s` can be segmented into a space-separated sequence of dictionary words. Each word can be used unlimited times. This is unbounded knapsack where the "items" are dictionary words and the "capacity" is the string length. Implement with `dp[i] = true if s[0..i-1] can be segmented`. Test with `s = "leetcode"`, `dict = ["leet", "code"]` (answer: true).
