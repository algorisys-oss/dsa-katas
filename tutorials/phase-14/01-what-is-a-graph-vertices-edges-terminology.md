---
id: what-is-a-graph
phase: 14
phase_title: Graphs Foundations
sequence: 1
title: What Is a Graph — Vertices, Edges, Terminology
hints:
  - A graph is a collection of vertices (nodes) connected by edges (links) — unlike trees, graphs can have cycles and multiple paths between nodes
  - Graphs model relationships — social networks, road maps, web pages, dependencies — anywhere connections matter
---

## Description

You've been working with trees since Phase 10. A tree is a connected structure with no cycles — every node has exactly one parent (except the root), and there's exactly one path between any two nodes. But the real world isn't so tidy.

Think about a road map. Cities are connected by roads, but there's no "root city." Multiple roads might connect the same two cities. You can drive in circles. Some roads are one-way. A **graph** captures all of this messiness — it's the most general way to model connections between things.

### The basics

A **graph** G = (V, E) consists of:
- **V** — a set of **vertices** (also called nodes)
- **E** — a set of **edges** (also called links or arcs), each connecting two vertices

```
A social network as a graph:

    Alice --- Bob --- Diana
      |      / |
      |     /  |
    Charlie   Eve

Vertices: {Alice, Bob, Charlie, Diana, Eve}
Edges: {(Alice,Bob), (Alice,Charlie), (Bob,Charlie),
        (Bob,Diana), (Bob,Eve)}
```

### Key terminology

| Term | Definition | Example |
|------|-----------|---------|
| **Vertex (node)** | A point in the graph | A city, a person, a web page |
| **Edge** | A connection between two vertices | A road, a friendship, a hyperlink |
| **Adjacent** | Two vertices connected by an edge | Alice and Bob are adjacent |
| **Degree** | Number of edges touching a vertex | Bob has degree 4 |
| **Path** | A sequence of vertices connected by edges | Alice → Bob → Diana |
| **Cycle** | A path that starts and ends at the same vertex | Alice → Bob → Charlie → Alice |
| **Connected** | Every vertex can reach every other vertex | The graph above is connected |
| **Component** | A maximal connected subgraph | A disconnected graph has multiple components |

### Directed vs undirected

- **Undirected graph:** Edges have no direction. If Alice knows Bob, Bob knows Alice. Like a two-way street.
- **Directed graph (digraph):** Edges have direction. Alice follows Bob on Twitter, but Bob doesn't follow Alice. Like a one-way street.

```
Undirected:          Directed:
  A --- B              A → B
  |     |              ↑   ↓
  C --- D              C ← D
```

In a directed graph, we distinguish:
- **In-degree:** Number of edges pointing *into* a vertex
- **Out-degree:** Number of edges pointing *out of* a vertex

### Weighted vs unweighted

- **Unweighted:** All edges are equal — we only care about connections.
- **Weighted:** Each edge has a cost/distance/weight. A road map with distances is a weighted graph.

```
Unweighted:          Weighted:
  A --- B              A --5-- B
  |     |              |       |
  C --- D              3       2
                       |       |
                       C --7-- D
```

### Trees are graphs

A tree is a special case of a graph: **connected, undirected, and acyclic** (no cycles). Every tree with n nodes has exactly n-1 edges. If you add one more edge to a tree, you create a cycle.

## Pseudocode

```
// A graph can be thought of as a collection of vertices
// and a way to ask "who are vertex v's neighbors?"

STRUCTURE Graph:
    vertices: SET of vertex labels
    edges: SET of (vertex, vertex) pairs

FUNCTION addVertex(graph, v):
    ADD v TO graph.vertices

FUNCTION addEdge(graph, u, v):
    ADD (u, v) TO graph.edges
    ADD (v, u) TO graph.edges  // For undirected graphs

FUNCTION neighbors(graph, v):
    RETURN {u : (v, u) IN graph.edges}

FUNCTION degree(graph, v):
    RETURN |neighbors(graph, v)|

FUNCTION hasPath(graph, start, end):
    // Can we reach 'end' from 'start'?
    visited = EMPTY SET
    stack = [start]

    WHILE stack IS NOT EMPTY:
        v = stack.POP()
        IF v = end:
            RETURN TRUE
        IF v NOT IN visited:
            ADD v TO visited
            FOR each neighbor u OF v:
                stack.PUSH(u)

    RETURN FALSE
```

## JavaScript implementation

```javascript
// Simple graph using adjacency list (object of arrays)
class Graph {
    constructor(directed = false) {
        this.adjacencyList = {};
        this.directed = directed;
    }

    addVertex(v) {
        if (!(v in this.adjacencyList)) {
            this.adjacencyList[v] = [];
        }
    }

    addEdge(u, v) {
        this.addVertex(u);
        this.addVertex(v);
        this.adjacencyList[u].push(v);
        if (!this.directed) {
            this.adjacencyList[v].push(u);
        }
    }

    neighbors(v) {
        return this.adjacencyList[v] || [];
    }

    vertices() {
        return Object.keys(this.adjacencyList);
    }

    degree(v) {
        return this.neighbors(v).length;
    }

    hasEdge(u, v) {
        return this.adjacencyList[u] && this.adjacencyList[u].includes(v);
    }

    // Count edges (each undirected edge counted once)
    edgeCount() {
        let total = 0;
        for (const v of this.vertices()) {
            total += this.degree(v);
        }
        return this.directed ? total : total / 2;
    }

    print() {
        for (const v of this.vertices()) {
            const arrow = this.directed ? " → " : " — ";
            console.log(`  ${v}:${arrow}[${this.neighbors(v).join(", ")}]`);
        }
    }
}

// === Demonstration ===

// Demo 1: Social network (undirected)
console.log("=== Social network (undirected) ===\n");
const social = new Graph(false);
social.addEdge("Alice", "Bob");
social.addEdge("Alice", "Charlie");
social.addEdge("Bob", "Charlie");
social.addEdge("Bob", "Diana");
social.addEdge("Bob", "Eve");

social.print();
console.log("\nVertices:", social.vertices().join(", "));
console.log("Edges:", social.edgeCount());
console.log("Bob's degree:", social.degree("Bob"));
console.log("Alice's degree:", social.degree("Alice"));

// Demo 2: Twitter follows (directed)
console.log("\n=== Twitter follows (directed) ===\n");
const twitter = new Graph(true);
twitter.addEdge("Alice", "Bob");      // Alice follows Bob
twitter.addEdge("Bob", "Charlie");    // Bob follows Charlie
twitter.addEdge("Charlie", "Alice");  // Charlie follows Alice
twitter.addEdge("Diana", "Bob");      // Diana follows Bob

twitter.print();
console.log("\nBob's out-degree:", twitter.degree("Bob"));
// In-degree requires scanning all lists
let bobInDegree = 0;
for (const v of twitter.vertices()) {
    if (twitter.hasEdge(v, "Bob")) bobInDegree++;
}
console.log("Bob's in-degree:", bobInDegree);

// Demo 3: Path checking
console.log("\n=== Path checking ===\n");

function hasPath(graph, start, end) {
    const visited = new Set();
    const stack = [start];

    while (stack.length > 0) {
        const v = stack.pop();
        if (v === end) return true;
        if (visited.has(v)) continue;
        visited.add(v);
        for (const neighbor of graph.neighbors(v)) {
            stack.push(neighbor);
        }
    }
    return false;
}

console.log("Alice → Diana (social):", hasPath(social, "Alice", "Diana"));
console.log("Eve → Alice (social):", hasPath(social, "Eve", "Alice"));
console.log("Alice → Charlie (twitter):", hasPath(twitter, "Alice", "Charlie"));
console.log("Diana → Alice (twitter):", hasPath(twitter, "Diana", "Alice"));
console.log("Alice → Diana (twitter):", hasPath(twitter, "Alice", "Diana"));

// Demo 4: Connected components
console.log("\n=== Connected components ===\n");
const disconnected = new Graph(false);
disconnected.addEdge("A", "B");
disconnected.addEdge("B", "C");
// D and E are in a separate component
disconnected.addEdge("D", "E");
// F is isolated
disconnected.addVertex("F");

function findComponents(graph) {
    const visited = new Set();
    const components = [];

    for (const v of graph.vertices()) {
        if (visited.has(v)) continue;

        const component = [];
        const stack = [v];
        while (stack.length > 0) {
            const node = stack.pop();
            if (visited.has(node)) continue;
            visited.add(node);
            component.push(node);
            for (const neighbor of graph.neighbors(node)) {
                stack.push(neighbor);
            }
        }
        components.push(component);
    }
    return components;
}

const components = findComponents(disconnected);
console.log("Graph:");
disconnected.print();
console.log("\nComponents:", components.length);
for (let i = 0; i < components.length; i++) {
    console.log(`  Component ${i + 1}: {${components[i].join(", ")}}`);
}

// Demo 5: Graph properties
console.log("\n=== Graph properties ===\n");

function isConnected(graph) {
    const verts = graph.vertices();
    if (verts.length === 0) return true;
    const visited = new Set();
    const stack = [verts[0]];
    while (stack.length > 0) {
        const v = stack.pop();
        if (visited.has(v)) continue;
        visited.add(v);
        for (const n of graph.neighbors(v)) stack.push(n);
    }
    return visited.size === verts.length;
}

console.log("Social network connected:", isConnected(social));
console.log("Disconnected graph connected:", isConnected(disconnected));
console.log();

// The handshake lemma: sum of all degrees = 2 × number of edges
let degreeSum = 0;
for (const v of social.vertices()) {
    degreeSum += social.degree(v);
}
console.log("Handshake lemma verification (social network):");
console.log(`  Sum of degrees: ${degreeSum}`);
console.log(`  2 × edges: ${2 * social.edgeCount()}`);
console.log(`  Equal: ${degreeSum === 2 * social.edgeCount()}`);
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>
#include <string.h>

#define MAX_VERTICES 20
#define MAX_NAME_LEN 16

/* Simple graph with adjacency matrix + named vertices */
typedef struct {
    char names[MAX_VERTICES][MAX_NAME_LEN];
    int adj[MAX_VERTICES][MAX_VERTICES];  /* 1 = edge, 0 = no edge */
    int vertex_count;
    bool directed;
} Graph;

void graph_init(Graph *g, bool directed) {
    g->vertex_count = 0;
    g->directed = directed;
    memset(g->adj, 0, sizeof(g->adj));
}

int find_vertex(Graph *g, const char *name) {
    for (int i = 0; i < g->vertex_count; i++) {
        if (strcmp(g->names[i], name) == 0) return i;
    }
    return -1;
}

int add_vertex(Graph *g, const char *name) {
    int idx = find_vertex(g, name);
    if (idx >= 0) return idx;
    idx = g->vertex_count++;
    strncpy(g->names[idx], name, MAX_NAME_LEN - 1);
    g->names[idx][MAX_NAME_LEN - 1] = '\0';
    return idx;
}

void add_edge(Graph *g, const char *u, const char *v) {
    int ui = add_vertex(g, u);
    int vi = add_vertex(g, v);
    g->adj[ui][vi] = 1;
    if (!g->directed) {
        g->adj[vi][ui] = 1;
    }
}

int degree(Graph *g, int v) {
    int d = 0;
    for (int i = 0; i < g->vertex_count; i++) {
        d += g->adj[v][i];
    }
    return d;
}

int edge_count(Graph *g) {
    int count = 0;
    for (int i = 0; i < g->vertex_count; i++) {
        for (int j = 0; j < g->vertex_count; j++) {
            count += g->adj[i][j];
        }
    }
    return g->directed ? count : count / 2;
}

void print_graph(Graph *g) {
    const char *arrow = g->directed ? " -> " : " -- ";
    for (int i = 0; i < g->vertex_count; i++) {
        printf("  %s:%s[", g->names[i], arrow);
        bool first = true;
        for (int j = 0; j < g->vertex_count; j++) {
            if (g->adj[i][j]) {
                if (!first) printf(", ");
                printf("%s", g->names[j]);
                first = false;
            }
        }
        printf("]\n");
    }
}

/* Path checking using DFS */
bool has_path(Graph *g, int start, int end) {
    bool visited[MAX_VERTICES] = {false};
    int stack[MAX_VERTICES];
    int top = 0;
    stack[top++] = start;

    while (top > 0) {
        int v = stack[--top];
        if (v == end) return true;
        if (visited[v]) continue;
        visited[v] = true;
        for (int i = 0; i < g->vertex_count; i++) {
            if (g->adj[v][i] && !visited[i]) {
                stack[top++] = i;
            }
        }
    }
    return false;
}

/* Connected components */
int find_components(Graph *g, int component_ids[]) {
    bool visited[MAX_VERTICES] = {false};
    int num_components = 0;

    for (int v = 0; v < g->vertex_count; v++) {
        if (visited[v]) continue;

        /* BFS/DFS from v */
        int stack[MAX_VERTICES];
        int top = 0;
        stack[top++] = v;

        while (top > 0) {
            int node = stack[--top];
            if (visited[node]) continue;
            visited[node] = true;
            component_ids[node] = num_components;
            for (int i = 0; i < g->vertex_count; i++) {
                if (g->adj[node][i] && !visited[i]) {
                    stack[top++] = i;
                }
            }
        }
        num_components++;
    }
    return num_components;
}

int main(void) {
    /* Demo 1: Social network */
    printf("=== Social network (undirected) ===\n\n");
    Graph social;
    graph_init(&social, false);
    add_edge(&social, "Alice", "Bob");
    add_edge(&social, "Alice", "Charlie");
    add_edge(&social, "Bob", "Charlie");
    add_edge(&social, "Bob", "Diana");
    add_edge(&social, "Bob", "Eve");

    print_graph(&social);
    int bob_idx = find_vertex(&social, "Bob");
    printf("\nEdges: %d\n", edge_count(&social));
    printf("Bob's degree: %d\n", degree(&social, bob_idx));

    /* Demo 2: Directed graph */
    printf("\n=== Twitter follows (directed) ===\n\n");
    Graph twitter;
    graph_init(&twitter, true);
    add_edge(&twitter, "Alice", "Bob");
    add_edge(&twitter, "Bob", "Charlie");
    add_edge(&twitter, "Charlie", "Alice");
    add_edge(&twitter, "Diana", "Bob");

    print_graph(&twitter);

    /* Demo 3: Path checking */
    printf("\n=== Path checking ===\n\n");
    int alice = find_vertex(&social, "Alice");
    int diana = find_vertex(&social, "Diana");
    printf("Alice -> Diana (social): %s\n",
           has_path(&social, alice, diana) ? "yes" : "no");

    int alice_t = find_vertex(&twitter, "Alice");
    int diana_t = find_vertex(&twitter, "Diana");
    printf("Alice -> Diana (twitter): %s\n",
           has_path(&twitter, alice_t, diana_t) ? "yes" : "no");
    printf("Diana -> Alice (twitter): %s\n",
           has_path(&twitter, diana_t, alice_t) ? "yes" : "no");

    /* Demo 4: Connected components */
    printf("\n=== Connected components ===\n\n");
    Graph disc;
    graph_init(&disc, false);
    add_edge(&disc, "A", "B");
    add_edge(&disc, "B", "C");
    add_edge(&disc, "D", "E");
    add_vertex(&disc, "F");

    print_graph(&disc);

    int comp_ids[MAX_VERTICES];
    int num_comp = find_components(&disc, comp_ids);
    printf("\nComponents: %d\n", num_comp);
    for (int c = 0; c < num_comp; c++) {
        printf("  Component %d: {", c + 1);
        bool first = true;
        for (int v = 0; v < disc.vertex_count; v++) {
            if (comp_ids[v] == c) {
                if (!first) printf(", ");
                printf("%s", disc.names[v]);
                first = false;
            }
        }
        printf("}\n");
    }

    /* Handshake lemma */
    printf("\n=== Handshake lemma ===\n\n");
    int deg_sum = 0;
    for (int i = 0; i < social.vertex_count; i++) {
        deg_sum += degree(&social, i);
    }
    printf("Sum of degrees: %d\n", deg_sum);
    printf("2 x edges: %d\n", 2 * edge_count(&social));

    return 0;
}
```

## Explanation

### Graphs vs trees — the key differences

| Property | Tree | Graph |
|----------|------|-------|
| Cycles | Never | Can have cycles |
| Root | Has a designated root | No root (unless directed) |
| Path between any two nodes | Exactly one | Zero, one, or many |
| Edges for n nodes | Exactly n-1 | 0 to n(n-1)/2 (undirected) |
| Parent-child relationship | Yes | No (just neighbors) |

### The handshake lemma

In any undirected graph, the sum of all vertex degrees equals twice the number of edges. Why? Because each edge contributes 1 to the degree of each of its two endpoints.

This means: **the number of vertices with odd degree is always even.** (Try to make a graph where an odd number of vertices have odd degree — you can't.)

### Why graphs matter

Graphs are everywhere in computer science:

| Application | Vertices | Edges |
|-------------|----------|-------|
| Social network | People | Friendships |
| Web | Pages | Hyperlinks (directed) |
| Road map | Intersections | Roads (weighted) |
| Course prerequisites | Courses | Dependencies (directed) |
| Computer network | Devices | Connections |
| Molecule | Atoms | Bonds |

### Dense vs sparse graphs

A graph with n vertices can have at most n(n-1)/2 undirected edges (or n(n-1) directed edges). A graph is:
- **Dense** — close to the maximum number of edges (like a social network where everyone knows everyone)
- **Sparse** — far fewer edges than the maximum (like a road map where each intersection connects to just 3-4 roads)

This distinction affects which representation to use — the topic of Tutorial 02.

## Caution

- **Graphs are not trees.** Don't assume a single root, no cycles, or a unique path between nodes. Every tree is a graph, but most graphs are not trees.
- **Directed edges are not symmetric.** In a directed graph, an edge from A to B does not mean there's an edge from B to A. Always check which direction matters.
- **Self-loops are possible.** A vertex can have an edge to itself. A web page can link to itself. Not all graph algorithms handle self-loops correctly — be aware.
- **Parallel edges (multigraphs).** Some real-world models need multiple edges between the same pair of vertices (multiple flights between two cities). Our simple implementations don't handle this.

## Tips

- In Tutorial 02, we'll see two ways to store a graph in memory — adjacency lists and adjacency matrices. The choice depends on whether your graph is dense or sparse.
- Graph traversal (BFS and DFS) in Tutorials 03-04 is the foundation for nearly every graph algorithm — shortest paths, cycle detection, topological sort, and more.
- If you see a problem involving "connections," "relationships," or "reachability," it's probably a graph problem.

## Practice exercises

1. **Model a map:** Draw your neighborhood (or a fictional one) as a graph. Identify at least 8 intersections (vertices) and the roads between them (edges). Is it connected? What's the maximum degree? Are there any cycles?

2. **Directed graph of your day:** Model your daily routine as a directed graph where vertices are activities and edges represent "must happen before." Does the graph have cycles? (If it does, your schedule is impossible!)

3. **Component counter:** Write a function that takes a graph and returns the number of connected components. Test it with: (a) a fully connected graph of 5 vertices, (b) 5 isolated vertices, (c) two triangles with no edges between them.
