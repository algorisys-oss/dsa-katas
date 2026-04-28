---
id: avl-rotations-explained
phase: 16
phase_title: Balanced Trees
sequence: 2
title: AVL Trees — Rotations Explained
hints:
  - An AVL tree is a BST where every node's balance factor (left height minus right height) is -1, 0, or +1
  - Four imbalance cases exist — Left-Left, Right-Right, Left-Right, Right-Left — each fixed by one or two rotations
---

## Description

The AVL tree, invented by **A**delson-**V**elsky and **L**andis in 1962, was the first self-balancing binary search tree. Its rule is elegant: at every node, the heights of the left and right subtrees may differ by at most 1.

Think of it like a tightrope walker constantly adjusting their balance pole. After every step (insertion or deletion), they check their balance. If they tilt too far in one direction, they make a quick adjustment (rotation) to stay upright. The AVL tree does exactly this — after every structural change, it checks balance factors and rotates if needed.

### The four imbalance cases

When we insert a node and an ancestor becomes unbalanced (balance factor becomes +2 or -2), exactly one of four patterns has occurred:

```
Case 1: Left-Left (LL)         Case 2: Right-Right (RR)
        z (+2)                         z (-2)
       /                                \
      y (+1)                            y (-1)
     /                                    \
    x                                      x
Fix: rotateRight(z)              Fix: rotateLeft(z)

Case 3: Left-Right (LR)        Case 4: Right-Left (RL)
        z (+2)                         z (-2)
       /                                \
      y (-1)                            y (+1)
       \                               /
        x                             x
Fix: rotateLeft(y),              Fix: rotateRight(y),
     rotateRight(z)                   rotateLeft(z)
```

Cases 1 and 2 are **single rotations** — one rotation fixes the imbalance.
Cases 3 and 4 are **double rotations** — we first rotate the child to convert to case 1 or 2, then fix with a second rotation.

### How to identify the case

Starting from the unbalanced node z:

| z's BF | Child's BF | Case | Fix |
|--------|-----------|------|-----|
| +2 (left-heavy) | +1 or 0 (left-heavy or balanced) | LL | rotateRight(z) |
| +2 (left-heavy) | -1 (right-heavy) | LR | rotateLeft(y), rotateRight(z) |
| -2 (right-heavy) | -1 or 0 (right-heavy or balanced) | RR | rotateLeft(z) |
| -2 (right-heavy) | +1 (left-heavy) | RL | rotateRight(y), rotateLeft(z) |

## Pseudocode

```
FUNCTION rotateRight(y):
    x = y.left
    T2 = x.right

    x.right = y
    y.left = T2

    UPDATE_HEIGHT(y)
    UPDATE_HEIGHT(x)

    RETURN x

FUNCTION rotateLeft(x):
    y = x.right
    T2 = y.left

    y.left = x
    x.right = T2

    UPDATE_HEIGHT(x)
    UPDATE_HEIGHT(y)

    RETURN y

// The core rebalancing logic — applied after insert or delete
FUNCTION rebalance(node):
    UPDATE_HEIGHT(node)
    bf = BALANCE_FACTOR(node)

    // Left-heavy
    IF bf > 1:
        IF BALANCE_FACTOR(node.left) < 0:   // LR case
            node.left = rotateLeft(node.left)
        RETURN rotateRight(node)             // LL case (or LR after fix)

    // Right-heavy
    IF bf < -1:
        IF BALANCE_FACTOR(node.right) > 0:  // RL case
            node.right = rotateRight(node.right)
        RETURN rotateLeft(node)              // RR case (or RL after fix)

    RETURN node  // Already balanced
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

function height(node) {
    return node === null ? -1 : node.height;
}

function updateHeight(node) {
    node.height = 1 + Math.max(height(node.left), height(node.right));
}

function balanceFactor(node) {
    return node === null ? 0 : height(node.left) - height(node.right);
}

// --- The four rotation cases ---

function rotateRight(y) {
    const x = y.left;
    const T2 = x.right;
    x.right = y;
    y.left = T2;
    updateHeight(y);
    updateHeight(x);
    return x;
}

function rotateLeft(x) {
    const y = x.right;
    const T2 = y.left;
    y.left = x;
    x.right = T2;
    updateHeight(x);
    updateHeight(y);
    return y;
}

// --- Demonstration of each case ---

function printTree(node, prefix = "", isLeft = true) {
    if (node === null) return;
    if (node.right !== null) {
        printTree(node.right, prefix + (isLeft ? "│   " : "    "), false);
    }
    console.log(prefix + (isLeft ? "└── " : "┌── ") +
                node.key + " (bf=" + balanceFactor(node) + ")");
    if (node.left !== null) {
        printTree(node.left, prefix + (isLeft ? "    " : "│   "), true);
    }
}

function inorder(node) {
    if (node === null) return [];
    return [...inorder(node.left), node.key, ...inorder(node.right)];
}

// Case 1: Left-Left (LL)
console.log("=== Case 1: Left-Left (LL) ===\n");
let ll = new Node(30);
ll.left = new Node(20);
ll.left.left = new Node(10);
updateHeight(ll.left);
updateHeight(ll);

console.log("Before (right rotation needed):");
printTree(ll, "", false);
console.log("Inorder:", inorder(ll).join(", "));

ll = rotateRight(ll);
console.log("\nAfter rotateRight:");
printTree(ll, "", false);
console.log("Inorder:", inorder(ll).join(", "), "← preserved!\n");

// Case 2: Right-Right (RR)
console.log("=== Case 2: Right-Right (RR) ===\n");
let rr = new Node(10);
rr.right = new Node(20);
rr.right.right = new Node(30);
updateHeight(rr.right);
updateHeight(rr);

console.log("Before (left rotation needed):");
printTree(rr, "", false);

rr = rotateLeft(rr);
console.log("\nAfter rotateLeft:");
printTree(rr, "", false);
console.log();

// Case 3: Left-Right (LR) — needs double rotation
console.log("=== Case 3: Left-Right (LR) ===\n");
let lr = new Node(30);
lr.left = new Node(10);
lr.left.right = new Node(20);
updateHeight(lr.left);
updateHeight(lr);

console.log("Before (double rotation needed):");
printTree(lr, "", false);
console.log("BF of 30:", balanceFactor(lr), "(left-heavy)");
console.log("BF of 10:", balanceFactor(lr.left), "(right-heavy → LR case!)");

// Step 1: Left rotate the left child to convert to LL case
lr.left = rotateLeft(lr.left);
console.log("\nAfter rotateLeft(10) — now LL case:");
printTree(lr, "", false);

// Step 2: Right rotate to fix
lr = rotateRight(lr);
console.log("\nAfter rotateRight(30) — balanced:");
printTree(lr, "", false);
console.log();

// Case 4: Right-Left (RL) — needs double rotation
console.log("=== Case 4: Right-Left (RL) ===\n");
let rl = new Node(10);
rl.right = new Node(30);
rl.right.left = new Node(20);
updateHeight(rl.right);
updateHeight(rl);

console.log("Before:");
printTree(rl, "", false);
console.log("BF of 10:", balanceFactor(rl), "(right-heavy)");
console.log("BF of 30:", balanceFactor(rl.right), "(left-heavy → RL case!)");

rl.right = rotateRight(rl.right);
console.log("\nAfter rotateRight(30):");
printTree(rl, "", false);

rl = rotateLeft(rl);
console.log("\nAfter rotateLeft(10) — balanced:");
printTree(rl, "", false);
console.log();

// The unified rebalance function
function rebalance(node) {
    updateHeight(node);
    const bf = balanceFactor(node);

    if (bf > 1) {
        if (balanceFactor(node.left) < 0) {
            node.left = rotateLeft(node.left);  // LR → LL
        }
        return rotateRight(node);                // LL fix
    }

    if (bf < -1) {
        if (balanceFactor(node.right) > 0) {
            node.right = rotateRight(node.right);  // RL → RR
        }
        return rotateLeft(node);                   // RR fix
    }

    return node;  // Balanced
}

// Demo: Rebalance function handles all cases
console.log("=== Unified rebalance demo ===\n");

// Create each case and rebalance
const cases = [
    { name: "LL", build: () => {
        let n = new Node(30); n.left = new Node(20); n.left.left = new Node(10);
        updateHeight(n.left); updateHeight(n); return n;
    }},
    { name: "RR", build: () => {
        let n = new Node(10); n.right = new Node(20); n.right.right = new Node(30);
        updateHeight(n.right); updateHeight(n); return n;
    }},
    { name: "LR", build: () => {
        let n = new Node(30); n.left = new Node(10); n.left.right = new Node(20);
        updateHeight(n.left); updateHeight(n); return n;
    }},
    { name: "RL", build: () => {
        let n = new Node(10); n.right = new Node(30); n.right.left = new Node(20);
        updateHeight(n.right); updateHeight(n); return n;
    }}
];

for (const c of cases) {
    let tree = c.build();
    tree = rebalance(tree);
    console.log(`${c.name}: root=${tree.key}, left=${tree.left.key}, ` +
                `right=${tree.right.key}, bf=${balanceFactor(tree)}`);
}
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>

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
    Node *T2 = x->right;
    x->right = y;
    y->left = T2;
    update_height(y);
    update_height(x);
    return x;
}

Node *rotate_left(Node *x) {
    Node *y = x->right;
    Node *T2 = y->left;
    y->left = x;
    x->right = T2;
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

/* Print tree sideways */
void print_tree(Node *node, char *prefix, int is_left) {
    if (node == NULL) return;

    char new_prefix[256];
    if (node->right != NULL) {
        snprintf(new_prefix, sizeof(new_prefix), "%s%s",
                 prefix, is_left ? "│   " : "    ");
        print_tree(node->right, new_prefix, 0);
    }

    printf("%s%s%d (bf=%d)\n",
           prefix, is_left ? "└── " : "┌── ",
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
    /* LL case */
    printf("=== LL case ===\n");
    Node *ll = create_node(30);
    ll->left = create_node(20);
    ll->left->left = create_node(10);
    update_height(ll->left);
    update_height(ll);

    printf("Before:\n");
    print_tree(ll, "", 0);

    ll = rebalance(ll);
    printf("After rebalance:\n");
    print_tree(ll, "", 0);
    printf("\n");

    /* LR case */
    printf("=== LR case ===\n");
    Node *lr = create_node(30);
    lr->left = create_node(10);
    lr->left->right = create_node(20);
    update_height(lr->left);
    update_height(lr);

    printf("Before:\n");
    print_tree(lr, "", 0);

    lr = rebalance(lr);
    printf("After rebalance:\n");
    print_tree(lr, "", 0);
    printf("\n");

    /* RL case */
    printf("=== RL case ===\n");
    Node *rl = create_node(10);
    rl->right = create_node(30);
    rl->right->left = create_node(20);
    update_height(rl->right);
    update_height(rl);

    printf("Before:\n");
    print_tree(rl, "", 0);

    rl = rebalance(rl);
    printf("After rebalance:\n");
    print_tree(rl, "", 0);

    free_tree(ll);
    free_tree(lr);
    free_tree(rl);

    return 0;
}
```

## Explanation

### Tracing the Left-Right (LR) case step by step

This is the trickiest case. Let's trace it carefully with nodes 30, 10, 20:

```
Step 0: Starting tree          Step 1: rotateLeft(10)      Step 2: rotateRight(30)
        30 (bf=+2)                    30 (bf=+2)                  20 (bf=0)
       /                             /                           /  \
      10 (bf=-1)                   20 (bf=+1)                 10    30
       \                          /                          (bf=0)(bf=0)
        20 (bf=0)               10 (bf=0)
```

**Why can't a single rotation fix LR?** If we try rotateRight(30) directly:
```
        30             10
       /         →      \
      10                 30
       \                /
        20             20

Still unbalanced! Node 20 is stuck in the middle.
```

The first rotation (rotateLeft on the child) straightens the "zigzag" into a "straight line," converting LR to LL. Then the second rotation (rotateRight) fixes the LL case.

### Why at most 2 rotations suffice for insertion

After inserting a node, at most one ancestor becomes unbalanced (the lowest one with bf = ±2). Fixing that ancestor with 1 or 2 rotations restores the subtree's original height, so no ancestor above it needs fixing. This means insertion is always O(log n) — log n to find the spot, constant work to rebalance.

(Deletion is different — it can require O(log n) rotations because fixing one level can unbalance the level above. We'll see this in Tutorial 03.)

## Caution

- **The LR and RL cases are the most common source of bugs.** Remember: if the child's balance factor has the *opposite sign* from the parent's, you need a double rotation.
- **Don't confuse the node being rotated.** In LR: first rotate the *left child* left, then rotate the *unbalanced node* right. Getting the target wrong breaks the tree.
- **The rebalance function assumes heights are stale.** Always call updateHeight before checking balance factors. If you forget, you'll make rotation decisions based on outdated information.

## Tips

- Draw the four cases on paper until they're second nature. In a coding interview, you won't have time to re-derive them.
- The unified `rebalance` function is short (about 10 lines) and handles all four cases. In Tutorial 03, we'll simply call it after every insert and delete — no case analysis needed at the call site.
- AVL rotations are identical to Red-Black tree rotations. The difference is only in *when* rotations are triggered.

## Practice exercises

1. **Trace all four cases:** For each case (LL, RR, LR, RL), draw the tree before and after each rotation, showing the balance factors at every node. Verify the inorder traversal is preserved.

2. **Five-node challenge:** Insert the keys 5, 3, 7, 2, 1 into an empty AVL tree (applying rebalance after each insert). Draw the tree after each insertion. Which case triggers and at which node?

3. **Rotation with subtrees:** In the LL case diagram, add subtrees A, B, C, D to the leaves. Trace where each subtree ends up after the rotation. This builds intuition for why rotations work on larger trees, not just three-node examples.
