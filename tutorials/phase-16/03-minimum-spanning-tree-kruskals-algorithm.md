---
id: kruskal-mst
phase: 16
phase_title: Graphs Advanced
sequence: 3
title: Minimum Spanning Tree — Kruskal's Algorithm
hints:
  - A minimum spanning tree connects all vertices with the minimum total edge weight — it has exactly V-1 edges and no cycles
  - Kruskal's algorithm sorts edges by weight and greedily adds the cheapest edge that doesn't create a cycle, using Union-Find for cycle detection
---

## Description

Imagine you're an internet service provider connecting houses in a neighborhood with fiber optic cables. Running cable between any two houses has a cost. You want to connect *all* houses using the *minimum total cable length*. You don't need multiple paths between houses — just one connected network.

This is the **Minimum Spanning Tree (MST)** problem: find a subset of edges that connects all vertices with the minimum total weight, forming a tree (connected, no cycles, V-1 edges).

### Properties of MSTs

```
Graph:                          MST (total weight 16):
   A --7-- B                       A      B
   |\ 5   /|                      |      |
   | \   / |                     5|     3|
  3|  \ /  |9                     |      |
   |   X   |                      C --4-- D --4-- E
   |  / \  |
   | /   \ |
   C --4-- D --4-- E
       8

All vertices connected, V-1 = 4 edges, no cycles.
```

- An MST always has **exactly V-1 edges** (because it's a tree)
- An MST is **not unique** if multiple edges have equal weight
- An MST **minimizes total weight**, not individual path weights

### Kruskal's algorithm

1. Sort all edges by weight (ascending)
2. For each edge (in order): if it doesn't create a cycle, add it to the MST
3. Stop when you have V-1 edges

Cycle detection uses Union-Find (Tutorial 02) — if both endpoints of an edge are in the same set, adding it would create a cycle.

### Why greedy works

Kruskal's greedy choice is provably optimal. Intuitively: the cheapest edge that doesn't create a cycle must be in some MST. If it weren't, we could swap it for a more expensive edge in the MST and reduce the total weight — contradicting minimality.

This is called the **Cut Property**: for any cut (partition of vertices into two groups), the lightest edge crossing the cut is in the MST.

## Pseudocode

```
FUNCTION kruskal(vertices, edges):
    SORT edges BY weight (ascending)

    uf = NEW UnionFind(|vertices|)
    mst = []

    FOR each edge (u, v, weight) IN sorted edges:
        IF NOT uf.connected(u, v):
            uf.union(u, v)
            APPEND (u, v, weight) TO mst

        IF |mst| = |vertices| - 1:
            BREAK  // MST complete

    IF |mst| < |vertices| - 1:
        RETURN "Graph is disconnected — no MST exists"

    RETURN mst
```

## JavaScript implementation

```javascript
// Union-Find (from Tutorial 02)
class UnionFind {
    constructor(n) {
        this.parent = Array.from({ length: n }, (_, i) => i);
        this.rank = new Array(n).fill(0);
        this.count = n;
    }

    find(x) {
        if (this.parent[x] !== x)
            this.parent[x] = this.find(this.parent[x]);
        return this.parent[x];
    }

    union(x, y) {
        const rx = this.find(x), ry = this.find(y);
        if (rx === ry) return false;
        if (this.rank[rx] < this.rank[ry]) this.parent[rx] = ry;
        else if (this.rank[rx] > this.rank[ry]) this.parent[ry] = rx;
        else { this.parent[ry] = rx; this.rank[rx]++; }
        this.count--;
        return true;
    }

    connected(x, y) { return this.find(x) === this.find(y); }
}

// --- Kruskal's Algorithm ---

function kruskal(V, edges) {
    // Sort edges by weight
    const sorted = [...edges].sort((a, b) => a.weight - b.weight);

    const uf = new UnionFind(V);
    const mst = [];
    let totalWeight = 0;
    const trace = [];

    for (const edge of sorted) {
        const { u, v, weight } = edge;
        if (uf.connected(u, v)) {
            trace.push({ edge, action: "skip (cycle)" });
            continue;
        }

        uf.union(u, v);
        mst.push(edge);
        totalWeight += weight;
        trace.push({ edge, action: "add" });

        if (mst.length === V - 1) break;
    }

    return {
        mst,
        totalWeight,
        isConnected: mst.length === V - 1,
        trace
    };
}

// === Demonstrations ===

// Demo 1: Step-by-step trace
console.log("=== Kruskal's Algorithm — Step by Step ===\n");

const edges1 = [
    { u: 0, v: 1, weight: 7 },   // A-B
    { u: 0, v: 2, weight: 3 },   // A-C
    { u: 0, v: 3, weight: 5 },   // A-D
    { u: 1, v: 3, weight: 9 },   // B-D
    { u: 1, v: 4, weight: 3 },   // B-E
    { u: 2, v: 3, weight: 4 },   // C-D
    { u: 2, v: 3, weight: 8 },   // C-D (another edge)
    { u: 3, v: 4, weight: 4 },   // D-E
];

const labels = ["A", "B", "C", "D", "E"];
const result1 = kruskal(5, edges1);

console.log("Edges sorted by weight:");
for (const { edge, action } of result1.trace) {
    const from = labels[edge.u], to = labels[edge.v];
    console.log(`  ${from}-${to} (w=${edge.weight}): ${action}`);
}
console.log(`\nMST edges:`);
for (const e of result1.mst) {
    console.log(`  ${labels[e.u]}-${labels[e.v]} (w=${e.weight})`);
}
console.log(`Total weight: ${result1.totalWeight}`);

// Demo 2: Network infrastructure
console.log("\n=== Network infrastructure ===\n");

const cities = ["NYC", "Boston", "Chicago", "Denver", "LA", "Seattle", "Miami"];
const cityEdges = [
    { u: 0, v: 1, weight: 215 },  // NYC-Boston
    { u: 0, v: 6, weight: 1280 }, // NYC-Miami
    { u: 0, v: 2, weight: 790 },  // NYC-Chicago
    { u: 1, v: 2, weight: 860 },  // Boston-Chicago
    { u: 2, v: 3, weight: 920 },  // Chicago-Denver
    { u: 2, v: 5, weight: 1745 }, // Chicago-Seattle
    { u: 3, v: 4, weight: 830 },  // Denver-LA
    { u: 3, v: 5, weight: 1020 }, // Denver-Seattle
    { u: 4, v: 5, weight: 960 },  // LA-Seattle
    { u: 4, v: 6, weight: 2340 }, // LA-Miami
];

const netResult = kruskal(7, cityEdges);
console.log("Cheapest way to connect all cities:");
for (const e of netResult.mst) {
    console.log(`  ${cities[e.u]} — ${cities[e.v]}: ${e.weight} miles`);
}
console.log(`Total cable: ${netResult.totalWeight} miles`);

// Compare with total of all edges
const totalAll = cityEdges.reduce((s, e) => s + e.weight, 0);
console.log(`Savings: ${totalAll - netResult.totalWeight} miles ` +
            `(${((1 - netResult.totalWeight / totalAll) * 100).toFixed(1)}%)`);

// Demo 3: Disconnected graph
console.log("\n=== Disconnected graph ===\n");

const discEdges = [
    { u: 0, v: 1, weight: 5 },
    { u: 2, v: 3, weight: 3 },
];
const discResult = kruskal(4, discEdges);
console.log("MST possible:", discResult.isConnected);
console.log("Edges found:", discResult.mst.length, "of", 3, "needed");

// Demo 4: Performance
console.log("\n=== Performance ===\n");

function randomGraph(V, E) {
    const edges = [];
    for (let i = 0; i < E; i++) {
        const u = Math.floor(Math.random() * V);
        let v = Math.floor(Math.random() * V);
        if (v === u) v = (u + 1) % V;
        edges.push({ u, v, weight: Math.floor(Math.random() * 1000) + 1 });
    }
    // Ensure connectivity
    for (let i = 0; i < V - 1; i++) {
        edges.push({ u: i, v: i + 1, weight: Math.floor(Math.random() * 1000) + 1 });
    }
    return edges;
}

for (const V of [100, 1000, 10000]) {
    const E = V * 5;
    const edges = randomGraph(V, E);
    const start = performance.now();
    const result = kruskal(V, edges);
    const elapsed = performance.now() - start;
    console.log(`V=${String(V).padStart(5)}, E=${String(E).padStart(5)}: ` +
                `${elapsed.toFixed(2)}ms, MST weight=${result.totalWeight}`);
}

// Demo 5: MST vs shortest path
console.log("\n=== MST ≠ shortest paths ===\n");

console.log("Important distinction:");
console.log("  MST minimizes TOTAL edge weight (connecting all vertices)");
console.log("  Shortest path minimizes INDIVIDUAL path weight (A to B)");
console.log("\n  The MST path from A to B is NOT necessarily the shortest path!");
console.log("  Example: MST might go A-C-D-B (total MST is cheap)");
console.log("  but shortest path A-B (direct) could be shorter for that pair.");
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>

#define MAX_V 100
#define MAX_E 1000

/* Union-Find */
int parent[MAX_V], uf_rank[MAX_V];

void uf_init(int n) {
    for (int i = 0; i < n; i++) {
        parent[i] = i;
        uf_rank[i] = 0;
    }
}

int uf_find(int x) {
    if (parent[x] != x) parent[x] = uf_find(parent[x]);
    return parent[x];
}

int uf_union(int x, int y) {
    int rx = uf_find(x), ry = uf_find(y);
    if (rx == ry) return 0;
    if (uf_rank[rx] < uf_rank[ry]) parent[rx] = ry;
    else if (uf_rank[rx] > uf_rank[ry]) parent[ry] = rx;
    else { parent[ry] = rx; uf_rank[rx]++; }
    return 1;
}

/* Edge */
typedef struct {
    int u, v, weight;
} Edge;

int cmp_edge(const void *a, const void *b) {
    return ((Edge *)a)->weight - ((Edge *)b)->weight;
}

/* Kruskal's Algorithm */
int kruskal(int V, Edge edges[], int E, Edge mst[]) {
    qsort(edges, E, sizeof(Edge), cmp_edge);
    uf_init(V);

    int mst_count = 0;
    int total_weight = 0;

    for (int i = 0; i < E && mst_count < V - 1; i++) {
        if (uf_union(edges[i].u, edges[i].v)) {
            mst[mst_count++] = edges[i];
            total_weight += edges[i].weight;
        }
    }

    return mst_count == V - 1 ? total_weight : -1;
}

int main(void) {
    /* Demo graph */
    printf("=== Kruskal's Algorithm ===\n\n");

    Edge edges[] = {
        {0, 1, 7}, {0, 2, 3}, {0, 3, 5},
        {1, 3, 9}, {1, 4, 3}, {2, 3, 4}, {3, 4, 4}
    };
    int E = 7, V = 5;
    char *labels[] = {"A", "B", "C", "D", "E"};

    /* Sort and print */
    qsort(edges, E, sizeof(Edge), cmp_edge);
    printf("Edges sorted by weight:\n");
    for (int i = 0; i < E; i++) {
        printf("  %s-%s: %d\n", labels[edges[i].u], labels[edges[i].v],
               edges[i].weight);
    }

    Edge mst[MAX_V];
    int total = kruskal(V, edges, E, mst);

    printf("\nMST edges:\n");
    for (int i = 0; i < V - 1; i++) {
        printf("  %s-%s: %d\n", labels[mst[i].u], labels[mst[i].v],
               mst[i].weight);
    }
    printf("Total weight: %d\n", total);

    /* City network */
    printf("\n=== City network ===\n\n");
    Edge city_edges[] = {
        {0, 1, 215}, {0, 6, 1280}, {0, 2, 790},
        {1, 2, 860}, {2, 3, 920}, {2, 5, 1745},
        {3, 4, 830}, {3, 5, 1020}, {4, 5, 960}, {4, 6, 2340}
    };
    char *city_names[] = {"NYC", "Boston", "Chicago", "Denver",
                          "LA", "Seattle", "Miami"};

    Edge city_mst[MAX_V];
    int city_total = kruskal(7, city_edges, 10, city_mst);

    printf("Cheapest network:\n");
    for (int i = 0; i < 6; i++) {
        printf("  %s - %s: %d miles\n",
               city_names[city_mst[i].u], city_names[city_mst[i].v],
               city_mst[i].weight);
    }
    printf("Total: %d miles\n", city_total);

    return 0;
}
```

## Explanation

### Kruskal step-by-step trace

```
Edges sorted: A-C(3), B-E(3), C-D(4), D-E(4), A-D(5), A-B(7), C-D(8), B-D(9)

Step 1: A-C(3)  → A and C disconnected → ADD     MST: {A-C}
Step 2: B-E(3)  → B and E disconnected → ADD     MST: {A-C, B-E}
Step 3: C-D(4)  → C and D disconnected → ADD     MST: {A-C, B-E, C-D}
Step 4: D-E(4)  → D and E disconnected → ADD     MST: {A-C, B-E, C-D, D-E}
         (D's set = {A,C,D}, E's set = {B,E} → merge)

4 edges = V-1 = 5-1 → DONE!
Total weight: 3 + 3 + 4 + 4 = 14

Skipped: A-D(5), A-B(7), C-D(8), B-D(9) — all would create cycles.
```

### Time complexity

| Step | Complexity |
|------|-----------|
| Sort edges | O(E log E) |
| Process edges (Union-Find) | O(E × α(V)) ≈ O(E) |
| **Total** | **O(E log E)** |

Since E ≤ V², we have log E ≤ 2 log V, so the complexity is also O(E log V).

### The Cut Property (why Kruskal works)

**Theorem:** For any cut (partition of vertices into two groups S and V-S), the minimum-weight edge crossing the cut must be in some MST.

**Proof sketch:** Suppose edge e is the lightest crossing edge but isn't in MST T. Adding e to T creates a cycle. This cycle must cross the cut at least once more (via some edge f). Since weight(e) ≤ weight(f), replacing f with e gives a tree T' with weight ≤ weight of T. So T' is also an MST containing e.

Kruskal's greedy choice always picks the lightest available edge that doesn't create a cycle. This edge is the lightest edge crossing the cut between the two components it connects — so by the Cut Property, it belongs in the MST.

## Caution

- **MST is not the same as shortest path tree.** The MST path between two vertices may not be the shortest path. MST minimizes *total* weight, not individual paths.
- **Kruskal's requires an edge list.** If your graph is in adjacency list format, you need to extract all edges first. For dense graphs, Prim's algorithm (Tutorial 04) with an adjacency matrix may be more natural.
- **Equal-weight edges can produce different MSTs.** If multiple edges have the same weight, different tie-breaking produces different valid MSTs. All have the same total weight.
- **Disconnected graphs have no MST.** Kruskal's will produce a minimum spanning *forest* (one tree per component), but not a single spanning tree.

## Tips

- Kruskal's is the go-to MST algorithm for sparse graphs (E << V²) because sorting E edges is fast.
- For dense graphs (E ≈ V²), Prim's algorithm (Tutorial 04) with a heap is O(E log V), the same as Kruskal's. But with an adjacency matrix, Prim's can be O(V²) — faster than sorting V² edges.
- MST applications: network design, clustering (remove the most expensive edges from the MST), image segmentation, and approximation algorithms for NP-hard problems.

## Practice exercises

1. **MST uniqueness:** Write a function that determines whether a graph's MST is unique. (Hint: if any non-MST edge has the same weight as an MST edge it could replace, the MST might not be unique.)

2. **Second-best MST:** Find the MST with the second-smallest total weight. (Hint: for each non-MST edge, find which MST edge it could replace, and pick the swap that increases total weight the least.)

3. **Clustering:** Given n points in 2D and a number k, divide the points into k clusters such that the minimum distance between any two points in different clusters is maximized. (Hint: build the MST, then remove the k-1 most expensive edges.)
