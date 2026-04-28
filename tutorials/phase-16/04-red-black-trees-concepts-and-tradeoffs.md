---
id: red-black-trees
phase: 16
phase_title: Balanced Trees
sequence: 4
title: Red-Black Trees — Concepts and Tradeoffs
hints:
  - A red-black tree colors each node red or black and enforces five rules that guarantee height ≤ 2 × log₂(n+1)
  - Red-black trees trade stricter balance (AVL) for fewer rotations during insertion and deletion
---

## Description

Red-black trees are the most widely used self-balancing BST in practice. C++ `std::map`, Java `TreeMap`, and Linux's `CFS` scheduler all use them. So why not just use AVL trees?

Think of AVL trees as a strict school — every student must maintain a near-perfect GPA (balance factor ≤ 1). This produces excellent results (low height), but the constant monitoring is expensive. Red-black trees are a more relaxed school — they allow more variation (height up to 2× the ideal) but require less intervention. For workloads with lots of insertions and deletions, the reduced overhead wins.

### The five rules

Every node in a red-black tree is colored either **red** or **black**, and the tree obeys:

1. **Every node is red or black.**
2. **The root is black.**
3. **Every null leaf (NIL) is black.** (We treat null pointers as black sentinel nodes.)
4. **If a node is red, both its children must be black.** (No two consecutive reds on any path.)
5. **All paths from any node to its descendant NIL leaves contain the same number of black nodes.** (This count is the node's **black-height**.)

```
A valid red-black tree:        Legend:
         8(B)                  (B) = black
        / \                    (R) = red
      4(R)  12(R)
     / \    / \
   2(B) 6(B) 10(B) 14(B)
```

### Why these rules guarantee O(log n)

Rule 5 says every root-to-leaf path has the same number of black nodes (call it `bh`). Rule 4 says no path can have two reds in a row. So the longest path alternates red-black-red-black... and has at most `2 × bh` nodes, while the shortest path is all-black with `bh` nodes.

**Longest path ≤ 2 × shortest path.**

This means height ≤ 2 × log₂(n + 1), compared to AVL's 1.44 × log₂(n).

### AVL vs Red-Black: the tradeoff

| Property | AVL | Red-Black |
|----------|-----|-----------|
| Max height | 1.44 log n | 2 log n |
| Search speed | Faster (shorter) | Slightly slower |
| Insert rotations | ≤ 2 | ≤ 2 |
| Delete rotations | O(log n) | ≤ 3 |
| Insert recoloring | N/A | O(log n) |
| Best for | Read-heavy | Write-heavy |
| Used in | Databases (some) | std::map, TreeMap, kernel schedulers |

The key difference: **deletion.** AVL deletion can trigger O(log n) rotations (cascading rebalances), while red-black deletion needs at most 3 rotations (though it may recolor O(log n) nodes, which is cheaper than rotation).

## Pseudocode

```
// Red-Black tree insertion (conceptual)
// Full implementation is complex — we show the key ideas

ENUM Color: RED, BLACK

STRUCTURE RBNode:
    key, color, left, right, parent

// Insert is BST insert, then color the new node RED, then fix violations.

FUNCTION rbInsert(tree, key):
    node = BST_INSERT(tree, key)  // Standard BST insert
    node.color = RED              // New nodes start red

    // Fix violations — walk up toward root
    WHILE node ≠ root AND node.parent.color = RED:
        uncle = SIBLING(node.parent)

        IF uncle.color = RED:
            // Case 1: Uncle is red → recolor
            node.parent.color = BLACK
            uncle.color = BLACK
            grandparent.color = RED
            node = grandparent  // Move up — grandparent may violate

        ELSE:
            // Cases 2 & 3: Uncle is black → rotate
            IF node is "inner" child:
                ROTATE node.parent (away from node)  // Case 2 → Case 3
                node = node's old parent

            // Case 3: node is "outer" child
            node.parent.color = BLACK
            grandparent.color = RED
            ROTATE grandparent (away from node.parent)

    tree.root.color = BLACK  // Rule 2: root is always black
```

## JavaScript implementation

```javascript
const RED = "RED";
const BLACK = "BLACK";

class RBNode {
    constructor(key) {
        this.key = key;
        this.color = RED;  // New nodes start red
        this.left = null;
        this.right = null;
        this.parent = null;
    }
}

class RedBlackTree {
    constructor() {
        // Sentinel NIL node — all leaves point here
        this.NIL = new RBNode(null);
        this.NIL.color = BLACK;
        this.NIL.left = null;
        this.NIL.right = null;
        this.root = this.NIL;
    }

    // --- Rotations (same logic, but with parent pointers) ---

    rotateLeft(x) {
        const y = x.right;
        x.right = y.left;
        if (y.left !== this.NIL) y.left.parent = x;

        y.parent = x.parent;
        if (x.parent === null) {
            this.root = y;
        } else if (x === x.parent.left) {
            x.parent.left = y;
        } else {
            x.parent.right = y;
        }

        y.left = x;
        x.parent = y;
    }

    rotateRight(y) {
        const x = y.left;
        y.left = x.right;
        if (x.right !== this.NIL) x.right.parent = y;

        x.parent = y.parent;
        if (y.parent === null) {
            this.root = x;
        } else if (y === y.parent.left) {
            y.parent.left = x;
        } else {
            y.parent.right = x;
        }

        x.right = y;
        y.parent = x;
    }

    // --- Insert ---

    insert(key) {
        const node = new RBNode(key);
        node.left = this.NIL;
        node.right = this.NIL;

        // Standard BST insert
        let parent = null;
        let current = this.root;
        while (current !== this.NIL) {
            parent = current;
            if (key < current.key) {
                current = current.left;
            } else if (key > current.key) {
                current = current.right;
            } else {
                return;  // Duplicate
            }
        }

        node.parent = parent;
        if (parent === null) {
            this.root = node;
        } else if (key < parent.key) {
            parent.left = node;
        } else {
            parent.right = node;
        }

        // Fix red-black violations
        this._insertFixup(node);
    }

    _insertFixup(node) {
        while (node.parent !== null && node.parent.color === RED) {
            const grandparent = node.parent.parent;

            if (node.parent === grandparent.left) {
                const uncle = grandparent.right;

                if (uncle.color === RED) {
                    // Case 1: Uncle is red → recolor
                    node.parent.color = BLACK;
                    uncle.color = BLACK;
                    grandparent.color = RED;
                    node = grandparent;
                } else {
                    if (node === node.parent.right) {
                        // Case 2: Node is right child → rotate to case 3
                        node = node.parent;
                        this.rotateLeft(node);
                    }
                    // Case 3: Node is left child → recolor and rotate
                    node.parent.color = BLACK;
                    grandparent.color = RED;
                    this.rotateRight(grandparent);
                }
            } else {
                // Mirror: parent is right child of grandparent
                const uncle = grandparent.left;

                if (uncle.color === RED) {
                    node.parent.color = BLACK;
                    uncle.color = BLACK;
                    grandparent.color = RED;
                    node = grandparent;
                } else {
                    if (node === node.parent.left) {
                        node = node.parent;
                        this.rotateRight(node);
                    }
                    node.parent.color = BLACK;
                    grandparent.color = RED;
                    this.rotateLeft(grandparent);
                }
            }
        }

        this.root.color = BLACK;  // Rule 2
    }

    // --- Search ---

    search(key) {
        let node = this.root;
        while (node !== this.NIL) {
            if (key === node.key) return true;
            node = key < node.key ? node.left : node.right;
        }
        return false;
    }

    // --- Inorder ---

    inorder() {
        const result = [];
        const walk = (node) => {
            if (node === this.NIL) return;
            walk(node.left);
            result.push(node.key);
            walk(node.right);
        };
        walk(this.root);
        return result;
    }

    // --- Validation ---

    isValid() {
        // Rule 2: Root is black
        if (this.root.color !== BLACK) return false;

        // Check rules 4 and 5
        const result = this._validate(this.root);
        return result !== -1;
    }

    _validate(node) {
        if (node === this.NIL) return 1;  // NIL counts as 1 black

        // Rule 4: Red node can't have red children
        if (node.color === RED) {
            if (node.left.color === RED || node.right.color === RED) {
                return -1;
            }
        }

        const leftBH = this._validate(node.left);
        const rightBH = this._validate(node.right);

        // Rule 5: Equal black-height on both sides
        if (leftBH === -1 || rightBH === -1 || leftBH !== rightBH) {
            return -1;
        }

        return leftBH + (node.color === BLACK ? 1 : 0);
    }

    // --- Tree height ---

    height() {
        const h = (node) => {
            if (node === this.NIL) return -1;
            return 1 + Math.max(h(node.left), h(node.right));
        };
        return h(this.root);
    }

    // --- Black height ---

    blackHeight() {
        let bh = 0;
        let node = this.root;
        while (node !== this.NIL) {
            if (node.color === BLACK) bh++;
            node = node.left;
        }
        return bh;
    }

    // --- Printer ---

    print() {
        this._printNode(this.root, "", false);
    }

    _printNode(node, prefix, isLeft) {
        if (node === this.NIL) return;
        if (node.right !== this.NIL) {
            this._printNode(node.right,
                prefix + (isLeft ? "│   " : "    "), false);
        }
        const colorChar = node.color === RED ? "R" : "B";
        console.log(prefix + (isLeft ? "└── " : "┌── ") +
                    node.key + "(" + colorChar + ")");
        if (node.left !== this.NIL) {
            this._printNode(node.left,
                prefix + (isLeft ? "    " : "│   "), true);
        }
    }
}

// === Demonstration ===

// Demo 1: Build a red-black tree from sorted data
console.log("=== Inserting 1..15 in sorted order ===\n");
const rbt = new RedBlackTree();
for (let i = 1; i <= 15; i++) {
    rbt.insert(i);
}
rbt.print();
console.log("\nHeight:", rbt.height());
console.log("Black height:", rbt.blackHeight());
console.log("Valid RB tree:", rbt.isValid());
console.log("Inorder:", rbt.inorder().join(", "));

// Demo 2: Step-by-step insertion
console.log("\n=== Step-by-step insertion ===\n");
const step = new RedBlackTree();
const keys = [7, 3, 18, 10, 22, 8, 11, 26];
for (const k of keys) {
    step.insert(k);
    console.log(`After insert(${k}):`);
    step.print();
    console.log(`  Valid: ${step.isValid()}\n`);
}

// Demo 3: Height comparison with AVL
console.log("=== Height comparison: RB vs ideal ===\n");
const sizes = [100, 1000, 10000, 100000];
for (const n of sizes) {
    const tree = new RedBlackTree();
    for (let i = 1; i <= n; i++) tree.insert(i);
    const h = tree.height();
    const ideal = Math.floor(Math.log2(n));
    const maxRB = Math.floor(2 * Math.log2(n + 1));
    console.log(`n=${n}: height=${h}, ideal=${ideal}, max_RB=${maxRB}`);
}
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

typedef enum { RED, BLACK } Color;

typedef struct RBNode {
    int key;
    Color color;
    struct RBNode *left;
    struct RBNode *right;
    struct RBNode *parent;
} RBNode;

/* Sentinel NIL node */
static RBNode NIL_NODE = { 0, BLACK, NULL, NULL, NULL };
static RBNode *NIL = &NIL_NODE;

RBNode *create_rb_node(int key) {
    RBNode *n = malloc(sizeof(RBNode));
    n->key = key;
    n->color = RED;
    n->left = NIL;
    n->right = NIL;
    n->parent = NULL;
    return n;
}

/* --- Rotations --- */

void rotate_left(RBNode **root, RBNode *x) {
    RBNode *y = x->right;
    x->right = y->left;
    if (y->left != NIL) y->left->parent = x;

    y->parent = x->parent;
    if (x->parent == NULL)
        *root = y;
    else if (x == x->parent->left)
        x->parent->left = y;
    else
        x->parent->right = y;

    y->left = x;
    x->parent = y;
}

void rotate_right(RBNode **root, RBNode *y) {
    RBNode *x = y->left;
    y->left = x->right;
    if (x->right != NIL) x->right->parent = y;

    x->parent = y->parent;
    if (y->parent == NULL)
        *root = x;
    else if (y == y->parent->left)
        y->parent->left = x;
    else
        y->parent->right = x;

    x->right = y;
    y->parent = x;
}

/* --- Insert fixup --- */

void insert_fixup(RBNode **root, RBNode *node) {
    while (node->parent != NULL && node->parent->color == RED) {
        RBNode *gp = node->parent->parent;

        if (node->parent == gp->left) {
            RBNode *uncle = gp->right;
            if (uncle->color == RED) {
                node->parent->color = BLACK;
                uncle->color = BLACK;
                gp->color = RED;
                node = gp;
            } else {
                if (node == node->parent->right) {
                    node = node->parent;
                    rotate_left(root, node);
                }
                node->parent->color = BLACK;
                gp->color = RED;
                rotate_right(root, gp);
            }
        } else {
            RBNode *uncle = gp->left;
            if (uncle->color == RED) {
                node->parent->color = BLACK;
                uncle->color = BLACK;
                gp->color = RED;
                node = gp;
            } else {
                if (node == node->parent->left) {
                    node = node->parent;
                    rotate_right(root, node);
                }
                node->parent->color = BLACK;
                gp->color = RED;
                rotate_left(root, gp);
            }
        }
    }
    (*root)->color = BLACK;
}

/* --- Insert --- */

void rb_insert(RBNode **root, int key) {
    RBNode *node = create_rb_node(key);

    RBNode *parent = NULL;
    RBNode *current = *root;
    while (current != NIL) {
        parent = current;
        if (key < current->key)
            current = current->left;
        else if (key > current->key)
            current = current->right;
        else {
            free(node);
            return;  /* Duplicate */
        }
    }

    node->parent = parent;
    if (parent == NULL)
        *root = node;
    else if (key < parent->key)
        parent->left = node;
    else
        parent->right = node;

    insert_fixup(root, node);
}

/* --- Utilities --- */

void inorder(RBNode *node) {
    if (node == NIL) return;
    inorder(node->left);
    printf("%d(%c) ", node->key, node->color == RED ? 'R' : 'B');
    inorder(node->right);
}

int tree_height(RBNode *node) {
    if (node == NIL) return -1;
    int lh = tree_height(node->left);
    int rh = tree_height(node->right);
    return 1 + (lh > rh ? lh : rh);
}

int validate(RBNode *node) {
    if (node == NIL) return 1;
    if (node->color == RED) {
        if (node->left->color == RED || node->right->color == RED)
            return -1;
    }
    int lbh = validate(node->left);
    int rbh = validate(node->right);
    if (lbh == -1 || rbh == -1 || lbh != rbh) return -1;
    return lbh + (node->color == BLACK ? 1 : 0);
}

void print_tree(RBNode *node, char *prefix, int is_left) {
    if (node == NIL) return;
    char new_prefix[256];

    if (node->right != NIL) {
        snprintf(new_prefix, sizeof(new_prefix), "%s%s",
                 prefix, is_left ? "│   " : "    ");
        print_tree(node->right, new_prefix, 0);
    }
    printf("%s%s%d(%c)\n", prefix,
           is_left ? "└── " : "┌── ",
           node->key, node->color == RED ? 'R' : 'B');
    if (node->left != NIL) {
        snprintf(new_prefix, sizeof(new_prefix), "%s%s",
                 prefix, is_left ? "    " : "│   ");
        print_tree(node->left, new_prefix, 1);
    }
}

void free_tree(RBNode *node) {
    if (node == NIL) return;
    free_tree(node->left);
    free_tree(node->right);
    free(node);
}

int main(void) {
    RBNode *root = NIL;

    printf("=== Red-Black Tree: sorted insertion 1..15 ===\n\n");
    for (int i = 1; i <= 15; i++) {
        rb_insert(&root, i);
    }
    print_tree(root, "", 0);
    printf("\nHeight: %d\n", tree_height(root));
    printf("Valid: %s\n", validate(root) != -1 ? "yes" : "no");
    printf("Inorder: ");
    inorder(root);
    printf("\n");

    free_tree(root);
    return 0;
}
```

## Explanation

### The three insert fixup cases

When we insert a red node and its parent is also red (violating Rule 4), we fix it by examining the **uncle** (parent's sibling):

**Case 1: Uncle is red → recolor**
```
Before:                  After:
      G(B)                    G(R)  ← may violate with G's parent
     / \                     / \
   P(R)  U(R)             P(B)  U(B)
   /                       /
  N(R)                    N(R)

No rotation — just push the problem upward.
```

**Case 2: Uncle is black, node is inner child → rotate to Case 3**
```
Before:                  After (now Case 3):
      G(B)                    G(B)
     / \                     / \
   P(R)  U(B)             N(R)  U(B)
     \                    /
      N(R)              P(R)
```

**Case 3: Uncle is black, node is outer child → rotate and recolor**
```
Before:                  After:
      G(B)                    P(B)
     / \                     / \
   P(R)  U(B)             N(R)  G(R)
   /                              \
  N(R)                            U(B)

Done! No more violations.
```

### Why new nodes start red

If we inserted a black node, we'd violate Rule 5 (black-height) on every insertion — that's hard to fix. A red node only *maybe* violates Rule 4 (no consecutive reds), and only if the parent is also red. So red is the lower-risk starting color.

### The NIL sentinel trick

Using a shared sentinel node (instead of null) simplifies the code enormously. We can check `uncle.color` without first checking if uncle is null. Every leaf points to the same black NIL node, satisfying Rule 3 automatically.

## Caution

- **Red-black trees are significantly harder to implement than AVL trees.** The insert fixup has 6 sub-cases (3 + 3 mirror), and delete fixup has 8. For learning purposes, understand the concepts and implement AVL; use a library's red-black tree in practice.
- **Parent pointers add complexity.** Unlike AVL trees (which can be implemented without parent pointers using recursion), red-black trees traditionally need parent pointers for the fixup loop. This means rotations must update more pointers.
- **The sentinel NIL must be black.** If you accidentally make it red or use regular null, the validation and fixup logic breaks.

## Tips

- You don't need to memorize red-black tree implementation for interviews. Understanding the *concept* (coloring + rules guarantee O(log n), trades stricter balance for fewer rotations) is what matters.
- When someone says "balanced BST" in practice, they almost always mean a red-black tree. It's the default in C++ (`std::map`, `std::set`), Java (`TreeMap`, `TreeSet`), and .NET (`SortedDictionary`).
- Red-black trees can be viewed as a representation of **2-3-4 trees** (a type of B-tree). Each black node with its red children forms a single 2-3-4 node. This connection is explored in Tutorial 05.

## Practice exercises

1. **Insert trace:** Insert keys 41, 38, 31, 12, 19, 8 into an empty red-black tree. Draw the tree after each insertion, showing colors. Identify which fixup case triggers each time.

2. **Black-height calculator:** Write a function that returns the black-height of a red-black tree. Verify that all paths have equal black-height for a tree built from 1..100.

3. **AVL vs RB benchmark:** Insert n random keys into both an AVL tree and a red-black tree. Count total rotations for each. Plot rotations vs n for n = 100, 1000, 10000. Which performs fewer rotations?
