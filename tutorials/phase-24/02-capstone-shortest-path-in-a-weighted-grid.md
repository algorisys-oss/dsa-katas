---
id: capstone-weighted-grid
phase: 24
phase_title: Mastery Capstone Projects
sequence: 2
title: Capstone — Shortest Path in a Weighted Grid (Dijkstra + DP)
hints:
  - Treat each grid cell as a graph node with edges to its 4 neighbors — the edge weight is the value of the destination cell — then run Dijkstra from (0,0) to (m-1,n-1)
  - DP can solve this if movement is restricted (only right and down), but Dijkstra is needed for full 4-directional movement since cells can be revisited via shorter paths
---

## Description

You're building a navigation system for a robot moving through a grid. Each cell has a cost to enter it. Find the path from the top-left corner to the bottom-right corner with the **minimum total cost**.

```
Grid:
  1  3  1  2
  1  5  1  1
  4  2  1  3
  1  1  1  1

Cheapest path: 1→1→4→2→1→1→1→1 = cost 8? Let's find out!
```

This capstone combines:
- **Graphs:** The grid IS a weighted graph
- **Dijkstra's algorithm:** Greedy shortest path with a priority queue
- **DP:** For restricted movement (right/down only)
- **BFS:** For unweighted grids (all costs = 1)

### Three variants, three approaches

```
Variant 1: Movement restricted to right and down only
  → Dynamic Programming (Phase 18 technique)
  → O(m × n) time

Variant 2: Full 4-directional movement, positive weights
  → Dijkstra's algorithm (Phase 15 technique)
  → O(m × n × log(m × n)) time

Variant 3: Unweighted grid (find obstacles / shortest path)
  → BFS (Phase 14 technique)
  → O(m × n) time
```

## Pseudocode

```
// --- Variant 1: DP (right and down only) ---

FUNCTION minPathDP(grid):
    m ← rows(grid), n ← cols(grid)
    dp ← 2D ARRAY of size m × n

    dp[0][0] ← grid[0][0]

    // Fill first row (can only come from left)
    FOR j ← 1 TO n-1:
        dp[0][j] ← dp[0][j-1] + grid[0][j]

    // Fill first column (can only come from above)
    FOR i ← 1 TO m-1:
        dp[i][0] ← dp[i-1][0] + grid[i][0]

    // Fill rest (min of coming from left or above)
    FOR i ← 1 TO m-1:
        FOR j ← 1 TO n-1:
            dp[i][j] ← grid[i][j] + min(dp[i-1][j], dp[i][j-1])

    RETURN dp[m-1][n-1]


// --- Variant 2: Dijkstra (4-directional) ---

FUNCTION minPathDijkstra(grid):
    m ← rows(grid), n ← cols(grid)
    dist ← 2D ARRAY filled with INFINITY
    dist[0][0] ← grid[0][0]

    heap ← MIN_HEAP with (grid[0][0], 0, 0)

    WHILE heap not empty:
        (cost, r, c) ← EXTRACT_MIN(heap)
        IF (r, c) = (m-1, n-1): RETURN cost
        IF cost > dist[r][c]: CONTINUE

        FOR each (dr, dc) in {(0,1),(0,-1),(1,0),(-1,0)}:
            nr ← r + dr, nc ← c + dc
            IF valid(nr, nc):
                newCost ← cost + grid[nr][nc]
                IF newCost < dist[nr][nc]:
                    dist[nr][nc] ← newCost
                    INSERT (newCost, nr, nc) INTO heap

    RETURN dist[m-1][n-1]
```

## JavaScript implementation

```javascript
// === Min-Heap for Dijkstra ===

class MinHeap {
    constructor() { this.data = []; }
    push(item) {
        this.data.push(item);
        let i = this.data.length - 1;
        while (i > 0) {
            const p = (i - 1) >> 1;
            if (this.data[p][0] <= this.data[i][0]) break;
            [this.data[p], this.data[i]] = [this.data[i], this.data[p]];
            i = p;
        }
    }
    pop() {
        const top = this.data[0];
        const last = this.data.pop();
        if (this.data.length > 0) {
            this.data[0] = last;
            let i = 0;
            while (true) {
                let s = i, l = 2*i+1, r = 2*i+2;
                if (l < this.data.length && this.data[l][0] < this.data[s][0]) s = l;
                if (r < this.data.length && this.data[r][0] < this.data[s][0]) s = r;
                if (s === i) break;
                [this.data[s], this.data[i]] = [this.data[i], this.data[s]];
                i = s;
            }
        }
        return top;
    }
    get size() { return this.data.length; }
}

// === Variant 1: DP (right and down only) ===

function minPathDP(grid) {
    const m = grid.length, n = grid[0].length;
    const dp = Array.from({ length: m }, () => new Array(n).fill(0));

    dp[0][0] = grid[0][0];

    for (let j = 1; j < n; j++) dp[0][j] = dp[0][j-1] + grid[0][j];
    for (let i = 1; i < m; i++) dp[i][0] = dp[i-1][0] + grid[i][0];

    for (let i = 1; i < m; i++) {
        for (let j = 1; j < n; j++) {
            dp[i][j] = grid[i][j] + Math.min(dp[i-1][j], dp[i][j-1]);
        }
    }

    return { cost: dp[m-1][n-1], dp };
}

// === Variant 2: Dijkstra (4-directional) ===

function minPathDijkstra(grid) {
    const m = grid.length, n = grid[0].length;
    const dist = Array.from({ length: m }, () => new Array(n).fill(Infinity));
    const parent = Array.from({ length: m }, () => new Array(n).fill(null));
    const dirs = [[0,1],[0,-1],[1,0],[-1,0]];

    dist[0][0] = grid[0][0];
    const heap = new MinHeap();
    heap.push([grid[0][0], 0, 0]);

    while (heap.size > 0) {
        const [cost, r, c] = heap.pop();
        if (cost > dist[r][c]) continue;

        for (const [dr, dc] of dirs) {
            const nr = r + dr, nc = c + dc;
            if (nr >= 0 && nr < m && nc >= 0 && nc < n) {
                const newCost = cost + grid[nr][nc];
                if (newCost < dist[nr][nc]) {
                    dist[nr][nc] = newCost;
                    parent[nr][nc] = [r, c];
                    heap.push([newCost, nr, nc]);
                }
            }
        }
    }

    // Reconstruct path
    const path = [];
    let cur = [m-1, n-1];
    while (cur) {
        path.unshift(cur);
        cur = parent[cur[0]][cur[1]];
    }

    return { cost: dist[m-1][n-1], path, dist };
}

// === Variant 3: BFS (unweighted) ===

function shortestPathBFS(grid) {
    const m = grid.length, n = grid[0].length;
    if (grid[0][0] === 0 || grid[m-1][n-1] === 0) return -1;

    const visited = Array.from({ length: m }, () => new Array(n).fill(false));
    const dirs = [[0,1],[0,-1],[1,0],[-1,0]];
    const queue = [[0, 0, 1]]; // row, col, distance
    visited[0][0] = true;

    while (queue.length > 0) {
        const [r, c, d] = queue.shift();
        if (r === m-1 && c === n-1) return d;

        for (const [dr, dc] of dirs) {
            const nr = r + dr, nc = c + dc;
            if (nr >= 0 && nr < m && nc >= 0 && nc < n && !visited[nr][nc] && grid[nr][nc] === 1) {
                visited[nr][nc] = true;
                queue.push([nr, nc, d + 1]);
            }
        }
    }

    return -1;
}

// === Demonstrations ===

// Demo 1: DP approach (right/down only)
console.log("=== Variant 1: DP (Right + Down Only) ===\n");

const grid1 = [
    [1, 3, 1, 2],
    [1, 5, 1, 1],
    [4, 2, 1, 3],
    [1, 1, 1, 1],
];

console.log("Grid:");
for (const row of grid1) console.log("  " + row.map(v => String(v).padStart(2)).join(" "));

const dpResult = minPathDP(grid1);
console.log(`\nDP cost (right/down): ${dpResult.cost}`);
console.log("\nDP table:");
for (const row of dpResult.dp) console.log("  " + row.map(v => String(v).padStart(2)).join(" "));

// Demo 2: Dijkstra (4-directional)
console.log("\n=== Variant 2: Dijkstra (4-Directional) ===\n");

const dijkResult = minPathDijkstra(grid1);
console.log(`Dijkstra cost: ${dijkResult.cost}`);
console.log(`Path: ${dijkResult.path.map(([r,c]) => `(${r},${c})`).join(" → ")}`);

console.log("\nDistance table:");
for (const row of dijkResult.dist) console.log("  " + row.map(v => String(v).padStart(2)).join(" "));

// Demo 3: DP vs Dijkstra — when they differ
console.log("\n=== When DP ≠ Dijkstra ===\n");

const grid2 = [
    [1, 100, 1],
    [1,   1, 1],
    [1, 100, 1],
];

console.log("Grid (going down then right is cheaper than right then down):");
for (const row of grid2) console.log("  " + row.map(v => String(v).padStart(4)).join(" "));

const dp2 = minPathDP(grid2);
const dijk2 = minPathDijkstra(grid2);

console.log(`\nDP (right/down only): ${dp2.cost}`);
console.log(`Dijkstra (4-dir):     ${dijk2.cost}`);
console.log(`Path: ${dijk2.path.map(([r,c]) => `(${r},${c})`).join(" → ")}`);

if (dijk2.cost < dp2.cost) {
    console.log("\nDijkstra found a cheaper path by going up/left!");
}

// Demo 4: BFS for unweighted
console.log("\n=== Variant 3: BFS (Unweighted / Binary Grid) ===\n");

const grid3 = [
    [1, 1, 0, 1],
    [0, 1, 1, 1],
    [1, 0, 1, 0],
    [1, 1, 1, 1],
];

console.log("Grid (1=open, 0=wall):");
for (const row of grid3) console.log("  " + row.join(" "));

const bfsResult = shortestPathBFS(grid3);
console.log(`\nShortest path length: ${bfsResult}`);

// Demo 5: When to use which approach
console.log("\n=== Choosing the Right Approach ===\n");

console.log("Constraint              | Approach      | Time");
console.log("────────────────────────+───────────────+───────────────────");
console.log("Right/down only         | DP            | O(m × n)");
console.log("4-dir, positive weights | Dijkstra      | O(mn × log(mn))");
console.log("4-dir, unweighted       | BFS           | O(m × n)");
console.log("4-dir, negative weights | Bellman-Ford  | O(m × n × mn)");
console.log("4-dir, all weights = 1  | BFS           | O(m × n)");

// Expected output:
// === Variant 1: DP (Right + Down Only) ===
//
// Grid:
//    1  3  1  2
//    1  5  1  1
//    4  2  1  3
//    1  1  1  1
//
// DP cost (right/down): 8
// ...
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <limits.h>

#define MAXN 100

/* === DP (right/down only) === */

int min_path_dp(int grid[][MAXN], int m, int n) {
    int dp[MAXN][MAXN];

    dp[0][0] = grid[0][0];
    for (int j = 1; j < n; j++) dp[0][j] = dp[0][j-1] + grid[0][j];
    for (int i = 1; i < m; i++) dp[i][0] = dp[i-1][0] + grid[i][0];

    for (int i = 1; i < m; i++) {
        for (int j = 1; j < n; j++) {
            int from_above = dp[i-1][j];
            int from_left = dp[i][j-1];
            dp[i][j] = grid[i][j] + (from_above < from_left ? from_above : from_left);
        }
    }

    return dp[m-1][n-1];
}

/* === Dijkstra (4-directional) === */

typedef struct { int cost, row, col; } State;

typedef struct {
    State *data;
    int size;
} Heap;

Heap *heap_create(int cap) {
    Heap *h = malloc(sizeof(Heap));
    h->data = malloc(cap * sizeof(State));
    h->size = 0;
    return h;
}

void heap_push(Heap *h, int cost, int r, int c) {
    int i = h->size++;
    h->data[i] = (State){cost, r, c};
    while (i > 0) {
        int p = (i-1)/2;
        if (h->data[p].cost <= h->data[i].cost) break;
        State t = h->data[p]; h->data[p] = h->data[i]; h->data[i] = t;
        i = p;
    }
}

State heap_pop(Heap *h) {
    State top = h->data[0];
    h->data[0] = h->data[--h->size];
    int i = 0;
    while (1) {
        int s = i, l = 2*i+1, r = 2*i+2;
        if (l < h->size && h->data[l].cost < h->data[s].cost) s = l;
        if (r < h->size && h->data[r].cost < h->data[s].cost) s = r;
        if (s == i) break;
        State t = h->data[s]; h->data[s] = h->data[i]; h->data[i] = t;
        i = s;
    }
    return top;
}

int min_path_dijkstra(int grid[][MAXN], int m, int n) {
    int dist[MAXN][MAXN];
    for (int i = 0; i < m; i++)
        for (int j = 0; j < n; j++)
            dist[i][j] = INT_MAX;

    int dr[] = {0,0,1,-1}, dc[] = {1,-1,0,0};

    dist[0][0] = grid[0][0];
    Heap *h = heap_create(m * n * 4);
    heap_push(h, grid[0][0], 0, 0);

    while (h->size > 0) {
        State cur = heap_pop(h);
        if (cur.row == m-1 && cur.col == n-1) {
            free(h->data); free(h);
            return cur.cost;
        }
        if (cur.cost > dist[cur.row][cur.col]) continue;

        for (int d = 0; d < 4; d++) {
            int nr = cur.row + dr[d], nc = cur.col + dc[d];
            if (nr >= 0 && nr < m && nc >= 0 && nc < n) {
                int nc2 = cur.cost + grid[nr][nc];
                if (nc2 < dist[nr][nc]) {
                    dist[nr][nc] = nc2;
                    heap_push(h, nc2, nr, nc);
                }
            }
        }
    }

    free(h->data); free(h);
    return dist[m-1][n-1];
}

int main(void) {
    int grid[4][MAXN] = {
        {1, 3, 1, 2},
        {1, 5, 1, 1},
        {4, 2, 1, 3},
        {1, 1, 1, 1},
    };

    printf("=== Shortest Path in Weighted Grid ===\n\n");
    printf("Grid:\n");
    for (int i = 0; i < 4; i++) {
        printf("  ");
        for (int j = 0; j < 4; j++) printf("%2d ", grid[i][j]);
        printf("\n");
    }

    printf("\nDP (right/down only): %d\n", min_path_dp(grid, 4, 4));
    printf("Dijkstra (4-dir):     %d\n", min_path_dijkstra(grid, 4, 4));

    /* Grid where Dijkstra beats DP */
    printf("\n=== Grid Where 4-dir Helps ===\n\n");
    int grid2[3][MAXN] = {
        {1, 100, 1},
        {1,   1, 1},
        {1, 100, 1},
    };

    printf("Grid:\n");
    for (int i = 0; i < 3; i++) {
        printf("  ");
        for (int j = 0; j < 3; j++) printf("%4d ", grid2[i][j]);
        printf("\n");
    }

    printf("\nDP (right/down): %d\n", min_path_dp(grid2, 3, 3));
    printf("Dijkstra (4-dir): %d\n", min_path_dijkstra(grid2, 3, 3));

    return 0;
}

/* Expected output:
   === Shortest Path in Weighted Grid ===

   Grid:
      1  3  1  2
      1  5  1  1
      4  2  1  3
      1  1  1  1

   DP (right/down only): 8
   Dijkstra (4-dir):     8
   ...
*/
```

## Explanation

### DP approach (restricted movement)

When you can only move right or down, there's no way to revisit a cell. The problem has optimal substructure with no cycles:

```
dp[i][j] = cost to reach (i,j) from (0,0)
         = grid[i][j] + min(dp[i-1][j], dp[i][j-1])

Fill order: row by row, left to right (both dependencies already computed)
```

### Dijkstra approach (unrestricted movement)

With 4-directional movement, going left or up might lead to a cheaper path. DP doesn't work because cells might need to be reconsidered. Dijkstra handles this by always processing the globally cheapest unfinished cell.

### Path reconstruction

Store the parent of each cell. After Dijkstra finishes, trace backwards from the destination:

```
parent of (3,3) = (3,2)
parent of (3,2) = (3,1)
parent of (3,1) = (3,0)
parent of (3,0) = (2,0)
parent of (2,0) = (1,0)
parent of (1,0) = (0,0)

Path: (0,0) → (1,0) → (2,0) → (3,0) → (3,1) → (3,2) → (3,3)
```

### Complexity comparison

| Approach | Time | Space | Movement |
|----------|------|-------|----------|
| DP | O(mn) | O(mn) | Right/down only |
| Dijkstra | O(mn log(mn)) | O(mn) | 4-directional |
| BFS | O(mn) | O(mn) | 4-dir, unweighted |

## Caution

- **DP only works for restricted movement.** If you can move in all 4 directions, DP gives wrong answers because it processes cells in a fixed order and can't handle cycles.
- **Dijkstra requires non-negative weights.** All grid cell costs must be ≥ 0. For negative costs, use Bellman-Ford.
- **Don't forget the starting cell cost.** The cost to be at (0,0) is grid[0][0], not 0.

## Tips

- Grid shortest path is a common interview problem. Know when to use DP vs Dijkstra vs BFS — the movement constraint determines the approach.
- This capstone combines Phase 14 (BFS), Phase 15 (Dijkstra), and Phase 18 (DP). It demonstrates that the same problem structure can require different algorithms based on constraints.

## Practice exercises

1. **Path with obstacles:** Modify the Dijkstra version to handle cells with value 0 (impassable walls). Find the cheapest path that avoids walls.

2. **K cheapest paths:** Find not just the cheapest path, but the k cheapest paths from (0,0) to (m-1,n-1). How does the algorithm change?

3. **Minimum health:** Each cell damages or heals the player. Find the minimum starting health needed to reach the destination without health dropping to 0. (Hint: this is DP from bottom-right to top-left.)
