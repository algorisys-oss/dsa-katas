---
id: cycle-detection
phase: 17
phase_title: Graphs Foundations
sequence: 5
title: Cycle Detection in Directed and Undirected Graphs
hints:
  - In undirected graphs, a cycle exists if DFS visits a neighbor that is already visited and is not the parent of the current vertex
  - In directed graphs, a cycle exists if DFS finds a back edge — an edge to a vertex that is currently on the recursion stack (discovered but not yet finished)
---

## Description

Detecting cycles is one of the most fundamental graph operations. It answers the question: "Can I start at some vertex, follow edges, and end up back where I started?"

Why does this matter?

- **Deadlock detection:** If processes are waiting for each other in a cycle, they're deadlocked — none can proceed.
- **Course prerequisites:** If Course A requires B, B requires C, and C requires A, it's impossible to take any of them.
- **Build systems:** If module A depends on B and B depends on A, the build is broken.
- **Is it a tree?** A connected undirected graph is a tree if and only if it has no cycles.

### The key difference: directed vs undirected

Cycle detection works **differently** for directed and undirected graphs. This is a subtle but crucial distinction.

**Undirected graph:** A cycle exists if we find a visited neighbor that isn't our parent. Simple — because in an undirected graph, the edge from child to parent doesn't count as a "back edge."

```
Undirected — this IS a cycle:      Undirected — this is NOT a cycle:
    A --- B                            A --- B
    |     |                            |
    C --- D                            C
    A→B→D→C→A = cycle                  No way back to A from B or C
                                       (without retracing)
```

**Directed graph:** We can't just check "visited" — we need to check "currently on the recursion stack." A directed edge to a vertex that's already *finished* (fully explored) is NOT a cycle — it's a cross edge or forward edge.

```
Directed — this IS a cycle:        Directed — this is NOT a cycle:
    A → B                              A → B
    ↑   ↓                                  ↓
    D ← C                              C → D
    A→B→C→D→A = cycle                  A→B→D and A→B→C→D
                                       (both reach D, but no cycle)

Directed — tricky case:
    A → B → C
        ↓
        D → C    ← This edge to C is NOT a cycle!
                    C was already finished before D visited it.
```

### Three vertex states for directed graphs

To detect cycles in directed graphs, each vertex has three states:

| State | Meaning | Color convention |
|-------|---------|-----------------|
| **Unvisited** | Not yet discovered | White |
| **In progress** | Discovered, descendants still being explored | Gray |
| **Finished** | All descendants fully explored | Black |

A back edge (and thus a cycle) exists when DFS encounters a **gray** vertex — one that is still in progress on the current path.

## Pseudocode

```
// === Undirected graph cycle detection ===

FUNCTION hasCycleUndirected(graph):
    visited = EMPTY SET

    FOR each vertex v IN graph:
        IF v NOT IN visited:
            IF dfsUndirected(graph, v, NULL, visited):
                RETURN TRUE
    RETURN FALSE

FUNCTION dfsUndirected(graph, v, parent, visited):
    ADD v TO visited

    FOR each neighbor u OF v:
        IF u NOT IN visited:
            IF dfsUndirected(graph, u, v, visited):
                RETURN TRUE
        ELSE IF u ≠ parent:
            RETURN TRUE  // Back edge found → cycle!

    RETURN FALSE

// === Directed graph cycle detection ===

ENUM State: WHITE, GRAY, BLACK

FUNCTION hasCycleDirected(graph):
    state = MAP {all vertices → WHITE}

    FOR each vertex v IN graph:
        IF state[v] = WHITE:
            IF dfsDirected(graph, v, state):
                RETURN TRUE
    RETURN FALSE

FUNCTION dfsDirected(graph, v, state):
    state[v] = GRAY  // In progress

    FOR each neighbor u OF v:
        IF state[u] = GRAY:
            RETURN TRUE  // Back edge → cycle!
        IF state[u] = WHITE:
            IF dfsDirected(graph, u, state):
                RETURN TRUE

    state[v] = BLACK  // Finished
    RETURN FALSE
```

## JavaScript implementation

```javascript
class Graph {
    constructor(directed = false) {
        this.adj = new Map();
        this.directed = directed;
    }

    addVertex(v) {
        if (!this.adj.has(v)) this.adj.set(v, []);
    }

    addEdge(u, v) {
        this.addVertex(u);
        this.addVertex(v);
        this.adj.get(u).push(v);
        if (!this.directed) this.adj.get(v).push(u);
    }

    neighbors(v) { return this.adj.get(v) || []; }
    vertices() { return [...this.adj.keys()]; }
}

// === Undirected graph cycle detection ===

function hasCycleUndirected(graph) {
    const visited = new Set();

    for (const v of graph.vertices()) {
        if (!visited.has(v)) {
            if (dfsCycleUndirected(graph, v, null, visited)) {
                return true;
            }
        }
    }
    return false;
}

function dfsCycleUndirected(graph, v, parent, visited) {
    visited.add(v);

    for (const u of graph.neighbors(v)) {
        if (!visited.has(u)) {
            if (dfsCycleUndirected(graph, u, v, visited)) return true;
        } else if (u !== parent) {
            return true;  // Visited neighbor that isn't parent = cycle
        }
    }

    return false;
}

// === Directed graph cycle detection ===

const WHITE = 0, GRAY = 1, BLACK = 2;

function hasCycleDirected(graph) {
    const state = new Map();
    for (const v of graph.vertices()) state.set(v, WHITE);

    for (const v of graph.vertices()) {
        if (state.get(v) === WHITE) {
            if (dfsCycleDirected(graph, v, state)) return true;
        }
    }
    return false;
}

function dfsCycleDirected(graph, v, state) {
    state.set(v, GRAY);

    for (const u of graph.neighbors(v)) {
        if (state.get(u) === GRAY) return true;   // Back edge!
        if (state.get(u) === WHITE) {
            if (dfsCycleDirected(graph, u, state)) return true;
        }
        // BLACK = already finished, skip (not a cycle)
    }

    state.set(v, BLACK);
    return false;
}

// === Cycle detection with path reporting ===

function findCycleDirected(graph) {
    const state = new Map();
    const parent = new Map();
    for (const v of graph.vertices()) {
        state.set(v, WHITE);
        parent.set(v, null);
    }

    for (const v of graph.vertices()) {
        if (state.get(v) === WHITE) {
            const cycle = dfsFindCycle(graph, v, state, parent);
            if (cycle) return cycle;
        }
    }
    return null;
}

function dfsFindCycle(graph, v, state, parent) {
    state.set(v, GRAY);

    for (const u of graph.neighbors(v)) {
        if (state.get(u) === GRAY) {
            // Found cycle — reconstruct it
            const cycle = [u];
            let current = v;
            while (current !== u) {
                cycle.unshift(current);
                current = parent.get(current);
            }
            cycle.unshift(u);  // Complete the cycle
            return cycle;
        }
        if (state.get(u) === WHITE) {
            parent.set(u, v);
            const cycle = dfsFindCycle(graph, u, state, parent);
            if (cycle) return cycle;
        }
    }

    state.set(v, BLACK);
    return null;
}

// === Demonstrations ===

// Demo 1: Undirected — tree (no cycle) vs graph with cycle
console.log("=== Undirected cycle detection ===\n");

const tree = new Graph(false);
tree.addEdge(0, 1);
tree.addEdge(0, 2);
tree.addEdge(1, 3);
tree.addEdge(2, 4);
console.log("Tree (0-1, 0-2, 1-3, 2-4):");
console.log("  Has cycle:", hasCycleUndirected(tree));

const cyclic = new Graph(false);
cyclic.addEdge(0, 1);
cyclic.addEdge(1, 2);
cyclic.addEdge(2, 0);  // Creates cycle
cyclic.addEdge(2, 3);
console.log("\nGraph with cycle (0-1, 1-2, 2-0, 2-3):");
console.log("  Has cycle:", hasCycleUndirected(cyclic));

// Demo 2: Directed — DAG vs cyclic
console.log("\n=== Directed cycle detection ===\n");

const dag = new Graph(true);
dag.addEdge("A", "B");
dag.addEdge("A", "C");
dag.addEdge("B", "D");
dag.addEdge("C", "D");
console.log("DAG (A→B, A→C, B→D, C→D):");
console.log("  Has cycle:", hasCycleDirected(dag));

const cyclicDir = new Graph(true);
cyclicDir.addEdge("A", "B");
cyclicDir.addEdge("B", "C");
cyclicDir.addEdge("C", "A");  // Back edge
console.log("\nCyclic (A→B, B→C, C→A):");
console.log("  Has cycle:", hasCycleDirected(cyclicDir));

const cycle = findCycleDirected(cyclicDir);
console.log("  Cycle path:", cycle.join(" → "));

// Demo 3: The tricky directed case
console.log("\n=== Tricky case: visited ≠ in cycle ===\n");
const tricky = new Graph(true);
tricky.addEdge("A", "B");
tricky.addEdge("A", "C");
tricky.addEdge("B", "D");
tricky.addEdge("C", "D");  // D is reached twice but no cycle!
console.log("A→B, A→C, B→D, C→D:");
console.log("  Has cycle:", hasCycleDirected(tricky));
console.log("  (D is visited by both B and C, but no back edge exists)");

// Demo 4: Deadlock detection
console.log("\n=== Deadlock detection ===\n");
const resources = new Graph(true);
resources.addEdge("Process1", "ResourceA");  // P1 wants A
resources.addEdge("ResourceA", "Process2");  // A held by P2
resources.addEdge("Process2", "ResourceB");  // P2 wants B
resources.addEdge("ResourceB", "Process1");  // B held by P1 — deadlock!

console.log("Resource graph:");
console.log("  P1→A (wants), A→P2 (held by), P2→B (wants), B→P1 (held by)");
console.log("  Deadlock:", hasCycleDirected(resources));
const deadlockCycle = findCycleDirected(resources);
console.log("  Cycle:", deadlockCycle.join(" → "));

// Demo 5: Course prerequisite validation
console.log("\n=== Course prerequisite validation ===\n");

const courses1 = new Graph(true);
courses1.addEdge("Algebra", "Calculus");
courses1.addEdge("Calculus", "Physics");
courses1.addEdge("Physics", "QuantumMech");
console.log("Valid prerequisites:");
console.log("  Algebra→Calculus→Physics→QuantumMech");
console.log("  Has cycle:", hasCycleDirected(courses1));

const courses2 = new Graph(true);
courses2.addEdge("A", "B");
courses2.addEdge("B", "C");
courses2.addEdge("C", "A");
console.log("\nInvalid prerequisites:");
console.log("  A→B→C→A");
console.log("  Has cycle:", hasCycleDirected(courses2), "(impossible to schedule!)");

// Demo 6: Union-Find approach for undirected (preview)
console.log("\n=== Cycle check using edge-by-edge addition ===\n");

// Alternative: add edges one by one, check if both endpoints are already connected
function hasCycleByEdges(edges) {
    const parent = {};

    function find(x) {
        if (!(x in parent)) parent[x] = x;
        if (parent[x] !== x) parent[x] = find(parent[x]);
        return parent[x];
    }

    function union(x, y) {
        const px = find(x), py = find(y);
        if (px === py) return false;  // Already connected = cycle
        parent[px] = py;
        return true;
    }

    for (const [u, v] of edges) {
        if (!union(u, v)) {
            console.log(`  Adding edge ${u}-${v}: CYCLE DETECTED`);
            return true;
        }
        console.log(`  Adding edge ${u}-${v}: ok`);
    }
    return false;
}

const edges = [[0, 1], [1, 2], [2, 3], [3, 1]];
console.log("Edges:", edges.map(e => `${e[0]}-${e[1]}`).join(", "));
hasCycleByEdges(edges);
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define MAX_V 100

typedef struct Edge {
    int dest;
    struct Edge *next;
} Edge;

typedef struct {
    Edge *heads[MAX_V];
    int size;
    bool directed;
} Graph;

void graph_init(Graph *g, int size, bool directed) {
    g->size = size;
    g->directed = directed;
    for (int i = 0; i < size; i++) g->heads[i] = NULL;
}

void add_edge(Graph *g, int u, int v) {
    Edge *e1 = malloc(sizeof(Edge));
    e1->dest = v; e1->next = g->heads[u]; g->heads[u] = e1;
    if (!g->directed) {
        Edge *e2 = malloc(sizeof(Edge));
        e2->dest = u; e2->next = g->heads[v]; g->heads[v] = e2;
    }
}

/* === Undirected cycle detection === */

bool dfs_cycle_undirected(Graph *g, int v, int parent, bool visited[]) {
    visited[v] = true;

    for (Edge *e = g->heads[v]; e != NULL; e = e->next) {
        if (!visited[e->dest]) {
            if (dfs_cycle_undirected(g, e->dest, v, visited))
                return true;
        } else if (e->dest != parent) {
            return true;  /* Cycle found */
        }
    }
    return false;
}

bool has_cycle_undirected(Graph *g) {
    bool visited[MAX_V] = {false};
    for (int v = 0; v < g->size; v++) {
        if (!visited[v]) {
            if (dfs_cycle_undirected(g, v, -1, visited))
                return true;
        }
    }
    return false;
}

/* === Directed cycle detection === */

typedef enum { WHITE, GRAY, BLACK } Color;

bool dfs_cycle_directed(Graph *g, int v, Color state[]) {
    state[v] = GRAY;

    for (Edge *e = g->heads[v]; e != NULL; e = e->next) {
        if (state[e->dest] == GRAY) return true;   /* Back edge */
        if (state[e->dest] == WHITE) {
            if (dfs_cycle_directed(g, e->dest, state))
                return true;
        }
    }

    state[v] = BLACK;
    return false;
}

bool has_cycle_directed(Graph *g) {
    Color state[MAX_V];
    for (int i = 0; i < g->size; i++) state[i] = WHITE;

    for (int v = 0; v < g->size; v++) {
        if (state[v] == WHITE) {
            if (dfs_cycle_directed(g, v, state))
                return true;
        }
    }
    return false;
}

void free_graph(Graph *g) {
    for (int i = 0; i < g->size; i++) {
        Edge *e = g->heads[i];
        while (e) { Edge *next = e->next; free(e); e = next; }
    }
}

int main(void) {
    /* Undirected tests */
    printf("=== Undirected ===\n\n");

    Graph tree;
    graph_init(&tree, 5, false);
    add_edge(&tree, 0, 1);
    add_edge(&tree, 0, 2);
    add_edge(&tree, 1, 3);
    add_edge(&tree, 2, 4);
    printf("Tree: %s\n", has_cycle_undirected(&tree) ? "cycle" : "no cycle");

    Graph cyclic;
    graph_init(&cyclic, 4, false);
    add_edge(&cyclic, 0, 1);
    add_edge(&cyclic, 1, 2);
    add_edge(&cyclic, 2, 0);
    add_edge(&cyclic, 2, 3);
    printf("With cycle: %s\n",
           has_cycle_undirected(&cyclic) ? "cycle" : "no cycle");

    /* Directed tests */
    printf("\n=== Directed ===\n\n");

    Graph dag;
    graph_init(&dag, 4, true);
    add_edge(&dag, 0, 1);
    add_edge(&dag, 0, 2);
    add_edge(&dag, 1, 3);
    add_edge(&dag, 2, 3);
    printf("DAG: %s\n", has_cycle_directed(&dag) ? "cycle" : "no cycle");

    Graph cyc_dir;
    graph_init(&cyc_dir, 3, true);
    add_edge(&cyc_dir, 0, 1);
    add_edge(&cyc_dir, 1, 2);
    add_edge(&cyc_dir, 2, 0);
    printf("Cyclic directed: %s\n",
           has_cycle_directed(&cyc_dir) ? "cycle" : "no cycle");

    /* Tricky case */
    Graph tricky;
    graph_init(&tricky, 4, true);
    add_edge(&tricky, 0, 1);
    add_edge(&tricky, 0, 2);
    add_edge(&tricky, 1, 3);
    add_edge(&tricky, 2, 3);
    printf("Diamond (no cycle): %s\n",
           has_cycle_directed(&tricky) ? "cycle" : "no cycle");

    free_graph(&tree);
    free_graph(&cyclic);
    free_graph(&dag);
    free_graph(&cyc_dir);
    free_graph(&tricky);

    return 0;
}
```

## Explanation

### Why undirected and directed cycle detection differ

In an undirected graph, every edge (u, v) creates edges in both directions. When DFS visits vertex u and then visits neighbor v, the edge (v, u) also exists. If we naively check "is neighbor already visited?", the parent always satisfies this — so we must exclude the parent.

In a directed graph, edges are one-way. The edge u→v does NOT create v→u. So when we see a visited vertex, it might be:
1. A vertex currently on our DFS path (GRAY) → **cycle!**
2. A vertex already fully explored (BLACK) → **not a cycle**

Consider: A→B→D and A→C→D. When DFS explores A→C→D, vertex D might already be BLACK (explored via A→B→D). This is a **cross edge**, not a cycle. Using just "visited" vs "not visited" would incorrectly report a cycle here.

### Tracing directed cycle detection

```
Graph: A→B, B→C, C→A (cycle), C→D (no cycle from D)

DFS from A:
  Visit A: state[A] = GRAY
    Visit B: state[B] = GRAY
      Visit C: state[C] = GRAY
        Neighbor A: state[A] = GRAY → BACK EDGE → CYCLE!

Compare with DAG: A→B, A→C, B→D, C→D:

DFS from A:
  Visit A: state[A] = GRAY
    Visit B: state[B] = GRAY
      Visit D: state[D] = GRAY
        No neighbors
      state[D] = BLACK
    state[B] = BLACK
    Visit C: state[C] = GRAY
      Neighbor D: state[D] = BLACK → skip (not a cycle)
    state[C] = BLACK
  state[A] = BLACK
  No cycle found!
```

### Time complexity

Both algorithms run in **O(V + E)** — the same as DFS. Each vertex is visited exactly once, and each edge is examined exactly once.

### The Union-Find alternative

For undirected graphs, there's an elegant alternative: use a Union-Find (disjoint set) data structure. Process edges one by one. If both endpoints are already in the same set, adding the edge creates a cycle. We'll study Union-Find in detail in Phase 19.

## Caution

- **Never use the undirected algorithm on directed graphs.** It will give false positives (reporting cycles when none exist) because it doesn't distinguish cross edges from back edges.
- **The parent check in undirected graphs assumes simple graphs (no parallel edges).** If there are multiple edges between the same two vertices, the parent check isn't sufficient — you'd need to track the specific edge used.
- **Self-loops are always cycles.** An edge from a vertex to itself is a cycle of length 1. Make sure your implementation handles this (it does in the directed version — the vertex is GRAY when it encounters itself).
- **Disconnected graphs need the outer loop.** If you only start DFS from one vertex, you'll miss cycles in other components.

## Tips

- Cycle detection is a prerequisite for topological sort (Phase 19). A directed graph can be topologically sorted if and only if it's a DAG (no cycles).
- The WHITE/GRAY/BLACK coloring scheme appears again in many advanced graph algorithms. Think of GRAY as "currently on the call stack."
- In interviews, when you see "can this schedule/ordering be completed?", think cycle detection. If there's a cycle in the dependency graph, the answer is no.

## Practice exercises

1. **Cycle printer (undirected):** Modify the undirected cycle detection to print the actual cycle found. When a back edge (v, u) is detected, trace back through the parent pointers from v to u to reconstruct the cycle.

2. **Minimum edges to break all cycles:** Given an undirected connected graph with V vertices and E edges, what's the minimum number of edges to remove to make it a tree? Prove your answer using the relationship between edges and vertices in a tree.

3. **Dependency validator:** Write a program that reads a list of task dependencies (task A depends on task B) and reports whether all tasks can be completed. If not, print one cycle that prevents completion. Test with: {A→B, B→C, C→D, D→B, E→A}.
