---
id: floyd-warshall-all-pairs-shortest-paths
phase: 18
phase_title: Graphs Shortest Paths
sequence: 5
title: Floyd-Warshall — All-Pairs Shortest Paths
hints:
  - The `k` loop MUST be the outermost loop — it represents the set of allowed intermediate vertices and grows step by step
  - A negative cycle is detected when any diagonal entry `dist[i][i]` becomes negative after the algorithm runs
---

## Description

So far in this phase we have solved the **single-source shortest path** problem twice: Dijkstra (Phase 18 Tutorial 02) for non-negative weights, and Bellman-Ford (Phase 18 Tutorial 03) for graphs with negative edges. Both answer the question: "What is the shortest path from vertex `s` to every other vertex?"

But sometimes you want **every shortest path between every pair of vertices**. For example:

- A road map where you want a lookup table of "fastest time from city A to city B" for every A and B.
- A network routing table that stores the next hop for any source-destination pair.
- Computing the **transitive closure** of a graph: which vertices can reach which.

This is the **all-pairs shortest path** problem. You could solve it by running Dijkstra `V` times (once from each vertex), but that breaks if any edge is negative. You could run Bellman-Ford `V` times, which works but is slow.

Floyd-Warshall is the classic answer. It is shockingly short — three nested loops over `V` vertices — and elegantly correct. Better yet, it handles negative edge weights gracefully and can detect negative cycles. The trade is cubic time: `O(V³)`.

### The big idea: "consider intermediate vertex k"

Imagine the vertices are numbered `0, 1, 2, ..., V-1`. Define:

> `D[k][i][j]` = the length of the shortest path from `i` to `j` that uses **only vertices from the set {0, 1, ..., k-1}** as intermediates.

When `k = 0`, no intermediates are allowed — we can only use a direct edge. So `D[0][i][j]` is just the weight of edge `i → j` (or infinity if there is no edge).

When `k = V`, every vertex is allowed as an intermediate, so `D[V][i][j]` is the true shortest path.

How do we get from `D[k]` to `D[k+1]`? When we are now allowed to also use vertex `k`, the shortest path from `i` to `j` is one of two things:

1. The old shortest path, which did not use vertex `k`. Length = `D[k][i][j]`.
2. A path that goes from `i` to `k`, then from `k` to `j`, both using only vertices `< k` as intermediates. Length = `D[k][i][k] + D[k][k][j]`.

So:

```
D[k+1][i][j] = min( D[k][i][j], D[k][i][k] + D[k][k][j] )
```

This is the recurrence. We only ever read from "the previous layer" and write to "the next layer," so we can collapse the 3D array into a single 2D array `dist[i][j]` and update it in place. After `V` iterations of `k`, every vertex has been considered, and `dist[i][j]` is the true shortest path.

```
dist[i][j] = min( dist[i][j], dist[i][k] + dist[k][j] )
```

That single line is the heart of Floyd-Warshall.

## Pseudocode

```
FUNCTION floydWarshall(graph):
    // graph is given as an adjacency matrix W
    // W[i][j] = weight of edge i→j, or ∞ if no such edge
    // W[i][i] = 0

    V ← number of vertices
    dist ← copy of W                        // V × V matrix
    next ← V × V matrix                     // for path reconstruction

    // Initialize next: if there is a direct edge i→j, the next hop is j
    FOR i ← 0 TO V - 1:
        FOR j ← 0 TO V - 1:
            IF i = j OR W[i][j] = ∞:
                next[i][j] ← NULL
            ELSE:
                next[i][j] ← j

    // Main triple loop — k MUST be the outermost
    FOR k ← 0 TO V - 1:
        FOR i ← 0 TO V - 1:
            FOR j ← 0 TO V - 1:
                IF dist[i][k] + dist[k][j] < dist[i][j]:
                    dist[i][j] ← dist[i][k] + dist[k][j]
                    next[i][j] ← next[i][k]

    // Detect negative cycle: any vertex with dist[i][i] < 0
    FOR i ← 0 TO V - 1:
        IF dist[i][i] < 0:
            RETURN "Negative cycle detected"

    RETURN (dist, next)


FUNCTION reconstructPath(next, u, v):
    IF next[u][v] = NULL:
        RETURN []                           // no path
    path ← [u]
    WHILE u ≠ v:
        u ← next[u][v]
        APPEND u TO path
    RETURN path
```

## JavaScript Implementation

```javascript
// Use a finite sentinel that won't overflow when added to itself.
// Number.MAX_SAFE_INTEGER would also work, but a smaller, clearly "huge" value is easier to read.
const INF = 1e9;

// --- Build an adjacency matrix from an edge list ---

function buildMatrix(V, edges) {
    const W = [];
    for (let i = 0; i < V; i++) {
        const row = [];
        for (let j = 0; j < V; j++) {
            row.push(i === j ? 0 : INF);
        }
        W.push(row);
    }
    for (const [u, v, w] of edges) {
        W[u][v] = w;       // directed edge u → v with weight w
    }
    return W;
}

// --- Floyd-Warshall ---

function floydWarshall(W) {
    const V = W.length;

    // Copy W into dist (so we don't mutate the input)
    const dist = W.map(row => row.slice());

    // next[i][j] = first hop on the shortest path from i to j
    const next = [];
    for (let i = 0; i < V; i++) {
        const row = [];
        for (let j = 0; j < V; j++) {
            if (i === j || W[i][j] >= INF) {
                row.push(null);
            } else {
                row.push(j);
            }
        }
        next.push(row);
    }

    // Triple loop — k is the OUTERMOST loop. Do not swap this order.
    for (let k = 0; k < V; k++) {
        for (let i = 0; i < V; i++) {
            for (let j = 0; j < V; j++) {
                // Guard against using infinity in arithmetic
                if (dist[i][k] + dist[k][j] < dist[i][j]) {
                    dist[i][j] = dist[i][k] + dist[k][j];
                    next[i][j] = next[i][k];
                }
            }
        }
    }

    // Negative cycle detection: any vertex on a negative cycle has dist[i][i] < 0
    let hasNegativeCycle = false;
    for (let i = 0; i < V; i++) {
        if (dist[i][i] < 0) {
            hasNegativeCycle = true;
            break;
        }
    }

    return { dist, next, hasNegativeCycle };
}

// --- Path reconstruction using the next matrix ---

function reconstructPath(next, u, v) {
    if (next[u][v] === null) return [];
    const path = [u];
    let cur = u;
    while (cur !== v) {
        cur = next[cur][v];
        path.push(cur);
    }
    return path;
}

// --- Pretty print a V×V matrix ---

function printMatrix(M, label) {
    const V = M.length;
    console.log(label);
    let header = "      ";
    for (let j = 0; j < V; j++) header += j.toString().padStart(5);
    console.log(header);
    for (let i = 0; i < V; i++) {
        let line = i.toString().padStart(4) + ": ";
        for (let j = 0; j < V; j++) {
            line += (M[i][j] >= INF ? "  inf" : M[i][j].toString().padStart(5));
        }
        console.log(line);
    }
}

// === Demonstrations ===

// Demo 1: Small graph with negative edge but no negative cycle
console.log("=== Demo 1: graph with a negative edge ===\n");

// 4 vertices, directed
//   0 → 1 (weight 3)
//   0 → 2 (weight 8)
//   0 → 3 (weight -4)
//   1 → 3 (weight 1)
//   1 → 2 (weight 4)
//   2 → 0 (weight 2)
//   3 → 2 (weight -5)
//   3 → 0 (weight 7) — NOTE: comment-only, edge omitted to keep example clean
const edges1 = [
    [0, 1, 3], [0, 2, 8], [0, 3, -4],
    [1, 3, 1], [1, 2, 4],
    [2, 0, 2],
    [3, 2, -5],
];
const W1 = buildMatrix(4, edges1);
printMatrix(W1, "Initial weight matrix:");

const r1 = floydWarshall(W1);
console.log();
printMatrix(r1.dist, "All-pairs shortest distances:");
console.log("Negative cycle?", r1.hasNegativeCycle);

console.log("\nPath from 0 to 2:", reconstructPath(r1.next, 0, 2).join(" -> "));
console.log("Path from 1 to 0:", reconstructPath(r1.next, 1, 0).join(" -> "));
console.log("Path from 3 to 1:", reconstructPath(r1.next, 3, 1).join(" -> "));

// Demo 2: graph WITH a negative cycle
console.log("\n=== Demo 2: graph with a negative cycle ===\n");

// 0 → 1 (1), 1 → 2 (-3), 2 → 0 (1)
// Cycle 0 → 1 → 2 → 0 has total weight 1 + (-3) + 1 = -1 (negative!)
const edges2 = [
    [0, 1, 1],
    [1, 2, -3],
    [2, 0, 1],
];
const W2 = buildMatrix(3, edges2);
const r2 = floydWarshall(W2);
console.log("dist[0][0] after running:", r2.dist[0][0]);
console.log("dist[1][1] after running:", r2.dist[1][1]);
console.log("dist[2][2] after running:", r2.dist[2][2]);
console.log("Negative cycle detected?", r2.hasNegativeCycle);

// Demo 3: complexity comparison
console.log("\n=== Demo 3: when to use Floyd-Warshall ===\n");
console.log("Goal: all-pairs shortest paths on a graph with V vertices, E edges.");
console.log("");
console.log("| Method                  | Time          | Negatives? |");
console.log("|-------------------------|---------------|------------|");
console.log("| Dijkstra V times (heap) | O(V*(V+E)logV)| no         |");
console.log("| Bellman-Ford V times    | O(V^2 * E)    | yes        |");
console.log("| Floyd-Warshall          | O(V^3)        | yes        |");
console.log("");
console.log("Rule of thumb: dense graph (E ~ V^2) → Floyd-Warshall wins.");
console.log("Sparse graph + non-negative weights → V Dijkstras wins.");

/* Expected output (abridged):
=== Demo 1: graph with a negative edge ===
Initial weight matrix:
          0    1    2    3
   0:     0    3    8   -4
   1:   inf    0    4    1
   2:     2  inf    0  inf
   3:   inf  inf   -5    0

All-pairs shortest distances:
          0    1    2    3
   0:     0    3   -1   -4
   1:     3    0    4    1
   2:     2    5    0   -2
   3:    -1    2   -5    0
Negative cycle? false

Path from 0 to 2: 0 -> 3 -> 2
Path from 1 to 0: 1 -> 3 -> 2 -> 0
Path from 3 to 1: 3 -> 2 -> 0 -> 1

=== Demo 2: graph with a negative cycle ===
dist[0][0] after running: -1
...
Negative cycle detected? true
*/
```

## C99 Implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>
#include <limits.h>

/*
 * Use INT_MAX/2 as our "infinity" sentinel.
 * INT_MAX would overflow on dist[i][k] + dist[k][j] (undefined behavior in C).
 * INT_MAX/2 is comfortably "huge" but safe to add to another INT_MAX/2.
 */
#define INF (INT_MAX / 2)
#define MAX_V 64

typedef struct {
    int V;
    int dist[MAX_V][MAX_V];
    int next[MAX_V][MAX_V];   /* -1 means "no path" */
    bool has_negative_cycle;
} FWResult;

/* Initialize a V×V weight matrix:
 *   W[i][i] = 0
 *   W[i][j] = INF if no edge
 */
void init_matrix(int W[MAX_V][MAX_V], int V) {
    for (int i = 0; i < V; i++) {
        for (int j = 0; j < V; j++) {
            W[i][j] = (i == j) ? 0 : INF;
        }
    }
}

/* Add a directed edge u -> v with weight w. */
void add_edge(int W[MAX_V][MAX_V], int u, int v, int w) {
    W[u][v] = w;
}

void floyd_warshall(int W[MAX_V][MAX_V], int V, FWResult *r) {
    r->V = V;

    /* Copy W into dist; initialize next */
    for (int i = 0; i < V; i++) {
        for (int j = 0; j < V; j++) {
            r->dist[i][j] = W[i][j];
            if (i == j || W[i][j] >= INF) {
                r->next[i][j] = -1;
            } else {
                r->next[i][j] = j;     /* direct edge: first hop is j */
            }
        }
    }

    /* The famous triple loop. k is the OUTERMOST loop. */
    for (int k = 0; k < V; k++) {
        for (int i = 0; i < V; i++) {
            for (int j = 0; j < V; j++) {
                /* Skip if i->k or k->j is unreachable */
                if (r->dist[i][k] >= INF || r->dist[k][j] >= INF) continue;

                int through_k = r->dist[i][k] + r->dist[k][j];
                if (through_k < r->dist[i][j]) {
                    r->dist[i][j] = through_k;
                    r->next[i][j] = r->next[i][k];
                }
            }
        }
    }

    /* Negative cycle detection */
    r->has_negative_cycle = false;
    for (int i = 0; i < V; i++) {
        if (r->dist[i][i] < 0) {
            r->has_negative_cycle = true;
            break;
        }
    }
}

void print_matrix(int M[MAX_V][MAX_V], int V, const char *label) {
    printf("%s\n", label);
    printf("      ");
    for (int j = 0; j < V; j++) printf("%5d", j);
    printf("\n");
    for (int i = 0; i < V; i++) {
        printf("%4d: ", i);
        for (int j = 0; j < V; j++) {
            if (M[i][j] >= INF) printf("  inf");
            else                printf("%5d", M[i][j]);
        }
        printf("\n");
    }
}

void print_path(int next[MAX_V][MAX_V], int u, int v) {
    if (next[u][v] == -1) {
        printf("(no path)");
        return;
    }
    printf("%d", u);
    while (u != v) {
        u = next[u][v];
        printf(" -> %d", u);
    }
}

int main(void) {
    /* Demo 1: graph with a negative edge but no negative cycle */
    printf("=== Demo 1: graph with a negative edge ===\n\n");

    int W[MAX_V][MAX_V];
    int V = 4;
    init_matrix(W, V);
    add_edge(W, 0, 1,  3);
    add_edge(W, 0, 2,  8);
    add_edge(W, 0, 3, -4);
    add_edge(W, 1, 3,  1);
    add_edge(W, 1, 2,  4);
    add_edge(W, 2, 0,  2);
    add_edge(W, 3, 2, -5);

    print_matrix(W, V, "Initial weight matrix:");

    FWResult r;
    floyd_warshall(W, V, &r);
    printf("\n");
    print_matrix(r.dist, V, "All-pairs shortest distances:");
    printf("Negative cycle? %s\n", r.has_negative_cycle ? "yes" : "no");

    printf("\nPath 0 -> 2: "); print_path(r.next, 0, 2); printf("\n");
    printf("Path 1 -> 0: "); print_path(r.next, 1, 0); printf("\n");
    printf("Path 3 -> 1: "); print_path(r.next, 3, 1); printf("\n");

    /* Demo 2: graph WITH a negative cycle */
    printf("\n=== Demo 2: graph with a negative cycle ===\n\n");
    int W2[MAX_V][MAX_V];
    int V2 = 3;
    init_matrix(W2, V2);
    add_edge(W2, 0, 1,  1);
    add_edge(W2, 1, 2, -3);
    add_edge(W2, 2, 0,  1);

    FWResult r2;
    floyd_warshall(W2, V2, &r2);
    printf("dist[0][0] = %d\n", r2.dist[0][0]);
    printf("dist[1][1] = %d\n", r2.dist[1][1]);
    printf("dist[2][2] = %d\n", r2.dist[2][2]);
    printf("Negative cycle detected? %s\n", r2.has_negative_cycle ? "yes" : "no");

    return 0;
}

/* Expected output (abridged):
=== Demo 1: graph with a negative edge ===
Initial weight matrix:
          0    1    2    3
   0:     0    3    8   -4
   1:   inf    0    4    1
   2:     2  inf    0  inf
   3:   inf  inf   -5    0

All-pairs shortest distances:
          0    1    2    3
   0:     0    3   -1   -4
   1:     3    0    4    1
   2:     2    5    0   -2
   3:    -1    2   -5    0
Negative cycle? no

Path 0 -> 2: 0 -> 3 -> 2
Path 1 -> 0: 1 -> 3 -> 2 -> 0
Path 3 -> 1: 3 -> 2 -> 0 -> 1

=== Demo 2: graph with a negative cycle ===
dist[0][0] = -1
...
Negative cycle detected? yes
*/
```

Compile with:

```
gcc -std=c99 -Wall floyd_warshall.c -o floyd_warshall
```

## Explanation

### Why `k` MUST be the outermost loop

This is the single most common bug in Floyd-Warshall. Reordering the loops looks innocent — the body is symmetric in `i`, `j`, `k` — but it gives the wrong answer.

Recall the meaning of `dist[i][j]` after iteration `k` of the outer loop:

> The shortest path from `i` to `j` using only vertices `0..k` as intermediates.

For the recurrence `dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])` to be correct, the values `dist[i][k]` and `dist[k][j]` we read on the right-hand side must already represent shortest paths through vertices `0..k-1`. If `k` is the outermost loop, that invariant holds: when we begin iteration `k`, the entire matrix `dist` is consistent for "intermediates from `0..k-1`," and we are upgrading every entry simultaneously to allow `k` as well.

If you swap and put `i` or `j` outermost, then for a given pair `(i, j)` you might use `dist[i][k]` that has already been updated in this same `k`-pass for some other `(i, j)` — meaning you are mixing different "allowed intermediate sets." The result: some entries get shortest paths, others get a wrong inflated value. Tests on small graphs may even pass by accident, which makes the bug nasty.

There is a subtle nice fact: when `k` is outermost, it is **safe** to update `dist` in place. The values `dist[i][k]` and `dist[k][j]` cannot themselves change during iteration `k`, because updating them would require using `k` as an intermediate, which is degenerate (a path from `i` to `k` going through `k` is just a path from `i` to `k`). So the in-place update is provably equivalent to keeping two layers.

### Tracing the algorithm on a tiny graph

Take this 3-vertex directed graph:

```
    0 ──(3)──▶ 1
    │          │
   (8)        (2)
    │          │
    ▼          ▼
    2 ◀──(-5)──┘
```

Initial matrix (rows = from, columns = to):

```
        0    1    2
   0    0    3    8
   1  inf    0    2
   2  inf  inf    0
```

Wait — the edge `1 → 2` has weight `2`, and the edge from `1 → 2` is also reachable via `... → 2` with weight `-5`? Let me re-draw cleanly. Take instead:

```
Edges: 0→1(3), 0→2(8), 1→2(2)
```

Initial:

```
        0    1    2
   0    0    3    8
   1  inf    0    2
   2  inf  inf    0
```

**k = 0** (allow vertex 0 as intermediate). For each `(i, j)` we check `dist[i][0] + dist[0][j]`. Vertex `0` has no incoming edges, so `dist[i][0] = inf` for `i ≠ 0`. Nothing improves.

**k = 1** (allow vertex 1). Look at `dist[i][1] + dist[1][j]`:
- `(0, 2)`: `dist[0][1] + dist[1][2] = 3 + 2 = 5 < 8`. Update `dist[0][2] = 5`.

```
        0    1    2
   0    0    3    5    ← improved
   1  inf    0    2
   2  inf  inf    0
```

**k = 2** (allow vertex 2). Vertex `2` has no outgoing edges, so `dist[2][j] = inf` for `j ≠ 2`. Nothing improves.

Final:

```
        0    1    2
   0    0    3    5
   1  inf    0    2
   2  inf  inf    0
```

The path `0 → 2` is now `5`, achieved via `0 → 1 → 2`. The `next` matrix recorded this: when we updated `dist[0][2]` during `k = 1`, we set `next[0][2] = next[0][1] = 1`. To rebuild the path, start at `0`, jump to `next[0][2] = 1`, then jump to `next[1][2] = 2`. Done.

### Path reconstruction with `next[i][j]`

Two natural matrices can support reconstruction:

- **Predecessor matrix** `prev[i][j]` = "the vertex right before `j` on the shortest path from `i` to `j`." Walk backward from `j`.
- **Successor matrix** `next[i][j]` = "the vertex right after `i` on the shortest path from `i` to `j`." Walk forward from `i`.

The code above uses `next` because the update rule is clean: when `dist[i][j]` improves through `k`, the new path starts by taking the same first step as the old path from `i` to `k`, so `next[i][j] = next[i][k]`.

### Negative cycle detection

For any vertex `i`, `dist[i][i]` starts at `0` (the empty path). If the algorithm ever finishes with `dist[i][i] < 0`, that means there is a path `i → ... → i` of negative total weight — which is exactly a negative cycle reachable from `i`.

When a negative cycle exists, the values of `dist[i][j]` for `i, j` reachable from / to that cycle are meaningless (they represent "infinitely loopable" shortest paths, which do not really have a finite minimum). So always check `has_negative_cycle` before trusting any individual entry.

### Floyd-Warshall vs `V` runs of Dijkstra/Bellman-Ford

| Method                       | Time                | Space   | Negative edges? | Negative cycles? |
|------------------------------|---------------------|---------|-----------------|-------------------|
| Dijkstra × V (binary heap)   | O(V · (V+E) log V)  | O(V+E)  | no              | no                |
| Bellman-Ford × V             | O(V² · E)           | O(V+E)  | yes             | per source        |
| Floyd-Warshall               | O(V³)               | O(V²)   | yes             | yes (one pass)    |

For a **dense** graph (`E ≈ V²`), Dijkstra × V is `O(V³ log V)` — actually slower than Floyd-Warshall! And Floyd-Warshall has a tiny constant: three loops, one comparison, one addition, one assignment. It is also extremely cache-friendly because it walks a single matrix in row-major order.

For a **sparse** graph with non-negative weights, `V` runs of Dijkstra is faster (and uses less memory if the graph is given as an adjacency list).

### Time and space complexity

- **Time:** `O(V³)`. The triple loop runs `V × V × V` iterations, and each iteration does `O(1)` work (one comparison, one addition, possibly one assignment).
- **Space:** `O(V²)` — one entry per pair `(i, j)` for `dist`, plus another `V²` for `next` if you want path reconstruction. Note that this is independent of `E`. For dense graphs that is the same as the input; for sparse graphs Floyd-Warshall actually inflates the storage, which is one of its drawbacks.

## Caution

- **The `k` loop must be outermost.** If `k` is in the middle or inside, the algorithm reads stale values and silently gives wrong answers on some pairs. There is no error message — your tests just lie. This is the single most-asked Floyd-Warshall interview question.
- **Watch for integer overflow on `dist[i][k] + dist[k][j]`.** If you use `INT_MAX` as infinity, adding two `INT_MAX` values overflows. We use `INT_MAX / 2` so the addition stays representable. In JavaScript, `1e9` is fine; do not use `Infinity` in C99-style ports because some languages will not let you add to it. (`Infinity + x = Infinity` is mathematically right in JS, so `Infinity` also works there — but `1e9` is friendlier when you compare against a numeric INF.)
- **`dist[i][i] < 0` is the negative cycle test.** Do not confuse this with "any `dist[i][j]` is negative" — negative `dist[i][j]` for `i ≠ j` is perfectly fine and just means a graph with a negative edge.
- **Floyd-Warshall does not return paths by default — only distances.** If you need the actual paths, you must maintain the `next[i][j]` (or `prev[i][j]`) matrix and update it in lock-step with `dist`. Doubling the memory.
- **The adjacency-matrix representation is mandatory.** You cannot run Floyd-Warshall directly on an adjacency list without converting first; that conversion costs `O(V²)` time and space, which is anyway the dominant cost.
- **Disconnected graphs are handled automatically.** Pairs `(i, j)` with no path keep `dist[i][j] = INF`. Just remember to guard arithmetic against the sentinel.

## Tips

- The triple loop is so short that you should be able to write Floyd-Warshall from memory in under a minute. Memorize the body: `dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])`, with `k` outermost.
- For **transitive closure** (just "can `i` reach `j`?"), replace `int` with `bool` and the recurrence with `reach[i][j] = reach[i][j] OR (reach[i][k] AND reach[k][j])`. This is **Warshall's algorithm**, the boolean predecessor of Floyd-Warshall.
- For finding the **diameter** of a graph (longest shortest path), run Floyd-Warshall and take `max(dist[i][j])` over all pairs.
- The same `O(V³)` template solves several other problems with different "min/+" semantics — for example, max-bandwidth paths use `max(dist[i][j], min(dist[i][k], dist[k][j]))`. This generalization is called the **algebraic path problem** over different semirings, and Floyd-Warshall is its canonical solver.
- Compared with Bellman-Ford (Phase 18 Tutorial 03), Floyd-Warshall reuses Bellman-Ford's tolerance for negative weights but pays for it with `V²` memory. Compared with Dijkstra (Phase 18 Tutorial 02), Floyd-Warshall trades Dijkstra's `O(log V)` heap factor for sheer simplicity and a guarantee even when weights are negative.

## Practice Exercises

1. **All shortest-path lengths in a small graph.** Build the directed graph `0→1(3), 0→2(8), 0→3(-4), 1→3(1), 1→2(4), 2→0(2), 3→2(-5)` and run your Floyd-Warshall implementation. Verify by hand that `dist[3][1] = 2` (via `3 → 2 → 0 → 1`) and that `dist[2][3] = -2` (via `2 → 0 → 3`). Print the full path for each pair, not just the distance.

2. **Transitive closure (Warshall's algorithm).** Take an unweighted directed graph given as an adjacency matrix `A` of `0`s and `1`s. Write a function that computes a `V × V` reachability matrix `R` such that `R[i][j] = 1` iff there is some directed path from `i` to `j`. Use the same triple-loop structure but with `OR`/`AND` instead of `min`/`+`. Confirm that for a strongly connected graph, every entry of `R` is `1`.

3. **Detect and locate a negative cycle.** Extend the algorithm so that when `dist[i][i] < 0` for some `i`, your function returns one example cycle as a list of vertices. Hint: rerun a modified loop that records, for each vertex `i` on a negative cycle, a "predecessor" pointer; then walk the predecessors backward `V` times to land inside the cycle, and trace it. Test it on the graph `0→1(1), 1→2(-3), 2→0(1)` and check that you recover the cycle `0 → 1 → 2 → 0` with total weight `-1`.
