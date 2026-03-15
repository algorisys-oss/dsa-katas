---
id: graph-representation
phase: 14
phase_title: Graphs Foundations
sequence: 2
title: Graph Representation — Adjacency List vs Matrix
hints:
  - An adjacency matrix uses a 2D array where matrix[i][j] = 1 means there's an edge from vertex i to vertex j — great for dense graphs, O(1) edge lookup
  - An adjacency list stores each vertex's neighbors in a list — great for sparse graphs, uses O(V + E) space instead of O(V²)
---

## Description

You know what a graph is. Now the question is: how do you store one in memory so a computer can work with it?

Imagine you're the city planner for a town with 1000 intersections and 3000 roads. You could make a giant 1000×1000 grid (matrix) and mark which intersections are connected — but that's a million cells, mostly empty. Or you could keep a list for each intersection that says "this intersection connects to these others" — just 6000 entries total (each road appears twice). The right choice depends on your graph.

### Two approaches

**Adjacency Matrix:** A 2D array where `matrix[i][j] = 1` (or the edge weight) if there's an edge from vertex i to vertex j.

```
Graph:          Matrix:
  0 --- 1         0  1  2  3
  |   / |      0 [0, 1, 1, 0]
  |  /  |      1 [1, 0, 1, 1]
  2 --- 3      2 [1, 1, 0, 1]
               3 [0, 1, 1, 0]
```

**Adjacency List:** An array of lists. Each vertex has a list of its neighbors.

```
Graph:          List:
  0 --- 1       0: [1, 2]
  |   / |       1: [0, 2, 3]
  |  /  |       2: [0, 1, 3]
  2 --- 3       3: [1, 2]
```

### The tradeoff

| Operation | Adjacency Matrix | Adjacency List |
|-----------|-----------------|----------------|
| Space | O(V²) | O(V + E) |
| Check if edge exists | O(1) | O(degree) |
| Find all neighbors | O(V) | O(degree) |
| Add edge | O(1) | O(1) |
| Remove edge | O(1) | O(degree) |
| Add vertex | O(V²) — resize | O(1) |

**Use a matrix when:** the graph is dense (E ≈ V²), you need O(1) edge lookups, or V is small.

**Use a list when:** the graph is sparse (E << V²), you iterate over neighbors often, or V is large.

Most real-world graphs are sparse. Social networks, road maps, and the web all have far fewer edges than the maximum. **Adjacency lists are the default choice.**

## Pseudocode

```
// === Adjacency Matrix ===

STRUCTURE AdjMatrix:
    matrix: 2D array of size V × V
    size: number of vertices

FUNCTION createMatrix(V):
    matrix = NEW 2D array [V][V], all zeros
    RETURN matrix

FUNCTION addEdgeMatrix(matrix, u, v):
    matrix[u][v] = 1
    matrix[v][u] = 1  // For undirected

FUNCTION hasEdgeMatrix(matrix, u, v):
    RETURN matrix[u][v] ≠ 0

FUNCTION neighborsMatrix(matrix, v, V):
    result = []
    FOR i ← 0 TO V - 1:
        IF matrix[v][i] ≠ 0:
            APPEND i TO result
    RETURN result

// === Adjacency List ===

STRUCTURE AdjList:
    lists: array of V linked lists (or dynamic arrays)

FUNCTION addEdgeList(adjList, u, v):
    APPEND v TO adjList[u]
    APPEND u TO adjList[v]  // For undirected

FUNCTION neighborsAdjList(adjList, v):
    RETURN adjList[v]
```

## JavaScript implementation

```javascript
// === Adjacency Matrix ===

class GraphMatrix {
    constructor(size, directed = false) {
        this.size = size;
        this.directed = directed;
        this.matrix = Array.from({ length: size },
                                 () => new Array(size).fill(0));
        this.labels = [];  // Optional vertex labels
        for (let i = 0; i < size; i++) this.labels.push(String(i));
    }

    setLabel(v, label) {
        this.labels[v] = label;
    }

    addEdge(u, v, weight = 1) {
        this.matrix[u][v] = weight;
        if (!this.directed) this.matrix[v][u] = weight;
    }

    removeEdge(u, v) {
        this.matrix[u][v] = 0;
        if (!this.directed) this.matrix[v][u] = 0;
    }

    hasEdge(u, v) {
        return this.matrix[u][v] !== 0;
    }

    neighbors(v) {
        const result = [];
        for (let i = 0; i < this.size; i++) {
            if (this.matrix[v][i] !== 0) result.push(i);
        }
        return result;
    }

    degree(v) {
        return this.neighbors(v).length;
    }

    print() {
        // Header
        const colWidth = 4;
        let header = "    ";
        for (let i = 0; i < this.size; i++) {
            header += String(i).padStart(colWidth);
        }
        console.log(header);

        // Rows
        for (let i = 0; i < this.size; i++) {
            let row = String(i).padStart(3) + " ";
            for (let j = 0; j < this.size; j++) {
                row += String(this.matrix[i][j]).padStart(colWidth);
            }
            console.log(row);
        }
    }
}

// === Adjacency List ===

class GraphList {
    constructor(directed = false) {
        this.adjList = new Map();
        this.directed = directed;
    }

    addVertex(v) {
        if (!this.adjList.has(v)) this.adjList.set(v, []);
    }

    addEdge(u, v, weight = 1) {
        this.addVertex(u);
        this.addVertex(v);
        this.adjList.get(u).push({ node: v, weight });
        if (!this.directed) {
            this.adjList.get(v).push({ node: u, weight });
        }
    }

    hasEdge(u, v) {
        if (!this.adjList.has(u)) return false;
        return this.adjList.get(u).some(e => e.node === v);
    }

    neighbors(v) {
        return (this.adjList.get(v) || []).map(e => e.node);
    }

    degree(v) {
        return (this.adjList.get(v) || []).length;
    }

    vertices() {
        return [...this.adjList.keys()];
    }

    print() {
        for (const [v, edges] of this.adjList) {
            const neighbors = edges.map(e =>
                e.weight !== 1 ? `${e.node}(${e.weight})` : `${e.node}`
            );
            console.log(`  ${v}: [${neighbors.join(", ")}]`);
        }
    }
}

// === Demonstrations ===

// Demo 1: Same graph, two representations
console.log("=== Same graph, two representations ===\n");
console.log("Graph: 0-1, 0-2, 1-2, 1-3, 2-3\n");

const matrix = new GraphMatrix(4);
matrix.addEdge(0, 1);
matrix.addEdge(0, 2);
matrix.addEdge(1, 2);
matrix.addEdge(1, 3);
matrix.addEdge(2, 3);

console.log("Adjacency Matrix:");
matrix.print();

console.log("\nAdjacency List:");
const list = new GraphList();
list.addEdge(0, 1);
list.addEdge(0, 2);
list.addEdge(1, 2);
list.addEdge(1, 3);
list.addEdge(2, 3);
list.print();

// Demo 2: Operations comparison
console.log("\n=== Operations ===\n");
console.log("Has edge 1-3 (matrix):", matrix.hasEdge(1, 3));
console.log("Has edge 1-3 (list):", list.hasEdge(1, 3));
console.log("Has edge 0-3 (matrix):", matrix.hasEdge(0, 3));
console.log("Has edge 0-3 (list):", list.hasEdge(0, 3));
console.log("Neighbors of 1 (matrix):", matrix.neighbors(1));
console.log("Neighbors of 1 (list):", list.neighbors(1));

// Demo 3: Weighted graph
console.log("\n=== Weighted graph (city distances) ===\n");
const roads = new GraphList();
roads.addEdge("NYC", "Boston", 215);
roads.addEdge("NYC", "Philly", 97);
roads.addEdge("Boston", "Portland", 108);
roads.addEdge("Philly", "DC", 140);
roads.addEdge("NYC", "DC", 225);
roads.print();

// Demo 4: Directed graph (course prerequisites)
console.log("\n=== Directed graph (course prerequisites) ===\n");
const courses = new GraphList(true);
courses.addEdge("Algebra", "Calculus");
courses.addEdge("Algebra", "Statistics");
courses.addEdge("Calculus", "Physics");
courses.addEdge("Programming", "DataStructures");
courses.addEdge("DataStructures", "Algorithms");
courses.addEdge("Calculus", "Algorithms");
courses.print();

// Demo 5: Space comparison
console.log("\n=== Space comparison ===\n");
const testSizes = [10, 100, 1000, 10000];
for (const V of testSizes) {
    const E = V * 3;  // Sparse: ~3 edges per vertex
    const matrixSpace = V * V;
    const listSpace = V + 2 * E;  // V vertex entries + 2E edge entries
    console.log(`V=${String(V).padStart(5)}, E=${String(E).padStart(5)}: ` +
                `Matrix=${String(matrixSpace).padStart(12)} cells, ` +
                `List=${String(listSpace).padStart(8)} entries, ` +
                `Ratio=${(matrixSpace / listSpace).toFixed(1)}x`);
}

// Demo 6: Directed graph — adjacency matrix
console.log("\n=== Directed graph — matrix ===\n");
const dirMatrix = new GraphMatrix(4, true);
dirMatrix.addEdge(0, 1);
dirMatrix.addEdge(0, 2);
dirMatrix.addEdge(1, 2);
dirMatrix.addEdge(2, 0);
dirMatrix.addEdge(3, 2);

console.log("Note: matrix is NOT symmetric for directed graphs");
dirMatrix.print();
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define MAX_V 20

/* === Adjacency Matrix === */

typedef struct {
    int matrix[MAX_V][MAX_V];
    int size;
    bool directed;
} GraphMatrix;

void matrix_init(GraphMatrix *g, int size, bool directed) {
    g->size = size;
    g->directed = directed;
    for (int i = 0; i < size; i++)
        for (int j = 0; j < size; j++)
            g->matrix[i][j] = 0;
}

void matrix_add_edge(GraphMatrix *g, int u, int v, int weight) {
    g->matrix[u][v] = weight;
    if (!g->directed) g->matrix[v][u] = weight;
}

bool matrix_has_edge(GraphMatrix *g, int u, int v) {
    return g->matrix[u][v] != 0;
}

void matrix_print(GraphMatrix *g) {
    printf("    ");
    for (int i = 0; i < g->size; i++) printf("%4d", i);
    printf("\n");
    for (int i = 0; i < g->size; i++) {
        printf("%3d ", i);
        for (int j = 0; j < g->size; j++) {
            printf("%4d", g->matrix[i][j]);
        }
        printf("\n");
    }
}

/* === Adjacency List === */

typedef struct Edge {
    int dest;
    int weight;
    struct Edge *next;
} Edge;

typedef struct {
    Edge *heads[MAX_V];
    int size;
    bool directed;
} GraphList;

void list_init(GraphList *g, int size, bool directed) {
    g->size = size;
    g->directed = directed;
    for (int i = 0; i < size; i++) g->heads[i] = NULL;
}

void list_add_edge(GraphList *g, int u, int v, int weight) {
    Edge *e = malloc(sizeof(Edge));
    e->dest = v;
    e->weight = weight;
    e->next = g->heads[u];
    g->heads[u] = e;

    if (!g->directed) {
        Edge *e2 = malloc(sizeof(Edge));
        e2->dest = u;
        e2->weight = weight;
        e2->next = g->heads[v];
        g->heads[v] = e2;
    }
}

bool list_has_edge(GraphList *g, int u, int v) {
    for (Edge *e = g->heads[u]; e != NULL; e = e->next) {
        if (e->dest == v) return true;
    }
    return false;
}

int list_degree(GraphList *g, int v) {
    int d = 0;
    for (Edge *e = g->heads[v]; e != NULL; e = e->next) d++;
    return d;
}

void list_print(GraphList *g) {
    for (int i = 0; i < g->size; i++) {
        printf("  %d: [", i);
        bool first = true;
        for (Edge *e = g->heads[i]; e != NULL; e = e->next) {
            if (!first) printf(", ");
            if (e->weight != 1)
                printf("%d(%d)", e->dest, e->weight);
            else
                printf("%d", e->dest);
            first = false;
        }
        printf("]\n");
    }
}

void list_free(GraphList *g) {
    for (int i = 0; i < g->size; i++) {
        Edge *e = g->heads[i];
        while (e != NULL) {
            Edge *next = e->next;
            free(e);
            e = next;
        }
    }
}

int main(void) {
    /* Same graph: 0-1, 0-2, 1-2, 1-3, 2-3 */
    printf("=== Adjacency Matrix ===\n\n");
    GraphMatrix gm;
    matrix_init(&gm, 4, false);
    matrix_add_edge(&gm, 0, 1, 1);
    matrix_add_edge(&gm, 0, 2, 1);
    matrix_add_edge(&gm, 1, 2, 1);
    matrix_add_edge(&gm, 1, 3, 1);
    matrix_add_edge(&gm, 2, 3, 1);
    matrix_print(&gm);

    printf("\n=== Adjacency List ===\n\n");
    GraphList gl;
    list_init(&gl, 4, false);
    list_add_edge(&gl, 0, 1, 1);
    list_add_edge(&gl, 0, 2, 1);
    list_add_edge(&gl, 1, 2, 1);
    list_add_edge(&gl, 1, 3, 1);
    list_add_edge(&gl, 2, 3, 1);
    list_print(&gl);

    /* Operations */
    printf("\n=== Operations ===\n\n");
    printf("Edge 1-3 (matrix): %s\n",
           matrix_has_edge(&gm, 1, 3) ? "yes" : "no");
    printf("Edge 1-3 (list): %s\n",
           list_has_edge(&gl, 1, 3) ? "yes" : "no");
    printf("Edge 0-3 (matrix): %s\n",
           matrix_has_edge(&gm, 0, 3) ? "yes" : "no");
    printf("Degree of 1: %d\n", list_degree(&gl, 1));

    /* Weighted graph */
    printf("\n=== Weighted graph ===\n\n");
    GraphList wg;
    list_init(&wg, 5, false);
    /* 0=NYC, 1=Boston, 2=Philly, 3=DC, 4=Portland */
    list_add_edge(&wg, 0, 1, 215);
    list_add_edge(&wg, 0, 2, 97);
    list_add_edge(&wg, 1, 4, 108);
    list_add_edge(&wg, 2, 3, 140);
    list_add_edge(&wg, 0, 3, 225);
    list_print(&wg);

    /* Space comparison */
    printf("\n=== Space comparison ===\n\n");
    int sizes[] = {10, 100, 1000, 10000};
    for (int s = 0; s < 4; s++) {
        int V = sizes[s];
        int E = V * 3;
        long matrix_space = (long)V * V;
        long list_space = V + 2 * E;
        printf("V=%5d, E=%5d: Matrix=%12ld, List=%8ld, Ratio=%.1fx\n",
               V, E, matrix_space, list_space, (double)matrix_space / list_space);
    }

    list_free(&gl);
    list_free(&wg);
    return 0;
}
```

## Explanation

### When the matrix wins

For a **complete graph** (every vertex connected to every other), E = V(V-1)/2. Both representations use O(V²) space, but the matrix has O(1) edge lookup — a clear win.

For a **dense graph** (E close to V²), the matrix is also preferred. The constant factor is small (just an integer per cell), and cache locality makes iteration fast.

### When the list wins

For a **sparse graph** (E << V²), the list saves enormous space:

```
Road network: V = 1,000,000 intersections, E ≈ 3,000,000 roads
  Matrix: 1,000,000² = 10¹² cells (1 TB at 1 byte each!)
  List:   1,000,000 + 6,000,000 = 7,000,006 entries (~56 MB)
```

Finding all neighbors in the list is O(degree), which for sparse graphs is O(1) on average. In the matrix, it's always O(V) — you must scan the entire row.

### Symmetric matrices for undirected graphs

In an undirected graph, `matrix[i][j] = matrix[j][i]` always. The matrix is symmetric. You could save half the space by storing only the upper triangle, but this complicates indexing and is rarely worth it.

For directed graphs, the matrix is **not symmetric** — `matrix[i][j]` and `matrix[j][i]` are independent.

### The adjacency list in C

Our C implementation uses a linked list for each vertex's edges. This mirrors Phase 06 (linked lists). Each edge is a node with a destination, weight, and a pointer to the next edge. Adding an edge is O(1) — just prepend to the list.

The downside: checking if a specific edge exists requires scanning the list — O(degree). For algorithms that frequently check specific edges (like "is there an edge from A to B?"), a hash set per vertex would be better, but that's overengineering for most use cases.

## Caution

- **Don't use an adjacency matrix for large, sparse graphs.** V = 100,000 means a 10-billion-cell matrix. You'll run out of memory before you store a single edge.
- **In undirected graphs, remember to add both directions.** Adding edge (u, v) in an adjacency list means adding v to u's list AND u to v's list. Forgetting one direction creates a broken, half-directed graph.
- **Edge weights default to 1 in unweighted graphs.** If you mix weighted and unweighted code, make sure 0 means "no edge," not "edge with weight 0." Some implementations use -1 or infinity for "no edge."
- **In C, free the adjacency list edges.** Each `malloc`'d edge node must be freed when the graph is destroyed. Iterate through each vertex's list and free every node.

## Tips

- For the rest of this curriculum, we'll use adjacency lists unless stated otherwise — they're the practical default for graph algorithms.
- BFS (Tutorial 03) and DFS (Tutorial 04) both iterate over neighbors, so they naturally work better with adjacency lists.
- When you encounter graph problems in interviews, always clarify: directed or undirected? weighted or unweighted? This determines your representation and algorithm.

## Practice exercises

1. **Matrix ↔ list converter:** Write functions `matrixToList(matrix)` and `listToMatrix(adjList, V)` that convert between representations. Verify by converting a graph to the other format and back.

2. **Edge list representation:** A third way to store a graph is as a flat list of (u, v, weight) tuples. Implement this and compare: when would an edge list be preferred over both matrix and list? (Hint: think about Kruskal's algorithm in Phase 16.)

3. **Density analyzer:** Write a function that takes a graph and reports: number of vertices, number of edges, maximum possible edges, density (actual/maximum), average degree, and recommends "matrix" or "list" based on density > 0.5.
