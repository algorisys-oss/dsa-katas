---
id: why-balance
phase: 16
phase_title: Balanced Trees
sequence: 1
title: Why Balance — From O(n) to O(log n)
hints:
  - A BST degenerates to a linked list when insertions arrive in sorted order — search becomes O(n) instead of O(log n)
  - Self-balancing trees maintain height ≈ log₂(n) after every insertion and deletion, guaranteeing O(log n) operations
---

## Description

In Phase 14, we discovered a disturbing truth: a binary search tree built from sorted data degenerates into a linked list. Search drops from O(log n) to O(n). That single flaw makes plain BSTs unreliable for production systems.

Imagine a bookshelf. If you stack books by size — smallest to largest — you get a single tall column. Finding a book means scanning from top to bottom. But if you organize them so roughly half are on the left side and half on the right, you can find any book by making just a few decisions. **Balanced trees** are the self-organizing bookshelf.

### The balance guarantee

A tree is **height-balanced** when the height of every node's left and right subtrees differ by at most 1. This ensures:

```
Height of a balanced tree with n nodes:
  h = O(log₂ n)

For n = 1,000,000:
  Balanced:   h ≈ 20   →  20 comparisons to find any element
  Degenerate: h = n    →  1,000,000 comparisons in the worst case
```

### The cost of balance

Maintaining balance requires extra work during insertions and deletions. The tree must detect imbalance and fix it — usually through **rotations**, structural rearrangements that preserve the BST property while reducing height.

```
Before rotation:          After left rotation:
    A                          B
     \                        / \
      B         →            A   C
       \
        C

Height: 3                 Height: 2
Still a valid BST!         Still a valid BST!
```

The key insight: rotations change the tree's shape without breaking the ordering rule.

### The zoo of balanced trees

Several balanced BST variants exist, each with different tradeoffs:

| Tree | Balance rule | Max height | Rotation cost | Best for |
|------|-------------|------------|---------------|----------|
| AVL | heights differ by ≤ 1 | 1.44 log₂(n) | up to 2 rotations on insert | read-heavy workloads |
| Red-Black | no path is 2× longer than another | 2 log₂(n) | up to 3 rotations on insert | write-heavy workloads |
| B-Tree | all leaves at same depth, nodes hold many keys | log_m(n) | splits and merges | databases, file systems |

We'll study AVL trees in detail (Tutorials 02-03), then explore Red-Black and B-Trees conceptually (Tutorials 04-05).

## Pseudocode

```
FUNCTION height(node):
    IF node IS NULL:
        RETURN -1
    RETURN node.height

FUNCTION balanceFactor(node):
    IF node IS NULL:
        RETURN 0
    RETURN height(node.left) - height(node.right)

// Check if every node is balanced
FUNCTION isBalanced(node):
    IF node IS NULL:
        RETURN TRUE

    bf = balanceFactor(node)
    IF |bf| > 1:
        RETURN FALSE

    RETURN isBalanced(node.left) AND isBalanced(node.right)

// Simple right rotation
FUNCTION rotateRight(y):
    x = y.left
    T2 = x.right

    // Perform rotation
    x.right = y
    y.left = T2

    // Update heights
    y.height = 1 + MAX(height(y.left), height(y.right))
    x.height = 1 + MAX(height(x.left), height(x.right))

    RETURN x  // New root

// Simple left rotation
FUNCTION rotateLeft(x):
    y = x.right
    T2 = y.left

    // Perform rotation
    y.left = x
    x.right = T2

    // Update heights
    x.height = 1 + MAX(height(x.left), height(x.right))
    y.height = 1 + MAX(height(y.left), height(y.right))

    RETURN y  // New root
```

## JavaScript implementation

```javascript
class Node {
    constructor(key) {
        this.key = key;
        this.left = null;
        this.right = null;
        this.height = 0;  // Height stored in node for O(1) access
    }
}

// --- Height and balance utilities ---

function height(node) {
    return node === null ? -1 : node.height;
}

function updateHeight(node) {
    node.height = 1 + Math.max(height(node.left), height(node.right));
}

function balanceFactor(node) {
    return node === null ? 0 : height(node.left) - height(node.right);
}

// --- Rotation operations ---

function rotateRight(y) {
    //       y              x
    //      / \            / \
    //     x   C   →     A   y
    //    / \                / \
    //   A   B              B   C
    const x = y.left;
    const B = x.right;

    x.right = y;
    y.left = B;

    updateHeight(y);  // y is now lower — update first
    updateHeight(x);

    return x;  // New root of this subtree
}

function rotateLeft(x) {
    //     x                y
    //    / \              / \
    //   A   y     →     x   C
    //      / \         / \
    //     B   C       A   B
    const y = x.right;
    const B = y.left;

    y.left = x;
    x.right = B;

    updateHeight(x);  // x is now lower — update first
    updateHeight(y);

    return y;  // New root of this subtree
}

// --- Balance checking ---

function isBalanced(node) {
    if (node === null) return true;
    const bf = balanceFactor(node);
    if (Math.abs(bf) > 1) return false;
    return isBalanced(node.left) && isBalanced(node.right);
}

// --- Demonstration: why balance matters ---

// Build a degenerate BST from sorted data
function insertBST(root, key) {
    if (root === null) return new Node(key);
    if (key < root.key) root.left = insertBST(root.left, key);
    else if (key > root.key) root.right = insertBST(root.right, key);
    updateHeight(root);
    return root;
}

function treeHeight(node) {
    return node === null ? -1 : node.height;
}

// Count comparisons to search for a key
function searchCount(root, key) {
    let comparisons = 0;
    let node = root;
    while (node !== null) {
        comparisons++;
        if (key === node.key) return comparisons;
        node = key < node.key ? node.left : node.right;
    }
    return comparisons;  // Not found
}

// Demo 1: Sorted vs random insertion
console.log("=== The balance problem ===\n");

// Sorted insertion → degenerate tree
let degenerate = null;
for (let i = 1; i <= 15; i++) {
    degenerate = insertBST(degenerate, i);
}
console.log("Sorted insertion (1..15):");
console.log("  Height:", treeHeight(degenerate));
console.log("  Balanced:", isBalanced(degenerate));
console.log("  Comparisons to find 15:", searchCount(degenerate, 15));

// Balanced insertion order → perfect tree
let balanced = null;
const balancedOrder = [8, 4, 12, 2, 6, 10, 14, 1, 3, 5, 7, 9, 11, 13, 15];
for (const key of balancedOrder) {
    balanced = insertBST(balanced, key);
}
console.log("\nBalanced insertion order:");
console.log("  Height:", treeHeight(balanced));
console.log("  Balanced:", isBalanced(balanced));
console.log("  Comparisons to find 15:", searchCount(balanced, 15));

// Demo 2: How rotation fixes imbalance
console.log("\n=== Rotation demo ===\n");

// Create a right-heavy chain: 1 → 2 → 3
let chain = new Node(1);
chain.right = new Node(2);
chain.right.right = new Node(3);
updateHeight(chain.right);
updateHeight(chain);

console.log("Before left rotation:");
console.log("  Root:", chain.key, " Height:", chain.height);
console.log("  Balance factor:", balanceFactor(chain), "(right-heavy!)");

chain = rotateLeft(chain);

console.log("\nAfter left rotation:");
console.log("  Root:", chain.key, " Height:", chain.height);
console.log("  Balance factor:", balanceFactor(chain), "(balanced!)");
console.log("  Left child:", chain.left.key, " Right child:", chain.right.key);

// Demo 3: Scale comparison
console.log("\n=== Scale comparison ===\n");
const sizes = [100, 1000, 10000];
for (const n of sizes) {
    // Sorted insertion
    let sortedTree = null;
    for (let i = 1; i <= n; i++) {
        sortedTree = insertBST(sortedTree, i);
    }

    // Random insertion
    const shuffled = Array.from({ length: n }, (_, i) => i + 1);
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    let randomTree = null;
    for (const key of shuffled) {
        randomTree = insertBST(randomTree, key);
    }

    console.log(`n = ${n}:`);
    console.log(`  Sorted height: ${treeHeight(sortedTree)} (worst: ${n - 1})`);
    console.log(`  Random height: ${treeHeight(randomTree)} (ideal: ${Math.floor(Math.log2(n))})`);
}
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

typedef struct Node {
    int key;
    int height;
    struct Node *left;
    struct Node *right;
} Node;

Node *create_node(int key) {
    Node *node = malloc(sizeof(Node));
    node->key = key;
    node->height = 0;
    node->left = NULL;
    node->right = NULL;
    return node;
}

int height(Node *node) {
    return node == NULL ? -1 : node->height;
}

void update_height(Node *node) {
    int lh = height(node->left);
    int rh = height(node->right);
    node->height = 1 + (lh > rh ? lh : rh);
}

int balance_factor(Node *node) {
    return node == NULL ? 0 : height(node->left) - height(node->right);
}

/* --- Rotations --- */

Node *rotate_right(Node *y) {
    Node *x = y->left;
    Node *B = x->right;

    x->right = y;
    y->left = B;

    update_height(y);
    update_height(x);

    return x;
}

Node *rotate_left(Node *x) {
    Node *y = x->right;
    Node *B = y->left;

    y->left = x;
    x->right = B;

    update_height(x);
    update_height(y);

    return y;
}

/* --- Balance checking --- */

bool is_balanced(Node *node) {
    if (node == NULL) return true;
    int bf = balance_factor(node);
    if (bf > 1 || bf < -1) return false;
    return is_balanced(node->left) && is_balanced(node->right);
}

/* --- BST insert (unbalanced) --- */

Node *insert_bst(Node *root, int key) {
    if (root == NULL) return create_node(key);
    if (key < root->key)
        root->left = insert_bst(root->left, key);
    else if (key > root->key)
        root->right = insert_bst(root->right, key);
    update_height(root);
    return root;
}

int search_count(Node *root, int key) {
    int comparisons = 0;
    Node *node = root;
    while (node != NULL) {
        comparisons++;
        if (key == node->key) return comparisons;
        node = key < node->key ? node->left : node->right;
    }
    return comparisons;
}

void free_tree(Node *root) {
    if (root == NULL) return;
    free_tree(root->left);
    free_tree(root->right);
    free(root);
}

int main(void) {
    /* Demo 1: Sorted vs balanced insertion */
    printf("=== The balance problem ===\n\n");

    Node *degenerate = NULL;
    for (int i = 1; i <= 15; i++) {
        degenerate = insert_bst(degenerate, i);
    }
    printf("Sorted insertion (1..15):\n");
    printf("  Height: %d\n", height(degenerate));
    printf("  Balanced: %s\n", is_balanced(degenerate) ? "true" : "false");
    printf("  Comparisons to find 15: %d\n", search_count(degenerate, 15));

    Node *balanced = NULL;
    int balanced_order[] = {8, 4, 12, 2, 6, 10, 14, 1, 3, 5, 7, 9, 11, 13, 15};
    for (int i = 0; i < 15; i++) {
        balanced = insert_bst(balanced, balanced_order[i]);
    }
    printf("\nBalanced insertion order:\n");
    printf("  Height: %d\n", height(balanced));
    printf("  Balanced: %s\n", is_balanced(balanced) ? "true" : "false");
    printf("  Comparisons to find 15: %d\n", search_count(balanced, 15));

    /* Demo 2: Rotation */
    printf("\n=== Rotation demo ===\n\n");

    Node *chain = create_node(1);
    chain->right = create_node(2);
    chain->right->right = create_node(3);
    update_height(chain->right);
    update_height(chain);

    printf("Before left rotation:\n");
    printf("  Root: %d  Height: %d\n", chain->key, chain->height);
    printf("  Balance factor: %d (right-heavy!)\n", balance_factor(chain));

    chain = rotate_left(chain);

    printf("\nAfter left rotation:\n");
    printf("  Root: %d  Height: %d\n", chain->key, chain->height);
    printf("  Balance factor: %d (balanced!)\n", balance_factor(chain));
    printf("  Left child: %d  Right child: %d\n",
           chain->left->key, chain->right->key);

    /* Clean up */
    free_tree(degenerate);
    free_tree(balanced);
    free_tree(chain);

    return 0;
}
```

## Explanation

### Why O(log n) matters at scale

The difference between balanced and degenerate isn't academic — it's the difference between a usable system and a broken one:

| n | O(log n) | O(n) | Speedup |
|---|----------|------|---------|
| 1,000 | 10 | 1,000 | 100× |
| 1,000,000 | 20 | 1,000,000 | 50,000× |
| 1,000,000,000 | 30 | 1,000,000,000 | 33,000,000× |

A database serving millions of queries per second *must* guarantee O(log n) — a degenerate tree would bring it to its knees.

### How rotations work

A rotation is a local structural change that:
1. Moves one node up and one node down
2. Preserves the BST ordering property (inorder traversal unchanged)
3. Reduces the height of the subtree

**Right rotation** — fixes left-heavy imbalance:
```
        y                 x
       / \               / \
      x   C     →      A   y
     / \                   / \
    A   B                 B   C

Inorder before: A, x, B, y, C
Inorder after:  A, x, B, y, C   ← Same!
```

**Left rotation** — fixes right-heavy imbalance (mirror of right rotation).

The critical insight: B (the "middle" subtree) changes parents during rotation. It was x's right child, and becomes y's left child. This works because B contains keys between x and y, so it belongs on y's left side.

### The height field

Storing height directly in each node (rather than computing it recursively each time) is essential. Without it, checking balance would be O(n) per node, making insertion O(n²). With stored heights, balance checks are O(1), and we just update heights as we walk back up after an insert.

## Caution

- **Rotations preserve BST order but not arbitrary node properties.** If your nodes store parent pointers, subtree sizes, or other aggregate data, you must update those during rotations too.
- **Balance factor = left height - right height**, not the reverse. Getting this backwards inverts all your rotation logic.
- **Height of null is -1, not 0.** A leaf has height 0 (1 + max(-1, -1) = 0). Using 0 for null gives wrong balance factors.

## Tips

- The rotation code here is the foundation for AVL trees (Tutorial 02) — we'll add automatic rebalancing after every insert.
- Red-Black trees (Tutorial 04) use the same rotations but with a different balancing strategy based on node colors.
- In practice, most standard libraries use Red-Black trees (C++ `std::map`, Java `TreeMap`), but AVL trees are easier to understand and implement correctly.

## Practice exercises

1. **Double rotation:** Create a tree with nodes 3, 1, 2 (in that order). Show that a single rotation doesn't fix the imbalance — you need a left rotation on node 1 followed by a right rotation on node 3. Draw each step.

2. **Rotation count:** Given n nodes inserted in sorted order into a plain BST, then rebalanced into a perfect tree, what's the minimum number of rotations needed? Try n = 7 and n = 15.

3. **Average search depth:** Write a function that computes the average number of comparisons to find a random element in a BST. Compare this metric for sorted insertion, random insertion, and balanced insertion orders for n = 1000.
