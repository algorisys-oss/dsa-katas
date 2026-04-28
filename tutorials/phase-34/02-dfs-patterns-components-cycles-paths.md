---
id: dfs-patterns-components-cycles-paths
phase: 34
phase_title: Graph Problem Patterns
sequence: 2
title: "DFS Patterns — Components, Cycles, Paths"
hints:
  - To find connected components, run DFS from every unvisited node — each DFS call discovers one complete component
  - For cycle detection in directed graphs, use three colors — a gray node meeting another gray node means you have found a back edge (a cycle)
  - Grids are just graphs in disguise — each cell is a node, and its 4 neighbors are its edges
---

## Description

DFS (Depth-First Search) is the other fundamental graph traversal you learned in Phase 17. Where BFS spreads outward level by level, DFS dives deep along one path before backtracking. This "go deep, then backtrack" behavior makes DFS naturally suited to three important patterns.

**Pattern 1: Connected Components.** Want to count how many separate groups exist in a graph? Run DFS from any unvisited node — it visits the entire connected component. Then find the next unvisited node and repeat. The number of times you start a fresh DFS is the number of connected components. Number of Islands (LC 200) is exactly this pattern applied to a grid.

**Pattern 2: Cycle Detection.** In a directed graph, a cycle means there is a path from some node back to itself. To detect this, we use the **three-color technique**:

```
WHITE (0) = unvisited
GRAY  (1) = currently being explored (on the current DFS path)
BLACK (2) = fully processed (all descendants explored)
```

If DFS visits a neighbor that is GRAY, we have found a back edge — a cycle. A neighbor that is BLACK is safe; we already finished exploring it from a different path. This technique is the foundation of Course Schedule (LC 207).

**Pattern 3: Enumerate All Paths.** Sometimes you need every possible path from source to destination. DFS with backtracking naturally generates all paths: explore, record, un-explore. This is feasible only when the graph is small or the number of paths is bounded.

Here is an ASCII art showing the three-color cycle detection:

```
Exploring node A (GRAY):
  A(G) --> B(G) --> C(G) --> A(G)  <-- Back edge! Cycle found!
                          |
                          v
                         D(B)  <-- Already BLACK, no cycle here

Legend: G = GRAY, B = BLACK
```

## Pseudocode

### Number of Islands (Connected Components on Grid)

```
FUNCTION numIslands(grid)
    rows ← number of rows
    cols ← number of columns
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
    grid[r][c] ← '0'           // mark visited by sinking the island
    dfs(grid, r + 1, c, rows, cols)
    dfs(grid, r - 1, c, rows, cols)
    dfs(grid, r, c + 1, rows, cols)
    dfs(grid, r, c - 1, rows, cols)
```

### Cycle Detection in Directed Graph (Course Schedule)

```
FUNCTION canFinish(numCourses, prerequisites)
    adjList ← build adjacency list from prerequisites
    color ← array of size numCourses, all WHITE

    FOR node ← 0 TO numCourses - 1
        IF color[node] = WHITE
            IF hasCycle(node, adjList, color)
                RETURN false

    RETURN true

FUNCTION hasCycle(node, adjList, color)
    color[node] ← GRAY

    FOR EACH neighbor IN adjList[node]
        IF color[neighbor] = GRAY
            RETURN true                 // back edge → cycle
        IF color[neighbor] = WHITE
            IF hasCycle(neighbor, adjList, color)
                RETURN true

    color[node] ← BLACK
    RETURN false
```

## JavaScript Implementation

```javascript
// === Number of Islands (LC 200) — Connected Components ===

function numIslands(grid) {
    const rows = grid.length;
    const cols = grid[0].length;
    let count = 0;

    function dfs(r, c) {
        // Out of bounds or not land — stop
        if (r < 0 || r >= rows || c < 0 || c >= cols) return;
        if (grid[r][c] !== "1") return;

        grid[r][c] = "0"; // mark visited by "sinking" the cell
        dfs(r + 1, c);
        dfs(r - 1, c);
        dfs(r, c + 1);
        dfs(r, c - 1);
    }

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (grid[r][c] === "1") {
                count++;
                dfs(r, c); // sink the entire island
            }
        }
    }

    return count;
}

// === Course Schedule (LC 207) — Cycle Detection ===

const WHITE = 0, GRAY = 1, BLACK = 2;

function canFinish(numCourses, prerequisites) {
    // Build adjacency list
    const adj = Array.from({ length: numCourses }, () => []);
    for (const [course, prereq] of prerequisites) {
        adj[prereq].push(course); // prereq -> course
    }

    const color = new Array(numCourses).fill(WHITE);

    function hasCycle(node) {
        color[node] = GRAY;

        for (const neighbor of adj[node]) {
            if (color[neighbor] === GRAY) return true;  // back edge
            if (color[neighbor] === WHITE && hasCycle(neighbor)) return true;
        }

        color[node] = BLACK;
        return false;
    }

    for (let i = 0; i < numCourses; i++) {
        if (color[i] === WHITE && hasCycle(i)) {
            return false; // cycle found — cannot finish all courses
        }
    }

    return true;
}

// === All Paths From Source to Target (LC 797) ===

function allPathsSourceTarget(graph) {
    const target = graph.length - 1;
    const result = [];

    function dfs(node, path) {
        path.push(node);

        if (node === target) {
            result.push([...path]); // copy the current path
        } else {
            for (const neighbor of graph[node]) {
                dfs(neighbor, path);
            }
        }

        path.pop(); // backtrack
    }

    dfs(0, []);
    return result;
}

// --- Tests ---

const islandGrid = [
    ["1", "1", "0", "0", "0"],
    ["1", "1", "0", "0", "0"],
    ["0", "0", "1", "0", "0"],
    ["0", "0", "0", "1", "1"]
];
console.log("Number of islands:", numIslands(islandGrid));

console.log("Can finish courses:", canFinish(4, [[1,0],[2,1],[3,2]]));
console.log("Can finish (cycle):", canFinish(2, [[0,1],[1,0]]));

// DAG: 0->1, 0->2, 1->3, 2->3
const dag = [[1, 2], [3], [3], []];
console.log("All paths 0->3:", JSON.stringify(allPathsSourceTarget(dag)));

// Expected output:
// Number of islands: 3
// Can finish courses: true
// Can finish (cycle): false
// All paths 0->3: [[0,1,3],[0,2,3]]
```

## C99 Implementation

```c
#include <stdio.h>
#include <stdbool.h>
#include <string.h>

#define MAXN 300
#define MAXEDGES 5000

/* ===== Number of Islands ===== */

void dfsIsland(char grid[][MAXN], int rows, int cols, int r, int c) {
    if (r < 0 || r >= rows || c < 0 || c >= cols) return;
    if (grid[r][c] != '1') return;

    grid[r][c] = '0'; /* sink it */
    dfsIsland(grid, rows, cols, r + 1, c);
    dfsIsland(grid, rows, cols, r - 1, c);
    dfsIsland(grid, rows, cols, r, c + 1);
    dfsIsland(grid, rows, cols, r, c - 1);
}

int numIslands(char grid[][MAXN], int rows, int cols) {
    int count = 0;
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            if (grid[r][c] == '1') {
                count++;
                dfsIsland(grid, rows, cols, r, c);
            }
        }
    }
    return count;
}

/* ===== Cycle Detection (Course Schedule) ===== */

/* Simple adjacency list using arrays */
int adj[MAXN][MAXN];
int adjSize[MAXN];

enum { WHITE = 0, GRAY = 1, BLACK = 2 };

bool hasCycle(int node, int color[]) {
    color[node] = GRAY;

    for (int i = 0; i < adjSize[node]; i++) {
        int neighbor = adj[node][i];
        if (color[neighbor] == GRAY) return true;
        if (color[neighbor] == WHITE && hasCycle(neighbor, color)) return true;
    }

    color[node] = BLACK;
    return false;
}

bool canFinish(int numCourses, int prereqs[][2], int numPrereqs) {
    /* Clear adjacency list */
    memset(adjSize, 0, sizeof(adjSize));

    for (int i = 0; i < numPrereqs; i++) {
        int course = prereqs[i][0];
        int prereq = prereqs[i][1];
        adj[prereq][adjSize[prereq]++] = course;
    }

    int color[MAXN];
    memset(color, WHITE, sizeof(color));

    for (int i = 0; i < numCourses; i++) {
        if (color[i] == WHITE && hasCycle(i, color)) {
            return false;
        }
    }
    return true;
}

int main(void) {
    /* Test: Number of Islands */
    char grid[MAXN][MAXN] = {
        {'1','1','0','0','0'},
        {'1','1','0','0','0'},
        {'0','0','1','0','0'},
        {'0','0','0','1','1'}
    };
    printf("Number of islands: %d\n", numIslands(grid, 4, 5));

    /* Test: Course Schedule — no cycle */
    int prereqs1[][2] = {{1,0},{2,1},{3,2}};
    printf("Can finish courses: %s\n",
           canFinish(4, prereqs1, 3) ? "true" : "false");

    /* Test: Course Schedule — has cycle */
    int prereqs2[][2] = {{0,1},{1,0}};
    printf("Can finish (cycle): %s\n",
           canFinish(2, prereqs2, 2) ? "true" : "false");

    return 0;
}

/* Expected output:
 * Number of islands: 3
 * Can finish courses: true
 * Can finish (cycle): false
 */
```

## Explanation

### Number of Islands

We scan every cell in the grid. When we find a `'1'` (land), we increment our island count and immediately run DFS to "sink" the entire island by turning all connected `'1'`s into `'0'`s. This way, when the scan continues, it will not count the same island twice.

Tracing through the test grid:

```
1 1 0 0 0      Scan hits (0,0) → island #1
1 1 0 0 0      DFS sinks (0,0),(0,1),(1,0),(1,1)
0 0 1 0 0      Scan hits (2,2) → island #2, DFS sinks it
0 0 0 1 1      Scan hits (3,3) → island #3, DFS sinks (3,3),(3,4)
```

This is the connected components pattern. Each DFS call explores one complete component.

### Cycle Detection (Course Schedule)

We model courses as nodes and prerequisites as directed edges. The question "can you finish all courses?" is really asking "does this directed graph have a cycle?" If there is a cycle (A requires B, B requires C, C requires A), it is impossible.

The three-color DFS works as follows. When we start exploring a node, we paint it GRAY. While it is GRAY, we are still inside its DFS subtree. If we encounter another GRAY node, that means we have traveled from that node back to itself — a cycle. When we finish exploring all of a node's descendants, we paint it BLACK. BLACK nodes are safe to encounter because they lead to no cycles.

### All Paths (Backtracking DFS)

This is DFS with backtracking. We add the current node to our path, explore all neighbors, and when we return, we remove the node (backtrack). When we reach the target, we save a copy of the current path. This naturally generates every possible path from source to target.

## Caution

- **Stack overflow on large grids.** Recursive DFS on a 300x300 grid of all `'1'`s means up to 90,000 recursive calls. In C, this can overflow the default stack. Consider using an iterative DFS with an explicit stack for very large inputs.

- **Using a simple `visited` boolean for cycle detection in directed graphs.** A boolean `visited` flag is fine for undirected graphs, but for directed graphs it causes false positives. You need three states (WHITE/GRAY/BLACK) because a node can be reachable from multiple paths without forming a cycle. If you only use two states, you will incorrectly report a cycle when you revisit a fully processed (BLACK) node.

- **Forgetting to backtrack.** In the "all paths" pattern, if you forget `path.pop()` at the end of the recursive call, your path grows forever and every recorded path is wrong. Always pair "add" with "remove" in backtracking.

- **Modifying the grid permanently.** Just like in the BFS tutorial, sinking islands or marking cells modifies the input. If you need the grid again later, make a copy first.

## Tips

- **Grid = graph.** Whenever you see a 2D grid problem, think of it as a graph. Each cell is a node, and its 4 (or 8) neighbors are edges. Then apply the graph pattern that fits. Number of Islands is connected components. Rotting Oranges is multi-source BFS. Shortest path in a maze is BFS.

- **Iterative DFS is identical to BFS with a stack instead of a queue.** If recursion worries you (stack overflow), rewrite DFS with an explicit stack. The logic stays the same — push neighbors, pop next, mark visited.

- **The three-color technique extends to topological sort.** When a node turns BLACK, it has no remaining dependencies. If you record nodes as they turn BLACK, you get a reverse topological order. We will see this in the next tutorial.

- **Use DFS for "can I reach X?" and BFS for "what is the shortest way to reach X?"** If you only care about reachability, DFS and BFS are interchangeable. But if you need shortest distance, stick with BFS.

## Practice Exercises

1. **Max Area of Island (LC 695):** Modify the Number of Islands approach to track the size of each island (count cells during DFS). Return the maximum island size.

2. **Course Schedule with Path (LC 207 variant):** Modify the cycle detection code to not just detect a cycle but also print the nodes involved in the cycle. Hint: when you find a GRAY neighbor, trace back through the recursion to collect the cycle.

3. **Clone Graph (LC 133):** Given a reference to a node in an undirected connected graph, return a deep copy. Use DFS with a hash map from original node to cloned node. This combines DFS traversal with the "build as you go" pattern.
