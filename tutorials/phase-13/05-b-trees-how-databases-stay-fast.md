---
id: b-trees-databases
phase: 13
phase_title: Balanced Trees
sequence: 5
title: B-Trees — How Databases Stay Fast
hints:
  - A B-tree of order m stores up to m-1 keys per node and has up to m children — this reduces tree height and minimizes disk reads
  - All leaves are at the same depth, and nodes split when full — guaranteeing O(log n) operations with large branching factor
---

## Description

Every time you query a database, search a file system, or look up a record in a massive dataset, a **B-tree** is almost certainly involved. B-trees are the reason databases can search billions of records in milliseconds.

### The disk problem

AVL and red-black trees store one key per node. For a million keys, the tree has a million nodes and height ≈ 20. Each node access is a separate memory lookup. In RAM, that's fine. But on a **hard disk or SSD**, each lookup is a separate I/O operation — and disk I/O is 100,000× slower than RAM access.

```
RAM access:    ~100 nanoseconds
SSD access:    ~100 microseconds   (1,000× slower)
HDD access:    ~10 milliseconds    (100,000× slower)
```

With a binary tree of height 20, you need 20 disk reads. With an HDD, that's 200ms — unacceptable for a database serving thousands of queries per second.

### The B-tree solution: fat nodes

Instead of one key per node, a B-tree stores **many keys per node**. A node with 1000 keys has 1001 children. The tree becomes extremely short and wide:

```
Binary tree (n = 1,000,000):  height ≈ 20  →  20 disk reads
B-tree (m = 1001):            height ≈ 2   →  3 disk reads!
```

Each B-tree node is sized to match a disk block (typically 4KB or 8KB), so reading one node is one disk I/O regardless of how many keys it holds.

### B-tree rules (order m)

A B-tree of **order m** (also called a B-tree of degree m) satisfies:

1. Every node has at most **m children** (and m-1 keys).
2. Every non-root internal node has at least **⌈m/2⌉ children**.
3. The root has at least 2 children (unless it's a leaf).
4. **All leaves are at the same depth.**
5. Keys within a node are sorted.

For m = 4 (a "2-3-4 tree"):
```
          [  17  |  35  ]           ← root: 2 keys, 3 children
         /       |       \
   [5|9|12]  [20|25]  [38|42|50]   ← leaves: same depth
```

### B-tree vs B+ tree

Databases actually use a variant called a **B+ tree**:
- Internal nodes store only keys (for routing), not data
- All data lives in the leaves
- Leaves are linked together for efficient range scans

We'll focus on the standard B-tree here, but the ideas transfer directly.

## Pseudocode

```
STRUCTURE BTreeNode:
    keys[]        // Sorted array of keys
    children[]    // Array of child pointers
    n             // Current number of keys
    isLeaf        // Boolean

// Search in a B-tree
FUNCTION bTreeSearch(node, key):
    i = 0
    WHILE i < node.n AND key > node.keys[i]:
        i = i + 1

    IF i < node.n AND key = node.keys[i]:
        RETURN (node, i)  // Found at position i

    IF node.isLeaf:
        RETURN NULL  // Not found

    RETURN bTreeSearch(node.children[i], key)

// Split a full child
FUNCTION splitChild(parent, i):
    fullChild = parent.children[i]
    newChild = NEW BTreeNode()
    mid = ⌊(m-1)/2⌋

    // Move upper half of keys to new child
    newChild.keys = fullChild.keys[mid+1 ... m-2]
    newChild.n = m - 1 - mid - 1

    // Move upper half of children if internal node
    IF NOT fullChild.isLeaf:
        newChild.children = fullChild.children[mid+1 ... m-1]

    // Promote middle key to parent
    INSERT parent.keys[i] = fullChild.keys[mid]
    INSERT parent.children[i+1] = newChild
    parent.n = parent.n + 1

    fullChild.n = mid  // Truncate full child

// Insert (simplified — splits proactively on the way down)
FUNCTION bTreeInsert(tree, key):
    IF root is full:
        newRoot = NEW BTreeNode()
        newRoot.children[0] = root
        splitChild(newRoot, 0)
        tree.root = newRoot

    insertNonFull(tree.root, key)

FUNCTION insertNonFull(node, key):
    IF node.isLeaf:
        INSERT key into node.keys in sorted position
        node.n = node.n + 1
    ELSE:
        i = find correct child index for key
        IF node.children[i] is full:
            splitChild(node, i)
            IF key > node.keys[i]:
                i = i + 1
        insertNonFull(node.children[i], key)
```

## JavaScript implementation

```javascript
class BTreeNode {
    constructor(isLeaf = true) {
        this.keys = [];
        this.children = [];
        this.isLeaf = isLeaf;
    }
}

class BTree {
    constructor(order) {
        this.order = order;     // Maximum children per node
        this.maxKeys = order - 1;
        this.minKeys = Math.ceil(order / 2) - 1;
        this.root = new BTreeNode(true);
    }

    // --- Search ---
    search(key, node = this.root) {
        let i = 0;
        while (i < node.keys.length && key > node.keys[i]) {
            i++;
        }

        if (i < node.keys.length && key === node.keys[i]) {
            return { node, index: i };
        }

        if (node.isLeaf) return null;

        return this.search(key, node.children[i]);
    }

    // --- Split a full child ---
    splitChild(parent, childIndex) {
        const fullChild = parent.children[childIndex];
        const mid = Math.floor(this.maxKeys / 2);

        // Create new node with upper half of keys
        const newChild = new BTreeNode(fullChild.isLeaf);
        newChild.keys = fullChild.keys.splice(mid + 1);

        // Move upper half of children if internal
        if (!fullChild.isLeaf) {
            newChild.children = fullChild.children.splice(mid + 1);
        }

        // Promote middle key to parent
        const midKey = fullChild.keys.pop();  // Remove middle key from child
        parent.keys.splice(childIndex, 0, midKey);
        parent.children.splice(childIndex + 1, 0, newChild);
    }

    // --- Insert ---
    insert(key) {
        const root = this.root;

        // If root is full, split it first
        if (root.keys.length === this.maxKeys) {
            const newRoot = new BTreeNode(false);
            newRoot.children.push(root);
            this.splitChild(newRoot, 0);
            this.root = newRoot;
        }

        this._insertNonFull(this.root, key);
    }

    _insertNonFull(node, key) {
        if (node.isLeaf) {
            // Insert key in sorted position
            let i = node.keys.length - 1;
            while (i >= 0 && key < node.keys[i]) {
                i--;
            }
            // Skip duplicates
            if (i >= 0 && node.keys[i] === key) return;
            node.keys.splice(i + 1, 0, key);
            return;
        }

        // Find the child to descend into
        let i = node.keys.length - 1;
        while (i >= 0 && key < node.keys[i]) {
            i--;
        }
        if (i >= 0 && node.keys[i] === key) return;  // Duplicate
        i++;

        // If child is full, split it first
        if (node.children[i].keys.length === this.maxKeys) {
            this.splitChild(node, i);
            if (key > node.keys[i]) {
                i++;
            } else if (key === node.keys[i]) {
                return;  // Duplicate after split
            }
        }

        this._insertNonFull(node.children[i], key);
    }

    // --- Traversal (inorder) ---
    inorder(node = this.root) {
        const result = [];
        if (node.isLeaf) {
            return [...node.keys];
        }
        for (let i = 0; i < node.keys.length; i++) {
            result.push(...this.inorder(node.children[i]));
            result.push(node.keys[i]);
        }
        result.push(...this.inorder(node.children[node.keys.length]));
        return result;
    }

    // --- Height ---
    height(node = this.root) {
        if (node.isLeaf) return 0;
        return 1 + this.height(node.children[0]);
    }

    // --- Print ---
    print() {
        this._printLevel([this.root], 0);
    }

    _printLevel(nodes, level) {
        if (nodes.length === 0) return;
        const prefix = "  ".repeat(level);
        const nextLevel = [];

        for (const node of nodes) {
            console.log(`${prefix}[${node.keys.join("|")}]`);
            if (!node.isLeaf) {
                nextLevel.push(...node.children);
            }
        }

        if (nextLevel.length > 0) {
            this._printLevel(nextLevel, level + 1);
        }
    }

    // --- Stats ---
    stats(node = this.root) {
        let totalNodes = 1;
        let totalKeys = node.keys.length;
        if (!node.isLeaf) {
            for (const child of node.children) {
                const childStats = this.stats(child);
                totalNodes += childStats.nodes;
                totalKeys += childStats.keys;
            }
        }
        return { nodes: totalNodes, keys: totalKeys };
    }
}

// === Demonstration ===

// Demo 1: Order-4 B-tree (2-3-4 tree)
console.log("=== Order-4 B-tree (2-3-4 tree) ===\n");
const tree4 = new BTree(4);
for (let i = 1; i <= 20; i++) {
    tree4.insert(i);
}
tree4.print();
console.log("\nHeight:", tree4.height());
console.log("Inorder:", tree4.inorder().join(", "));
console.log("Stats:", JSON.stringify(tree4.stats()));

// Demo 2: Step-by-step insertion into order-3 (2-3 tree)
console.log("\n=== Step-by-step: Order-3 B-tree (2-3 tree) ===\n");
const tree3 = new BTree(3);
const insertions = [10, 20, 30, 40, 50, 60, 70];
for (const key of insertions) {
    tree3.insert(key);
    console.log(`After insert(${key}):`);
    tree3.print();
    console.log();
}

// Demo 3: Search
console.log("=== Search demo ===\n");
console.log("Search 15:", tree4.search(15) ? "found" : "not found");
console.log("Search 42:", tree4.search(42) ? "found" : "not found");
console.log("Search 7:", tree4.search(7) ? "found" : "not found");

// Demo 4: Height comparison across orders
console.log("\n=== Height vs order (n=10000) ===\n");
const n = 10000;
for (const order of [3, 4, 5, 10, 50, 100, 500]) {
    const bt = new BTree(order);
    for (let i = 1; i <= n; i++) bt.insert(i);
    const s = bt.stats();
    console.log(`Order ${String(order).padStart(3)}: ` +
                `height=${bt.height()}, ` +
                `nodes=${s.nodes}, ` +
                `keys=${s.keys}`);
}

// Demo 5: Disk I/O comparison
console.log("\n=== Disk read comparison (n=1,000,000) ===\n");
const diskN = 1000000;
console.log("Structure         | Height | Disk reads");
console.log("------------------|--------|----------");
console.log(`Binary BST        | ${Math.floor(Math.log2(diskN)).toString().padStart(6)} | ${Math.floor(Math.log2(diskN))}`);
console.log(`AVL tree          | ${Math.floor(1.44 * Math.log2(diskN)).toString().padStart(6)} | ${Math.floor(1.44 * Math.log2(diskN))}`);
console.log(`B-tree (m=101)    | ${Math.floor(Math.log(diskN) / Math.log(101)).toString().padStart(6)} | ${Math.floor(Math.log(diskN) / Math.log(101)) + 1}`);
console.log(`B-tree (m=1001)   | ${Math.floor(Math.log(diskN) / Math.log(1001)).toString().padStart(6)} | ${Math.floor(Math.log(diskN) / Math.log(1001)) + 1}`);
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>
#include <string.h>

#define MAX_ORDER 6   /* Small order for demonstration */
#define MAX_KEYS (MAX_ORDER - 1)
#define MIN_KEYS ((MAX_ORDER + 1) / 2 - 1)

typedef struct BTreeNode {
    int keys[MAX_KEYS];
    struct BTreeNode *children[MAX_ORDER];
    int n;          /* Current number of keys */
    bool is_leaf;
} BTreeNode;

BTreeNode *create_btree_node(bool is_leaf) {
    BTreeNode *node = malloc(sizeof(BTreeNode));
    node->n = 0;
    node->is_leaf = is_leaf;
    memset(node->children, 0, sizeof(node->children));
    return node;
}

/* --- Search --- */

typedef struct {
    BTreeNode *node;
    int index;
} SearchResult;

SearchResult btree_search(BTreeNode *node, int key) {
    int i = 0;
    while (i < node->n && key > node->keys[i]) i++;

    if (i < node->n && key == node->keys[i]) {
        return (SearchResult){ node, i };
    }

    if (node->is_leaf) {
        return (SearchResult){ NULL, -1 };
    }

    return btree_search(node->children[i], key);
}

/* --- Split child --- */

void split_child(BTreeNode *parent, int child_idx) {
    BTreeNode *full = parent->children[child_idx];
    int mid = MAX_KEYS / 2;

    BTreeNode *new_child = create_btree_node(full->is_leaf);

    /* Copy upper half of keys to new node */
    new_child->n = MAX_KEYS - mid - 1;
    for (int j = 0; j < new_child->n; j++) {
        new_child->keys[j] = full->keys[mid + 1 + j];
    }

    /* Copy upper half of children */
    if (!full->is_leaf) {
        for (int j = 0; j <= new_child->n; j++) {
            new_child->children[j] = full->children[mid + 1 + j];
        }
    }

    /* Shift parent's keys and children right */
    for (int j = parent->n; j > child_idx; j--) {
        parent->keys[j] = parent->keys[j - 1];
        parent->children[j + 1] = parent->children[j];
    }

    /* Promote middle key */
    parent->keys[child_idx] = full->keys[mid];
    parent->children[child_idx + 1] = new_child;
    parent->n++;

    full->n = mid;
}

/* --- Insert into non-full node --- */

void insert_nonfull(BTreeNode *node, int key) {
    int i = node->n - 1;

    if (node->is_leaf) {
        /* Shift keys right and insert */
        while (i >= 0 && key < node->keys[i]) {
            node->keys[i + 1] = node->keys[i];
            i--;
        }
        if (i >= 0 && node->keys[i] == key) return;  /* Duplicate */
        node->keys[i + 1] = key;
        node->n++;
    } else {
        while (i >= 0 && key < node->keys[i]) i--;
        if (i >= 0 && node->keys[i] == key) return;
        i++;

        if (node->children[i]->n == MAX_KEYS) {
            split_child(node, i);
            if (key > node->keys[i]) i++;
            else if (key == node->keys[i]) return;
        }

        insert_nonfull(node->children[i], key);
    }
}

/* --- Insert --- */

BTreeNode *btree_insert(BTreeNode *root, int key) {
    if (root->n == MAX_KEYS) {
        BTreeNode *new_root = create_btree_node(false);
        new_root->children[0] = root;
        split_child(new_root, 0);
        insert_nonfull(new_root, key);
        return new_root;
    }
    insert_nonfull(root, key);
    return root;
}

/* --- Traversal --- */

void inorder(BTreeNode *node) {
    if (node == NULL) return;
    for (int i = 0; i < node->n; i++) {
        if (!node->is_leaf) inorder(node->children[i]);
        printf("%d ", node->keys[i]);
    }
    if (!node->is_leaf) inorder(node->children[node->n]);
}

int btree_height(BTreeNode *node) {
    if (node->is_leaf) return 0;
    return 1 + btree_height(node->children[0]);
}

/* --- Print levels --- */

void print_node(BTreeNode *node) {
    printf("[");
    for (int i = 0; i < node->n; i++) {
        if (i > 0) printf("|");
        printf("%d", node->keys[i]);
    }
    printf("] ");
}

void print_level(BTreeNode **nodes, int count, int level) {
    if (count == 0) return;

    for (int i = 0; i < level; i++) printf("  ");

    BTreeNode *next_level[1000];
    int next_count = 0;

    for (int i = 0; i < count; i++) {
        print_node(nodes[i]);
        if (!nodes[i]->is_leaf) {
            for (int j = 0; j <= nodes[i]->n; j++) {
                next_level[next_count++] = nodes[i]->children[j];
            }
        }
    }
    printf("\n");

    print_level(next_level, next_count, level + 1);
}

void btree_print(BTreeNode *root) {
    BTreeNode *nodes[] = { root };
    print_level(nodes, 1, 0);
}

void free_btree(BTreeNode *node) {
    if (node == NULL) return;
    if (!node->is_leaf) {
        for (int i = 0; i <= node->n; i++) {
            free_btree(node->children[i]);
        }
    }
    free(node);
}

int main(void) {
    /* Build an order-6 B-tree */
    printf("=== Order-%d B-tree ===\n\n", MAX_ORDER);
    BTreeNode *root = create_btree_node(true);

    for (int i = 1; i <= 30; i++) {
        root = btree_insert(root, i);
    }

    btree_print(root);
    printf("\nHeight: %d\n", btree_height(root));
    printf("Inorder: ");
    inorder(root);
    printf("\n");

    /* Search */
    printf("\nSearch 15: %s\n",
           btree_search(root, 15).node ? "found" : "not found");
    printf("Search 42: %s\n",
           btree_search(root, 42).node ? "found" : "not found");

    /* Step-by-step order-3 */
    printf("\n=== Step-by-step: Order-3 (concept) ===\n\n");
    printf("With MAX_ORDER=6, a 2-3 tree demo would need recompilation.\n");
    printf("The algorithm is identical — only MAX_ORDER changes.\n");

    /* Disk I/O comparison */
    printf("\n=== Disk I/O comparison ===\n\n");
    int disk_n = 1000000;
    printf("For n = %d:\n", disk_n);
    printf("  Binary BST height:    ~20 disk reads\n");
    printf("  B-tree (m=101):       ~3  disk reads\n");
    printf("  B-tree (m=1001):      ~2  disk reads\n");

    free_btree(root);
    return 0;
}
```

## Explanation

### Tracing insert into an order-3 B-tree (2-3 tree)

An order-3 B-tree has at most 2 keys per node and 3 children:

```
Insert 10:  [10]
Insert 20:  [10|20]         ← Full!
Insert 30:  Split! Promote 20:
               [20]
              /    \
           [10]   [30]

Insert 40:  [30] becomes [30|40]
               [20]
              /    \
           [10]   [30|40]   ← Full!

Insert 50:  Split [30|40], promote 40:
               [20|40]
              /   |   \
           [10] [30] [50]

Insert 60:  [50] becomes [50|60], root [20|40] has room → no split yet
               [20|40]
              /   |   \
           [10] [30] [50|60]   ← Full!

Insert 70:  Split [50|60], promote 60, but root is full too!
            Split root [20|40|60]... promote 40:
                    [40]
                   /    \
               [20]      [60]
              /    \    /    \
           [10]  [30] [50]  [70]
```

Notice: **all leaves stay at the same depth.** The tree grows *upward* (new roots) rather than downward. This is what guarantees the height balance.

### Why B-trees split proactively

Our insertion algorithm splits full nodes on the way *down*, before inserting. This is called **proactive splitting** and avoids the need to walk back up the tree. It's especially valuable when the tree is on disk — we only need one pass down, minimizing I/O.

### Height of a B-tree

For a B-tree of order m with n keys:

```
Maximum height: h ≤ log_{⌈m/2⌉}((n+1)/2)

For m = 1000, n = 1,000,000,000 (one billion):
h ≤ log_500(500,000,000) ≈ 3.2

Only 4 disk reads to search a billion records!
```

### The connection to Red-Black trees

A 2-3-4 tree (B-tree of order 4) maps directly to a red-black tree:
- A 2-node (1 key, 2 children) → black node
- A 3-node (2 keys, 3 children) → black node with one red child
- A 4-node (3 keys, 4 children) → black node with two red children

This is why red-black trees have the rule "no two consecutive reds" — it corresponds to "no 5-nodes" in the B-tree world.

## Caution

- **B-tree "order" has inconsistent definitions.** Some sources define order as the maximum number of children (our definition), others as the maximum number of keys. Always check which convention is being used. Knuth uses "order" for max children.
- **B-tree deletion is complex.** It involves merging underfull nodes and redistributing keys — conceptually simple but tedious to implement. We've focused on insertion here, which captures the core ideas.
- **Don't use B-trees in RAM.** With branching factor > 2, more comparisons happen per node (linear scan within the node). In RAM, where access time is uniform, a balanced binary tree (AVL/RB) is faster. B-trees win only when node access cost dominates comparison cost (disk I/O).

## Tips

- Almost every database index you'll encounter (MySQL InnoDB, PostgreSQL, SQLite, MongoDB) uses B+ trees — a variant where all data lives in leaves and leaves are linked for range queries.
- Understanding B-trees helps you reason about database performance: why some queries are fast (index lookup = few disk reads) and why table scans are slow (reading every leaf).
- The B-tree is named after its inventors at Boeing, or possibly stands for "balanced," "broad," or "bushy." Rudolf Bayer, the inventor, never clarified.
- File systems like NTFS, HFS+, and Btrfs (literally "B-tree file system") use B-tree variants for directory indexing.

## Practice exercises

1. **Order-5 trace:** Insert keys 1 through 20 into a B-tree of order 5. Draw the tree after each split. How many splits occur? What is the final height?

2. **Disk I/O calculator:** Write a function that, given n (number of records), block_size (bytes), key_size (bytes), and pointer_size (bytes), calculates the optimal B-tree order and the resulting height. Test with n=10^9, block_size=4096, key_size=8, pointer_size=8.

3. **Delete sketch:** Design (on paper) a delete algorithm for a B-tree of order 3. Consider three cases: deleting from a leaf with enough keys, deleting from a leaf that would underflow, and deleting from an internal node. What is the analogy to BST deletion?
