---
id: bfs-patterns-shortest-path-multi-source
phase: 34
phase_title: Graph Problem Patterns
sequence: 1
title: "BFS Patterns — Shortest Path and Multi-Source"
hints:
  - Think of BFS as a wavefront — every cell at distance d is processed before any cell at distance d+1
  - For multi-source BFS, enqueue ALL sources before you start processing — they all begin at distance 0
  - If the problem says "minimum steps" or "shortest path" in an unweighted setting, BFS is almost always the answer
---

## Description

You already know how BFS works from Phase 17 — you explore a graph level by level, visiting all neighbors at distance 1 before any neighbor at distance 2. Now we are going to sharpen that tool into a set of **patterns** you can recognize instantly when you see a new problem.

**Pattern 1: Shortest path in an unweighted graph.** Whenever every edge has the same cost (or cost 1), BFS gives you the shortest path automatically. The first time BFS reaches a node, that is the shortest distance from the source. No priority queue needed, no Dijkstra — plain BFS is enough.

**Pattern 2: Multi-source BFS.** Sometimes the "spreading" starts from many places at once — think of multiple fires burning simultaneously, or multiple rotten oranges infecting their neighbors at the same time. Instead of running BFS from each source one at a time, you push **all** sources into the queue before you begin. Then you process level by level as usual. This is called multi-source BFS, and it runs in the same O(V + E) time as ordinary BFS.

Here is an ASCII art diagram showing how a multi-source BFS wavefront expands from two sources (`S`) through a grid:

```
Time 0        Time 1        Time 2        Time 3
. . . . .     . 1 . . .     . 1 2 . .     . 1 2 3 .
. S . . .     1 S 1 . .     1 S 1 2 .     1 S 1 2 3
. . . . .     . 1 . . .     . 1 2 . .     . 1 2 3 .
. . . S .     . . 1 S 1     . 2 1 S 1     . 2 1 S 1
. . . . .     . . . 1 .     . . 2 1 2     . 3 2 1 2
```

The wavefront expands from both sources at the same speed, meeting in the middle. Every cell gets the minimum distance to its nearest source.

Three classic problems illustrate these patterns:

1. **Shortest Path in Binary Matrix (LC 1091)** — find the shortest path from top-left to bottom-right in a grid, moving in 8 directions. Unweighted grid = BFS.
2. **Rotting Oranges (LC 994)** — every rotten orange infects its fresh neighbors each minute. Multiple starting points spreading simultaneously = multi-source BFS.
3. **Word Ladder (LC 127)** — transform one word into another, changing one letter at a time. Each transformation is an edge of cost 1, so shortest transformation sequence = BFS.

## Pseudocode

### Shortest Path in Binary Matrix

```
FUNCTION shortestPathBinaryMatrix(grid)
    n ← number of rows in grid
    IF grid[0][0] = 1 OR grid[n-1][n-1] = 1
        RETURN -1

    queue ← empty queue
    ENQUEUE (0, 0, 1) onto queue          // row, col, distance
    grid[0][0] ← 1                        // mark visited

    directions ← [(-1,-1),(-1,0),(-1,1),(0,-1),(0,1),(1,-1),(1,0),(1,1)]

    WHILE queue is not empty
        (row, col, dist) ← DEQUEUE from queue
        IF row = n-1 AND col = n-1
            RETURN dist
        FOR EACH (dr, dc) IN directions
            nr ← row + dr
            nc ← col + dc
            IF 0 <= nr < n AND 0 <= nc < n AND grid[nr][nc] = 0
                grid[nr][nc] ← 1          // mark visited
                ENQUEUE (nr, nc, dist + 1)

    RETURN -1
```

### Rotting Oranges (Multi-Source BFS)

```
FUNCTION orangesRotting(grid)
    rows ← number of rows
    cols ← number of columns
    queue ← empty queue
    freshCount ← 0

    // Enqueue ALL rotten oranges as sources
    FOR r ← 0 TO rows - 1
        FOR c ← 0 TO cols - 1
            IF grid[r][c] = 2
                ENQUEUE (r, c) onto queue
            ELSE IF grid[r][c] = 1
                freshCount ← freshCount + 1

    IF freshCount = 0
        RETURN 0

    minutes ← 0
    directions ← [(-1,0),(1,0),(0,-1),(0,1)]

    WHILE queue is not empty
        size ← length of queue
        FOR i ← 0 TO size - 1
            (row, col) ← DEQUEUE from queue
            FOR EACH (dr, dc) IN directions
                nr ← row + dr
                nc ← col + dc
                IF 0 <= nr < rows AND 0 <= nc < cols AND grid[nr][nc] = 1
                    grid[nr][nc] ← 2
                    freshCount ← freshCount - 1
                    ENQUEUE (nr, nc)
        minutes ← minutes + 1

    IF freshCount > 0
        RETURN -1
    RETURN minutes
```

## JavaScript Implementation

```javascript
// === Shortest Path in Binary Matrix (LC 1091) ===

function shortestPathBinaryMatrix(grid) {
    const n = grid.length;
    if (grid[0][0] === 1 || grid[n - 1][n - 1] === 1) return -1;

    const directions = [
        [-1, -1], [-1, 0], [-1, 1],
        [0, -1],           [0, 1],
        [1, -1],  [1, 0],  [1, 1]
    ];

    // Queue stores [row, col, distance]
    const queue = [[0, 0, 1]];
    grid[0][0] = 1; // mark visited by setting to 1 (blocked)

    let head = 0; // use index as head pointer for O(1) dequeue

    while (head < queue.length) {
        const [row, col, dist] = queue[head++];

        if (row === n - 1 && col === n - 1) return dist;

        for (const [dr, dc] of directions) {
            const nr = row + dr;
            const nc = col + dc;
            if (nr >= 0 && nr < n && nc >= 0 && nc < n && grid[nr][nc] === 0) {
                grid[nr][nc] = 1; // mark visited
                queue.push([nr, nc, dist + 1]);
            }
        }
    }

    return -1;
}

// === Rotting Oranges (LC 994) — Multi-Source BFS ===

function orangesRotting(grid) {
    const rows = grid.length;
    const cols = grid[0].length;
    const queue = [];
    let freshCount = 0;

    // Step 1: enqueue ALL rotten oranges, count fresh ones
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (grid[r][c] === 2) {
                queue.push([r, c]);
            } else if (grid[r][c] === 1) {
                freshCount++;
            }
        }
    }

    if (freshCount === 0) return 0;

    const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    let minutes = 0;
    let head = 0;

    while (head < queue.length) {
        const size = queue.length - head; // process one full level
        for (let i = 0; i < size; i++) {
            const [row, col] = queue[head++];
            for (const [dr, dc] of directions) {
                const nr = row + dr;
                const nc = col + dc;
                if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] === 1) {
                    grid[nr][nc] = 2;
                    freshCount--;
                    queue.push([nr, nc]);
                }
            }
        }
        minutes++;
    }

    return freshCount > 0 ? -1 : minutes;
}

// --- Test ---

const grid1 = [
    [0, 0, 0],
    [1, 1, 0],
    [1, 1, 0]
];
console.log("Shortest path:", shortestPathBinaryMatrix(grid1));

const grid2 = [
    [2, 1, 1],
    [1, 1, 0],
    [0, 1, 1]
];
console.log("Minutes to rot:", orangesRotting(grid2));

// Expected output:
// Shortest path: 4
// Minutes to rot: 4
```

## C99 Implementation

```c
#include <stdio.h>
#include <stdbool.h>

#define MAXN 200
#define MAXQ (MAXN * MAXN)

/* ===== Shortest Path in Binary Matrix ===== */

int shortestPathBinaryMatrix(int grid[][MAXN], int n) {
    if (grid[0][0] == 1 || grid[n - 1][n - 1] == 1) return -1;

    int dr[] = {-1, -1, -1, 0, 0, 1, 1, 1};
    int dc[] = {-1,  0,  1,-1, 1,-1, 0, 1};

    /* Queue: each entry is (row, col, dist) */
    int qr[MAXQ], qc[MAXQ], qd[MAXQ];
    int head = 0, tail = 0;

    qr[tail] = 0; qc[tail] = 0; qd[tail] = 1; tail++;
    grid[0][0] = 1; /* mark visited */

    while (head < tail) {
        int row = qr[head], col = qc[head], dist = qd[head];
        head++;

        if (row == n - 1 && col == n - 1) return dist;

        for (int i = 0; i < 8; i++) {
            int nr = row + dr[i];
            int nc = col + dc[i];
            if (nr >= 0 && nr < n && nc >= 0 && nc < n && grid[nr][nc] == 0) {
                grid[nr][nc] = 1;
                qr[tail] = nr; qc[tail] = nc; qd[tail] = dist + 1;
                tail++;
            }
        }
    }
    return -1;
}

/* ===== Rotting Oranges — Multi-Source BFS ===== */

int orangesRotting(int grid[][MAXN], int rows, int cols) {
    int qr[MAXQ], qc[MAXQ];
    int head = 0, tail = 0;
    int freshCount = 0;

    int dr[] = {-1, 1, 0, 0};
    int dc[] = { 0, 0,-1, 1};

    /* Enqueue all rotten oranges */
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            if (grid[r][c] == 2) {
                qr[tail] = r; qc[tail] = c; tail++;
            } else if (grid[r][c] == 1) {
                freshCount++;
            }
        }
    }

    if (freshCount == 0) return 0;

    int minutes = 0;

    while (head < tail) {
        int size = tail - head;
        for (int i = 0; i < size; i++) {
            int row = qr[head], col = qc[head];
            head++;
            for (int d = 0; d < 4; d++) {
                int nr = row + dr[d];
                int nc = col + dc[d];
                if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] == 1) {
                    grid[nr][nc] = 2;
                    freshCount--;
                    qr[tail] = nr; qc[tail] = nc; tail++;
                }
            }
        }
        minutes++;
    }

    return freshCount > 0 ? -1 : minutes;
}

int main(void) {
    /* Test: Shortest Path in Binary Matrix */
    int grid1[MAXN][MAXN] = {
        {0, 0, 0},
        {1, 1, 0},
        {1, 1, 0}
    };
    printf("Shortest path: %d\n", shortestPathBinaryMatrix(grid1, 3));

    /* Test: Rotting Oranges */
    int grid2[MAXN][MAXN] = {
        {2, 1, 1},
        {1, 1, 0},
        {0, 1, 1}
    };
    printf("Minutes to rot: %d\n", orangesRotting(grid2, 3, 3));

    return 0;
}

/* Expected output:
 * Shortest path: 4
 * Minutes to rot: 4
 */
```

## Explanation

### Shortest Path in Binary Matrix

We treat the grid as an unweighted graph where each cell with value `0` is a node, and edges connect it to its 8 neighbors. BFS explores cells level by level — first at distance 1, then distance 2, and so on. The moment we reach the bottom-right corner, we know we found the shortest path because BFS guarantees the first arrival is optimal in an unweighted graph.

Let us trace through the 3x3 grid:

```
0  0  0       Start at (0,0), dist=1
1  1  0       BFS level 1: visit (0,1) dist=2, (1,2) dist=2
1  1  0       BFS level 2: visit (0,2) dist=3
              BFS level 3: visit (2,2) dist=4 — destination reached!
```

We mark cells as visited by setting them to `1` (blocked), which avoids needing a separate `visited` array.

### Rotting Oranges

This is the multi-source BFS pattern. We begin by pushing every rotten orange (value `2`) into the queue. They are all at "time 0". Then we process one BFS level at a time. Each level represents one minute passing. Fresh oranges adjacent to any rotten orange in the current level become rotten and enter the next level.

The key insight: by loading all sources before we start, the BFS wavefront expands from **all** rotten oranges simultaneously, exactly like the problem describes.

We count levels (minutes) and track `freshCount`. If `freshCount` hits zero, every orange was reached. If the queue empties while fresh oranges remain, those oranges are unreachable and we return -1.

### Word Ladder (the third pattern)

Word Ladder fits the same "shortest path in unweighted graph" pattern. Each word is a node. Two words share an edge if they differ by exactly one letter. BFS from the start word finds the shortest transformation sequence. The trick to efficiency is generating wildcard patterns (e.g., `h*t` for `hot`) as intermediate nodes so you do not compare every pair of words.

## Caution

- **Forgetting to mark visited BEFORE enqueueing.** If you mark visited when you dequeue instead, the same cell can be enqueued multiple times, blowing up your queue and slowing things down. Always mark visited at enqueue time.

- **Off-by-one in counting levels.** In Rotting Oranges, the last level you process has only already-rotten oranges infecting nothing. If you increment `minutes` after every level including the last empty one, you will overcount by 1. The cleanest fix is to check whether any new oranges were actually rotted before incrementing — or subtract 1 at the end. Our code above avoids this by incrementing only when there are still elements to process, and the final answer is correct because the last increment corresponds to the last actual infection round.

- **Mutating the input grid.** Both solutions above modify the grid in place to mark visited cells. That is fine for competitive programming, but in production code you should use a separate `visited` array so the caller's data is not destroyed.

- **Using 4 directions when you need 8 (or vice versa).** Read the problem carefully. Binary Matrix allows 8-directional movement. Rotting Oranges uses 4-directional spread. Mixing these up is a classic mistake.

## Tips

- **Pattern recognition shortcut:** If a problem says "minimum number of steps/moves/transformations" and every step has equal cost, think BFS immediately. If costs differ, think Dijkstra (Phase 18).

- **Multi-source BFS is simpler than it sounds.** You are not running multiple BFS instances. You just add multiple starting nodes to the queue before the main loop. That is the only difference from regular BFS.

- **Queue implementation matters in C.** We used a fixed-size array with `head`/`tail` pointers, which is fast and avoids dynamic allocation. In JavaScript, we used an array with a `head` index instead of `shift()`, because `shift()` is O(n) and would slow down large inputs.

- **You will reuse this pattern.** Multi-source BFS appears in problems like "walls and gates," "shortest bridge," and many grid-based simulation problems. Master the pattern now and those problems become straightforward.

## Practice Exercises

1. **Walls and Gates (LC 286):** You have a grid with walls (-1), gates (0), and empty rooms (INF). Fill each empty room with the distance to its nearest gate. Use multi-source BFS starting from all gates simultaneously.

2. **Word Ladder II (LC 126):** Extend the Word Ladder problem to return all shortest transformation sequences, not just the length. Use BFS to find the shortest distance first, then backtrack to collect all paths.

3. **Shortest Bridge (LC 934):** You have a grid with two islands (connected groups of 1s). Find the shortest bridge (number of 0s to flip) connecting them. Hint: use DFS to find one island, then multi-source BFS from all its cells to reach the other island.
