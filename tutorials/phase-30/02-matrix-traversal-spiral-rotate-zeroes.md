---
id: matrix-traversal-spiral-rotate-zeroes
phase: 30
phase_title: Interval and Matrix Patterns
sequence: 2
title: Matrix Traversal — Spiral, Rotate, Zeroes
hints:
  - For spiral order, maintain four boundaries (top, bottom, left, right) and shrink them inward after each pass
  - Rotating 90 degrees clockwise is transpose (swap rows and columns) then reverse each row
  - For set matrix zeroes, use the first row and first column as markers to avoid extra space
---

## Description

A **matrix** is just a 2D array — rows and columns of values arranged in a grid. You have worked with 2D arrays before, but now we are going to learn three classic *patterns* that come up again and again in interviews and real problems. Each one teaches you a different way to think about navigating and transforming a grid.

### Problem 1: Spiral Order Traversal

Imagine you are reading a book page that has been arranged in a grid. Instead of reading left-to-right, top-to-bottom, you start at the top-left corner and trace a spiral: go right along the top row, then down the right column, then left along the bottom row, then up the left column, and keep spiraling inward until you have visited every cell.

```
Given a 3x4 matrix:

 1   2   3   4
 5   6   7   8
 9  10  11  12

Spiral order: 1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7
```

The trick is to maintain four boundaries — **top**, **bottom**, **left**, **right** — that define the remaining unvisited rectangle. After you traverse one edge of the spiral, you shrink the corresponding boundary inward.

### Problem 2: Rotate Matrix 90 Degrees

Given an N x N matrix, rotate it 90 degrees clockwise **in place** (no extra matrix). This sounds hard, but there is a beautiful two-step shortcut:

1. **Transpose** the matrix — swap `matrix[i][j]` with `matrix[j][i]` for every pair above the diagonal.
2. **Reverse each row** — flip every row left-to-right.

That is it. Two simple operations and the matrix is rotated.

```
Original:       After transpose:   After reversing rows:
1  2  3         1  4  7            7  4  1
4  5  6   -->   2  5  8    -->     8  5  2
7  8  9         3  6  9            9  6  3
```

### Problem 3: Set Matrix Zeroes

Given a matrix, if any cell contains a `0`, set its **entire row** and **entire column** to `0`. The naive approach uses extra arrays to record which rows and columns need zeroing. The clever approach uses the matrix's own first row and first column as markers, achieving O(1) extra space.

Whenever you see a problem that says "traverse a matrix in a spiral or zigzag", "rotate a matrix in place", or "mark and propagate based on cell values", you are dealing with one of these patterns.

## Pseudocode

### Spiral Order Traversal

```
FUNCTION spiralOrder(matrix)
    SET result ← empty list
    IF matrix is empty
        RETURN result

    SET top ← 0
    SET bottom ← number of rows - 1
    SET left ← 0
    SET right ← number of columns - 1

    WHILE top <= bottom AND left <= right
        // Traverse right along top row
        FOR col ← left TO right
            APPEND matrix[top][col] TO result
        SET top ← top + 1

        // Traverse down along right column
        FOR row ← top TO bottom
            APPEND matrix[row][right] TO result
        SET right ← right - 1

        // Traverse left along bottom row (if rows remain)
        IF top <= bottom
            FOR col ← right DOWNTO left
                APPEND matrix[bottom][col] TO result
            SET bottom ← bottom - 1

        // Traverse up along left column (if columns remain)
        IF left <= right
            FOR row ← bottom DOWNTO top
                APPEND matrix[row][left] TO result
            SET left ← left + 1

    RETURN result
```

### Rotate 90 Degrees Clockwise

```
FUNCTION rotate90(matrix)
    SET n ← number of rows

    // Step 1: Transpose
    FOR i ← 0 TO n - 1
        FOR j ← i + 1 TO n - 1
            SWAP matrix[i][j] WITH matrix[j][i]

    // Step 2: Reverse each row
    FOR i ← 0 TO n - 1
        SET left ← 0
        SET right ← n - 1
        WHILE left < right
            SWAP matrix[i][left] WITH matrix[i][right]
            SET left ← left + 1
            SET right ← right - 1
```

### Set Matrix Zeroes

```
FUNCTION setZeroes(matrix)
    SET rows ← number of rows
    SET cols ← number of columns
    SET firstRowZero ← false
    SET firstColZero ← false

    // Check if first row has any zero
    FOR col ← 0 TO cols - 1
        IF matrix[0][col] = 0
            SET firstRowZero ← true

    // Check if first column has any zero
    FOR row ← 0 TO rows - 1
        IF matrix[row][0] = 0
            SET firstColZero ← true

    // Use first row and column as markers
    FOR row ← 1 TO rows - 1
        FOR col ← 1 TO cols - 1
            IF matrix[row][col] = 0
                SET matrix[row][0] ← 0
                SET matrix[0][col] ← 0

    // Zero out cells based on markers
    FOR row ← 1 TO rows - 1
        FOR col ← 1 TO cols - 1
            IF matrix[row][0] = 0 OR matrix[0][col] = 0
                SET matrix[row][col] ← 0

    // Zero out first row if needed
    IF firstRowZero
        FOR col ← 0 TO cols - 1
            SET matrix[0][col] ← 0

    // Zero out first column if needed
    IF firstColZero
        FOR row ← 0 TO rows - 1
            SET matrix[row][0] ← 0
```

## JavaScript Implementation

```javascript
// ============================================================
// Problem 1: Spiral Order Traversal
// ============================================================
function spiralOrder(matrix) {
    const result = [];
    if (matrix.length === 0) return result;

    let top = 0;
    let bottom = matrix.length - 1;
    let left = 0;
    let right = matrix[0].length - 1;

    while (top <= bottom && left <= right) {
        // Traverse right along the top boundary
        for (let col = left; col <= right; col++) {
            result.push(matrix[top][col]);
        }
        top++;

        // Traverse down along the right boundary
        for (let row = top; row <= bottom; row++) {
            result.push(matrix[row][right]);
        }
        right--;

        // Traverse left along the bottom boundary (check top <= bottom)
        if (top <= bottom) {
            for (let col = right; col >= left; col--) {
                result.push(matrix[bottom][col]);
            }
            bottom--;
        }

        // Traverse up along the left boundary (check left <= right)
        if (left <= right) {
            for (let row = bottom; row >= top; row--) {
                result.push(matrix[row][left]);
            }
            left++;
        }
    }

    return result;
}

// ============================================================
// Problem 2: Rotate 90 Degrees Clockwise (in place)
// ============================================================
function rotate90(matrix) {
    const n = matrix.length;

    // Step 1: Transpose — swap matrix[i][j] with matrix[j][i]
    for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
            const temp = matrix[i][j];
            matrix[i][j] = matrix[j][i];
            matrix[j][i] = temp;
        }
    }

    // Step 2: Reverse each row
    for (let i = 0; i < n; i++) {
        matrix[i].reverse();
    }
}

// ============================================================
// Problem 3: Set Matrix Zeroes (O(1) extra space)
// ============================================================
function setZeroes(matrix) {
    const rows = matrix.length;
    const cols = matrix[0].length;
    let firstRowZero = false;
    let firstColZero = false;

    // Check if first row contains a zero
    for (let col = 0; col < cols; col++) {
        if (matrix[0][col] === 0) {
            firstRowZero = true;
            break;
        }
    }

    // Check if first column contains a zero
    for (let row = 0; row < rows; row++) {
        if (matrix[row][0] === 0) {
            firstColZero = true;
            break;
        }
    }

    // Mark zeroes in first row and first column
    for (let row = 1; row < rows; row++) {
        for (let col = 1; col < cols; col++) {
            if (matrix[row][col] === 0) {
                matrix[row][0] = 0;   // mark this row
                matrix[0][col] = 0;   // mark this column
            }
        }
    }

    // Zero out cells based on the markers
    for (let row = 1; row < rows; row++) {
        for (let col = 1; col < cols; col++) {
            if (matrix[row][0] === 0 || matrix[0][col] === 0) {
                matrix[row][col] = 0;
            }
        }
    }

    // Zero out the first row if needed
    if (firstRowZero) {
        for (let col = 0; col < cols; col++) {
            matrix[0][col] = 0;
        }
    }

    // Zero out the first column if needed
    if (firstColZero) {
        for (let row = 0; row < rows; row++) {
            matrix[row][0] = 0;
        }
    }
}

// Helper: print a matrix nicely
function printMatrix(label, matrix) {
    console.log(label);
    for (const row of matrix) {
        console.log("  " + row.map(v => String(v).padStart(3)).join(""));
    }
}

// ---- Test Spiral Order ----
const spiral = [
    [1,  2,  3,  4],
    [5,  6,  7,  8],
    [9, 10, 11, 12]
];
console.log("Spiral order:", spiralOrder(spiral));

// ---- Test Rotate 90 ----
const rotateMe = [
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 9]
];
rotate90(rotateMe);
printMatrix("After 90° rotation:", rotateMe);

// ---- Test Set Zeroes ----
const zeroMe = [
    [1, 1, 1],
    [1, 0, 1],
    [1, 1, 1]
];
setZeroes(zeroMe);
printMatrix("After set zeroes:", zeroMe);

// Expected output:
// Spiral order: [ 1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7 ]
// After 90° rotation:
//     7  4  1
//     8  5  2
//     9  6  3
// After set zeroes:
//     1  0  1
//     0  0  0
//     1  0  1
```

## C99 Implementation

```c
#include <stdio.h>

#define MAX_ROWS 10
#define MAX_COLS 10

/* ============================================================
   Problem 1: Spiral Order Traversal
   ============================================================ */
int spiralOrder(int matrix[MAX_ROWS][MAX_COLS], int rows, int cols,
                int result[], int *resultSize) {
    int top = 0, bottom = rows - 1;
    int left = 0, right = cols - 1;
    *resultSize = 0;

    while (top <= bottom && left <= right) {
        /* Traverse right along top row */
        for (int col = left; col <= right; col++) {
            result[(*resultSize)++] = matrix[top][col];
        }
        top++;

        /* Traverse down along right column */
        for (int row = top; row <= bottom; row++) {
            result[(*resultSize)++] = matrix[row][right];
        }
        right--;

        /* Traverse left along bottom row */
        if (top <= bottom) {
            for (int col = right; col >= left; col--) {
                result[(*resultSize)++] = matrix[bottom][col];
            }
            bottom--;
        }

        /* Traverse up along left column */
        if (left <= right) {
            for (int row = bottom; row >= top; row--) {
                result[(*resultSize)++] = matrix[row][left];
            }
            left++;
        }
    }

    return *resultSize;
}

/* ============================================================
   Problem 2: Rotate 90 Degrees Clockwise (in place, N x N)
   ============================================================ */
void rotate90(int matrix[MAX_ROWS][MAX_COLS], int n) {
    /* Step 1: Transpose */
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            int temp = matrix[i][j];
            matrix[i][j] = matrix[j][i];
            matrix[j][i] = temp;
        }
    }

    /* Step 2: Reverse each row */
    for (int i = 0; i < n; i++) {
        int left = 0, right = n - 1;
        while (left < right) {
            int temp = matrix[i][left];
            matrix[i][left] = matrix[i][right];
            matrix[i][right] = temp;
            left++;
            right--;
        }
    }
}

/* ============================================================
   Problem 3: Set Matrix Zeroes (O(1) extra space)
   ============================================================ */
void setZeroes(int matrix[MAX_ROWS][MAX_COLS], int rows, int cols) {
    int firstRowZero = 0;
    int firstColZero = 0;

    /* Check if first row has any zero */
    for (int col = 0; col < cols; col++) {
        if (matrix[0][col] == 0) {
            firstRowZero = 1;
            break;
        }
    }

    /* Check if first column has any zero */
    for (int row = 0; row < rows; row++) {
        if (matrix[row][0] == 0) {
            firstColZero = 1;
            break;
        }
    }

    /* Use first row and column as markers */
    for (int row = 1; row < rows; row++) {
        for (int col = 1; col < cols; col++) {
            if (matrix[row][col] == 0) {
                matrix[row][0] = 0;
                matrix[0][col] = 0;
            }
        }
    }

    /* Zero out based on markers */
    for (int row = 1; row < rows; row++) {
        for (int col = 1; col < cols; col++) {
            if (matrix[row][0] == 0 || matrix[0][col] == 0) {
                matrix[row][col] = 0;
            }
        }
    }

    /* Zero out first row if needed */
    if (firstRowZero) {
        for (int col = 0; col < cols; col++) {
            matrix[0][col] = 0;
        }
    }

    /* Zero out first column if needed */
    if (firstColZero) {
        for (int row = 0; row < rows; row++) {
            matrix[row][0] = 0;
        }
    }
}

/* Helper: print a matrix */
void printMatrix(const char *label, int matrix[MAX_ROWS][MAX_COLS],
                 int rows, int cols) {
    printf("%s\n", label);
    for (int i = 0; i < rows; i++) {
        printf("  ");
        for (int j = 0; j < cols; j++) {
            printf("%3d", matrix[i][j]);
        }
        printf("\n");
    }
}

int main(void) {
    /* ---- Test Spiral Order ---- */
    int spiral[MAX_ROWS][MAX_COLS] = {
        { 1,  2,  3,  4},
        { 5,  6,  7,  8},
        { 9, 10, 11, 12}
    };
    int result[MAX_ROWS * MAX_COLS];
    int resultSize;

    spiralOrder(spiral, 3, 4, result, &resultSize);
    printf("Spiral order: ");
    for (int i = 0; i < resultSize; i++) {
        printf("%d%s", result[i], i < resultSize - 1 ? ", " : "");
    }
    printf("\n");

    /* ---- Test Rotate 90 ---- */
    int rotateMe[MAX_ROWS][MAX_COLS] = {
        {1, 2, 3},
        {4, 5, 6},
        {7, 8, 9}
    };
    rotate90(rotateMe, 3);
    printMatrix("After 90 degree rotation:", rotateMe, 3, 3);

    /* ---- Test Set Zeroes ---- */
    int zeroMe[MAX_ROWS][MAX_COLS] = {
        {1, 1, 1},
        {1, 0, 1},
        {1, 1, 1}
    };
    setZeroes(zeroMe, 3, 3);
    printMatrix("After set zeroes:", zeroMe, 3, 3);

    return 0;
}

/* Expected output:
   Spiral order: 1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7
   After 90 degree rotation:
       7  4  1
       8  5  2
       9  6  3
   After set zeroes:
       1  0  1
       0  0  0
       1  0  1
*/
```

## Explanation

### Spiral Order — Walking the Boundaries

The key insight is that a spiral traversal is really four straight-line traversals repeated in a shrinking rectangle. Here is how the boundaries move on our 3x4 example:

```
Pass 1:  top=0, bottom=2, left=0, right=3

  -->  -->  -->  -->     (right along top row, then top++)
                  |
                  v      (down along right col, then right--)
                  |
  <--  <--  <--  <--     (left along bottom row, then bottom--)
  |
  ^                      (up along left col, then left++)

Pass 2:  top=1, bottom=1, left=1, right=2

   6  -->  7             (right along top row, top++ makes top > bottom)

Done — all 12 elements collected.
```

After each directional sweep, we shrink the corresponding boundary. The `IF top <= bottom` and `IF left <= right` checks prevent us from double-counting rows or columns when the remaining rectangle collapses into a single row or column.

**Time complexity:** O(m * n) where m is rows and n is columns — we visit every cell exactly once.

**Space complexity:** O(1) extra space (the output array does not count as extra).

### Rotate 90 Degrees — Transpose Then Reverse

Why does transpose + reverse-rows give us a 90-degree clockwise rotation? Let us trace a single element.

```
Original position: matrix[i][j]

After transpose:   matrix[j][i]    (row and column swap)

After reversing row j:
    matrix[j][n - 1 - i]          (position i within the row flips)
```

The final position `[j][n - 1 - i]` is exactly where element `[i][j]` ends up after a 90-degree clockwise rotation. You can verify: the top-left corner `[0][0]` goes to `[0][n-1]` (top-right), which is correct.

For counter-clockwise rotation, you would reverse each row *first*, then transpose — or equivalently, transpose then reverse each *column*.

**Time complexity:** O(n^2) — we touch every element a constant number of times.

**Space complexity:** O(1) — everything is done in place with swaps.

### Set Matrix Zeroes — The First Row/Column Trick

The brute-force approach allocates boolean arrays `zeroRows[m]` and `zeroCols[n]` to record which rows and columns should be zeroed. That is O(m + n) extra space.

The clever trick: the first row and first column of the matrix *already exist*. We can repurpose them as our marker arrays. Here is the process:

```
Step 1: Record whether row 0 or col 0 originally contain any zero
        (we need this because we are about to overwrite them)

Step 2: Scan the inner matrix (rows 1..m-1, cols 1..n-1).
        If matrix[r][c] = 0, set matrix[r][0] = 0 and matrix[0][c] = 0

Step 3: Scan the inner matrix again.
        If matrix[r][0] = 0 OR matrix[0][c] = 0, set matrix[r][c] = 0

Step 4: If row 0 originally had a zero, zero out the entire first row.
        If col 0 originally had a zero, zero out the entire first column.
```

The order matters. We must zero the inner matrix *before* zeroing the first row/column, otherwise the markers get destroyed too early.

**Time complexity:** O(m * n) — two full scans of the matrix.

**Space complexity:** O(1) — only two boolean variables (`firstRowZero`, `firstColZero`).

## Caution

**Spiral boundary off-by-one errors.** The most common bug is forgetting to check `IF top <= bottom` before the left-traversal and `IF left <= right` before the up-traversal. Without these checks, a matrix that collapses into a single row or single column will have elements counted twice. Always test your spiral code on a 1-row matrix, a 1-column matrix, and a 1x1 matrix.

**Transpose order matters for rotation direction.** Transpose then reverse rows gives clockwise rotation. If you reverse rows then transpose, you get counter-clockwise rotation. Mixing up the order gives you a mirror image instead of a rotation, which is a subtle and frustrating bug.

**Transposing the full matrix instead of the upper triangle.** When transposing, only iterate where `j > i`. If you swap `matrix[i][j]` with `matrix[j][i]` for *all* pairs including `i > j`, you swap everything twice and end up back where you started.

**Set zeroes: scanning and marking in the same pass.** If you mark `matrix[row][0] = 0` and then immediately use that marker to zero out other cells in the same scan, you will zero out cells that should not be zero. The marking pass and the zeroing pass must be separate loops.

**Set zeroes: zeroing the first row/column too early.** If you zero out the first row before processing the inner matrix, every column marker becomes 0, and you end up zeroing the entire matrix. Always handle the first row and first column *last*.

## Tips

**These problems are self-contained but build matrix intuition.** When you reach Phase 35 (dynamic programming on grids), you will navigate matrices the same way — row by row, column by column, or diagonally. The boundary-tracking technique from spiral order shows up whenever you need to process a matrix layer by layer.

**Rotation generalizes.** Rotating by 180 degrees is just two 90-degree rotations (or equivalently, reverse each row then reverse each column). Rotating by 270 degrees clockwise is the same as rotating 90 degrees counter-clockwise.

**Test with small and edge-case matrices.** Always test with a 1x1 matrix, a single-row matrix, a single-column matrix, and a square matrix. Most bugs in matrix code only appear at the boundaries.

**Spiral order works on non-square matrices.** The rotate-90 algorithm requires a square matrix (N x N) because an M x N matrix rotated 90 degrees becomes N x M, which cannot be done in place. Spiral order handles any shape.

**Drawing the matrix on paper is the single best debugging tool.** When you are stuck, draw the grid, number the cells, and trace through your algorithm by hand. Circle each cell as you visit it. This makes off-by-one errors visible immediately.

## Practice Exercises

**Exercise 1 — Spiral Matrix (LeetCode 54).** Given an `m x n` matrix, return all elements in spiral order. Implement the boundary-shrinking approach. Test it on a 1x1 matrix, a 4x1 matrix (single column), and a 1x5 matrix (single row).

**Exercise 2 — Rotate Image (LeetCode 48).** Given an `n x n` 2D matrix representing an image, rotate it 90 degrees clockwise in place. Then as a bonus, write a version that rotates counter-clockwise. Verify by rotating clockwise four times and checking that you get the original matrix back.

**Exercise 3 — Set Matrix Zeroes (LeetCode 73).** Given an `m x n` integer matrix, if an element is 0, set its entire row and column to 0. Do it in place using the first-row/first-column marker technique with O(1) extra space. Test on a matrix where the zero is in the first row, in the first column, and in both.
