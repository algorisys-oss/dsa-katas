---
id: matrix-search-and-flood-fill
phase: 30
phase_title: Interval and Matrix Patterns
sequence: 3
title: "Matrix Search and Flood Fill"
hints:
  - "For staircase search, think about what you can eliminate — if the current value is too large, every value below it in that column is also too large."
  - "Island counting is just connected-components on a grid. Every time you find an unvisited '1', that is a new island — run DFS/BFS to mark all its cells as visited."
  - "Flood fill is nearly identical to island counting, but instead of marking visited, you paint cells with a new color. Watch out for the case where old color equals new color."
---

## Description

You already know how to traverse graphs with BFS and DFS from Phase 17. Here is the key insight for this tutorial: **a 2D matrix is a graph**. Every cell is a node, and its up/down/left/right neighbors are the edges. Once you see it that way, dozens of grid problems become graph problems you already know how to solve.

We will cover three patterns that come up over and over again:

1. **Staircase search** — searching for a value in a matrix where each row and each column is sorted. Instead of scanning every cell, you start at the top-right corner and eliminate an entire row or column at each step.

2. **Counting islands** — given a grid of `1`s (land) and `0`s (water), count the number of connected land regions. This is exactly the connected-components problem from graph theory, applied to a grid.

3. **Flood fill** — given a starting cell, change all connected cells of the same color to a new color. Think of the paint-bucket tool in any drawing program.

The pattern recognition to watch for in problems:
- "Search in a sorted 2D matrix" points to staircase search.
- "Count connected regions" or "number of islands" points to DFS/BFS on a grid.
- "Fill connected area" or "paint region" points to flood fill.

### The matrix-as-graph mental model

Imagine a 3x4 grid. Each cell has coordinates `(row, col)`. From any cell, you can move in four directions: up, down, left, right. We encode those four moves as direction arrays:

```
dr = [-1, +1,  0,  0]   (row delta)
dc = [ 0,  0, -1, +1]   (col delta)
```

This `dr/dc` pattern (sometimes called `dx/dy`) is something you will use in almost every grid problem from now on.

## Pseudocode

### Staircase Search (Search a 2D Matrix II)

```
FUNCTION searchMatrix(matrix, target)
    rows ← number of rows in matrix
    cols ← number of columns in matrix
    row ← 0
    col ← cols - 1

    WHILE row < rows AND col >= 0
        IF matrix[row][col] = target
            RETURN TRUE
        ELSE IF matrix[row][col] > target
            col ← col - 1
        ELSE
            row ← row + 1

    RETURN FALSE
```

### Count Islands

```
FUNCTION countIslands(grid)
    rows ← number of rows in grid
    cols ← number of columns in grid
    count ← 0

    FOR r ← 0 TO rows - 1
        FOR c ← 0 TO cols - 1
            IF grid[r][c] = '1'
                count ← count + 1
                dfs(grid, r, c, rows, cols)

    RETURN count

FUNCTION dfs(grid, r, c, rows, cols)
    IF r < 0 OR r >= rows OR c < 0 OR c >= cols
        RETURN
    IF grid[r][c] != '1'
        RETURN

    grid[r][c] ← '0'          // mark as visited

    dfs(grid, r - 1, c, rows, cols)   // up
    dfs(grid, r + 1, c, rows, cols)   // down
    dfs(grid, r, c - 1, rows, cols)   // left
    dfs(grid, r, c + 1, rows, cols)   // right
```

### Flood Fill

```
FUNCTION floodFill(image, startRow, startCol, newColor)
    oldColor ← image[startRow][startCol]
    IF oldColor = newColor
        RETURN image

    fill(image, startRow, startCol, oldColor, newColor, rows, cols)
    RETURN image

FUNCTION fill(image, r, c, oldColor, newColor, rows, cols)
    IF r < 0 OR r >= rows OR c < 0 OR c >= cols
        RETURN
    IF image[r][c] != oldColor
        RETURN

    image[r][c] ← newColor

    fill(image, r - 1, c, oldColor, newColor, rows, cols)
    fill(image, r + 1, c, oldColor, newColor, rows, cols)
    fill(image, r, c - 1, oldColor, newColor, rows, cols)
    fill(image, r, c + 1, oldColor, newColor, rows, cols)
```

## JavaScript Implementation

```javascript
// ============================================================
// Pattern 1: Staircase Search in a Row-and-Column Sorted Matrix
// ============================================================

function searchMatrix(matrix, target) {
    const rows = matrix.length;
    const cols = matrix[0].length;
    let row = 0;
    let col = cols - 1; // start at top-right corner

    while (row < rows && col >= 0) {
        const current = matrix[row][col];
        if (current === target) {
            return { found: true, row, col };
        } else if (current > target) {
            col--; // target is smaller, move left
        } else {
            row++; // target is larger, move down
        }
    }

    return { found: false, row: -1, col: -1 };
}

// Test staircase search
const sortedMatrix = [
    [ 1,  4,  7, 11, 15],
    [ 2,  5,  8, 12, 19],
    [ 3,  6,  9, 16, 22],
    [10, 13, 14, 17, 24],
    [18, 21, 23, 26, 30]
];

console.log("=== Staircase Search ===");
console.log("Search for 5:", searchMatrix(sortedMatrix, 5));
console.log("Search for 20:", searchMatrix(sortedMatrix, 20));
console.log("Search for 14:", searchMatrix(sortedMatrix, 14));

// ============================================================
// Pattern 2: Count Islands (DFS on grid)
// ============================================================

function countIslands(grid) {
    const rows = grid.length;
    const cols = grid[0].length;
    let count = 0;

    // Direction arrays for up, down, left, right
    const dr = [-1, 1, 0, 0];
    const dc = [0, 0, -1, 1];

    function dfs(r, c) {
        // Bounds check
        if (r < 0 || r >= rows || c < 0 || c >= cols) return;
        // Not land or already visited
        if (grid[r][c] !== 1) return;

        grid[r][c] = 0; // mark visited by sinking the land

        for (let d = 0; d < 4; d++) {
            dfs(r + dr[d], c + dc[d]);
        }
    }

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (grid[r][c] === 1) {
                count++;
                dfs(r, c); // sink the entire island
            }
        }
    }

    return count;
}

// Test island counting
const islandGrid = [
    [1, 1, 0, 0, 0],
    [1, 1, 0, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 0, 0, 1, 1]
];

console.log("\n=== Count Islands ===");
console.log("Number of islands:", countIslands(islandGrid));

// ============================================================
// Pattern 3: Flood Fill (DFS paint)
// ============================================================

function floodFill(image, startRow, startCol, newColor) {
    const rows = image.length;
    const cols = image[0].length;
    const oldColor = image[startRow][startCol];

    // Critical: if old color equals new color, do nothing
    // Otherwise we get an infinite loop
    if (oldColor === newColor) return image;

    const dr = [-1, 1, 0, 0];
    const dc = [0, 0, -1, 1];

    function fill(r, c) {
        if (r < 0 || r >= rows || c < 0 || c >= cols) return;
        if (image[r][c] !== oldColor) return;

        image[r][c] = newColor;

        for (let d = 0; d < 4; d++) {
            fill(r + dr[d], c + dc[d]);
        }
    }

    fill(startRow, startCol);
    return image;
}

// Test flood fill
const image = [
    [1, 1, 1],
    [1, 1, 0],
    [1, 0, 1]
];

console.log("\n=== Flood Fill ===");
console.log("Before:", JSON.stringify(image));
floodFill(image, 1, 1, 2);
console.log("After:  ", JSON.stringify(image));

// Expected output:
// === Staircase Search ===
// Search for 5: { found: true, row: 1, col: 1 }
// Search for 20: { found: false, row: -1, col: -1 }
// Search for 14: { found: true, row: 3, col: 2 }
//
// === Count Islands ===
// Number of islands: 3
//
// === Flood Fill ===
// Before: [[1,1,1],[1,1,0],[1,0,1]]
// After:   [[2,2,2],[2,2,0],[2,0,1]]
```

## C99 Implementation

```c
#include <stdio.h>
#include <stdbool.h>

// ============================================================
// Pattern 1: Staircase Search
// ============================================================

#define SEARCH_ROWS 5
#define SEARCH_COLS 5

bool searchMatrix(int matrix[SEARCH_ROWS][SEARCH_COLS],
                  int target, int *foundRow, int *foundCol) {
    int row = 0;
    int col = SEARCH_COLS - 1; /* start at top-right */

    while (row < SEARCH_ROWS && col >= 0) {
        int current = matrix[row][col];
        if (current == target) {
            *foundRow = row;
            *foundCol = col;
            return true;
        } else if (current > target) {
            col--; /* move left */
        } else {
            row++; /* move down */
        }
    }

    *foundRow = -1;
    *foundCol = -1;
    return false;
}

void testStaircaseSearch(void) {
    int matrix[SEARCH_ROWS][SEARCH_COLS] = {
        { 1,  4,  7, 11, 15},
        { 2,  5,  8, 12, 19},
        { 3,  6,  9, 16, 22},
        {10, 13, 14, 17, 24},
        {18, 21, 23, 26, 30}
    };

    int targets[] = {5, 20, 14};
    int numTargets = 3;

    printf("=== Staircase Search ===\n");
    for (int i = 0; i < numTargets; i++) {
        int row, col;
        bool found = searchMatrix(matrix, targets[i], &row, &col);
        printf("Search for %d: found=%s, row=%d, col=%d\n",
               targets[i], found ? "true" : "false", row, col);
    }
}

// ============================================================
// Pattern 2: Count Islands (DFS on grid)
// ============================================================

#define ISLAND_ROWS 4
#define ISLAND_COLS 5

/* Direction arrays: up, down, left, right */
int dr[] = {-1, 1, 0, 0};
int dc[] = {0, 0, -1, 1};

void dfsIsland(int grid[ISLAND_ROWS][ISLAND_COLS], int r, int c) {
    if (r < 0 || r >= ISLAND_ROWS || c < 0 || c >= ISLAND_COLS) return;
    if (grid[r][c] != 1) return;

    grid[r][c] = 0; /* mark visited */

    for (int d = 0; d < 4; d++) {
        dfsIsland(grid, r + dr[d], c + dc[d]);
    }
}

int countIslands(int grid[ISLAND_ROWS][ISLAND_COLS]) {
    int count = 0;

    for (int r = 0; r < ISLAND_ROWS; r++) {
        for (int c = 0; c < ISLAND_COLS; c++) {
            if (grid[r][c] == 1) {
                count++;
                dfsIsland(grid, r, c);
            }
        }
    }

    return count;
}

void testCountIslands(void) {
    int grid[ISLAND_ROWS][ISLAND_COLS] = {
        {1, 1, 0, 0, 0},
        {1, 1, 0, 0, 0},
        {0, 0, 1, 0, 0},
        {0, 0, 0, 1, 1}
    };

    printf("\n=== Count Islands ===\n");
    printf("Number of islands: %d\n", countIslands(grid));
}

// ============================================================
// Pattern 3: Flood Fill (DFS paint)
// ============================================================

#define FILL_ROWS 3
#define FILL_COLS 3

void fill(int image[FILL_ROWS][FILL_COLS],
          int r, int c, int oldColor, int newColor) {
    if (r < 0 || r >= FILL_ROWS || c < 0 || c >= FILL_COLS) return;
    if (image[r][c] != oldColor) return;

    image[r][c] = newColor;

    for (int d = 0; d < 4; d++) {
        fill(image, r + dr[d], c + dc[d], oldColor, newColor);
    }
}

void floodFill(int image[FILL_ROWS][FILL_COLS],
               int startRow, int startCol, int newColor) {
    int oldColor = image[startRow][startCol];

    /* Critical: avoid infinite loop when colors match */
    if (oldColor == newColor) return;

    fill(image, startRow, startCol, oldColor, newColor);
}

void printImage(int image[FILL_ROWS][FILL_COLS], const char *label) {
    printf("%s\n", label);
    for (int r = 0; r < FILL_ROWS; r++) {
        printf("  [");
        for (int c = 0; c < FILL_COLS; c++) {
            printf("%d", image[r][c]);
            if (c < FILL_COLS - 1) printf(", ");
        }
        printf("]\n");
    }
}

void testFloodFill(void) {
    int image[FILL_ROWS][FILL_COLS] = {
        {1, 1, 1},
        {1, 1, 0},
        {1, 0, 1}
    };

    printf("\n=== Flood Fill ===\n");
    printImage(image, "Before:");
    floodFill(image, 1, 1, 2);
    printImage(image, "After:");
}

int main(void) {
    testStaircaseSearch();
    testCountIslands();
    testFloodFill();
    return 0;
}

/* Expected output:
 * === Staircase Search ===
 * Search for 5: found=true, row=1, col=1
 * Search for 20: found=false, row=-1, col=-1
 * Search for 14: found=true, row=3, col=2
 *
 * === Count Islands ===
 * Number of islands: 3
 *
 * === Flood Fill ===
 * Before:
 *   [1, 1, 1]
 *   [1, 1, 0]
 *   [1, 0, 1]
 * After:
 *   [2, 2, 2]
 *   [2, 2, 0]
 *   [2, 0, 1]
 */
```

## Explanation

### Staircase Search — eliminating rows and columns

The matrix has a special property: every row is sorted left-to-right, and every column is sorted top-to-bottom. Starting at the **top-right corner** gives us a decision point with two clear outcomes.

Here is a trace searching for `9` in our 5x5 matrix:

```
Start at top-right: matrix[0][4] = 15

Step 1:  15 > 9  -->  move LEFT   (eliminate column 4)
         [ 1   4   7  11  |15|]
         [ 2   5   8  12   19 ]
         [ 3   6   9  16   22 ]
         [10  13  14  17   24 ]
         [18  21  23  26   30 ]

Step 2:  matrix[0][3] = 11 > 9  -->  move LEFT  (eliminate column 3)

Step 3:  matrix[0][2] = 7 < 9   -->  move DOWN  (eliminate row 0)

Step 4:  matrix[1][2] = 8 < 9   -->  move DOWN  (eliminate row 1)

Step 5:  matrix[2][2] = 9 = 9   -->  FOUND at (2, 2)!
```

At each step you eliminate either an entire row or an entire column. In the worst case you walk across one full row and one full column, giving **O(rows + cols)** time. Compare that to scanning every cell at O(rows * cols) — for a 1000x1000 matrix, that is 2000 steps vs. 1,000,000.

### Island counting — connected components on a grid

Think of the grid as a top-down map. Each `1` cell is land, each `0` cell is water. Two land cells are connected if they are adjacent horizontally or vertically (not diagonally).

```
Grid:                After counting island #1:
1 1 0 0 0            0 0 0 0 0
1 1 0 0 0    --->    0 0 0 0 0
0 0 1 0 0            0 0 1 0 0    (top-left island sunk)
0 0 0 1 1            0 0 0 1 1

After counting island #2:    After counting island #3:
0 0 0 0 0                   0 0 0 0 0
0 0 0 0 0                   0 0 0 0 0
0 0 0 0 0   --->             0 0 0 0 0
0 0 0 1 1                   0 0 0 0 0

Total: 3 islands
```

When we find a `1`, we increment our count and run DFS to "sink" every connected `1` by setting it to `0`. This ensures we never double-count. The time complexity is **O(rows * cols)** because every cell is visited at most twice — once in the outer loop, and once during DFS.

### Flood fill — painting connected regions

Flood fill works almost identically to island counting, except instead of sinking land, we paint cells with a new color. Starting from cell `(1, 1)` with color `1`, we change it to `2`, then recurse to all neighbors that still have color `1`.

```
Before:          After:
1 1 1            2 2 2
1 1 0    --->    2 2 0
1 0 1            2 0 1
```

Notice that the bottom-right `1` was NOT painted. It is separated from the starting cell by `0` cells, so it belongs to a different connected region. The time complexity is **O(rows * cols)** in the worst case — if every cell has the same color, you visit them all.

## Caution

**Stack overflow on large grids.** Recursive DFS adds one frame to the call stack for every cell it visits. On a 1000x1000 grid where the entire grid is one connected region, that is 1,000,000 recursive calls. Most systems have a call stack limit around 10,000-100,000 frames. For large grids, use BFS with a queue instead — it uses heap memory, which is much larger.

**Forgetting bounds checks.** Before accessing `grid[r + dr[d]][c + dc[d]]`, you must check that the new row and column are within bounds. Accessing out-of-bounds indices causes undefined behavior in C and unexpected results in JavaScript.

**Modifying the input grid vs. using a visited array.** Sinking islands by setting `1` to `0` is convenient but destroys the input. If you need to preserve the original grid, create a separate `visited` boolean array of the same dimensions. In interviews, always ask whether it is okay to modify the input.

**Flood fill infinite loop.** If the new color is the same as the old color, the fill function will paint a cell, then see its neighbor still has "oldColor" (which is the same as newColor), and recurse forever. Always check `if (oldColor === newColor) return` before starting the fill.

**Off-by-one in staircase search.** Remember that `col` starts at `cols - 1` (the last index), not `cols`. Starting at `cols` would access memory beyond the array.

## Tips

**The direction-array pattern is everywhere.** Once you internalize `dr = [-1, 1, 0, 0]` and `dc = [0, 0, -1, 1]`, you can write any 4-directional grid traversal. For 8-directional (including diagonals), extend to 8 entries: `dr = [-1, -1, -1, 0, 0, 1, 1, 1]` and `dc = [-1, 0, 1, -1, 1, -1, 0, 1]`.

**Matrix-as-graph thinking unlocks dozens of problems.** Shortest path in a maze? BFS on the grid. Detecting cycles in a region? DFS with coloring. Minimum steps to reach a target? BFS with level tracking. Whenever you see a 2D grid problem, ask yourself: "What are the nodes, and what are the edges?"

**Staircase search also works from the bottom-left corner.** From `matrix[rows-1][0]`, if the value is too small you move right, if too large you move up. The key property is that your starting position must have one direction that increases values and one that decreases them. Top-left and bottom-right do NOT work because both directions go the same way.

**BFS flood fill gives you "distance from source" for free.** If you use BFS instead of DFS for flood fill, the level number tells you how far each cell is from the starting cell. This is useful for problems like "shortest path in a grid."

**For the strict version of "search a 2D matrix" (LC 74)**, where the matrix is fully sorted (first element of each row is greater than the last element of the previous row), you can treat the entire matrix as a flat sorted array and use binary search with index mapping: `row = mid / cols`, `col = mid % cols`. That gives O(log(rows * cols)) time.

## Practice Exercises

1. **LC 74 — Search a 2D Matrix.** You are given a matrix where each row is sorted and the first integer of each row is greater than the last integer of the previous row. Write a function that returns `true` if a target value exists in the matrix. Use binary search by treating the matrix as a flat sorted array. Map the 1D index `mid` to 2D coordinates with `row = mid / cols` and `col = mid % cols`.

2. **LC 240 — Search a 2D Matrix II.** Each row is sorted left-to-right and each column is sorted top-to-bottom, but rows do NOT continue from the previous row. Implement the staircase search from this tutorial. Verify that your solution runs in O(rows + cols) time by testing it on a large matrix.

3. **LC 200 — Number of Islands.** Given a grid of `'1'`s and `'0'`s, count the number of islands. Implement it twice: once with DFS and once with BFS. Compare the behavior on a 100x100 grid that is entirely land — does the DFS version hit a stack overflow? Does BFS handle it?

4. **LC 733 — Flood Fill.** Given an image represented as a 2D array of integers, a starting pixel `(sr, sc)`, and a new color, perform a flood fill. Make sure your solution handles the edge case where the starting pixel already has the new color. Then extend your solution to support 8-directional fill (including diagonals).
