---
id: avl-insert-rebalance
phase: 16
phase_title: Balanced Trees
sequence: 3
title: AVL Insert and Rebalance
hints:
  - AVL insert is BST insert followed by walking back up to the root, rebalancing each ancestor node
  - Deletion requires the same rebalancing walk but may trigger O(log n) rotations instead of just one
---

## Description

You now understand *what* rotations do and *when* each case applies. This tutorial puts it all together into a complete, working AVL tree with insert, delete, and search — a self-balancing BST that guarantees O(log n) for all operations.

Think of an AVL tree as a BST with a nervous system. After every surgery (insert or delete), it checks every ancestor on the way back to the root, asking: "Am I still balanced?" If not, it immediately corrects itself with a rotation. This per-operation vigilance ensures the tree never drifts far from perfect balance.

### The algorithm

**Insert:**
1. Perform standard BST insert (recursive, walking down)
2. On the way back up (unwinding recursion), update heights and rebalance each ancestor

**Delete:**
1. Perform standard BST delete (three cases from Phase 14)
2. On the way back up, update heights and rebalance each ancestor

**Search:** Identical to BST search — no modification needed. The AVL property guarantees O(log n) height.

### Height guarantee

An AVL tree with n nodes has height at most **1.44 × log₂(n)**. This comes from the fact that the minimum number of nodes in an AVL tree of height h follows the Fibonacci-like recurrence: N(h) = N(h-1) + N(h-2) + 1.

## Pseudocode

```
FUNCTION avlInsert(node, key):
    // Step 1: Standard BST insert
    IF node IS NULL:
        RETURN NEW Node(key)

    IF key < node.key:
        node.left = avlInsert(node.left, key)
    ELSE IF key > node.key:
        node.right = avlInsert(node.right, key)
    ELSE:
        RETURN node  // Duplicate — no insert

    // Step 2: Rebalance on the way back up
    RETURN rebalance(node)

FUNCTION avlDelete(node, key):
    // Step 1: Standard BST delete
    IF node IS NULL:
        RETURN NULL

    IF key < node.key:
        node.left = avlDelete(node.left, key)
    ELSE IF key > node.key:
        node.right = avlDelete(node.right, key)
    ELSE:
        // Found the node to delete
        IF node.left IS NULL:
            RETURN node.right
        ELSE IF node.right IS NULL:
            RETURN node.left
        ELSE:
            // Two children: replace with inorder successor
            successor = FIND_MIN(node.right)
            node.key = successor.key
            node.right = avlDelete(node.right, successor.key)

    // Step 2: Rebalance on the way back up
    RETURN rebalance(node)
```

## JavaScript implementation

```javascript
class Node {
    constructor(key) {
        this.key = key;
        this.left = null;
        this.right = null;
        this.height = 0;
    }
}

class AVLTree {
    constructor() {
        this.root = null;
    }

    // --- Utility functions ---
    height(node) {
        return node === null ? -1 : node.height;
    }

    updateHeight(node) {
        node.height = 1 + Math.max(
            this.height(node.left),
            this.height(node.right)
        );
    }

    balanceFactor(node) {
        return node === null ? 0 :
            this.height(node.left) - this.height(node.right);
    }

    // --- Rotations ---
    rotateRight(y) {
        const x = y.left;
        y.left = x.right;
        x.right = y;
        this.updateHeight(y);
        this.updateHeight(x);
        return x;
    }

    rotateLeft(x) {
        const y = x.right;
        x.right = y.left;
        y.left = x;
        this.updateHeight(x);
        this.updateHeight(y);
        return y;
    }

    // --- Rebalance (handles all 4 cases) ---
    rebalance(node) {
        this.updateHeight(node);
        const bf = this.balanceFactor(node);

        if (bf > 1) {
            if (this.balanceFactor(node.left) < 0) {
                node.left = this.rotateLeft(node.left);
            }
            return this.rotateRight(node);
        }

        if (bf < -1) {
            if (this.balanceFactor(node.right) > 0) {
                node.right = this.rotateRight(node.right);
            }
            return this.rotateLeft(node);
        }

        return node;
    }

    // --- Insert ---
    insert(key) {
        this.root = this._insert(this.root, key);
    }

    _insert(node, key) {
        if (node === null) return new Node(key);

        if (key < node.key) {
            node.left = this._insert(node.left, key);
        } else if (key > node.key) {
            node.right = this._insert(node.right, key);
        } else {
            return node;  // No duplicates
        }

        return this.rebalance(node);  // ← The magic line
    }

    // --- Delete ---
    delete(key) {
        this.root = this._delete(this.root, key);
    }

    _delete(node, key) {
        if (node === null) return null;

        if (key < node.key) {
            node.left = this._delete(node.left, key);
        } else if (key > node.key) {
            node.right = this._delete(node.right, key);
        } else {
            // Found the node
            if (node.left === null) return node.right;
            if (node.right === null) return node.left;

            // Two children: replace with inorder successor
            let successor = node.right;
            while (successor.left !== null) {
                successor = successor.left;
            }
            node.key = successor.key;
            node.right = this._delete(node.right, successor.key);
        }

        return this.rebalance(node);  // ← Rebalance after delete too
    }

    // --- Search ---
    search(key) {
        let node = this.root;
        while (node !== null) {
            if (key === node.key) return true;
            node = key < node.key ? node.left : node.right;
        }
        return false;
    }

    // --- Find min/max ---
    findMin() {
        if (this.root === null) return null;
        let node = this.root;
        while (node.left !== null) node = node.left;
        return node.key;
    }

    findMax() {
        if (this.root === null) return null;
        let node = this.root;
        while (node.right !== null) node = node.right;
        return node.key;
    }

    // --- Inorder traversal ---
    inorder() {
        const result = [];
        function walk(node) {
            if (node === null) return;
            walk(node.left);
            result.push(node.key);
            walk(node.right);
        }
        walk(this.root);
        return result;
    }

    // --- Tree printer ---
    print() {
        this._printNode(this.root, "", false);
    }

    _printNode(node, prefix, isLeft) {
        if (node === null) return;
        if (node.right !== null) {
            this._printNode(node.right,
                prefix + (isLeft ? "│   " : "    "), false);
        }
        console.log(prefix + (isLeft ? "└── " : "┌── ") +
                    node.key + " [bf=" + this.balanceFactor(node) + "]");
        if (node.left !== null) {
            this._printNode(node.left,
                prefix + (isLeft ? "    " : "│   "), true);
        }
    }

    // --- Validation ---
    isValid() {
        return this._isValidAVL(this.root, -Infinity, Infinity);
    }

    _isValidAVL(node, min, max) {
        if (node === null) return true;
        if (node.key <= min || node.key >= max) return false;
        if (Math.abs(this.balanceFactor(node)) > 1) return false;
        return this._isValidAVL(node.left, min, node.key) &&
               this._isValidAVL(node.right, node.key, max);
    }
}

// === Demonstration ===

// Demo 1: Insert sorted data — AVL keeps it balanced
console.log("=== Inserting 1..15 in order ===\n");
const tree = new AVLTree();
for (let i = 1; i <= 15; i++) {
    tree.insert(i);
}
tree.print();
console.log("\nHeight:", tree.height(tree.root));
console.log("Valid AVL:", tree.isValid());
console.log("Inorder:", tree.inorder().join(", "));

// Demo 2: Step-by-step insertion trace
console.log("\n=== Step-by-step trace ===\n");
const trace = new AVLTree();
const keys = [10, 20, 30, 25, 28, 27];
for (const key of keys) {
    trace.insert(key);
    console.log(`After insert(${key}):`);
    trace.print();
    console.log(`  Height: ${trace.height(trace.root)}, ` +
                `Valid: ${trace.isValid()}\n`);
}

// Demo 3: Delete and rebalance
console.log("=== Deletion demo ===\n");
const delTree = new AVLTree();
for (const k of [50, 30, 70, 20, 40, 60, 80, 10]) {
    delTree.insert(k);
}
console.log("Before deletion:");
delTree.print();
console.log();

// Deleting 60 and 70 will cause imbalance on the right side
delTree.delete(60);
console.log("After delete(60):");
delTree.print();
console.log("Valid:", delTree.isValid(), "\n");

delTree.delete(70);
console.log("After delete(70) — triggers rebalance:");
delTree.print();
console.log("Valid:", delTree.isValid(), "\n");

// Demo 4: Performance comparison
console.log("=== Performance: AVL vs plain BST ===\n");

function insertPlainBST(root, key) {
    if (root === null) return new Node(key);
    if (key < root.key) root.left = insertPlainBST(root.left, key);
    else if (key > root.key) root.right = insertPlainBST(root.right, key);
    root.height = 1 + Math.max(
        root === null ? -1 : (root.left ? root.left.height : -1),
        root === null ? -1 : (root.right ? root.right.height : -1)
    );
    return root;
}

const sizes = [100, 1000, 10000];
for (const n of sizes) {
    // AVL with sorted insertion
    const avl = new AVLTree();
    for (let i = 1; i <= n; i++) avl.insert(i);

    // Plain BST with sorted insertion
    let bst = null;
    for (let i = 1; i <= n; i++) bst = insertPlainBST(bst, i);

    console.log(`n = ${n}:`);
    console.log(`  AVL height:  ${avl.height(avl.root)} ` +
                `(ideal: ${Math.floor(Math.log2(n))})`);
    console.log(`  BST height:  ${bst ? bst.height : 0} ` +
                `(worst: ${n - 1})`);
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
    Node *n = malloc(sizeof(Node));
    n->key = key;
    n->height = 0;
    n->left = NULL;
    n->right = NULL;
    return n;
}

int height(Node *n) { return n == NULL ? -1 : n->height; }
int max_int(int a, int b) { return a > b ? a : b; }

void update_height(Node *n) {
    n->height = 1 + max_int(height(n->left), height(n->right));
}

int balance_factor(Node *n) {
    return n == NULL ? 0 : height(n->left) - height(n->right);
}

Node *rotate_right(Node *y) {
    Node *x = y->left;
    y->left = x->right;
    x->right = y;
    update_height(y);
    update_height(x);
    return x;
}

Node *rotate_left(Node *x) {
    Node *y = x->right;
    x->right = y->left;
    y->left = x;
    update_height(x);
    update_height(y);
    return y;
}

Node *rebalance(Node *node) {
    update_height(node);
    int bf = balance_factor(node);

    if (bf > 1) {
        if (balance_factor(node->left) < 0)
            node->left = rotate_left(node->left);
        return rotate_right(node);
    }
    if (bf < -1) {
        if (balance_factor(node->right) > 0)
            node->right = rotate_right(node->right);
        return rotate_left(node);
    }
    return node;
}

/* --- AVL Insert --- */
Node *avl_insert(Node *node, int key) {
    if (node == NULL) return create_node(key);

    if (key < node->key)
        node->left = avl_insert(node->left, key);
    else if (key > node->key)
        node->right = avl_insert(node->right, key);
    else
        return node;  /* No duplicates */

    return rebalance(node);
}

/* --- Find minimum --- */
Node *find_min(Node *node) {
    while (node->left != NULL) node = node->left;
    return node;
}

/* --- AVL Delete --- */
Node *avl_delete(Node *node, int key) {
    if (node == NULL) return NULL;

    if (key < node->key) {
        node->left = avl_delete(node->left, key);
    } else if (key > node->key) {
        node->right = avl_delete(node->right, key);
    } else {
        /* Found the node */
        if (node->left == NULL) {
            Node *right = node->right;
            free(node);
            return right;
        }
        if (node->right == NULL) {
            Node *left = node->left;
            free(node);
            return left;
        }
        /* Two children */
        Node *successor = find_min(node->right);
        node->key = successor->key;
        node->right = avl_delete(node->right, successor->key);
    }

    return rebalance(node);
}

/* --- Search --- */
bool avl_search(Node *root, int key) {
    while (root != NULL) {
        if (key == root->key) return true;
        root = key < root->key ? root->left : root->right;
    }
    return false;
}

/* --- Inorder print --- */
void inorder(Node *node) {
    if (node == NULL) return;
    inorder(node->left);
    printf("%d ", node->key);
    inorder(node->right);
}

/* --- Tree printer --- */
void print_tree(Node *node, char *prefix, int is_left) {
    if (node == NULL) return;
    char new_prefix[256];

    if (node->right != NULL) {
        snprintf(new_prefix, sizeof(new_prefix), "%s%s",
                 prefix, is_left ? "│   " : "    ");
        print_tree(node->right, new_prefix, 0);
    }
    printf("%s%s%d [bf=%d]\n", prefix,
           is_left ? "└── " : "┌── ",
           node->key, balance_factor(node));
    if (node->left != NULL) {
        snprintf(new_prefix, sizeof(new_prefix), "%s%s",
                 prefix, is_left ? "    " : "│   ");
        print_tree(node->left, new_prefix, 1);
    }
}

void free_tree(Node *root) {
    if (root == NULL) return;
    free_tree(root->left);
    free_tree(root->right);
    free(root);
}

int main(void) {
    /* Insert 1..15 in sorted order */
    printf("=== Sorted insertion into AVL ===\n\n");
    Node *root = NULL;
    for (int i = 1; i <= 15; i++) {
        root = avl_insert(root, i);
    }
    print_tree(root, "", 0);
    printf("\nHeight: %d (ideal for 15 nodes: 3)\n", height(root));
    printf("Inorder: ");
    inorder(root);
    printf("\n");

    /* Delete demo */
    printf("\n=== Deletion demo ===\n\n");
    Node *del = NULL;
    int vals[] = {50, 30, 70, 20, 40, 60, 80, 10};
    for (int i = 0; i < 8; i++) {
        del = avl_insert(del, vals[i]);
    }
    printf("Before:\n");
    print_tree(del, "", 0);

    del = avl_delete(del, 60);
    printf("\nAfter delete(60):\n");
    print_tree(del, "", 0);

    del = avl_delete(del, 70);
    printf("\nAfter delete(70):\n");
    print_tree(del, "", 0);

    /* Search */
    printf("\nSearch 40: %s\n", avl_search(del, 40) ? "found" : "not found");
    printf("Search 99: %s\n", avl_search(del, 99) ? "found" : "not found");

    free_tree(root);
    free_tree(del);

    return 0;
}
```

## Explanation

### Tracing insert(10), insert(20), insert(30)

```
After insert(10):        After insert(20):       After insert(30):
     10                       10                     20
                                \                   /  \
                                 20                10   30
                                  \
                                   30
                              bf(10) = -2 → RR case!
                              rotateLeft(10) → root=20
```

The tree self-corrects the moment it detects imbalance. No manual intervention needed.

### Continuing with insert(25), insert(28)

```
After insert(25):         After insert(28):
      20                       20
     /  \                     /  \
   10    30                 10    28
        /                        /  \
       25                      25    30
  Balanced!                bf(30) = +2 → LL? No!
                           bf(25) is -1 for... wait:
                           Actually: insert 28 goes right of 25,
                           bf(30) = -1, bf(20) stays balanced.
                           Let me retrace...

Actually after insert(25): bf(30) = +1, bf(20) = -1 → fine
After insert(28): 28 > 25, 28 < 30, goes to 25.right
      20
     /  \
   10    30
        /
       25
        \
         28
  bf(30) = +2, bf(25) = -1 → LR case!
  Step 1: rotateLeft(25) → 28 becomes parent of 25
  Step 2: rotateRight(30) → 28 becomes parent of 25 and 30

Result:
      20
     /  \
   10    28
        /  \
       25   30
```

### Why deletion can cause cascading rotations

When you delete a node, the subtree shrinks. This can make the *other* subtree relatively taller, causing imbalance. Fixing that imbalance with a rotation may further shrink the subtree's height, causing imbalance at the *next* ancestor up. In the worst case, this cascades all the way to the root — O(log n) rotations.

Insertion never cascades because fixing the lowest imbalanced node restores the subtree to its pre-insertion height.

### AVL height bound

The worst case for AVL tree height occurs with **Fibonacci trees** — the sparsest possible AVL trees:

```
N(0) = 1 node,  height 0
N(1) = 2 nodes, height 1
N(h) = N(h-1) + N(h-2) + 1

h=0: 1     h=1: 2     h=2: 4     h=3: 7     h=4: 12
```

Since N(h) grows like the Fibonacci sequence, h ≤ 1.44 × log₂(n). For n = 1,000,000, the maximum height is about 29 (vs the ideal 20).

## Caution

- **Don't forget to rebalance after delete.** It's tempting to only rebalance after insert since that's where the tutorials focus. But deleting without rebalancing lets the tree degenerate over time.
- **The `_delete` method must return the new root.** When a node is freed and replaced by its child, that child becomes the new subtree root. Forgetting to return it leaves dangling pointers in C.
- **In C, free the node *before* returning its replacement.** The order matters — if you return first, you never free. Memory leaks accumulate silently.

## Tips

- The entire AVL tree is just BST insert/delete with one extra line: `return rebalance(node)`. If you understand BSTs from Phase 14, the jump to AVL is small.
- In production, most languages use Red-Black trees instead of AVL trees. Red-Black trees allow slightly worse balance (height ≤ 2 log₂ n) but require fewer rotations on average during deletions. We'll compare them in Tutorial 04.
- AVL trees are excellent for *read-heavy* workloads because their stricter balance means shorter search paths.

## Practice exercises

1. **Build and destroy:** Insert keys 1 through 20 into an AVL tree. Print the tree. Then delete all even numbers. Print again. Verify the tree remains valid after every deletion.

2. **Rotation counter:** Modify the AVL tree to count total rotations performed. Insert 1..1000 in sorted order. How many rotations occur? Compare with n and log₂(n).

3. **AVL iterator:** Implement a `next()` function that returns the next key in sorted order without collecting all keys into an array first. (Hint: use a stack to simulate inorder traversal, pushing left children lazily.)
