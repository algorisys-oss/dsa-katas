---
id: general-tree-lca-and-diameter
phase: 33
phase_title: Tree Problem Patterns
sequence: 5
title: "General-Tree LCA and Tree Diameter"
hints:
  - For LCA in a general binary tree, recurse into both children — if both sides return non-null, the current node is the split point and therefore the LCA
  - For diameter, return the height upward to the parent but update a global "best so far" using leftHeight + rightHeight at every node
---

## Description

In the previous tutorial we found the Lowest Common Ancestor of a Binary Search Tree (LC 235) by exploiting the BST ordering — at each node we compared values and chose left or right. That trick is a special-case shortcut. It does **not** work for a general binary tree, where node values can appear in any order with no sorted property to lean on.

This tutorial covers two classic problems on general binary trees that share a single recursive pattern:

- **Lowest Common Ancestor of a Binary Tree (LC 236)** — the deepest node that has both target nodes somewhere in its subtree
- **Diameter of a Binary Tree (LC 543)** — the length of the longest path between any two nodes in the tree (the path may or may not pass through the root)

The shared pattern is "post-order returns information, parent combines that information." Each recursive call returns one piece of useful data to its parent (a node pointer for LCA, a height for diameter). The parent merges what came back from the left and right subtrees into a decision or a global update.

```
Binary tree (not a BST — values are unordered):

         3
        / \
       5   1
      / \ / \
     6  2 0  8
       / \
      7   4

LCA(7, 4)   = 2   (deepest ancestor of both)
LCA(6, 4)   = 5   (5 has 6 on one side, 4 on the other)
LCA(5, 1)   = 3   (the root, since 5 and 1 are in different subtrees)
LCA(5, 4)   = 5   (a node can be its own ancestor)

Diameter   = 5   (path 7 → 2 → 5 → 3 → 1 → 8, counting edges = 5)
```

The pattern is the same one you saw with tree height (Phase 13) — recurse into the children, look at what came back, and decide. The difference is what you carry up. For LCA we carry up "did I find a target?" For diameter we carry up "what is the height of this subtree?"

## Pseudocode

### LCA in a General Binary Tree (LC 236)

```
FUNCTION lca(root, p, q)
    IF root IS null
        RETURN null
    IF root = p OR root = q
        RETURN root

    SET leftResult ← lca(root.left, p, q)
    SET rightResult ← lca(root.right, p, q)

    IF leftResult IS NOT null AND rightResult IS NOT null
        RETURN root                  // split point — root is the LCA
    IF leftResult IS NOT null
        RETURN leftResult
    RETURN rightResult
```

### Diameter of a Binary Tree (LC 543)

```
FUNCTION diameter(root)
    SET best ← 0

    FUNCTION height(node)
        IF node IS null
            RETURN 0
        SET leftH ← height(node.left)
        SET rightH ← height(node.right)
        SET best ← max(best, leftH + rightH)        // path THROUGH this node
        RETURN 1 + max(leftH, rightH)               // height upward

    CALL height(root)
    RETURN best
```

Notice the dual nature of the inner function: the `RETURN` value is for the parent (height), but the side-effect on `best` captures the longest path that *uses this node as the bend*. Every node gets to "audition" as the bend; we keep the largest leftH + rightH across all of them.

## JavaScript Implementation

```javascript
// general-tree-lca-and-diameter.js

class TreeNode {
    constructor(data) {
        this.data = data;
        this.left = null;
        this.right = null;
    }
}

// Build a tree from a level-order array. `null` slots represent missing children.
// Example: [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4]
function buildTree(arr) {
    if (arr.length === 0 || arr[0] === null) return null;
    const root = new TreeNode(arr[0]);
    const queue = [root];
    let i = 1;
    while (queue.length > 0 && i < arr.length) {
        const node = queue.shift();
        if (i < arr.length && arr[i] !== null) {
            node.left = new TreeNode(arr[i]);
            queue.push(node.left);
        }
        i++;
        if (i < arr.length && arr[i] !== null) {
            node.right = new TreeNode(arr[i]);
            queue.push(node.right);
        }
        i++;
    }
    return root;
}

// Locate a node by its data value (used to get TreeNode references for LCA demos).
function find(root, target) {
    if (root === null) return null;
    if (root.data === target) return root;
    return find(root.left, target) || find(root.right, target);
}

// === LCA OF A GENERAL BINARY TREE (LC 236) ===

function lca(root, p, q) {
    // Base case: empty subtree contains neither target.
    if (root === null) return null;
    // Found one of the targets — bubble it up. (A node is its own ancestor.)
    if (root === p || root === q) return root;

    const leftResult = lca(root.left, p, q);
    const rightResult = lca(root.right, p, q);

    // Targets are split across the two subtrees → current node is the LCA.
    if (leftResult !== null && rightResult !== null) return root;

    // Both targets are on whichever side returned non-null.
    return leftResult !== null ? leftResult : rightResult;
}

// === DIAMETER OF A BINARY TREE (LC 543) ===

function diameter(root) {
    let best = 0;

    function height(node) {
        if (node === null) return 0;

        const leftH = height(node.left);
        const rightH = height(node.right);

        // Longest path that bends at THIS node is leftH + rightH (in edges).
        if (leftH + rightH > best) best = leftH + rightH;

        // Height returned to parent is the longer side plus this node's edge.
        return 1 + Math.max(leftH, rightH);
    }

    height(root);
    return best;
}

// === DEMOS ===

console.log("=== LCA in a General Binary Tree (LC 236) ===");
//        3
//       / \
//      5   1
//     / \ / \
//    6  2 0  8
//      / \
//     7   4
const tree = buildTree([3, 5, 1, 6, 2, 0, 8, null, null, 7, 4]);

const node5 = find(tree, 5);
const node1 = find(tree, 1);
const node6 = find(tree, 6);
const node4 = find(tree, 4);
const node7 = find(tree, 7);

console.log(`LCA(5, 1) = ${lca(tree, node5, node1).data}`);   // 3
console.log(`LCA(5, 4) = ${lca(tree, node5, node4).data}`);   // 5 (ancestor of itself)
console.log(`LCA(6, 4) = ${lca(tree, node6, node4).data}`);   // 5
console.log(`LCA(7, 4) = ${lca(tree, node7, node4).data}`);   // 2
console.log(`LCA(7, 8) = ${lca(tree, node7, find(tree, 8)).data}`); // 3

console.log("\n=== Diameter of a Binary Tree (LC 543) ===");
console.log(`Diameter = ${diameter(tree)}`);
// Longest path: 7 → 2 → 5 → 3 → 1 → 8  (or 4 → 2 → 5 → 3 → 1 → 8) → 5 edges

// Single-node tree → diameter 0
const single = new TreeNode(42);
console.log(`Single node diameter = ${diameter(single)}`);

// Skewed tree: 1 → 2 → 3 → 4 (all left children) → diameter 3
const skewed = new TreeNode(1);
skewed.left = new TreeNode(2);
skewed.left.left = new TreeNode(3);
skewed.left.left.left = new TreeNode(4);
console.log(`Skewed tree diameter = ${diameter(skewed)}`);

// Expected output:
// === LCA in a General Binary Tree (LC 236) ===
// LCA(5, 1) = 3
// LCA(5, 4) = 5
// LCA(6, 4) = 5
// LCA(7, 4) = 2
// LCA(7, 8) = 3
// === Diameter of a Binary Tree (LC 543) ===
// Diameter = 5
// Single node diameter = 0
// Skewed tree diameter = 3
```

## C99 Implementation

```c
/* general-tree-lca-and-diameter.c */
/* Compile: gcc -std=c99 -Wall general-tree-lca-and-diameter.c -o general-tree-lca-and-diameter */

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

void freeTree(TreeNode *root) {
    if (!root) return;
    freeTree(root->left);
    freeTree(root->right);
    free(root);
}

/* Locate a node by its data value (linear search of the whole tree). */
TreeNode *findNode(TreeNode *root, int target) {
    if (!root) return NULL;
    if (root->data == target) return root;
    TreeNode *leftHit = findNode(root->left, target);
    if (leftHit) return leftHit;
    return findNode(root->right, target);
}

/* === LCA OF A GENERAL BINARY TREE (LC 236) === */

TreeNode *lca(TreeNode *root, TreeNode *p, TreeNode *q) {
    if (!root) return NULL;
    if (root == p || root == q) return root;

    TreeNode *leftResult = lca(root->left, p, q);
    TreeNode *rightResult = lca(root->right, p, q);

    if (leftResult && rightResult) return root;     /* split point */
    return leftResult ? leftResult : rightResult;
}

/* === DIAMETER OF A BINARY TREE (LC 543) === */

static int diameterBest;

static int heightForDiameter(TreeNode *node) {
    if (!node) return 0;
    int leftH = heightForDiameter(node->left);
    int rightH = heightForDiameter(node->right);
    if (leftH + rightH > diameterBest) diameterBest = leftH + rightH;
    return 1 + (leftH > rightH ? leftH : rightH);
}

int diameter(TreeNode *root) {
    diameterBest = 0;
    heightForDiameter(root);
    return diameterBest;
}

int main(void) {
    /* Build the tree manually:
              3
             / \
            5   1
           / \ / \
          6  2 0  8
            / \
           7   4
    */
    TreeNode *tree = createNode(3);
    tree->left = createNode(5);
    tree->right = createNode(1);
    tree->left->left = createNode(6);
    tree->left->right = createNode(2);
    tree->right->left = createNode(0);
    tree->right->right = createNode(8);
    tree->left->right->left = createNode(7);
    tree->left->right->right = createNode(4);

    printf("=== LCA in a General Binary Tree (LC 236) ===\n");
    TreeNode *n5 = findNode(tree, 5);
    TreeNode *n1 = findNode(tree, 1);
    TreeNode *n6 = findNode(tree, 6);
    TreeNode *n4 = findNode(tree, 4);
    TreeNode *n7 = findNode(tree, 7);
    TreeNode *n8 = findNode(tree, 8);

    printf("LCA(5, 1) = %d\n", lca(tree, n5, n1)->data);
    printf("LCA(5, 4) = %d\n", lca(tree, n5, n4)->data);
    printf("LCA(6, 4) = %d\n", lca(tree, n6, n4)->data);
    printf("LCA(7, 4) = %d\n", lca(tree, n7, n4)->data);
    printf("LCA(7, 8) = %d\n", lca(tree, n7, n8)->data);

    printf("\n=== Diameter of a Binary Tree (LC 543) ===\n");
    printf("Diameter = %d\n", diameter(tree));

    /* Edge cases */
    TreeNode *single = createNode(42);
    printf("Single node diameter = %d\n", diameter(single));

    TreeNode *skewed = createNode(1);
    skewed->left = createNode(2);
    skewed->left->left = createNode(3);
    skewed->left->left->left = createNode(4);
    printf("Skewed tree diameter = %d\n", diameter(skewed));

    freeTree(tree);
    freeTree(single);
    freeTree(skewed);
    return 0;
}

/* Expected output:
   === LCA in a General Binary Tree (LC 236) ===
   LCA(5, 1) = 3
   LCA(5, 4) = 5
   LCA(6, 4) = 5
   LCA(7, 4) = 2
   LCA(7, 8) = 3
   === Diameter of a Binary Tree (LC 543) ===
   Diameter = 5
   Single node diameter = 0
   Skewed tree diameter = 3
*/
```

## Explanation

### Why the BST trick fails for a general tree

In Phase 33 Tutorial 04 (BST Patterns), LCA worked by comparing values: "if both targets are smaller than me, go left." That logic only works because in a BST, "smaller" is the same as "in the left subtree." In a general binary tree there is no such promise — node 7 could appear anywhere. Without the ordering, the only way to know whether a target lives in a subtree is to actually look in that subtree. That is why the general-tree algorithm has to recurse on **both** sides at every step.

### Tracing LCA(7, 4) on the example tree

```
         3
        / \
       5   1
      / \ / \
     6  2 0  8
       / \
      7   4
```

The recursion (post-order — we get answers from the children first):

```
lca(3, 7, 4)
├─ lca(5, 7, 4)
│  ├─ lca(6, 7, 4) → null  (leaf, neither matches)
│  └─ lca(2, 7, 4)
│     ├─ lca(7, 7, 4) → returns node 7  (matched p)
│     └─ lca(4, 7, 4) → returns node 4  (matched q)
│     ── both children non-null → 2 is the split point → returns node 2
│  ── left=null, right=node 2 → returns node 2
└─ lca(1, 7, 4)
   ├─ lca(0, …) → null
   └─ lca(8, …) → null
   ── returns null
── left=node 2, right=null → returns node 2
```

Final answer: 2.

The key invariant: a recursive call returns either `null` (neither target found below), one of the two target nodes (only that one was found below), **or the LCA** (already determined deeper in the recursion and being passed up unchanged).

### Why "either target equals root" is enough as a base case

Look at the line `if (root === p || root === q) return root;`. We do not bother recursing further — we just bubble the matched node up. That is correct because:

- If only one target is in this subtree, returning either node is fine — the parent will see one non-null and one null and forward our return value.
- If both targets are in this subtree and one of them is the current root, then that root **is** an ancestor of the other one, so the root itself is the LCA. Bubbling up the root tells the parent "I found at least one target." The parent will see only one non-null side and forward our return — the root — which is the correct LCA.

This compactness is what makes the LC 236 solution feel surprisingly short.

### Diameter — the "bend at every node" trick

The path between any two nodes in a tree always bends at exactly one node — its highest point, the LCA of the two endpoints. So the longest path in the whole tree is the maximum, taken over every node, of "longest left arm + longest right arm." That is exactly `leftH + rightH`.

But we cannot return `leftH + rightH` to our parent, because the parent does not need a horizontal length — it needs a vertical height to extend further upward. So we update the global `best` with the horizontal value and return the vertical value (`1 + max(leftH, rightH)`).

```
Tracing diameter on:
         3
        / \
       5   1
      / \ / \
     6  2 0  8
       / \
      7   4

height(7) = 1, height(4) = 1
height(2): leftH=1, rightH=1 → best = max(0, 2) = 2; returns 1 + max(1,1) = 2
height(6) = 1
height(5): leftH=1 (from 6), rightH=2 (from 2) → best = max(2, 3) = 3; returns 3
height(0) = 1, height(8) = 1
height(1): leftH=1, rightH=1 → best = max(3, 2) = 3; returns 2
height(3): leftH=3 (from 5), rightH=2 (from 1) → best = max(3, 5) = 5; returns 4

Final answer: best = 5.
```

Why 5 and not 6? The longest path 7 → 2 → 5 → 3 → 1 → 8 has six **nodes** but only **five edges**. LeetCode 543 defines diameter as the number of edges, and our bookkeeping happens to match that definition: each non-null subtree contributes its node-count height, and `leftH + rightH` at the bend node counts edges across the bend. (Different textbooks use different conventions — always confirm whether a problem counts edges or nodes.)

### Time and space complexity

For both algorithms we visit each node exactly once.

- **Time:** O(n) — every node is touched in the post-order walk, doing O(1) work per node.
- **Space:** O(h) recursion-stack space, where h is the height of the tree. For a balanced tree h = O(log n); for a degenerate (linked-list-shaped) tree h = O(n).

The shared pattern — recurse into children, combine their results, return one piece of info upward — appears again in many tree problems: subtree sums, balanced-tree checks, "longest univalue path," "binary tree maximum path sum," and more. Once you internalize it, dozens of LeetCode tree problems collapse into the same recipe.

## Caution

Several real bugs hide in plain sight here. Watch out for:

**Returning early in LCA.** A tempting "optimization" is, after finding `leftResult`, skipping the right recursion. **Do not.** You will miss the case where the second target sits in the right subtree, and you will incorrectly return one of the targets instead of the true LCA. Always recurse on both sides.

**Comparing nodes by value, not identity.** In LC 236 the inputs are `TreeNode` references, not values. Use `root === p` (JavaScript) or `root == p` on pointers (C). If two nodes happened to share a value, comparing values would conflate them.

**Diameter measured in nodes vs edges.** Different definitions exist. LeetCode 543 measures in edges (so a single node has diameter 0). Our height function here returns node counts, and the formula `leftH + rightH` ends up counting edges. If you switch the height to "edge-based" (`height(null) = -1`), you must use `leftH + rightH + 2`. Pick one convention and stick to it.

**Updating `best` only at the root.** Beginners sometimes write `return leftH + rightH` and forget to compare against an answer at every node. The longest path may sit entirely inside one subtree and never touch the root — you must update at every node, not just at the top.

**Mutable global state in C.** The `diameterBest` static variable means `diameter()` is not thread-safe and is not reentrant. For an interview that's fine; for production code, pass an `int *best` pointer through the recursion.

## Tips

- The "post-order returns information, parent combines information" pattern is the single most reusable tree-recursion idiom. Once you can write LCA and diameter from memory, you have unlocked a family of problems that all share this skeleton.
- For any tree problem, ask: *what one piece of data does each subtree need to give its parent so the parent can decide?* That single question often dictates the entire solution.
- LCA generalizes. If you need the LCA of more than two nodes, recurse the same way but bubble up "how many of the targets did I find in my subtree?" The first node whose count reaches the full set is the LCA.
- Diameter generalizes too. The same pattern computes "longest path with all equal values" (LC 687) and "binary tree maximum path sum" (LC 124) — replace `+1` and `+leftH+rightH` with the appropriate domain-specific accumulator.
- Contrast with Tutorial 04: BST LCA is O(h) with constant extra space because we *choose a single direction* at each step. General-tree LCA is O(n) because we must look in *both* directions. The cost of losing the ordering property is exactly the cost of having to explore both sides.

## Practice Exercises

**Exercise 1 — Binary Tree Maximum Path Sum (LC 124).**
Given a binary tree where node values can be negative, find the largest possible sum of values along any path. The path may start and end at any nodes and must move from parent to child or child to parent (i.e., it bends at one node). Use the same diameter pattern: at each node, the best "bending here" sum is `node.data + max(0, leftGain) + max(0, rightGain)` (we ignore negative arms). Return upward the best straight-line gain, `node.data + max(0, max(leftGain, rightGain))`. Implement in both languages and test on `[-10, 9, 20, null, null, 15, 7]` — answer is 42.

**Exercise 2 — LCA with Parent Pointers.**
Modify the tree node to store a `parent` pointer in addition to `left` and `right`. Then implement LCA in O(h) time without recursion: walk both targets up to the root collecting their ancestor chains, then find the deepest shared ancestor (this reduces to "intersection of two linked lists" from Phase 06). Compare with the O(n) recursive version on a deep tree. Implement in both languages.

**Exercise 3 — Count Nodes Between Two Nodes.**
Given a binary tree and two node references `p` and `q`, return the number of nodes on the unique path from `p` to `q` (inclusive). Strategy: find their LCA, then compute the depth of `p` from the LCA, the depth of `q` from the LCA, and combine — `depthP + depthQ + 1`. Implement in both languages and verify on the example tree: nodes between 7 and 8 are `7, 2, 5, 3, 1, 8` → 6 nodes.
