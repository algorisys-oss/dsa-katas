---
id: tree-traversal-inorder-preorder-postorder
phase: 13
phase_title: Trees Foundations
sequence: 3
title: Tree Traversal — Inorder, Preorder, Postorder
hints:
  - The three traversals differ only in WHEN you process the current node — before visiting children (pre), between children (in), or after children (post)
  - Inorder traversal of a BST gives sorted output — this is why BSTs are useful for ordered data
---

## Description

Traversing a tree means visiting every node exactly once. Unlike arrays (which have one obvious order — left to right), trees can be traversed in multiple meaningful orders. The three classic **depth-first** traversals differ in **when** they process the current node relative to its children.

### The three orderings

For any node, there are three things to do: process the node (**N**), visit the left subtree (**L**), visit the right subtree (**R**).

| Traversal | Order | Mnemonic |
|-----------|-------|----------|
| **Preorder** | N → L → R | Process **before** children |
| **Inorder** | L → N → R | Process **between** children |
| **Postorder** | L → R → N | Process **after** children |

```
         1
        / \
       2   3
      / \
     4   5

Preorder  (NLR): 1, 2, 4, 5, 3    — "visit node, then go left, then right"
Inorder   (LNR): 4, 2, 5, 1, 3    — "go left first, then visit, then right"
Postorder (LRN): 4, 5, 2, 3, 1    — "go left, go right, then visit"
```

### When to use which

- **Preorder:** Copy a tree, serialize a tree, prefix expression
- **Inorder:** Get sorted order from a BST, infix expression
- **Postorder:** Delete a tree (children before parent), evaluate expression tree, calculate directory sizes (need children's sizes first)

### Recursive vs iterative

All three traversals are naturally recursive — each call handles one node and delegates subtrees. But they can also be done iteratively using an explicit stack, which avoids stack overflow on deep trees.

## Pseudocode

### Recursive traversals

```
FUNCTION preorder(node)
    IF node IS null
        RETURN
    PROCESS node.data          // ← visit FIRST
    CALL preorder(node.left)
    CALL preorder(node.right)

FUNCTION inorder(node)
    IF node IS null
        RETURN
    CALL inorder(node.left)
    PROCESS node.data          // ← visit BETWEEN
    CALL inorder(node.right)

FUNCTION postorder(node)
    IF node IS null
        RETURN
    CALL postorder(node.left)
    CALL postorder(node.right)
    PROCESS node.data          // ← visit LAST
```

### Iterative inorder (using a stack)

```
FUNCTION inorderIterative(root)
    SET stack ← empty stack
    SET current ← root

    WHILE current IS NOT null OR stack IS NOT empty
        // Go as far left as possible
        WHILE current IS NOT null
            PUSH current onto stack
            SET current ← current.left

        // Process the top of stack
        SET current ← POP from stack
        PROCESS current.data

        // Move to right subtree
        SET current ← current.right
```

## JavaScript Implementation

```javascript
// tree-traversals.js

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

// === RECURSIVE TRAVERSALS ===

function preorder(node, result = []) {
    if (node === null) return result;
    result.push(node.data);           // N: process node
    preorder(node.left, result);      // L: go left
    preorder(node.right, result);     // R: go right
    return result;
}

function inorder(node, result = []) {
    if (node === null) return result;
    inorder(node.left, result);       // L: go left
    result.push(node.data);           // N: process node
    inorder(node.right, result);      // R: go right
    return result;
}

function postorder(node, result = []) {
    if (node === null) return result;
    postorder(node.left, result);     // L: go left
    postorder(node.right, result);    // R: go right
    result.push(node.data);           // N: process node
    return result;
}

// === ITERATIVE TRAVERSALS ===

function preorderIterative(root) {
    if (root === null) return [];
    const result = [];
    const stack = [root];

    while (stack.length > 0) {
        const node = stack.pop();
        result.push(node.data);
        // Push right first so left is processed first (LIFO)
        if (node.right) stack.push(node.right);
        if (node.left) stack.push(node.left);
    }
    return result;
}

function inorderIterative(root) {
    const result = [];
    const stack = [];
    let current = root;

    while (current !== null || stack.length > 0) {
        // Go as far left as possible
        while (current !== null) {
            stack.push(current);
            current = current.left;
        }
        // Process top of stack
        current = stack.pop();
        result.push(current.data);
        // Move to right subtree
        current = current.right;
    }
    return result;
}

function postorderIterative(root) {
    if (root === null) return [];
    const result = [];
    const stack = [root];

    while (stack.length > 0) {
        const node = stack.pop();
        result.push(node.data);
        // Push left first, then right (reversed processing)
        if (node.left) stack.push(node.left);
        if (node.right) stack.push(node.right);
    }
    return result.reverse();  // reverse gives postorder
}

// === DEMO 1: All three traversals ===

console.log("=== Tree ===");
//         1
//        / \
//       2   3
//      / \   \
//     4   5   6
//    /
//   7
const root = buildFromArray([1, 2, 3, 4, 5, null, 6, 7]);
printTree(root, "", false);

console.log("\n=== Recursive traversals ===");
console.log(`Preorder  (NLR): [${preorder(root)}]`);
console.log(`Inorder   (LNR): [${inorder(root)}]`);
console.log(`Postorder (LRN): [${postorder(root)}]`);

console.log("\n=== Iterative traversals ===");
console.log(`Preorder  (NLR): [${preorderIterative(root)}]`);
console.log(`Inorder   (LNR): [${inorderIterative(root)}]`);
console.log(`Postorder (LRN): [${postorderIterative(root)}]`);

// === DEMO 2: Step-by-step trace ===

console.log("\n=== Inorder trace (step by step) ===");
function inorderTrace(node, depth = 0) {
    const indent = "  ".repeat(depth);
    if (node === null) {
        console.log(`${indent}→ null (return)`);
        return;
    }
    console.log(`${indent}→ enter node ${node.data}`);
    console.log(`${indent}  go LEFT:`);
    inorderTrace(node.left, depth + 1);
    console.log(`${indent}  ★ VISIT ${node.data}`);
    console.log(`${indent}  go RIGHT:`);
    inorderTrace(node.right, depth + 1);
}

const small = buildFromArray([1, 2, 3, 4, 5]);
console.log("Tree: [1, 2, 3, 4, 5]");
inorderTrace(small);

// === DEMO 3: BST inorder = sorted ===

console.log("\n=== BST inorder gives sorted output ===");
//       8
//      / \
//     3   10
//    / \    \
//   1   6   14
//      / \
//     4   7

const bst = new TreeNode(8);
bst.left = new TreeNode(3);
bst.right = new TreeNode(10);
bst.left.left = new TreeNode(1);
bst.left.right = new TreeNode(6);
bst.right.right = new TreeNode(14);
bst.left.right.left = new TreeNode(4);
bst.left.right.right = new TreeNode(7);

printTree(bst, "", false);
console.log(`Inorder: [${inorder(bst)}]  ← sorted!`);

// === DEMO 4: Expression tree traversals ===

console.log("\n=== Expression tree: (3 + 5) * 2 ===");
const expr = new TreeNode("*");
expr.left = new TreeNode("+");
expr.right = new TreeNode("2");
expr.left.left = new TreeNode("3");
expr.left.right = new TreeNode("5");

printTree(expr, "", false);
console.log(`Preorder  (prefix):  ${preorder(expr).join(" ")}`);
console.log(`Inorder   (infix):   ${inorder(expr).join(" ")}`);
console.log(`Postorder (postfix): ${postorder(expr).join(" ")}`);

// === DEMO 5: Traversal applications ===

console.log("\n=== Applications ===");

// Clone tree using preorder
function cloneTree(node) {
    if (node === null) return null;
    const copy = new TreeNode(node.data);  // process node first
    copy.left = cloneTree(node.left);
    copy.right = cloneTree(node.right);
    return copy;
}

const clone = cloneTree(root);
console.log("Clone (preorder): original and clone have same traversal?",
            preorder(root).join(",") === preorder(clone).join(","));

// Sum using postorder (need children's values first)
function sumTree(node) {
    if (node === null) return 0;
    const leftSum = sumTree(node.left);    // get left sum
    const rightSum = sumTree(node.right);  // get right sum
    return node.data + leftSum + rightSum; // then add self
}
console.log(`Sum of all nodes: ${sumTree(root)}`);

// Path from root to a node (preorder search)
function findPath(node, target, path = []) {
    if (node === null) return false;
    path.push(node.data);
    if (node.data === target) return true;
    if (findPath(node.left, target, path)) return true;
    if (findPath(node.right, target, path)) return true;
    path.pop();  // backtrack
    return false;
}
const path = [];
findPath(root, 7, path);
console.log(`Path from root to 7: [${path}]`);

// Expected output:
// Preorder:  [1, 2, 4, 7, 5, 3, 6]
// Inorder:   [7, 4, 2, 5, 1, 3, 6]
// Postorder: [7, 4, 5, 2, 6, 3, 1]
// BST inorder: [1, 3, 4, 6, 7, 8, 10, 14] (sorted)
// Expression prefix: * + 3 5 2
// Expression infix: 3 + 5 * 2
// Expression postfix: 3 5 + 2 *
```

## C99 Implementation

```c
/* tree-traversals.c */
/* Compile: gcc -std=c99 -Wall tree-traversals.c -o tree-traversals */

#include <stdio.h>
#include <stdlib.h>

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

#define NULL_VAL -999

TreeNode *buildFromArray(int arr[], int len, int index) {
    if (index >= len || arr[index] == NULL_VAL) return NULL;
    TreeNode *node = createNode(arr[index]);
    node->left = buildFromArray(arr, len, 2 * index + 1);
    node->right = buildFromArray(arr, len, 2 * index + 2);
    return node;
}

void printTreeHelper(TreeNode *node, char *prefix, int isLeft) {
    if (node == NULL) return;
    char newPrefix[256];
    if (node->right) {
        snprintf(newPrefix, sizeof(newPrefix), "%s%s", prefix, isLeft ? "│   " : "    ");
        printTreeHelper(node->right, newPrefix, 0);
    }
    printf("%s%s%d\n", prefix, isLeft ? "└── " : "┌── ", node->data);
    if (node->left) {
        snprintf(newPrefix, sizeof(newPrefix), "%s%s", prefix, isLeft ? "    " : "│   ");
        printTreeHelper(node->left, newPrefix, 1);
    }
}

void printTree(TreeNode *root) { printTreeHelper(root, "", 0); }

/* === RECURSIVE TRAVERSALS === */

void preorder(TreeNode *node, int *result, int *idx) {
    if (node == NULL) return;
    result[(*idx)++] = node->data;
    preorder(node->left, result, idx);
    preorder(node->right, result, idx);
}

void inorder(TreeNode *node, int *result, int *idx) {
    if (node == NULL) return;
    inorder(node->left, result, idx);
    result[(*idx)++] = node->data;
    inorder(node->right, result, idx);
}

void postorder(TreeNode *node, int *result, int *idx) {
    if (node == NULL) return;
    postorder(node->left, result, idx);
    postorder(node->right, result, idx);
    result[(*idx)++] = node->data;
}

/* === ITERATIVE INORDER === */

void inorderIterative(TreeNode *root, int *result, int *idx) {
    TreeNode *stack[256];
    int top = -1;
    TreeNode *current = root;

    while (current != NULL || top >= 0) {
        while (current != NULL) {
            stack[++top] = current;
            current = current->left;
        }
        current = stack[top--];
        result[(*idx)++] = current->data;
        current = current->right;
    }
}

/* === ITERATIVE PREORDER === */

void preorderIterative(TreeNode *root, int *result, int *idx) {
    if (root == NULL) return;
    TreeNode *stack[256];
    int top = 0;
    stack[top] = root;

    while (top >= 0) {
        TreeNode *node = stack[top--];
        result[(*idx)++] = node->data;
        if (node->right) stack[++top] = node->right;
        if (node->left) stack[++top] = node->left;
    }
}

void printResult(const char *name, int *arr, int len) {
    printf("%s: [", name);
    for (int i = 0; i < len; i++) {
        printf("%d%s", arr[i], i < len - 1 ? ", " : "");
    }
    printf("]\n");
}

int countNodes(TreeNode *node) {
    if (node == NULL) return 0;
    return 1 + countNodes(node->left) + countNodes(node->right);
}

/* === APPLICATIONS === */

TreeNode *cloneTree(TreeNode *node) {
    if (node == NULL) return NULL;
    TreeNode *copy = createNode(node->data);
    copy->left = cloneTree(node->left);
    copy->right = cloneTree(node->right);
    return copy;
}

int sumTree(TreeNode *node) {
    if (node == NULL) return 0;
    return node->data + sumTree(node->left) + sumTree(node->right);
}

int findPath(TreeNode *node, int target, int *path, int *pathLen) {
    if (node == NULL) return 0;
    path[(*pathLen)++] = node->data;
    if (node->data == target) return 1;
    if (findPath(node->left, target, path, pathLen)) return 1;
    if (findPath(node->right, target, path, pathLen)) return 1;
    (*pathLen)--;  /* backtrack */
    return 0;
}

int main(void) {
    /* Build tree:  1, 2, 3, 4, 5, null, 6, 7 */
    int arr[] = {1, 2, 3, 4, 5, NULL_VAL, 6, 7};
    TreeNode *root = buildFromArray(arr, 8, 0);

    printf("=== Tree ===\n");
    printTree(root);

    int n = countNodes(root);
    int result[32];
    int idx;

    /* === Recursive === */
    printf("\n=== Recursive traversals ===\n");
    idx = 0; preorder(root, result, &idx);
    printResult("Preorder  (NLR)", result, idx);

    idx = 0; inorder(root, result, &idx);
    printResult("Inorder   (LNR)", result, idx);

    idx = 0; postorder(root, result, &idx);
    printResult("Postorder (LRN)", result, idx);

    /* === Iterative === */
    printf("\n=== Iterative traversals ===\n");
    idx = 0; preorderIterative(root, result, &idx);
    printResult("Preorder  (NLR)", result, idx);

    idx = 0; inorderIterative(root, result, &idx);
    printResult("Inorder   (LNR)", result, idx);

    /* === BST inorder === */
    printf("\n=== BST inorder gives sorted output ===\n");
    TreeNode *bst = createNode(8);
    bst->left = createNode(3);
    bst->right = createNode(10);
    bst->left->left = createNode(1);
    bst->left->right = createNode(6);
    bst->right->right = createNode(14);
    bst->left->right->left = createNode(4);
    bst->left->right->right = createNode(7);

    printTree(bst);
    idx = 0; inorder(bst, result, &idx);
    printResult("Inorder", result, idx);
    printf("  ^ sorted!\n");
    freeTree(bst);

    /* === Applications === */
    printf("\n=== Applications ===\n");

    /* Clone */
    TreeNode *clone = cloneTree(root);
    int r1[32], r2[32];
    int i1 = 0, i2 = 0;
    preorder(root, r1, &i1);
    preorder(clone, r2, &i2);
    int match = (i1 == i2);
    for (int i = 0; i < i1 && match; i++) {
        if (r1[i] != r2[i]) match = 0;
    }
    printf("Clone matches original: %s\n", match ? "yes" : "no");
    freeTree(clone);

    /* Sum */
    printf("Sum of all nodes: %d\n", sumTree(root));

    /* Path */
    int path[32];
    int pathLen = 0;
    findPath(root, 7, path, &pathLen);
    printf("Path root to 7: [");
    for (int i = 0; i < pathLen; i++) {
        printf("%d%s", path[i], i < pathLen - 1 ? ", " : "");
    }
    printf("]\n");

    freeTree(root);
    return 0;
}

/* Expected output:
   Preorder:  [1, 2, 4, 7, 5, 3, 6]
   Inorder:   [7, 4, 2, 5, 1, 3, 6]
   Postorder: [7, 4, 5, 2, 6, 3, 1]
   BST inorder sorted
   Clone, sum, path applications
*/
```

## Explanation

### Tracing inorder traversal

```
Tree:    1
        / \
       2   3
      / \
     4   5

inorder(1)
  inorder(2)
    inorder(4)
      inorder(null) → return
      ★ VISIT 4
      inorder(null) → return
    ★ VISIT 2
    inorder(5)
      inorder(null) → return
      ★ VISIT 5
      inorder(null) → return
  ★ VISIT 1
  inorder(3)
    inorder(null) → return
    ★ VISIT 3
    inorder(null) → return

Output: 4, 2, 5, 1, 3
```

The recursion goes as deep left as possible, then processes the node, then goes right. This "left-root-right" pattern is why inorder gives sorted output for BSTs.

### Iterative inorder with a stack

The iterative version simulates the call stack:

```
Stack: []          Current: 1
Push 1, go left    Stack: [1]        Current: 2
Push 2, go left    Stack: [1, 2]     Current: 4
Push 4, go left    Stack: [1, 2, 4]  Current: null

Pop 4, visit 4     Stack: [1, 2]     Current: 4.right = null
Pop 2, visit 2     Stack: [1]        Current: 2.right = 5
Push 5, go left    Stack: [1, 5]     Current: null
Pop 5, visit 5     Stack: [1]        Current: 5.right = null
Pop 1, visit 1     Stack: []         Current: 1.right = 3
Push 3, go left    Stack: [3]        Current: null
Pop 3, visit 3     Stack: []         Current: 3.right = null

Done! Output: 4, 2, 5, 1, 3  ✓
```

### Expression tree and traversal connections

```
Expression: (3 + 5) * 2

Tree:     *
         / \
        +   2
       / \
      3   5

Preorder  → * + 3 5 2  → prefix notation  (Polish notation)
Inorder   → 3 + 5 * 2  → infix notation   (needs parentheses for clarity)
Postorder → 3 5 + 2 *  → postfix notation  (reverse Polish, from Phase 10!)
```

The postfix expression `3 5 + 2 *` is exactly what we evaluated with a stack in Phase 10. The expression tree is the underlying structure that both notations represent.

## Caution

**"Inorder always gives sorted output."** Only for Binary Search Trees. For a general binary tree, inorder gives a left-root-right sequence, but it's not sorted unless the tree satisfies the BST property.

**"The iterative versions are always better."** Recursive versions are clearer and simpler. Use iterative only when recursion depth might cause stack overflow (very deep trees) or when you need explicit control over the traversal.

**"Preorder and postorder are just curiosities."** They're essential. Preorder serializes trees (store/transmit structure), postorder is needed for cleanup (free memory) and bottom-up computations (subtree sizes, expression evaluation).

**"Three traversals uniquely identify a tree."** Not individually — you need at least two (e.g., preorder + inorder) to reconstruct a unique tree. A single traversal is ambiguous.

## Tips

- **Memory trick:** the name tells you when to process the node. **Pre**order = process **pre** (before) children. **Post**order = process **post** (after) children. **In**order = process **in** between children.
- **Inorder + preorder can reconstruct the tree.** Preorder tells you the root (first element), inorder tells you which elements are in the left vs right subtree. This is a classic interview problem.
- **Morris traversal** achieves O(1) space inorder traversal by temporarily modifying tree pointers. Advanced, but worth knowing exists.
- **For the canvas visualization:** animate the recursive calls with a call stack on the side. Highlight the current node and show which phase (L, N, R) the algorithm is in. Color nodes in visit order.
- Next: level-order traversal (BFS on trees) — visiting nodes level by level rather than depth-first.

## Practice Exercises

**Exercise 1 — All three traversals**
Build this tree and print all three traversals (both recursive and iterative):
```
        15
       /  \
      10   20
     / \   / \
    8  12 17  25
```
Verify your iterative results match the recursive results. Implement in both languages.

**Exercise 2 — Reconstruct tree from traversals**
Given preorder `[1, 2, 4, 5, 3, 6]` and inorder `[4, 2, 5, 1, 6, 3]`, reconstruct the tree. The algorithm: preorder[0] is the root (1). Find 1 in inorder — everything left of it (4, 2, 5) is the left subtree, everything right (6, 3) is the right subtree. Recurse. Print the tree and verify with postorder. Implement in both languages.

**Exercise 3 — Iterative postorder without reverse**
The reverse trick (`result.reverse()`) is elegant but uses O(n) extra processing. Implement true iterative postorder using two stacks, or a single stack with a "last visited" pointer. The key idea: only pop a node when both children have been processed. Implement in both languages.
