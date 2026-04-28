---
id: what-is-a-tree-terminology-and-properties
phase: 13
phase_title: Trees Foundations
sequence: 1
title: What Is a Tree — Terminology and Properties
hints:
  - A tree is a hierarchical structure with one root node and no cycles — every node except the root has exactly one parent
  - Trees show up everywhere — file systems, HTML documents, organization charts, decision making, and database indices
---

## Description

Every data structure we've seen so far is **linear** — arrays, linked lists, stacks, queues. Elements are arranged in a sequence, one after another. Trees are fundamentally different: they're **hierarchical**.

### The real-world tree

Think of a family tree. A grandparent at the top, their children below, grandchildren below that. Or think of folders on your computer: the root folder contains subfolders, which contain more subfolders, which contain files. That's a tree.

```
                    CEO
                   / | \
                 /   |   \
              VP1   VP2   VP3
             / \     |
           Mgr1 Mgr2 Mgr3
           /
         Dev1
```

### Formal definition

A **tree** is a collection of nodes where:
1. There is one special node called the **root** (the top node)
2. Every other node has exactly **one parent**
3. There are **no cycles** — you can't follow edges and end up where you started

If you remove the root, you get a collection of smaller trees — each called a **subtree**. This recursive structure is what makes trees powerful.

### Key terminology

```
          A          ← root
        / | \
       B  C  D       ← children of A
      / \    |
     E   F   G       ← E, F are children of B; G is child of D
    /
   H                 ← leaf (no children)
```

| Term | Definition | Example |
|------|-----------|---------|
| **Root** | The topmost node (no parent) | A |
| **Parent** | The node directly above | B is parent of E |
| **Child** | A node directly below | E is child of B |
| **Siblings** | Nodes sharing the same parent | B, C, D are siblings |
| **Leaf** | A node with no children | C, F, G, H are leaves |
| **Internal node** | A node with at least one child | A, B, D, E |
| **Edge** | A connection between parent and child | A—B is an edge |
| **Path** | A sequence of edges from one node to another | A→B→E→H |
| **Depth** | Number of edges from root to the node | depth(E) = 2 |
| **Height** | Number of edges on the longest path from node to a leaf | height(A) = 3 |
| **Level** | All nodes at the same depth | Level 1: B, C, D |
| **Subtree** | A node and all its descendants | Subtree rooted at B: {B, E, F, H} |
| **Degree** | Number of children a node has | degree(A) = 3, degree(C) = 0 |

### Tree properties

For a tree with **n** nodes:
- It has exactly **n - 1** edges (every node except the root has one edge to its parent)
- There is exactly **one path** between any two nodes
- Removing any edge disconnects the tree into two parts

### Types of trees

| Type | Rule |
|------|------|
| **Binary tree** | Each node has at most 2 children (left and right) |
| **Ternary tree** | Each node has at most 3 children |
| **N-ary tree** | Each node has at most N children |
| **Binary search tree** | Binary tree where left < parent < right |
| **Balanced tree** | Height is O(log n) — no long skinny branches |

We'll focus on **binary trees** for the next several phases — they're the foundation for BSTs, heaps, and balanced trees.

## Pseudocode

### Tree node structure (binary tree)

```
STRUCTURE TreeNode
    SET data ← value
    SET left ← null     // left child
    SET right ← null    // right child

FUNCTION createNode(value)
    SET node ← new TreeNode
    SET node.data ← value
    SET node.left ← null
    SET node.right ← null
    RETURN node
```

### Building a tree manually

```
// Build this tree:
//       1
//      / \
//     2   3
//    / \
//   4   5

SET root ← createNode(1)
SET root.left ← createNode(2)
SET root.right ← createNode(3)
SET root.left.left ← createNode(4)
SET root.left.right ← createNode(5)
```

### Counting nodes (recursive)

```
FUNCTION countNodes(node)
    IF node IS null
        RETURN 0
    RETURN 1 + countNodes(node.left) + countNodes(node.right)
```

## JavaScript Implementation

```javascript
// tree-intro.js

class TreeNode {
    constructor(data) {
        this.data = data;
        this.left = null;
        this.right = null;
    }
}

// === BUILD A TREE ===

//        1
//       / \
//      2   3
//     / \   \
//    4   5   6
//   /
//  7

const root = new TreeNode(1);
root.left = new TreeNode(2);
root.right = new TreeNode(3);
root.left.left = new TreeNode(4);
root.left.right = new TreeNode(5);
root.right.right = new TreeNode(6);
root.left.left.left = new TreeNode(7);

// === BASIC TREE FUNCTIONS ===

function countNodes(node) {
    if (node === null) return 0;
    return 1 + countNodes(node.left) + countNodes(node.right);
}

function height(node) {
    if (node === null) return -1;  // empty tree has height -1
    return 1 + Math.max(height(node.left), height(node.right));
}

function countLeaves(node) {
    if (node === null) return 0;
    if (node.left === null && node.right === null) return 1;  // leaf!
    return countLeaves(node.left) + countLeaves(node.right);
}

function countEdges(node) {
    // A tree with n nodes has n-1 edges
    return countNodes(node) - 1;
}

function depth(root, target, currentDepth = 0) {
    if (root === null) return -1;
    if (root.data === target) return currentDepth;
    const leftResult = depth(root.left, target, currentDepth + 1);
    if (leftResult !== -1) return leftResult;
    return depth(root.right, target, currentDepth + 1);
}

// === DISPLAY TREE (ASCII) ===

function printTree(node, prefix = "", isLeft = true) {
    if (node === null) return;
    if (node.right !== null) {
        printTree(node.right, prefix + (isLeft ? "│   " : "    "), false);
    }
    console.log(prefix + (isLeft ? "└── " : "┌── ") + node.data);
    if (node.left !== null) {
        printTree(node.left, prefix + (isLeft ? "    " : "│   "), true);
    }
}

console.log("=== Our tree ===");
printTree(root, "", false);

// === TREE PROPERTIES ===

console.log("\n=== Tree properties ===");
console.log(`Nodes:  ${countNodes(root)}`);
console.log(`Edges:  ${countEdges(root)}`);
console.log(`Height: ${height(root)}`);
console.log(`Leaves: ${countLeaves(root)}`);

console.log("\n=== Node depths ===");
for (let i = 1; i <= 7; i++) {
    console.log(`  depth(${i}) = ${depth(root, i)}`);
}

// === TREE VS LINEAR STRUCTURES ===

console.log("\n=== Why trees matter ===");
console.log("Searching n items:");
console.log(`  Unsorted array: O(n)        → 1,000,000 comparisons for n=1M`);
console.log(`  Sorted array:   O(log n)    → 20 comparisons for n=1M`);
console.log(`  Hash table:     O(1) avg    → 1 lookup for n=1M`);
console.log(`  Balanced BST:   O(log n)    → 20 comparisons for n=1M`);
console.log("");
console.log("But BSTs also give you:");
console.log("  - Sorted iteration (in-order traversal)");
console.log("  - Range queries (find all values between 5 and 10)");
console.log("  - Min/Max in O(log n)");
console.log("  - Predecessor/Successor in O(log n)");
console.log("Hash tables can't do any of these efficiently.");

// === RECURSIVE NATURE ===

console.log("\n=== Trees are recursive ===");

function printSubtree(node, name) {
    if (node === null) {
        console.log(`  Subtree "${name}": empty`);
        return;
    }
    const nodes = [];
    function collect(n) {
        if (n === null) return;
        nodes.push(n.data);
        collect(n.left);
        collect(n.right);
    }
    collect(node);
    console.log(`  Subtree rooted at ${name}: {${nodes.join(", ")}}, height=${height(node)}`);
}

printSubtree(root, "1 (root)");
printSubtree(root.left, "2");
printSubtree(root.right, "3");
printSubtree(root.left.left, "4");

// === TREE SHAPES ===

console.log("\n=== Tree shapes ===");

// Perfect binary tree (all levels full)
const perfect = new TreeNode(1);
perfect.left = new TreeNode(2);
perfect.right = new TreeNode(3);
perfect.left.left = new TreeNode(4);
perfect.left.right = new TreeNode(5);
perfect.right.left = new TreeNode(6);
perfect.right.right = new TreeNode(7);

console.log("Perfect binary tree (all levels full):");
printTree(perfect, "", false);
console.log(`  Nodes: ${countNodes(perfect)}, Height: ${height(perfect)}`);
console.log(`  For height h: nodes = 2^(h+1) - 1 = ${Math.pow(2, height(perfect) + 1) - 1}`);

// Degenerate tree (every node has one child — basically a linked list)
const degen = new TreeNode(1);
degen.right = new TreeNode(2);
degen.right.right = new TreeNode(3);
degen.right.right.right = new TreeNode(4);

console.log("\nDegenerate tree (linked list disguised as tree):");
printTree(degen, "", false);
console.log(`  Nodes: ${countNodes(degen)}, Height: ${height(degen)}`);
console.log("  Height = n-1 — defeats the purpose of a tree!");

// Expected output:
// ASCII tree visualization
// Nodes: 7, Edges: 6, Height: 3, Leaves: 3
// Node depths from 0 to 3
// Subtree analysis
// Perfect tree: 7 nodes, height 2
// Degenerate tree: 4 nodes, height 3
```

## C99 Implementation

```c
/* tree-intro.c */
/* Compile: gcc -std=c99 -Wall tree-intro.c -o tree-intro */

#include <stdio.h>
#include <stdlib.h>

/* === TREE NODE === */

typedef struct TreeNode {
    int data;
    struct TreeNode *left;
    struct TreeNode *right;
} TreeNode;

TreeNode *createNode(int data) {
    TreeNode *node = malloc(sizeof(TreeNode));
    node->data = data;
    node->left = NULL;
    node->right = NULL;
    return node;
}

void freeTree(TreeNode *node) {
    if (node == NULL) return;
    freeTree(node->left);
    freeTree(node->right);
    free(node);
}

/* === BASIC FUNCTIONS === */

int countNodes(TreeNode *node) {
    if (node == NULL) return 0;
    return 1 + countNodes(node->left) + countNodes(node->right);
}

int height(TreeNode *node) {
    if (node == NULL) return -1;
    int leftH = height(node->left);
    int rightH = height(node->right);
    return 1 + (leftH > rightH ? leftH : rightH);
}

int countLeaves(TreeNode *node) {
    if (node == NULL) return 0;
    if (node->left == NULL && node->right == NULL) return 1;
    return countLeaves(node->left) + countLeaves(node->right);
}

int depth(TreeNode *root, int target, int currentDepth) {
    if (root == NULL) return -1;
    if (root->data == target) return currentDepth;
    int leftResult = depth(root->left, target, currentDepth + 1);
    if (leftResult != -1) return leftResult;
    return depth(root->right, target, currentDepth + 1);
}

/* === PRINT TREE (ASCII) === */

void printTreeHelper(TreeNode *node, char *prefix, int isLeft) {
    if (node == NULL) return;

    char newPrefix[256];

    if (node->right != NULL) {
        snprintf(newPrefix, sizeof(newPrefix), "%s%s",
                 prefix, isLeft ? "│   " : "    ");
        printTreeHelper(node->right, newPrefix, 0);
    }

    printf("%s%s%d\n", prefix, isLeft ? "└── " : "┌── ", node->data);

    if (node->left != NULL) {
        snprintf(newPrefix, sizeof(newPrefix), "%s%s",
                 prefix, isLeft ? "    " : "│   ");
        printTreeHelper(node->left, newPrefix, 1);
    }
}

void printTree(TreeNode *root) {
    printTreeHelper(root, "", 0);
}

/* === COLLECT SUBTREE VALUES === */

void collectNodes(TreeNode *node, int *arr, int *idx) {
    if (node == NULL) return;
    arr[(*idx)++] = node->data;
    collectNodes(node->left, arr, idx);
    collectNodes(node->right, arr, idx);
}

int main(void) {
    /* Build tree:
     *        1
     *       / \
     *      2   3
     *     / \   \
     *    4   5   6
     *   /
     *  7
     */
    TreeNode *root = createNode(1);
    root->left = createNode(2);
    root->right = createNode(3);
    root->left->left = createNode(4);
    root->left->right = createNode(5);
    root->right->right = createNode(6);
    root->left->left->left = createNode(7);

    printf("=== Our tree ===\n");
    printTree(root);

    /* === Properties === */
    printf("\n=== Tree properties ===\n");
    int n = countNodes(root);
    printf("Nodes:  %d\n", n);
    printf("Edges:  %d\n", n - 1);
    printf("Height: %d\n", height(root));
    printf("Leaves: %d\n", countLeaves(root));

    printf("\n=== Node depths ===\n");
    for (int i = 1; i <= 7; i++) {
        printf("  depth(%d) = %d\n", i, depth(root, i, 0));
    }

    /* === Subtrees === */
    printf("\n=== Trees are recursive ===\n");
    TreeNode *subtrees[] = {root, root->left, root->right, root->left->left};
    const char *names[] = {"1 (root)", "2", "3", "4"};

    for (int s = 0; s < 4; s++) {
        int arr[20];
        int idx = 0;
        collectNodes(subtrees[s], arr, &idx);
        printf("  Subtree at %s: {", names[s]);
        for (int i = 0; i < idx; i++) {
            printf("%d%s", arr[i], i < idx - 1 ? ", " : "");
        }
        printf("}, height=%d\n", height(subtrees[s]));
    }

    freeTree(root);

    /* === Tree shapes === */
    printf("\n=== Tree shapes ===\n");

    /* Perfect binary tree */
    TreeNode *perfect = createNode(1);
    perfect->left = createNode(2);
    perfect->right = createNode(3);
    perfect->left->left = createNode(4);
    perfect->left->right = createNode(5);
    perfect->right->left = createNode(6);
    perfect->right->right = createNode(7);

    printf("Perfect binary tree:\n");
    printTree(perfect);
    int h = height(perfect);
    printf("  Nodes: %d, Height: %d\n", countNodes(perfect), h);
    printf("  For height h: nodes = 2^(h+1) - 1 = %d\n", (1 << (h + 1)) - 1);
    freeTree(perfect);

    /* Degenerate tree */
    TreeNode *degen = createNode(1);
    degen->right = createNode(2);
    degen->right->right = createNode(3);
    degen->right->right->right = createNode(4);

    printf("\nDegenerate tree (linked list):\n");
    printTree(degen);
    printf("  Nodes: %d, Height: %d\n", countNodes(degen), height(degen));
    printf("  Height = n-1 — defeats the purpose!\n");
    freeTree(degen);

    /* === Why trees === */
    printf("\n=== Why trees matter ===\n");
    printf("Balanced BST gives O(log n) search + ordered iteration\n");
    printf("Hash tables are O(1) but can't iterate in order\n");
    printf("Trees are the best of both worlds for many problems\n");

    return 0;
}

/* Expected output:
   ASCII tree visualization
   Nodes: 7, Edges: 6, Height: 3, Leaves: 3
   Node depths, subtree analysis
   Perfect tree vs degenerate tree comparison
*/
```

## Explanation

### The recursive nature of trees

Every tree is defined recursively:
- A tree is either **empty** (null), or
- A **node** with a value and zero or more **subtrees**

This is why almost every tree algorithm uses recursion. The `countNodes` function is a perfect example:

```
countNodes(1)
  = 1 + countNodes(2) + countNodes(3)
  = 1 + (1 + countNodes(4) + countNodes(5)) + (1 + countNodes(null) + countNodes(6))
  = 1 + (1 + (1 + countNodes(7) + countNodes(null)) + (1 + 0 + 0)) + (1 + 0 + (1 + 0 + 0))
  = 1 + (1 + (1 + (1 + 0 + 0) + 0) + 1) + (1 + 0 + 1)
  = 1 + (1 + 2 + 1) + (1 + 1)
  = 1 + 4 + 2
  = 7 ✓
```

### Height vs depth

These are easy to confuse:
- **Depth** goes **down** from the root: "How far is this node from the top?"
- **Height** goes **up** from the leaves: "How far is this node from the bottom?"

```
         A    depth=0, height=3
        / \
       B   C  depth=1, height=2 / height=0
      / \
     D   E    depth=2, height=1 / height=0
    /
   F          depth=3, height=0

Tree height = height of root = 3
```

The height of the **tree** equals the height of the root node.

### Perfect vs complete vs full

```
Perfect:              Complete:             Full:
     1                   1                    1
    / \                 / \                  / \
   2   3               2   3               2   3
  / \ / \             / \ /               / \
 4  5 6  7           4  5 6              4   5
                                        / \
All levels full.   Last level filled    Every node has
2^(h+1) - 1 nodes left to right.       0 or 2 children.
```

### Why height matters

The height determines the worst-case time for operations:
- **Balanced tree** (height ≈ log₂ n): search, insert, delete in O(log n)
- **Degenerate tree** (height = n-1): everything is O(n) — no better than a linked list

For n = 1,000,000:
- Balanced: height ≈ 20 → 20 comparisons max
- Degenerate: height = 999,999 → up to a million comparisons

This is why balanced trees (AVL, Red-Black) exist — they guarantee O(log n) height.

## Caution

**"Trees always have O(log n) operations."** Only balanced trees. An unbalanced tree can degrade to O(n). We'll see this problem — and solutions — in Phase 14 (BST degeneracy) and Phase 16 (balanced trees).

**"Height and depth are the same thing."** They're related but different. The root has depth 0 but height = tree height. A leaf has depth = its level but height 0.

**"Binary trees are the only kind of tree."** Many real-world trees are N-ary: file systems (directories have any number of children), HTML DOM (elements have multiple children), tries (up to 26 children for a-z). Binary trees are the most studied because they're the simplest non-trivial case.

**"A node's height = its depth."** Only in a perfect binary tree. In general, `height(node) + depth(node) ≤ tree height`.

## Tips

- **Trees are everywhere in computing:**
  - File systems: directories and files
  - HTML/XML: nested elements
  - Compilers: abstract syntax trees (ASTs)
  - Databases: B-trees for indices
  - AI: game trees, decision trees
  - Networking: routing hierarchies
- **Always free trees bottom-up in C.** Free the children before freeing the parent. The `freeTree` function does this naturally via post-order recursion.
- **For the canvas visualization:** draw nodes as circles connected by lines. Color-code by depth. Highlight the path from root to a selected node. Show subtrees collapsing/expanding.
- Next: building binary trees in code, with construction and basic operations.

## Practice Exercises

**Exercise 1 — Tree from description**
Build this tree in code and print its properties (nodes, height, leaves, edges):
```
        10
       /  \
      5    15
     / \     \
    3   7    20
   /   / \
  1   6   8
```
Find: depth of node 6, height of node 5, all leaf nodes. Implement in both languages.

**Exercise 2 — Is it a valid tree?**
Write a function that takes a node count `n` and edge count `e` and checks if `e == n - 1` (necessary condition for a tree). Then, given the edges as pairs `[(1,2), (1,3), (2,4), (2,5)]`, verify that every node except the root has exactly one parent. Implement in both languages.

**Exercise 3 — Maximum width**
Write a function that finds the maximum number of nodes at any single level (**width**) of a binary tree. Use a queue (BFS) to count nodes at each level. For the tree in Exercise 1, level 3 has 3 nodes (1, 6, 8) — that's the maximum width. Implement in both languages.
