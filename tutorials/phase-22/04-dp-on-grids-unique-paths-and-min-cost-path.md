---
id: dp-on-grids
phase: 22
phase_title: Dynamic Programming Intermediate
sequence: 4
title: DP on Grids — Unique Paths and Min Cost Path
hints:
  - For unique paths, dp[r][c] = dp[r-1][c] + dp[r][c-1] because you can only arrive from above or from the left — this is Pascal's triangle rotated
  - For minimum cost path, dp[r][c] = grid[r][c] + min(dp[r-1][c], dp[r][c-1]) — at each cell, take the cheaper of the two incoming directions
---

## Description

Many real-world problems map naturally to a grid: navigation, image processing, game boards. DP on grids is one of the most visual and intuitive forms of dynamic programming.

### Problem 1: Unique paths

A robot starts at the top-left corner of an m×n grid and wants to reach the bottom-right corner. It can only move **right** or **down**. How many distinct paths exist?

```
3×3 grid:         One path:        Another:
 S . .             S→.→.           S→. .
 . . .             . . ↓           . ↓ .
 . . E             . . E           . .→E

Total unique paths for 3×3: 6
```

### Problem 2: Unique paths with obstacles

Same as above, but some cells are blocked. The robot cannot step on blocked cells.

```
 S . .             S→.→.
 . X .             . X ↓    Only 1 path!
 . . E             .→.→E

 S . .
 . X .             No path exists!
 . . X
```

### Problem 3: Minimum cost path

Each cell has a cost. Find the path from top-left to bottom-right (moving only right or down) with the minimum total cost.

```
Grid:              Minimum path:
 1  3  1            [1] 3  1
 1  5  1             ↓  5  1
 4  2  1            [1] 5  1     Cost: 1+1+4+2+1 = 9? No...
                     Wait:
                    [1] [3] [1]
                     1   5  [1]  Cost: 1+3+1+1+1 = 7 ✓
                     4   2  [1]
```

## Pseudocode

```
// --- Unique Paths ---

FUNCTION uniquePaths(m, n):
    dp ← 2D ARRAY of size m × n

    // First row and column: only one way to reach each cell
    FOR c ← 0 TO n-1: dp[0][c] ← 1
    FOR r ← 0 TO m-1: dp[r][0] ← 1

    FOR r ← 1 TO m-1:
        FOR c ← 1 TO n-1:
            dp[r][c] ← dp[r-1][c] + dp[r][c-1]

    RETURN dp[m-1][n-1]

// --- Unique Paths with Obstacles ---

FUNCTION uniquePathsWithObstacles(grid):
    m ← rows of grid
    n ← cols of grid
    IF grid[0][0] = 1 OR grid[m-1][n-1] = 1: RETURN 0

    dp ← 2D ARRAY of size m × n, filled with 0
    dp[0][0] ← 1

    FOR c ← 1 TO n-1: dp[0][c] ← (grid[0][c] = 0 AND dp[0][c-1] = 1) ? 1 : 0
    FOR r ← 1 TO m-1: dp[r][0] ← (grid[r][0] = 0 AND dp[r-1][0] = 1) ? 1 : 0

    FOR r ← 1 TO m-1:
        FOR c ← 1 TO n-1:
            IF grid[r][c] = 0:
                dp[r][c] ← dp[r-1][c] + dp[r][c-1]

    RETURN dp[m-1][n-1]

// --- Minimum Cost Path ---

FUNCTION minCostPath(grid):
    m ← rows of grid
    n ← cols of grid
    dp ← 2D ARRAY of size m × n

    dp[0][0] ← grid[0][0]
    FOR c ← 1 TO n-1: dp[0][c] ← dp[0][c-1] + grid[0][c]
    FOR r ← 1 TO m-1: dp[r][0] ← dp[r-1][0] + grid[r][0]

    FOR r ← 1 TO m-1:
        FOR c ← 1 TO n-1:
            dp[r][c] ← grid[r][c] + min(dp[r-1][c], dp[r][c-1])

    RETURN dp[m-1][n-1]
```

## JavaScript implementation

```javascript
// === Unique Paths ===

function uniquePaths(m, n) {
    const dp = Array.from({ length: m }, () => new Array(n).fill(0));

    for (let c = 0; c < n; c++) dp[0][c] = 1;
    for (let r = 0; r < m; r++) dp[r][0] = 1;

    for (let r = 1; r < m; r++) {
        for (let c = 1; c < n; c++) {
            dp[r][c] = dp[r - 1][c] + dp[r][c - 1];
        }
    }

    return dp[m - 1][n - 1];
}

// Space-optimized (single row)
function uniquePathsOptimized(m, n) {
    const dp = new Array(n).fill(1);

    for (let r = 1; r < m; r++) {
        for (let c = 1; c < n; c++) {
            dp[c] += dp[c - 1];
        }
    }

    return dp[n - 1];
}

// === Unique Paths with Obstacles ===

function uniquePathsWithObstacles(grid) {
    const m = grid.length, n = grid[0].length;
    if (grid[0][0] === 1 || grid[m - 1][n - 1] === 1) return 0;

    const dp = Array.from({ length: m }, () => new Array(n).fill(0));
    dp[0][0] = 1;

    for (let c = 1; c < n; c++) {
        dp[0][c] = (grid[0][c] === 0 && dp[0][c - 1] === 1) ? 1 : 0;
    }
    for (let r = 1; r < m; r++) {
        dp[r][0] = (grid[r][0] === 0 && dp[r - 1][0] === 1) ? 1 : 0;
    }

    for (let r = 1; r < m; r++) {
        for (let c = 1; c < n; c++) {
            dp[r][c] = grid[r][c] === 0 ? dp[r - 1][c] + dp[r][c - 1] : 0;
        }
    }

    return dp[m - 1][n - 1];
}

// === Minimum Cost Path ===

function minCostPath(grid) {
    const m = grid.length, n = grid[0].length;
    const dp = Array.from({ length: m }, () => new Array(n).fill(0));

    dp[0][0] = grid[0][0];
    for (let c = 1; c < n; c++) dp[0][c] = dp[0][c - 1] + grid[0][c];
    for (let r = 1; r < m; r++) dp[r][0] = dp[r - 1][0] + grid[r][0];

    for (let r = 1; r < m; r++) {
        for (let c = 1; c < n; c++) {
            dp[r][c] = grid[r][c] + Math.min(dp[r - 1][c], dp[r][c - 1]);
        }
    }

    return dp[m - 1][n - 1];
}

// Min cost with path reconstruction
function minCostPathWithRoute(grid) {
    const m = grid.length, n = grid[0].length;
    const dp = Array.from({ length: m }, () => new Array(n).fill(0));
    const from = Array.from({ length: m }, () => new Array(n).fill(""));

    dp[0][0] = grid[0][0];
    from[0][0] = "S";
    for (let c = 1; c < n; c++) {
        dp[0][c] = dp[0][c - 1] + grid[0][c];
        from[0][c] = "←";
    }
    for (let r = 1; r < m; r++) {
        dp[r][0] = dp[r - 1][0] + grid[r][0];
        from[r][0] = "↑";
    }

    for (let r = 1; r < m; r++) {
        for (let c = 1; c < n; c++) {
            if (dp[r - 1][c] <= dp[r][c - 1]) {
                dp[r][c] = grid[r][c] + dp[r - 1][c];
                from[r][c] = "↑";
            } else {
                dp[r][c] = grid[r][c] + dp[r][c - 1];
                from[r][c] = "←";
            }
        }
    }

    // Reconstruct path
    const path = [];
    let r = m - 1, c = n - 1;
    while (r > 0 || c > 0) {
        path.push([r, c]);
        if (from[r][c] === "↑") r--;
        else c--;
    }
    path.push([0, 0]);
    path.reverse();

    return { cost: dp[m - 1][n - 1], path, dp };
}

// === Demonstrations ===

// Demo 1: Unique paths
console.log("=== Unique Paths ===\n");
for (const [m, n] of [[1, 1], [2, 2], [3, 3], [3, 7], [4, 4], [7, 3]]) {
    const paths = uniquePaths(m, n);
    const opt = uniquePathsOptimized(m, n);
    console.log(`  ${m}×${n} grid: ${paths} paths (optimized: ${opt})`);
}

// Demo 2: DP table for unique paths
console.log("\n=== Unique Paths Table (3×4) ===\n");

function uniquePathsTrace(m, n) {
    const dp = Array.from({ length: m }, () => new Array(n).fill(0));
    for (let c = 0; c < n; c++) dp[0][c] = 1;
    for (let r = 0; r < m; r++) dp[r][0] = 1;

    for (let r = 1; r < m; r++) {
        for (let c = 1; c < n; c++) {
            dp[r][c] = dp[r - 1][c] + dp[r][c - 1];
        }
    }

    for (let r = 0; r < m; r++) {
        let row = "  ";
        for (let c = 0; c < n; c++) {
            row += String(dp[r][c]).padStart(4);
        }
        console.log(row);
    }
    return dp[m - 1][n - 1];
}

uniquePathsTrace(3, 4);
console.log("\n  Notice: this is Pascal's triangle rotated 45°!");

// Demo 3: Obstacles
console.log("\n=== Unique Paths with Obstacles ===\n");

const grids = [
    { grid: [[0, 0, 0], [0, 1, 0], [0, 0, 0]], label: "center blocked" },
    { grid: [[0, 1], [0, 0]], label: "top-right blocked" },
    { grid: [[0, 0], [1, 0]], label: "bottom-left blocked" },
    { grid: [[1, 0], [0, 0]], label: "start blocked" },
];

for (const { grid, label } of grids) {
    console.log(`  ${label}:`);
    for (const row of grid) console.log(`    [${row.join(" ")}]`);
    console.log(`  Paths: ${uniquePathsWithObstacles(grid)}\n`);
}

// Demo 4: Minimum cost path
console.log("=== Minimum Cost Path ===\n");

const costGrids = [
    [[1, 3, 1], [1, 5, 1], [4, 2, 1]],
    [[1, 2, 3], [4, 5, 6], [7, 8, 9]],
    [[1, 2, 5], [3, 2, 1]],
];

for (const grid of costGrids) {
    const { cost, path, dp } = minCostPathWithRoute(grid);
    console.log(`  Grid:`);
    for (let r = 0; r < grid.length; r++) {
        let row = "    ";
        for (let c = 0; c < grid[0].length; c++) {
            const onPath = path.some(([pr, pc]) => pr === r && pc === c);
            row += onPath ? `[${grid[r][c]}]` : ` ${grid[r][c]} `;
        }
        console.log(row);
    }
    console.log(`  Min cost: ${cost}`);
    console.log(`  Path: ${path.map(([r, c]) => `(${r},${c})`).join(" → ")}\n`);
}

// Demo 5: DP table for min cost
console.log("=== Min Cost DP Table ===\n");

function minCostTrace(grid) {
    const m = grid.length, n = grid[0].length;
    const dp = Array.from({ length: m }, () => new Array(n).fill(0));

    dp[0][0] = grid[0][0];
    for (let c = 1; c < n; c++) dp[0][c] = dp[0][c - 1] + grid[0][c];
    for (let r = 1; r < m; r++) dp[r][0] = dp[r - 1][0] + grid[r][0];

    for (let r = 1; r < m; r++) {
        for (let c = 1; c < n; c++) {
            dp[r][c] = grid[r][c] + Math.min(dp[r - 1][c], dp[r][c - 1]);
        }
    }

    console.log("  Cost grid:           DP table:");
    for (let r = 0; r < m; r++) {
        let gRow = "    ";
        let dRow = "    ";
        for (let c = 0; c < n; c++) {
            gRow += String(grid[r][c]).padStart(3);
            dRow += String(dp[r][c]).padStart(3);
        }
        console.log(`${gRow}     ${dRow}`);
    }
    console.log(`\n  Answer: ${dp[m - 1][n - 1]}`);
}

minCostTrace([[1, 3, 1], [1, 5, 1], [4, 2, 1]]);

// Demo 6: Connection to combinatorics
console.log("\n=== Unique Paths = C(m+n-2, m-1) ===\n");

function factorial(n) {
    let result = 1n;
    for (let i = 2n; i <= BigInt(n); i++) result *= i;
    return result;
}

function comb(n, k) {
    return Number(factorial(n) / (factorial(k) * factorial(n - k)));
}

for (const [m, n] of [[3, 3], [3, 7], [4, 4], [5, 5], [7, 3]]) {
    const dp = uniquePaths(m, n);
    const combo = comb(m + n - 2, m - 1);
    console.log(`  ${m}×${n}: DP=${dp}, C(${m+n-2},${m-1})=${combo}, match=${dp === combo ? "✓" : "✗"}`);
}
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* === Unique Paths === */

long long unique_paths(int m, int n) {
    long long *dp = calloc(n, sizeof(long long));
    for (int c = 0; c < n; c++) dp[c] = 1;

    for (int r = 1; r < m; r++) {
        for (int c = 1; c < n; c++) {
            dp[c] += dp[c - 1];
        }
    }

    long long result = dp[n - 1];
    free(dp);
    return result;
}

/* === Unique Paths with Obstacles === */

long long unique_paths_obstacles(int grid[][10], int m, int n) {
    if (grid[0][0] == 1 || grid[m - 1][n - 1] == 1) return 0;

    long long dp[10][10];
    memset(dp, 0, sizeof(dp));
    dp[0][0] = 1;

    for (int c = 1; c < n; c++)
        dp[0][c] = (grid[0][c] == 0 && dp[0][c - 1] == 1) ? 1 : 0;
    for (int r = 1; r < m; r++)
        dp[r][0] = (grid[r][0] == 0 && dp[r - 1][0] == 1) ? 1 : 0;

    for (int r = 1; r < m; r++) {
        for (int c = 1; c < n; c++) {
            dp[r][c] = grid[r][c] == 0 ? dp[r - 1][c] + dp[r][c - 1] : 0;
        }
    }

    return dp[m - 1][n - 1];
}

/* === Minimum Cost Path === */

int min_cost_path(int grid[][10], int m, int n) {
    int dp[10][10];

    dp[0][0] = grid[0][0];
    for (int c = 1; c < n; c++) dp[0][c] = dp[0][c - 1] + grid[0][c];
    for (int r = 1; r < m; r++) dp[r][0] = dp[r - 1][0] + grid[r][0];

    for (int r = 1; r < m; r++) {
        for (int c = 1; c < n; c++) {
            int from_up = dp[r - 1][c];
            int from_left = dp[r][c - 1];
            dp[r][c] = grid[r][c] + (from_up < from_left ? from_up : from_left);
        }
    }

    /* Print DP table */
    printf("  DP table:\n");
    for (int r = 0; r < m; r++) {
        printf("    ");
        for (int c = 0; c < n; c++) {
            printf("%3d ", dp[r][c]);
        }
        printf("\n");
    }

    return dp[m - 1][n - 1];
}

int main(void) {
    /* Unique paths */
    printf("=== Unique Paths ===\n\n");
    int tests[][2] = {{1,1}, {2,2}, {3,3}, {3,7}, {4,4}, {7,3}};
    for (int t = 0; t < 6; t++) {
        printf("  %dx%d: %lld paths\n", tests[t][0], tests[t][1],
               unique_paths(tests[t][0], tests[t][1]));
    }

    /* Unique paths table */
    printf("\n=== Unique Paths Table (3x4) ===\n\n");
    {
        int dp[3][4];
        for (int c = 0; c < 4; c++) dp[0][c] = 1;
        for (int r = 0; r < 3; r++) dp[r][0] = 1;
        for (int r = 1; r < 3; r++)
            for (int c = 1; c < 4; c++)
                dp[r][c] = dp[r - 1][c] + dp[r][c - 1];

        for (int r = 0; r < 3; r++) {
            printf("  ");
            for (int c = 0; c < 4; c++) printf("%4d", dp[r][c]);
            printf("\n");
        }
    }

    /* Obstacles */
    printf("\n=== Unique Paths with Obstacles ===\n\n");
    {
        int grid[3][10] = {{0,0,0}, {0,1,0}, {0,0,0}};
        printf("  Center blocked: %lld paths\n",
               unique_paths_obstacles(grid, 3, 3));

        int grid2[2][10] = {{1,0}, {0,0}};
        printf("  Start blocked:  %lld paths\n",
               unique_paths_obstacles(grid2, 2, 2));
    }

    /* Min cost path */
    printf("\n=== Minimum Cost Path ===\n\n");
    {
        int grid[3][10] = {{1,3,1}, {1,5,1}, {4,2,1}};
        printf("  Grid: [[1,3,1],[1,5,1],[4,2,1]]\n");
        int cost = min_cost_path(grid, 3, 3);
        printf("  Min cost: %d\n\n", cost);
    }
    {
        int grid[3][10] = {{1,2,3}, {4,5,6}, {7,8,9}};
        printf("  Grid: [[1,2,3],[4,5,6],[7,8,9]]\n");
        int cost = min_cost_path(grid, 3, 3);
        printf("  Min cost: %d\n", cost);
    }

    return 0;
}
```

## Explanation

### Unique paths and Pascal's triangle

The unique paths table for a 4×5 grid:

```
   1   1   1   1   1
   1   2   3   4   5
   1   3   6  10  15
   1   4  10  20  35
```

This is exactly Pascal's triangle, rotated 45°! Each cell is the sum of the cell above and the cell to the left, just like each entry in Pascal's triangle is the sum of the two entries above it.

The formula is: `uniquePaths(m, n) = C(m+n-2, m-1)` — choose which m-1 of the m+n-2 moves are downward (the rest are rightward).

### Min cost path: why greedy fails

You might think: at each cell, just go in the direction with the smaller immediate cost. But this greedy approach fails:

```
Grid:     Greedy path:        Optimal path:
1  100  1    1→100→1→...       1  100  1
1   1   1    Greedy: 1→1→1     1→  1→  1→
100 1   1    Total: 1+1+1+1+1  Total: 1+1+1+1+1

Actually both work here. But consider:
1  2  99    Greedy goes right (2), then hits 99
1  98  1    Optimal goes down (1), right (98)... hmm

1  1  1     Greedy: 1→1→1→1→1 = 5
99 99 1     Optimal: 1→1→1→1→1 = 5
```

The point is that a locally cheap move might lead to an expensive region. DP considers all paths systematically.

### Space optimization for unique paths

Since each row only depends on the previous row, we can use a single 1D array:

```
Initial (row 0): [1, 1, 1, 1]

Processing row 1:
  dp[0] stays 1 (leftmost column)
  dp[1] += dp[0] → 1+1 = 2
  dp[2] += dp[1] → 1+2 = 3
  dp[3] += dp[2] → 1+3 = 4

After row 1: [1, 2, 3, 4]

Processing row 2:
  dp[1] += dp[0] → 2+1 = 3
  dp[2] += dp[1] → 3+3 = 6
  dp[3] += dp[2] → 4+6 = 10

After row 2: [1, 3, 6, 10]
```

The trick: `dp[c] += dp[c-1]` accumulates the value from above (old dp[c]) and from the left (new dp[c-1]).

### Complexity

For all three problems:
- **Time:** O(m × n)
- **Space:** O(m × n) for the full table, O(n) with space optimization
- Path reconstruction requires the full table or a separate `from` array

## Caution

- **Obstacles can cut off entire regions.** An obstacle in the first row blocks all cells to its right from being reached from the top path. An obstacle in the first column blocks all cells below it.
- **For unique paths, results grow fast.** A 20×20 grid has 137,846,528,640 paths — use `long long` in C or beware of integer overflow.
- **Don't forget to initialize the first row and column correctly.** For min cost path, the first row is prefix sums (each cell = sum of all cells to its left). For unique paths with obstacles, once you hit an obstacle, everything after it is 0.
- **Grid DP only works when you can't go backward.** If you can move in all four directions, this approach doesn't work — you'd need Dijkstra or BFS instead (Phase 17-15).

## Tips

- Grid DP is one of the most common interview patterns. Unique paths, min cost path, and their variants appear frequently.
- The formula `C(m+n-2, m-1)` for unique paths is faster than DP for a single query, but DP is better when you need the full table or handle obstacles.
- In Phase 22, you've now seen all the major DP table shapes: 1D (Fibonacci, coin change), 2D with row-by-row filling (LCS, edit distance, knapsack, grid), and 2D with diagonal filling (matrix chain).
- Phase 27 Capstone 2 combines grid DP with Dijkstra for weighted grids with all-direction movement.

## Practice exercises

1. **Maximum path sum:** Given a grid of positive integers, find the path from top-left to bottom-right (right or down only) with the maximum sum. Modify the min cost solution.

2. **Triangle minimum path:** Given a triangle of numbers (row i has i+1 elements), find the minimum path sum from top to bottom. At each step, you can move to adjacent numbers in the row below. Example: `[[2],[3,4],[6,5,7],[4,1,8,3]]` → minimum is 2+3+5+1=11.

3. **Dungeon game (LeetCode #174):** A knight starts top-left and must reach bottom-right. Each cell adds or subtracts health. The knight needs at least 1 health at all times. Find the minimum starting health. (Hint: work backward from bottom-right!)
