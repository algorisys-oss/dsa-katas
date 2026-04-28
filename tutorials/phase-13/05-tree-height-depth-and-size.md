---
id: tree-height-depth-and-size
phase: 13
phase_title: Trees Foundations
sequence: 5
title: Tree Height, Depth, and Size
hints:
  - Height, depth, and size are computed recursively — each is a one-line recursive formula once you understand the base case
  - A balanced tree has height O(log n) and that's what makes BST operations efficient — the difference between 20 steps and a million
---

## Description

We've used height, depth, and size informally in earlier tutorials. Now let's formalize these concepts, implement them efficiently, and understand why they matter so much.

### The three fundamental metrics

| Metric | Definition | Computed from |
|--------|-----------|---------------|
| **Size** | Number of nodes in the tree | Count: 1 + left size + right size |
| **Height** | Longest path from node to any leaf | Max of children's heights + 1 |
| **Depth** | Distance from root to the node | Passed down from parent: parent's depth + 1 |

```
          A        size=7, height=3, depth=0
         / \
        B   C      size=4/2, height=2/1, depth=1/1
       / \   \
      D   E   F   size=2/1/1, height=1/0/0, depth=2/2/2
     /
    G              size=1, height=0, depth=3
```

### Direction matters

- **Size** is a **bottom-up** computation: you need children's sizes to compute a node's subtree size.
- **Height** is **bottom-up**: you need children's heights to know your own.
- **Depth** is **top-down**: you need your parent's depth to know your own.

This distinction affects how you write the recursion — bottom-up values are returned, top-down values are passed as parameters.

### Why height determines everything

The height of a tree controls the worst-case time for most operations:

| Tree shape | Height | Search time |
|-----------|--------|-------------|
| Perfect/complete (balanced) | log₂(n) | O(log n) |
| Random BST | ~1.39 log₂(n) | O(log n) |
| Degenerate (linked list) | n - 1 | O(n) |

For 1 million nodes:
- Balanced: height ≈ 20
- Degenerate: height = 999,999

That's the difference between 20 microseconds and 1 second. This is why balanced trees exist.

## Pseudocode

```
FUNCTION size(node)
    IF node IS null
        RETURN 0
    RETURN 1 + size(node.left) + size(node.right)

FUNCTION height(node)
    IF node IS null
        RETURN -1        // convention: empty tree has height -1
    RETURN 1 + MAX(height(node.left), height(node.right))

FUNCTION depth(root, target, currentDepth)
    IF root IS null
        RETURN -1        // not found
    IF root.data = target
        RETURN currentDepth
    SET leftResult ← depth(root.left, target, currentDepth + 1)
    IF leftResult ≠ -1
        RETURN leftResult
    RETURN depth(root.right, target, currentDepth + 1)

FUNCTION isBalanced(node)
    IF node IS null
        RETURN true
    SET leftH ← height(node.left)
    SET rightH ← height(node.right)
    IF |leftH - rightH| > 1
        RETURN false
    RETURN isBalanced(node.left) AND isBalanced(node.right)

FUNCTION diameter(node)
    IF node IS null
        RETURN 0
    // Diameter through this node: left height + right height + 2
    SET throughHere ← height(node.left) + height(node.right) + 2
    SET leftDiam ← diameter(node.left)
    SET rightDiam ← diameter(node.right)
    RETURN MAX(throughHere, leftDiam, rightDiam)
```

## JavaScript Implementation

```javascript
// tree-metrics.js

class TreeNode {
    constructor(data) {
        this.data = data;
        this.left = null;
        this.right = null;
    }
}

function buildFromArray(arr, i = 0) {
    if (i >= arr.length || arr[i] === null) return null;
    const node = new TreeNode(arr[i]);
    node.left = buildFromArray(arr, 2 * i + 1);
    node.right = buildFromArray(arr, 2 * i + 2);
    return node;
}

function printTree(node, prefix = "", isLeft = true) {
    if (node === null) return;
    if (node.right) printTree(node.right, prefix + (isLeft ? "│   " : "    "), false);
    console.log(prefix + (isLeft ? "└── " : "┌── ") + node.data);
    if (node.left) printTree(node.left, prefix + (isLeft ? "    " : "│   "), true);
}

// === THE THREE METRICS ===

function size(node) {
    if (node === null) return 0;
    return 1 + size(node.left) + size(node.right);
}

function height(node) {
    if (node === null) return -1;
    return 1 + Math.max(height(node.left), height(node.right));
}

function depth(root, target, d = 0) {
    if (root === null) return -1;
    if (root.data === target) return d;
    const left = depth(root.left, target, d + 1);
    if (left !== -1) return left;
    return depth(root.right, target, d + 1);
}

// === DERIVED METRICS ===

// Is the tree height-balanced? (left and right subtrees differ by at most 1)
function isBalanced(node) {
    if (node === null) return true;
    const diff = Math.abs(height(node.left) - height(node.right));
    return diff <= 1 && isBalanced(node.left) && isBalanced(node.right);
}

// Efficient balanced check — O(n) instead of O(n²)
function isBalancedEfficient(node) {
    function checkHeight(node) {
        if (node === null) return 0;
        const leftH = checkHeight(node.left);
        if (leftH === -1) return -1;  // left subtree unbalanced
        const rightH = checkHeight(node.right);
        if (rightH === -1) return -1;  // right subtree unbalanced
        if (Math.abs(leftH - rightH) > 1) return -1;  // this node unbalanced
        return 1 + Math.max(leftH, rightH);
    }
    return checkHeight(node) !== -1;
}

// Diameter: longest path between any two nodes
function diameter(node) {
    let maxDiam = 0;

    function heightAndDiam(node) {
        if (node === null) return -1;
        const leftH = heightAndDiam(node.left);
        const rightH = heightAndDiam(node.right);
        // Path through this node: left height + right height + 2
        const throughHere = leftH + rightH + 2;
        if (throughHere > maxDiam) maxDiam = throughHere;
        return 1 + Math.max(leftH, rightH);
    }

    heightAndDiam(node);
    return maxDiam;
}

// Minimum depth: shortest path from root to any leaf
function minDepth(node) {
    if (node === null) return 0;
    if (node.left === null) return 1 + minDepth(node.right);
    if (node.right === null) return 1 + minDepth(node.left);
    return 1 + Math.min(minDepth(node.left), minDepth(node.right));
}

// Count nodes at each level
function nodesPerLevel(root) {
    if (root === null) return [];
    const levels = [];
    const queue = [root];
    while (queue.length > 0) {
        const levelSize = queue.length;
        levels.push(levelSize);
        for (let i = 0; i < levelSize; i++) {
            const node = queue.shift();
            if (node.left) queue.push(node.left);
            if (node.right) queue.push(node.right);
        }
    }
    return levels;
}

// === DEMO 1: All metrics ===

console.log("=== Tree ===");
//        1
//       / \
//      2   3
//     / \   \
//    4   5   6
//   / \
//  7   8
const root = buildFromArray([1, 2, 3, 4, 5, null, 6, 7, 8]);
printTree(root, "", false);

console.log("\n=== Metrics ===");
console.log(`Size:         ${size(root)}`);
console.log(`Height:       ${height(root)}`);
console.log(`Min depth:    ${minDepth(root)}`);
console.log(`Diameter:     ${diameter(root)}`);
console.log(`Balanced:     ${isBalanced(root)}`);
console.log(`Nodes/level:  [${nodesPerLevel(root)}]`);

console.log("\n=== Node depths ===");
for (let i = 1; i <= 8; i++) {
    console.log(`  depth(${i}) = ${depth(root, i)}`);
}

console.log("\n=== Subtree sizes and heights ===");
function printMetrics(node, name) {
    if (node === null) return;
    console.log(`  Node ${name}: size=${size(node)}, height=${height(node)}`);
}
printMetrics(root, 1);
printMetrics(root.left, 2);
printMetrics(root.right, 3);
printMetrics(root.left.left, 4);

// === DEMO 2: Balanced vs unbalanced ===

console.log("\n=== Balanced vs Unbalanced ===");

const balanced = buildFromArray([1, 2, 3, 4, 5, 6, 7]);
console.log("Balanced tree:");
printTree(balanced, "", false);
console.log(`  Height: ${height(balanced)}, Balanced: ${isBalanced(balanced)}`);

const unbalanced = new TreeNode(1);
unbalanced.left = new TreeNode(2);
unbalanced.left.left = new TreeNode(3);
unbalanced.left.left.left = new TreeNode(4);
unbalanced.right = new TreeNode(5);
console.log("\nUnbalanced tree:");
printTree(unbalanced, "", false);
console.log(`  Height: ${height(unbalanced)}, Balanced: ${isBalanced(unbalanced)}`);

// === DEMO 3: Height determines performance ===

console.log("\n=== Height and performance ===");
console.log("For n nodes:");
console.log("  n=      7: balanced height=2,  degenerate height=6");
console.log("  n=     15: balanced height=3,  degenerate height=14");
console.log("  n=   1023: balanced height=9,  degenerate height=1022");
console.log("  n=1000000: balanced height=19, degenerate height=999999");
console.log("");
for (const n of [7, 15, 1023, 1000000]) {
    const balH = Math.floor(Math.log2(n));
    console.log(`  n=${String(n).padStart(7)}: balanced h=${String(balH).padStart(2)}, degenerate h=${n - 1}`);
}

// === DEMO 4: Diameter ===

console.log("\n=== Diameter examples ===");

//     1
//    / \
//   2   3
//  / \
// 4   5
const diam1 = buildFromArray([1, 2, 3, 4, 5]);
console.log("Tree 1:");
printTree(diam1, "", false);
console.log(`  Diameter: ${diameter(diam1)} (path: 4→2→1→3 or 5→2→1→3)`);

//       1
//      /
//     2
//    / \
//   3   4
//  /     \
// 5       6
const diam2 = new TreeNode(1);
diam2.left = new TreeNode(2);
diam2.left.left = new TreeNode(3);
diam2.left.right = new TreeNode(4);
diam2.left.left.left = new TreeNode(5);
diam2.left.right.right = new TreeNode(6);
console.log("\nTree 2 (diameter doesn't pass through root!):");
printTree(diam2, "", false);
console.log(`  Diameter: ${diameter(diam2)} (path: 5→3→2→4→6)`);

// === DEMO 5: Efficient balanced check ===

console.log("\n=== Naive vs efficient balanced check ===");
console.log("Naive isBalanced: calls height() at every node → O(n²)");
console.log("Efficient: computes height bottom-up, fails early → O(n)");
console.log(`  Naive result:     ${isBalanced(root)}`);
console.log(`  Efficient result: ${isBalancedEfficient(root)}`);
console.log("  Both agree, but efficient is much faster on large trees");

// Expected output:
// Size: 8, Height: 3, Min depth: 2, Diameter: 5
// Balanced: false (left side is deeper)
// Node depths from 0 to 3
// Balanced tree: height 2, balanced: true
// Diameter examples with paths
```

## C99 Implementation

```c
/* tree-metrics.c */
/* Compile: gcc -std=c99 -Wall tree-metrics.c -o tree-metrics */

#include <stdio.h>
#include <stdlib.h>

typedef struct TreeNode {
    int data;
    struct TreeNode *left;
    struct TreeNode *right;
} TreeNode;

TreeNode *createNode(int data) {
    TreeNode *n = malloc(sizeof(TreeNode));
    n->data = data;
    n->left = n->right = NULL;
    return n;
}

void freeTree(TreeNode *n) {
    if (!n) return;
    freeTree(n->left);
    freeTree(n->right);
    free(n);
}

#define NULL_VAL -999

TreeNode *buildFromArray(int arr[], int len, int i) {
    if (i >= len || arr[i] == NULL_VAL) return NULL;
    TreeNode *n = createNode(arr[i]);
    n->left = buildFromArray(arr, len, 2 * i + 1);
    n->right = buildFromArray(arr, len, 2 * i + 2);
    return n;
}

void printTreeHelper(TreeNode *node, char *prefix, int isLeft) {
    if (!node) return;
    char np[256];
    if (node->right) {
        snprintf(np, sizeof(np), "%s%s", prefix, isLeft ? "│   " : "    ");
        printTreeHelper(node->right, np, 0);
    }
    printf("%s%s%d\n", prefix, isLeft ? "└── " : "┌── ", node->data);
    if (node->left) {
        snprintf(np, sizeof(np), "%s%s", prefix, isLeft ? "    " : "│   ");
        printTreeHelper(node->left, np, 1);
    }
}
void printTree(TreeNode *root) { printTreeHelper(root, "", 0); }

int max(int a, int b) { return a > b ? a : b; }
int absVal(int x) { return x < 0 ? -x : x; }

/* === THE THREE METRICS === */

int size(TreeNode *node) {
    if (!node) return 0;
    return 1 + size(node->left) + size(node->right);
}

int height(TreeNode *node) {
    if (!node) return -1;
    return 1 + max(height(node->left), height(node->right));
}

int depth(TreeNode *root, int target, int d) {
    if (!root) return -1;
    if (root->data == target) return d;
    int left = depth(root->left, target, d + 1);
    if (left != -1) return left;
    return depth(root->right, target, d + 1);
}

/* === DERIVED METRICS === */

int isBalanced(TreeNode *node) {
    if (!node) return 1;
    int diff = absVal(height(node->left) - height(node->right));
    return diff <= 1 && isBalanced(node->left) && isBalanced(node->right);
}

/* Efficient O(n) balanced check */
int checkHeight(TreeNode *node) {
    if (!node) return 0;
    int leftH = checkHeight(node->left);
    if (leftH == -1) return -1;
    int rightH = checkHeight(node->right);
    if (rightH == -1) return -1;
    if (absVal(leftH - rightH) > 1) return -1;
    return 1 + max(leftH, rightH);
}

int isBalancedEfficient(TreeNode *node) {
    return checkHeight(node) != -1;
}

/* Diameter */
int maxDiam;

int heightForDiam(TreeNode *node) {
    if (!node) return -1;
    int leftH = heightForDiam(node->left);
    int rightH = heightForDiam(node->right);
    int through = leftH + rightH + 2;
    if (through > maxDiam) maxDiam = through;
    return 1 + max(leftH, rightH);
}

int diameter(TreeNode *node) {
    maxDiam = 0;
    heightForDiam(node);
    return maxDiam;
}

/* Min depth */
int minDepth(TreeNode *node) {
    if (!node) return 0;
    if (!node->left) return 1 + minDepth(node->right);
    if (!node->right) return 1 + minDepth(node->left);
    int leftD = minDepth(node->left);
    int rightD = minDepth(node->right);
    return 1 + (leftD < rightD ? leftD : rightD);
}

int main(void) {
    /* Build tree: 1,2,3,4,5,null,6,7,8 */
    int arr[] = {1, 2, 3, 4, 5, NULL_VAL, 6, 7, 8};
    TreeNode *root = buildFromArray(arr, 9, 0);

    printf("=== Tree ===\n");
    printTree(root);

    printf("\n=== Metrics ===\n");
    printf("Size:      %d\n", size(root));
    printf("Height:    %d\n", height(root));
    printf("Min depth: %d\n", minDepth(root));
    printf("Diameter:  %d\n", diameter(root));
    printf("Balanced:  %s\n", isBalanced(root) ? "yes" : "no");

    printf("\n=== Node depths ===\n");
    for (int i = 1; i <= 8; i++) {
        printf("  depth(%d) = %d\n", i, depth(root, i, 0));
    }

    printf("\n=== Subtree sizes and heights ===\n");
    printf("  Node 1: size=%d, height=%d\n", size(root), height(root));
    printf("  Node 2: size=%d, height=%d\n", size(root->left), height(root->left));
    printf("  Node 3: size=%d, height=%d\n", size(root->right), height(root->right));
    printf("  Node 4: size=%d, height=%d\n", size(root->left->left), height(root->left->left));
    freeTree(root);

    /* === Balanced vs unbalanced === */
    printf("\n=== Balanced vs Unbalanced ===\n");
    int balArr[] = {1, 2, 3, 4, 5, 6, 7};
    TreeNode *bal = buildFromArray(balArr, 7, 0);
    printf("Balanced tree:\n");
    printTree(bal);
    printf("  Height: %d, Balanced: %s\n", height(bal), isBalanced(bal) ? "yes" : "no");
    freeTree(bal);

    TreeNode *unbal = createNode(1);
    unbal->left = createNode(2);
    unbal->left->left = createNode(3);
    unbal->left->left->left = createNode(4);
    unbal->right = createNode(5);
    printf("\nUnbalanced tree:\n");
    printTree(unbal);
    printf("  Height: %d, Balanced: %s\n", height(unbal), isBalanced(unbal) ? "yes" : "no");
    freeTree(unbal);

    /* === Diameter === */
    printf("\n=== Diameter ===\n");
    int dArr[] = {1, 2, 3, 4, 5};
    TreeNode *d1 = buildFromArray(dArr, 5, 0);
    printf("Tree 1 diameter: %d (4->2->1->3 or 5->2->1->3)\n", diameter(d1));
    freeTree(d1);

    TreeNode *d2 = createNode(1);
    d2->left = createNode(2);
    d2->left->left = createNode(3);
    d2->left->right = createNode(4);
    d2->left->left->left = createNode(5);
    d2->left->right->right = createNode(6);
    printf("Tree 2 diameter: %d (5->3->2->4->6, not through root!)\n", diameter(d2));
    freeTree(d2);

    /* === Height and performance === */
    printf("\n=== Height determines performance ===\n");
    int sizes[] = {7, 15, 1023, 1000000};
    for (int s = 0; s < 4; s++) {
        int n = sizes[s];
        int balH = 0;
        int temp = n;
        while (temp > 1) { temp /= 2; balH++; }
        printf("  n=%7d: balanced h=%2d, degenerate h=%d\n", n, balH, n - 1);
    }

    return 0;
}

/* Expected output:
   Size: 8, Height: 3, Min depth: 2, Diameter: 5
   Balanced: no
   Node depths, subtree metrics
   Diameter examples
   Height comparison table
*/
```

## Explanation

### Size is pure bottom-up

```
size(1) = 1 + size(2) + size(3)
        = 1 + (1 + size(4) + size(5)) + (1 + 0 + size(6))
        = 1 + (1 + (1 + size(7) + size(8)) + 1) + (1 + 1)
        = 1 + (1 + (1 + 1 + 1) + 1) + 2
        = 1 + (1 + 3 + 1) + 2
        = 1 + 5 + 2 = 8
```

Each node contributes 1, plus whatever its children contribute. This is the definition of "bottom-up" — you need the answer from below before you can compute your own.

### Height convention: -1 for empty trees

Why return -1 for null, not 0?

A single node (leaf) has height 0 — there are zero edges below it. An empty tree has height -1. This makes the formula work: `height = 1 + max(leftH, rightH)`. For a leaf: `height = 1 + max(-1, -1) = 1 + (-1) = 0`. Correct!

If we used 0 for empty trees: `height = 1 + max(0, 0) = 1`. But a leaf has height 0, not 1. So the -1 convention is cleaner.

### Diameter doesn't always pass through the root

```
       1              Diameter = 4 (path: 5→3→2→4→6)
      /               NOT through root!
     2
    / \
   3   4
  /     \
 5       6
```

The diameter is the longest path between any two nodes. It might pass through the root, or it might be entirely within a subtree. The algorithm checks all three possibilities at each node: diameter through this node, diameter in left subtree, diameter in right subtree.

### Naive vs efficient balanced check

The naive `isBalanced` calls `height()` at every node. Since `height()` is O(n), and there are n nodes, the total is O(n²).

The efficient version computes height and checks balance in a single pass — O(n). It returns -1 as a "poison" value meaning "unbalanced below here", which propagates up immediately.

## Caution

**"Height and depth are the same thing."** They're inverses. The root has depth 0 and height = tree height. A leaf has maximum depth and height 0.

**"A balanced tree has equal left and right heights."** The balance condition is `|leftH - rightH| ≤ 1`, not `leftH == rightH`. A tree with left height 3 and right height 4 is balanced.

**"Diameter = 2 × height."** Only for symmetric trees. In an asymmetric tree, the diameter might not even pass through the root.

**"The efficient balanced check is premature optimization."** For a tree of 1 million nodes, the naive check does ~10¹² operations. The efficient check does ~10⁶. That's the difference between minutes and milliseconds. It's not premature — it's the correct algorithm.

## Tips

- **All three metrics are O(n)** when computed individually — you visit each node once. But computing height at every node (like naive isBalanced) makes it O(n²).
- **You can compute size, height, and balance in a single traversal** — just return a struct/object with all three values from each recursive call.
- **The diameter problem** is a classic interview question. The key insight is tracking the "height so far" while computing the max diameter seen.
- **For the canvas visualization:** color-code nodes by height (darker = taller subtree). Show the diameter path highlighted. Animate the bottom-up height computation with values bubbling from leaves to root.
- Next phase: Binary Search Trees — using the tree structure for ordered data with O(log n) operations.

## Practice Exercises

**Exercise 1 — All metrics in one pass**
Write a function that computes size, height, and checks balance in a single recursive traversal (one pass, O(n)). Return a struct/object with all three values. Test on a balanced tree `[1..15]` and a degenerate tree (linked list of 1..7). Implement in both languages.

**Exercise 2 — Nodes at distance k**
Given a tree and a target node value, find all nodes at distance k from the target. For tree `[1, 2, 3, 4, 5]` with target=2 and k=2: nodes at distance 2 from node 2 are `[3]` (going up through 1, then down to 3). Hint: find the path from root to target, then BFS from each node on the path. Implement in both languages.

**Exercise 3 — Is tree a subtree?**
Write a function `isSubtree(tree, subtree)` that checks if `subtree` is a subtree of `tree`. Two trees match if they have the same structure and values. Hint: for each node in `tree` where the value matches `subtree`'s root, check if the subtrees are identical. Time: O(n × m). Implement in both languages.
