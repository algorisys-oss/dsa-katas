---
id: dijkstras-algorithm
phase: 15
phase_title: Graphs Shortest Paths
sequence: 2
title: Dijkstra's Algorithm
hints:
  - Dijkstra greedily selects the unvisited vertex with the smallest known distance, then relaxes all its edges — this guarantees correctness when all weights are non-negative
  - Using a min-heap (priority queue) makes Dijkstra run in O((V + E) log V) instead of O(V²)
---

## Description

Dijkstra's algorithm, published by Edsger Dijkstra in 1959, is the most important shortest path algorithm in computer science. It's used in GPS navigation, network routing, game AI, and countless other applications.

The key insight is **greedy selection**: at each step, process the unvisited vertex with the smallest known distance. Because all edge weights are non-negative, this vertex's distance is guaranteed to be final — no future path can improve it.

Think of it like pouring water from a source. Water spreads outward, always flowing to the nearest unfilled point first. It can't "jump over" a closer point to reach a farther one. Dijkstra's algorithm mimics this natural process.

### The algorithm

1. Set `dist[source] = 0`, all others to ∞
2. Repeat until all vertices are processed:
   a. Pick the unvisited vertex `u` with the smallest `dist[u]`
   b. Mark `u` as visited (its distance is now final)
   c. For each neighbor `v` of `u`: relax the edge (u, v)
3. Done! `dist[v]` is the shortest distance from source to v

### Why greedy works here

When we pick vertex u with the smallest dist[u] among all unvisited vertices, we claim `dist[u]` is already optimal. Why?

Any other path to u must pass through some other unvisited vertex w. But `dist[w] ≥ dist[u]` (because we picked the smallest), and the edge from w to u adds a non-negative weight. So any alternative path costs at least `dist[w] ≥ dist[u]`. No improvement is possible.

**This breaks with negative weights!** If an edge has negative weight, a path through a "farther" vertex w could actually be cheaper: `dist[w] + negative_weight < dist[u]`.

## Pseudocode

```
// Naive O(V²) implementation
FUNCTION dijkstra(graph, source):
    dist = MAP {all vertices → ∞}
    parent = MAP {all vertices → NULL}
    visited = EMPTY SET
    dist[source] = 0

    REPEAT V times:
        // Find unvisited vertex with minimum distance
        u = vertex with smallest dist[u] NOT IN visited
        IF dist[u] = ∞:
            BREAK  // Remaining vertices are unreachable

        ADD u TO visited

        // Relax all edges from u
        FOR each edge (u, v, weight) IN graph:
            IF v NOT IN visited AND dist[u] + weight < dist[v]:
                dist[v] = dist[u] + weight
                parent[v] = u

    RETURN (dist, parent)

// Optimized O((V+E) log V) with priority queue
FUNCTION dijkstraHeap(graph, source):
    dist = MAP {all vertices → ∞}
    parent = MAP {all vertices → NULL}
    dist[source] = 0
    pq = MIN_HEAP containing (0, source)

    WHILE pq IS NOT EMPTY:
        (d, u) = pq.EXTRACT_MIN()

        IF d > dist[u]:
            CONTINUE  // Stale entry, skip

        FOR each edge (u, v, weight) IN graph:
            newDist = dist[u] + weight
            IF newDist < dist[v]:
                dist[v] = newDist
                parent[v] = u
                pq.INSERT((newDist, v))

    RETURN (dist, parent)
```

## JavaScript implementation

```javascript
// --- Min-Heap (Priority Queue) ---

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
            const parent = Math.floor((i - 1) / 2);
            if (this.data[i].dist >= this.data[parent].dist) break;
            [this.data[i], this.data[parent]] = [this.data[parent], this.data[i]];
            i = parent;
        }
    }

    _bubbleDown(i) {
        const n = this.data.length;
        while (true) {
            let smallest = i;
            const left = 2 * i + 1, right = 2 * i + 2;
            if (left < n && this.data[left].dist < this.data[smallest].dist)
                smallest = left;
            if (right < n && this.data[right].dist < this.data[smallest].dist)
                smallest = right;
            if (smallest === i) break;
            [this.data[i], this.data[smallest]] = [this.data[smallest], this.data[i]];
            i = smallest;
        }
    }
}

// --- Weighted Graph ---

class WeightedGraph {
    constructor(directed = false) {
        this.adj = new Map();
        this.directed = directed;
    }

    addEdge(u, v, weight) {
        if (!this.adj.has(u)) this.adj.set(u, []);
        if (!this.adj.has(v)) this.adj.set(v, []);
        this.adj.get(u).push({ node: v, weight });
        if (!this.directed) this.adj.get(v).push({ node: u, weight });
    }

    neighbors(v) { return this.adj.get(v) || []; }
    vertices() { return [...this.adj.keys()]; }
}

// --- Dijkstra's Algorithm (O(V²) — simple version) ---

function dijkstraNaive(graph, source) {
    const dist = new Map();
    const parent = new Map();
    const visited = new Set();

    for (const v of graph.vertices()) {
        dist.set(v, Infinity);
        parent.set(v, null);
    }
    dist.set(source, 0);

    for (let i = 0; i < graph.vertices().length; i++) {
        // Find unvisited vertex with minimum distance
        let u = null;
        let minDist = Infinity;
        for (const v of graph.vertices()) {
            if (!visited.has(v) && dist.get(v) < minDist) {
                u = v;
                minDist = dist.get(v);
            }
        }

        if (u === null) break;  // All remaining unreachable
        visited.add(u);

        // Relax edges from u
        for (const { node: v, weight } of graph.neighbors(u)) {
            if (!visited.has(v)) {
                const newDist = dist.get(u) + weight;
                if (newDist < dist.get(v)) {
                    dist.set(v, newDist);
                    parent.set(v, u);
                }
            }
        }
    }

    return { dist, parent };
}

// --- Dijkstra's Algorithm (O((V+E) log V) — with heap) ---

function dijkstra(graph, source) {
    const dist = new Map();
    const parent = new Map();

    for (const v of graph.vertices()) {
        dist.set(v, Infinity);
        parent.set(v, null);
    }
    dist.set(source, 0);

    const pq = new MinHeap();
    pq.push({ dist: 0, node: source });

    while (pq.size > 0) {
        const { dist: d, node: u } = pq.pop();

        // Skip stale entries
        if (d > dist.get(u)) continue;

        for (const { node: v, weight } of graph.neighbors(u)) {
            const newDist = d + weight;
            if (newDist < dist.get(v)) {
                dist.set(v, newDist);
                parent.set(v, u);
                pq.push({ dist: newDist, node: v });
            }
        }
    }

    return { dist, parent };
}

// --- Path reconstruction ---

function getPath(parent, source, target) {
    if (!parent.has(target) || (dist => dist === Infinity)) {
        // Check if target is reachable
    }
    const path = [];
    let current = target;
    while (current !== null) {
        path.unshift(current);
        current = parent.get(current);
    }
    return path[0] === source ? path : null;
}

// === Demonstrations ===

// Demo 1: Step-by-step trace
console.log("=== Dijkstra step by step ===\n");

const g1 = new WeightedGraph();
g1.addEdge("A", "B", 4);
g1.addEdge("A", "C", 2);
g1.addEdge("B", "D", 3);
g1.addEdge("B", "C", 1);
g1.addEdge("C", "D", 5);
g1.addEdge("C", "E", 6);
g1.addEdge("D", "E", 2);

console.log("Graph:");
for (const v of g1.vertices()) {
    const edges = g1.neighbors(v).map(e => `${e.node}(${e.weight})`);
    console.log(`  ${v}: [${edges.join(", ")}]`);
}

// Manual trace
console.log("\nTrace from A:");
console.log("Step 0: dist = {A:0, B:∞, C:∞, D:∞, E:∞}");
console.log("Step 1: Pick A(0). Relax A→B(4), A→C(2)");
console.log("        dist = {A:0, B:4, C:2, D:∞, E:∞}");
console.log("Step 2: Pick C(2). Relax C→B(2+1=3✓), C→D(2+5=7), C→E(2+6=8)");
console.log("        dist = {A:0, B:3, C:2, D:7, E:8}");
console.log("Step 3: Pick B(3). Relax B→D(3+3=6✓)");
console.log("        dist = {A:0, B:3, C:2, D:6, E:8}");
console.log("Step 4: Pick D(6). Relax D→E(6+2=8=, no improve)");
console.log("        dist = {A:0, B:3, C:2, D:6, E:8}");
console.log("Step 5: Pick E(8). No unvisited neighbors.");

const result1 = dijkstra(g1, "A");
console.log("\nDijkstra result:");
for (const [v, d] of result1.dist) {
    const path = getPath(result1.parent, "A", v);
    console.log(`  A → ${v}: dist=${d}, path=[${path.join("→")}]`);
}

// Demo 2: GPS navigation
console.log("\n=== GPS navigation ===\n");

const roads = new WeightedGraph();
roads.addEdge("Home", "Gas Station", 5);
roads.addEdge("Home", "School", 10);
roads.addEdge("Gas Station", "Mall", 8);
roads.addEdge("Gas Station", "School", 3);
roads.addEdge("School", "Park", 2);
roads.addEdge("Mall", "Park", 4);
roads.addEdge("Mall", "Hospital", 6);
roads.addEdge("Park", "Hospital", 9);

const gps = dijkstra(roads, "Home");
console.log("Shortest routes from Home:");
for (const [dest, d] of gps.dist) {
    if (dest === "Home") continue;
    const path = getPath(gps.parent, "Home", dest);
    console.log(`  → ${dest}: ${d} min via [${path.join(" → ")}]`);
}

// Demo 3: Naive vs heap comparison
console.log("\n=== Naive O(V²) vs Heap O((V+E)logV) ===\n");

function buildRandomGraph(n, edgesPerVertex) {
    const g = new WeightedGraph();
    for (let i = 0; i < n; i++) {
        for (let j = 0; j < edgesPerVertex; j++) {
            const target = Math.floor(Math.random() * n);
            if (target !== i) {
                g.addEdge(i, target, Math.floor(Math.random() * 100) + 1);
            }
        }
    }
    return g;
}

for (const n of [100, 500, 1000, 2000]) {
    const g = buildRandomGraph(n, 5);

    const t1 = performance.now();
    dijkstraNaive(g, 0);
    const naiveTime = performance.now() - t1;

    const t2 = performance.now();
    dijkstra(g, 0);
    const heapTime = performance.now() - t2;

    console.log(`n=${String(n).padStart(4)}: ` +
                `naive=${naiveTime.toFixed(2).padStart(8)}ms, ` +
                `heap=${heapTime.toFixed(2).padStart(8)}ms, ` +
                `speedup=${(naiveTime / heapTime).toFixed(1)}x`);
}

// Demo 4: Unreachable vertices
console.log("\n=== Disconnected graph ===\n");

const disc = new WeightedGraph();
disc.addEdge(0, 1, 5);
disc.addEdge(1, 2, 3);
disc.addEdge(3, 4, 7);  // Separate component

const discResult = dijkstra(disc, 0);
for (const [v, d] of discResult.dist) {
    console.log(`  0 → ${v}: ${d === Infinity ? "unreachable" : d}`);
}
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>
#include <limits.h>

#define MAX_V 1000
#define INF INT_MAX

/* Weighted adjacency list */
typedef struct Edge {
    int dest, weight;
    struct Edge *next;
} Edge;

typedef struct {
    Edge *heads[MAX_V];
    int size;
} WGraph;

void wg_init(WGraph *g, int size) {
    g->size = size;
    for (int i = 0; i < size; i++) g->heads[i] = NULL;
}

void wg_add(WGraph *g, int u, int v, int w) {
    Edge *e1 = malloc(sizeof(Edge));
    e1->dest = v; e1->weight = w; e1->next = g->heads[u]; g->heads[u] = e1;
    Edge *e2 = malloc(sizeof(Edge));
    e2->dest = u; e2->weight = w; e2->next = g->heads[v]; g->heads[v] = e2;
}

/* --- Dijkstra O(V²) --- */

void dijkstra_naive(WGraph *g, int source, int dist[], int parent[]) {
    bool visited[MAX_V] = {false};
    for (int i = 0; i < g->size; i++) {
        dist[i] = INF;
        parent[i] = -1;
    }
    dist[source] = 0;

    for (int iter = 0; iter < g->size; iter++) {
        /* Find minimum distance unvisited vertex */
        int u = -1, min_d = INF;
        for (int v = 0; v < g->size; v++) {
            if (!visited[v] && dist[v] < min_d) {
                u = v; min_d = dist[v];
            }
        }
        if (u == -1) break;
        visited[u] = true;

        /* Relax edges */
        for (Edge *e = g->heads[u]; e != NULL; e = e->next) {
            if (!visited[e->dest] && dist[u] + e->weight < dist[e->dest]) {
                dist[e->dest] = dist[u] + e->weight;
                parent[e->dest] = u;
            }
        }
    }
}

/* --- Min-Heap for Dijkstra --- */

typedef struct { int dist; int node; } HeapItem;

typedef struct {
    HeapItem data[MAX_V * 4];
    int size;
} MinHeap;

void heap_init(MinHeap *h) { h->size = 0; }

void heap_push(MinHeap *h, int dist, int node) {
    int i = h->size++;
    h->data[i] = (HeapItem){dist, node};
    while (i > 0) {
        int p = (i - 1) / 2;
        if (h->data[i].dist >= h->data[p].dist) break;
        HeapItem tmp = h->data[i];
        h->data[i] = h->data[p];
        h->data[p] = tmp;
        i = p;
    }
}

HeapItem heap_pop(MinHeap *h) {
    HeapItem min = h->data[0];
    h->data[0] = h->data[--h->size];
    int i = 0;
    while (true) {
        int sm = i, l = 2*i+1, r = 2*i+2;
        if (l < h->size && h->data[l].dist < h->data[sm].dist) sm = l;
        if (r < h->size && h->data[r].dist < h->data[sm].dist) sm = r;
        if (sm == i) break;
        HeapItem tmp = h->data[i];
        h->data[i] = h->data[sm];
        h->data[sm] = tmp;
        i = sm;
    }
    return min;
}

/* --- Dijkstra O((V+E) log V) --- */

void dijkstra_heap(WGraph *g, int source, int dist[], int parent[]) {
    for (int i = 0; i < g->size; i++) {
        dist[i] = INF;
        parent[i] = -1;
    }
    dist[source] = 0;

    MinHeap pq;
    heap_init(&pq);
    heap_push(&pq, 0, source);

    while (pq.size > 0) {
        HeapItem item = heap_pop(&pq);
        int u = item.node;
        if (item.dist > dist[u]) continue;  /* Stale */

        for (Edge *e = g->heads[u]; e != NULL; e = e->next) {
            int new_dist = dist[u] + e->weight;
            if (new_dist < dist[e->dest]) {
                dist[e->dest] = new_dist;
                parent[e->dest] = u;
                heap_push(&pq, new_dist, e->dest);
            }
        }
    }
}

/* --- Path printer --- */

void print_path(int parent[], int source, int v) {
    if (v == source) { printf("%d", v); return; }
    print_path(parent, source, parent[v]);
    printf(" -> %d", v);
}

void free_wg(WGraph *g) {
    for (int i = 0; i < g->size; i++) {
        Edge *e = g->heads[i];
        while (e) { Edge *n = e->next; free(e); e = n; }
    }
}

int main(void) {
    /* Demo graph: 0=A, 1=B, 2=C, 3=D, 4=E */
    printf("=== Dijkstra's Algorithm ===\n\n");
    WGraph g;
    wg_init(&g, 5);
    wg_add(&g, 0, 1, 4);  /* A-B: 4 */
    wg_add(&g, 0, 2, 2);  /* A-C: 2 */
    wg_add(&g, 1, 3, 3);  /* B-D: 3 */
    wg_add(&g, 1, 2, 1);  /* B-C: 1 */
    wg_add(&g, 2, 3, 5);  /* C-D: 5 */
    wg_add(&g, 2, 4, 6);  /* C-E: 6 */
    wg_add(&g, 3, 4, 2);  /* D-E: 2 */

    int dist[MAX_V], parent[MAX_V];

    /* Naive version */
    dijkstra_naive(&g, 0, dist, parent);
    printf("Naive O(V^2) results from A:\n");
    char *names[] = {"A", "B", "C", "D", "E"};
    for (int v = 0; v < 5; v++) {
        printf("  A -> %s: dist=%d, path=[", names[v], dist[v]);
        print_path(parent, 0, v);
        printf("]\n");
    }

    /* Heap version */
    dijkstra_heap(&g, 0, dist, parent);
    printf("\nHeap O((V+E)logV) results from A:\n");
    for (int v = 0; v < 5; v++) {
        printf("  A -> %s: dist=%d, path=[", names[v], dist[v]);
        print_path(parent, 0, v);
        printf("]\n");
    }

    free_wg(&g);
    return 0;
}
```

## Explanation

### Step-by-step trace

```
Graph: A-B(4), A-C(2), B-C(1), B-D(3), C-D(5), C-E(6), D-E(2)

     A ---4--- B
     |       / |
    2|     1/  3
     |    /    |
     C --5--- D
     |         |
    6|        2|
     |         |
     E --------+

Iteration 1: Pick A (dist=0)
  Relax A→B: 0+4=4 < ∞  → dist[B]=4
  Relax A→C: 0+2=2 < ∞  → dist[C]=2
  Visited: {A}
  dist: {A:0, B:4, C:2, D:∞, E:∞}

Iteration 2: Pick C (dist=2, smallest unvisited)
  Relax C→B: 2+1=3 < 4  → dist[B]=3  ← improved!
  Relax C→D: 2+5=7 < ∞  → dist[D]=7
  Relax C→E: 2+6=8 < ∞  → dist[E]=8
  Visited: {A, C}
  dist: {A:0, B:3, C:2, D:7, E:8}

Iteration 3: Pick B (dist=3)
  Relax B→D: 3+3=6 < 7  → dist[D]=6  ← improved!
  Visited: {A, C, B}
  dist: {A:0, B:3, C:2, D:6, E:8}

Iteration 4: Pick D (dist=6)
  Relax D→E: 6+2=8 = 8  → no improvement
  Visited: {A, C, B, D}
  dist: {A:0, B:3, C:2, D:6, E:8}

Iteration 5: Pick E (dist=8)
  No unvisited neighbors
  Done!

Shortest paths:
  A→A: 0
  A→C: 2 (direct)
  A→B: 3 (A→C→B)
  A→D: 6 (A→C→B→D)
  A→E: 8 (A→C→E or A→C→B→D→E)
```

### The "stale entry" trick

The heap-based version may add the same vertex to the heap multiple times (each time we find a shorter distance). When we pop a vertex and its distance is larger than our current best, it's a **stale entry** — we skip it. This is simpler than implementing a decrease-key operation on the heap.

### Complexity comparison

| Version | Time | Space | Best for |
|---------|------|-------|----------|
| Naive (linear scan) | O(V²) | O(V) | Dense graphs (E ≈ V²) |
| Binary heap | O((V+E) log V) | O(V+E) | Sparse graphs (E << V²) |
| Fibonacci heap | O(V log V + E) | O(V+E) | Theory; rarely used in practice |

For sparse graphs (the common case), the heap version is significantly faster. For V=10000 and E=30000: naive does ~10^8 operations, heap does ~10^5.

## Caution

- **Dijkstra does NOT work with negative edge weights.** Once a vertex is "finalized" (visited), its distance is never updated. A negative edge could create a shorter path through a vertex we already finalized.
- **Don't forget the stale entry check.** Without `if (d > dist[u]) continue;`, the heap version processes the same vertex multiple times, degrading to potentially worse than O(V²).
- **Use `Infinity` (JS) or `INT_MAX` (C) carefully.** Adding a weight to infinity causes overflow in C. Always check before adding.
- **The parent array gives ONE shortest path.** There may be multiple shortest paths of equal length; Dijkstra only tracks one (depending on tie-breaking).

## Tips

- Dijkstra is the go-to for "find shortest/cheapest/fastest route" problems with non-negative weights. When an interviewer says "shortest path," think Dijkstra first.
- For graphs with negative edges, use Bellman-Ford (Tutorial 03). For graphs with only 0 and 1 weights, use 0-1 BFS (a deque-based trick).
- The heap-based Dijkstra is essentially BFS with a priority queue instead of a regular queue. This perspective makes it easy to remember.
- In practice, A* search (Dijkstra + heuristic) is used for point-to-point shortest paths in maps. It's Dijkstra with a guided priority that steers toward the target.

## Practice exercises

1. **Multi-destination:** Modify Dijkstra to stop early when a specific target vertex is reached (instead of computing all shortest paths). How much time does this save in the worst case? Best case?

2. **Path count:** Modify Dijkstra to also count the *number* of shortest paths to each vertex. (Hint: when relaxation finds an equal-distance path, increment a counter instead of updating.)

3. **Network delay:** Given a network of n servers with directed weighted edges representing message latency, and a source server, find the minimum time for a broadcast message to reach ALL servers. If any server is unreachable, return -1.
