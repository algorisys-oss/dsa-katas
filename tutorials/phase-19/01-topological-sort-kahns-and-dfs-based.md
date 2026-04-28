---
id: topological-sort
phase: 19
phase_title: Graphs Advanced
sequence: 1
title: Topological Sort — Kahn's and DFS-Based
hints:
  - A topological sort orders vertices so that every edge u→v has u before v — this is only possible on directed acyclic graphs (DAGs)
  - Kahn's algorithm removes zero-in-degree vertices repeatedly; DFS-based topological sort reverses the finish order
---

## Description

Imagine you're getting dressed in the morning. You must put on underwear before pants, socks before shoes, and a shirt before a jacket. But you can put socks on before or after your shirt — they're independent. A **topological sort** gives you a valid ordering that respects all dependencies.

### What is topological sort?

Given a **directed acyclic graph** (DAG), a topological sort produces a linear ordering of all vertices such that for every directed edge u→v, vertex u appears before v in the ordering.

```
Course prerequisites:
  Algebra → Calculus → Physics
  Algebra → Statistics
  Programming → DataStructures → Algorithms
  Calculus → Algorithms

One valid topological order:
  Programming, Algebra, DataStructures, Calculus, Statistics, Algorithms, Physics

Another valid order:
  Algebra, Programming, Calculus, Statistics, DataStructures, Physics, Algorithms

Both respect all prerequisites!
```

**Key fact:** A topological sort exists if and only if the graph is a DAG (no cycles). If there's a cycle, no valid ordering exists — it's like saying A must come before B, and B must come before A.

### Two approaches

**Kahn's algorithm (BFS-based):**
1. Find all vertices with in-degree 0 (no prerequisites)
2. Add them to a queue
3. Remove a vertex from the queue, output it, and decrease the in-degree of its neighbors
4. If any neighbor's in-degree becomes 0, add it to the queue
5. Repeat until the queue is empty

**DFS-based:**
1. Run DFS on the graph
2. When a vertex finishes (all descendants explored), push it onto a stack
3. The stack (or reversed finish order) is the topological sort

## Pseudocode

```
// Kahn's Algorithm (BFS-based)
FUNCTION kahnTopologicalSort(graph, V):
    inDegree = ARRAY of size V, all zeros
    FOR each edge (u, v) IN graph:
        inDegree[v] = inDegree[v] + 1

    queue = EMPTY QUEUE
    FOR each vertex v:
        IF inDegree[v] = 0:
            queue.ENQUEUE(v)

    order = []
    WHILE queue IS NOT EMPTY:
        v = queue.DEQUEUE()
        APPEND v TO order

        FOR each neighbor u OF v:
            inDegree[u] = inDegree[u] - 1
            IF inDegree[u] = 0:
                queue.ENQUEUE(u)

    IF |order| ≠ V:
        RETURN "Cycle detected — no topological sort exists"
    RETURN order

// DFS-based Topological Sort
FUNCTION dfsTopologicalSort(graph, V):
    visited = SET
    stack = []

    FUNCTION dfs(v):
        ADD v TO visited
        FOR each neighbor u OF v:
            IF u NOT IN visited:
                dfs(u)
        stack.PUSH(v)  // Push after all descendants finish

    FOR each vertex v:
        IF v NOT IN visited:
            dfs(v)

    RETURN REVERSE(stack)
```

## JavaScript implementation

```javascript
class DirectedGraph {
    constructor() {
        this.adj = new Map();
    }

    addVertex(v) {
        if (!this.adj.has(v)) this.adj.set(v, []);
    }

    addEdge(u, v) {
        this.addVertex(u);
        this.addVertex(v);
        this.adj.get(u).push(v);
    }

    neighbors(v) { return this.adj.get(v) || []; }
    vertices() { return [...this.adj.keys()]; }
}

// --- Kahn's Algorithm (BFS-based) ---

function kahnTopSort(graph) {
    // Calculate in-degrees
    const inDegree = new Map();
    for (const v of graph.vertices()) inDegree.set(v, 0);

    for (const v of graph.vertices()) {
        for (const u of graph.neighbors(v)) {
            inDegree.set(u, inDegree.get(u) + 1);
        }
    }

    // Enqueue vertices with in-degree 0
    const queue = [];
    let front = 0;
    for (const [v, deg] of inDegree) {
        if (deg === 0) queue.push(v);
    }

    const order = [];
    while (front < queue.length) {
        const v = queue[front++];
        order.push(v);

        for (const u of graph.neighbors(v)) {
            inDegree.set(u, inDegree.get(u) - 1);
            if (inDegree.get(u) === 0) {
                queue.push(u);
            }
        }
    }

    if (order.length !== graph.vertices().length) {
        return { order: null, hasCycle: true };
    }
    return { order, hasCycle: false };
}

// --- DFS-based Topological Sort ---

function dfsTopSort(graph) {
    const visited = new Set();
    const stack = [];
    const inProgress = new Set();  // For cycle detection
    let hasCycle = false;

    function dfs(v) {
        if (hasCycle) return;
        visited.add(v);
        inProgress.add(v);

        for (const u of graph.neighbors(v)) {
            if (inProgress.has(u)) {
                hasCycle = true;
                return;
            }
            if (!visited.has(u)) {
                dfs(u);
            }
        }

        inProgress.delete(v);
        stack.push(v);  // Finish time → push to stack
    }

    for (const v of graph.vertices()) {
        if (!visited.has(v)) dfs(v);
    }

    if (hasCycle) return { order: null, hasCycle: true };
    return { order: stack.reverse(), hasCycle: false };
}

// === Demonstrations ===

// Demo 1: Course prerequisites
console.log("=== Course prerequisites ===\n");

const courses = new DirectedGraph();
courses.addEdge("Algebra", "Calculus");
courses.addEdge("Algebra", "Statistics");
courses.addEdge("Calculus", "Physics");
courses.addEdge("Calculus", "Algorithms");
courses.addEdge("Programming", "DataStructures");
courses.addEdge("DataStructures", "Algorithms");

console.log("Prerequisites:");
for (const v of courses.vertices()) {
    const deps = courses.neighbors(v);
    if (deps.length > 0) console.log(`  ${v} → ${deps.join(", ")}`);
}

const kahn = kahnTopSort(courses);
console.log("\nKahn's order:", kahn.order.join(" → "));

const dfs = dfsTopSort(courses);
console.log("DFS order:  ", dfs.order.join(" → "));

// Demo 2: Build system
console.log("\n=== Build system ===\n");

const build = new DirectedGraph();
build.addEdge("utils.js", "api.js");
build.addEdge("utils.js", "auth.js");
build.addEdge("config.js", "api.js");
build.addEdge("config.js", "database.js");
build.addEdge("api.js", "server.js");
build.addEdge("auth.js", "server.js");
build.addEdge("database.js", "server.js");

const buildOrder = kahnTopSort(build);
console.log("Build order:");
buildOrder.order.forEach((file, i) => {
    console.log(`  ${i + 1}. ${file}`);
});

// Demo 3: Cycle detection
console.log("\n=== Cycle detection ===\n");

const cyclic = new DirectedGraph();
cyclic.addEdge("A", "B");
cyclic.addEdge("B", "C");
cyclic.addEdge("C", "A");  // Cycle!
cyclic.addEdge("C", "D");

const cyclicKahn = kahnTopSort(cyclic);
console.log("Graph with cycle A→B→C→A:");
console.log("  Kahn's: cycle detected =", cyclicKahn.hasCycle);

const cyclicDfs = dfsTopSort(cyclic);
console.log("  DFS: cycle detected =", cyclicDfs.hasCycle);

// Demo 4: Multiple valid orderings
console.log("\n=== Multiple valid orderings ===\n");

const g = new DirectedGraph();
g.addEdge(5, 2);
g.addEdge(5, 0);
g.addEdge(4, 0);
g.addEdge(4, 1);
g.addEdge(2, 3);
g.addEdge(3, 1);

console.log("Graph: 5→2, 5→0, 4→0, 4→1, 2→3, 3→1");
console.log("Kahn's:", kahnTopSort(g).order.join(", "));
console.log("DFS:   ", dfsTopSort(g).order.join(", "));
console.log("(Different but both valid!)");

// Demo 5: Task scheduling with levels
console.log("\n=== Parallel task scheduling ===\n");

function parallelSchedule(graph) {
    const inDegree = new Map();
    for (const v of graph.vertices()) inDegree.set(v, 0);
    for (const v of graph.vertices()) {
        for (const u of graph.neighbors(v)) {
            inDegree.set(u, inDegree.get(u) + 1);
        }
    }

    let current = [];
    for (const [v, deg] of inDegree) {
        if (deg === 0) current.push(v);
    }

    const levels = [];
    while (current.length > 0) {
        levels.push([...current]);
        const next = [];
        for (const v of current) {
            for (const u of graph.neighbors(v)) {
                inDegree.set(u, inDegree.get(u) - 1);
                if (inDegree.get(u) === 0) next.push(u);
            }
        }
        current = next;
    }
    return levels;
}

const tasks = new DirectedGraph();
tasks.addEdge("Design", "Frontend");
tasks.addEdge("Design", "Backend");
tasks.addEdge("Frontend", "Testing");
tasks.addEdge("Backend", "Testing");
tasks.addEdge("Backend", "Database");
tasks.addEdge("Testing", "Deploy");
tasks.addEdge("Database", "Deploy");

const schedule = parallelSchedule(tasks);
console.log("Parallel schedule (tasks at same level can run concurrently):");
for (let i = 0; i < schedule.length; i++) {
    console.log(`  Wave ${i + 1}: [${schedule[i].join(", ")}]`);
}
console.log(`Minimum waves: ${schedule.length} (critical path length)`);

// Demo 6: Longest path in DAG
console.log("\n=== Longest path in DAG ===\n");

function longestPathDAG(graph, source) {
    const order = kahnTopSort(graph).order;
    const dist = new Map();
    for (const v of graph.vertices()) dist.set(v, -Infinity);
    dist.set(source, 0);

    for (const v of order) {
        if (dist.get(v) === -Infinity) continue;
        for (const u of graph.neighbors(v)) {
            if (dist.get(v) + 1 > dist.get(u)) {
                dist.set(u, dist.get(v) + 1);
            }
        }
    }
    return dist;
}

const lpDist = longestPathDAG(tasks, "Design");
console.log("Longest path from Design (critical path):");
for (const [v, d] of lpDist) {
    if (d >= 0) console.log(`  Design → ${v}: ${d} steps`);
}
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
} DGraph;

void dg_init(DGraph *g, int size) {
    g->size = size;
    for (int i = 0; i < size; i++) g->heads[i] = NULL;
}

void dg_add(DGraph *g, int u, int v) {
    Edge *e = malloc(sizeof(Edge));
    e->dest = v; e->next = g->heads[u]; g->heads[u] = e;
}

/* --- Kahn's Algorithm --- */

int kahn_topsort(DGraph *g, int order[]) {
    int in_degree[MAX_V] = {0};

    for (int v = 0; v < g->size; v++) {
        for (Edge *e = g->heads[v]; e; e = e->next) {
            in_degree[e->dest]++;
        }
    }

    int queue[MAX_V], front = 0, back = 0;
    for (int v = 0; v < g->size; v++) {
        if (in_degree[v] == 0) queue[back++] = v;
    }

    int count = 0;
    while (front < back) {
        int v = queue[front++];
        order[count++] = v;

        for (Edge *e = g->heads[v]; e; e = e->next) {
            in_degree[e->dest]--;
            if (in_degree[e->dest] == 0) {
                queue[back++] = e->dest;
            }
        }
    }

    return count;  /* If count < V, there's a cycle */
}

/* --- DFS-based Topological Sort --- */

bool visited[MAX_V];
bool in_progress[MAX_V];
int dfs_stack[MAX_V];
int stack_top;
bool cycle_found;

void dfs_topsort(DGraph *g, int v) {
    if (cycle_found) return;
    visited[v] = true;
    in_progress[v] = true;

    for (Edge *e = g->heads[v]; e; e = e->next) {
        if (in_progress[e->dest]) { cycle_found = true; return; }
        if (!visited[e->dest]) dfs_topsort(g, e->dest);
    }

    in_progress[v] = false;
    dfs_stack[stack_top++] = v;
}

int dfs_topological_sort(DGraph *g, int order[]) {
    for (int i = 0; i < g->size; i++) {
        visited[i] = false;
        in_progress[i] = false;
    }
    stack_top = 0;
    cycle_found = false;

    for (int v = 0; v < g->size; v++) {
        if (!visited[v]) dfs_topsort(g, v);
    }

    if (cycle_found) return -1;

    /* Reverse the stack into order */
    for (int i = 0; i < stack_top; i++) {
        order[i] = dfs_stack[stack_top - 1 - i];
    }
    return stack_top;
}

void free_dgraph(DGraph *g) {
    for (int i = 0; i < g->size; i++) {
        Edge *e = g->heads[i];
        while (e) { Edge *n = e->next; free(e); e = n; }
    }
}

int main(void) {
    /* 0=Algebra, 1=Calculus, 2=Physics, 3=Statistics,
       4=Programming, 5=DataStructures, 6=Algorithms */
    printf("=== Course prerequisites ===\n\n");
    DGraph courses;
    dg_init(&courses, 7);
    dg_add(&courses, 0, 1);  /* Algebra → Calculus */
    dg_add(&courses, 0, 3);  /* Algebra → Statistics */
    dg_add(&courses, 1, 2);  /* Calculus → Physics */
    dg_add(&courses, 1, 6);  /* Calculus → Algorithms */
    dg_add(&courses, 4, 5);  /* Programming → DS */
    dg_add(&courses, 5, 6);  /* DS → Algorithms */

    char *names[] = {"Algebra", "Calculus", "Physics", "Statistics",
                     "Programming", "DataStructures", "Algorithms"};

    int order[MAX_V];
    int count = kahn_topsort(&courses, order);
    printf("Kahn's order (%d courses):\n  ", count);
    for (int i = 0; i < count; i++) {
        if (i > 0) printf(" -> ");
        printf("%s", names[order[i]]);
    }
    printf("\n");

    count = dfs_topological_sort(&courses, order);
    printf("\nDFS order (%d courses):\n  ", count);
    for (int i = 0; i < count; i++) {
        if (i > 0) printf(" -> ");
        printf("%s", names[order[i]]);
    }
    printf("\n");

    /* Cycle detection */
    printf("\n=== Cycle detection ===\n\n");
    DGraph cyc;
    dg_init(&cyc, 4);
    dg_add(&cyc, 0, 1);
    dg_add(&cyc, 1, 2);
    dg_add(&cyc, 2, 0);  /* Cycle */
    dg_add(&cyc, 2, 3);

    count = kahn_topsort(&cyc, order);
    printf("Kahn's: processed %d of 4 vertices → %s\n",
           count, count < 4 ? "CYCLE" : "no cycle");

    count = dfs_topological_sort(&cyc, order);
    printf("DFS: %s\n", count == -1 ? "CYCLE detected" : "no cycle");

    free_dgraph(&courses);
    free_dgraph(&cyc);
    return 0;
}
```

## Explanation

### Kahn's algorithm trace

```
Graph: 5→2, 5→0, 4→0, 4→1, 2→3, 3→1

In-degrees: {0:2, 1:2, 2:1, 3:1, 4:0, 5:0}

Step 1: Queue = [4, 5]  (in-degree 0)
  Dequeue 4: output 4, decrease in-degree of 0 and 1
    In-degrees: {0:1, 1:1, 2:1, 3:1}

Step 2: Queue = [5]
  Dequeue 5: output 5, decrease in-degree of 2 and 0
    In-degrees: {0:0, 1:1, 2:0, 3:1}
    0 and 2 become 0 → enqueue

Step 3: Queue = [0, 2]
  Dequeue 0: output 0 (no outgoing edges)

Step 4: Queue = [2]
  Dequeue 2: output 2, decrease in-degree of 3
    In-degrees: {1:1, 3:0}
    3 becomes 0 → enqueue

Step 5: Queue = [3]
  Dequeue 3: output 3, decrease in-degree of 1
    In-degrees: {1:0}
    1 becomes 0 → enqueue

Step 6: Queue = [1]
  Dequeue 1: output 1

Order: 4, 5, 0, 2, 3, 1  ✓
```

### DFS-based trace

```
Same graph: 5→2, 5→0, 4→0, 4→1, 2→3, 3→1

DFS from 4:
  Visit 4 → Visit 0 (dead end) → finish(0), push 0
          → Visit 1 (dead end) → finish(1), push 1
  finish(4), push 4

DFS from 5:
  Visit 5 → Visit 2 → Visit 3 → 1 already visited
            finish(3), push 3
           finish(2), push 2
          → 0 already visited
  finish(5), push 5

Stack (bottom to top): [0, 1, 4, 3, 2, 5]
Reversed: [5, 2, 3, 4, 1, 0]

Order: 5, 2, 3, 4, 1, 0  ✓ (different from Kahn's, but valid!)
```

### Why DFS finish order works

A vertex finishes only after all vertices it depends on have finished. So if u→v exists, v finishes before u. Reversing the finish order puts u before v — exactly what topological sort requires.

### Parallel scheduling

Kahn's algorithm naturally reveals parallelism. Vertices that enter the queue at the same "wave" have no dependencies between them and can be processed concurrently. The number of waves equals the length of the **critical path** — the minimum time to complete all tasks.

## Caution

- **Topological sort only works on DAGs.** Always check for cycles first. Both Kahn's and DFS-based approaches detect cycles as a byproduct.
- **Kahn's detects cycles by counting processed vertices.** If fewer than V vertices are processed, some vertices were never enqueued (stuck in a cycle with non-zero in-degree).
- **Multiple valid orderings exist.** Different algorithms (or even the same algorithm with different tie-breaking) produce different valid orderings. They're all correct.
- **DFS-based topological sort pushes on *finish*, not on *discovery*.** Pushing when a vertex is first discovered gives the wrong order.

## Tips

- Topological sort is the foundation for many algorithms: scheduling, dependency resolution, shortest/longest paths in DAGs, and dynamic programming on DAGs.
- If an interview asks "can these tasks be completed?" → check for cycles. If "what order?" → topological sort. If "minimum time with parallelism?" → topological sort with level grouping.
- Many DP problems are secretly shortest/longest path problems on DAGs, solvable by processing vertices in topological order.

## Practice exercises

1. **All topological orderings:** Write a function that generates *all* valid topological orderings of a small DAG using backtracking. How many orderings exist for the course prerequisites graph?

2. **Alien dictionary:** Given a sorted list of words in an alien language, determine the character ordering. (Hint: compare adjacent words to find character ordering rules, build a graph, topological sort.)

3. **Critical path:** Given a DAG where each vertex has a duration (not just unit time), find the minimum total time to complete all tasks with unlimited parallelism. (Hint: longest path from any source to any sink.)
