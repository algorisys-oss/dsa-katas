---
id: prim-mst
phase: 19
phase_title: Graphs Advanced
sequence: 4
title: Minimum Spanning Tree — Prim's Algorithm
hints:
  - Prim's algorithm grows the MST from a single vertex, always adding the cheapest edge connecting the tree to a non-tree vertex — like Dijkstra but for MST
  - Prim's with a min-heap runs in O(E log V), the same as Kruskal's, but is more natural for dense graphs stored as adjacency matrices
---

## Description

While Kruskal's algorithm builds the MST edge by edge (from cheapest globally), Prim's algorithm builds it **vertex by vertex** — starting from any vertex and always expanding to the nearest unconnected vertex.

Think of Prim's like growing a crystal. You start with a seed atom. The crystal grows by attaching the nearest available atom at each step. The crystal (MST) spreads outward, always choosing the cheapest connection to a new vertex.

### The algorithm

1. Start from any vertex, add it to the MST set
2. Find the cheapest edge from any MST vertex to any non-MST vertex
3. Add that edge and the new vertex to the MST
4. Repeat until all vertices are in the MST

### Prim's vs Kruskal's

| Property | Kruskal's | Prim's |
|----------|-----------|--------|
| Strategy | Global edge ordering | Local vertex expansion |
| Data structure | Union-Find | Min-Heap (or array scan) |
| Time (heap) | O(E log E) | O(E log V) |
| Time (array) | — | O(V²) |
| Better for | Sparse graphs, edge lists | Dense graphs, adj. matrix |
| Both produce | Same MST weight (possibly different edges) |

### Similarity to Dijkstra

Prim's is structurally identical to Dijkstra's algorithm. The only difference is what the priority queue key represents:

| | Dijkstra | Prim |
|-|----------|------|
| Key in PQ | Total distance from source | Edge weight to tree |
| Relaxation | `dist[u] + w < dist[v]` | `w < key[v]` |
| Result | Shortest path tree | Minimum spanning tree |

## Pseudocode

```
// Prim's O(V²) — good for dense graphs
FUNCTION primNaive(graph, V):
    inMST = ARRAY of booleans, all FALSE
    key = ARRAY of size V, all ∞     // Cheapest edge to MST
    parent = ARRAY of size V, all -1

    key[0] = 0  // Start from vertex 0

    FOR i ← 0 TO V - 1:
        // Find non-MST vertex with minimum key
        u = vertex with minimum key[u] where NOT inMST[u]
        inMST[u] = TRUE

        // Update keys of adjacent vertices
        FOR each edge (u, v, weight):
            IF NOT inMST[v] AND weight < key[v]:
                key[v] = weight
                parent[v] = u

    RETURN parent, key

// Prim's O(E log V) — with min-heap
FUNCTION primHeap(graph, V):
    key = ARRAY of size V, all ∞
    parent = ARRAY of size V, all -1
    inMST = ARRAY of booleans, all FALSE
    key[0] = 0

    pq = MIN_HEAP containing (0, vertex 0)

    WHILE pq IS NOT EMPTY:
        (k, u) = pq.EXTRACT_MIN()
        IF inMST[u]: CONTINUE
        inMST[u] = TRUE

        FOR each edge (u, v, weight):
            IF NOT inMST[v] AND weight < key[v]:
                key[v] = weight
                parent[v] = u
                pq.INSERT((weight, v))

    RETURN parent, key
```

## JavaScript implementation

```javascript
// --- Min-Heap ---

class MinHeap {
    constructor() { this.data = []; }

    push(item) {
        this.data.push(item);
        this._bubbleUp(this.data.length - 1);
    }

    pop() {
        const min = this.data[0];
        const last = this.data.pop();
        if (this.data.length > 0) {
            this.data[0] = last;
            this._bubbleDown(0);
        }
        return min;
    }

    get size() { return this.data.length; }

    _bubbleUp(i) {
        while (i > 0) {
            const p = Math.floor((i - 1) / 2);
            if (this.data[i].key >= this.data[p].key) break;
            [this.data[i], this.data[p]] = [this.data[p], this.data[i]];
            i = p;
        }
    }

    _bubbleDown(i) {
        const n = this.data.length;
        while (true) {
            let sm = i, l = 2 * i + 1, r = 2 * i + 2;
            if (l < n && this.data[l].key < this.data[sm].key) sm = l;
            if (r < n && this.data[r].key < this.data[sm].key) sm = r;
            if (sm === i) break;
            [this.data[i], this.data[sm]] = [this.data[sm], this.data[i]];
            i = sm;
        }
    }
}

// --- Weighted Graph ---

class WeightedGraph {
    constructor() { this.adj = new Map(); }

    addEdge(u, v, weight) {
        if (!this.adj.has(u)) this.adj.set(u, []);
        if (!this.adj.has(v)) this.adj.set(v, []);
        this.adj.get(u).push({ node: v, weight });
        this.adj.get(v).push({ node: u, weight });
    }

    neighbors(v) { return this.adj.get(v) || []; }
    vertices() { return [...this.adj.keys()]; }
}

// --- Prim's Algorithm O(V²) ---

function primNaive(graph) {
    const verts = graph.vertices();
    const V = verts.length;
    const idx = new Map(verts.map((v, i) => [v, i]));

    const inMST = new Array(V).fill(false);
    const key = new Array(V).fill(Infinity);
    const parent = new Array(V).fill(null);
    const mstEdges = [];

    key[0] = 0;

    for (let iter = 0; iter < V; iter++) {
        // Find min key vertex not in MST
        let u = -1, minKey = Infinity;
        for (let i = 0; i < V; i++) {
            if (!inMST[i] && key[i] < minKey) {
                u = i;
                minKey = key[i];
            }
        }

        if (u === -1) break;
        inMST[u] = true;
        if (parent[u] !== null) {
            mstEdges.push({
                u: verts[parent[u]], v: verts[u], weight: key[u]
            });
        }

        // Update keys
        for (const { node, weight } of graph.neighbors(verts[u])) {
            const vi = idx.get(node);
            if (!inMST[vi] && weight < key[vi]) {
                key[vi] = weight;
                parent[vi] = u;
            }
        }
    }

    const totalWeight = key.reduce((s, k) => s + (k === Infinity ? 0 : k), 0);
    return { mstEdges, totalWeight };
}

// --- Prim's Algorithm O(E log V) ---

function primHeap(graph) {
    const verts = graph.vertices();
    const V = verts.length;

    const inMST = new Set();
    const key = new Map();
    const parent = new Map();
    const mstEdges = [];

    for (const v of verts) {
        key.set(v, Infinity);
        parent.set(v, null);
    }

    const start = verts[0];
    key.set(start, 0);

    const pq = new MinHeap();
    pq.push({ key: 0, node: start });

    while (pq.size > 0) {
        const { key: k, node: u } = pq.pop();

        if (inMST.has(u)) continue;  // Skip stale entries
        inMST.add(u);

        if (parent.get(u) !== null) {
            mstEdges.push({ u: parent.get(u), v: u, weight: k });
        }

        for (const { node: v, weight } of graph.neighbors(u)) {
            if (!inMST.has(v) && weight < key.get(v)) {
                key.set(v, weight);
                parent.set(v, u);
                pq.push({ key: weight, node: v });
            }
        }
    }

    const totalWeight = mstEdges.reduce((s, e) => s + e.weight, 0);
    return { mstEdges, totalWeight };
}

// === Demonstrations ===

// Demo 1: Step-by-step trace
console.log("=== Prim's Algorithm — Step by Step ===\n");

const g1 = new WeightedGraph();
g1.addEdge("A", "B", 7);
g1.addEdge("A", "C", 3);
g1.addEdge("A", "D", 5);
g1.addEdge("B", "D", 9);
g1.addEdge("B", "E", 3);
g1.addEdge("C", "D", 4);
g1.addEdge("D", "E", 4);

console.log("Graph:");
for (const v of g1.vertices()) {
    const edges = g1.neighbors(v).map(e => `${e.node}(${e.weight})`);
    console.log(`  ${v}: [${edges.join(", ")}]`);
}

console.log("\nManual trace starting from A:");
console.log("Step 0: MST = {A}, keys: B=7, C=3, D=5");
console.log("Step 1: Pick C(3). Update D: min(5,4)=4. MST = {A,C}");
console.log("Step 2: Pick D(4). Update B: min(7,9)=7, E: 4. MST = {A,C,D}");
console.log("Step 3: Pick B(3 via E check) — wait, B=7, E=4");
console.log("        Pick E(4). Update B: min(7,3)=3. MST = {A,C,D,E}");
console.log("Step 4: Pick B(3). MST = {A,C,D,E,B}. Done!");

const result1 = primHeap(g1);
console.log("\nPrim's result:");
for (const e of result1.mstEdges) {
    console.log(`  ${e.u} — ${e.v}: ${e.weight}`);
}
console.log(`Total weight: ${result1.totalWeight}`);

// Demo 2: Compare Prim's and Kruskal's results
console.log("\n=== Prim's vs Kruskal's ===\n");

const naive = primNaive(g1);
const heap = primHeap(g1);

console.log("Prim's (naive):", naive.totalWeight);
console.log("Prim's (heap):", heap.totalWeight);
console.log("Same total:", naive.totalWeight === heap.totalWeight);

// Demo 3: Dense graph comparison
console.log("\n=== Dense graph: O(V²) vs O(E log V) ===\n");

function buildDenseGraph(V) {
    const g = new WeightedGraph();
    for (let i = 0; i < V; i++) {
        for (let j = i + 1; j < V; j++) {
            g.addEdge(i, j, Math.floor(Math.random() * 100) + 1);
        }
    }
    return g;
}

for (const V of [50, 100, 200, 500]) {
    const g = buildDenseGraph(V);
    const E = V * (V - 1) / 2;

    const t1 = performance.now();
    primNaive(g);
    const naiveTime = performance.now() - t1;

    const t2 = performance.now();
    primHeap(g);
    const heapTime = performance.now() - t2;

    console.log(`V=${String(V).padStart(3)}, E=${String(E).padStart(6)}: ` +
                `naive=${naiveTime.toFixed(2).padStart(8)}ms, ` +
                `heap=${heapTime.toFixed(2).padStart(8)}ms`);
}

// Demo 4: Prim's similarity to Dijkstra
console.log("\n=== Prim vs Dijkstra — same structure, different meaning ===\n");

console.log("Both algorithms:");
console.log("  1. Initialize all vertices with key = ∞");
console.log("  2. Set source key = 0");
console.log("  3. Pick min-key unprocessed vertex");
console.log("  4. Update neighbors' keys");
console.log("  5. Repeat until all processed");
console.log("\nDifference:");
console.log("  Dijkstra: key[v] = min(key[v], dist[u] + weight(u,v))");
console.log("  Prim:     key[v] = min(key[v], weight(u,v))");
console.log("\n  Dijkstra finds shortest PATHS (cumulative distance)");
console.log("  Prim finds cheapest CONNECTIONS (single edge weight)");

// Demo 5: MST applications
console.log("\n=== MST applications ===\n");
console.log("1. Network design: minimum cost to connect all nodes");
console.log("2. Clustering: remove expensive MST edges → clusters");
console.log("3. Approximation: MST gives 2-approximation for TSP");
console.log("4. Image segmentation: pixels as vertices, similarity as weights");

// Demo 6: Full algorithm comparison
console.log("\n=== Shortest path & MST algorithm summary ===\n");
console.log("| Problem              | Algorithm      | Complexity       |");
console.log("|----------------------|----------------|------------------|");
console.log("| Unweighted SP        | BFS            | O(V+E)           |");
console.log("| Non-negative SP      | Dijkstra       | O((V+E) log V)   |");
console.log("| Negative weights SP  | Bellman-Ford   | O(V·E)           |");
console.log("| MST (sparse)         | Kruskal        | O(E log E)       |");
console.log("| MST (dense)          | Prim (naive)   | O(V²)            |");
console.log("| MST (any)            | Prim (heap)    | O(E log V)       |");
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>
#include <limits.h>

#define MAX_V 100
#define INF INT_MAX

/* Adjacency matrix for Prim's O(V²) */
typedef struct {
    int adj[MAX_V][MAX_V];  /* 0 = no edge, >0 = weight */
    int size;
} GraphMatrix;

void gm_init(GraphMatrix *g, int size) {
    g->size = size;
    for (int i = 0; i < size; i++)
        for (int j = 0; j < size; j++)
            g->adj[i][j] = 0;
}

void gm_add(GraphMatrix *g, int u, int v, int w) {
    g->adj[u][v] = w;
    g->adj[v][u] = w;
}

/* --- Prim's O(V²) --- */

typedef struct {
    int parent[MAX_V];
    int key[MAX_V];
    int total_weight;
} PrimResult;

PrimResult prim(GraphMatrix *g) {
    PrimResult result;
    bool in_mst[MAX_V] = {false};
    result.total_weight = 0;

    for (int i = 0; i < g->size; i++) {
        result.key[i] = INF;
        result.parent[i] = -1;
    }
    result.key[0] = 0;

    for (int iter = 0; iter < g->size; iter++) {
        /* Find min key vertex not in MST */
        int u = -1, min_key = INF;
        for (int v = 0; v < g->size; v++) {
            if (!in_mst[v] && result.key[v] < min_key) {
                u = v;
                min_key = result.key[v];
            }
        }
        if (u == -1) break;

        in_mst[u] = true;
        result.total_weight += result.key[u];

        /* Update adjacent vertices */
        for (int v = 0; v < g->size; v++) {
            if (g->adj[u][v] > 0 && !in_mst[v] &&
                g->adj[u][v] < result.key[v]) {
                result.key[v] = g->adj[u][v];
                result.parent[v] = u;
            }
        }
    }

    return result;
}

int main(void) {
    /* 0=A, 1=B, 2=C, 3=D, 4=E */
    printf("=== Prim's Algorithm ===\n\n");
    GraphMatrix g;
    gm_init(&g, 5);
    gm_add(&g, 0, 1, 7);  /* A-B */
    gm_add(&g, 0, 2, 3);  /* A-C */
    gm_add(&g, 0, 3, 5);  /* A-D */
    gm_add(&g, 1, 3, 9);  /* B-D */
    gm_add(&g, 1, 4, 3);  /* B-E */
    gm_add(&g, 2, 3, 4);  /* C-D */
    gm_add(&g, 3, 4, 4);  /* D-E */

    char *names[] = {"A", "B", "C", "D", "E"};
    PrimResult r = prim(&g);

    printf("MST edges:\n");
    for (int v = 1; v < g.size; v++) {
        if (r.parent[v] != -1) {
            printf("  %s - %s: %d\n",
                   names[r.parent[v]], names[v], r.key[v]);
        }
    }
    printf("Total weight: %d\n", r.total_weight);

    /* Trace */
    printf("\nStep-by-step:\n");
    printf("  Start: A (key=0)\n");

    /* Re-run with trace */
    bool traced[MAX_V] = {false};
    int t_key[MAX_V], t_parent[MAX_V];
    for (int i = 0; i < g.size; i++) {
        t_key[i] = INF;
        t_parent[i] = -1;
    }
    t_key[0] = 0;

    for (int iter = 0; iter < g.size; iter++) {
        int u = -1, mk = INF;
        for (int v = 0; v < g.size; v++) {
            if (!traced[v] && t_key[v] < mk) { u = v; mk = t_key[v]; }
        }
        traced[u] = true;

        if (iter > 0)
            printf("  Pick %s (key=%d, via %s)\n",
                   names[u], t_key[u], names[t_parent[u]]);

        for (int v = 0; v < g.size; v++) {
            if (g.adj[u][v] > 0 && !traced[v] && g.adj[u][v] < t_key[v]) {
                t_key[v] = g.adj[u][v];
                t_parent[v] = u;
            }
        }
    }

    return 0;
}
```

## Explanation

### Prim's step-by-step trace

```
Graph: A-B(7), A-C(3), A-D(5), B-D(9), B-E(3), C-D(4), D-E(4)

Start from A (key=0):
  MST = {A}
  Update: B=7(via A), C=3(via A), D=5(via A)
  Keys: {B:7, C:3, D:5, E:∞}

Pick C (key=3):
  MST = {A, C}
  Update: D=min(5,4)=4(via C)
  Keys: {B:7, D:4, E:∞}

Pick D (key=4):
  MST = {A, C, D}
  Update: B=min(7,9)=7, E=4(via D)
  Keys: {B:7, E:4}

Pick E (key=4):
  MST = {A, C, D, E}
  Update: B=min(7,3)=3(via E)
  Keys: {B:3}

Pick B (key=3):
  MST = {A, C, D, E, B}
  Done!

MST edges: A-C(3), C-D(4), D-E(4), E-B(3)
Total: 3 + 4 + 4 + 3 = 14
```

### The key insight: Prim's key vs Dijkstra's distance

In Dijkstra, `key[v]` represents the total distance from source to v. When we relax, we check `dist[u] + weight < dist[v]` — cumulative.

In Prim, `key[v]` represents the weight of the cheapest edge connecting v to the MST. When we update, we check `weight < key[v]` — just the single edge weight.

This single-character difference (cumulative vs direct) is what produces shortest path trees vs minimum spanning trees.

### When to use Prim's vs Kruskal's

- **Prim's O(V²) naive:** Best for dense graphs represented as adjacency matrices. No sorting needed — just scan for the minimum.
- **Prim's O(E log V) heap:** Good for any graph, same complexity as Kruskal's.
- **Kruskal's O(E log E):** Best for sparse graphs where edges are already available as a list. Natural when you think "which edge is cheapest globally?"

For most implementations, both give the same asymptotic performance. Choose based on which feels more natural for the problem.

## Caution

- **Prim's only works on connected graphs.** If the graph is disconnected, Prim's finds the MST of only the starting vertex's component. Use Kruskal's for minimum spanning forests.
- **Don't confuse Prim's key update with Dijkstra's.** In Prim, you compare `weight` directly (not `dist[u] + weight`). Mixing this up gives a shortest path tree instead of an MST.
- **The O(V²) version uses an adjacency matrix.** If your graph is stored as an adjacency list, the heap version is more natural and usually faster for sparse graphs.
- **Starting vertex doesn't matter.** Unlike Dijkstra (where source determines the shortest path tree), Prim's produces the same MST regardless of starting vertex (up to tie-breaking with equal weights).

## Tips

- If an interviewer asks for MST, Kruskal's is usually easier to code from scratch (shorter implementation). But if they specifically ask for Prim's, the Dijkstra similarity makes it easy to remember.
- Prim's is the first step in several advanced algorithms: Borůvka's algorithm (parallel MST), and approximations for Steiner trees and TSP.
- With Phases 14-16 complete, you now have a comprehensive graph algorithm toolkit: BFS, DFS, cycle detection, topological sort, Union-Find, Dijkstra, Bellman-Ford, Kruskal, and Prim. These cover the vast majority of graph problems you'll encounter.

## Practice exercises

1. **Prim vs Kruskal verification:** Build a graph with 8 vertices and 15 edges. Run both Prim's and Kruskal's algorithms. Verify they produce the same total MST weight. Do they produce the same edges?

2. **Lazy vs eager Prim's:** Our heap-based Prim pushes stale entries and skips them later ("lazy"). Implement "eager" Prim's that uses a decrease-key operation to update existing heap entries instead. Compare the number of heap operations.

3. **Minimum cost to connect cities:** Given n cities and a list of possible roads with construction costs, plus some roads already built (cost 0), find the minimum cost to connect all cities. (Hint: add the free edges first, then run MST on the remaining.)
