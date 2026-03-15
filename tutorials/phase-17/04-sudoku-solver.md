---
id: sudoku-solver
phase: 17
phase_title: Backtracking
sequence: 4
title: Sudoku Solver
hints:
  - A Sudoku solver finds the first empty cell, tries digits 1-9, prunes invalid choices by checking row/column/box constraints, and backtracks when stuck
  - Tracking used digits per row, column, and 3×3 box with sets or bitmasks makes validation O(1) instead of scanning
---

## Description

Sudoku is a perfect application of backtracking. A 9×9 grid must be filled with digits 1-9 such that:
1. Each **row** contains digits 1-9 exactly once
2. Each **column** contains digits 1-9 exactly once
3. Each **3×3 box** contains digits 1-9 exactly once

```
Given puzzle:              Solution:
5 3 . | . 7 . | . . .     5 3 4 | 6 7 8 | 9 1 2
6 . . | 1 9 5 | . . .     6 7 2 | 1 9 5 | 3 4 8
. 9 8 | . . . | . 6 .     1 9 8 | 3 4 2 | 5 6 7
------+-------+------     ------+-------+------
8 . . | . 6 . | . . 3     8 5 9 | 7 6 1 | 4 2 3
4 . . | 8 . 3 | . . 1     4 2 6 | 8 5 3 | 7 9 1
7 . . | . 2 . | . . 6     7 1 3 | 9 2 4 | 8 5 6
------+-------+------     ------+-------+------
. 6 . | . . . | 2 8 .     9 6 1 | 5 3 7 | 2 8 4
. . . | 4 1 9 | . . 5     2 8 7 | 4 1 9 | 6 3 5
. . . | . 8 . | . 7 9     3 4 5 | 2 8 6 | 1 7 9
```

### The backtracking approach

1. Find the next empty cell
2. Try digits 1-9
3. For each digit, check if it's valid (not already in the row, column, or box)
4. If valid, place it and recursively solve the rest
5. If no digit works, backtrack (undo) and try a different digit in the previous cell

### Optimization: constraint tracking

Instead of scanning the row, column, and box every time we check a digit, we maintain three arrays of sets:
- `rowUsed[r]` — digits used in row r
- `colUsed[c]` — digits used in column c
- `boxUsed[b]` — digits used in box b (where b = 3×(r/3) + c/3)

This makes each check O(1) instead of O(9).

## Pseudocode

```
FUNCTION solveSudoku(board):
    // Initialize constraint sets from given numbers
    FOR each cell (r, c) WITH a digit d:
        ADD d TO rowUsed[r]
        ADD d TO colUsed[c]
        ADD d TO boxUsed[boxIndex(r, c)]

    RETURN backtrack(board, 0, 0)

FUNCTION backtrack(board, row, col):
    // Find next empty cell
    WHILE row < 9:
        IF board[row][col] = 0:
            BREAK
        col = col + 1
        IF col = 9: col = 0; row = row + 1

    IF row = 9:
        RETURN TRUE  // All cells filled — solved!

    box = 3 × (row / 3) + col / 3

    FOR digit ← 1 TO 9:
        IF digit IN rowUsed[row]: CONTINUE
        IF digit IN colUsed[col]: CONTINUE
        IF digit IN boxUsed[box]: CONTINUE

        // Place digit
        board[row][col] = digit
        ADD digit TO rowUsed[row], colUsed[col], boxUsed[box]

        IF backtrack(board, row, col + 1 < 9 ? col + 1 : 0, ...):
            RETURN TRUE

        // Remove digit (backtrack)
        board[row][col] = 0
        REMOVE digit FROM rowUsed[row], colUsed[col], boxUsed[box]

    RETURN FALSE  // No digit works — trigger backtracking
```

## JavaScript implementation

```javascript
function solveSudoku(board) {
    // Initialize constraint tracking
    const rowUsed = Array.from({ length: 9 }, () => new Set());
    const colUsed = Array.from({ length: 9 }, () => new Set());
    const boxUsed = Array.from({ length: 9 }, () => new Set());

    function boxIndex(r, c) {
        return Math.floor(r / 3) * 3 + Math.floor(c / 3);
    }

    // Record given numbers
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            if (board[r][c] !== 0) {
                const d = board[r][c];
                rowUsed[r].add(d);
                colUsed[c].add(d);
                boxUsed[boxIndex(r, c)].add(d);
            }
        }
    }

    let backtracks = 0;

    function backtrack(pos) {
        // Find next empty cell
        while (pos < 81 && board[Math.floor(pos / 9)][pos % 9] !== 0) {
            pos++;
        }
        if (pos === 81) return true;  // Solved!

        const r = Math.floor(pos / 9);
        const c = pos % 9;
        const b = boxIndex(r, c);

        for (let d = 1; d <= 9; d++) {
            if (rowUsed[r].has(d) || colUsed[c].has(d) || boxUsed[b].has(d)) {
                continue;  // Pruning
            }

            // Place digit
            board[r][c] = d;
            rowUsed[r].add(d);
            colUsed[c].add(d);
            boxUsed[b].add(d);

            if (backtrack(pos + 1)) return true;

            // Undo
            board[r][c] = 0;
            rowUsed[r].delete(d);
            colUsed[c].delete(d);
            boxUsed[b].delete(d);
            backtracks++;
        }

        return false;
    }

    const solved = backtrack(0);
    return { solved, backtracks };
}

// --- Board utilities ---

function printBoard(board) {
    for (let r = 0; r < 9; r++) {
        if (r % 3 === 0 && r > 0) console.log("  ------+-------+------");
        let row = "  ";
        for (let c = 0; c < 9; c++) {
            if (c % 3 === 0 && c > 0) row += "| ";
            row += (board[r][c] || ".") + " ";
        }
        console.log(row);
    }
}

function parseBoard(str) {
    const board = [];
    const chars = str.replace(/[^0-9.]/g, '');
    for (let r = 0; r < 9; r++) {
        const row = [];
        for (let c = 0; c < 9; c++) {
            const ch = chars[r * 9 + c];
            row.push(ch === '.' ? 0 : parseInt(ch));
        }
        board.push(row);
    }
    return board;
}

function copyBoard(board) {
    return board.map(row => [...row]);
}

// === Demonstrations ===

// Demo 1: Classic puzzle
console.log("=== Sudoku Solver ===\n");

const puzzle1 = parseBoard(
    "53..7...." +
    "6..195..." +
    ".98....6." +
    "8...6...3" +
    "4..8.3..1" +
    "7...2...6" +
    ".6....28." +
    "...419..5" +
    "....8..79"
);

console.log("Puzzle:");
printBoard(puzzle1);

const board1 = copyBoard(puzzle1);
const result1 = solveSudoku(board1);
console.log(`\nSolved: ${result1.solved} (${result1.backtracks} backtracks)`);
printBoard(board1);

// Demo 2: Hard puzzle (requires more backtracking)
console.log("\n=== Hard puzzle ===\n");

const puzzle2 = parseBoard(
    "..9748..." +
    "7........" +
    ".2.1.9..." +
    "..7...24." +
    ".64.1.59." +
    ".98...3.." +
    "...8.3.2." +
    "........6" +
    "...2759.."
);

console.log("Puzzle:");
printBoard(puzzle2);

const board2 = copyBoard(puzzle2);
const result2 = solveSudoku(board2);
console.log(`\nSolved: ${result2.solved} (${result2.backtracks} backtracks)`);
printBoard(board2);

// Demo 3: "World's hardest Sudoku"
console.log("\n=== World's hardest Sudoku (Arto Inkala) ===\n");

const puzzle3 = parseBoard(
    "8........" +
    "..36....." +
    ".7..9.2.." +
    ".5...7..." +
    "....457.." +
    "...1...3." +
    "..1....68" +
    "..85...1." +
    ".9....4.."
);

console.log("Puzzle:");
printBoard(puzzle3);

const board3 = copyBoard(puzzle3);
const start3 = performance.now();
const result3 = solveSudoku(board3);
const elapsed3 = performance.now() - start3;
console.log(`\nSolved: ${result3.solved} (${result3.backtracks} backtracks, ${elapsed3.toFixed(1)}ms)`);
printBoard(board3);

// Demo 4: Validation
console.log("\n=== Solution validation ===\n");

function isValidSolution(board) {
    // Check rows
    for (let r = 0; r < 9; r++) {
        const seen = new Set();
        for (let c = 0; c < 9; c++) {
            if (board[r][c] < 1 || board[r][c] > 9) return false;
            if (seen.has(board[r][c])) return false;
            seen.add(board[r][c]);
        }
    }
    // Check columns
    for (let c = 0; c < 9; c++) {
        const seen = new Set();
        for (let r = 0; r < 9; r++) {
            if (seen.has(board[r][c])) return false;
            seen.add(board[r][c]);
        }
    }
    // Check boxes
    for (let br = 0; br < 3; br++) {
        for (let bc = 0; bc < 3; bc++) {
            const seen = new Set();
            for (let r = br * 3; r < br * 3 + 3; r++) {
                for (let c = bc * 3; c < bc * 3 + 3; c++) {
                    if (seen.has(board[r][c])) return false;
                    seen.add(board[r][c]);
                }
            }
        }
    }
    return true;
}

console.log("Solution 1 valid:", isValidSolution(board1));
console.log("Solution 2 valid:", isValidSolution(board2));
console.log("Solution 3 valid:", isValidSolution(board3));

// Demo 5: Empty board — generate a complete Sudoku
console.log("\n=== Generate complete Sudoku ===\n");

function generateSudoku() {
    const board = Array.from({ length: 9 }, () => new Array(9).fill(0));

    // Shuffle digits for variety
    function shuffledDigits() {
        const d = [1, 2, 3, 4, 5, 6, 7, 8, 9];
        for (let i = 8; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [d[i], d[j]] = [d[j], d[i]];
        }
        return d;
    }

    const rowUsed = Array.from({ length: 9 }, () => new Set());
    const colUsed = Array.from({ length: 9 }, () => new Set());
    const boxUsed = Array.from({ length: 9 }, () => new Set());

    function boxIdx(r, c) { return Math.floor(r / 3) * 3 + Math.floor(c / 3); }

    function fill(pos) {
        if (pos === 81) return true;
        const r = Math.floor(pos / 9), c = pos % 9, b = boxIdx(r, c);

        for (const d of shuffledDigits()) {
            if (rowUsed[r].has(d) || colUsed[c].has(d) || boxUsed[b].has(d)) continue;

            board[r][c] = d;
            rowUsed[r].add(d); colUsed[c].add(d); boxUsed[b].add(d);
            if (fill(pos + 1)) return true;
            board[r][c] = 0;
            rowUsed[r].delete(d); colUsed[c].delete(d); boxUsed[b].delete(d);
        }
        return false;
    }

    fill(0);
    return board;
}

const generated = generateSudoku();
console.log("Generated complete board:");
printBoard(generated);
console.log("Valid:", isValidSolution(generated));
```

## C99 implementation

```c
#include <stdio.h>
#include <stdbool.h>
#include <string.h>
#include <time.h>

int board[9][9];
bool row_used[9][10];  /* row_used[r][d] = digit d used in row r */
bool col_used[9][10];
bool box_used[9][10];
int backtrack_count;

int box_index(int r, int c) {
    return (r / 3) * 3 + c / 3;
}

void init_constraints(void) {
    memset(row_used, false, sizeof(row_used));
    memset(col_used, false, sizeof(col_used));
    memset(box_used, false, sizeof(box_used));

    for (int r = 0; r < 9; r++) {
        for (int c = 0; c < 9; c++) {
            int d = board[r][c];
            if (d != 0) {
                row_used[r][d] = true;
                col_used[c][d] = true;
                box_used[box_index(r, c)][d] = true;
            }
        }
    }
}

bool solve(int pos) {
    /* Find next empty cell */
    while (pos < 81 && board[pos / 9][pos % 9] != 0) pos++;
    if (pos == 81) return true;

    int r = pos / 9, c = pos % 9;
    int b = box_index(r, c);

    for (int d = 1; d <= 9; d++) {
        if (row_used[r][d] || col_used[c][d] || box_used[b][d]) continue;

        board[r][c] = d;
        row_used[r][d] = col_used[c][d] = box_used[b][d] = true;

        if (solve(pos + 1)) return true;

        board[r][c] = 0;
        row_used[r][d] = col_used[c][d] = box_used[b][d] = false;
        backtrack_count++;
    }

    return false;
}

void print_board(void) {
    for (int r = 0; r < 9; r++) {
        if (r % 3 == 0 && r > 0) printf("  ------+-------+------\n");
        printf("  ");
        for (int c = 0; c < 9; c++) {
            if (c % 3 == 0 && c > 0) printf("| ");
            if (board[r][c] == 0) printf(". ");
            else printf("%d ", board[r][c]);
        }
        printf("\n");
    }
}

void load_puzzle(const char *str) {
    for (int i = 0; i < 81; i++) {
        board[i / 9][i % 9] = (str[i] == '.' || str[i] == '0') ? 0 : str[i] - '0';
    }
}

int main(void) {
    /* Classic puzzle */
    printf("=== Sudoku Solver ===\n\n");

    load_puzzle(
        "53..7...."
        "6..195..."
        ".98....6."
        "8...6...3"
        "4..8.3..1"
        "7...2...6"
        ".6....28."
        "...419..5"
        "....8..79"
    );

    printf("Puzzle:\n");
    print_board();

    init_constraints();
    backtrack_count = 0;

    clock_t start = clock();
    bool solved = solve(0);
    double elapsed = (double)(clock() - start) / CLOCKS_PER_SEC * 1000;

    printf("\nSolved: %s (%d backtracks, %.1f ms)\n",
           solved ? "yes" : "no", backtrack_count, elapsed);
    print_board();

    /* Hard puzzle */
    printf("\n=== Hard puzzle ===\n\n");

    load_puzzle(
        "8........"
        "..36....."
        ".7..9.2.."
        ".5...7..."
        "....457.."
        "...1...3."
        "..1....68"
        "..85...1."
        ".9....4.."
    );

    printf("Puzzle:\n");
    print_board();

    init_constraints();
    backtrack_count = 0;

    start = clock();
    solved = solve(0);
    elapsed = (double)(clock() - start) / CLOCKS_PER_SEC * 1000;

    printf("\nSolved: %s (%d backtracks, %.1f ms)\n",
           solved ? "yes" : "no", backtrack_count, elapsed);
    print_board();

    return 0;
}
```

## Explanation

### How the solver works on a concrete cell

```
Given puzzle has board[0][2] = 0 (empty)

Row 0 already has: 5, 3          → can't use 5, 3
Col 2 already has: 9             → can't use 9
Box 0 (top-left 3×3) has: 5,3,6,9,8  → can't use 5,3,6,9,8

Available digits: {1, 2, 4, 7}

Try 1: place 1, move to next empty cell, continue solving...
  If stuck later: undo 1, try 2
  If 2 also fails: try 4, then 7
  If all fail: backtrack to previous cell
```

### Backtracking cascade

When no digit works for a cell, the solver returns `false`, which causes the previous cell to undo its choice and try the next digit. This cascade can propagate several cells back before finding a valid path forward.

```
Cell (2,0): try 1 → solve rest... fail!
            try 2 → solve rest... fail!
            try 3 → solve rest... fail!
            ...
            no digit works → return false

Cell (1,1): was set to 7, now try 8 instead
            try 8 → cell (2,0) now has different constraints
            → might find a solution!
```

### Puzzle difficulty and backtracking

| Puzzle type | Given clues | Backtracks (typical) |
|-------------|-------------|---------------------|
| Easy | 35-40 | 0-50 |
| Medium | 28-34 | 50-500 |
| Hard | 22-27 | 500-10,000 |
| Evil | 17-21 | 10,000-100,000+ |

The minimum number of given clues for a unique-solution Sudoku is 17 (proven in 2012).

### Optimization: cell ordering

Our solver processes cells left-to-right, top-to-bottom. A smarter approach: always choose the empty cell with the **fewest possible digits** (Most Constrained Variable heuristic). This is called **constraint propagation** and can reduce backtracks by 10×-100×.

## Caution

- **Validate the input puzzle.** An invalid puzzle (e.g., two 5s in the same row) has no solution and will cause the solver to explore the entire search tree before returning false.
- **The generated Sudoku may not have a unique solution.** A valid puzzle has exactly one solution. Our generator creates a complete board; creating a puzzle from it requires carefully removing digits while ensuring uniqueness.
- **Bitmask optimization in C.** Instead of boolean arrays for constraints, you can use bitmasks: `row_used[r] |= (1 << d)` and check with `row_used[r] & (1 << d)`. This is faster and uses less memory.
- **Don't forget to undo all three constraints when backtracking.** If you undo the board but forget to undo `rowUsed`, `colUsed`, or `boxUsed`, the solver breaks silently.

## Tips

- Sudoku is the ideal "capstone" backtracking problem: it combines constraint checking (like N-Queens) with exhaustive search (like permutations) in a familiar format.
- The same solver structure works for any constraint satisfaction problem: crosswords, Kakuro, KenKen, etc. Change the constraint checks, keep the backtracking framework.
- In interviews, the key insight to mention is constraint tracking with O(1) lookup (sets or bitmasks). Scanning the row/column/box each time is O(9) per check — acceptable but not optimal.

## Practice exercises

1. **Bitmask optimization:** Replace the Set-based constraint tracking with bitmasks (integers where bit d is set if digit d is used). Measure the speed improvement on the hard puzzle.

2. **Puzzle generator:** Write a function that generates a valid Sudoku puzzle with a unique solution. Start with a complete board (from the generator), remove cells one by one, and check after each removal that the solution is still unique (by counting solutions — should be exactly 1).

3. **Constraint propagation:** Implement the "naked singles" technique: if a cell has only one possible digit, fill it immediately without backtracking. Apply this before and during solving. Compare the backtrack count with and without this optimization.
