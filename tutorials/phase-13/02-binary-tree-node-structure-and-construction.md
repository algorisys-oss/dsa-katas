---
id: binary-tree-node-structure-and-construction
phase: 13
phase_title: Trees Foundations
sequence: 2
title: Binary Tree — Node Structure and Construction
hints:
  - A binary tree node has three fields — data, left pointer, right pointer — similar to a doubly linked list node but branching instead of sequential
  - Trees can be built from arrays (level-order), from traversal sequences, or by manual linking — each approach has different use cases
---

## Description

Now that we understand tree terminology, let's build binary trees in code. A **binary tree** restricts each node to at most two children: **left** and **right**. This simplicity makes binary trees the workhorse of computer science.

### Node structure

A binary tree node is similar to a linked list node, but with two pointers instead of one:

```
Linked list node:       Binary tree node:
┌──────┬──────┐         ┌──────┬──────┬───────┐
│ data │ next │         │ left │ data │ right │
└──────┴──────┘         └──────┴──────┴───────┘
                            ↓           ↓
                         left child   right child
```

### Building trees from arrays

A common way to represent binary trees is as an array in **level order** (breadth-first). For a node at index `i`:
- Left child is at index `2i + 1`
- Right child is at index `2i + 2`
- Parent is at index `(i - 1) / 2`

```
Array: [1, 2, 3, 4, 5, null, 6]

Index:  0  1  2  3  4   5    6

Tree:       1          (index 0)
           / \
          2   3        (indices 1, 2)
         / \   \
        4   5   6      (indices 3, 4, 6; index 5 is null)
```

This representation is compact and is used by heaps (Phase 15). The `null` entries mark absent children.

### Building trees from user input

In practice, trees are often built by:
1. **Inserting nodes one by one** (BSTs — Phase 14)
2. **Parsing structured data** (JSON, XML, HTML → tree)
3. **Level-order array** (compact representation)
4. **Recursive construction** (from sorted arrays, from traversal sequences)

## Pseudocode

### Build tree from level-order array

```
FUNCTION buildFromArray(array, index)
    IF index ≥ length(array) OR array[index] IS null
        RETURN null
    SET node ← createNode(array[index])
    SET node.left ← buildFromArray(array, 2 * index + 1)
    SET node.right ← buildFromArray(array, 2 * index + 2)
    RETURN node
```

### Insert in level order (fill left to right)

```
FUNCTION insertLevelOrder(root, value)
    SET newNode ← createNode(value)
    IF root IS null
        RETURN newNode

    SET queue ← empty queue
    ENQUEUE root into queue

    WHILE queue IS NOT empty
        SET current ← DEQUEUE from queue
        IF current.left IS null
            SET current.left ← newNode
            RETURN root
        ELSE
            ENQUEUE current.left
        IF current.right IS null
            SET current.right ← newNode
            RETURN root
        ELSE
            ENQUEUE current.right
```

### Tree to array (level-order)

```
FUNCTION treeToArray(root)
    IF root IS null
        RETURN empty array
    SET result ← empty list
    SET queue ← empty queue
    ENQUEUE root
    WHILE queue IS NOT empty
        SET node ← DEQUEUE
        IF node IS NOT null
            APPEND node.data to result
            ENQUEUE node.left
            ENQUEUE node.right
        ELSE
            APPEND null to result
    // Trim trailing nulls
    RETURN result
```

## JavaScript Implementation

```javascript
// binary-tree-construction.js

class TreeNode {
    constructor(data) {
        this.data = data;
        this.left = null;
        this.right = null;
    }
}

// === BUILD FROM LEVEL-ORDER ARRAY ===

function buildFromArray(arr, index = 0) {
    if (index >= arr.length || arr[index] === null) return null;
    const node = new TreeNode(arr[index]);
    node.left = buildFromArray(arr, 2 * index + 1);
    node.right = buildFromArray(arr, 2 * index + 2);
    return node;
}

// === TREE TO ARRAY (level-order) ===

function treeToArray(root) {
    if (root === null) return [];
    const result = [];
    const queue = [root];

    while (queue.length > 0) {
        const node = queue.shift();
        if (node !== null) {
            result.push(node.data);
            queue.push(node.left);
            queue.push(node.right);
        } else {
            result.push(null);
        }
    }

    // Trim trailing nulls
    while (result.length > 0 && result[result.length - 1] === null) {
        result.pop();
    }
    return result;
}

// === INSERT IN LEVEL ORDER ===

function insertLevelOrder(root, value) {
    const newNode = new TreeNode(value);
    if (root === null) return newNode;

    const queue = [root];
    while (queue.length > 0) {
        const current = queue.shift();
        if (current.left === null) {
            current.left = newNode;
            return root;
        }
        queue.push(current.left);

        if (current.right === null) {
            current.right = newNode;
            return root;
        }
        queue.push(current.right);
    }
    return root;
}

// === PRINT TREE ===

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

function height(node) {
    if (node === null) return -1;
    return 1 + Math.max(height(node.left), height(node.right));
}

function countNodes(node) {
    if (node === null) return 0;
    return 1 + countNodes(node.left) + countNodes(node.right);
}

// === DEMO 1: Build from array ===

console.log("=== Build from level-order array ===");
const arr1 = [1, 2, 3, 4, 5, null, 6, null, null, 7];
console.log(`Array: [${arr1.map(v => v === null ? "null" : v).join(", ")}]`);

const tree1 = buildFromArray(arr1);
console.log("Tree:");
printTree(tree1, "", false);

// === DEMO 2: Convert back to array ===

console.log("\n=== Tree back to array ===");
const backToArray = treeToArray(tree1);
console.log(`Array: [${backToArray.map(v => v === null ? "null" : v).join(", ")}]`);

// === DEMO 3: Build by level-order insertion ===

console.log("\n=== Build by inserting values 1-10 (level order) ===");
let tree2 = null;
for (let i = 1; i <= 10; i++) {
    tree2 = insertLevelOrder(tree2, i);
}
printTree(tree2, "", false);
console.log(`Nodes: ${countNodes(tree2)}, Height: ${height(tree2)}`);

// === DEMO 4: Manual construction ===

console.log("\n=== Manual construction — expression tree ===");
// Represents: (3 + 5) * (2 - 1)
//       *
//      / \
//     +   -
//    / \ / \
//   3  5 2  1

const expr = new TreeNode("*");
expr.left = new TreeNode("+");
expr.right = new TreeNode("-");
expr.left.left = new TreeNode("3");
expr.left.right = new TreeNode("5");
expr.right.left = new TreeNode("2");
expr.right.right = new TreeNode("1");

printTree(expr, "", false);

// Evaluate expression tree
function evaluate(node) {
    if (node.left === null && node.right === null) {
        return parseInt(node.data);  // leaf = number
    }
    const left = evaluate(node.left);
    const right = evaluate(node.right);
    switch (node.data) {
        case "+": return left + right;
        case "-": return left - right;
        case "*": return left * right;
        case "/": return left / right;
    }
}
console.log(`Evaluates to: (3+5)*(2-1) = ${evaluate(expr)}`);

// === DEMO 5: Array index relationships ===

console.log("\n=== Array index relationships ===");
console.log("For node at index i:");
console.log("  Left child:  2i + 1");
console.log("  Right child: 2i + 2");
console.log("  Parent:      floor((i - 1) / 2)");
console.log("");
const demoArr = [10, 20, 30, 40, 50, 60, 70];
for (let i = 0; i < demoArr.length; i++) {
    const left = 2 * i + 1 < demoArr.length ? demoArr[2 * i + 1] : "none";
    const right = 2 * i + 2 < demoArr.length ? demoArr[2 * i + 2] : "none";
    const parent = i > 0 ? demoArr[Math.floor((i - 1) / 2)] : "none (root)";
    console.log(`  index ${i} (val=${demoArr[i]}): left=${left}, right=${right}, parent=${parent}`);
}

// === DEMO 6: Different tree shapes from same values ===

console.log("\n=== Same values, different shapes ===");

// Complete binary tree
const complete = buildFromArray([5, 3, 7, 1, 4, 6, 8]);
console.log("Complete (balanced):");
printTree(complete, "", false);
console.log(`  Height: ${height(complete)}`);

// Left-skewed
const leftSkew = new TreeNode(1);
leftSkew.left = new TreeNode(3);
leftSkew.left.left = new TreeNode(4);
leftSkew.left.left.left = new TreeNode(5);

console.log("\nLeft-skewed (degenerate):");
printTree(leftSkew, "", false);
console.log(`  Height: ${height(leftSkew)}`);

// Expected output:
// Build from array: tree with 7 nodes
// Back to array: same array
// Level-order insertion: complete binary tree 1-10
// Expression tree: evaluates to 8
// Index relationships for array representation
// Complete tree height 2 vs degenerate height 3
```

## C99 Implementation

```c
/* binary-tree-construction.c */
/* Compile: gcc -std=c99 -Wall binary-tree-construction.c -o binary-tree-construction */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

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

/* === BUILD FROM ARRAY === */
/* Using -1 as null marker */

#define NULL_VAL -1

TreeNode *buildFromArray(int arr[], int len, int index) {
    if (index >= len || arr[index] == NULL_VAL) return NULL;
    TreeNode *node = createNode(arr[index]);
    node->left = buildFromArray(arr, len, 2 * index + 1);
    node->right = buildFromArray(arr, len, 2 * index + 2);
    return node;
}

/* === QUEUE FOR LEVEL-ORDER OPERATIONS === */

#define QUEUE_MAX 256

typedef struct {
    TreeNode *items[QUEUE_MAX];
    int front, rear;
} Queue;

void queueInit(Queue *q) { q->front = 0; q->rear = 0; }
int queueEmpty(Queue *q) { return q->front == q->rear; }
void enqueue(Queue *q, TreeNode *node) { q->items[q->rear++] = node; }
TreeNode *dequeue(Queue *q) { return q->items[q->front++]; }

/* === INSERT LEVEL ORDER === */

TreeNode *insertLevelOrder(TreeNode *root, int value) {
    TreeNode *newNode = createNode(value);
    if (root == NULL) return newNode;

    Queue q;
    queueInit(&q);
    enqueue(&q, root);

    while (!queueEmpty(&q)) {
        TreeNode *current = dequeue(&q);
        if (current->left == NULL) {
            current->left = newNode;
            return root;
        }
        enqueue(&q, current->left);

        if (current->right == NULL) {
            current->right = newNode;
            return root;
        }
        enqueue(&q, current->right);
    }
    return root;
}

/* === TREE TO ARRAY === */

int treeToArray(TreeNode *root, int *arr, int maxLen) {
    if (root == NULL) return 0;

    Queue q;
    queueInit(&q);
    enqueue(&q, root);
    int len = 0;

    /* We need to handle NULLs carefully */
    /* Use a separate approach: track with sentinel */
    TreeNode sentinel;  /* dummy for null children */
    sentinel.data = NULL_VAL;
    sentinel.left = NULL;
    sentinel.right = NULL;

    while (!queueEmpty(&q) && len < maxLen) {
        TreeNode *node = dequeue(&q);
        if (node->data == NULL_VAL) {
            arr[len++] = NULL_VAL;
        } else {
            arr[len++] = node->data;
            enqueue(&q, node->left ? node->left : &sentinel);
            enqueue(&q, node->right ? node->right : &sentinel);
        }
    }

    /* Trim trailing NULL_VALs */
    while (len > 0 && arr[len - 1] == NULL_VAL) len--;
    return len;
}

/* === PRINT TREE === */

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

int height(TreeNode *node) {
    if (node == NULL) return -1;
    int lh = height(node->left);
    int rh = height(node->right);
    return 1 + (lh > rh ? lh : rh);
}

int countNodes(TreeNode *node) {
    if (node == NULL) return 0;
    return 1 + countNodes(node->left) + countNodes(node->right);
}

int main(void) {
    /* === Build from array === */
    printf("=== Build from level-order array ===\n");
    int arr1[] = {1, 2, 3, 4, 5, NULL_VAL, 6};
    int len1 = 7;

    printf("Array: [");
    for (int i = 0; i < len1; i++) {
        if (arr1[i] == NULL_VAL) printf("null");
        else printf("%d", arr1[i]);
        if (i < len1 - 1) printf(", ");
    }
    printf("]\n");

    TreeNode *tree1 = buildFromArray(arr1, len1, 0);
    printf("Tree:\n");
    printTree(tree1);

    /* === Back to array === */
    printf("\n=== Tree back to array ===\n");
    int backArr[32];
    int backLen = treeToArray(tree1, backArr, 32);
    printf("Array: [");
    for (int i = 0; i < backLen; i++) {
        if (backArr[i] == NULL_VAL) printf("null");
        else printf("%d", backArr[i]);
        if (i < backLen - 1) printf(", ");
    }
    printf("]\n");
    freeTree(tree1);

    /* === Level-order insertion === */
    printf("\n=== Build by inserting 1-10 (level order) ===\n");
    TreeNode *tree2 = NULL;
    for (int i = 1; i <= 10; i++) {
        tree2 = insertLevelOrder(tree2, i);
    }
    printTree(tree2);
    printf("Nodes: %d, Height: %d\n", countNodes(tree2), height(tree2));
    freeTree(tree2);

    /* === Array index relationships === */
    printf("\n=== Array index relationships ===\n");
    printf("For node at index i:\n");
    printf("  Left child:  2i + 1\n");
    printf("  Right child: 2i + 2\n");
    printf("  Parent:      (i - 1) / 2\n\n");

    int demo[] = {10, 20, 30, 40, 50, 60, 70};
    int demoLen = 7;
    for (int i = 0; i < demoLen; i++) {
        int leftIdx = 2 * i + 1;
        int rightIdx = 2 * i + 2;
        printf("  index %d (val=%d): left=", i, demo[i]);
        if (leftIdx < demoLen) printf("%d", demo[leftIdx]);
        else printf("none");
        printf(", right=");
        if (rightIdx < demoLen) printf("%d", demo[rightIdx]);
        else printf("none");
        printf(", parent=");
        if (i > 0) printf("%d", demo[(i - 1) / 2]);
        else printf("none (root)");
        printf("\n");
    }

    /* === Different shapes === */
    printf("\n=== Same values, different shapes ===\n");
    int completeArr[] = {5, 3, 7, 1, 4, 6, 8};
    TreeNode *complete = buildFromArray(completeArr, 7, 0);
    printf("Complete (balanced):\n");
    printTree(complete);
    printf("  Height: %d\n", height(complete));
    freeTree(complete);

    /* Left-skewed */
    TreeNode *skew = createNode(1);
    skew->left = createNode(3);
    skew->left->left = createNode(4);
    skew->left->left->left = createNode(5);
    printf("\nLeft-skewed (degenerate):\n");
    printTree(skew);
    printf("  Height: %d\n", height(skew));
    freeTree(skew);

    return 0;
}

/* Expected output:
   Build from array: tree structure
   Back to array: same values
   Level-order insertion: complete binary tree
   Index relationships for heap-style arrays
   Balanced vs degenerate tree comparison
*/
```

## Explanation

### Array-to-tree mapping

The level-order array maps naturally to tree positions:

```
Array:  [A, B, C, D, E, F, G]
Index:   0  1  2  3  4  5  6

Tree:         A (0)
            /     \
          B (1)    C (2)
         / \      / \
       D(3) E(4) F(5) G(6)

For index i:
  Left child:  2i + 1   (e.g., node B at 1 → left child D at 3)
  Right child: 2i + 2   (e.g., node B at 1 → right child E at 4)
  Parent:      (i-1)/2  (e.g., node E at 4 → parent B at (4-1)/2 = 1)
```

This formula works because each level has 2× the nodes of the previous level, so the children of level k occupy the first 2^(k+1) positions of level k+1.

### Level-order insertion

To keep a tree **complete** (filled left to right, level by level), we use a queue-based approach:

```
Insert 1: root = 1
Insert 2: BFS finds 1.left is empty → 1.left = 2
Insert 3: BFS finds 1.left exists, 1.right is empty → 1.right = 3
Insert 4: BFS finds 1 full, moves to 2, 2.left is empty → 2.left = 4
Insert 5: BFS finds 1 full, 2.left exists, 2.right is empty → 2.right = 5

       1
      / \
     2   3
    / \
   4   5
```

This builds a complete binary tree — exactly the shape we need for heaps.

### Expression trees

Expression trees represent mathematical expressions:
- **Leaves** are numbers (operands)
- **Internal nodes** are operators (+, -, *, /)
- Evaluation is naturally recursive: evaluate left subtree, evaluate right subtree, apply operator

```
       *
      / \
     +   -        evaluate(+) = 3 + 5 = 8
    / \ / \        evaluate(-) = 2 - 1 = 1
   3  5 2  1       evaluate(*) = 8 * 1 = 8
```

Compilers use similar trees (Abstract Syntax Trees) to represent program structure.

### Memory layout: array vs pointers

```
Array representation:        Pointer representation:
[1, 2, 3, 4, 5, _, 6]      ┌───┐
                              │ 1 │
Pros:                        ┌┴─┬─┴┐
- No pointer overhead        │ 2│  │ 3│
- Cache-friendly             └┬─┘  └──┬┘
- O(1) parent access          ...     ...

Cons:                        Pros:
- Wastes space if sparse     - No wasted space
- Hard to insert/delete      - Easy insert/delete
- Fixed size (or resize)     - Dynamic size
```

Heaps use arrays (complete trees, no wasted space). BSTs use pointers (frequent inserts/deletes, not necessarily complete).

## Caution

**"The array representation works for all trees."** It works best for **complete** trees. A degenerate tree (linked list shape) of n nodes wastes O(2^n) array space — most entries would be null.

**"Level-order insertion creates a BST."** No — level-order insertion creates a **complete** binary tree with no ordering guarantee. BST insertion follows the left < parent < right rule, which we'll learn in Phase 14.

**"`null` and `-1` are interchangeable as null markers."** Be careful. In C, using -1 as a null marker means you can't store the value -1 in your tree. Consider using a separate boolean array or a different sentinel value for your specific data range.

## Tips

- **The array representation is critical for heaps** (Phase 15). Heaps are always complete binary trees, so no space is wasted.
- **Expression tree evaluation** is the same pattern as the Shunting-Yard algorithm output — they're different views of the same structure.
- **For the canvas visualization:** show the array-to-tree mapping with arrows connecting array indices to tree nodes. Animate level-order insertion — show the BFS queue finding the first empty slot.
- Next: traversing trees — the three classic orderings (inorder, preorder, postorder) that let you visit every node.

## Practice Exercises

**Exercise 1 — Build and verify round-trip**
Build a tree from the array `[10, 20, 30, 40, 50, 60, 70, 80]`. Print the tree. Convert it back to an array. Verify the arrays match. How many nodes are at each level? Implement in both languages.

**Exercise 2 — Mirror a tree**
Write a function `mirror(node)` that swaps the left and right children of every node (recursively). Build the tree `[1, 2, 3, 4, 5]`, mirror it, and print both the original and mirrored tree. What does the mirrored tree's array look like? Implement in both languages.

**Exercise 3 — Expression tree evaluator**
Build an expression tree for `(4 + 2) * (7 - 3)`. Evaluate it recursively. Then modify the tree to represent `(4 + 2) * (7 - 3) + 1` by making the original tree the left child of a new `+` root with right child `1`. Evaluate again. Implement in both languages (use strings for node data).
