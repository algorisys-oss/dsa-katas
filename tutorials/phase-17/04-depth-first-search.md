---
id: depth-first-search
phase: 17
phase_title: Graphs Foundations
sequence: 4
title: Depth-First Search
hints:
  - DFS explores as deep as possible along each branch before backtracking — it uses a stack (or recursion's call stack) instead of a queue
  - DFS is ideal for problems involving paths, cycles, connectivity in directed graphs, and topological ordering
---

## Description

If BFS is like ripples spreading outward on a pond, DFS is like exploring a maze by always turning left. You go as deep as you can down one path. When you hit a dead end, you backtrack to the last fork and try the next unexplored branch.

Think of exploring a cave system. You pick a tunnel, walk until it dead-ends or loops back to somewhere you've been, then retrace your steps to the last junction and try the next tunnel. You keep doing this until you've mapped every reachable chamber.

### DFS vs BFS

| Property | BFS | DFS |
|----------|-----|-----|
| Data structure | Queue (FIFO) | Stack (LIFO) / recursion |
| Exploration pattern | Level by level | Branch by branch |
| Shortest path (unweighted) | Yes | No |
| Cycle detection | Works but BFS is less natural | Natural fit |
| Topological sort | Kahn's algorithm | Natural fit |
| Memory usage | O(width of graph) | O(depth of graph) |
| Connected components | Works | Works |

### DFS timestamps

DFS assigns two timestamps to each vertex:
- **Discovery time** — when the vertex is first visited
- **Finish time** — when all descendants are fully explored

These timestamps reveal the graph's structure and are essential for algorithms like topological sort and finding strongly connected components.

```
DFS from vertex 0:

    0 [1/8]         [discover/finish]
   / \
  1    2
[2/5] [6/7]
  |
  3
[3/4]

Discovery order: 0, 1, 3, 2
Finish order:    3, 1, 2, 0
```

### Edge classification

DFS classifies every edge in the graph:

| Edge type | Description | Indicates |
|-----------|-------------|-----------|
| **Tree edge** | Edge to an undiscovered vertex | Part of the DFS tree |
| **Back edge** | Edge to an ancestor in the DFS tree | **Cycle exists!** |
| **Forward edge** | Edge to a descendant (directed graphs) | Shortcut down |
| **Cross edge** | Edge to a vertex in another branch (directed) | No ancestry relation |

**Key insight:** A graph has a cycle if and only if DFS finds a back edge.

## Pseudocode

```
// Iterative DFS (using explicit stack)
FUNCTION dfsIterative(graph, source):
    visited = EMPTY SET
    stack = [source]

    WHILE stack IS NOT EMPTY:
        v = stack.POP()
        IF v NOT IN visited:
            ADD v TO visited
            PROCESS v
            FOR each neighbor u OF v:
                IF u NOT IN visited:
                    stack.PUSH(u)

// Recursive DFS (more natural, reveals structure)
GLOBAL time = 0
GLOBAL discovery = MAP
GLOBAL finish = MAP
GLOBAL parent = MAP

FUNCTION dfsRecursive(graph, v, visited):
    ADD v TO visited
    time = time + 1
    discovery[v] = time

    FOR each neighbor u OF v:
        IF u NOT IN visited:
            parent[u] = v
            dfsRecursive(graph, u, visited)

    time = time + 1
    finish[v] = time

// Full DFS (visits all components)
FUNCTION dfsAll(graph):
    visited = EMPTY SET
    FOR each vertex v IN graph:
        IF v NOT IN visited:
            dfsRecursive(graph, v, visited)
```

## JavaScript implementation

```javascript
class Graph {
    constructor(directed = false) {
        this.adj = new Map();
        this.directed = directed;
    }

    addVertex(v) {
        if (!this.adj.has(v)) this.adj.set(v, []);
    }

    addEdge(u, v) {
        this.addVertex(u);
        this.addVertex(v);
        this.adj.get(u).push(v);
        if (!this.directed) this.adj.get(v).push(u);
    }

    neighbors(v) { return this.adj.get(v) || []; }
    vertices() { return [...this.adj.keys()]; }
}

// --- Iterative DFS ---

function dfsIterative(graph, source) {
    const visited = new Set();
    const stack = [source];
    const order = [];

    while (stack.length > 0) {
        const v = stack.pop();
        if (visited.has(v)) continue;
        visited.add(v);
        order.push(v);

        // Push neighbors in reverse order for consistent ordering
        const neighbors = graph.neighbors(v);
        for (let i = neighbors.length - 1; i >= 0; i--) {
            if (!visited.has(neighbors[i])) {
                stack.push(neighbors[i]);
            }
        }
    }

    return order;
}

// --- Recursive DFS with timestamps ---

function dfsRecursive(graph, source) {
    let time = 0;
    const discovery = new Map();
    const finish = new Map();
    const parent = new Map();
    const order = [];
    const visited = new Set();

    function dfs(v) {
        visited.add(v);
        time++;
        discovery.set(v, time);
        order.push(v);

        for (const u of graph.neighbors(v)) {
            if (!visited.has(u)) {
                parent.set(u, v);
                dfs(u);
            }
        }

        time++;
        finish.set(v, time);
    }

    dfs(source);

    return { discovery, finish, parent, order };
}

// --- Full DFS (all components) ---

function dfsAll(graph) {
    let time = 0;
    const discovery = new Map();
    const finish = new Map();
    const visited = new Set();
    const components = [];

    function dfs(v, component) {
        visited.add(v);
        time++;
        discovery.set(v, time);
        component.push(v);

        for (const u of graph.neighbors(v)) {
            if (!visited.has(u)) {
                dfs(u, component);
            }
        }
        time++;
        finish.set(v, time);
    }

    for (const v of graph.vertices()) {
        if (!visited.has(v)) {
            const component = [];
            dfs(v, component);
            components.push(component);
        }
    }

    return { components, discovery, finish };
}

// === Demonstrations ===

// Demo 1: DFS traversal order
console.log("=== DFS traversal ===\n");
const g = new Graph();
g.addEdge(0, 1);
g.addEdge(0, 2);
g.addEdge(1, 3);
g.addEdge(1, 4);
g.addEdge(2, 5);
g.addEdge(3, 5);

console.log("Iterative DFS from 0:", dfsIterative(g, 0).join(" → "));

const rec = dfsRecursive(g, 0);
console.log("Recursive DFS from 0:", rec.order.join(" → "));

// Demo 2: Timestamps
console.log("\n=== DFS timestamps ===\n");
const dg = new Graph(true);  // Directed
dg.addEdge(0, 1);
dg.addEdge(0, 2);
dg.addEdge(1, 3);
dg.addEdge(3, 0);  // Back edge: creates cycle
dg.addEdge(2, 3);

const dgResult = dfsRecursive(dg, 0);
console.log("Vertex  Discovery  Finish");
for (const v of dg.vertices()) {
    if (dgResult.discovery.has(v)) {
        console.log(`  ${v}        ${dgResult.discovery.get(v)}          ${dgResult.finish.get(v)}`);
    }
}

// Demo 3: Path finding with DFS
console.log("\n=== DFS path finding ===\n");

function findPath(graph, source, target) {
    const visited = new Set();
    const path = [];

    function dfs(v) {
        visited.add(v);
        path.push(v);

        if (v === target) return true;

        for (const u of graph.neighbors(v)) {
            if (!visited.has(u)) {
                if (dfs(u)) return true;
            }
        }

        path.pop();  // Backtrack
        return false;
    }

    return dfs(source) ? [...path] : null;
}

const path05 = findPath(g, 0, 5);
console.log("Path 0 → 5:", path05 ? path05.join(" → ") : "none");
console.log("(Note: DFS path may not be shortest!)");

// Demo 4: All paths between two vertices
console.log("\n=== All paths from 0 to 5 ===\n");

function findAllPaths(graph, source, target) {
    const allPaths = [];

    function dfs(v, path, visited) {
        visited.add(v);
        path.push(v);

        if (v === target) {
            allPaths.push([...path]);
        } else {
            for (const u of graph.neighbors(v)) {
                if (!visited.has(u)) {
                    dfs(u, path, visited);
                }
            }
        }

        path.pop();
        visited.delete(v);  // Allow revisiting in other paths
    }

    dfs(source, [], new Set());
    return allPaths;
}

const allPaths = findAllPaths(g, 0, 5);
for (const p of allPaths) {
    console.log(`  ${p.join(" → ")} (${p.length - 1} edges)`);
}

// Demo 5: Connected components
console.log("\n=== Connected components ===\n");
const disc = new Graph();
disc.addEdge("A", "B");
disc.addEdge("B", "C");
disc.addEdge("D", "E");
disc.addVertex("F");

const result = dfsAll(disc);
console.log(`${result.components.length} components:`);
for (let i = 0; i < result.components.length; i++) {
    console.log(`  Component ${i + 1}: {${result.components[i].join(", ")}}`);
}

// Demo 6: DFS on grid — island counting
console.log("\n=== Island counting (grid DFS) ===\n");

function countIslands(grid) {
    const rows = grid.length;
    const cols = grid[0].length;
    const visited = Array.from({ length: rows },
                               () => new Array(cols).fill(false));
    let count = 0;

    function dfs(r, c) {
        if (r < 0 || r >= rows || c < 0 || c >= cols) return;
        if (visited[r][c] || grid[r][c] === 0) return;
        visited[r][c] = true;
        dfs(r + 1, c);
        dfs(r - 1, c);
        dfs(r, c + 1);
        dfs(r, c - 1);
    }

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (!visited[r][c] && grid[r][c] === 1) {
                dfs(r, c);
                count++;
            }
        }
    }
    return count;
}

const islands = [
    [1, 1, 0, 0, 0],
    [1, 1, 0, 1, 1],
    [0, 0, 0, 1, 0],
    [0, 0, 1, 0, 0],
    [1, 0, 1, 1, 1]
];

console.log("Grid (1=land, 0=water):");
for (const row of islands) console.log("  " + row.join(" "));
console.log("\nIslands:", countIslands(islands));
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define MAX_V 100

typedef struct Edge {
    int dest;
    struct Edge *next;
} Edge;

typedef struct {
    Edge *heads[MAX_V];
    int size;
    bool directed;
} Graph;

void graph_init(Graph *g, int size, bool directed) {
    g->size = size;
    g->directed = directed;
    for (int i = 0; i < size; i++) g->heads[i] = NULL;
}

void add_edge(Graph *g, int u, int v) {
    Edge *e1 = malloc(sizeof(Edge));
    e1->dest = v; e1->next = g->heads[u]; g->heads[u] = e1;
    if (!g->directed) {
        Edge *e2 = malloc(sizeof(Edge));
        e2->dest = u; e2->next = g->heads[v]; g->heads[v] = e2;
    }
}

/* --- Iterative DFS --- */

void dfs_iterative(Graph *g, int source) {
    bool visited[MAX_V] = {false};
    int stack[MAX_V];
    int top = 0;
    stack[top++] = source;

    printf("Iterative DFS: ");
    while (top > 0) {
        int v = stack[--top];
        if (visited[v]) continue;
        visited[v] = true;
        printf("%d ", v);

        for (Edge *e = g->heads[v]; e != NULL; e = e->next) {
            if (!visited[e->dest]) {
                stack[top++] = e->dest;
            }
        }
    }
    printf("\n");
}

/* --- Recursive DFS with timestamps --- */

int dfs_time;
int discovery[MAX_V];
int finish[MAX_V];
bool visited[MAX_V];
int dfs_order[MAX_V];
int dfs_order_count;

void dfs_recursive(Graph *g, int v) {
    visited[v] = true;
    dfs_time++;
    discovery[v] = dfs_time;
    dfs_order[dfs_order_count++] = v;

    for (Edge *e = g->heads[v]; e != NULL; e = e->next) {
        if (!visited[e->dest]) {
            dfs_recursive(g, e->dest);
        }
    }

    dfs_time++;
    finish[v] = dfs_time;
}

void dfs_full(Graph *g) {
    dfs_time = 0;
    dfs_order_count = 0;
    for (int i = 0; i < g->size; i++) visited[i] = false;

    for (int v = 0; v < g->size; v++) {
        if (!visited[v]) {
            dfs_recursive(g, v);
        }
    }
}

/* --- Island counting --- */

#define GRID_R 5
#define GRID_C 5

void flood_fill(int grid[GRID_R][GRID_C], bool vis[GRID_R][GRID_C],
                int r, int c) {
    if (r < 0 || r >= GRID_R || c < 0 || c >= GRID_C) return;
    if (vis[r][c] || grid[r][c] == 0) return;
    vis[r][c] = true;
    flood_fill(grid, vis, r + 1, c);
    flood_fill(grid, vis, r - 1, c);
    flood_fill(grid, vis, r, c + 1);
    flood_fill(grid, vis, r, c - 1);
}

int count_islands(int grid[GRID_R][GRID_C]) {
    bool vis[GRID_R][GRID_C] = {{false}};
    int count = 0;
    for (int r = 0; r < GRID_R; r++) {
        for (int c = 0; c < GRID_C; c++) {
            if (!vis[r][c] && grid[r][c] == 1) {
                flood_fill(grid, vis, r, c);
                count++;
            }
        }
    }
    return count;
}

void free_graph(Graph *g) {
    for (int i = 0; i < g->size; i++) {
        Edge *e = g->heads[i];
        while (e) { Edge *next = e->next; free(e); e = next; }
    }
}

int main(void) {
    /* DFS traversal */
    printf("=== DFS traversal ===\n\n");
    Graph g;
    graph_init(&g, 6, false);
    add_edge(&g, 0, 1);
    add_edge(&g, 0, 2);
    add_edge(&g, 1, 3);
    add_edge(&g, 1, 4);
    add_edge(&g, 2, 5);
    add_edge(&g, 3, 5);

    dfs_iterative(&g, 0);

    dfs_full(&g);
    printf("Recursive DFS: ");
    for (int i = 0; i < dfs_order_count; i++) printf("%d ", dfs_order[i]);
    printf("\n");

    /* Timestamps */
    printf("\n=== Timestamps ===\n\n");
    Graph dg;
    graph_init(&dg, 4, true);
    add_edge(&dg, 0, 1);
    add_edge(&dg, 0, 2);
    add_edge(&dg, 1, 3);
    add_edge(&dg, 3, 0);
    add_edge(&dg, 2, 3);

    dfs_full(&dg);
    printf("Vertex  Discovery  Finish\n");
    for (int i = 0; i < dg.size; i++) {
        printf("  %d        %d          %d\n", i, discovery[i], finish[i]);
    }

    /* Island counting */
    printf("\n=== Island counting ===\n\n");
    int islands[GRID_R][GRID_C] = {
        {1, 1, 0, 0, 0},
        {1, 1, 0, 1, 1},
        {0, 0, 0, 1, 0},
        {0, 0, 1, 0, 0},
        {1, 0, 1, 1, 1}
    };

    printf("Grid:\n");
    for (int r = 0; r < GRID_R; r++) {
        printf("  ");
        for (int c = 0; c < GRID_C; c++) printf("%d ", islands[r][c]);
        printf("\n");
    }
    printf("\nIslands: %d\n", count_islands(islands));

    free_graph(&g);
    free_graph(&dg);
    return 0;
}
```

## Explanation

### DFS step-by-step trace

```
Graph: 0-1, 0-2, 1-3, 1-4, 2-5, 3-5  (undirected)

Recursive DFS from 0:

Call dfs(0):  visited={0}           discovery[0]=1
  Call dfs(1):  visited={0,1}       discovery[1]=2
    Call dfs(3):  visited={0,1,3}   discovery[3]=3
      Call dfs(5):  visited={0,1,3,5} discovery[5]=4
        Neighbor 2 → not visited
        Call dfs(2): visited={0,1,3,5,2} discovery[2]=5
          All neighbors visited       finish[2]=6
        All neighbors visited         finish[5]=7
      All neighbors visited           finish[3]=8
    Call dfs(4):  visited={0,1,3,5,2,4} discovery[4]=9
      All neighbors visited            finish[4]=10
    All neighbors visited              finish[1]=11
  All neighbors visited                finish[0]=12

Order: 0, 1, 3, 5, 2, 4
```

Notice how DFS dives deep (0→1→3→5→2) before backtracking to explore 4. Compare with BFS which would visit level by level (0, then 1 and 2, then 3, 4, and 5).

### Recursive vs iterative DFS

**Recursive DFS** naturally uses the call stack. It's cleaner and gives you timestamps for free (discovery at function entry, finish at function exit). But deep graphs can cause stack overflow.

**Iterative DFS** uses an explicit stack. It avoids stack overflow but doesn't naturally produce finish times. Also, the iterative version may visit vertices in a different order because the stack reverses the neighbor order.

### The island counting pattern

Island counting is one of the most popular coding interview questions. The insight: each island is a connected component in a grid graph. DFS from any unvisited land cell marks the entire island as visited. The number of DFS calls from the outer loop equals the number of islands.

This pattern generalizes to any "count connected regions" problem on a grid: flood fill, region labeling, etc.

### Parenthesis theorem

DFS timestamps satisfy the **parenthesis property**: for any two vertices u and v, either:
- [disc(u), fin(u)] is entirely within [disc(v), fin(v)] — u is a descendant of v
- [disc(v), fin(v)] is entirely within [disc(u), fin(u)] — v is a descendant of u
- The intervals are disjoint — neither is an ancestor of the other

This property is why DFS timestamps are useful for many algorithms.

## Caution

- **DFS does NOT find shortest paths.** The path DFS finds depends on the order it explores neighbors. Use BFS for shortest paths in unweighted graphs.
- **Recursive DFS can stack overflow on large graphs.** For graphs with millions of vertices, use iterative DFS or increase the stack size.
- **In the "find all paths" algorithm, we must un-visit vertices during backtracking.** Unlike standard DFS where vertices stay visited forever, finding all paths requires allowing vertices to be revisited on different paths. This changes the time complexity dramatically — it can be exponential.
- **Iterative DFS with a stack explores in a different order than recursive DFS.** The stack pops the last-pushed neighbor first, so unless you reverse the neighbor list before pushing, the traversal order differs.

## Tips

- DFS is the backbone of cycle detection (Tutorial 05), topological sort (Phase 19), and strongly connected components. Master it here.
- The choice between BFS and DFS often depends on what you're looking for: shortest path → BFS; existence of a path or cycle → DFS; all paths → DFS with backtracking.
- For grid problems in interviews, always ask: "Can I modify the input grid to mark visited cells?" Using the grid itself as the visited array saves space.

## Practice exercises

1. **Iterative DFS with timestamps:** Modify the iterative DFS to also compute discovery and finish times. (Hint: you'll need to push a vertex twice — once to mark discovery, once to mark finish — using a flag to distinguish.)

2. **Path checker:** Given a directed graph and two vertices s and t, write a function that returns true if there's a path from s to t. Test on a graph with cycles and one without.

3. **Largest island:** Given the island grid, find the size (number of cells) of the largest island. Modify the DFS to return the count of cells in each connected component.
