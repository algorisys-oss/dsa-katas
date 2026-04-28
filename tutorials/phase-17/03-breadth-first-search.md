---
id: breadth-first-search
phase: 17
phase_title: Graphs Foundations
sequence: 3
title: Breadth-First Search
hints:
  - BFS explores a graph level by level using a queue — it visits all vertices at distance 1 before distance 2, before distance 3, and so on
  - BFS finds the shortest path (fewest edges) in an unweighted graph — this is why it is the go-to algorithm for shortest-path problems without weights
---

## Description

You've already seen BFS on trees (Phase 13, Tutorial 04). There, BFS visited nodes level by level using a queue. Graph BFS works the same way, but with one critical addition: since graphs can have cycles, we must track which vertices we've already visited to avoid infinite loops.

Imagine you're looking for a friend in a large building. BFS is like searching systematically: first check the room you're in, then every room one door away, then every room two doors away, and so on. You spread outward like ripples on a pond. If your friend is nearby, you'll find them quickly — BFS guarantees the **shortest path** (fewest steps) to every reachable vertex.

### Why BFS finds shortest paths

BFS visits vertices in order of their distance from the source. A vertex at distance 1 is processed before any vertex at distance 2. So the first time BFS reaches a vertex, that's the shortest path to it. No later discovery can beat it.

This only works for **unweighted graphs** (or graphs where all edges have equal weight). For weighted graphs with different edge costs, we need Dijkstra's algorithm (Phase 18).

### BFS produces a "BFS tree"

Starting from a source vertex s, BFS discovers a tree of shortest paths:

```
Graph:                    BFS from vertex 0:
  0 --- 1 --- 4           Level 0: {0}
  |     |                 Level 1: {1, 2}
  2 --- 3 --- 5           Level 2: {3, 4}
                           Level 3: {5}

BFS tree (parent pointers):
        0
       / \
      1   2
     /     \
    4       3
             \
              5
```

## Pseudocode

```
FUNCTION bfs(graph, source):
    visited = SET containing source
    queue = QUEUE containing source
    parent = MAP {source → NULL}
    distance = MAP {source → 0}

    WHILE queue IS NOT EMPTY:
        v = queue.DEQUEUE()

        FOR each neighbor u OF v:
            IF u NOT IN visited:
                ADD u TO visited
                parent[u] = v
                distance[u] = distance[v] + 1
                queue.ENQUEUE(u)

    RETURN (parent, distance)

// Reconstruct shortest path from source to target
FUNCTION shortestPath(parent, source, target):
    IF target NOT IN parent:
        RETURN NULL  // No path exists

    path = []
    current = target
    WHILE current ≠ NULL:
        PREPEND current TO path
        current = parent[current]

    RETURN path
```

## JavaScript implementation

```javascript
class Graph {
    constructor(directed = false) {
        this.adj = new Map();
        this.directed = directed;
    }

    addEdge(u, v) {
        if (!this.adj.has(u)) this.adj.set(u, []);
        if (!this.adj.has(v)) this.adj.set(v, []);
        this.adj.get(u).push(v);
        if (!this.directed) this.adj.get(v).push(u);
    }

    neighbors(v) { return this.adj.get(v) || []; }
    vertices() { return [...this.adj.keys()]; }
}

// --- Core BFS ---

function bfs(graph, source) {
    const visited = new Set([source]);
    const queue = [source];
    const parent = new Map([[source, null]]);
    const distance = new Map([[source, 0]]);
    const order = [];  // Visit order for demonstration

    let front = 0;  // Use index instead of shift() for O(1) dequeue
    while (front < queue.length) {
        const v = queue[front++];
        order.push(v);

        for (const u of graph.neighbors(v)) {
            if (!visited.has(u)) {
                visited.add(u);
                parent.set(u, v);
                distance.set(u, distance.get(v) + 1);
                queue.push(u);
            }
        }
    }

    return { parent, distance, order };
}

// --- Shortest path reconstruction ---

function shortestPath(parent, source, target) {
    if (!parent.has(target)) return null;

    const path = [];
    let current = target;
    while (current !== null) {
        path.unshift(current);
        current = parent.get(current);
    }
    return path;
}

// --- Level-by-level BFS ---

function bfsLevels(graph, source) {
    const visited = new Set([source]);
    let currentLevel = [source];
    const levels = [];

    while (currentLevel.length > 0) {
        levels.push([...currentLevel]);
        const nextLevel = [];

        for (const v of currentLevel) {
            for (const u of graph.neighbors(v)) {
                if (!visited.has(u)) {
                    visited.add(u);
                    nextLevel.push(u);
                }
            }
        }
        currentLevel = nextLevel;
    }

    return levels;
}

// === Demonstrations ===

// Demo 1: Basic BFS traversal
console.log("=== BFS traversal ===\n");
const g = new Graph();
g.addEdge(0, 1);
g.addEdge(0, 2);
g.addEdge(1, 3);
g.addEdge(1, 4);
g.addEdge(2, 3);
g.addEdge(3, 5);

const result = bfs(g, 0);
console.log("Visit order:", result.order.join(" → "));
console.log("\nDistances from vertex 0:");
for (const [v, d] of result.distance) {
    console.log(`  ${v}: ${d} edge(s)`);
}

// Demo 2: Shortest path
console.log("\n=== Shortest paths from 0 ===\n");
for (const target of [1, 3, 5, 4]) {
    const path = shortestPath(result.parent, 0, target);
    console.log(`  0 → ${target}: [${path.join(" → ")}] (${path.length - 1} edges)`);
}

// Demo 3: Level-by-level
console.log("\n=== BFS levels ===\n");
const levels = bfsLevels(g, 0);
for (let i = 0; i < levels.length; i++) {
    console.log(`  Level ${i}: {${levels[i].join(", ")}}`);
}

// Demo 4: Social network — degrees of separation
console.log("\n=== Social network — degrees of separation ===\n");
const social = new Graph();
social.addEdge("Alice", "Bob");
social.addEdge("Alice", "Charlie");
social.addEdge("Bob", "Diana");
social.addEdge("Bob", "Eve");
social.addEdge("Charlie", "Frank");
social.addEdge("Diana", "Grace");
social.addEdge("Eve", "Grace");
social.addEdge("Frank", "Henry");

const socialBFS = bfs(social, "Alice");
console.log("Degrees of separation from Alice:");
for (const [person, dist] of socialBFS.distance) {
    console.log(`  ${person}: ${dist}`);
}

const aliceToGrace = shortestPath(socialBFS.parent, "Alice", "Grace");
console.log(`\nShortest connection Alice → Grace:`);
console.log(`  ${aliceToGrace.join(" → ")} (${aliceToGrace.length - 1} degrees)`);

// Demo 5: BFS on disconnected graph
console.log("\n=== Disconnected graph ===\n");
const disc = new Graph();
disc.addEdge(0, 1);
disc.addEdge(1, 2);
disc.addEdge(3, 4);  // Separate component

const discBFS = bfs(disc, 0);
console.log("BFS from 0 reaches:", discBFS.order.join(", "));
console.log("Can reach 4:", discBFS.distance.has(4) ? "yes" : "no");

// Full BFS visiting all components
function bfsAll(graph) {
    const visited = new Set();
    const components = [];

    for (const v of graph.vertices()) {
        if (visited.has(v)) continue;
        const compResult = bfs(graph, v);
        for (const node of compResult.order) visited.add(node);
        components.push(compResult.order);
    }
    return components;
}

const allComps = bfsAll(disc);
console.log("All components:");
for (let i = 0; i < allComps.length; i++) {
    console.log(`  Component ${i + 1}: {${allComps[i].join(", ")}}`);
}

// Demo 6: Grid BFS (maze solving)
console.log("\n=== Grid BFS — shortest path in a maze ===\n");

function gridBFS(grid, startRow, startCol, endRow, endCol) {
    const rows = grid.length;
    const cols = grid[0].length;
    const visited = Array.from({ length: rows },
                               () => new Array(cols).fill(false));
    const parent = Array.from({ length: rows },
                              () => new Array(cols).fill(null));

    const queue = [[startRow, startCol]];
    visited[startRow][startCol] = true;
    const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];

    while (queue.length > 0) {
        const [r, c] = queue.shift();
        if (r === endRow && c === endCol) {
            // Reconstruct path
            const path = [];
            let cr = r, cc = c;
            while (cr !== null) {
                path.unshift([cr, cc]);
                const p = parent[cr][cc];
                if (p === null && cr === startRow && cc === startCol) break;
                if (p === null) break;
                cr = p[0];
                cc = p[1];
            }
            return path;
        }

        for (const [dr, dc] of dirs) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols &&
                !visited[nr][nc] && grid[nr][nc] === 0) {
                visited[nr][nc] = true;
                parent[nr][nc] = [r, c];
                queue.push([nr, nc]);
            }
        }
    }
    return null;  // No path
}

// 0 = open, 1 = wall
const maze = [
    [0, 0, 1, 0, 0],
    [0, 1, 0, 0, 1],
    [0, 0, 0, 1, 0],
    [1, 1, 0, 0, 0],
    [0, 0, 0, 1, 0]
];

// Print maze
console.log("Maze (0=open, 1=wall):");
for (const row of maze) console.log("  " + row.join(" "));

const mazePath = gridBFS(maze, 0, 0, 4, 4);
if (mazePath) {
    console.log(`\nShortest path (0,0)→(4,4): ${mazePath.length - 1} steps`);
    console.log("Path:", mazePath.map(p => `(${p[0]},${p[1]})`).join(" → "));

    // Visualize path on maze
    const visual = maze.map(row => [...row].map(c => c === 1 ? "█" : "·"));
    for (const [r, c] of mazePath) visual[r][c] = "★";
    visual[0][0] = "S";
    visual[4][4] = "E";
    console.log("\nPath visualization:");
    for (const row of visual) console.log("  " + row.join(" "));
}
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define MAX_V 100

/* Adjacency list */
typedef struct Edge {
    int dest;
    struct Edge *next;
} Edge;

typedef struct {
    Edge *heads[MAX_V];
    int size;
} Graph;

void graph_init(Graph *g, int size) {
    g->size = size;
    for (int i = 0; i < size; i++) g->heads[i] = NULL;
}

void add_edge(Graph *g, int u, int v) {
    Edge *e1 = malloc(sizeof(Edge));
    e1->dest = v; e1->next = g->heads[u]; g->heads[u] = e1;
    Edge *e2 = malloc(sizeof(Edge));
    e2->dest = u; e2->next = g->heads[v]; g->heads[v] = e2;
}

/* --- BFS --- */

typedef struct {
    int parent[MAX_V];
    int distance[MAX_V];
    int order[MAX_V];
    int order_count;
    bool visited[MAX_V];
} BFSResult;

void bfs(Graph *g, int source, BFSResult *result) {
    for (int i = 0; i < g->size; i++) {
        result->parent[i] = -1;
        result->distance[i] = -1;
        result->visited[i] = false;
    }
    result->order_count = 0;

    int queue[MAX_V];
    int front = 0, back = 0;

    result->visited[source] = true;
    result->distance[source] = 0;
    queue[back++] = source;

    while (front < back) {
        int v = queue[front++];
        result->order[result->order_count++] = v;

        for (Edge *e = g->heads[v]; e != NULL; e = e->next) {
            int u = e->dest;
            if (!result->visited[u]) {
                result->visited[u] = true;
                result->parent[u] = v;
                result->distance[u] = result->distance[v] + 1;
                queue[back++] = u;
            }
        }
    }
}

/* Reconstruct shortest path */
int shortest_path(BFSResult *result, int source, int target, int path[]) {
    if (!result->visited[target]) return -1;

    int len = 0;
    int current = target;
    while (current != source) {
        path[len++] = current;
        current = result->parent[current];
    }
    path[len++] = source;

    /* Reverse */
    for (int i = 0; i < len / 2; i++) {
        int tmp = path[i];
        path[i] = path[len - 1 - i];
        path[len - 1 - i] = tmp;
    }
    return len;
}

void free_graph(Graph *g) {
    for (int i = 0; i < g->size; i++) {
        Edge *e = g->heads[i];
        while (e) {
            Edge *next = e->next;
            free(e);
            e = next;
        }
    }
}

/* --- Grid BFS --- */

#define GRID_ROWS 5
#define GRID_COLS 5

typedef struct { int r, c; } Point;

int grid_bfs(int grid[GRID_ROWS][GRID_COLS],
             Point start, Point end, Point path[]) {
    bool visited[GRID_ROWS][GRID_COLS] = {{false}};
    Point parent[GRID_ROWS][GRID_COLS];
    for (int r = 0; r < GRID_ROWS; r++)
        for (int c = 0; c < GRID_COLS; c++)
            parent[r][c] = (Point){-1, -1};

    Point queue[GRID_ROWS * GRID_COLS];
    int front = 0, back = 0;

    visited[start.r][start.c] = true;
    queue[back++] = start;

    int dr[] = {0, 0, 1, -1};
    int dc[] = {1, -1, 0, 0};

    while (front < back) {
        Point p = queue[front++];
        if (p.r == end.r && p.c == end.c) {
            /* Reconstruct path */
            int len = 0;
            Point cur = end;
            while (cur.r != -1) {
                path[len++] = cur;
                if (cur.r == start.r && cur.c == start.c) break;
                cur = parent[cur.r][cur.c];
            }
            /* Reverse */
            for (int i = 0; i < len / 2; i++) {
                Point tmp = path[i];
                path[i] = path[len - 1 - i];
                path[len - 1 - i] = tmp;
            }
            return len;
        }

        for (int d = 0; d < 4; d++) {
            int nr = p.r + dr[d];
            int nc = p.c + dc[d];
            if (nr >= 0 && nr < GRID_ROWS && nc >= 0 && nc < GRID_COLS &&
                !visited[nr][nc] && grid[nr][nc] == 0) {
                visited[nr][nc] = true;
                parent[nr][nc] = p;
                queue[back++] = (Point){nr, nc};
            }
        }
    }
    return -1;  /* No path */
}

int main(void) {
    /* Graph BFS */
    printf("=== BFS traversal ===\n\n");
    Graph g;
    graph_init(&g, 6);
    add_edge(&g, 0, 1);
    add_edge(&g, 0, 2);
    add_edge(&g, 1, 3);
    add_edge(&g, 1, 4);
    add_edge(&g, 2, 3);
    add_edge(&g, 3, 5);

    BFSResult result;
    bfs(&g, 0, &result);

    printf("Visit order: ");
    for (int i = 0; i < result.order_count; i++) {
        if (i > 0) printf(" -> ");
        printf("%d", result.order[i]);
    }
    printf("\n\nDistances from 0:\n");
    for (int i = 0; i < g.size; i++) {
        printf("  %d: %d edge(s)\n", i, result.distance[i]);
    }

    /* Shortest paths */
    printf("\n=== Shortest paths from 0 ===\n\n");
    int targets[] = {1, 3, 5, 4};
    for (int t = 0; t < 4; t++) {
        int path[MAX_V];
        int len = shortest_path(&result, 0, targets[t], path);
        printf("  0 -> %d: [", targets[t]);
        for (int i = 0; i < len; i++) {
            if (i > 0) printf(" -> ");
            printf("%d", path[i]);
        }
        printf("] (%d edges)\n", len - 1);
    }

    /* Grid BFS */
    printf("\n=== Grid BFS — maze ===\n\n");
    int maze[GRID_ROWS][GRID_COLS] = {
        {0, 0, 1, 0, 0},
        {0, 1, 0, 0, 1},
        {0, 0, 0, 1, 0},
        {1, 1, 0, 0, 0},
        {0, 0, 0, 1, 0}
    };

    printf("Maze:\n");
    for (int r = 0; r < GRID_ROWS; r++) {
        printf("  ");
        for (int c = 0; c < GRID_COLS; c++) printf("%d ", maze[r][c]);
        printf("\n");
    }

    Point path[GRID_ROWS * GRID_COLS];
    int path_len = grid_bfs(maze, (Point){0, 0}, (Point){4, 4}, path);
    if (path_len > 0) {
        printf("\nShortest path: %d steps\n", path_len - 1);
        printf("Path: ");
        for (int i = 0; i < path_len; i++) {
            if (i > 0) printf(" -> ");
            printf("(%d,%d)", path[i].r, path[i].c);
        }
        printf("\n");
    }

    free_graph(&g);
    return 0;
}
```

## Explanation

### BFS step-by-step trace

```
Graph: 0-1, 0-2, 1-3, 1-4, 2-3, 3-5

Step 0: Queue=[0]         Visited={0}

Step 1: Dequeue 0
        Neighbors: 1, 2
        Queue=[1, 2]      Visited={0, 1, 2}

Step 2: Dequeue 1
        Neighbors: 0(skip), 3, 4
        Queue=[2, 3, 4]   Visited={0, 1, 2, 3, 4}

Step 3: Dequeue 2
        Neighbors: 0(skip), 3(skip)
        Queue=[3, 4]      Visited={0, 1, 2, 3, 4}

Step 4: Dequeue 3
        Neighbors: 1(skip), 2(skip), 5
        Queue=[4, 5]      Visited={0, 1, 2, 3, 4, 5}

Step 5: Dequeue 4
        Neighbors: 1(skip)
        Queue=[5]          Visited={0, 1, 2, 3, 4, 5}

Step 6: Dequeue 5
        Neighbors: 3(skip)
        Queue=[]           Done!

Visit order: 0 → 1 → 2 → 3 → 4 → 5
```

### Time and space complexity

- **Time: O(V + E)** — every vertex is enqueued once, every edge is examined once (twice for undirected graphs)
- **Space: O(V)** — the visited set, queue, parent, and distance arrays each use O(V) space

### BFS on grids

A 2D grid is an implicit graph where each cell is a vertex and has up to 4 neighbors (up, down, left, right). Instead of building an explicit adjacency list, we compute neighbors on the fly using direction arrays `[dr, dc]`. This is a common pattern in coding interviews.

Grid BFS finds the shortest path in terms of number of steps — perfect for maze solving, because all "edges" (adjacent cell moves) have equal cost.

### Why mark visited when enqueuing, not when dequeuing

A common mistake is to mark a vertex as visited when it's *dequeued* instead of when it's *enqueued*. This causes the same vertex to be added to the queue multiple times by different neighbors, wasting time and potentially giving wrong distances. Always mark visited at enqueue time.

## Caution

- **BFS only finds shortest paths in unweighted graphs.** If edges have different weights, BFS gives wrong answers. Use Dijkstra's algorithm (Phase 18) for weighted graphs.
- **Don't use `array.shift()` in JavaScript for large queues.** `shift()` is O(n) because it shifts all elements. Use an index variable (`front`) to track the queue head, making dequeue O(1).
- **BFS on disconnected graphs doesn't visit all vertices.** If you need to visit everything, run BFS from each unvisited vertex (as shown in the `bfsAll` function).
- **The parent of the source is null/undefined.** Don't forget to handle this edge case when reconstructing paths.

## Tips

- BFS is the foundation for many graph algorithms: shortest path in unweighted graphs, finding connected components, checking bipartiteness, and more.
- DFS (Tutorial 04) explores as deep as possible before backtracking — it's better for problems like cycle detection, topological sort, and finding connected components in directed graphs.
- Grid BFS is extremely common in coding interviews. Practice it until the pattern is automatic: visited array, queue of coordinates, direction array, bounds checking.

## Practice exercises

1. **Bipartite checker:** A graph is bipartite if you can color every vertex with one of two colors such that no edge connects two vertices of the same color. Use BFS to check: assign colors level by level (alternating), and if any edge connects two same-colored vertices, the graph is not bipartite.

2. **Word ladder:** Given two words of equal length and a dictionary, find the shortest transformation sequence where each step changes exactly one letter (e.g., "cat" → "cot" → "cog" → "dog"). Model this as a graph problem and solve with BFS.

3. **Multi-source BFS:** Given a grid with multiple sources (like multiple fire starting points), find the shortest distance from *any* source to every cell. (Hint: enqueue all sources at the start with distance 0.)
