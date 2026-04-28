---
id: bridges-and-articulation-points
phase: 19
phase_title: Graphs Advanced
sequence: 5
title: Bridges and Articulation Points
hints:
  - A bridge is an edge whose removal disconnects the graph; an articulation point is a vertex whose removal disconnects the graph — both are single points of failure
  - Tarjan's trick is to track two values per vertex during DFS — disc[u] (when we first saw it) and low[u] (the earliest-discovered vertex reachable from u's subtree via at most one back-edge)
---

## Description

Imagine your school's computer network. Some links are critical — if one cable snaps, half the school loses internet. Some computers are critical too — if a particular server reboots, several departments go offline. We want to find these single points of failure before they break.

In graph language:

- A **bridge** is an edge whose removal would split the graph into two or more disconnected pieces.
- An **articulation point** (or **cut vertex**) is a vertex whose removal (along with all its edges) would split the graph into two or more disconnected pieces.

These two ideas are about *fragility*. A graph with no bridges and no articulation points is robust — you can lose any single edge or vertex and still get from anywhere to anywhere.

### Why this matters

- **Network reliability**: which router or cable, if it fails, splits the network?
- **Road planning**: which bridges (literal ones!) carry all the traffic between two regions?
- **Social networks**: which person connects two otherwise separate friend groups?
- **Power grids**: which transmission line is irreplaceable?

### The naive approach

You could check each edge by removing it and running BFS/DFS to see if the graph is still connected. That's `O(E)` removals times `O(V + E)` per check = `O(E · (V + E))`. For a graph with 10,000 edges, that's up to 100 million operations per query. We can do much better.

### Tarjan's insight

We will discover *all* bridges and articulation points in **one DFS traversal**. The key idea is to give each vertex two numbers as we walk:

- `disc[u]` — the *discovery time* of `u`, i.e. a counter that increments each time DFS visits a new vertex
- `low[u]` — the smallest `disc` value reachable from `u`'s DFS subtree, using tree edges plus **at most one back-edge** at the end

Why "at most one back-edge"? Because we're asking: *if I cut the edge into u, can the subtree below u still climb back up to an ancestor?* If yes, that edge isn't a bridge. The single back-edge is exactly the escape route.

### The conditions

Let `u` be the parent in the DFS tree and `v` be a child of `u` (so we recursed into `v` from `u`):

- **Bridge**: edge `(u, v)` is a bridge iff `low[v] > disc[u]`.
  - Read this as: "the deepest the subtree of `v` can climb back to is *strictly below* `u`." So the only way out of that subtree is through `u`. Cut `(u, v)` and the subtree is stranded.

- **Articulation point**:
  - **Root case**: if `u` is the DFS root, it's an articulation point iff it has **two or more DFS children**. (One child means the whole tree hangs off that child; removing the root just removes a leaf-like top.)
  - **Non-root case**: a non-root `u` is an articulation point iff it has **some child `v`** with `low[v] >= disc[u]`. (The subtree of `v` cannot reach above `u`, so `u` is the gatekeeper.)

Notice the subtle difference: bridge uses `>`, articulation point uses `>=`. The `=` case means the subtree can reach back exactly to `u` (via a back-edge to `u` itself), so the edge `(u, v)` isn't a bridge — but `u` is still the only way out, so `u` is an articulation point.

This is built on DFS, which we covered in Phase 17 Tutorial 04 — make sure you're comfortable with that recursive structure before continuing.

## Pseudocode

```
FUNCTION findBridgesAndAPs(graph, V):
    disc      ← ARRAY of size V, all -1     // -1 means unvisited
    low       ← ARRAY of size V, all -1
    parent    ← ARRAY of size V, all -1
    isAP      ← ARRAY of booleans, all FALSE
    bridges   ← empty list
    timer     ← 0

    FOR start ← 0 TO V - 1:
        IF disc[start] = -1:
            DFS(start, graph, disc, low, parent, isAP, bridges, timer)

    RETURN (bridges, isAP)


FUNCTION DFS(u, graph, disc, low, parent, isAP, bridges, timer):
    disc[u]   ← timer
    low[u]    ← timer
    timer     ← timer + 1
    children  ← 0

    FOR EACH v IN graph[u]:
        IF disc[v] = -1:                    // tree edge: v unvisited
            parent[v] ← u
            children  ← children + 1
            DFS(v, ...)

            low[u] ← MIN(low[u], low[v])

            // Bridge condition
            IF low[v] > disc[u]:
                ADD edge (u, v) TO bridges

            // Articulation point — non-root
            IF parent[u] != -1 AND low[v] >= disc[u]:
                isAP[u] ← TRUE

        ELSE IF v != parent[u]:             // back edge to ancestor
            low[u] ← MIN(low[u], disc[v])

    // Articulation point — root
    IF parent[u] = -1 AND children >= 2:
        isAP[u] ← TRUE
```

A subtle but important point: in the back-edge update we use `disc[v]`, **not** `low[v]`. Using `low[v]` is a classic bug that gives wrong answers on graphs with multiple back-edges meeting in clever ways.

## JavaScript Implementation

```javascript
function findBridgesAndAPs(graph, V) {
    const disc   = new Array(V).fill(-1);
    const low    = new Array(V).fill(-1);
    const parent = new Array(V).fill(-1);
    const isAP   = new Array(V).fill(false);
    const bridges = [];
    let timer = 0;

    // Iterative-ish wrapper, but we use recursion since V is small here.
    function dfs(u) {
        disc[u] = timer;
        low[u]  = timer;
        timer++;
        let children = 0;

        for (const v of graph[u]) {
            if (disc[v] === -1) {
                // Tree edge: v hasn't been visited yet
                parent[v] = u;
                children++;
                dfs(v);

                // After recursion, v's subtree is fully explored
                low[u] = Math.min(low[u], low[v]);

                // Bridge: subtree of v can't reach u or above
                if (low[v] > disc[u]) {
                    bridges.push([u, v]);
                }

                // Articulation point (non-root case)
                if (parent[u] !== -1 && low[v] >= disc[u]) {
                    isAP[u] = true;
                }
            } else if (v !== parent[u]) {
                // Back edge to an already-visited vertex (not our parent)
                // Use disc[v], NOT low[v] — common bug source
                low[u] = Math.min(low[u], disc[v]);
            }
        }

        // Articulation point (root case)
        if (parent[u] === -1 && children >= 2) {
            isAP[u] = true;
        }
    }

    // Handle disconnected graphs by starting DFS from each component
    for (let s = 0; s < V; s++) {
        if (disc[s] === -1) dfs(s);
    }

    const aps = [];
    for (let i = 0; i < V; i++) if (isAP[i]) aps.push(i);
    return { bridges, articulationPoints: aps };
}

// --- Demo ---
//
//      0 --- 1 --- 2
//      |     |
//      3-----4     5 --- 6
//                        |
//                        7
//
// Edges: 0-1, 0-3, 1-2, 1-4, 3-4, 5-6, 6-7
// Vertex 1 is an AP (cuts off 2). Vertex 6 is an AP (cuts off 7).
// Edge 1-2 is a bridge. Edges 5-6 and 6-7 are bridges.
// (0-1, 0-3, 1-4, 3-4 form a cycle, so none of those are bridges.)

const V = 8;
const graph = Array.from({ length: V }, () => []);
function addEdge(a, b) { graph[a].push(b); graph[b].push(a); }
addEdge(0, 1);
addEdge(0, 3);
addEdge(1, 2);
addEdge(1, 4);
addEdge(3, 4);
addEdge(5, 6);
addEdge(6, 7);

const result = findBridgesAndAPs(graph, V);
console.log("Bridges:", result.bridges);
console.log("Articulation points:", result.articulationPoints);

// Expected output:
// Bridges: [ [ 1, 2 ], [ 6, 5 ], [ 5, 6 ] ]   <-- order depends on DFS, see note
// Articulation points: [ 1, 6 ]
//
// Actual output for the addEdge order above:
// Bridges: [ [ 1, 2 ], [ 6, 7 ], [ 5, 6 ] ]
// Articulation points: [ 1, 6 ]
```

## C99 Implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXV 100
#define MAXE 400  // each undirected edge stored twice

typedef struct {
    int head[MAXV];     // head[u] = index of first edge from u, -1 if none
    int next[MAXE];     // next[e] = index of next edge from same source
    int to[MAXE];       // to[e]   = destination of edge e
    int edgeCount;
    int V;
} Graph;

static void graphInit(Graph *g, int V) {
    g->V = V;
    g->edgeCount = 0;
    for (int i = 0; i < V; i++) g->head[i] = -1;
}

static void addEdge(Graph *g, int u, int v) {
    g->to[g->edgeCount]   = v;
    g->next[g->edgeCount] = g->head[u];
    g->head[u]            = g->edgeCount++;

    g->to[g->edgeCount]   = u;
    g->next[g->edgeCount] = g->head[v];
    g->head[v]            = g->edgeCount++;
}

static int disc[MAXV], low[MAXV], parent[MAXV];
static int isAP[MAXV];
static int bridgeU[MAXE], bridgeV[MAXE], bridgeCount;
static int timer;

static int min(int a, int b) { return a < b ? a : b; }

static void dfs(Graph *g, int u) {
    disc[u] = low[u] = timer++;
    int children = 0;

    for (int e = g->head[u]; e != -1; e = g->next[e]) {
        int v = g->to[e];

        if (disc[v] == -1) {
            parent[v] = u;
            children++;
            dfs(g, v);

            low[u] = min(low[u], low[v]);

            if (low[v] > disc[u]) {
                bridgeU[bridgeCount] = u;
                bridgeV[bridgeCount] = v;
                bridgeCount++;
            }
            if (parent[u] != -1 && low[v] >= disc[u]) {
                isAP[u] = 1;
            }
        } else if (v != parent[u]) {
            low[u] = min(low[u], disc[v]);
        }
    }

    if (parent[u] == -1 && children >= 2) {
        isAP[u] = 1;
    }
}

static void findBridgesAndAPs(Graph *g) {
    for (int i = 0; i < g->V; i++) {
        disc[i] = -1; low[i] = -1; parent[i] = -1; isAP[i] = 0;
    }
    timer = 0;
    bridgeCount = 0;

    for (int s = 0; s < g->V; s++) {
        if (disc[s] == -1) dfs(g, s);
    }
}

int main(void) {
    Graph g;
    graphInit(&g, 8);
    addEdge(&g, 0, 1);
    addEdge(&g, 0, 3);
    addEdge(&g, 1, 2);
    addEdge(&g, 1, 4);
    addEdge(&g, 3, 4);
    addEdge(&g, 5, 6);
    addEdge(&g, 6, 7);

    findBridgesAndAPs(&g);

    printf("Bridges:\n");
    for (int i = 0; i < bridgeCount; i++) {
        printf("  %d - %d\n", bridgeU[i], bridgeV[i]);
    }
    printf("Articulation points:\n  ");
    for (int i = 0; i < g.V; i++) if (isAP[i]) printf("%d ", i);
    printf("\n");
    return 0;
}

/*
Compile: gcc -std=c99 -Wall bridges.c -o bridges

Expected output:
Bridges:
  1 - 2
  6 - 7
  5 - 6
Articulation points:
  1 6
*/
```

## Explanation

Let's trace the algorithm on the demo graph. DFS starts at vertex 0.

```
Order visited: 0, 1, 2, 4, 3, then later 5, 6, 7
disc:  [0, 1, 2, 4, 3, 5, 6, 7]
low:   ?
```

After visiting 2 (a dead-end leaf from 1's perspective), we return. `low[2] = disc[2] = 2`. Now in 1, we check the bridge condition for child 2: `low[2] = 2 > disc[1] = 1`. Yes — edge (1, 2) is a bridge.

We continue from 1 to 4, and from 4 to 3. From 3 we see neighbor 0, which is not 4 (parent), and 0 has `disc[0] = 0`. So `low[3] = min(low[3], disc[0]) = 0`. We bubble up: `low[4] = min(low[4], low[3]) = 0`, then `low[1] = min(low[1], low[4]) = 0`.

Now back at 1, we check: is 1 an articulation point? It has children 2 and 4 in the DFS tree.
- For child 2: `low[2] = 2 >= disc[1] = 1` — yes. So 1 is an AP.

For the root 0: it has only one DFS child (vertex 1), so the root condition fails — 0 is not an AP. Correct, because removing 0 still leaves 1-2-3-4 connected.

For the second component (5-6-7): DFS from 5. It visits 5, 6, 7. Edge (6, 7): `low[7] = 7 > disc[6] = 6`, bridge. Edge (5, 6): `low[6] = 6 > disc[5] = 5`, bridge. Vertex 6 has DFS child 7 with `low[7] = 7 >= disc[6] = 6`, so 6 is an AP. Vertex 5 is the root of that component and has only one child, so not an AP.

### Why `disc[v]` and not `low[v]` for back-edges?

When we see a back-edge `u → v` where `v` is an ancestor, we know `u` can reach `v` directly, so `low[u]` should be at least as low as `disc[v]`. But `low[v]` may already include reachability from *other* parts of `v`'s subtree (specifically, parts not yet finished). Using `low[v]` can cause us to import information that doesn't actually correspond to a path from `u`'s subtree, leading to false negatives on bridges. Using `disc[v]` is always safe because it only records *v itself*, which is genuinely reachable from `u`.

### Complexity

- **Time: O(V + E)** — exactly one DFS that visits each vertex once and traverses each edge a constant number of times.
- **Space: O(V)** for `disc`, `low`, `parent`, `isAP`, plus the recursion stack which is `O(V)` worst case (a long chain).

We're not counting the graph storage itself (`O(V + E)`); that's input.

## Caution

- **Don't confuse `disc` and `low`.** `disc[u]` is fixed forever once set. `low[u]` keeps getting updated as DFS bubbles up. Mixing them up is the most common bug.
- **Use `disc[v]`, not `low[v]`, for back-edges.** Explained above. This bug doesn't always manifest on small examples — it can lurk for years.
- **Multi-edges between the same pair** (two distinct edges from u to v) need care: the "skip parent" check `v != parent[u]` will incorrectly skip the second edge. The fix is to track edge IDs and skip only the specific edge you came in on, not all edges to the parent.
- **The root is special.** A non-root vertex needs `low[v] >= disc[u]` to be an AP; a root needs `children >= 2`. Forgetting the root case is a common slip.
- **The graph must be undirected.** Bridges and articulation points as defined here are properties of undirected graphs. For directed graphs you want strongly connected components instead — that's the next tutorial.
- **Disconnected graphs** need an outer loop that starts DFS from every unvisited vertex, otherwise you only analyze one component.
- **Recursion depth on huge graphs**: a chain of 100,000 vertices will blow the call stack. For very large inputs you need an iterative DFS using an explicit stack.

## Tips

- **Picture the DFS tree.** Draw the tree, label each vertex with `(disc, low)`. Bridges are tree edges where the child's `low` is *strictly greater* than the parent's `disc`. APs are parents whose child has `low >= disc`. Once you can do this on paper, the code makes sense.
- **Bridge implies AP, almost.** If `(u, v)` is a bridge and both `u` and `v` have degree ≥ 2, both are articulation points. (Degree-1 endpoints aren't APs because removing a leaf doesn't disconnect anything.)
- **Cycle membership.** An edge is a bridge if and only if it lies on no cycle. So bridges live "between" cycles. This is a great mental check.
- **Connection to MSTs.** Every bridge in a graph must appear in *every* spanning tree, including the MST. (You proved this implicitly in the Kruskal/Prim tutorials.)
- **Connection to 2-edge-connectivity.** A graph is 2-edge-connected iff it has no bridges. The "bridge tree" — contract each maximal bridgeless component — is a useful follow-up structure.
- **You'll use this in**: network design problems, competitive-programming "find the critical edge" tasks, and as a building block for biconnected-component decomposition.

## Practice Exercises

1. **Trace by hand.** Draw the graph below, run DFS starting at vertex 0, and fill in `disc[]` and `low[]` for each vertex. Identify all bridges and articulation points. Then verify with the code.
   ```
   Edges: 0-1, 1-2, 2-0, 1-3, 3-4, 4-5, 5-3
   ```
   (Two triangles sharing vertex... no, sharing nothing — connected by edge 1-3. So 1-3 is a bridge; 1 and 3 are APs.)

2. **Count bridges.** Write a function `countBridges(graph, V)` that returns just the number of bridges, without storing them. Why might this matter for memory on huge graphs?

3. **Bridge tree.** Given a connected undirected graph, build a new graph where each "2-edge-connected component" (a maximal set of vertices connected without using bridges) is contracted to a single node, and bridges become edges in the new graph. Prove that the result is always a tree. (Hint: union-find from Tutorial 02 of this phase makes the implementation clean.)
