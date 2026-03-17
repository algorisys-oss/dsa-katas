---
id: root-to-leaf-path-sum
phase: 30
phase_title: Tree Problem Patterns
sequence: 2
title: "Root-to-Leaf and Path Sum Problems"
hints:
  - Top-down DFS passes an accumulated value (like a running sum) from parent to child — when you reach a leaf, check if the accumulated value matches the target
  - Bottom-up DFS returns a computed value from child to parent — useful when you need information from the subtree below, like maximum path sum or height
  - For collecting all paths, pass a current-path array down and copy it when you reach a leaf — remember to backtrack by removing the last element after exploring each child
---

## Description

In the previous tutorial we used BFS to process trees level by level. Now we switch to DFS — diving deep along each root-to-leaf path. The key idea is **carrying state** as you traverse.

There are two fundamental directions for passing information in a tree:

**Top-down (parent to child):** You start at the root with some initial value and pass it down, updating it at each node. When you reach a leaf, you have the accumulated result. Example: "Does any root-to-leaf path sum to 22?"

**Bottom-up (child to parent):** Each node asks its children for information, combines the answers, and returns the result upward. Example: "What is the height of this subtree?"

Some problems use both directions at once. The maximum path sum problem, for instance, uses bottom-up returns to compute the best path through each node, while maintaining a global maximum.

```
Path Sum example — target = 22:

         5
        / \
       4   8
      /   / \
     11  13   4
    / \        \
   7   2        1

Path: 5 -> 4 -> 11 -> 2 = 22  ✓
Running sum: 5, 9, 20, 22

Path: 5 -> 8 -> 13 = 26       ✗
```

We will cover four problems:
- **Path Sum** (LC 112) — does a root-to-leaf path with target sum exist?
- **Path Sum II** (LC 113) — find all such paths
- **Binary Tree Maximum Path Sum** (LC 124) — maximum sum along any path (not just root-to-leaf)
- **Diameter of Binary Tree** (LC 543) — longest path between any two nodes

## Pseudocode

### Path Sum (LC 112) — Top-down

```
FUNCTION hasPathSum(node, target)
    IF node IS null
        RETURN false
    SET target ← target - node.data
    IF node.left IS null AND node.right IS null
        RETURN target = 0
    RETURN hasPathSum(node.left, target) OR hasPathSum(node.right, target)
```

### Path Sum II (LC 113) — Top-down with path collection

```
FUNCTION pathSum(root, target)
    SET result ← empty list
    CALL dfs(root, target, empty list, result)
    RETURN result

FUNCTION dfs(node, remaining, currentPath, result)
    IF node IS null
        RETURN
    APPEND node.data TO currentPath
    SET remaining ← remaining - node.data
    IF node.left IS null AND node.right IS null AND remaining = 0
        APPEND copy of currentPath TO result
    ELSE
        CALL dfs(node.left, remaining, currentPath, result)
        CALL dfs(node.right, remaining, currentPath, result)
    REMOVE last element FROM currentPath       ← backtrack
```

### Maximum Path Sum (LC 124) — Bottom-up

```
SET globalMax ← negative infinity

FUNCTION maxGain(node)
    IF node IS null
        RETURN 0
    SET leftGain ← max(0, maxGain(node.left))
    SET rightGain ← max(0, maxGain(node.right))

    SET pathThroughNode ← node.data + leftGain + rightGain
    SET globalMax ← max(globalMax, pathThroughNode)

    RETURN node.data + max(leftGain, rightGain)
```

### Diameter (LC 543) — Bottom-up

```
SET globalDiameter ← 0

FUNCTION height(node)
    IF node IS null
        RETURN 0
    SET leftHeight ← height(node.left)
    SET rightHeight ← height(node.right)

    SET globalDiameter ← max(globalDiameter, leftHeight + rightHeight)

    RETURN 1 + max(leftHeight, rightHeight)
```

## JavaScript Implementation

```javascript
// root-to-leaf-paths.js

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

// === PATH SUM (LC 112) — Top-down ===

function hasPathSum(node, target) {
    if (node === null) return false;
    target -= node.data;
    // Leaf check: both children are null
    if (node.left === null && node.right === null) {
        return target === 0;
    }
    return hasPathSum(node.left, target) || hasPathSum(node.right, target);
}

// === PATH SUM II (LC 113) — Top-down with backtracking ===

function pathSumAll(root, target) {
    const result = [];

    function dfs(node, remaining, currentPath) {
        if (node === null) return;
        currentPath.push(node.data);
        remaining -= node.data;

        if (node.left === null && node.right === null && remaining === 0) {
            result.push([...currentPath]);  // copy the path
        } else {
            dfs(node.left, remaining, currentPath);
            dfs(node.right, remaining, currentPath);
        }

        currentPath.pop();  // backtrack — remove this node before returning
    }

    dfs(root, target, []);
    return result;
}

// === MAXIMUM PATH SUM (LC 124) — Bottom-up ===

function maxPathSum(root) {
    let globalMax = -Infinity;

    function maxGain(node) {
        if (node === null) return 0;

        // Get the max gain from left and right subtrees
        // If a subtree's gain is negative, ignore it (take 0)
        const leftGain = Math.max(0, maxGain(node.left));
        const rightGain = Math.max(0, maxGain(node.right));

        // Path through this node: left arm + node + right arm
        const pathThroughNode = node.data + leftGain + rightGain;
        globalMax = Math.max(globalMax, pathThroughNode);

        // Return to parent: node + the better arm (can only go one direction up)
        return node.data + Math.max(leftGain, rightGain);
    }

    maxGain(root);
    return globalMax;
}

// === DIAMETER (LC 543) — Bottom-up ===

function diameter(root) {
    let globalDiameter = 0;

    function height(node) {
        if (node === null) return 0;
        const leftH = height(node.left);
        const rightH = height(node.right);

        // The path through this node has length leftH + rightH edges
        globalDiameter = Math.max(globalDiameter, leftH + rightH);

        return 1 + Math.max(leftH, rightH);
    }

    height(root);
    return globalDiameter;
}

// === DEMOS ===

console.log("=== Path Sum (LC 112) ===");
// Tree:      5
//           / \
//          4   8
//         /   / \
//        11  13   4
//       / \        \
//      7   2        1
const root1 = new TreeNode(5);
root1.left = new TreeNode(4);
root1.right = new TreeNode(8);
root1.left.left = new TreeNode(11);
root1.right.left = new TreeNode(13);
root1.right.right = new TreeNode(4);
root1.left.left.left = new TreeNode(7);
root1.left.left.right = new TreeNode(2);
root1.right.right.right = new TreeNode(1);

printTree(root1, "", false);
console.log(`\nTarget 22: ${hasPathSum(root1, 22)}`);
console.log(`Target 26: ${hasPathSum(root1, 26)}`);
console.log(`Target 27: ${hasPathSum(root1, 27)}`);

console.log("\n=== Path Sum II (LC 113) ===");
console.log(`Target 22 paths:`);
const paths = pathSumAll(root1, 22);
paths.forEach(p => console.log(`  [${p.join(" -> ")}]`));

console.log("\n=== Maximum Path Sum (LC 124) ===");
const root2 = buildFromArray([-10, 9, 20, null, null, 15, 7]);
printTree(root2, "", false);
console.log(`Max path sum: ${maxPathSum(root2)}`);

const root3 = buildFromArray([1, 2, 3]);
console.log(`\nTree [1,2,3] max path sum: ${maxPathSum(root3)}`);

console.log("\n=== Diameter (LC 543) ===");
const root4 = buildFromArray([1, 2, 3, 4, 5]);
printTree(root4, "", false);
console.log(`Diameter: ${diameter(root4)}`);

const root5 = buildFromArray([1, 2, 3, 4, 5, null, null, null, null, 6, 7]);
printTree(root5, "", false);
console.log(`Diameter: ${diameter(root5)}`);

// Expected output:
// === Path Sum (LC 112) ===
// Target 22: true       (5 -> 4 -> 11 -> 2)
// Target 26: true       (5 -> 8 -> 13)
// Target 27: false
// === Path Sum II (LC 113) ===
// Target 22 paths:
//   [5 -> 4 -> 11 -> 2]
// === Maximum Path Sum (LC 124) ===
// Max path sum: 42      (15 -> 20 -> 7)
// Tree [1,2,3] max path sum: 6  (2 -> 1 -> 3)
// === Diameter (LC 543) ===
// Diameter: 3           (4 -> 2 -> 1 -> 3 or 5 -> 2 -> 1 -> 3)
```

## C99 Implementation

```c
/* root-to-leaf-paths.c */
/* Compile: gcc -std=c99 -Wall root-to-leaf-paths.c -o root-to-leaf-paths */

#include <stdio.h>
#include <stdlib.h>
#include <limits.h>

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

/* === PATH SUM (LC 112) === */

int hasPathSum(TreeNode *node, int target) {
    if (!node) return 0;
    target -= node->data;
    if (!node->left && !node->right) {
        return target == 0;
    }
    return hasPathSum(node->left, target) || hasPathSum(node->right, target);
}

/* === PATH SUM II (LC 113) === */

#define MAX_PATHS 100
#define MAX_DEPTH 100

/* Store all found paths */
int allPaths[MAX_PATHS][MAX_DEPTH];
int pathLengths[MAX_PATHS];
int pathCount;

void findPaths(TreeNode *node, int remaining, int currentPath[], int depth) {
    if (!node) return;
    currentPath[depth] = node->data;
    remaining -= node->data;

    if (!node->left && !node->right && remaining == 0) {
        /* Copy current path to results */
        for (int i = 0; i <= depth; i++) {
            allPaths[pathCount][i] = currentPath[i];
        }
        pathLengths[pathCount] = depth + 1;
        pathCount++;
    } else {
        findPaths(node->left, remaining, currentPath, depth + 1);
        findPaths(node->right, remaining, currentPath, depth + 1);
    }
    /* Backtracking happens automatically — depth is a value parameter */
}

void pathSumAll(TreeNode *root, int target) {
    pathCount = 0;
    int currentPath[MAX_DEPTH];
    findPaths(root, target, currentPath, 0);
}

/* === MAXIMUM PATH SUM (LC 124) === */

int globalMax;

int maxGain(TreeNode *node) {
    if (!node) return 0;

    /* Ignore negative gains by clamping to 0 */
    int leftGain = maxGain(node->left);
    if (leftGain < 0) leftGain = 0;
    int rightGain = maxGain(node->right);
    if (rightGain < 0) rightGain = 0;

    /* Path going through this node uses both arms */
    int pathThroughNode = node->data + leftGain + rightGain;
    if (pathThroughNode > globalMax) globalMax = pathThroughNode;

    /* Return to parent: pick the better arm */
    int best = leftGain > rightGain ? leftGain : rightGain;
    return node->data + best;
}

int maxPathSum(TreeNode *root) {
    globalMax = INT_MIN;
    maxGain(root);
    return globalMax;
}

/* === DIAMETER (LC 543) === */

int globalDiameter;

int height(TreeNode *node) {
    if (!node) return 0;
    int leftH = height(node->left);
    int rightH = height(node->right);

    int throughNode = leftH + rightH;
    if (throughNode > globalDiameter) globalDiameter = throughNode;

    return 1 + (leftH > rightH ? leftH : rightH);
}

int treeDiameter(TreeNode *root) {
    globalDiameter = 0;
    height(root);
    return globalDiameter;
}

int main(void) {
    /* Tree:      5
                 / \
                4   8
               /   / \
              11  13   4
             / \        \
            7   2        1  */
    TreeNode *root1 = createNode(5);
    root1->left = createNode(4);
    root1->right = createNode(8);
    root1->left->left = createNode(11);
    root1->right->left = createNode(13);
    root1->right->right = createNode(4);
    root1->left->left->left = createNode(7);
    root1->left->left->right = createNode(2);
    root1->right->right->right = createNode(1);

    printf("=== Path Sum (LC 112) ===\n");
    printf("Target 22: %s\n", hasPathSum(root1, 22) ? "true" : "false");
    printf("Target 26: %s\n", hasPathSum(root1, 26) ? "true" : "false");
    printf("Target 27: %s\n", hasPathSum(root1, 27) ? "true" : "false");

    printf("\n=== Path Sum II (LC 113) ===\n");
    pathSumAll(root1, 22);
    printf("Target 22 paths (%d found):\n", pathCount);
    for (int p = 0; p < pathCount; p++) {
        printf("  [");
        for (int i = 0; i < pathLengths[p]; i++) {
            printf("%d%s", allPaths[p][i],
                   i < pathLengths[p] - 1 ? " -> " : "");
        }
        printf("]\n");
    }

    printf("\n=== Maximum Path Sum (LC 124) ===\n");
    int arr2[] = {-10, 9, 20, NULL_VAL, NULL_VAL, 15, 7};
    TreeNode *root2 = buildFromArray(arr2, 7, 0);
    printf("Max path sum: %d\n", maxPathSum(root2));

    int arr3[] = {1, 2, 3};
    TreeNode *root3 = buildFromArray(arr3, 3, 0);
    printf("Tree [1,2,3] max path sum: %d\n", maxPathSum(root3));

    printf("\n=== Diameter (LC 543) ===\n");
    int arr4[] = {1, 2, 3, 4, 5};
    TreeNode *root4 = buildFromArray(arr4, 5, 0);
    printf("Diameter: %d\n", treeDiameter(root4));

    freeTree(root1);
    freeTree(root2);
    freeTree(root3);
    freeTree(root4);
    return 0;
}

/* Expected output:
   === Path Sum (LC 112) ===
   Target 22: true
   Target 26: true
   Target 27: false
   === Path Sum II (LC 113) ===
   Target 22 paths (1 found):
     [5 -> 4 -> 11 -> 2]
   === Maximum Path Sum (LC 124) ===
   Max path sum: 42
   Tree [1,2,3] max path sum: 6
   === Diameter (LC 543) ===
   Diameter: 3
*/
```

## Explanation

### Top-down vs bottom-up — the two DFS flavors

Understanding the direction of information flow is the single most important insight for tree DFS problems.

**Top-down** passes state from root toward leaves. The parent tells the child something. Path Sum is a perfect example: the parent says "I have already accumulated a sum of X — you need to reach target minus X." Each child receives this updated value and passes it further down.

```
         5          remaining = 22
        /
       4            remaining = 22 - 5 = 17
      /
     11             remaining = 17 - 4 = 13
      \
       2            remaining = 13 - 11 = 2
                    remaining = 2 - 2 = 0  ← leaf, found it!
```

**Bottom-up** returns information from leaves toward root. The child tells the parent something. Height is the classic example: each node asks "how tall are my children?" then reports its own height as 1 + max(left, right).

### Why maxGain returns only one arm

In the maximum path sum problem, `maxGain` returns `node.data + max(leftGain, rightGain)` — only one arm. Why not both? Because the return value represents "the best I can contribute to my parent's path." A path cannot fork — it goes through a node in one direction. You either go up-left or up-right from a node, never both.

But inside the function, we calculate `node.data + leftGain + rightGain` and compare it to the global max. This represents a path that bends at this node — going from left subtree through this node to right subtree. We check if this is the best path we have seen so far, but we do not return it upward because the parent cannot use a forked path.

```
         -10                maxGain(-10):
        /    \                leftGain = 9, rightGain = 42
       9      20             pathThrough = -10 + 9 + 42 = 41? No...
             /  \            Actually leftGain clamped: max(0, 9) = 9
           15    7           rightGain from 20: 20 + max(15,7) = 35
                             pathThrough = -10 + 9 + 35 = 34? Hmm...

Wait — let us trace carefully:
  maxGain(15) = 15, maxGain(7) = 7
  maxGain(20): leftGain=15, rightGain=7
    pathThrough = 20 + 15 + 7 = 42  ← globalMax updated!
    returns 20 + 15 = 35
  maxGain(9) = 9
  maxGain(-10): leftGain=max(0,9)=9, rightGain=max(0,35)=35
    pathThrough = -10 + 9 + 35 = 34 (less than 42)
    returns -10 + 35 = 25
  Answer: 42  (the path 15 -> 20 -> 7)
```

### Diameter is the same pattern as max path sum

Diameter counts edges, not node values. At each node, the path through it has length `leftHeight + rightHeight` edges. We track the global maximum of this value. The function returns height (for the parent's use), but as a side effect it updates the diameter.

This "compute one thing, track another as a side effect" pattern is extremely common in tree problems. You will see it again and again.

### Backtracking in Path Sum II

When collecting paths, we push the current node onto the path before exploring children, then pop it off after. This "push-explore-pop" pattern is **backtracking**.

```
Exploring node 4 (path = [5]):
  push 4       path = [5, 4]
  explore left (11)
  explore right (none)
  pop 4        path = [5]          ← restored for sibling 8
```

In JavaScript, we use `currentPath.pop()`. In C, we pass `depth` as a value parameter — when the function returns, `depth` automatically reverts to the caller's value. This implicit backtracking is why C's version does not need an explicit pop.

## Caution

**Not checking for leaf nodes correctly.** A leaf has NO children — both left and right are null. If a node has one child but not the other, it is NOT a leaf. Forgetting this causes wrong answers in path sum problems. For example, in a tree where the root has only a left child, `hasPathSum(root, root.data)` should be false because the root is not a leaf.

**Forgetting to copy the path in Path Sum II.** In JavaScript, `result.push(currentPath)` pushes a reference. When you later modify `currentPath`, all previously pushed paths change too. You must push a copy: `result.push([...currentPath])`.

**Using global variables carelessly.** The `globalMax` pattern works but makes the function non-reentrant. In JavaScript, we use closures (the variable is local to the outer function). In C, we use a file-scope global. In production code, pass a pointer to the max value instead.

**Confusing "path" with "root-to-leaf path."** LC 124 allows any path — it does not have to include the root or end at a leaf. LC 112 and 113 require root-to-leaf paths specifically. Read the problem statement carefully.

## Tips

- **Top-down or bottom-up?** Ask yourself: "Do I need information from above (parent/root) or below (children/leaves)?" Path sum needs the target from above — top-down. Height needs subtree info from below — bottom-up.
- **Many "hard" problems combine both.** Maximum path sum uses bottom-up return values plus a global variable that effectively captures the top-down "best so far."
- **The diameter pattern generalizes.** Any problem asking "longest path through any node" uses the same structure: return height, track the through-path as a side effect.
- **Practice converting between recursive and iterative.** Path Sum can be solved iteratively with a stack of `(node, remaining)` pairs. Path Sum II can use an explicit stack with path tracking. This builds your DFS intuition.
- These patterns combine naturally with BST properties (next tutorials) and graph DFS (Phase 14-16 knowledge).

## Practice Exercises

**Exercise 1 — Sum Root to Leaf Numbers (LC 129)**
Each root-to-leaf path represents a number formed by concatenating node values. Tree `[1, 2, 3]` has paths 1->2 (number 12) and 1->3 (number 13). Return the total sum: 12 + 13 = 25. Use top-down DFS, passing the accumulated number `parentNum * 10 + node.data`. Implement in both JavaScript and C99.

**Exercise 2 — Path Sum III (LC 437)**
Count the number of paths that sum to a target. The path does NOT need to start at the root or end at a leaf, but must go downward. Use a prefix sum technique: maintain a running sum and a hash map of prefix sums seen so far. If `runningSum - target` exists in the map, a valid path ends here. Implement in both languages.

**Exercise 3 — Longest Path with Same Value**
Given a binary tree where each node has a value, find the length of the longest path where all nodes have the same value. The path does not need to go through the root. Use the diameter pattern: at each node, compute the length of the longest same-value arm going left and right. Update a global maximum. Return the length of the longest arm to the parent (but only if the parent has the same value). Implement in both languages.
