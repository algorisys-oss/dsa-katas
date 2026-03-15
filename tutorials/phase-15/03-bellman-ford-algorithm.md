---
id: bellman-ford
phase: 15
phase_title: Graphs Shortest Paths
sequence: 3
title: Bellman-Ford Algorithm
hints:
  - Bellman-Ford relaxes ALL edges V-1 times — this guarantees finding shortest paths even with negative edge weights
  - After V-1 rounds, one more round of relaxation detects negative cycles — if any distance decreases, a negative cycle exists
---

## Description

Dijkstra is fast and elegant, but it breaks with negative edge weights. Bellman-Ford is the fallback: slower (O(V·E) instead of O((V+E) log V)), but it handles negative weights correctly and can **detect negative cycles**.

Think of Bellman-Ford as the "brute force with a proof." It doesn't try to be clever about which vertex to process next. Instead, it simply relaxes every edge, V-1 times. The proof: any shortest path has at most V-1 edges (otherwise it has a cycle, which can't be part of a shortest path in a graph without negative cycles). So after V-1 rounds of relaxing all edges, every shortest path has been found.

### Why V-1 rounds?

In the worst case, the shortest path from source to some vertex visits V-1 intermediate vertices (all of them). After round 1, we know the correct distance for all vertices reachable in 1 edge. After round 2, all vertices reachable in 2 edges. After round k, all vertices reachable in k edges. After V-1 rounds, we've covered all possible shortest paths.

```
Worst case: chain graph
  0 → 1 → 2 → 3 → 4

After round 1: dist[1] is correct
After round 2: dist[2] is correct
After round 3: dist[3] is correct
After round 4: dist[4] is correct (V-1 = 4 rounds needed)
```

### Negative cycle detection

After V-1 rounds, all shortest paths are finalized (if no negative cycle exists). If we run one more round and any distance still decreases, it means we can keep reducing distances forever — a **negative cycle** is reachable from the source.

## Pseudocode

```
FUNCTION bellmanFord(graph, source):
    // Step 1: Initialize
    dist = MAP {all vertices → ∞}
    parent = MAP {all vertices → NULL}
    dist[source] = 0

    // Step 2: Relax all edges V-1 times
    FOR i ← 1 TO |V| - 1:
        FOR each edge (u, v, weight) IN graph:
            IF dist[u] ≠ ∞ AND dist[u] + weight < dist[v]:
                dist[v] = dist[u] + weight
                parent[v] = u

    // Step 3: Check for negative cycles
    FOR each edge (u, v, weight) IN graph:
        IF dist[u] ≠ ∞ AND dist[u] + weight < dist[v]:
            RETURN "Negative cycle detected!"

    RETURN (dist, parent)
```

## JavaScript implementation

```javascript
class WeightedGraph {
    constructor(directed = false) {
        this.adj = new Map();
        this.edges = [];  // Store all edges for Bellman-Ford
        this.directed = directed;
    }

    addEdge(u, v, weight) {
        if (!this.adj.has(u)) this.adj.set(u, []);
        if (!this.adj.has(v)) this.adj.set(v, []);
        this.adj.get(u).push({ node: v, weight });
        this.edges.push({ from: u, to: v, weight });
        if (!this.directed) {
            this.adj.get(v).push({ node: u, weight });
            this.edges.push({ from: v, to: u, weight });
        }
    }

    vertices() { return [...this.adj.keys()]; }
}

// --- Bellman-Ford Algorithm ---

function bellmanFord(graph, source) {
    const dist = new Map();
    const parent = new Map();

    // Step 1: Initialize
    for (const v of graph.vertices()) {
        dist.set(v, Infinity);
        parent.set(v, null);
    }
    dist.set(source, 0);

    const V = graph.vertices().length;
    const relaxationLog = [];

    // Step 2: Relax all edges V-1 times
    for (let i = 1; i < V; i++) {
        let anyRelaxed = false;

        for (const { from: u, to: v, weight } of graph.edges) {
            if (dist.get(u) !== Infinity && dist.get(u) + weight < dist.get(v)) {
                dist.set(v, dist.get(u) + weight);
                parent.set(v, u);
                anyRelaxed = true;
                relaxationLog.push({ round: i, edge: `${u}→${v}`, newDist: dist.get(v) });
            }
        }

        // Early termination: if no relaxation happened, we're done
        if (!anyRelaxed) {
            relaxationLog.push({ round: i, edge: "none", newDist: "converged early" });
            break;
        }
    }

    // Step 3: Detect negative cycles
    let hasNegativeCycle = false;
    let negativeCycleVertex = null;

    for (const { from: u, to: v, weight } of graph.edges) {
        if (dist.get(u) !== Infinity && dist.get(u) + weight < dist.get(v)) {
            hasNegativeCycle = true;
            negativeCycleVertex = v;
            break;
        }
    }

    return { dist, parent, hasNegativeCycle, negativeCycleVertex, relaxationLog };
}

// --- Find negative cycle path ---

function findNegativeCycle(graph, source) {
    const dist = new Map();
    const parent = new Map();

    for (const v of graph.vertices()) {
        dist.set(v, Infinity);
        parent.set(v, null);
    }
    dist.set(source, 0);

    const V = graph.vertices().length;

    // Run V rounds (not V-1)
    let lastRelaxed = null;
    for (let i = 0; i < V; i++) {
        lastRelaxed = null;
        for (const { from: u, to: v, weight } of graph.edges) {
            if (dist.get(u) !== Infinity && dist.get(u) + weight < dist.get(v)) {
                dist.set(v, dist.get(u) + weight);
                parent.set(v, u);
                lastRelaxed = v;
            }
        }
    }

    if (lastRelaxed === null) return null;

    // Trace back V times to ensure we're in the cycle
    let v = lastRelaxed;
    for (let i = 0; i < V; i++) {
        v = parent.get(v);
    }

    // Now v is in the cycle — trace it
    const cycle = [];
    let u = v;
    do {
        cycle.push(u);
        u = parent.get(u);
    } while (u !== v);
    cycle.push(v);
    cycle.reverse();

    return cycle;
}

// --- Path reconstruction ---

function getPath(parent, source, target) {
    const path = [];
    let current = target;
    while (current !== null) {
        path.unshift(current);
        current = parent.get(current);
    }
    return path[0] === source ? path : null;
}

// === Demonstrations ===

// Demo 1: Graph with negative edges (no negative cycle)
console.log("=== Bellman-Ford with negative edges ===\n");

const g1 = new WeightedGraph(true);
g1.addEdge("A", "B", 4);
g1.addEdge("A", "C", 2);
g1.addEdge("B", "D", 3);
g1.addEdge("C", "B", -2);  // Negative edge
g1.addEdge("C", "D", 6);
g1.addEdge("D", "E", 2);
g1.addEdge("B", "E", 5);

console.log("Graph (directed, has negative edge C→B = -2):");
for (const v of g1.vertices()) {
    const edges = g1.adj.get(v).map(e => `${e.node}(${e.weight})`);
    console.log(`  ${v}: [${edges.join(", ")}]`);
}

const result1 = bellmanFord(g1, "A");
console.log("\nShortest distances from A:");
for (const [v, d] of result1.dist) {
    const path = getPath(result1.parent, "A", v);
    console.log(`  A → ${v}: dist=${d}, path=[${path ? path.join("→") : "none"}]`);
}
console.log("Negative cycle:", result1.hasNegativeCycle);

// Compare: Dijkstra gives WRONG answer here
console.log("\nWhy Dijkstra fails:");
console.log("  Dijkstra processes B at dist=4 (via A→B)");
console.log("  Later discovers A→C→B = 2+(-2) = 0, but B is already finalized!");
console.log("  Bellman-Ford correctly finds dist[B] = 0");

// Demo 2: Step-by-step relaxation trace
console.log("\n=== Step-by-step trace ===\n");

const g2 = new WeightedGraph(true);
g2.addEdge(0, 1, 6);
g2.addEdge(0, 2, 7);
g2.addEdge(1, 2, 8);
g2.addEdge(1, 3, 5);
g2.addEdge(1, 4, -4);
g2.addEdge(2, 3, -3);
g2.addEdge(2, 4, 9);
g2.addEdge(3, 1, -2);
g2.addEdge(4, 3, 7);
g2.addEdge(4, 0, 2);

const result2 = bellmanFord(g2, 0);
console.log("Relaxation log:");
for (const log of result2.relaxationLog) {
    if (typeof log.newDist === "string") {
        console.log(`  Round ${log.round}: ${log.newDist}`);
    } else {
        console.log(`  Round ${log.round}: relax ${log.edge}, ` +
                    `new dist = ${log.newDist}`);
    }
}
console.log("\nFinal distances from 0:");
for (const [v, d] of result2.dist) {
    console.log(`  0 → ${v}: ${d}`);
}

// Demo 3: Negative cycle detection
console.log("\n=== Negative cycle detection ===\n");

const negCycle = new WeightedGraph(true);
negCycle.addEdge("A", "B", 1);
negCycle.addEdge("B", "C", -3);
negCycle.addEdge("C", "D", 1);
negCycle.addEdge("D", "B", -1);  // Cycle B→C→D→B = -3+1+(-1) = -3
negCycle.addEdge("A", "E", 5);

console.log("Graph with negative cycle:");
console.log("  B→C→D→B = -3 + 1 + (-1) = -3 (negative!)");

const result3 = bellmanFord(negCycle, "A");
console.log("Negative cycle detected:", result3.hasNegativeCycle);

const cycle = findNegativeCycle(negCycle, "A");
if (cycle) {
    console.log("Cycle:", cycle.join(" → "));
    // Calculate cycle weight
    let cycleWeight = 0;
    for (let i = 0; i < cycle.length - 1; i++) {
        const edge = graph_edges_find(negCycle, cycle[i], cycle[i + 1]);
        if (edge) cycleWeight += edge;
    }
}

// Helper
function graph_edges_find(graph, from, to) {
    const edges = graph.adj.get(from);
    if (!edges) return null;
    const edge = edges.find(e => e.node === to);
    return edge ? edge.weight : null;
}

// Demo 4: Currency arbitrage
console.log("\n=== Currency arbitrage (negative cycle application) ===\n");

// Exchange rates: convert to log and negate
// If we find a negative cycle in -log(rate), it means we can profit
const currencies = ["USD", "EUR", "GBP", "JPY"];
const rates = {
    "USD→EUR": 0.92,
    "EUR→USD": 1.10,
    "EUR→GBP": 0.86,
    "GBP→EUR": 1.17,
    "GBP→JPY": 188.5,
    "JPY→GBP": 0.0054,
    "USD→JPY": 155.2,
    "JPY→USD": 0.0065,
};

const fx = new WeightedGraph(true);
for (const [pair, rate] of Object.entries(rates)) {
    const [from, to] = pair.split("→");
    fx.addEdge(from, to, -Math.log(rate));  // Negate log of exchange rate
}

const fxResult = bellmanFord(fx, "USD");
console.log("Exchange rate graph (-log of rates):");
console.log("Negative cycle (= arbitrage opportunity):", fxResult.hasNegativeCycle);
if (fxResult.hasNegativeCycle) {
    console.log("You can make money by cycling through currencies!");
} else {
    console.log("No arbitrage opportunity exists.");
}

// Demo 5: Bellman-Ford vs Dijkstra comparison
console.log("\n=== When to use which ===\n");
console.log("| Criterion          | Dijkstra           | Bellman-Ford     |");
console.log("|--------------------|--------------------|------------------|");
console.log("| Negative weights   | NO                 | YES              |");
console.log("| Negative cycles    | Cannot detect      | YES              |");
console.log("| Time complexity    | O((V+E) log V)     | O(V·E)           |");
console.log("| Sparse graph, 10⁶  | ~10⁷ ops          | ~10¹² ops        |");
console.log("| Best for           | GPS, routing       | Finance, proofs  |");
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>
#include <limits.h>
#include <math.h>

#define MAX_V 100
#define MAX_E 1000
#define INF INT_MAX

typedef struct {
    int from, to, weight;
} Edge;

typedef struct {
    Edge edges[MAX_E];
    int edge_count;
    int vertex_count;
} EdgeListGraph;

void elg_init(EdgeListGraph *g, int V) {
    g->vertex_count = V;
    g->edge_count = 0;
}

void elg_add(EdgeListGraph *g, int u, int v, int w) {
    g->edges[g->edge_count++] = (Edge){u, v, w};
}

/* --- Bellman-Ford --- */

typedef struct {
    int dist[MAX_V];
    int parent[MAX_V];
    bool has_negative_cycle;
} BFResult;

BFResult bellman_ford(EdgeListGraph *g, int source) {
    BFResult result;
    result.has_negative_cycle = false;

    /* Initialize */
    for (int i = 0; i < g->vertex_count; i++) {
        result.dist[i] = INF;
        result.parent[i] = -1;
    }
    result.dist[source] = 0;

    /* Relax V-1 times */
    for (int i = 1; i < g->vertex_count; i++) {
        bool any_relaxed = false;
        for (int j = 0; j < g->edge_count; j++) {
            int u = g->edges[j].from;
            int v = g->edges[j].to;
            int w = g->edges[j].weight;
            if (result.dist[u] != INF && result.dist[u] + w < result.dist[v]) {
                result.dist[v] = result.dist[u] + w;
                result.parent[v] = u;
                any_relaxed = true;
            }
        }
        if (!any_relaxed) break;  /* Early termination */
    }

    /* Check for negative cycles */
    for (int j = 0; j < g->edge_count; j++) {
        int u = g->edges[j].from;
        int v = g->edges[j].to;
        int w = g->edges[j].weight;
        if (result.dist[u] != INF && result.dist[u] + w < result.dist[v]) {
            result.has_negative_cycle = true;
            break;
        }
    }

    return result;
}

void print_path(int parent[], int source, int v) {
    if (v == source) { printf("%d", v); return; }
    if (parent[v] == -1) { printf("?"); return; }
    print_path(parent, source, parent[v]);
    printf(" -> %d", v);
}

int main(void) {
    /* Graph with negative edges but no negative cycle */
    printf("=== Bellman-Ford: negative edges ===\n\n");
    /* 0=A, 1=B, 2=C, 3=D, 4=E */
    EdgeListGraph g;
    elg_init(&g, 5);
    elg_add(&g, 0, 1, 4);   /* A->B: 4  */
    elg_add(&g, 0, 2, 2);   /* A->C: 2  */
    elg_add(&g, 1, 3, 3);   /* B->D: 3  */
    elg_add(&g, 2, 1, -2);  /* C->B: -2 */
    elg_add(&g, 2, 3, 6);   /* C->D: 6  */
    elg_add(&g, 3, 4, 2);   /* D->E: 2  */
    elg_add(&g, 1, 4, 5);   /* B->E: 5  */

    BFResult r = bellman_ford(&g, 0);
    char *names[] = {"A", "B", "C", "D", "E"};
    for (int v = 0; v < 5; v++) {
        printf("  A -> %s: dist=%d, path=[", names[v],
               r.dist[v] == INF ? -1 : r.dist[v]);
        if (r.dist[v] != INF) print_path(r.parent, 0, v);
        printf("]\n");
    }
    printf("Negative cycle: %s\n", r.has_negative_cycle ? "yes" : "no");

    /* Graph WITH negative cycle */
    printf("\n=== Negative cycle detection ===\n\n");
    EdgeListGraph ng;
    elg_init(&ng, 5);
    elg_add(&ng, 0, 1, 1);   /* A->B: 1  */
    elg_add(&ng, 1, 2, -3);  /* B->C: -3 */
    elg_add(&ng, 2, 3, 1);   /* C->D: 1  */
    elg_add(&ng, 3, 1, -1);  /* D->B: -1 → cycle: -3+1+(-1)=-3 */
    elg_add(&ng, 0, 4, 5);   /* A->E: 5  */

    BFResult nr = bellman_ford(&ng, 0);
    printf("Cycle B->C->D->B = -3 + 1 + (-1) = -3\n");
    printf("Negative cycle detected: %s\n", nr.has_negative_cycle ? "yes" : "no");

    /* Comparison */
    printf("\n=== Complexity comparison ===\n\n");
    printf("V=1000, E=5000:\n");
    printf("  Dijkstra (heap): O((V+E)logV) = ~60,000 ops\n");
    printf("  Bellman-Ford:    O(V*E)       = 5,000,000 ops\n");
    printf("  ~83x slower, but handles negative edges!\n");

    return 0;
}
```

## Explanation

### Tracing Bellman-Ford

```
Graph: A→B(4), A→C(2), C→B(-2), B→D(3), C→D(6), D→E(2), B→E(5)
Edge order: [A→B, A→C, B→D, C→B, C→D, D→E, B→E]

Initial: dist = {A:0, B:∞, C:∞, D:∞, E:∞}

Round 1: Relax each edge
  A→B(4): 0+4=4 < ∞ → dist[B]=4      ✓
  A→C(2): 0+2=2 < ∞ → dist[C]=2      ✓
  B→D(3): 4+3=7 < ∞ → dist[D]=7      ✓
  C→B(-2): 2+(-2)=0 < 4 → dist[B]=0  ✓ ← Negative edge helps!
  C→D(6): 2+6=8 > 7 → no change
  D→E(2): 7+2=9 < ∞ → dist[E]=9      ✓
  B→E(5): 0+5=5 < 9 → dist[E]=5      ✓

After round 1: {A:0, B:0, C:2, D:7, E:5}

Round 2: Relax each edge again
  A→B(4): 0+4=4 > 0 → no change
  A→C(2): 0+2=2 = 2 → no change
  B→D(3): 0+3=3 < 7 → dist[D]=3      ✓ ← B's update propagates!
  C→B(-2): 2+(-2)=0 = 0 → no change
  C→D(6): 2+6=8 > 3 → no change
  D→E(2): 3+2=5 = 5 → no change
  B→E(5): 0+5=5 = 5 → no change

After round 2: {A:0, B:0, C:2, D:3, E:5}

Round 3: No changes → early termination!

Final paths:
  A→A: 0
  A→B: 0 (A→C→B, using negative edge)
  A→C: 2 (direct)
  A→D: 3 (A→C→B→D)
  A→E: 5 (A→C→B→E)
```

### Why early termination works

If a complete round produces no relaxation, all distances are final. No future round can change anything because relaxation only updates when we find a shorter path, and if no update happened, all current distances are already optimal.

In practice, Bellman-Ford often converges much faster than V-1 rounds, making early termination a valuable optimization.

### The negative cycle detection proof

After V-1 rounds, every shortest path (with at most V-1 edges) has been found. If round V still finds an improvement, the path uses V or more edges, which means it contains a cycle. Since the path with the cycle is shorter than without it, the cycle must have negative total weight.

### Currency arbitrage

This is the classic real-world application of negative cycle detection. Convert exchange rates to edges with weight = -log(rate). A path from currency A to currency B has weight = -log(r₁) + -log(r₂) + ... = -log(r₁ × r₂ × ...). If the product of rates around a cycle exceeds 1 (meaning you profit), the sum of -log(rates) is negative — a negative cycle!

## Caution

- **Bellman-Ford is O(V·E), which is much slower than Dijkstra.** Only use it when negative weights exist. For non-negative weights, always prefer Dijkstra.
- **The edge relaxation order matters for efficiency but not correctness.** Any order produces the right answer after V-1 rounds. But some orders converge faster (e.g., processing edges in BFS order from the source).
- **Infinity + weight = overflow in C.** Always guard with `if (dist[u] != INF)` before checking `dist[u] + weight < dist[v]`.
- **A negative cycle detected doesn't mean ALL distances are wrong.** Vertices unreachable from the negative cycle still have correct distances. Only vertices reachable from the cycle are affected.

## Tips

- Bellman-Ford's simplicity makes it easy to implement from scratch in an interview. The core is just three nested loops: V-1 rounds, over all edges, relax.
- The SPFA (Shortest Path Faster Algorithm) is an optimized Bellman-Ford that uses a queue to process only vertices whose distances changed. It's faster in practice but has the same worst-case complexity.
- Bellman-Ford on a DAG (directed acyclic graph) can be optimized to O(V + E) by processing vertices in topological order — each vertex is relaxed exactly once.

## Practice exercises

1. **Negative cycle path:** Write a function that not only detects a negative cycle but prints all vertices in the cycle and the cycle's total weight. Test with several graphs.

2. **Constrained shortest path:** Modify Bellman-Ford to find the shortest path with at most k edges. (Hint: run only k rounds instead of V-1.)

3. **Arbitrage finder:** Given a matrix of currency exchange rates, detect whether an arbitrage opportunity exists. Print the cycle of currencies that yields a profit, and calculate the profit percentage for one trip around the cycle.
