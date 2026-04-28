---
id: weighted-graphs-shortest-path
phase: 18
phase_title: Graphs Shortest Paths
sequence: 1
title: Weighted Graphs and the Shortest Path Problem
hints:
  - In a weighted graph each edge has a cost — the shortest path minimizes total cost, not number of edges
  - BFS finds shortest paths only in unweighted graphs — weighted graphs need algorithms like Dijkstra or Bellman-Ford
---

## Description

In Phase 17, BFS found shortest paths by counting edges. But real-world problems have costs: roads have distances, flights have prices, networks have latencies. When edges have different weights, the path with the fewest edges isn't necessarily the cheapest.

Imagine planning a road trip. The route with the fewest turns might take you through mountain passes. A longer route on highways could be faster. You need an algorithm that considers edge weights — not just edge count.

### The shortest path problem

Given a weighted graph G and a source vertex s, find the path from s to every other vertex that minimizes the **total weight** (sum of edge weights along the path).

```
        10
   A -------- B
   |          |
  3|          |1
   |    4     |
   C -------- D
   |
  2|
   |
   E

BFS shortest path A → D: A → B → D (2 edges)
  Total weight: 10 + 1 = 11

Actual shortest path A → D: A → C → D (2 edges)
  Total weight: 3 + 4 = 7

BFS gives wrong answer with weights!
```

### Variants of the shortest path problem

| Variant | Description | Algorithm |
|---------|-------------|-----------|
| Single-source, unweighted | Shortest path from one vertex to all others | BFS (Phase 17) |
| Single-source, non-negative weights | Shortest path from one vertex to all others | Dijkstra (Tutorial 02) |
| Single-source, any weights | Handles negative edges | Bellman-Ford (Tutorial 03) |
| All-pairs | Shortest path between every pair | Floyd-Warshall |
| Single-source, unweighted | Review and optimization | Tutorial 04 |

### Negative weights and negative cycles

Most shortest path discussions assume non-negative weights. Negative weights are rare but legal — they mean traversing an edge reduces total cost (like a discount or refund).

However, a **negative cycle** (a cycle whose total weight is negative) makes shortest paths undefined — you can loop forever, reducing the cost infinitely.

```
Negative weight (OK):           Negative cycle (UNDEFINED):
   A --(-2)-→ B --3-→ C           A --1-→ B
                                   ↑       |
   Shortest A→C = -2+3 = 1        |      -3
                                   |       |
                                   D ←-1-- C
                                   Cycle: B→C→D→A = -3+(-1)+1 = -3
                                   Go around again: -6, -9, -12, ...
```

### Relaxation — the core idea

Every shortest path algorithm uses **relaxation**: if we find a shorter path to a vertex through some intermediate vertex, we update our estimate.

```
FUNCTION relax(u, v, weight):
    IF dist[u] + weight < dist[v]:
        dist[v] = dist[u] + weight
        parent[v] = u
```

Think of it like a spring (or rubber band) being "relaxed" to its natural length. Each relaxation brings our distance estimate closer to the true shortest path.

## Pseudocode

```
// Weighted graph representation
STRUCTURE WeightedEdge:
    destination
    weight

STRUCTURE WeightedGraph:
    adjacencyList: MAP of vertex → LIST of WeightedEdge

FUNCTION addEdge(graph, u, v, weight):
    APPEND WeightedEdge(v, weight) TO graph[u]
    APPEND WeightedEdge(u, weight) TO graph[v]  // If undirected

// Naive approach: try all paths (exponential — don't use!)
FUNCTION naiveShortestPath(graph, source, target):
    IF source = target:
        RETURN 0

    bestDist = INFINITY
    FOR each edge (source, v, w) IN graph:
        d = w + naiveShortestPath(graph, v, target)
        bestDist = MIN(bestDist, d)

    RETURN bestDist

// Relaxation
FUNCTION relax(dist, parent, u, v, weight):
    IF dist[u] + weight < dist[v]:
        dist[v] = dist[u] + weight
        parent[v] = u
        RETURN TRUE  // Updated
    RETURN FALSE     // No improvement
```

## JavaScript implementation

```javascript
class WeightedGraph {
    constructor(directed = false) {
        this.adj = new Map();
        this.directed = directed;
    }

    addVertex(v) {
        if (!this.adj.has(v)) this.adj.set(v, []);
    }

    addEdge(u, v, weight) {
        this.addVertex(u);
        this.addVertex(v);
        this.adj.get(u).push({ node: v, weight });
        if (!this.directed) {
            this.adj.get(v).push({ node: u, weight });
        }
    }

    neighbors(v) { return this.adj.get(v) || []; }
    vertices() { return [...this.adj.keys()]; }
}

// --- Relaxation utility ---

function relax(dist, parent, u, v, weight) {
    if (dist.get(u) + weight < dist.get(v)) {
        dist.set(v, dist.get(u) + weight);
        parent.set(v, u);
        return true;
    }
    return false;
}

// --- Path reconstruction ---

function reconstructPath(parent, source, target) {
    if (!parent.has(target) && target !== source) return null;
    const path = [];
    let current = target;
    while (current !== null && current !== undefined) {
        path.unshift(current);
        current = parent.get(current);
    }
    if (path[0] !== source) return null;
    return path;
}

// --- Brute force: try all paths (for comparison only) ---

function bruteForceShortestPath(graph, source, target) {
    let callCount = 0;

    function dfs(v, visited) {
        callCount++;
        if (v === target) return 0;

        visited.add(v);
        let best = Infinity;

        for (const { node: u, weight } of graph.neighbors(v)) {
            if (!visited.has(u)) {
                const d = dfs(u, visited);
                if (d !== Infinity) {
                    best = Math.min(best, weight + d);
                }
            }
        }

        visited.delete(v);
        return best;
    }

    const dist = dfs(source, new Set());
    return { dist, callCount };
}

// === Demonstrations ===

// Demo 1: Why BFS fails with weights
console.log("=== Why BFS fails with weights ===\n");

const g1 = new WeightedGraph();
g1.addEdge("A", "B", 10);
g1.addEdge("A", "C", 3);
g1.addEdge("B", "D", 1);
g1.addEdge("C", "D", 4);
g1.addEdge("C", "E", 2);

// BFS would find A→B→D (2 edges, weight 11)
// Shortest path is A→C→D (2 edges, weight 7)

console.log("Graph:");
for (const v of g1.vertices()) {
    const edges = g1.neighbors(v).map(e => `${e.node}(${e.weight})`);
    console.log(`  ${v}: [${edges.join(", ")}]`);
}

// BFS gives wrong answer
function bfsPath(graph, source, target) {
    const visited = new Set([source]);
    const queue = [source];
    const parent = new Map([[source, null]]);
    let front = 0;

    while (front < queue.length) {
        const v = queue[front++];
        if (v === target) break;
        for (const { node: u } of graph.neighbors(v)) {
            if (!visited.has(u)) {
                visited.add(u);
                parent.set(u, v);
                queue.push(u);
            }
        }
    }
    return reconstructPath(parent, source, target);
}

const bfsResult = bfsPath(g1, "A", "D");
console.log("\nBFS path A→D:", bfsResult.join(" → "));

// Calculate BFS path weight
let bfsWeight = 0;
for (let i = 0; i < bfsResult.length - 1; i++) {
    const edge = g1.neighbors(bfsResult[i]).find(e => e.node === bfsResult[i + 1]);
    bfsWeight += edge.weight;
}
console.log("BFS path weight:", bfsWeight);

const bf = bruteForceShortestPath(g1, "A", "D");
console.log("True shortest distance:", bf.dist);
console.log("(BFS found a longer path!)");

// Demo 2: The relaxation process
console.log("\n=== Relaxation step by step ===\n");

const dist = new Map();
const parent = new Map();
for (const v of g1.vertices()) {
    dist.set(v, Infinity);
    parent.set(v, null);
}
dist.set("A", 0);

console.log("Initial distances:", [...dist.entries()].map(([k, v]) =>
    `${k}:${v === Infinity ? "∞" : v}`).join(", "));

// Relax edges from A
for (const { node, weight } of g1.neighbors("A")) {
    const relaxed = relax(dist, parent, "A", node, weight);
    console.log(`Relax A→${node} (w=${weight}): ` +
                `dist[${node}] = ${dist.get(node)}` +
                (relaxed ? " ✓ updated" : " — no change"));
}

// Relax edges from C
for (const { node, weight } of g1.neighbors("C")) {
    if (node === "A") continue;
    const relaxed = relax(dist, parent, "C", node, weight);
    console.log(`Relax C→${node} (w=${weight}): ` +
                `dist[${node}] = ${dist.get(node)}` +
                (relaxed ? " ✓ updated" : " — no change"));
}

console.log("\nFinal distances:", [...dist.entries()].map(([k, v]) =>
    `${k}:${v === Infinity ? "∞" : v}`).join(", "));

// Demo 3: Brute force complexity explosion
console.log("\n=== Brute force complexity ===\n");

function buildCompleteGraph(n) {
    const g = new WeightedGraph();
    for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
            g.addEdge(i, j, Math.floor(Math.random() * 20) + 1);
        }
    }
    return g;
}

for (const n of [5, 8, 10, 12]) {
    const g = buildCompleteGraph(n);
    const result = bruteForceShortestPath(g, 0, n - 1);
    console.log(`n=${String(n).padStart(2)}: shortest=${String(result.dist).padStart(3)}, ` +
                `recursive calls=${result.callCount}`);
}
console.log("(Calls grow exponentially — we need a smarter approach!)");

// Demo 4: Negative weights example
console.log("\n=== Negative weights ===\n");

const neg = new WeightedGraph(true);
neg.addEdge("A", "B", 4);
neg.addEdge("A", "C", 2);
neg.addEdge("B", "D", 3);
neg.addEdge("C", "B", -2);  // Negative weight
neg.addEdge("C", "D", 6);

console.log("Graph with negative weight (C→B = -2):");
for (const v of neg.vertices()) {
    const edges = neg.neighbors(v).map(e => `${e.node}(${e.weight})`);
    console.log(`  ${v}: [${edges.join(", ")}]`);
}
console.log("\nPath A→B→D: 4 + 3 = 7");
console.log("Path A→C→B→D: 2 + (-2) + 3 = 3  ← shorter!");
console.log("(Dijkstra can't handle this — we need Bellman-Ford)");

// Demo 5: Shortest path applications
console.log("\n=== Real-world applications ===\n");

const network = new WeightedGraph();
network.addEdge("Server-A", "Server-B", 5);   // 5ms latency
network.addEdge("Server-A", "Server-C", 12);
network.addEdge("Server-B", "Server-D", 3);
network.addEdge("Server-B", "Server-C", 4);
network.addEdge("Server-C", "Server-D", 2);
network.addEdge("Server-C", "Server-E", 8);
network.addEdge("Server-D", "Server-E", 7);

console.log("Network latency graph (ms):");
for (const v of network.vertices()) {
    const edges = network.neighbors(v).map(e => `${e.node}(${e.weight}ms)`);
    console.log(`  ${v}: [${edges.join(", ")}]`);
}
console.log("\nWhich path from Server-A to Server-E has minimum latency?");
console.log("(We'll answer this with Dijkstra in Tutorial 02!)");
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>
#include <limits.h>

#define MAX_V 20
#define INF INT_MAX

/* Weighted adjacency list */
typedef struct Edge {
    int dest;
    int weight;
    struct Edge *next;
} Edge;

typedef struct {
    Edge *heads[MAX_V];
    int size;
    bool directed;
} WGraph;

void wgraph_init(WGraph *g, int size, bool directed) {
    g->size = size;
    g->directed = directed;
    for (int i = 0; i < size; i++) g->heads[i] = NULL;
}

void wgraph_add_edge(WGraph *g, int u, int v, int weight) {
    Edge *e1 = malloc(sizeof(Edge));
    e1->dest = v; e1->weight = weight;
    e1->next = g->heads[u]; g->heads[u] = e1;
    if (!g->directed) {
        Edge *e2 = malloc(sizeof(Edge));
        e2->dest = u; e2->weight = weight;
        e2->next = g->heads[v]; g->heads[v] = e2;
    }
}

/* --- Relaxation --- */

bool relax(int dist[], int parent[], int u, int v, int weight) {
    if (dist[u] != INF && dist[u] + weight < dist[v]) {
        dist[v] = dist[u] + weight;
        parent[v] = u;
        return true;
    }
    return false;
}

/* --- Path reconstruction --- */

void print_path(int parent[], int source, int target) {
    if (target == source) {
        printf("%d", source);
        return;
    }
    if (parent[target] == -1) {
        printf("no path");
        return;
    }
    print_path(parent, source, parent[target]);
    printf(" -> %d", target);
}

/* --- Brute force shortest path --- */

int call_count;

int brute_force(WGraph *g, int v, int target, bool visited[]) {
    call_count++;
    if (v == target) return 0;

    visited[v] = true;
    int best = INF;

    for (Edge *e = g->heads[v]; e != NULL; e = e->next) {
        if (!visited[e->dest]) {
            int d = brute_force(g, e->dest, target, visited);
            if (d != INF && e->weight + d < best) {
                best = e->weight + d;
            }
        }
    }

    visited[v] = false;
    return best;
}

void free_wgraph(WGraph *g) {
    for (int i = 0; i < g->size; i++) {
        Edge *e = g->heads[i];
        while (e) { Edge *next = e->next; free(e); e = next; }
    }
}

int main(void) {
    /* Demo: Why BFS fails */
    printf("=== Why BFS fails with weights ===\n\n");
    /* 0=A, 1=B, 2=C, 3=D, 4=E */
    WGraph g;
    wgraph_init(&g, 5, false);
    wgraph_add_edge(&g, 0, 1, 10);  /* A-B: 10 */
    wgraph_add_edge(&g, 0, 2, 3);   /* A-C: 3  */
    wgraph_add_edge(&g, 1, 3, 1);   /* B-D: 1  */
    wgraph_add_edge(&g, 2, 3, 4);   /* C-D: 4  */
    wgraph_add_edge(&g, 2, 4, 2);   /* C-E: 2  */

    printf("BFS path A->D: A->B->D, weight = 10+1 = 11\n");
    printf("True shortest: A->C->D, weight = 3+4 = 7\n\n");

    /* Demo: Relaxation */
    printf("=== Relaxation ===\n\n");
    int dist[5];
    int parent[5];
    for (int i = 0; i < 5; i++) { dist[i] = INF; parent[i] = -1; }
    dist[0] = 0;

    printf("Initial: dist[A]=0, all others=INF\n");

    /* Relax from A */
    for (Edge *e = g.heads[0]; e != NULL; e = e->next) {
        bool updated = relax(dist, parent, 0, e->dest, e->weight);
        printf("Relax A->%d (w=%d): dist[%d]=%d %s\n",
               e->dest, e->weight, e->dest, dist[e->dest],
               updated ? "updated" : "no change");
    }

    /* Relax from C (vertex 2) */
    for (Edge *e = g.heads[2]; e != NULL; e = e->next) {
        if (e->dest == 0) continue;
        bool updated = relax(dist, parent, 2, e->dest, e->weight);
        printf("Relax C->%d (w=%d): dist[%d]=%d %s\n",
               e->dest, e->weight, e->dest, dist[e->dest],
               updated ? "updated" : "no change");
    }

    /* Brute force complexity */
    printf("\n=== Brute force complexity ===\n\n");
    for (int n = 5; n <= 12; n += 2) {
        WGraph complete;
        wgraph_init(&complete, n, false);
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++)
                wgraph_add_edge(&complete, i, j, (i + j) % 20 + 1);

        call_count = 0;
        bool vis[MAX_V] = {false};
        int d = brute_force(&complete, 0, n - 1, vis);
        printf("n=%2d: shortest=%3d, calls=%d\n", n, d, call_count);
        free_wgraph(&complete);
    }

    free_wgraph(&g);
    return 0;
}
```

## Explanation

### Why BFS breaks with weights

BFS processes vertices in FIFO order — the vertex discovered first is processed first. This guarantees shortest paths when all edges have the same cost, because "discovered first" equals "fewest edges" equals "lowest cost."

With different weights, "fewest edges" ≠ "lowest cost." BFS might process B (distance 10 from A via one edge) before discovering that A→C→D (two edges, cost 7) is cheaper. By the time it gets to D through C, it's already committed to the costlier path.

### Relaxation is the universal building block

Every shortest path algorithm — Dijkstra, Bellman-Ford, Floyd-Warshall — is just different strategies for applying relaxation in the right order:

- **Dijkstra:** Relax edges from the nearest unprocessed vertex (greedy)
- **Bellman-Ford:** Relax all edges V-1 times (brute force, but handles negatives)
- **Floyd-Warshall:** Relax through every possible intermediate vertex (all-pairs)

### The brute force problem

Trying all possible paths is correct but exponential. In a complete graph with n vertices, the number of simple paths from source to target can be (n-2)! (factorial). For n=20, that's about 10^15 paths — a computer checking a billion paths per second would take over a year.

Dijkstra's algorithm solves this in O(E log V) — for n=20 with ~190 edges, that's about 1000 operations. The power of algorithmic thinking.

## Caution

- **Never use BFS for weighted shortest paths.** It's the most common mistake in graph problems. BFS works only when all edge weights are equal (or all are 1).
- **Negative weights are not the same as negative cycles.** An edge with weight -3 is fine — it just means traversing it reduces cost. A cycle with total negative weight is the problem, because you can loop forever.
- **Integer overflow during relaxation.** When `dist[u] = INT_MAX` and you add a weight, the sum overflows. Always check for infinity before adding.
- **Shortest path is undefined with negative cycles.** If a negative cycle is reachable from the source, there is no finite shortest path. Bellman-Ford (Tutorial 03) can detect this.

## Tips

- When you see a shortest path problem, immediately ask: "Are there negative weights?" If no → Dijkstra (Tutorial 02). If yes → Bellman-Ford (Tutorial 03).
- In unweighted graphs, you can still use Dijkstra (treating all weights as 1), but BFS is simpler and equally fast.
- The relaxation concept reappears in dynamic programming (Phase 21). DP on DAGs is essentially shortest paths with relaxation in topological order.

## Practice exercises

1. **Path weight calculator:** Write a function that takes a weighted graph and a path (list of vertices) and returns the total weight. Return -1 if any edge in the path doesn't exist.

2. **All paths with weights:** Modify the brute-force DFS to find *all* paths from source to target, sorted by total weight. Print each path and its cost. Test on a graph with 6 vertices.

3. **Negative cycle detector (manual):** Given the following directed graph, determine by hand whether it contains a negative cycle: edges A→B(4), B→C(-6), C→D(3), D→B(2), A→D(5). Trace the cycle and sum the weights.
