---
id: union-find
phase: 19
phase_title: Graphs Advanced
sequence: 2
title: Union-Find (Disjoint Set Union)
hints:
  - Union-Find maintains a collection of disjoint sets and supports two operations — find (which set is this element in?) and union (merge two sets) — both in nearly O(1) amortized time
  - Path compression and union by rank together make Union-Find almost O(1) per operation — technically O(α(n)) where α is the inverse Ackermann function
---

## Description

Imagine a social network where people form friend groups. Two people are in the same group if they're connected by any chain of friendships. You need to answer two questions efficiently:

1. **Are Alice and Bob in the same group?** (Find)
2. **Alice just became friends with Bob — merge their groups.** (Union)

The **Union-Find** (also called **Disjoint Set Union** or DSU) data structure handles both operations in nearly constant time. It's brilliantly simple and shockingly efficient.

### The forest representation

Each set is a tree. Each element points to its parent. The root of the tree is the **representative** (or leader) of the set. Two elements are in the same set if and only if they have the same root.

```
Initially (6 elements, each its own set):
  {0}  {1}  {2}  {3}  {4}  {5}
  Each element is its own root.

After union(0,1), union(2,3), union(4,5):
  {0,1}   {2,3}   {4,5}
   0        2        4
   |        |        |
   1        3        5

After union(0,2):
  {0,1,2,3}   {4,5}
      0          4
     / \         |
    1   2        5
        |
        3
```

### Two optimizations

**1. Path compression (on find):**
When finding the root, make every node on the path point directly to the root. This flattens the tree, making future finds O(1).

```
Before find(3):        After find(3) with path compression:
      0                      0
     / \                   / | \
    1   2                 1  2  3
        |
        3
```

**2. Union by rank:**
When merging two trees, attach the shorter tree under the taller tree's root. This keeps trees shallow.

```
Without rank:              With rank (attach shorter under taller):
  union(tall, short)         union(tall, short)
      short                      tall
       |                        / \
      tall                   ...  short
      / \
    ...  ...
  Height increases!          Height stays the same!
```

With both optimizations, any sequence of m operations on n elements runs in O(m × α(n)) time, where α is the inverse Ackermann function — a function that grows so slowly it's effectively constant (α(n) ≤ 4 for any n in the physical universe).

## Pseudocode

```
STRUCTURE UnionFind:
    parent: ARRAY of size n
    rank: ARRAY of size n

FUNCTION makeSet(n):
    FOR i ← 0 TO n - 1:
        parent[i] = i      // Each element is its own parent
        rank[i] = 0         // All start at rank 0

FUNCTION find(x):
    IF parent[x] ≠ x:
        parent[x] = find(parent[x])  // Path compression
    RETURN parent[x]

FUNCTION union(x, y):
    rootX = find(x)
    rootY = find(y)

    IF rootX = rootY:
        RETURN  // Already in the same set

    // Union by rank
    IF rank[rootX] < rank[rootY]:
        parent[rootX] = rootY
    ELSE IF rank[rootX] > rank[rootY]:
        parent[rootY] = rootX
    ELSE:
        parent[rootY] = rootX
        rank[rootX] = rank[rootX] + 1

FUNCTION connected(x, y):
    RETURN find(x) = find(y)
```

## JavaScript implementation

```javascript
class UnionFind {
    constructor(n) {
        this.parent = Array.from({ length: n }, (_, i) => i);
        this.rank = new Array(n).fill(0);
        this.count = n;  // Number of disjoint sets
    }

    // Find with path compression
    find(x) {
        if (this.parent[x] !== x) {
            this.parent[x] = this.find(this.parent[x]);
        }
        return this.parent[x];
    }

    // Union by rank
    union(x, y) {
        const rootX = this.find(x);
        const rootY = this.find(y);

        if (rootX === rootY) return false;  // Already connected

        if (this.rank[rootX] < this.rank[rootY]) {
            this.parent[rootX] = rootY;
        } else if (this.rank[rootX] > this.rank[rootY]) {
            this.parent[rootY] = rootX;
        } else {
            this.parent[rootY] = rootX;
            this.rank[rootX]++;
        }

        this.count--;
        return true;  // Merge happened
    }

    connected(x, y) {
        return this.find(x) === this.find(y);
    }

    // Return all sets as arrays
    getSets() {
        const sets = new Map();
        for (let i = 0; i < this.parent.length; i++) {
            const root = this.find(i);
            if (!sets.has(root)) sets.set(root, []);
            sets.get(root).push(i);
        }
        return [...sets.values()];
    }
}

// === Demonstrations ===

// Demo 1: Basic operations
console.log("=== Basic Union-Find ===\n");

const uf = new UnionFind(6);
console.log("Initial sets:", uf.count);
console.log("Sets:", uf.getSets().map(s => `{${s.join(",")}}`).join(" "));

uf.union(0, 1);
console.log("\nAfter union(0,1):");
console.log("  Sets:", uf.getSets().map(s => `{${s.join(",")}}`).join(" "));
console.log("  0 and 1 connected:", uf.connected(0, 1));

uf.union(2, 3);
uf.union(0, 2);
console.log("\nAfter union(2,3), union(0,2):");
console.log("  Sets:", uf.getSets().map(s => `{${s.join(",")}}`).join(" "));
console.log("  0 and 3 connected:", uf.connected(0, 3));
console.log("  0 and 4 connected:", uf.connected(0, 4));
console.log("  Component count:", uf.count);

// Demo 2: Cycle detection in undirected graph
console.log("\n=== Cycle detection with Union-Find ===\n");

function hasCycleUF(edges, V) {
    const uf = new UnionFind(V);
    for (const [u, v] of edges) {
        if (uf.connected(u, v)) {
            console.log(`  Edge ${u}-${v}: CYCLE! (both in same set)`);
            return true;
        }
        uf.union(u, v);
        console.log(`  Edge ${u}-${v}: merged`);
    }
    return false;
}

console.log("Graph: 0-1, 1-2, 2-3, 3-1");
const hasCycle = hasCycleUF([[0, 1], [1, 2], [2, 3], [3, 1]], 4);
console.log("Has cycle:", hasCycle);

console.log("\nTree: 0-1, 1-2, 2-3");
const noCycle = hasCycleUF([[0, 1], [1, 2], [2, 3]], 4);
console.log("Has cycle:", noCycle);

// Demo 3: Connected components
console.log("\n=== Connected components ===\n");

function countComponents(V, edges) {
    const uf = new UnionFind(V);
    for (const [u, v] of edges) {
        uf.union(u, v);
    }
    return { count: uf.count, sets: uf.getSets() };
}

const result = countComponents(7, [[0, 1], [1, 2], [3, 4], [5, 6]]);
console.log(`${result.count} components:`);
for (const s of result.sets) {
    console.log(`  {${s.join(", ")}}`);
}

// Demo 4: Dynamic connectivity
console.log("\n=== Dynamic connectivity ===\n");

const network = new UnionFind(8);
console.log("8 servers, all disconnected");

const connections = [
    [0, 1, "Server 0 ↔ 1"],
    [2, 3, "Server 2 ↔ 3"],
    [4, 5, "Server 4 ↔ 5"],
    [0, 2, "Server 0 ↔ 2 (merges two groups)"],
    [6, 7, "Server 6 ↔ 7"],
    [4, 6, "Server 4 ↔ 6"],
    [0, 4, "Server 0 ↔ 4 (all connected!)"],
];

for (const [u, v, desc] of connections) {
    network.union(u, v);
    console.log(`  Connect ${desc}`);
    console.log(`    Components: ${network.count}, ` +
                `All connected: ${network.count === 1}`);
}

// Demo 5: Path compression visualization
console.log("\n=== Path compression ===\n");

const pc = new UnionFind(8);
// Build a chain: 0 ← 1 ← 2 ← 3 ← 4 ← 5 ← 6 ← 7
for (let i = 0; i < 7; i++) {
    pc.parent[i + 1] = i;  // Direct parent manipulation for demo
}
pc.count = 1;

console.log("Before path compression:");
console.log("  Parent array:", [...pc.parent]);
console.log("  Chain: 7→6→5→4→3→2→1→0 (height 7)");

// find(7) triggers path compression
pc.find(7);
console.log("\nAfter find(7):");
console.log("  Parent array:", [...pc.parent]);
console.log("  All point directly to root (height 1)");

// Demo 6: Performance comparison
console.log("\n=== Performance ===\n");

for (const n of [1000, 10000, 100000, 1000000]) {
    const uf = new UnionFind(n);
    const start = performance.now();

    // Random unions and finds
    for (let i = 0; i < n; i++) {
        const a = Math.floor(Math.random() * n);
        const b = Math.floor(Math.random() * n);
        uf.union(a, b);
        uf.find(a);
    }

    const elapsed = performance.now() - start;
    console.log(`n=${String(n).padStart(7)}: ${elapsed.toFixed(2)}ms ` +
                `(${(elapsed / n * 1000000).toFixed(0)} ns/op)`);
}
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define MAX_N 100

typedef struct {
    int parent[MAX_N];
    int rank[MAX_N];
    int count;  /* Number of disjoint sets */
    int size;
} UnionFind;

void uf_init(UnionFind *uf, int n) {
    uf->size = n;
    uf->count = n;
    for (int i = 0; i < n; i++) {
        uf->parent[i] = i;
        uf->rank[i] = 0;
    }
}

/* Find with path compression */
int uf_find(UnionFind *uf, int x) {
    if (uf->parent[x] != x) {
        uf->parent[x] = uf_find(uf, uf->parent[x]);
    }
    return uf->parent[x];
}

/* Union by rank */
bool uf_union(UnionFind *uf, int x, int y) {
    int rx = uf_find(uf, x);
    int ry = uf_find(uf, y);
    if (rx == ry) return false;

    if (uf->rank[rx] < uf->rank[ry]) {
        uf->parent[rx] = ry;
    } else if (uf->rank[rx] > uf->rank[ry]) {
        uf->parent[ry] = rx;
    } else {
        uf->parent[ry] = rx;
        uf->rank[rx]++;
    }
    uf->count--;
    return true;
}

bool uf_connected(UnionFind *uf, int x, int y) {
    return uf_find(uf, x) == uf_find(uf, y);
}

int main(void) {
    /* Basic operations */
    printf("=== Basic Union-Find ===\n\n");
    UnionFind uf;
    uf_init(&uf, 6);

    printf("Initial components: %d\n", uf.count);

    uf_union(&uf, 0, 1);
    uf_union(&uf, 2, 3);
    uf_union(&uf, 0, 2);
    printf("After union(0,1), union(2,3), union(0,2):\n");
    printf("  Components: %d\n", uf.count);
    printf("  0 and 3 connected: %s\n",
           uf_connected(&uf, 0, 3) ? "yes" : "no");
    printf("  0 and 4 connected: %s\n",
           uf_connected(&uf, 0, 4) ? "yes" : "no");

    /* Print parent array */
    printf("  Parent array: [");
    for (int i = 0; i < 6; i++) {
        if (i > 0) printf(", ");
        printf("%d", uf.parent[i]);
    }
    printf("]\n");

    /* Cycle detection */
    printf("\n=== Cycle detection ===\n\n");
    UnionFind cyc_uf;
    uf_init(&cyc_uf, 4);

    typedef struct { int u, v; } UEdge;
    UEdge edges[] = {{0,1}, {1,2}, {2,3}, {3,1}};

    for (int i = 0; i < 4; i++) {
        int u = edges[i].u, v = edges[i].v;
        if (uf_connected(&cyc_uf, u, v)) {
            printf("  Edge %d-%d: CYCLE detected!\n", u, v);
        } else {
            uf_union(&cyc_uf, u, v);
            printf("  Edge %d-%d: merged\n", u, v);
        }
    }

    /* Connected components */
    printf("\n=== Connected components ===\n\n");
    UnionFind comp;
    uf_init(&comp, 7);
    uf_union(&comp, 0, 1);
    uf_union(&comp, 1, 2);
    uf_union(&comp, 3, 4);
    uf_union(&comp, 5, 6);

    printf("%d components:\n", comp.count);
    /* Print sets */
    bool printed[MAX_N] = {false};
    for (int i = 0; i < 7; i++) {
        int root = uf_find(&comp, i);
        if (printed[root]) continue;
        printed[root] = true;
        printf("  {");
        bool first = true;
        for (int j = 0; j < 7; j++) {
            if (uf_find(&comp, j) == root) {
                if (!first) printf(", ");
                printf("%d", j);
                first = false;
            }
        }
        printf("}\n");
    }

    return 0;
}
```

## Explanation

### How path compression works

```
Before find(7): parent = [0, 0, 1, 2, 3, 4, 5, 6]
Tree: 0 ← 1 ← 2 ← 3 ← 4 ← 5 ← 6 ← 7

find(7):
  find(6):
    find(5):
      find(4):
        find(3):
          find(2):
            find(1):
              find(0): return 0 (root)
            parent[1] = 0, return 0
          parent[2] = 0, return 0
        parent[3] = 0, return 0
      parent[4] = 0, return 0
    parent[5] = 0, return 0
  parent[6] = 0, return 0
parent[7] = 0, return 0

After: parent = [0, 0, 0, 0, 0, 0, 0, 0]
Every node points directly to root! Next find on any element is O(1).
```

### Why union by rank keeps trees short

Without union by rank, you might always attach the first tree under the second. This can create a chain of height n (as bad as a linked list). With rank, the shorter tree goes under the taller one, keeping height at most O(log n) even without path compression.

With both optimizations, the amortized cost per operation is O(α(n)) ≈ O(1).

### Union-Find for cycle detection

This is simpler than DFS-based cycle detection for undirected graphs: process edges one by one. Before adding edge (u, v), check if u and v are already connected. If yes, this edge creates a cycle. If no, merge their sets.

This is exactly what Kruskal's algorithm uses (Tutorial 03) — add edges in order of weight, skip any that would create a cycle.

## Caution

- **Union-Find works for undirected connectivity.** It doesn't handle directed graphs — for directed connectivity, you need DFS with strongly connected components.
- **Always use `find()` to get the root before comparing.** Comparing `parent[x] == parent[y]` is WRONG because parent might not be the root (without path compression being triggered first).
- **Union-Find doesn't support disconnection (split).** Once two sets are merged, you can't undo it without rebuilding. If you need split, use a different data structure.
- **Rank is an upper bound on height, not exact height.** After path compression, the actual tree height may be less than the rank. Rank never decreases.

## Tips

- Union-Find is the backbone of Kruskal's algorithm (Tutorial 03). Understanding it well makes MST implementation straightforward.
- In interviews, "dynamic connectivity" or "are X and Y connected?" across a stream of edges → Union-Find.
- Union-Find can be extended with weighted edges (weighted quick-union) to track relative positions — useful for problems like "is A above or below B?"

## Practice exercises

1. **Number of islands (Union-Find):** Solve the island counting problem from Phase 17 using Union-Find instead of DFS. For each land cell, union it with adjacent land cells. Count the final number of components.

2. **Redundant connection:** Given a tree with one extra edge (making it a graph with exactly one cycle), find the edge that can be removed to make it a tree again. (Hint: process edges with Union-Find; the first edge that connects two already-connected vertices is redundant.)

3. **Accounts merge:** Given a list of accounts where each account has a name and a set of emails, merge accounts that share any email. Use Union-Find to group accounts by shared emails.
