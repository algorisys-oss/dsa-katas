---
id: strongly-connected-components
phase: 19
phase_title: Graphs Advanced
sequence: 6
title: Strongly Connected Components — Kosaraju's Algorithm
hints:
  - A strongly connected component (SCC) is a maximal set of vertices in a directed graph where every vertex can reach every other vertex
  - Kosaraju's algorithm runs DFS twice — once on the graph in finish-time order, once on the transposed graph — and each DFS tree of the second pass is exactly one SCC
---

## Description

We've spent the last few tutorials on undirected graphs. Now back to **directed** graphs. The new question: which sets of vertices can all reach each other?

In a directed graph, "connected" gets tricky. Look at this:

```
    A ----> B ----> C
    ^       |
    |       v
    +------ D
```

Can `A` reach `B`? Yes (directly). Can `B` reach `A`? Yes, via `D`. So `{A, B, D}` are mutually reachable. But `C` can be reached from `B` and not the other way around — `C` is by itself.

A **strongly connected component** (SCC) is a *maximal* set of vertices in a directed graph such that **every vertex in the set can reach every other vertex in the set**. "Maximal" means you can't add another vertex without breaking the property.

Every directed graph decomposes uniquely into SCCs. In our example: `{A, B, D}` and `{C}`.

### Why this matters

- **Web crawling**: pages that link to each other in cycles form SCCs. Search engines use SCCs in PageRank-like algorithms.
- **Compiler optimization**: mutually recursive functions form an SCC in the call graph; the compiler must process the whole SCC together.
- **Deadlock detection**: in a "who-is-waiting-for-whom" graph, an SCC of size > 1 is a deadlock.
- **Logical inference**: in a graph of "A implies B" relationships, vertices in the same SCC are logically equivalent.
- **Condensation**: shrink each SCC to a single super-node and the result is a **DAG**. This is enormous because we already have great tools for DAGs (topological sort from Tutorial 01 of this phase, dynamic programming, etc.). SCCs are how we tame cycles in directed graphs.

### Kosaraju's idea

Kosaraju's algorithm uses **two DFS passes** and one graph reversal. It's slower in constant factors than Tarjan's one-pass version, but it's much easier to understand — and runs in the same `O(V + E)` time.

Here's the intuition. Imagine an SCC as a "bubble." Inside a bubble, you can wander anywhere. Between bubbles, the edges go *one way only* (otherwise the two bubbles would merge into one). So the graph of bubbles is a DAG — the **condensation**.

Kosaraju's algorithm finds these bubbles by:

1. **First DFS** on the original graph: record the **finish time** of each vertex (push it onto a stack when DFS leaves it). The vertex with the latest finish time will belong to a "source" SCC of the condensation — an SCC with no incoming edges from outside.

2. **Transpose** the graph: reverse every edge. Now what was a source SCC in the condensation becomes a sink (and vice versa), but the SCCs themselves are the same — reversing edges inside a bubble keeps it strongly connected.

3. **Second DFS** on the transpose, starting from vertices in *decreasing finish time* (pop from the stack): each DFS tree we get is exactly one SCC.

Why does popping in finish-time order work? Because the latest-finishing vertex sits in a source SCC of the original. After transposing, that SCC becomes a sink — DFS from it cannot escape into other SCCs. So the DFS tree is exactly that one SCC, no contamination. Then we move to the next-finishing vertex *not yet visited*, which is in another source-SCC of "the rest," and so on.

### A note on Tarjan

Tarjan has a one-pass SCC algorithm using `disc[]` and `low[]` (similar in spirit to bridges in Tutorial 05) plus an explicit stack of "in-progress" vertices. It's faster in practice (one DFS, no transpose) but the correctness argument is subtle. Kosaraju is the right place to start. After you're comfortable with this tutorial, look up Tarjan's SCC as enrichment.

## Pseudocode

```
FUNCTION kosaraju(graph, V):
    visited ← ARRAY of booleans, all FALSE
    order   ← empty stack         // vertices in increasing finish time

    // --- Pass 1: DFS on original graph, record finish order ---
    FOR u ← 0 TO V - 1:
        IF NOT visited[u]:
            DFS1(u, graph, visited, order)

    // --- Build transpose: reverse every edge ---
    transpose ← empty adjacency list with V vertices
    FOR u ← 0 TO V - 1:
        FOR EACH v IN graph[u]:
            ADD u TO transpose[v]

    // --- Pass 2: DFS on transpose in reverse finish order ---
    FILL visited WITH FALSE
    sccs ← empty list

    WHILE order IS NOT EMPTY:
        u ← POP(order)
        IF NOT visited[u]:
            component ← empty list
            DFS2(u, transpose, visited, component)
            ADD component TO sccs

    RETURN sccs


FUNCTION DFS1(u, graph, visited, order):
    visited[u] ← TRUE
    FOR EACH v IN graph[u]:
        IF NOT visited[v]:
            DFS1(v, graph, visited, order)
    PUSH u ONTO order              // u is now finished


FUNCTION DFS2(u, transpose, visited, component):
    visited[u] ← TRUE
    ADD u TO component
    FOR EACH v IN transpose[u]:
        IF NOT visited[v]:
            DFS2(v, transpose, visited, component)
```

The crucial line is `PUSH u ONTO order` *after* the recursive call — that's what records finish time. (Compare with topological sort from Tutorial 01 — same skeleton.)

## JavaScript Implementation

```javascript
function kosarajuSCC(graph, V) {
    const visited = new Array(V).fill(false);
    const order   = []; // we'll use it as a stack: push to add, pop to remove

    // Pass 1: DFS on original graph, push on finish
    function dfs1(u) {
        visited[u] = true;
        for (const v of graph[u]) {
            if (!visited[v]) dfs1(v);
        }
        order.push(u);
    }

    for (let u = 0; u < V; u++) {
        if (!visited[u]) dfs1(u);
    }

    // Build transpose
    const transpose = Array.from({ length: V }, () => []);
    for (let u = 0; u < V; u++) {
        for (const v of graph[u]) {
            transpose[v].push(u);
        }
    }

    // Pass 2: DFS on transpose in reverse finish order
    visited.fill(false);
    const sccs = [];

    function dfs2(u, component) {
        visited[u] = true;
        component.push(u);
        for (const v of transpose[u]) {
            if (!visited[v]) dfs2(v, component);
        }
    }

    while (order.length > 0) {
        const u = order.pop();
        if (!visited[u]) {
            const component = [];
            dfs2(u, component);
            sccs.push(component);
        }
    }

    return sccs;
}

// --- Demo ---
//
// Directed graph:
//   0 -> 1
//   1 -> 2
//   2 -> 0      (so {0, 1, 2} is an SCC)
//   1 -> 3
//   3 -> 4
//   4 -> 5
//   5 -> 3      (so {3, 4, 5} is an SCC)
//   6 -> 5
//   6 -> 7
//   7 -> 6      (so {6, 7} is an SCC)
//
// Expected SCCs: {0,1,2}, {3,4,5}, {6,7}

const V = 8;
const graph = Array.from({ length: V }, () => []);
graph[0].push(1);
graph[1].push(2);
graph[2].push(0);
graph[1].push(3);
graph[3].push(4);
graph[4].push(5);
graph[5].push(3);
graph[6].push(5);
graph[6].push(7);
graph[7].push(6);

const sccs = kosarajuSCC(graph, V);
console.log("Number of SCCs:", sccs.length);
sccs.forEach((scc, i) => {
    console.log(`SCC ${i}:`, scc.sort((a, b) => a - b));
});

// Expected output (component order may vary):
// Number of SCCs: 3
// SCC 0: [ 6, 7 ]
// SCC 1: [ 0, 1, 2 ]
// SCC 2: [ 3, 4, 5 ]
```

## C99 Implementation

We use a linked-list adjacency representation for both the original and transposed graphs. Building the transpose is a single pass: for every edge `u -> v` in the original, add `v -> u` to the transpose.

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXV 100

typedef struct Node {
    int v;
    struct Node *next;
} Node;

typedef struct {
    Node *adj[MAXV];      // original graph
    Node *radj[MAXV];     // transposed graph
    int V;
} Graph;

static Node *makeNode(int v, Node *next) {
    Node *n = (Node *)malloc(sizeof(Node));
    n->v = v;
    n->next = next;
    return n;
}

static void graphInit(Graph *g, int V) {
    g->V = V;
    for (int i = 0; i < V; i++) {
        g->adj[i] = NULL;
        g->radj[i] = NULL;
    }
}

static void addEdge(Graph *g, int u, int v) {
    // Original: u -> v
    g->adj[u] = makeNode(v, g->adj[u]);
    // Transpose built simultaneously: v -> u
    g->radj[v] = makeNode(u, g->radj[v]);
}

static void graphFree(Graph *g) {
    for (int i = 0; i < g->V; i++) {
        Node *n = g->adj[i];
        while (n) { Node *t = n; n = n->next; free(t); }
        n = g->radj[i];
        while (n) { Node *t = n; n = n->next; free(t); }
    }
}

static int visited[MAXV];
static int order[MAXV];
static int orderTop;

static void dfs1(Graph *g, int u) {
    visited[u] = 1;
    for (Node *n = g->adj[u]; n != NULL; n = n->next) {
        if (!visited[n->v]) dfs1(g, n->v);
    }
    order[orderTop++] = u;     // push on finish
}

static void dfs2(Graph *g, int u, int *component, int *size) {
    visited[u] = 1;
    component[(*size)++] = u;
    for (Node *n = g->radj[u]; n != NULL; n = n->next) {
        if (!visited[n->v]) dfs2(g, n->v, component, size);
    }
}

static void kosaraju(Graph *g) {
    for (int i = 0; i < g->V; i++) visited[i] = 0;
    orderTop = 0;

    // Pass 1
    for (int u = 0; u < g->V; u++) {
        if (!visited[u]) dfs1(g, u);
    }

    // Pass 2 on transpose, in reverse finish order
    for (int i = 0; i < g->V; i++) visited[i] = 0;

    int sccIndex = 0;
    int component[MAXV];

    for (int i = orderTop - 1; i >= 0; i--) {
        int u = order[i];
        if (!visited[u]) {
            int size = 0;
            dfs2(g, u, component, &size);

            // sort for stable output
            for (int a = 0; a < size - 1; a++) {
                for (int b = a + 1; b < size; b++) {
                    if (component[a] > component[b]) {
                        int t = component[a];
                        component[a] = component[b];
                        component[b] = t;
                    }
                }
            }

            printf("SCC %d: ", sccIndex++);
            for (int k = 0; k < size; k++) printf("%d ", component[k]);
            printf("\n");
        }
    }
    printf("Total SCCs: %d\n", sccIndex);
}

int main(void) {
    Graph g;
    graphInit(&g, 8);

    addEdge(&g, 0, 1);
    addEdge(&g, 1, 2);
    addEdge(&g, 2, 0);
    addEdge(&g, 1, 3);
    addEdge(&g, 3, 4);
    addEdge(&g, 4, 5);
    addEdge(&g, 5, 3);
    addEdge(&g, 6, 5);
    addEdge(&g, 6, 7);
    addEdge(&g, 7, 6);

    kosaraju(&g);
    graphFree(&g);
    return 0;
}

/*
Compile: gcc -std=c99 -Wall scc.c -o scc

Expected output (the order in which SCCs are listed depends on DFS order;
the SCCs themselves — their members — are uniquely determined):
SCC 0: 6 7
SCC 1: 0 1 2
SCC 2: 3 4 5
Total SCCs: 3
*/
```

A note on the C99 transpose construction: we build `radj` *as we add edges*, in the same `addEdge` call. The `adj` list gets the edge `u -> v` and the `radj` list simultaneously gets `v -> u`. This is `O(1)` per edge and avoids a second loop over the whole graph at SCC time.

## Explanation

Let's trace the demo graph:

```
0 -> 1, 1 -> 2, 2 -> 0,         (cycle: 0,1,2)
1 -> 3,                          (cross-edge into next bubble)
3 -> 4, 4 -> 5, 5 -> 3,         (cycle: 3,4,5)
6 -> 5, 6 -> 7, 7 -> 6           (cycle: 6,7; 6 also points into other bubble)
```

The condensation (SCCs as super-nodes) is:

```
{0,1,2}  -->  {3,4,5}
{6,7}    -->  {3,4,5}    (via 6 -> 5)
```

So `{0,1,2}` and `{6,7}` are sources (no incoming inter-SCC edges); `{3,4,5}` is a sink.

### Pass 1 (original graph)

Starting from 0: DFS visits 0, 1, 2 (cycle, but 2's neighbor 0 is visited so DFS returns), then back at 1 we recurse into 3, then 4, 5 (5's neighbor 3 visited, return), 4 finishes, 3 finishes, then back at 1 we finish, back at 0 we finish.

Finish order pushed onto `order`:
```
[2, 5, 4, 3, 1, 0]   (so far)
```

Then `for u = 1 to 7`: 1, 2, 3, 4, 5 already visited. We hit u = 6: DFS visits 6, 7 (7's neighbor 6 visited, return), 6's other neighbor 5 visited, 6 finishes. Push 7, then 6:
```
[2, 5, 4, 3, 1, 0, 7, 6]
```

The top of the stack is 6, then 7, then 0, then 1, etc.

### Pass 2 (transposed graph)

Transpose:
```
1 -> 0, 2 -> 1, 0 -> 2,
3 -> 1,
4 -> 3, 5 -> 4, 3 -> 5,
5 -> 6, 7 -> 6, 6 -> 7
```

Pop 6: not visited. DFS in transpose: 6 -> 7 (visit 7, 7's only out-edge is to 6, already visited). Component: `{6, 7}`. SCC #1.

Pop 7: visited, skip.

Pop 0: not visited. DFS in transpose: 0 -> 2 -> 1 (1's transpose neighbors: 2 visited, and we reached 1 from... wait, 1 has incoming from 0 and 3 in the original, so in the transpose 1 -> 0, 1 -> 3). 1 -> 0 visited, 1 -> 3 *not* visited — but wait, 3 is in a different SCC! Why doesn't this contaminate?

Look again. We hit 1, we look at its transpose neighbors. The original had `0 -> 1` and `1 -> 3`, so the transpose has `1 -> 0` and `3 -> 1`. So 1's transpose-out-edges are just `{0}`. Phew. The edge `1 -> 3` in the original becomes `3 -> 1` in the transpose, which is *not* an out-edge of 1.

So from 0 we visit `{0, 2, 1}`. SCC #2.

Pop 1: visited. Pop 3: not visited. DFS in transpose from 3: 3's transpose-out-edges are `{4, 5}` (because original had `4 -> 3` and... wait, original had `3 -> 4` and `5 -> 3`, so transpose has `4 -> 3` and `3 -> 5`). So 3's transpose-out-edges are `{5}`. Visit 5. 5's transpose-out-edges: original `4 -> 5` and `6 -> 5`, transpose `5 -> 4` and `5 -> 6`. 6 is visited. 4 is not. Visit 4. 4's transpose-out-edges: original `3 -> 4`, transpose `4 -> 3`. 3 visited. Return.

Component: `{3, 5, 4}`. SCC #3.

Three SCCs total: `{6, 7}`, `{0, 1, 2}`, `{3, 4, 5}`. 

### Why finish-order matters

Suppose we'd started Pass 2 at a vertex in a sink SCC — say, vertex 3. In the original graph, 3 can be reached from 0, 1, 2, 6, 7. After transposing, 3 can *reach* 0, 1, 2, 6, 7. So a transpose-DFS from 3 would happily wander into all five of those vertices and lump them all into one giant "SCC" — wrong.

The finish-order trick ensures we *never* start Pass 2 at a sink-SCC vertex while source-SCC vertices are unvisited. The vertex with the largest finish time is always in a source-SCC of the *current* unfinished part of the condensation. Starting there and then erasing those vertices, we recurse on a smaller condensation, and the same argument repeats.

### Complexity

- **Time: O(V + E)**.
  - Pass 1 DFS visits each vertex and edge once: `O(V + E)`.
  - Building transpose: one pass through every edge: `O(V + E)`.
  - Pass 2 DFS on the transpose: again `O(V + E)`.
  - Total: `O(V + E)`.

- **Space: O(V + E)**.
  - The transpose graph itself is `O(V + E)`.
  - `visited`, `order`, recursion stack: `O(V)`.
  - Dominant term is the transpose, so `O(V + E)` overall.

This is asymptotically optimal — you can't find SCCs without at least looking at every edge.

## Caution

- **Push on finish, not on enter.** The single most common Kosaraju bug is putting `order.push(u)` at the *start* of `dfs1` instead of the end. That gives discovery order, not finish order, and Pass 2 produces wrong components.
- **Pop, don't iterate.** In Pass 2, you must process vertices in *reverse* finish order — i.e., pop the stack. Iterating `for u = 0 to V - 1` ignores finish times and breaks the algorithm.
- **Re-zero `visited` between passes.** Both passes use the array; forgetting to reset gives empty Pass 2.
- **Transpose carefully.** For every edge `u -> v` in the original, add `v -> u` to the transpose — *not* `u -> v`. Easy to flip.
- **Self-loops and multi-edges.** A self-loop `u -> u` makes `{u}` strongly connected on its own (technically every singleton is anyway). Multi-edges don't change SCCs. Both are harmless if your DFS just skips already-visited vertices.
- **Singleton SCCs are real.** A vertex with no cycle through it is its own SCC of size 1. Don't filter these out.
- **Directed only.** SCC is meaningless on undirected graphs (there, "connected component" is the right notion). Don't apply Kosaraju to an undirected graph by accident.
- **Recursion depth.** Same warning as the bridges tutorial: a directed chain of 10⁵ vertices will overflow the call stack. Use iterative DFS for huge graphs.

## Tips

- **Compare with topological sort.** Pass 1 of Kosaraju is *almost* a topological sort — it pushes vertices in finish order. In fact, if the input is a DAG (every SCC is a singleton), Pass 1 produces a valid reverse topological order. SCC and topological sort are sibling algorithms. Re-read Tutorial 01 of this phase with this in mind.
- **The condensation is a DAG, always.** Once you've found SCCs, build the condensation: one super-node per SCC, one edge for each inter-SCC edge in the original (deduplicated). The condensation is acyclic by construction. Many "is there a path from X to Y in this messy directed graph?" problems become "is there a path from SCC(X) to SCC(Y) in this DAG?" — and DAGs are far easier.
- **2-SAT.** A classic application: every 2-SAT instance reduces to an SCC computation. The variable `x` is forced to be true iff `x` and `¬x` are in different SCCs (and `x` finishes after `¬x`). You'll see this in competitive programming.
- **Tarjan's SCC** is a one-pass algorithm using `disc[]`, `low[]`, and an explicit "on-stack" stack — structurally close to the bridges algorithm from Tutorial 05. It's a great next step once Kosaraju feels solid.
- **Visualize.** Color each SCC differently and draw the condensation. The "DAG of bubbles" picture is the right mental model.

## Practice Exercises

1. **Trace by hand.** Run Kosaraju on the graph with edges `0 -> 1, 1 -> 0, 1 -> 2, 2 -> 3, 3 -> 2, 3 -> 4`. Write down the `order` stack after Pass 1, then trace Pass 2. List the SCCs. Verify with the code.

2. **Count SCCs.** Modify the JavaScript code to return only the **number** of SCCs (an integer), not the list of components. Then write a function `isStronglyConnected(graph, V)` that returns `true` iff the entire graph is one SCC.

3. **Build the condensation.** Given the SCC list, construct the condensation graph: an array of arrays where `condensation[i]` is the list of SCC-indices reachable from SCC `i` in one step (deduplicated, no self-loops). Then run a topological sort (Tutorial 01 of this phase) on the condensation and print the SCCs in topological order. This combines almost everything from Phase 19 into one program.
