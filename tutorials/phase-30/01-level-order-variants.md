---
id: level-order-variants
phase: 30
phase_title: Tree Problem Patterns
sequence: 1
title: "Level-Order Variants — Zigzag, Right View, Depth"
hints:
  - The core pattern is always the same — use a queue and snapshot its size at the start of each level to know how many nodes belong to the current level
  - For zigzag, you still process nodes left-to-right in the queue but reverse the collected values on odd levels
  - Minimum depth is the first level where you encounter a leaf node — BFS guarantees you find the shallowest one first
---

## Description

Back in Phase 10 Tutorial 04, you learned level-order traversal — using a queue to visit every node level by level. That was the basic BFS pattern on trees. Now we are going to see how that same skeleton solves a whole family of problems. The trick is always the same: snapshot the queue size at the start of each level, then process exactly that many nodes before moving on.

Think of it like checking everyone in a waiting room. You count how many people are sitting there right now — say 5. You call exactly 5 people, one at a time. While you do that, new people walk in and sit down. Once you have called all 5, you count again. That count-then-process loop is the heart of every level-order variant.

We will cover four classic problems that all use this pattern:
- **Level Order Traversal** (LeetCode 102) — group nodes by level
- **Zigzag Level Order** (LeetCode 103) — alternate left-to-right and right-to-left
- **Binary Tree Right Side View** (LeetCode 199) — the last node visible at each level
- **Minimum Depth of Binary Tree** (LeetCode 111) — the shallowest leaf

```
Example tree:

         3
        / \
       9   20
          /  \
        15    7

Level 0:  [3]
Level 1:  [9, 20]
Level 2:  [15, 7]

Right Side View: [3, 20, 7]
Zigzag:          [3], [20, 9], [15, 7]
Minimum Depth:   2 (node 9 is a leaf at depth 1, so min depth = 2 levels)
```

Wait — minimum depth needs clarification. **Depth** counts edges from root, so the root is at depth 0. **Minimum depth** as defined by LeetCode 111 is the number of **nodes** along the shortest root-to-leaf path, which equals depth + 1. Node 9 is a leaf at depth 1, so minimum depth = 2 nodes.

## Pseudocode

### Level Order Grouped (LC 102)

```
FUNCTION levelOrderGrouped(root)
    IF root IS null
        RETURN empty list
    SET result ← empty list
    SET queue ← empty queue
    ENQUEUE root

    WHILE queue IS NOT empty
        SET levelSize ← size of queue
        SET currentLevel ← empty list
        FOR i ← 0 TO levelSize - 1
            SET node ← DEQUEUE
            APPEND node.data TO currentLevel
            IF node.left IS NOT null
                ENQUEUE node.left
            IF node.right IS NOT null
                ENQUEUE node.right
        APPEND currentLevel TO result

    RETURN result
```

### Zigzag Level Order (LC 103)

```
FUNCTION zigzagOrder(root)
    IF root IS null
        RETURN empty list
    SET result ← empty list
    SET queue ← empty queue
    SET leftToRight ← true
    ENQUEUE root

    WHILE queue IS NOT empty
        SET levelSize ← size of queue
        SET currentLevel ← empty list
        FOR i ← 0 TO levelSize - 1
            SET node ← DEQUEUE
            APPEND node.data TO currentLevel
            IF node.left IS NOT null
                ENQUEUE node.left
            IF node.right IS NOT null
                ENQUEUE node.right
        IF leftToRight = false
            REVERSE currentLevel
        APPEND currentLevel TO result
        SET leftToRight ← NOT leftToRight

    RETURN result
```

### Right Side View (LC 199)

```
FUNCTION rightSideView(root)
    IF root IS null
        RETURN empty list
    SET result ← empty list
    SET queue ← empty queue
    ENQUEUE root

    WHILE queue IS NOT empty
        SET levelSize ← size of queue
        FOR i ← 0 TO levelSize - 1
            SET node ← DEQUEUE
            IF i = levelSize - 1
                APPEND node.data TO result
            IF node.left IS NOT null
                ENQUEUE node.left
            IF node.right IS NOT null
                ENQUEUE node.right

    RETURN result
```

### Minimum Depth (LC 111)

```
FUNCTION minDepth(root)
    IF root IS null
        RETURN 0
    SET queue ← empty queue
    ENQUEUE root
    SET depth ← 1

    WHILE queue IS NOT empty
        SET levelSize ← size of queue
        FOR i ← 0 TO levelSize - 1
            SET node ← DEQUEUE
            IF node.left IS null AND node.right IS null
                RETURN depth
            IF node.left IS NOT null
                ENQUEUE node.left
            IF node.right IS NOT null
                ENQUEUE node.right
        SET depth ← depth + 1

    RETURN depth
```

## JavaScript Implementation

```javascript
// level-order-variants.js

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

// === LEVEL ORDER GROUPED (LC 102) ===

function levelOrderGrouped(root) {
    if (root === null) return [];
    const result = [];
    const queue = [root];

    while (queue.length > 0) {
        const levelSize = queue.length;  // snapshot before we add children
        const currentLevel = [];

        for (let i = 0; i < levelSize; i++) {
            const node = queue.shift();
            currentLevel.push(node.data);
            if (node.left) queue.push(node.left);
            if (node.right) queue.push(node.right);
        }
        result.push(currentLevel);
    }
    return result;
}

// === ZIGZAG LEVEL ORDER (LC 103) ===

function zigzagOrder(root) {
    if (root === null) return [];
    const result = [];
    const queue = [root];
    let leftToRight = true;

    while (queue.length > 0) {
        const levelSize = queue.length;
        const currentLevel = [];

        for (let i = 0; i < levelSize; i++) {
            const node = queue.shift();
            currentLevel.push(node.data);
            if (node.left) queue.push(node.left);
            if (node.right) queue.push(node.right);
        }

        // Reverse odd levels to get the zigzag effect
        if (!leftToRight) currentLevel.reverse();
        result.push(currentLevel);
        leftToRight = !leftToRight;
    }
    return result;
}

// === RIGHT SIDE VIEW (LC 199) ===

function rightSideView(root) {
    if (root === null) return [];
    const result = [];
    const queue = [root];

    while (queue.length > 0) {
        const levelSize = queue.length;
        for (let i = 0; i < levelSize; i++) {
            const node = queue.shift();
            // The last node in the level is visible from the right
            if (i === levelSize - 1) result.push(node.data);
            if (node.left) queue.push(node.left);
            if (node.right) queue.push(node.right);
        }
    }
    return result;
}

// === MINIMUM DEPTH (LC 111) ===

function minDepth(root) {
    if (root === null) return 0;
    const queue = [root];
    let depth = 1;

    while (queue.length > 0) {
        const levelSize = queue.length;
        for (let i = 0; i < levelSize; i++) {
            const node = queue.shift();
            // A leaf is a node with no children
            if (node.left === null && node.right === null) return depth;
            if (node.left) queue.push(node.left);
            if (node.right) queue.push(node.right);
        }
        depth++;
    }
    return depth;
}

// === DEMO ===

console.log("=== Tree 1 ===");
const root1 = buildFromArray([3, 9, 20, null, null, 15, 7]);
printTree(root1, "", false);

console.log("\nLevel Order Grouped:");
const levels = levelOrderGrouped(root1);
levels.forEach((lv, i) => console.log(`  Level ${i}: [${lv}]`));

console.log("\nZigzag Order:");
const zig = zigzagOrder(root1);
zig.forEach((lv, i) => {
    const dir = i % 2 === 0 ? "->" : "<-";
    console.log(`  Level ${i} ${dir}: [${lv}]`);
});

console.log(`\nRight Side View: [${rightSideView(root1)}]`);
console.log(`Minimum Depth: ${minDepth(root1)}`);

console.log("\n=== Tree 2 (skewed left) ===");
const root2 = buildFromArray([1, 2, null, 3, null, null, null, 4]);
printTree(root2, "", false);
console.log(`Minimum Depth: ${minDepth(root2)}`);
console.log(`Right Side View: [${rightSideView(root2)}]`);

console.log("\n=== Tree 3 (complete) ===");
const root3 = buildFromArray([1, 2, 3, 4, 5, 6, 7]);
printTree(root3, "", false);
console.log("\nZigzag Order:");
zigzagOrder(root3).forEach((lv, i) => {
    const dir = i % 2 === 0 ? "->" : "<-";
    console.log(`  Level ${i} ${dir}: [${lv}]`);
});

// Expected output:
// === Tree 1 ===
// Level Order Grouped:
//   Level 0: [3]
//   Level 1: [9,20]
//   Level 2: [15,7]
// Zigzag Order:
//   Level 0 ->: [3]
//   Level 1 <-: [20,9]
//   Level 2 ->: [15,7]
// Right Side View: [3,20,7]
// Minimum Depth: 2
// === Tree 2 (skewed left) ===
// Minimum Depth: 4
// Right Side View: [1,2,3,4]
// === Tree 3 (complete) ===
// Zigzag:
//   Level 0 ->: [1]
//   Level 1 <-: [3,2]
//   Level 2 ->: [4,5,6,7]
```

## C99 Implementation

```c
/* level-order-variants.c */
/* Compile: gcc -std=c99 -Wall level-order-variants.c -o level-order-variants */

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
#define QUEUE_MAX 512

TreeNode *buildFromArray(int arr[], int len, int i) {
    if (i >= len || arr[i] == NULL_VAL) return NULL;
    TreeNode *n = createNode(arr[i]);
    n->left = buildFromArray(arr, len, 2 * i + 1);
    n->right = buildFromArray(arr, len, 2 * i + 2);
    return n;
}

/* Simple queue backed by an array */
typedef struct {
    TreeNode *items[QUEUE_MAX];
    int front, rear;
} Queue;

void qInit(Queue *q) { q->front = q->rear = 0; }
int qEmpty(Queue *q) { return q->front == q->rear; }
int qSize(Queue *q) { return q->rear - q->front; }
void qPush(Queue *q, TreeNode *n) { q->items[q->rear++] = n; }
TreeNode *qPop(Queue *q) { return q->items[q->front++]; }

/* === LEVEL ORDER GROUPED (LC 102) === */

void levelOrderGrouped(TreeNode *root) {
    if (!root) return;
    Queue q;
    qInit(&q);
    qPush(&q, root);
    int level = 0;

    while (!qEmpty(&q)) {
        int size = qSize(&q);
        printf("  Level %d: [", level);
        for (int i = 0; i < size; i++) {
            TreeNode *n = qPop(&q);
            printf("%d%s", n->data, i < size - 1 ? ", " : "");
            if (n->left) qPush(&q, n->left);
            if (n->right) qPush(&q, n->right);
        }
        printf("]\n");
        level++;
    }
}

/* === ZIGZAG LEVEL ORDER (LC 103) === */

void zigzagOrder(TreeNode *root) {
    if (!root) return;
    Queue q;
    qInit(&q);
    qPush(&q, root);
    int level = 0;

    while (!qEmpty(&q)) {
        int size = qSize(&q);
        int values[QUEUE_MAX];

        for (int i = 0; i < size; i++) {
            TreeNode *n = qPop(&q);
            values[i] = n->data;
            if (n->left) qPush(&q, n->left);
            if (n->right) qPush(&q, n->right);
        }

        const char *dir = (level % 2 == 0) ? "->" : "<-";
        printf("  Level %d %s: [", level, dir);
        if (level % 2 == 0) {
            for (int i = 0; i < size; i++)
                printf("%d%s", values[i], i < size - 1 ? ", " : "");
        } else {
            for (int i = size - 1; i >= 0; i--)
                printf("%d%s", values[i], i > 0 ? ", " : "");
        }
        printf("]\n");
        level++;
    }
}

/* === RIGHT SIDE VIEW (LC 199) === */

int rightSideView(TreeNode *root, int *result) {
    if (!root) return 0;
    Queue q;
    qInit(&q);
    qPush(&q, root);
    int idx = 0;

    while (!qEmpty(&q)) {
        int size = qSize(&q);
        for (int i = 0; i < size; i++) {
            TreeNode *n = qPop(&q);
            if (i == size - 1) result[idx++] = n->data;
            if (n->left) qPush(&q, n->left);
            if (n->right) qPush(&q, n->right);
        }
    }
    return idx;
}

/* === MINIMUM DEPTH (LC 111) === */

int minDepth(TreeNode *root) {
    if (!root) return 0;
    Queue q;
    qInit(&q);
    qPush(&q, root);
    int depth = 1;

    while (!qEmpty(&q)) {
        int size = qSize(&q);
        for (int i = 0; i < size; i++) {
            TreeNode *n = qPop(&q);
            /* Found a leaf — this is the shallowest one */
            if (!n->left && !n->right) return depth;
            if (n->left) qPush(&q, n->left);
            if (n->right) qPush(&q, n->right);
        }
        depth++;
    }
    return depth;
}

void printArray(const char *label, int *arr, int len) {
    printf("%s: [", label);
    for (int i = 0; i < len; i++)
        printf("%d%s", arr[i], i < len - 1 ? ", " : "");
    printf("]\n");
}

int main(void) {
    /* Tree 1:      3
                   / \
                  9   20
                     /  \
                   15    7   */
    int arr1[] = {3, 9, 20, NULL_VAL, NULL_VAL, 15, 7};
    TreeNode *root1 = buildFromArray(arr1, 7, 0);

    printf("=== Tree 1 ===\n");
    printf("Level Order Grouped:\n");
    levelOrderGrouped(root1);

    printf("\nZigzag Order:\n");
    zigzagOrder(root1);

    int result[64];
    int len = rightSideView(root1, result);
    printArray("\nRight Side View", result, len);
    printf("Minimum Depth: %d\n", minDepth(root1));

    /* Tree 2: skewed left  1 -> 2 -> 3 */
    TreeNode *root2 = createNode(1);
    root2->left = createNode(2);
    root2->left->left = createNode(3);

    printf("\n=== Tree 2 (skewed left) ===\n");
    printf("Minimum Depth: %d\n", minDepth(root2));
    len = rightSideView(root2, result);
    printArray("Right Side View", result, len);

    /* Tree 3: complete [1..7] */
    int arr3[] = {1, 2, 3, 4, 5, 6, 7};
    TreeNode *root3 = buildFromArray(arr3, 7, 0);

    printf("\n=== Tree 3 (complete) ===\n");
    printf("Zigzag Order:\n");
    zigzagOrder(root3);

    freeTree(root1);
    freeTree(root2);
    freeTree(root3);
    return 0;
}

/* Expected output:
   === Tree 1 ===
   Level Order Grouped:
     Level 0: [3]
     Level 1: [9, 20]
     Level 2: [15, 7]
   Zigzag Order:
     Level 0 ->: [3]
     Level 1 <-: [20, 9]
     Level 2 ->: [15, 7]
   Right Side View: [3, 20, 7]
   Minimum Depth: 2
   === Tree 2 (skewed left) ===
   Minimum Depth: 3
   Right Side View: [1, 2, 3]
   === Tree 3 (complete) ===
   Zigzag Order:
     Level 0 ->: [1]
     Level 1 <-: [3, 2]
     Level 2 ->: [4, 5, 6, 7]
*/
```

## Explanation

### The universal level-order skeleton

Every problem in this tutorial uses the exact same skeleton:

```
queue ← [root]
WHILE queue not empty
    levelSize ← queue.length    ← snapshot BEFORE processing
    FOR i ← 0 TO levelSize - 1
        node ← dequeue
        ... do something with node ...
        enqueue children
```

The magic is in the "do something" part. That one line changes for each problem:

| Problem | What changes |
|---------|-------------|
| Level Order (102) | Collect node into `currentLevel` list |
| Zigzag (103) | Same, then reverse odd-numbered levels |
| Right Side View (199) | Only keep node when `i = levelSize - 1` |
| Minimum Depth (111) | Return immediately when node is a leaf |

### Why minimum depth uses BFS, not DFS

BFS visits nodes level by level, shallowest first. The first leaf we encounter is guaranteed to be at the minimum depth. We can return immediately without exploring the rest of the tree.

```
         1
        / \
       2   3        BFS finds leaf 3 at depth 1 and stops.
      / \            DFS would explore 2 -> 4 -> 5 first,
     4   5           then backtrack to find 3.
```

With DFS, you would have to explore the entire tree and track the minimum leaf depth. BFS gives you an early exit.

### Time and space complexity

All four algorithms visit every node at most once, so time is **O(n)** where n is the number of nodes.

Space is **O(w)** where w is the maximum width of the tree. For a balanced tree, the bottom level has roughly n/2 nodes, so space is O(n). For a skewed tree, width is 1, so space is O(1) for the queue.

### Tracing zigzag on the complete tree

```
         1              Level 0 ->: [1]
        / \
       2   3            Level 1 <-: [3, 2]  (reversed)
      / \ / \
     4  5 6  7          Level 2 ->: [4, 5, 6, 7]
```

The queue always processes left-to-right. We collect `[2, 3]` at level 1, then reverse it to `[3, 2]`. This is simpler and less error-prone than trying to enqueue children in alternating orders.

## Caution

**Confusing depth with minimum depth.** LeetCode 111 defines minimum depth as the number of nodes on the shortest root-to-leaf path, not the number of edges. A single root node with no children has minimum depth 1, not 0.

**Forgetting that a node with one child is NOT a leaf.** If a node has a left child but no right child, it is not a leaf. The path must continue down to an actual leaf. This is the most common bug in minimum depth solutions — people return 1 for the root when only one subtree exists.

**Using `queue.shift()` in JavaScript for large trees.** `Array.shift()` is O(n) because it re-indexes the array. For competitive programming, this usually does not matter. For production code, implement a proper queue with a linked list or use an index pointer.

**Reversing the queue order instead of the output for zigzag.** Some people try to enqueue children in reverse order on alternate levels. This breaks because the queue mixes nodes from different levels. Always enqueue left-then-right and reverse the collected output instead.

## Tips

- **Recognize the pattern.** If a problem says "each level", "level by level", "depth", or "layer", it is almost certainly a level-order BFS problem.
- **Left side view** is the mirror of right side view — just check `i === 0` instead of `i === levelSize - 1`.
- **Level order bottom up** (LC 107) uses the same algorithm but reverses the final result list.
- **Maximum depth** can be found with BFS too — just count levels — but DFS with `return 1 + max(height(left), height(right))` is simpler.
- You already know this pattern from Phase 10. The skill here is recognizing that these "different" problems all share the same skeleton. Pattern recognition is half of solving tree problems.

## Practice Exercises

**Exercise 1 — Level Order Bottom Up (LC 107)**
Return the level order traversal of a tree from bottom to top. For tree `[3, 9, 20, null, null, 15, 7]`, return `[[15, 7], [9, 20], [3]]`. Use the standard level-order algorithm and reverse the result at the end. Implement in both JavaScript and C99.

**Exercise 2 — Find Largest Value in Each Tree Row (LC 515)**
For each level, find the maximum value. For tree `[1, 3, 2, 5, 3, null, 9]`, return `[1, 3, 9]`. Track the maximum during the level-processing loop. Implement in both languages.

**Exercise 3 — Average of Levels (LC 637) + Even-Odd Tree (LC 1609)**
First, compute the average value at each level. Then solve the harder problem: a binary tree is "even-odd" if at even-indexed levels all values are odd and strictly increasing left-to-right, and at odd-indexed levels all values are even and strictly decreasing. Return true or false. Both are level-order variants — you just change what you track per level. Implement in both languages.
