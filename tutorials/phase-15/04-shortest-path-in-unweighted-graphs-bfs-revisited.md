---
id: bfs-shortest-path-revisited
phase: 15
phase_title: Graphs Shortest Paths
sequence: 4
title: Shortest Path in Unweighted Graphs — BFS Revisited
hints:
  - BFS is Dijkstra with all weights equal to 1 — it naturally processes vertices in order of distance because a regular queue suffices when all costs are identical
  - Multi-source BFS, 0-1 BFS, and bidirectional BFS are powerful extensions that solve common interview problems efficiently
---

## Description

We've now studied the full spectrum of shortest path algorithms: BFS for unweighted graphs (Phase 14), Dijkstra for non-negative weights, and Bellman-Ford for negative weights. This tutorial revisits BFS with fresh eyes, showing it as a special case of Dijkstra and exploring powerful extensions.

### BFS as special-case Dijkstra

Dijkstra uses a priority queue to always process the vertex with the smallest distance. When all edge weights are 1, the distances in the queue are always in non-decreasing order — a regular FIFO queue naturally maintains this property. So BFS is Dijkstra without the heap overhead.

```
Dijkstra with all weights = 1:
  Priority queue processes: dist=0, dist=1, dist=1, dist=2, dist=2, ...
  That's exactly FIFO order!

  Heap operations: O(log V) each
  Queue operations: O(1) each

  Dijkstra: O((V+E) log V)
  BFS:      O(V + E)           ← faster because no heap needed
```

### Extensions of BFS

| Technique | When to use |
|-----------|-------------|
| **Multi-source BFS** | Shortest distance from *any* of multiple sources |
| **0-1 BFS** | Edges have weight 0 or 1 only |
| **Bidirectional BFS** | Point-to-point shortest path in large graphs |
| **BFS with state** | Shortest path with constraints (keys, fuel, etc.) |

## Pseudocode

```
// Multi-source BFS: shortest distance from any source
FUNCTION multiSourceBFS(graph, sources):
    dist = MAP {all vertices → ∞}
    queue = EMPTY QUEUE

    FOR each source IN sources:
        dist[source] = 0
        queue.ENQUEUE(source)

    WHILE queue IS NOT EMPTY:
        v = queue.DEQUEUE()
        FOR each neighbor u OF v:
            IF dist[v] + 1 < dist[u]:
                dist[u] = dist[v] + 1
                queue.ENQUEUE(u)

    RETURN dist

// 0-1 BFS: edges have weight 0 or 1
FUNCTION zeroOneBFS(graph, source):
    dist = MAP {all vertices → ∞}
    dist[source] = 0
    deque = EMPTY DEQUE
    deque.PUSH_FRONT(source)

    WHILE deque IS NOT EMPTY:
        v = deque.POP_FRONT()
        FOR each edge (v, u, weight) where weight IN {0, 1}:
            IF dist[v] + weight < dist[u]:
                dist[u] = dist[v] + weight
                IF weight = 0:
                    deque.PUSH_FRONT(u)  // Same distance → front
                ELSE:
                    deque.PUSH_BACK(u)   // +1 distance → back

    RETURN dist

// Bidirectional BFS
FUNCTION bidirectionalBFS(graph, source, target):
    IF source = target: RETURN 0

    visitedS = {source}  // Forward search
    visitedT = {target}  // Backward search
    queueS = [source]
    queueT = [target]
    distS = {source: 0}
    distT = {target: 0}

    WHILE queueS AND queueT NOT EMPTY:
        // Expand the smaller frontier
        IF |queueS| ≤ |queueT|:
            EXPAND queueS, visitedS, distS
            CHECK if any vertex in visitedS ∩ visitedT
        ELSE:
            EXPAND queueT, visitedT, distT
            CHECK if any vertex in visitedS ∩ visitedT

    RETURN -1  // No path
```

## JavaScript implementation

```javascript
class Graph {
    constructor() {
        this.adj = new Map();
    }

    addEdge(u, v) {
        if (!this.adj.has(u)) this.adj.set(u, []);
        if (!this.adj.has(v)) this.adj.set(v, []);
        this.adj.get(u).push(v);
        this.adj.get(v).push(u);
    }

    neighbors(v) { return this.adj.get(v) || []; }
    vertices() { return [...this.adj.keys()]; }
}

// --- Standard BFS (review) ---

function bfs(graph, source) {
    const dist = new Map([[source, 0]]);
    const parent = new Map([[source, null]]);
    const queue = [source];
    let front = 0;

    while (front < queue.length) {
        const v = queue[front++];
        for (const u of graph.neighbors(v)) {
            if (!dist.has(u)) {
                dist.set(u, dist.get(v) + 1);
                parent.set(u, v);
                queue.push(u);
            }
        }
    }

    return { dist, parent };
}

// --- Multi-source BFS ---

function multiSourceBFS(graph, sources) {
    const dist = new Map();
    const queue = [];
    let front = 0;

    // Initialize all sources at distance 0
    for (const s of sources) {
        dist.set(s, 0);
        queue.push(s);
    }

    while (front < queue.length) {
        const v = queue[front++];
        for (const u of graph.neighbors(v)) {
            if (!dist.has(u)) {
                dist.set(u, dist.get(v) + 1);
                queue.push(u);
            }
        }
    }

    return dist;
}

// --- 0-1 BFS ---

function zeroOneBFS(edges, source, V) {
    // edges: Map of vertex → [{node, weight}] where weight is 0 or 1
    const dist = new Array(V).fill(Infinity);
    dist[source] = 0;

    // Use a real deque: unshift adds to front in O(1) amortized for small queues,
    // and push adds to back. We pop from the front with shift.
    const deque = [source];

    while (deque.length > 0) {
        const v = deque.shift();

        for (const { node: u, weight } of (edges.get(v) || [])) {
            const newDist = dist[v] + weight;
            if (newDist < dist[u]) {
                dist[u] = newDist;
                if (weight === 0) {
                    deque.unshift(u);  // Same distance → front of deque
                } else {
                    deque.push(u);     // +1 distance → back of deque
                }
            }
        }
    }

    return dist;
}

// --- Bidirectional BFS ---

function bidirectionalBFS(graph, source, target) {
    if (source === target) return 0;

    const distS = new Map([[source, 0]]);
    const distT = new Map([[target, 0]]);
    let frontierS = [source];
    let frontierT = [target];

    while (frontierS.length > 0 && frontierT.length > 0) {
        // Expand the smaller frontier
        if (frontierS.length <= frontierT.length) {
            const nextFrontier = [];
            for (const v of frontierS) {
                for (const u of graph.neighbors(v)) {
                    if (!distS.has(u)) {
                        distS.set(u, distS.get(v) + 1);
                        nextFrontier.push(u);

                        // Check if we've met the other search
                        if (distT.has(u)) {
                            return distS.get(u) + distT.get(u);
                        }
                    }
                }
            }
            frontierS = nextFrontier;
        } else {
            const nextFrontier = [];
            for (const v of frontierT) {
                for (const u of graph.neighbors(v)) {
                    if (!distT.has(u)) {
                        distT.set(u, distT.get(v) + 1);
                        nextFrontier.push(u);

                        if (distS.has(u)) {
                            return distS.get(u) + distT.get(u);
                        }
                    }
                }
            }
            frontierT = nextFrontier;
        }
    }

    return -1;  // No path
}

// --- BFS with state (keys and doors) ---

function bfsWithKeys(grid) {
    const rows = grid.length;
    const cols = grid[0].length;

    // Find start position
    let startR, startC;
    let totalKeys = 0;
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (grid[r][c] === '@') { startR = r; startC = c; }
            if (grid[r][c] >= 'a' && grid[r][c] <= 'f') totalKeys++;
        }
    }

    const allKeys = (1 << totalKeys) - 1;  // Bitmask: all keys collected

    // State: (row, col, keys_bitmask)
    const visited = new Set();
    const startState = `${startR},${startC},0`;
    visited.add(startState);
    const queue = [{ r: startR, c: startC, keys: 0, dist: 0 }];
    let front = 0;

    const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];

    while (front < queue.length) {
        const { r, c, keys, dist } = queue[front++];

        if (keys === allKeys) return dist;  // All keys collected!

        for (const [dr, dc] of dirs) {
            const nr = r + dr, nc = c + dc;
            if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;

            const cell = grid[nr][nc];
            if (cell === '#') continue;  // Wall

            // Door: need the matching key
            if (cell >= 'A' && cell <= 'F') {
                const keyBit = 1 << (cell.charCodeAt(0) - 'A'.charCodeAt(0));
                if (!(keys & keyBit)) continue;  // Don't have the key
            }

            let newKeys = keys;
            // Key: pick it up
            if (cell >= 'a' && cell <= 'f') {
                newKeys = keys | (1 << (cell.charCodeAt(0) - 'a'.charCodeAt(0)));
            }

            const state = `${nr},${nc},${newKeys}`;
            if (!visited.has(state)) {
                visited.add(state);
                queue.push({ r: nr, c: nc, keys: newKeys, dist: dist + 1 });
            }
        }
    }

    return -1;  // Impossible
}

// === Demonstrations ===

// Demo 1: Standard BFS review
console.log("=== Standard BFS ===\n");
const g = new Graph();
g.addEdge(0, 1); g.addEdge(0, 2); g.addEdge(1, 3);
g.addEdge(2, 3); g.addEdge(3, 4); g.addEdge(4, 5);

const bfsResult = bfs(g, 0);
console.log("Distances from 0:");
for (const [v, d] of bfsResult.dist) {
    console.log(`  0 → ${v}: ${d}`);
}

// Demo 2: Multi-source BFS — fire spreading
console.log("\n=== Multi-source BFS — fire spread ===\n");

const grid_graph = new Graph();
const R = 5, C = 5;
for (let r = 0; r < R; r++) {
    for (let c = 0; c < C; c++) {
        const id = r * C + c;
        if (c + 1 < C) grid_graph.addEdge(id, id + 1);
        if (r + 1 < R) grid_graph.addEdge(id, id + C);
    }
}

// Fire starts at corners
const fires = [0, 4, 20, 24];  // Corners of 5x5 grid
const fireDist = multiSourceBFS(grid_graph, fires);

console.log("Fire starts at all 4 corners. Time to reach each cell:");
for (let r = 0; r < R; r++) {
    let row = "  ";
    for (let c = 0; c < C; c++) {
        const d = fireDist.get(r * C + c);
        row += (d !== undefined ? d : "?") + " ";
    }
    console.log(row);
}

// Demo 3: 0-1 BFS
console.log("\n=== 0-1 BFS ===\n");

const edges01 = new Map();
// Grid where horizontal moves cost 0 (same row) and vertical moves cost 1
for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
        const id = r * 4 + c;
        if (!edges01.has(id)) edges01.set(id, []);
        if (c + 1 < 4) {
            edges01.get(id).push({ node: id + 1, weight: 0 });  // Right: free
            if (!edges01.has(id + 1)) edges01.set(id + 1, []);
            edges01.get(id + 1).push({ node: id, weight: 0 });
        }
        if (r + 1 < 4) {
            edges01.get(id).push({ node: id + 4, weight: 1 });  // Down: cost 1
            if (!edges01.has(id + 4)) edges01.set(id + 4, []);
            edges01.get(id + 4).push({ node: id, weight: 1 });
        }
    }
}

const dist01 = zeroOneBFS(edges01, 0, 16);
console.log("4x4 grid: horizontal=free, vertical=cost 1");
console.log("Distances from (0,0):");
for (let r = 0; r < 4; r++) {
    let row = "  ";
    for (let c = 0; c < 4; c++) {
        row += dist01[r * 4 + c] + " ";
    }
    console.log(row);
}

// Demo 4: Bidirectional BFS
console.log("\n=== Bidirectional BFS ===\n");

const large = new Graph();
// Build a larger graph
for (let i = 0; i < 100; i++) {
    if (i + 1 < 100) large.addEdge(i, i + 1);
    if (i + 10 < 100) large.addEdge(i, i + 10);
}

const biDist = bidirectionalBFS(large, 0, 99);
const normalDist = bfs(large, 0).dist.get(99);
console.log(`Shortest path 0→99: ${biDist}`);
console.log(`Verified with regular BFS: ${normalDist}`);
console.log(`Both agree: ${biDist === normalDist}`);

// Demo 5: BFS with state — keys and doors
console.log("\n=== BFS with state — keys and doors ===\n");

const maze = [
    ['@', '.', '.', 'A', '.'],
    ['.', '#', '.', '#', '.'],
    ['.', '.', 'a', '.', '.'],
    ['#', '.', '#', '.', 'b'],
    ['.', '.', '.', 'B', '.']
];

console.log("Maze (@=start, a/b=keys, A/B=doors, #=wall):");
for (const row of maze) console.log("  " + row.join(" "));

const steps = bfsWithKeys(maze);
console.log(`\nMinimum steps to collect all keys: ${steps}`);
console.log("(Must find key 'a' before opening door 'A', etc.)");

// Demo 6: Algorithm selection guide
console.log("\n=== Shortest path algorithm selection ===\n");
console.log("Question flow:");
console.log("  1. Are all edge weights equal?");
console.log("     YES → BFS  O(V+E)");
console.log("     NO  → continue...");
console.log("  2. Are edge weights only 0 or 1?");
console.log("     YES → 0-1 BFS  O(V+E)");
console.log("     NO  → continue...");
console.log("  3. Are all edge weights non-negative?");
console.log("     YES → Dijkstra  O((V+E)logV)");
console.log("     NO  → continue...");
console.log("  4. Are there negative cycles?");
console.log("     NO  → Bellman-Ford  O(V·E)");
console.log("     YES → No finite shortest path exists");
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define MAX_V 200
#define INF 999999

/* Simple adjacency list */
typedef struct Edge {
    int dest;
    struct Edge *next;
} Edge;

typedef struct {
    Edge *heads[MAX_V];
    int size;
} Graph;

void g_init(Graph *g, int size) {
    g->size = size;
    for (int i = 0; i < size; i++) g->heads[i] = NULL;
}

void g_add(Graph *g, int u, int v) {
    Edge *e1 = malloc(sizeof(Edge));
    e1->dest = v; e1->next = g->heads[u]; g->heads[u] = e1;
    Edge *e2 = malloc(sizeof(Edge));
    e2->dest = u; e2->next = g->heads[v]; g->heads[v] = e2;
}

/* --- Standard BFS --- */

void bfs(Graph *g, int source, int dist[]) {
    for (int i = 0; i < g->size; i++) dist[i] = INF;
    dist[source] = 0;

    int queue[MAX_V];
    int front = 0, back = 0;
    queue[back++] = source;

    while (front < back) {
        int v = queue[front++];
        for (Edge *e = g->heads[v]; e; e = e->next) {
            if (dist[e->dest] == INF) {
                dist[e->dest] = dist[v] + 1;
                queue[back++] = e->dest;
            }
        }
    }
}

/* --- Multi-source BFS --- */

void multi_source_bfs(Graph *g, int sources[], int num_sources, int dist[]) {
    for (int i = 0; i < g->size; i++) dist[i] = INF;

    int queue[MAX_V];
    int front = 0, back = 0;

    for (int i = 0; i < num_sources; i++) {
        dist[sources[i]] = 0;
        queue[back++] = sources[i];
    }

    while (front < back) {
        int v = queue[front++];
        for (Edge *e = g->heads[v]; e; e = e->next) {
            if (dist[e->dest] == INF) {
                dist[e->dest] = dist[v] + 1;
                queue[back++] = e->dest;
            }
        }
    }
}

/* --- Bidirectional BFS --- */

int bidirectional_bfs(Graph *g, int source, int target) {
    if (source == target) return 0;

    int distS[MAX_V], distT[MAX_V];
    for (int i = 0; i < g->size; i++) {
        distS[i] = INF;
        distT[i] = INF;
    }
    distS[source] = 0;
    distT[target] = 0;

    int qS[MAX_V], qT[MAX_V];
    int fS = 0, bS = 0, fT = 0, bT = 0;
    qS[bS++] = source;
    qT[bT++] = target;

    while (fS < bS && fT < bT) {
        /* Expand forward */
        int count = bS - fS;
        for (int i = 0; i < count; i++) {
            int v = qS[fS++];
            for (Edge *e = g->heads[v]; e; e = e->next) {
                if (distS[e->dest] == INF) {
                    distS[e->dest] = distS[v] + 1;
                    qS[bS++] = e->dest;
                    if (distT[e->dest] != INF)
                        return distS[e->dest] + distT[e->dest];
                }
            }
        }

        /* Expand backward */
        count = bT - fT;
        for (int i = 0; i < count; i++) {
            int v = qT[fT++];
            for (Edge *e = g->heads[v]; e; e = e->next) {
                if (distT[e->dest] == INF) {
                    distT[e->dest] = distT[v] + 1;
                    qT[bT++] = e->dest;
                    if (distS[e->dest] != INF)
                        return distS[e->dest] + distT[e->dest];
                }
            }
        }
    }

    return -1;
}

void free_graph(Graph *g) {
    for (int i = 0; i < g->size; i++) {
        Edge *e = g->heads[i];
        while (e) { Edge *n = e->next; free(e); e = n; }
    }
}

int main(void) {
    /* Standard BFS */
    printf("=== Standard BFS ===\n\n");
    Graph g;
    g_init(&g, 6);
    g_add(&g, 0, 1); g_add(&g, 0, 2); g_add(&g, 1, 3);
    g_add(&g, 2, 3); g_add(&g, 3, 4); g_add(&g, 4, 5);

    int dist[MAX_V];
    bfs(&g, 0, dist);
    for (int i = 0; i < 6; i++) printf("  0->%d: %d\n", i, dist[i]);

    /* Multi-source BFS */
    printf("\n=== Multi-source BFS ===\n\n");
    Graph grid;
    g_init(&grid, 25);
    for (int r = 0; r < 5; r++) {
        for (int c = 0; c < 5; c++) {
            int id = r * 5 + c;
            if (c + 1 < 5) g_add(&grid, id, id + 1);
            if (r + 1 < 5) g_add(&grid, id, id + 5);
        }
    }

    int sources[] = {0, 4, 20, 24};
    multi_source_bfs(&grid, sources, 4, dist);

    printf("Fire from corners, time to reach each cell:\n");
    for (int r = 0; r < 5; r++) {
        printf("  ");
        for (int c = 0; c < 5; c++) printf("%d ", dist[r * 5 + c]);
        printf("\n");
    }

    /* Bidirectional BFS */
    printf("\n=== Bidirectional BFS ===\n\n");
    Graph large;
    g_init(&large, 100);
    for (int i = 0; i < 100; i++) {
        if (i + 1 < 100) g_add(&large, i, i + 1);
        if (i + 10 < 100) g_add(&large, i, i + 10);
    }

    int bd = bidirectional_bfs(&large, 0, 99);
    bfs(&large, 0, dist);
    printf("0->99 bidirectional: %d\n", bd);
    printf("0->99 regular BFS:   %d\n", dist[99]);

    free_graph(&g);
    free_graph(&grid);
    free_graph(&large);
    return 0;
}
```

## Explanation

### Multi-source BFS

The trick is simple: instead of starting BFS from one vertex, start from *all sources simultaneously*. Enqueue all sources with distance 0 at the beginning. BFS then spreads outward from all sources at once, and the first time any source reaches a vertex, that's the shortest distance from the nearest source.

**Application:** Fire spreading from multiple starting points. Each cell's distance tells you how soon the fire reaches it, regardless of which fire started first.

### 0-1 BFS with a deque

When edges have weight 0 or 1, Dijkstra's heap is overkill. Instead, use a **deque** (double-ended queue):
- Weight-0 edges: push the neighbor to the **front** (same distance — process it immediately)
- Weight-1 edges: push to the **back** (higher distance — process later)

This maintains the invariant that the deque is sorted by distance, giving us O(V + E) instead of Dijkstra's O((V+E) log V).

### Bidirectional BFS

Instead of searching from source to target, search from **both ends simultaneously**. When the two frontiers meet, we've found the shortest path.

**Why is this faster?** BFS explores all vertices within distance d. The number of vertices within distance d in a graph with branching factor b is O(b^d). Regular BFS explores O(b^D) vertices (D = full distance). Bidirectional BFS explores O(2 × b^(D/2)) = O(b^(D/2)) vertices — exponentially less!

```
Regular BFS:        Bidirectional:
  S → → → → T       S → → ← ← T
  Explores b^D       Explores 2 × b^(D/2)

  b=10, D=6:         b=10, D=6:
  10^6 = 1,000,000   2 × 10^3 = 2,000
```

### BFS with state

Sometimes the shortest path depends on more than just position — you might need keys, have limited fuel, or toggle switches. The solution: expand the state space. Instead of `(vertex)`, use `(vertex, state)`. BFS on this expanded graph finds the shortest path respecting the constraints.

The keys-and-doors problem uses a bitmask to encode which keys we've collected. State = (row, col, keys_bitmask). The graph has O(R × C × 2^K) states, where K is the number of distinct keys.

## Caution

- **Bidirectional BFS requires the graph to be undirected** (or you need to reverse edges for the backward search). In a directed graph, neighbors of the target in the reversed graph are different from the original.
- **0-1 BFS needs a proper deque.** Using `splice` on a JavaScript array (as in our demo) is O(n). In production, implement a real deque or use a doubly-linked list.
- **BFS with state can have exponential state spaces.** K keys means 2^K possible key combinations per cell. For K > 20, this becomes impractical.
- **Multi-source BFS doesn't tell you *which* source is nearest.** If you need that, store the source ID alongside the distance.

## Tips

- The "algorithm selection guide" at the end of the JS demo is worth memorizing. In interviews, walking through this decision tree shows structured thinking.
- Most "shortest path" interview problems are either BFS on a graph, BFS on a grid, or BFS with state. Practice all three patterns.
- When you see a grid problem with constraints (walls, keys, teleporters), think "BFS with expanded state."
- Phase 16 (Graphs Advanced) will build on BFS and DFS for topological sort and minimum spanning trees.

## Practice exercises

1. **Nearest exit:** Given a maze grid with multiple exits and a starting position, find the shortest path to the nearest exit. Use multi-source BFS starting from all exits simultaneously, then read the distance at the start position.

2. **0-1 BFS application:** Given a grid where some cells have obstacles, find the minimum number of obstacles you need to remove to travel from top-left to bottom-right. Model as 0-1 BFS: moving to an empty cell costs 0, removing an obstacle costs 1.

3. **Bidirectional BFS on word ladder:** Implement bidirectional BFS for the word ladder problem (changing one letter at a time). Compare the number of states explored vs regular BFS for "cold" → "warm" given a dictionary.
