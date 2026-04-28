---
id: climbing-stairs-and-coin-change
phase: 21
phase_title: Dynamic Programming Introduction
sequence: 3
title: Climbing Stairs and Coin Change
hints:
  - For climbing stairs, dp[i] = dp[i-1] + dp[i-2] because you can reach step i from step i-1 (one step) or step i-2 (two steps) — it's Fibonacci in disguise
  - For coin change, dp[amount] = min over all coins of (1 + dp[amount - coin]) — try every coin denomination and pick the one that leads to the fewest total coins
---

## Description

Now we apply DP to real problems beyond Fibonacci. These two classics appear constantly in interviews and illustrate two different DP patterns.

### Climbing stairs

You're standing at the bottom of a staircase with `n` steps. You can climb 1 step or 2 steps at a time. How many distinct ways can you reach the top?

```
n=1: 1 way     [1]
n=2: 2 ways    [1+1, 2]
n=3: 3 ways    [1+1+1, 1+2, 2+1]
n=4: 5 ways    [1+1+1+1, 1+1+2, 1+2+1, 2+1+1, 2+2]
n=5: 8 ways    ...
```

Notice something? 1, 2, 3, 5, 8... it's Fibonacci! To reach step `n`, you either came from step `n-1` (took 1 step) or step `n-2` (took 2 steps). So `ways(n) = ways(n-1) + ways(n-2)`.

### Coin change

Given coin denominations `[c1, c2, ..., ck]` and a target amount, find the **minimum number of coins** needed to make that amount. You have unlimited coins of each denomination.

```
Coins: [1, 5, 10, 25]
Amount: 30

Greedy (biggest first): 25 + 5 = 2 coins ✓
But greedy doesn't always work!

Coins: [1, 3, 4]
Amount: 6
Greedy: 4 + 1 + 1 = 3 coins
Optimal: 3 + 3 = 2 coins ✗ (greedy fails!)
```

This is why we need DP — greedy doesn't always find the optimal solution for coin change.

### The DP formulation

For coin change, let `dp[a]` = minimum coins to make amount `a`.

For each amount from 1 to target:
- Try each coin denomination
- If the coin fits (coin ≤ amount), we could use it and need `dp[amount - coin]` more coins
- Take the minimum across all valid coins

```
dp[0] = 0               (0 coins to make amount 0)
dp[a] = min(dp[a - coin] + 1) for each coin where coin ≤ a
```

## Pseudocode

```
// --- Climbing Stairs ---

FUNCTION climbStairs(n):
    IF n ≤ 2:
        RETURN n
    prev2 ← 1    // ways to reach step 0 (or step 1)
    prev1 ← 2    // ways to reach step 2
    FOR i ← 3 TO n:
        current ← prev1 + prev2
        prev2 ← prev1
        prev1 ← current
    RETURN prev1

// --- Coin Change (minimum coins) ---

FUNCTION coinChange(coins, amount):
    dp ← ARRAY of size amount+1, filled with INFINITY
    dp[0] ← 0

    FOR a ← 1 TO amount:
        FOR each coin IN coins:
            IF coin ≤ a AND dp[a - coin] + 1 < dp[a]:
                dp[a] ← dp[a - coin] + 1

    IF dp[amount] = INFINITY:
        RETURN -1        // impossible
    RETURN dp[amount]

// --- Coin Change (count ways) ---

FUNCTION coinChangeWays(coins, amount):
    dp ← ARRAY of size amount+1, filled with 0
    dp[0] ← 1           // one way to make amount 0: use no coins

    FOR each coin IN coins:            // coin loop OUTER
        FOR a ← coin TO amount:       // amount loop INNER
            dp[a] ← dp[a] + dp[a - coin]

    RETURN dp[amount]
```

## JavaScript implementation

```javascript
// === Climbing Stairs ===

// Recursive (to show the structure)
function climbStairsRecursive(n) {
    if (n <= 2) return n;
    return climbStairsRecursive(n - 1) + climbStairsRecursive(n - 2);
}

// Bottom-up with O(1) space
function climbStairs(n) {
    if (n <= 2) return n;
    let prev2 = 1;  // ways(1)
    let prev1 = 2;  // ways(2)
    for (let i = 3; i <= n; i++) {
        const current = prev1 + prev2;
        prev2 = prev1;
        prev1 = current;
    }
    return prev1;
}

// Generalized: can take 1, 2, or 3 steps
function climbStairsK(n, maxSteps) {
    const dp = new Array(n + 1).fill(0);
    dp[0] = 1;
    for (let i = 1; i <= n; i++) {
        for (let step = 1; step <= maxSteps && step <= i; step++) {
            dp[i] += dp[i - step];
        }
    }
    return dp[n];
}

// === Coin Change: Minimum Coins ===

function coinChange(coins, amount) {
    const dp = new Array(amount + 1).fill(Infinity);
    dp[0] = 0;

    for (let a = 1; a <= amount; a++) {
        for (const coin of coins) {
            if (coin <= a && dp[a - coin] + 1 < dp[a]) {
                dp[a] = dp[a - coin] + 1;
            }
        }
    }

    return dp[amount] === Infinity ? -1 : dp[amount];
}

// Coin Change with path reconstruction
function coinChangeWithCoins(coins, amount) {
    const dp = new Array(amount + 1).fill(Infinity);
    const lastCoin = new Array(amount + 1).fill(-1);
    dp[0] = 0;

    for (let a = 1; a <= amount; a++) {
        for (const coin of coins) {
            if (coin <= a && dp[a - coin] + 1 < dp[a]) {
                dp[a] = dp[a - coin] + 1;
                lastCoin[a] = coin;
            }
        }
    }

    if (dp[amount] === Infinity) return { count: -1, coins: [] };

    // Reconstruct which coins were used
    const used = [];
    let remaining = amount;
    while (remaining > 0) {
        used.push(lastCoin[remaining]);
        remaining -= lastCoin[remaining];
    }
    return { count: dp[amount], coins: used };
}

// === Coin Change: Count Ways ===

function coinChangeWays(coins, amount) {
    const dp = new Array(amount + 1).fill(0);
    dp[0] = 1;

    // Coin-first loop avoids counting permutations as different
    for (const coin of coins) {
        for (let a = coin; a <= amount; a++) {
            dp[a] += dp[a - coin];
        }
    }

    return dp[amount];
}

// === Demonstrations ===

// Demo 1: Climbing stairs
console.log("=== Climbing Stairs ===\n");
for (let n = 1; n <= 10; n++) {
    console.log(`  ${n} steps: ${climbStairs(n)} ways`);
}

// Demo 2: Generalized climbing
console.log("\n=== Climbing with 1, 2, or 3 steps ===\n");
for (let n = 1; n <= 10; n++) {
    const k2 = climbStairs(n);
    const k3 = climbStairsK(n, 3);
    console.log(`  ${n} steps: ${k2} ways (1-2 steps), ${k3} ways (1-3 steps)`);
}

// Demo 3: Coin change minimum
console.log("\n=== Coin Change: Minimum Coins ===\n");

const testCases = [
    { coins: [1, 5, 10, 25], amount: 30, label: "US coins" },
    { coins: [1, 3, 4], amount: 6, label: "tricky" },
    { coins: [2], amount: 3, label: "impossible" },
    { coins: [1, 5, 10, 25], amount: 99, label: "99 cents" },
];

for (const { coins, amount, label } of testCases) {
    const result = coinChangeWithCoins(coins, amount);
    if (result.count === -1) {
        console.log(`  [${coins}], amount=${amount} (${label}): impossible`);
    } else {
        console.log(`  [${coins}], amount=${amount} (${label}): ${result.count} coins → [${result.coins.join(" + ")}]`);
    }
}

// Demo 4: Greedy vs DP comparison
console.log("\n=== Greedy vs DP ===\n");

function greedyCoinChange(coins, amount) {
    const sorted = [...coins].sort((a, b) => b - a);
    const used = [];
    let remaining = amount;
    for (const coin of sorted) {
        while (remaining >= coin) {
            used.push(coin);
            remaining -= coin;
        }
    }
    return remaining === 0 ? used : null;
}

const trickyCases = [
    { coins: [1, 3, 4], amount: 6 },
    { coins: [1, 5, 10, 25], amount: 30 },
    { coins: [1, 7, 10], amount: 14 },
];

for (const { coins, amount } of trickyCases) {
    const greedy = greedyCoinChange(coins, amount);
    const dp = coinChangeWithCoins(coins, amount);
    const greedyCount = greedy ? greedy.length : "impossible";
    console.log(`  Coins [${coins}], amount=${amount}:`);
    console.log(`    Greedy: ${greedyCount} coins${greedy ? " → [" + greedy.join("+") + "]" : ""}`);
    console.log(`    DP:     ${dp.count} coins → [${dp.coins.join("+")}]`);
    console.log(`    ${greedyCount === dp.count ? "Same!" : "DP wins!"}\n`);
}

// Demo 5: Coin change count ways
console.log("=== Coin Change: Count Ways ===\n");
const denominations = [1, 5, 10, 25];
for (const amount of [5, 10, 25, 50, 100]) {
    const ways = coinChangeWays(denominations, amount);
    console.log(`  ${amount} cents with [1,5,10,25]: ${ways} ways`);
}

// Demo 6: DP table trace for minimum coin change
console.log("\n=== DP Table Trace: coins=[1,3,4], amount=6 ===\n");

function coinChangeTrace(coins, amount) {
    const dp = new Array(amount + 1).fill(Infinity);
    dp[0] = 0;
    console.log(`  dp[0] = 0  (base case)`);

    for (let a = 1; a <= amount; a++) {
        let best = Infinity;
        let bestCoin = -1;
        for (const coin of coins) {
            if (coin <= a && dp[a - coin] + 1 < best) {
                best = dp[a - coin] + 1;
                bestCoin = coin;
            }
        }
        dp[a] = best;
        if (best === Infinity) {
            console.log(`  dp[${a}] = ∞  (unreachable)`);
        } else {
            console.log(`  dp[${a}] = dp[${a - bestCoin}] + 1 = ${dp[a - bestCoin]} + 1 = ${best}  (used coin ${bestCoin})`);
        }
    }

    return dp[amount];
}

coinChangeTrace([1, 3, 4], 6);
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <limits.h>

/* === Climbing Stairs === */

long long climb_stairs(int n) {
    if (n <= 2) return n;
    long long prev2 = 1, prev1 = 2;
    for (int i = 3; i <= n; i++) {
        long long current = prev1 + prev2;
        prev2 = prev1;
        prev1 = current;
    }
    return prev1;
}

/* Generalized: 1..maxSteps steps */
long long climb_stairs_k(int n, int max_steps) {
    long long *dp = calloc(n + 1, sizeof(long long));
    dp[0] = 1;
    for (int i = 1; i <= n; i++) {
        for (int step = 1; step <= max_steps && step <= i; step++) {
            dp[i] += dp[i - step];
        }
    }
    long long result = dp[n];
    free(dp);
    return result;
}

/* === Coin Change: Minimum Coins === */

int coin_change(int coins[], int num_coins, int amount) {
    int *dp = malloc((amount + 1) * sizeof(int));
    dp[0] = 0;
    for (int a = 1; a <= amount; a++) {
        dp[a] = INT_MAX;
    }

    for (int a = 1; a <= amount; a++) {
        for (int c = 0; c < num_coins; c++) {
            if (coins[c] <= a && dp[a - coins[c]] != INT_MAX) {
                int candidate = dp[a - coins[c]] + 1;
                if (candidate < dp[a]) {
                    dp[a] = candidate;
                }
            }
        }
    }

    int result = dp[amount] == INT_MAX ? -1 : dp[amount];
    free(dp);
    return result;
}

/* With path reconstruction */
void coin_change_with_path(int coins[], int num_coins, int amount) {
    int *dp = malloc((amount + 1) * sizeof(int));
    int *last_coin = malloc((amount + 1) * sizeof(int));

    dp[0] = 0;
    last_coin[0] = -1;
    for (int a = 1; a <= amount; a++) {
        dp[a] = INT_MAX;
        last_coin[a] = -1;
    }

    for (int a = 1; a <= amount; a++) {
        for (int c = 0; c < num_coins; c++) {
            if (coins[c] <= a && dp[a - coins[c]] != INT_MAX) {
                int candidate = dp[a - coins[c]] + 1;
                if (candidate < dp[a]) {
                    dp[a] = candidate;
                    last_coin[a] = coins[c];
                }
            }
        }
    }

    if (dp[amount] == INT_MAX) {
        printf("impossible\n");
    } else {
        printf("%d coins: ", dp[amount]);
        int remaining = amount;
        while (remaining > 0) {
            printf("%d", last_coin[remaining]);
            remaining -= last_coin[remaining];
            if (remaining > 0) printf(" + ");
        }
        printf("\n");
    }

    free(dp);
    free(last_coin);
}

/* === Coin Change: Count Ways === */

long long coin_change_ways(int coins[], int num_coins, int amount) {
    long long *dp = calloc(amount + 1, sizeof(long long));
    dp[0] = 1;

    for (int c = 0; c < num_coins; c++) {
        for (int a = coins[c]; a <= amount; a++) {
            dp[a] += dp[a - coins[c]];
        }
    }

    long long result = dp[amount];
    free(dp);
    return result;
}

int main(void) {
    /* Climbing stairs */
    printf("=== Climbing Stairs ===\n\n");
    for (int n = 1; n <= 10; n++) {
        printf("  %d steps: %lld ways\n", n, climb_stairs(n));
    }

    printf("\n=== Climbing with 1, 2, or 3 steps ===\n\n");
    for (int n = 1; n <= 10; n++) {
        printf("  %d steps: %lld ways (1-2), %lld ways (1-3)\n",
               n, climb_stairs(n), climb_stairs_k(n, 3));
    }

    /* Coin change minimum */
    printf("\n=== Coin Change: Minimum Coins ===\n\n");

    int us_coins[] = {1, 5, 10, 25};
    printf("  [1,5,10,25] amount=30: ");
    coin_change_with_path(us_coins, 4, 30);

    int tricky[] = {1, 3, 4};
    printf("  [1,3,4] amount=6: ");
    coin_change_with_path(tricky, 3, 6);

    int only2[] = {2};
    printf("  [2] amount=3: ");
    coin_change_with_path(only2, 1, 3);

    printf("  [1,5,10,25] amount=99: ");
    coin_change_with_path(us_coins, 4, 99);

    /* Count ways */
    printf("\n=== Coin Change: Count Ways ===\n\n");
    int amounts[] = {5, 10, 25, 50, 100};
    for (int i = 0; i < 5; i++) {
        printf("  %d cents with [1,5,10,25]: %lld ways\n",
               amounts[i], coin_change_ways(us_coins, 4, amounts[i]));
    }

    /* DP table trace */
    printf("\n=== DP Table Trace: coins=[1,3,4], amount=6 ===\n\n");
    {
        int coins[] = {1, 3, 4};
        int amount = 6;
        int dp[7];
        dp[0] = 0;
        printf("  dp[0] = 0  (base case)\n");

        for (int a = 1; a <= amount; a++) {
            dp[a] = INT_MAX;
            int best_coin = -1;
            for (int c = 0; c < 3; c++) {
                if (coins[c] <= a && dp[a - coins[c]] != INT_MAX) {
                    if (dp[a - coins[c]] + 1 < dp[a]) {
                        dp[a] = dp[a - coins[c]] + 1;
                        best_coin = coins[c];
                    }
                }
            }
            if (best_coin == -1) {
                printf("  dp[%d] = inf  (unreachable)\n", a);
            } else {
                printf("  dp[%d] = dp[%d] + 1 = %d + 1 = %d  (used coin %d)\n",
                       a, a - best_coin, dp[a - best_coin], dp[a], best_coin);
            }
        }
    }

    return 0;
}
```

## Explanation

### Climbing stairs is Fibonacci

The insight is deceptively simple. To reach step `n`:
- You could have been on step `n-1` and taken 1 step → `ways(n-1)` paths lead here
- You could have been on step `n-2` and taken 2 steps → `ways(n-2)` paths lead here
- Total: `ways(n) = ways(n-1) + ways(n-2)`

With base cases `ways(1) = 1` and `ways(2) = 2`, this is exactly Fibonacci (shifted by one index). The O(1) space optimization from Tutorial 02 applies directly.

The generalized version (1 to k steps) extends the pattern: `ways(n) = ways(n-1) + ways(n-2) + ... + ways(n-k)`.

### Coin change: the recurrence

For `coins = [1, 3, 4]` and `amount = 6`:

```
dp[0] = 0                              (0 coins for amount 0)
dp[1] = dp[1-1] + 1 = dp[0] + 1 = 1   (use coin 1)
dp[2] = dp[2-1] + 1 = dp[1] + 1 = 2   (use coin 1)
dp[3] = min(dp[3-1]+1, dp[3-3]+1)
      = min(dp[2]+1, dp[0]+1)
      = min(3, 1) = 1                  (use coin 3)
dp[4] = min(dp[3]+1, dp[1]+1, dp[0]+1)
      = min(2, 2, 1) = 1              (use coin 4)
dp[5] = min(dp[4]+1, dp[2]+1, dp[1]+1)
      = min(2, 3, 2) = 2              (use coin 1 or 4)
dp[6] = min(dp[5]+1, dp[3]+1, dp[2]+1)
      = min(3, 2, 3) = 2              (use coin 3)
```

Answer: 2 coins (3 + 3).

### Counting ways: why loop order matters

For counting the number of ways to make change, the loop order determines whether we count combinations or permutations:

**Coin-first (combinations):** Iterating coins in the outer loop ensures we never count the same set of coins in a different order. Using coin 1 then coin 5 and using coin 5 then coin 1 are the same combination.

**Amount-first (permutations):** If the amount loop is outer, we'd count [1,5] and [5,1] as different ways.

For standard coin change problems, we want combinations, so we use coin-first ordering.

## Caution

- **Coin change check for `INT_MAX`/`Infinity` before adding 1.** In C, `INT_MAX + 1` overflows. Always check `dp[a - coin] != INT_MAX` before computing `dp[a - coin] + 1`.
- **The greedy approach works for some coin systems but not all.** US coins (1, 5, 10, 25) happen to be "canonical" — greedy always works. But for arbitrary denominations, only DP guarantees optimality.
- **Climbing stairs base cases:** `ways(0) = 1` (one way to stay at the bottom: do nothing) is crucial for the recurrence to work. Getting base cases wrong is the most common DP bug.
- **Coin change returns -1 for impossible amounts.** If `coins = [2]` and `amount = 3`, there's no solution. Don't forget to handle this case.

## Tips

- Coin change is LeetCode problem #322 — one of the most commonly asked DP interview questions.
- The "count ways" variant of coin change is also a common interview problem. Watch the loop order carefully.
- Climbing stairs generalizes to "decode ways" (LeetCode #91) — decoding a digit string where 1-26 map to letters A-Z.
- In Tutorial 05 (Knapsack), you'll see a problem structure very similar to coin change, but where each item can only be used once.

## Practice exercises

1. **Min cost climbing stairs:** Each step has a cost. You can start from step 0 or step 1. Find the minimum cost to reach the top. `costs = [10, 15, 20]` → answer is 15 (start at step 1, take 2 steps).

2. **Coin change with limited supply:** You have `counts[i]` coins of denomination `coins[i]`. Find the minimum coins to make the amount. (This is a bounded version — you can't reuse coins infinitely.)

3. **Number of ways to make change (with ordering):** Given coins [1, 2, 5] and amount 5, count the number of ways if order matters (e.g., [1,2,2] and [2,1,2] count separately). What changes in the loop structure?
