---
id: union-find-dynamic-connectivity
phase: 34
phase_title: Graph Problem Patterns
sequence: 4
title: "Union-Find — Dynamic Connectivity"
hints:
  - Union-Find answers two questions efficiently — "are X and Y connected?" (Find) and "connect X and Y" (Union)
  - Path compression flattens the tree so future Find calls are nearly instant — always use it
  - When the problem says "group things together" or "are these in the same group?" and edges are added over time, think Union-Find
---

## Description

Imagine you are at a party where people keep shaking hands. At any point, someone asks: "Are Alice and Dave connected through a chain of handshakes?" You could run BFS or DFS every time someone asks, but that is slow if there are many handshakes and many questions. **Union-Find** (also called **Disjoint Set Union** or **DSU**) is a data structure built specifically for this scenario.

Union-Find supports two operations:

- **Find(x):** Which group does x belong to? Returns the "representative" (root) of x's group.
- **Union(x, y):** Merge the groups containing x and y into one group.

Both operations run in nearly O(1) time (technically O(alpha(n)), where alpha is the inverse Ackermann function — so slow-growing it is effectively constant).

### How It Works

Every element points to a parent. Initially, each element is its own parent (its own group). When we **Union** two elements, we make one root point to the other. When we **Find** an element, we follow parent pointers up to the root.

Two optimizations make this blazing fast:

1. **Path compression:** During Find, make every node along the path point directly to the root. This flattens the tree.
2. **Union by rank:** When merging two trees, attach the shorter one under the taller one. This keeps trees shallow.

```
Before path compression:        After Find(4) with path compression:

    1                               1
   / \                            / | \ \
  2   3                          2  3  4  5
 /
4
 \
  5

Find(5): 5 → 4 → 2 → 1          Find(5): 5 → 1  (direct!)
```

Here is the pattern recognition guide:

| Problem clue | Think Union-Find |
|---|---|
| "Are X and Y connected?" | Find(X) == Find(Y) |
| "How many groups/components?" | Count distinct roots |
| "Merge groups" | Union(X, Y) |
| "Adding edges dynamically" | Union as edges arrive |
| "Find redundant edge" | Union until you find an edge where both ends share a root |

Classic problems:

1. **Number of Provinces (LC 547)** — Count connected components in a friendship graph.
2. **Redundant Connection (LC 684)** — Find the edge that, if removed, makes the graph a tree.
3. **Accounts Merge (LC 721)** — Group email accounts by common emails.

## Pseudocode

### Union-Find Data Structure

```
FUNCTION makeSet(n)
    parent ← array of size n
    rank ← array of size n, all 0
    FOR i ← 0 TO n - 1
        parent[i] ← i          // each node is its own root

FUNCTION find(x)
    IF parent[x] != x
        parent[x] ← find(parent[x])    // path compression
    RETURN parent[x]

FUNCTION union(x, y)
    rootX ← find(x)
    rootY ← find(y)
    IF rootX = rootY
        RETURN false                     // already connected
    IF rank[rootX] < rank[rootY]
        parent[rootX] ← rootY
    ELSE IF rank[rootX] > rank[rootY]
        parent[rootY] ← rootX
    ELSE
        parent[rootY] ← rootX
        rank[rootX] ← rank[rootX] + 1
    RETURN true
```

### Number of Provinces

```
FUNCTION findCircleNum(isConnected)
    n ← number of cities
    makeSet(n)
    components ← n

    FOR i ← 0 TO n - 1
        FOR j ← i + 1 TO n - 1
            IF isConnected[i][j] = 1
                IF union(i, j)
                    components ← components - 1

    RETURN components
```

### Redundant Connection

```
FUNCTION findRedundantConnection(edges)
    n ← number of edges
    makeSet(n + 1)              // nodes are 1-indexed

    FOR EACH (u, v) IN edges
        IF find(u) = find(v)
            RETURN (u, v)       // this edge creates a cycle
        union(u, v)
```

## JavaScript Implementation

```javascript
// === Union-Find (Disjoint Set Union) ===

class UnionFind {
    constructor(n) {
        this.parent = Array.from({ length: n }, (_, i) => i);
        this.rank = new Array(n).fill(0);
        this.components = n;
    }

    find(x) {
        if (this.parent[x] !== x) {
            this.parent[x] = this.find(this.parent[x]); // path compression
        }
        return this.parent[x];
    }

    union(x, y) {
        const rootX = this.find(x);
        const rootY = this.find(y);

        if (rootX === rootY) return false; // already in same group

        // Union by rank: attach smaller tree under larger tree
        if (this.rank[rootX] < this.rank[rootY]) {
            this.parent[rootX] = rootY;
        } else if (this.rank[rootX] > this.rank[rootY]) {
            this.parent[rootY] = rootX;
        } else {
            this.parent[rootY] = rootX;
            this.rank[rootX]++;
        }

        this.components--;
        return true;
    }

    connected(x, y) {
        return this.find(x) === this.find(y);
    }
}

// === Number of Provinces (LC 547) ===

function findCircleNum(isConnected) {
    const n = isConnected.length;
    const uf = new UnionFind(n);

    for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
            if (isConnected[i][j] === 1) {
                uf.union(i, j);
            }
        }
    }

    return uf.components;
}

// === Redundant Connection (LC 684) ===

function findRedundantConnection(edges) {
    const n = edges.length;
    const uf = new UnionFind(n + 1); // nodes are 1-indexed

    for (const [u, v] of edges) {
        if (!uf.union(u, v)) {
            return [u, v]; // this edge creates a cycle
        }
    }

    return []; // should not reach here if input is valid
}

// === Accounts Merge (LC 721) ===

function accountsMerge(accounts) {
    const emailToId = new Map();   // email -> unique integer id
    const emailToName = new Map(); // email -> account owner name
    let id = 0;

    // Assign each unique email an integer id
    for (const account of accounts) {
        const name = account[0];
        for (let i = 1; i < account.length; i++) {
            if (!emailToId.has(account[i])) {
                emailToId.set(account[i], id++);
            }
            emailToName.set(account[i], name);
        }
    }

    const uf = new UnionFind(id);

    // Union all emails within the same account
    for (const account of accounts) {
        const firstId = emailToId.get(account[1]);
        for (let i = 2; i < account.length; i++) {
            uf.union(firstId, emailToId.get(account[i]));
        }
    }

    // Group emails by their root
    const groups = new Map(); // root id -> list of emails
    for (const [email, emailId] of emailToId) {
        const root = uf.find(emailId);
        if (!groups.has(root)) groups.set(root, []);
        groups.get(root).push(email);
    }

    // Build result: [name, ...sorted emails]
    const result = [];
    for (const [root, emails] of groups) {
        emails.sort();
        const name = emailToName.get(emails[0]);
        result.push([name, ...emails]);
    }

    return result;
}

// --- Tests ---

const connections = [
    [1, 1, 0],
    [1, 1, 0],
    [0, 0, 1]
];
console.log("Provinces:", findCircleNum(connections));

const edges = [[1,2],[1,3],[2,3]];
console.log("Redundant edge:", findRedundantConnection(edges));

const accounts = [
    ["John", "john@mail.com", "john_work@mail.com"],
    ["John", "john@mail.com", "john_home@mail.com"],
    ["Mary", "mary@mail.com"]
];
console.log("Merged accounts:", JSON.stringify(accountsMerge(accounts)));

// Expected output:
// Provinces: 2
// Redundant edge: [ 2, 3 ]
// Merged accounts: [["John","john@mail.com","john_home@mail.com","john_work@mail.com"],["Mary","mary@mail.com"]]
```

## C99 Implementation

```c
#include <stdio.h>
#include <stdbool.h>
#include <string.h>

#define MAXN 1001

/* ===== Union-Find ===== */

int parent[MAXN];
int uf_rank[MAXN]; /* renamed to avoid conflict with C stdlib */
int components;

void makeSet(int n) {
    for (int i = 0; i < n; i++) {
        parent[i] = i;
        uf_rank[i] = 0;
    }
    components = n;
}

int find(int x) {
    if (parent[x] != x) {
        parent[x] = find(parent[x]); /* path compression */
    }
    return parent[x];
}

bool unionSets(int x, int y) {
    int rootX = find(x);
    int rootY = find(y);

    if (rootX == rootY) return false;

    if (uf_rank[rootX] < uf_rank[rootY]) {
        parent[rootX] = rootY;
    } else if (uf_rank[rootX] > uf_rank[rootY]) {
        parent[rootY] = rootX;
    } else {
        parent[rootY] = rootX;
        uf_rank[rootX]++;
    }

    components--;
    return true;
}

/* ===== Number of Provinces ===== */

int findCircleNum(int isConnected[][MAXN], int n) {
    makeSet(n);

    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            if (isConnected[i][j] == 1) {
                unionSets(i, j);
            }
        }
    }

    return components;
}

/* ===== Redundant Connection ===== */

void findRedundantConnection(int edges[][2], int numEdges, int result[2]) {
    makeSet(numEdges + 1); /* nodes are 1-indexed */

    for (int i = 0; i < numEdges; i++) {
        int u = edges[i][0], v = edges[i][1];
        if (!unionSets(u, v)) {
            result[0] = u;
            result[1] = v;
            return;
        }
    }
    result[0] = -1; result[1] = -1; /* should not happen */
}

int main(void) {
    /* Test: Number of Provinces */
    int connected[MAXN][MAXN] = {
        {1, 1, 0},
        {1, 1, 0},
        {0, 0, 1}
    };
    printf("Provinces: %d\n", findCircleNum(connected, 3));

    /* Test: Redundant Connection */
    int edges[][2] = {{1,2},{1,3},{2,3}};
    int redundant[2];
    findRedundantConnection(edges, 3, redundant);
    printf("Redundant edge: [%d, %d]\n", redundant[0], redundant[1]);

    return 0;
}

/* Expected output:
 * Provinces: 2
 * Redundant edge: [2, 3]
 */
```

## Explanation

### Union-Find Internals

Let us trace through the Redundant Connection example with edges `[[1,2], [1,3], [2,3]]`:

```
Initial state:  parent = [0, 1, 2, 3]  (each node is its own root)

Edge [1,2]: find(1)=1, find(2)=2 → different roots → union them
            parent = [0, 1, 1, 3]  (2's root is now 1)

Edge [1,3]: find(1)=1, find(3)=3 → different roots → union them
            parent = [0, 1, 1, 1]  (3's root is now 1)

Edge [2,3]: find(2)=1, find(3)=1 → SAME root → redundant edge!
            Return [2, 3]
```

The key insight for Redundant Connection: a tree with n nodes has exactly n-1 edges. We are given n edges, so exactly one is redundant. As we process edges in order, the first edge where both endpoints already share a root is the one that creates a cycle — that is our redundant edge.

### Number of Provinces

We start with n components (each city is its own province). Every time we successfully union two cities (they were in different components), we decrement the component count. At the end, `components` holds the number of provinces.

### Accounts Merge

This is a more complex application. Two accounts belong to the same person if they share any email. We assign each unique email an integer id, then union all emails within each account. Finally, we group emails by their root and sort them. This is a classic "dynamic grouping" problem where Union-Find shines.

### Time Complexity

With path compression and union by rank, both Find and Union run in amortized **O(alpha(n))** time, where alpha is the inverse Ackermann function. For all practical purposes, this is O(1). Building the Union-Find for n elements takes O(n). Processing m edges takes O(m * alpha(n)), which is effectively O(m).

## Caution

- **Forgetting path compression.** Without path compression, Find can degrade to O(n) in the worst case (a long chain). Always include the line `parent[x] = find(parent[x])` in your Find function. It costs nothing extra and makes a huge difference.

- **Off-by-one with 1-indexed nodes.** Many graph problems use 1-indexed nodes (node 1 to node n). Make sure your parent array is large enough — allocate n+1 elements, not n.

- **Union returning false does not mean failure.** When Union returns false, it means the two elements were already in the same group. In Redundant Connection, this is exactly the signal we need. Do not treat it as an error.

- **Not initializing correctly.** Every element must start as its own parent. If you forget the initialization loop and parent values default to 0, every element appears to be in the same group (rooted at 0).

## Tips

- **Union-Find vs BFS/DFS for connectivity.** If the graph is static (all edges are known upfront), BFS/DFS works fine for finding components. But if edges are added dynamically and you need to answer connectivity queries between additions, Union-Find is far more efficient.

- **Weighted Union-Find.** Some problems require tracking extra information along union operations — for example, the relative distance between two nodes. You can extend Union-Find with a "weight" array. This is used in problems like "Evaluate Division" (LC 399).

- **Union-Find on grids.** You can flatten a 2D grid coordinate (r, c) into a 1D index using `r * cols + c`. This lets you use Union-Find on grid problems like "Surrounded Regions" or "Number of Islands II" (where islands appear one by one).

- **When NOT to use Union-Find.** If you need to "disconnect" elements (remove edges), Union-Find does not support that efficiently. In that case, consider processing in reverse (add edges in reverse removal order) or use a different structure.

## Practice Exercises

1. **Number of Islands II (LC 305):** Given a grid initially all water, land cells appear one by one. After each new land cell, report the number of islands. Use Union-Find with the grid flattening trick `r * cols + c`. Each time a new land cell appears, check its 4 neighbors and union with any existing land.

2. **Graph Valid Tree (LC 261):** Given n nodes and a list of undirected edges, determine if these edges form a valid tree. A tree has exactly n-1 edges and is fully connected. Use Union-Find: if any union fails (cycle detected) or the edge count is not n-1, it is not a tree.

3. **Smallest String With Swaps (LC 1202):** You are given a string and a list of index pairs that can be swapped. Find the lexicographically smallest string. Hint: union all indices that can be swapped (directly or transitively). Within each connected component, sort the characters and reassign them to the sorted indices.
