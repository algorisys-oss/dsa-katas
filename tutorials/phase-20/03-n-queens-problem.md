---
id: n-queens
phase: 20
phase_title: Backtracking
sequence: 3
title: N-Queens Problem
hints:
  - Place one queen per row and track which columns and diagonals are attacked — this reduces the search space from O(n^n) to much less through constraint propagation
  - Two queens share a diagonal if |row1 - row2| = |col1 - col2| — track diagonals using (row - col) and (row + col)
---

## Description

The N-Queens problem is the most famous backtracking problem in computer science. Place N queens on an N×N chessboard so that no two queens attack each other.

A queen attacks along its row, column, and both diagonals. So no two queens can share the same row, column, or diagonal.

```
One solution for N=4:          Another solution:
  . Q . .                       . . Q .
  . . . Q                       Q . . .
  Q . . .                       . . . Q
  . . Q .                       . Q . .
```

For N=1: 1 solution. For N=2 and N=3: 0 solutions (impossible). For N=4: 2 solutions. For N=8: 92 solutions.

### The approach

Since no two queens can share a row, we place exactly one queen per row. For each row, we try each column. Before placing, we check if the column and both diagonals are free.

**Diagonal tracking trick:**
- Cells on the same "down-left" diagonal share the same value of `row - col`
- Cells on the same "down-right" diagonal share the same value of `row + col`

```
row - col:              row + col:
 0  -1  -2  -3          0   1   2   3
 1   0  -1  -2          1   2   3   4
 2   1   0  -1          2   3   4   5
 3   2   1   0          3   4   5   6
```

So we track three sets: `usedCols`, `usedDiag1` (row-col), `usedDiag2` (row+col).

## Pseudocode

```
FUNCTION solveNQueens(n):
    solutions = []
    board = EMPTY n×n grid
    usedCols = SET
    usedDiag1 = SET  // row - col
    usedDiag2 = SET  // row + col

    FUNCTION backtrack(row):
        IF row = n:
            RECORD board as a solution
            RETURN

        FOR col ← 0 TO n - 1:
            IF col IN usedCols: CONTINUE
            IF (row - col) IN usedDiag1: CONTINUE
            IF (row + col) IN usedDiag2: CONTINUE

            // Place queen
            board[row][col] = 'Q'
            ADD col TO usedCols
            ADD (row - col) TO usedDiag1
            ADD (row + col) TO usedDiag2

            backtrack(row + 1)

            // Remove queen
            board[row][col] = '.'
            REMOVE col FROM usedCols
            REMOVE (row - col) FROM usedDiag1
            REMOVE (row + col) FROM usedDiag2

    backtrack(0)
    RETURN solutions
```

## JavaScript implementation

```javascript
// --- N-Queens solver ---

function solveNQueens(n) {
    const solutions = [];
    const queens = new Array(n).fill(-1);  // queens[row] = col
    const usedCols = new Set();
    const usedDiag1 = new Set();  // row - col
    const usedDiag2 = new Set();  // row + col

    function backtrack(row) {
        if (row === n) {
            // Record solution
            solutions.push([...queens]);
            return;
        }

        for (let col = 0; col < n; col++) {
            if (usedCols.has(col)) continue;
            if (usedDiag1.has(row - col)) continue;
            if (usedDiag2.has(row + col)) continue;

            // Place queen
            queens[row] = col;
            usedCols.add(col);
            usedDiag1.add(row - col);
            usedDiag2.add(row + col);

            backtrack(row + 1);

            // Remove queen
            queens[row] = -1;
            usedCols.delete(col);
            usedDiag1.delete(row - col);
            usedDiag2.delete(row + col);
        }
    }

    backtrack(0);
    return solutions;
}

// --- Board printer ---

function printBoard(queens) {
    const n = queens.length;
    for (let r = 0; r < n; r++) {
        let row = "  ";
        for (let c = 0; c < n; c++) {
            row += queens[r] === c ? "Q " : ". ";
        }
        console.log(row);
    }
}

// === Demonstrations ===

// Demo 1: N=4
console.log("=== N-Queens: N=4 ===\n");
const solutions4 = solveNQueens(4);
console.log(`${solutions4.length} solutions:\n`);
for (let i = 0; i < solutions4.length; i++) {
    console.log(`Solution ${i + 1}:`);
    printBoard(solutions4[i]);
    console.log();
}

// Demo 2: N=8
console.log("=== N-Queens: N=8 ===\n");
const solutions8 = solveNQueens(8);
console.log(`${solutions8.length} solutions found`);
console.log("\nFirst solution:");
printBoard(solutions8[0]);
console.log("\nLast solution:");
printBoard(solutions8[solutions8.length - 1]);

// Demo 3: Solution count for various N
console.log("\n=== Solution counts ===\n");
for (let n = 1; n <= 12; n++) {
    const start = performance.now();
    const count = solveNQueens(n).length;
    const elapsed = performance.now() - start;
    console.log(`N=${String(n).padStart(2)}: ${String(count).padStart(6)} solutions ` +
                `(${elapsed.toFixed(1)}ms)`);
}

// Demo 4: Step-by-step trace for N=4
console.log("\n=== Step-by-step trace for N=4 ===\n");

function solveNQueensTrace(n) {
    const queens = new Array(n).fill(-1);
    const usedCols = new Set();
    const usedDiag1 = new Set();
    const usedDiag2 = new Set();
    let solutionCount = 0;

    function backtrack(row, depth) {
        const indent = "  ".repeat(depth);
        if (row === n) {
            solutionCount++;
            console.log(`${indent}✓ Solution ${solutionCount}! Queens at cols: [${queens.join(", ")}]`);
            return;
        }

        for (let col = 0; col < n; col++) {
            if (usedCols.has(col)) {
                console.log(`${indent}Row ${row}, Col ${col}: ✗ column taken`);
                continue;
            }
            if (usedDiag1.has(row - col)) {
                console.log(`${indent}Row ${row}, Col ${col}: ✗ diagonal \\ taken`);
                continue;
            }
            if (usedDiag2.has(row + col)) {
                console.log(`${indent}Row ${row}, Col ${col}: ✗ diagonal / taken`);
                continue;
            }

            console.log(`${indent}Row ${row}, Col ${col}: ✓ place queen`);
            queens[row] = col;
            usedCols.add(col);
            usedDiag1.add(row - col);
            usedDiag2.add(row + col);

            backtrack(row + 1, depth + 1);

            queens[row] = -1;
            usedCols.delete(col);
            usedDiag1.delete(row - col);
            usedDiag2.delete(row + col);
        }
    }

    backtrack(0, 0);
    return solutionCount;
}

solveNQueensTrace(4);

// Demo 5: Counting nodes explored (pruning effectiveness)
console.log("\n=== Pruning effectiveness ===\n");

function countExplored(n) {
    let explored = 0;
    let pruned = 0;
    const usedCols = new Set();
    const usedDiag1 = new Set();
    const usedDiag2 = new Set();

    function backtrack(row) {
        if (row === n) return;

        for (let col = 0; col < n; col++) {
            explored++;
            if (usedCols.has(col) || usedDiag1.has(row - col) || usedDiag2.has(row + col)) {
                pruned++;
                continue;
            }

            usedCols.add(col);
            usedDiag1.add(row - col);
            usedDiag2.add(row + col);
            backtrack(row + 1);
            usedCols.delete(col);
            usedDiag1.delete(row - col);
            usedDiag2.delete(row + col);
        }
    }

    backtrack(0);
    const bruteForce = Math.pow(n, n);
    return { explored, pruned, bruteForce };
}

for (let n = 4; n <= 10; n++) {
    const stats = countExplored(n);
    const ratio = (stats.explored / stats.bruteForce * 100).toFixed(2);
    console.log(`N=${String(n).padStart(2)}: explored=${String(stats.explored).padStart(8)}, ` +
                `brute force=${String(stats.bruteForce).padStart(12)}, ` +
                `explored only ${ratio}%`);
}
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>
#include <time.h>

#define MAX_N 15

int queens[MAX_N];
bool used_cols[MAX_N];
bool used_diag1[2 * MAX_N];  /* row - col + N (shifted to be non-negative) */
bool used_diag2[2 * MAX_N];  /* row + col */
int solution_count;
int N;

void print_board(void) {
    for (int r = 0; r < N; r++) {
        printf("  ");
        for (int c = 0; c < N; c++) {
            printf("%c ", queens[r] == c ? 'Q' : '.');
        }
        printf("\n");
    }
}

void solve(int row) {
    if (row == N) {
        solution_count++;
        if (N <= 8 && solution_count <= 2) {
            printf("Solution %d:\n", solution_count);
            print_board();
            printf("\n");
        }
        return;
    }

    for (int col = 0; col < N; col++) {
        if (used_cols[col]) continue;
        if (used_diag1[row - col + N]) continue;
        if (used_diag2[row + col]) continue;

        queens[row] = col;
        used_cols[col] = true;
        used_diag1[row - col + N] = true;
        used_diag2[row + col] = true;

        solve(row + 1);

        queens[row] = -1;
        used_cols[col] = false;
        used_diag1[row - col + N] = false;
        used_diag2[row + col] = false;
    }
}

int main(void) {
    /* Solve for small N with board display */
    printf("=== N=4 ===\n\n");
    N = 4;
    solution_count = 0;
    for (int i = 0; i < N; i++) {
        used_cols[i] = false;
        queens[i] = -1;
    }
    for (int i = 0; i < 2 * N; i++) {
        used_diag1[i] = false;
        used_diag2[i] = false;
    }
    solve(0);
    printf("Total: %d solutions\n", solution_count);

    /* Solution counts */
    printf("\n=== Solution counts ===\n\n");
    for (N = 1; N <= 13; N++) {
        solution_count = 0;
        for (int i = 0; i < N; i++) used_cols[i] = false;
        for (int i = 0; i < 2 * N; i++) {
            used_diag1[i] = false;
            used_diag2[i] = false;
        }

        clock_t start = clock();
        solve(0);
        double elapsed = (double)(clock() - start) / CLOCKS_PER_SEC * 1000;

        printf("N=%2d: %6d solutions (%.1f ms)\n",
               N, solution_count, elapsed);
    }

    return 0;
}
```

## Explanation

### Why one queen per row?

Since no two queens can share a row, we know exactly one queen goes in each row. This reduces the problem from "place N queens on N² cells" to "for each row, choose a column." The search space drops from C(N², N) to N^N, and with column/diagonal pruning, much further.

### Diagonal tracking explained

Two cells (r1, c1) and (r2, c2) are on the same diagonal if:
- **Same `\` diagonal:** r1 - c1 = r2 - c2
- **Same `/` diagonal:** r1 + c1 = r2 + c2

So we maintain two sets: one for `row - col` values and one for `row + col` values. Before placing a queen at (row, col), we check all three constraints in O(1).

```
Board positions with row - col = 1:     Board positions with row + col = 3:
  .  .  .  .                              .  .  .  Q
  Q  .  .  .                              .  .  Q  .
  .  Q  .  .                              .  Q  .  .
  .  .  Q  .                              Q  .  .  .
  These are on the same \ diagonal        These are on the same / diagonal
```

### Pruning effectiveness

For N=10, brute force would check 10^10 = 10 billion placements. With backtracking and constraint checking, we explore only about 350,000 — a reduction of 99.997%. The earlier we detect a conflict (at row 2 instead of row 9), the more subtrees we prune.

### N-Queens solution counts

| N | Solutions | Nodes explored |
|---|-----------|---------------|
| 4 | 2 | ~60 |
| 8 | 92 | ~16,000 |
| 10 | 724 | ~350,000 |
| 12 | 14,200 | ~12,000,000 |
| 14 | 365,596 | ~500,000,000 |

The growth is steep but far less than brute force. For N > 15, specialized algorithms and symmetry reduction are needed.

## Caution

- **In C, `row - col` can be negative.** The diagonal index `row - col` ranges from -(N-1) to +(N-1). Add N to shift it to a non-negative range [1, 2N-1] for array indexing.
- **Don't check the placed queen's own row.** Since we place one queen per row and advance to the next row, row conflicts are impossible by construction.
- **The trace gets very long for N > 5.** Only use tracing for small inputs to understand the algorithm.
- **Symmetry:** Many N-Queens solutions are rotations or reflections of each other. The 92 solutions for N=8 reduce to 12 fundamental solutions.

## Tips

- N-Queens is a classic interview question, but interviewers usually ask for one solution (not all). You can return immediately when the first solution is found.
- The constraint-tracking technique (sets for columns and diagonals) generalizes to any placement problem with row/column/diagonal constraints.
- This same approach works for placing N non-attacking rooks (only column conflicts) or N non-attacking bishops (only diagonal conflicts).

## Practice exercises

1. **N-Queens count only:** Modify the algorithm to only count solutions (don't store boards). How large can N be before it takes more than 10 seconds?

2. **N-Queens with obstacles:** Given an N×N board where some cells are blocked, find all valid queen placements on the remaining cells. A blocked cell cannot have a queen but doesn't block attacks.

3. **N-Rooks:** Place N non-attacking rooks on an N×N board. How many solutions exist? What pattern do you see? (Hint: rooks only attack along rows and columns, not diagonals.)
