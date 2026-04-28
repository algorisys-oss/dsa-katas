---
id: stocks-grids-state-machine-dp
phase: 35
phase_title: Dynamic Programming Patterns
sequence: 5
title: "Stocks, Grids, and State Machine DP"
hints:
  - "For stock problems, define your states explicitly — at any day you are either 'holding' a stock or 'not holding' — then write transitions for buy, sell, and skip"
  - "In grid DP, each cell depends only on the cell above and the cell to the left — fill the grid row by row, left to right, and you never look back"
  - "The number of dimensions in your DP table equals the number of state variables — day, holding/not-holding, cooldown count — each variable adds one axis"
---

## Description

In Phase 21 and 19, you learned the mechanics of dynamic programming — overlapping subproblems, optimal substructure, top-down vs bottom-up. Now we zoom out and look at three sub-patterns that appear again and again in DP problems. The thread that connects them is a single idea: **state**.

Every DP problem is really a graph problem in disguise. Each **state** is a node, each **transition** is an edge, and you are looking for the best (or total) path through this graph. The number of state variables you need determines how many dimensions your DP table has.

### Sub-pattern 1: Stock Buy/Sell as a State Machine

The classic "Best Time to Buy and Sell Stock" family of problems becomes simple once you model them as a state machine with two states:

```
              buy                    sell
  ┌─────────────────────┐  ┌─────────────────────┐
  │                     ▼  │                     ▼
  │   ┌──────────┐     ┌──┴───────┐     ┌──────────┐
  │   │          │     │          │     │          │
  └───│ NOT      │────▶│ HOLDING  │────▶│ NOT      │───┐
      │ HOLDING  │ buy │  STOCK   │sell │ HOLDING  │   │
      │          │     │          │     │ (after   │   │
      └──────────┘     └──────────┘     │  sale)   │   │
           │                │           └──────────┘   │
           │ skip           │ skip            │        │
           └───┐            └───┐             │ skip   │
               ▼                ▼             └────────┘
          (stay in          (stay in
           same state)       same state)
```

On each day, you choose an action. The allowed actions depend on which state you are in. "Not holding" lets you buy or skip. "Holding" lets you sell or skip. Some variants add a cooldown state after selling.

### Sub-pattern 2: Grid DP

Grid problems give you a 2D matrix and ask you to find the best path from one corner to another, moving only right or down. Each cell depends on the cell above it and the cell to its left:

```
  ┌─────┬─────┬─────┬─────┐
  │  1  │  3  │  1  │  2  │
  │     │ ←── │ ←── │ ←── │
  ├──│──┼──│──┼──│──┼──│──┤
  │  1  │  5  │  1  │  3  │
  │  ↑  │ ↖↑← │ ↖↑← │ ↖↑← │
  ├──│──┼──│──┼──│──┼──│──┤
  │  4  │  2  │  1  │  1  │
  │  ↑  │ ↖↑← │ ↖↑← │ ↖↑← │
  └─────┴─────┴─────┴─────┘

  Each cell depends on its top and left neighbours.
  dp[r][c] = grid[r][c] + min(dp[r-1][c], dp[r][c-1])
```

The state here is `(row, col)` — two variables, so two dimensions.

### Sub-pattern 3: The Unifying Idea

The number of dimensions in your DP table equals the number of **independent state variables** you need to describe where you are in the problem:

| Problem | State variables | Dimensions |
|---------|----------------|------------|
| Fibonacci | index | 1D |
| Grid path | row, col | 2D |
| Stock (one transaction) | day, holding | 2D |
| Stock with cooldown | day, holding, cooldown | 3D (or 2D with 3 states) |
| Knapsack | item index, remaining capacity | 2D |
| String comparison | index in s1, index in s2 | 2D |

When you face a new DP problem, ask: **"What information do I need to describe my current situation?"** Each piece of information is a state variable and adds a dimension.

## Pseudocode

### Best Time to Buy and Sell Stock (LC 121) — one transaction

```
FUNCTION maxProfitOne(prices)
    minSoFar ← prices[0]
    bestProfit ← 0

    FOR i ← 1 TO length(prices) - 1
        IF prices[i] < minSoFar
            minSoFar ← prices[i]
        ELSE IF prices[i] - minSoFar > bestProfit
            bestProfit ← prices[i] - minSoFar

    RETURN bestProfit
```

### Best Time to Buy and Sell Stock II (LC 122) — unlimited transactions

```
FUNCTION maxProfitUnlimited(prices)
    n ← length(prices)
    hold ← -prices[0]       // profit if currently holding
    notHold ← 0             // profit if not holding

    FOR i ← 1 TO n - 1
        newHold ← max(hold, notHold - prices[i])      // keep holding OR buy today
        newNotHold ← max(notHold, hold + prices[i])    // keep waiting OR sell today
        hold ← newHold
        notHold ← newNotHold

    RETURN notHold
```

### Best Time to Buy and Sell Stock with Cooldown (LC 309)

```
FUNCTION maxProfitCooldown(prices)
    n ← length(prices)
    hold ← -prices[0]       // holding a stock
    notHold ← 0             // not holding, free to buy
    cooldown ← 0            // just sold, must wait one day

    FOR i ← 1 TO n - 1
        newHold ← max(hold, notHold - prices[i])
        newNotHold ← max(notHold, cooldown)        // can enter "free" from cooldown
        newCooldown ← hold + prices[i]             // sell today → enter cooldown
        hold ← newHold
        notHold ← newNotHold
        cooldown ← newCooldown

    RETURN max(notHold, cooldown)
```

### Minimum Path Sum in Grid (LC 64)

```
FUNCTION minPathSum(grid)
    rows ← number of rows in grid
    cols ← number of columns in grid
    dp ← 2D array of size rows x cols

    dp[0][0] ← grid[0][0]

    // fill first row (can only come from the left)
    FOR c ← 1 TO cols - 1
        dp[0][c] ← dp[0][c-1] + grid[0][c]

    // fill first column (can only come from above)
    FOR r ← 1 TO rows - 1
        dp[r][0] ← dp[r-1][0] + grid[r][0]

    // fill the rest
    FOR r ← 1 TO rows - 1
        FOR c ← 1 TO cols - 1
            dp[r][c] ← grid[r][c] + min(dp[r-1][c], dp[r][c-1])

    RETURN dp[rows-1][cols-1]
```

### Unique Paths (LC 62)

```
FUNCTION uniquePaths(m, n)
    dp ← 2D array of size m x n, filled with 1

    FOR r ← 1 TO m - 1
        FOR c ← 1 TO n - 1
            dp[r][c] ← dp[r-1][c] + dp[r][c-1]

    RETURN dp[m-1][n-1]
```

## JavaScript Implementation

```javascript
// ============================================================
// SUB-PATTERN 1: STOCK BUY/SELL AS STATE MACHINE
// ============================================================

// --- LC 121: Best Time to Buy and Sell Stock (one transaction) ---

const maxProfitOne = (prices) => {
    let minSoFar = prices[0];
    let bestProfit = 0;

    for (let i = 1; i < prices.length; i++) {
        if (prices[i] < minSoFar) {
            minSoFar = prices[i];
        } else if (prices[i] - minSoFar > bestProfit) {
            bestProfit = prices[i] - minSoFar;
        }
    }
    return bestProfit;
};

// --- LC 122: Best Time to Buy and Sell Stock II (unlimited) ---

const maxProfitUnlimited = (prices) => {
    let hold = -prices[0];
    let notHold = 0;

    for (let i = 1; i < prices.length; i++) {
        const newHold = Math.max(hold, notHold - prices[i]);
        const newNotHold = Math.max(notHold, hold + prices[i]);
        hold = newHold;
        notHold = newNotHold;
    }
    return notHold;
};

// --- LC 309: Best Time to Buy and Sell Stock with Cooldown ---

const maxProfitCooldown = (prices) => {
    let hold = -prices[0];
    let notHold = 0;
    let cooldown = 0;

    for (let i = 1; i < prices.length; i++) {
        const newHold = Math.max(hold, notHold - prices[i]);
        const newNotHold = Math.max(notHold, cooldown);
        const newCooldown = hold + prices[i];
        hold = newHold;
        notHold = newNotHold;
        cooldown = newCooldown;
    }
    return Math.max(notHold, cooldown);
};

// ============================================================
// SUB-PATTERN 2: GRID DP
// ============================================================

// --- LC 62: Unique Paths ---

const uniquePaths = (m, n) => {
    const dp = Array.from({ length: m }, () => new Array(n).fill(1));

    for (let r = 1; r < m; r++) {
        for (let c = 1; c < n; c++) {
            dp[r][c] = dp[r - 1][c] + dp[r][c - 1];
        }
    }
    return dp[m - 1][n - 1];
};

// --- LC 64: Minimum Path Sum ---

const minPathSum = (grid) => {
    const rows = grid.length;
    const cols = grid[0].length;
    const dp = Array.from({ length: rows }, () => new Array(cols).fill(0));

    dp[0][0] = grid[0][0];

    // first row
    for (let c = 1; c < cols; c++) {
        dp[0][c] = dp[0][c - 1] + grid[0][c];
    }
    // first column
    for (let r = 1; r < rows; r++) {
        dp[r][0] = dp[r - 1][0] + grid[r][0];
    }
    // fill rest
    for (let r = 1; r < rows; r++) {
        for (let c = 1; c < cols; c++) {
            dp[r][c] = grid[r][c] + Math.min(dp[r - 1][c], dp[r][c - 1]);
        }
    }
    return dp[rows - 1][cols - 1];
};

// ============================================================
// DEMO
// ============================================================

console.log("=== Stock: One Transaction (LC 121) ===");
console.log(maxProfitOne([7, 1, 5, 3, 6, 4]));       // 5
console.log(maxProfitOne([7, 6, 4, 3, 1]));           // 0

console.log("\n=== Stock: Unlimited Transactions (LC 122) ===");
console.log(maxProfitUnlimited([7, 1, 5, 3, 6, 4])); // 7
console.log(maxProfitUnlimited([1, 2, 3, 4, 5]));    // 4

console.log("\n=== Stock: With Cooldown (LC 309) ===");
console.log(maxProfitCooldown([1, 2, 3, 0, 2]));     // 3
console.log(maxProfitCooldown([1]));                   // 0

console.log("\n=== Unique Paths (LC 62) ===");
console.log(uniquePaths(3, 7));                        // 28
console.log(uniquePaths(3, 2));                        // 3

console.log("\n=== Minimum Path Sum (LC 64) ===");
console.log(minPathSum([[1,3,1],[1,5,1],[4,2,1]]));   // 7
console.log(minPathSum([[1,2,3],[4,5,6]]));            // 12

// Expected output:
// === Stock: One Transaction (LC 121) ===
// 5
// 0
//
// === Stock: Unlimited Transactions (LC 122) ===
// 7
// 4
//
// === Stock: With Cooldown (LC 309) ===
// 3
// 0
//
// === Unique Paths (LC 62) ===
// 28
// 3
//
// === Minimum Path Sum (LC 64) ===
// 7
// 12
```

## C99 Implementation

```c
#include <stdio.h>
#include <stdlib.h>

/* ============================================================
   HELPERS
   ============================================================ */

int max(int a, int b) { return a > b ? a : b; }
int min(int a, int b) { return a < b ? a : b; }

/* ============================================================
   SUB-PATTERN 1: STOCK BUY/SELL AS STATE MACHINE
   ============================================================ */

/* LC 121: one transaction allowed */
int max_profit_one(const int *prices, int n) {
    int min_so_far = prices[0];
    int best = 0;

    for (int i = 1; i < n; i++) {
        if (prices[i] < min_so_far) {
            min_so_far = prices[i];
        } else if (prices[i] - min_so_far > best) {
            best = prices[i] - min_so_far;
        }
    }
    return best;
}

/* LC 122: unlimited transactions */
int max_profit_unlimited(const int *prices, int n) {
    int hold = -prices[0];
    int not_hold = 0;

    for (int i = 1; i < n; i++) {
        int new_hold = max(hold, not_hold - prices[i]);
        int new_not_hold = max(not_hold, hold + prices[i]);
        hold = new_hold;
        not_hold = new_not_hold;
    }
    return not_hold;
}

/* LC 309: with cooldown after selling */
int max_profit_cooldown(const int *prices, int n) {
    if (n <= 1) return 0;

    int hold = -prices[0];
    int not_hold = 0;
    int cooldown = 0;

    for (int i = 1; i < n; i++) {
        int new_hold = max(hold, not_hold - prices[i]);
        int new_not_hold = max(not_hold, cooldown);
        int new_cooldown = hold + prices[i];
        hold = new_hold;
        not_hold = new_not_hold;
        cooldown = new_cooldown;
    }
    return max(not_hold, cooldown);
}

/* ============================================================
   SUB-PATTERN 2: GRID DP
   ============================================================ */

/* LC 62: Unique Paths */
int unique_paths(int m, int n) {
    int **dp = malloc(m * sizeof(int *));
    for (int r = 0; r < m; r++) {
        dp[r] = malloc(n * sizeof(int));
        for (int c = 0; c < n; c++) {
            dp[r][c] = 1;
        }
    }

    for (int r = 1; r < m; r++) {
        for (int c = 1; c < n; c++) {
            dp[r][c] = dp[r - 1][c] + dp[r][c - 1];
        }
    }

    int result = dp[m - 1][n - 1];
    for (int r = 0; r < m; r++) free(dp[r]);
    free(dp);
    return result;
}

/* LC 64: Minimum Path Sum */
int min_path_sum(int grid[][3], int rows, int cols) {
    int **dp = malloc(rows * sizeof(int *));
    for (int r = 0; r < rows; r++) {
        dp[r] = calloc(cols, sizeof(int));
    }

    dp[0][0] = grid[0][0];

    for (int c = 1; c < cols; c++) {
        dp[0][c] = dp[0][c - 1] + grid[0][c];
    }
    for (int r = 1; r < rows; r++) {
        dp[r][0] = dp[r - 1][0] + grid[r][0];
    }
    for (int r = 1; r < rows; r++) {
        for (int c = 1; c < cols; c++) {
            dp[r][c] = grid[r][c] + min(dp[r - 1][c], dp[r][c - 1]);
        }
    }

    int result = dp[rows - 1][cols - 1];
    for (int r = 0; r < rows; r++) free(dp[r]);
    free(dp);
    return result;
}

/* ============================================================
   DEMO
   ============================================================ */

int main(void) {
    printf("=== Stock: One Transaction (LC 121) ===\n");
    int p1[] = {7, 1, 5, 3, 6, 4};
    printf("%d\n", max_profit_one(p1, 6));           /* 5 */
    int p2[] = {7, 6, 4, 3, 1};
    printf("%d\n", max_profit_one(p2, 5));           /* 0 */

    printf("\n=== Stock: Unlimited Transactions (LC 122) ===\n");
    printf("%d\n", max_profit_unlimited(p1, 6));     /* 7 */
    int p3[] = {1, 2, 3, 4, 5};
    printf("%d\n", max_profit_unlimited(p3, 5));     /* 4 */

    printf("\n=== Stock: With Cooldown (LC 309) ===\n");
    int p4[] = {1, 2, 3, 0, 2};
    printf("%d\n", max_profit_cooldown(p4, 5));      /* 3 */
    int p5[] = {1};
    printf("%d\n", max_profit_cooldown(p5, 1));      /* 0 */

    printf("\n=== Unique Paths (LC 62) ===\n");
    printf("%d\n", unique_paths(3, 7));               /* 28 */
    printf("%d\n", unique_paths(3, 2));               /* 3  */

    printf("\n=== Minimum Path Sum (LC 64) ===\n");
    int g1[3][3] = {{1, 3, 1}, {1, 5, 1}, {4, 2, 1}};
    printf("%d\n", min_path_sum(g1, 3, 3));           /* 7  */
    int g2[2][3] = {{1, 2, 3}, {4, 5, 6}};
    printf("%d\n", min_path_sum(g2, 2, 3));           /* 12 */

    return 0;
}

/* Expected output:
 * === Stock: One Transaction (LC 121) ===
 * 5
 * 0
 *
 * === Stock: Unlimited Transactions (LC 122) ===
 * 7
 * 4
 *
 * === Stock: With Cooldown (LC 309) ===
 * 3
 * 0
 *
 * === Unique Paths (LC 62) ===
 * 28
 * 3
 *
 * === Minimum Path Sum (LC 64) ===
 * 7
 * 12
 */
```

## Explanation

### Stock problems as state machines

The key insight for stock problems is to stop thinking about "when should I buy and sell?" and instead think about **what state am I in right now?**

**LC 121 (one transaction):** This is the simplest case. We track the minimum price seen so far and the best profit achievable. On each day, either this day's price is a new minimum (update `minSoFar`) or the difference between today's price and `minSoFar` is a new best profit. This is O(n) time and O(1) space.

**LC 122 (unlimited transactions):** Now we model two states explicitly. `hold` is the best profit achievable if we currently own a stock. `notHold` is the best profit if we do not. Each day, we compute new values for both states:
- `newHold = max(hold, notHold - prices[i])` — either keep holding, or buy today (paying `prices[i]` from our `notHold` profit).
- `newNotHold = max(notHold, hold + prices[i])` — either keep waiting, or sell today (adding `prices[i]` to our `hold` profit).

We use temporary variables (`newHold`, `newNotHold`) so that both updates use the same day's old values.

**LC 309 (with cooldown):** We add a third state: `cooldown`. After selling, you must wait one day before buying again. The transitions become:
- `hold` can come from: staying in `hold`, or buying from `notHold`.
- `notHold` can come from: staying in `notHold`, or transitioning from `cooldown` (the waiting day is over).
- `cooldown` is entered only by selling: `hold + prices[i]`.

Let us trace through `[1, 2, 3, 0, 2]`:

```
Day 0: hold=-1, notHold=0, cooldown=0
Day 1: hold=-1, notHold=0, cooldown=1     (could sell day1 for profit 1)
Day 2: hold=-1, notHold=1, cooldown=2     (cooldown→notHold frees us)
Day 3: hold= 1, notHold=1, cooldown=-1    (buy at 0 from notHold=1)
Day 4: hold= 1, notHold=1, cooldown=3     (sell at 2 from hold=1)
Answer: max(1, 3) = 3
```

### Grid DP

Grid problems are often the gentlest introduction to 2D DP because the state is visually obvious — it is the row and column.

**Unique Paths (LC 62):** Every cell in the first row and first column has exactly 1 path to reach it (go all the way right, or all the way down). For every other cell, the number of paths is the sum of paths from the cell above and the cell to the left: `dp[r][c] = dp[r-1][c] + dp[r][c-1]`.

**Minimum Path Sum (LC 64):** Same structure, but instead of counting paths, we minimise cost. `dp[r][c] = grid[r][c] + min(dp[r-1][c], dp[r][c-1])`. The first row and column have no choice — they can only come from one direction — so we fill them with cumulative sums.

For the grid `[[1,3,1],[1,5,1],[4,2,1]]`:

```
dp table:
  1  4  5
  2  7  6
  6  8  7  ← answer is 7 (path: 1→3→1→1→1)
```

### The dimension rule

Notice the pattern:
- Stock with one transaction: 1 state variable (day), but we optimised away the array to O(1).
- Stock with cooldown: 1 state variable (day) but 3 possible internal states — effectively `dp[day][state]` compressed to three variables.
- Grid: 2 state variables (row, col) = 2D table.

When you encounter a new DP problem, count the state variables. That tells you the shape of your table before you write a single line of code.

## Caution

**Updating state variables simultaneously.** In the stock problems, you must compute all new state values before overwriting the old ones. If you write `hold = max(hold, notHold - prices[i])` and then use the updated `hold` to compute `notHold`, you will get wrong answers. Always use temporary variables or compute all new values first.

**Forgetting edge cases in grid DP.** The first row and first column are special because they only have one incoming direction. If you put them through the general formula that takes `min(dp[r-1][c], dp[r][c-1])`, you will access `dp[-1][c]` or `dp[r][-1]`, which is an out-of-bounds read. Always fill the borders separately.

**Confusing "skip" with "do nothing".** In the cooldown problem, "not holding" and "cooldown" are different states even though in both you own no stock. The difference is whether you are allowed to buy on the next day. Merging them incorrectly removes the cooldown constraint.

**Grid DP with obstacles.** Problems like Unique Paths II (LC 63) add obstacles. If a cell is blocked, set `dp[r][c] = 0`. A common mistake is forgetting to check for obstacles in the first row and column — once you hit an obstacle in the first row, everything to its right is also unreachable.

**Integer overflow in Unique Paths.** For large grids, the number of paths can exceed 32-bit integer limits. In C99, use `long long` for safety. In JavaScript, you are safe up to about 9 * 10^15.

## Tips

**State machine diagrams are your friend.** Before coding any stock variant, draw the states as circles and the transitions as arrows. Label each arrow with the action (buy, sell, skip) and the profit change. The code writes itself from the diagram.

**In-place grid DP.** For Minimum Path Sum, you can modify the input grid directly instead of allocating a separate `dp` array. This saves O(m*n) space but mutates the input — check whether the problem allows it.

**Generalising the stock pattern.** LC 188 (Best Time to Buy and Sell Stock IV) limits you to `k` transactions. The state becomes `dp[day][transactionsUsed][holding]`. With the state machine mindset, this is straightforward — you just add one more dimension for the transaction count.

**From grid DP to more complex paths.** Once you are comfortable with grid DP, you will be ready for problems where you can also move diagonally, or where the grid wraps around, or where you have two agents moving simultaneously (LC 741, Cherry Pickup). The core idea — each cell depends on its neighbours in the direction you came from — stays the same.

**Connection to graph shortest paths.** Grid DP is really just Dijkstra's algorithm on a DAG (directed acyclic graph) where the grid's structure guarantees a topological order (left-to-right, top-to-bottom). This connection will deepen your understanding of why DP works — it is always shortest/longest path on a DAG.

## Practice Exercises

**Exercise 1: Best Time to Buy and Sell Stock with Transaction Fee (LC 714)**
You can make unlimited transactions, but each sale costs a flat fee. Modify the unlimited-transactions state machine so that selling subtracts the fee from profit. Test with `prices = [1, 3, 2, 8, 4, 9]`, `fee = 2` (answer: 8). Draw the state machine diagram with the fee included.

**Exercise 2: Unique Paths II (LC 63) — Grid with Obstacles**
Given a grid where `1` marks an obstacle and `0` marks a free cell, count the number of unique paths from top-left to bottom-right. Set `dp[r][c] = 0` for any obstacle cell. Test with `[[0,0,0],[0,1,0],[0,0,0]]` (answer: 2). Be careful with obstacles in the first row and column.

**Exercise 3: Minimum Falling Path Sum (LC 931)**
Given a square matrix, find the minimum sum of a falling path: start from any cell in the first row, and at each step move to the cell directly below, below-left, or below-right. This is grid DP but with three incoming directions instead of two. Define `dp[r][c] = grid[r][c] + min(dp[r-1][c-1], dp[r-1][c], dp[r-1][c+1])`, handling boundary columns carefully. Test with `[[2,1,3],[6,5,4],[7,8,9]]` (answer: 13, path: 1 -> 5 -> 7).
