---
id: level-order-traversal-bfs-on-trees
phase: 13
phase_title: Trees Foundations
sequence: 4
title: Level-Order Traversal (BFS on Trees)
hints:
  - Level-order traversal uses a queue — process all nodes at depth 0, then depth 1, then depth 2, exactly like BFS from Phase 10
  - By tracking where each level ends, you can process nodes level by level — useful for printing, zigzag traversal, and finding maximum width
---

## Description

The three traversals from last tutorial (preorder, inorder, postorder) are all **depth-first** — they dive deep before going wide. **Level-order traversal** goes **breadth-first** — it visits all nodes at depth 0, then depth 1, then depth 2, and so on.

```
         1          Level 0: [1]
        / \
       2   3        Level 1: [2, 3]
      / \   \
     4   5   6      Level 2: [4, 5, 6]
    /
   7                Level 3: [7]

Level-order: 1, 2, 3, 4, 5, 6, 7
```

This is exactly the **BFS** (Breadth-First Search) we previewed in Phase 10 with the maze solver — but now on a tree instead of a grid.

### The algorithm

Use a **queue**:
1. Enqueue the root
2. While the queue isn't empty:
   - Dequeue a node
   - Process it
   - Enqueue its left child (if exists)
   - Enqueue its right child (if exists)

The queue ensures nodes are processed in FIFO order — everything at the current level is processed before anything at the next level.

### Level-by-level grouping

Often you need nodes grouped by level (not just a flat list). The trick: after enqueuing all children of the current level, note the queue's size — that's how many nodes are in the next level.

```
Queue at start of level 0: [1]        → size = 1, process 1 node
Queue at start of level 1: [2, 3]     → size = 2, process 2 nodes
Queue at start of level 2: [4, 5, 6]  → size = 3, process 3 nodes
Queue at start of level 3: [7]        → size = 1, process 1 node
```

## Pseudocode

### Basic level-order

```
FUNCTION levelOrder(root)
    IF root IS null
        RETURN
    SET queue ← empty queue
    ENQUEUE root

    WHILE queue IS NOT empty
        SET node ← DEQUEUE
        PROCESS node.data
        IF node.left IS NOT null
            ENQUEUE node.left
        IF node.right IS NOT null
            ENQUEUE node.right
```

### Level-by-level grouping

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
            APPEND node.data to currentLevel
            IF node.left IS NOT null
                ENQUEUE node.left
            IF node.right IS NOT null
                ENQUEUE node.right
        APPEND currentLevel to result

    RETURN result
```

## JavaScript Implementation

```javascript
// level-order-traversal.js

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

// === BASIC LEVEL-ORDER ===

function levelOrder(root) {
    if (root === null) return [];
    const result = [];
    const queue = [root];

    while (queue.length > 0) {
        const node = queue.shift();
        result.push(node.data);
        if (node.left) queue.push(node.left);
        if (node.right) queue.push(node.right);
    }
    return result;
}

// === LEVEL-BY-LEVEL GROUPING ===

function levelOrderGrouped(root) {
    if (root === null) return [];
    const result = [];
    const queue = [root];

    while (queue.length > 0) {
        const levelSize = queue.length;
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

// === ZIGZAG TRAVERSAL ===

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

        if (!leftToRight) currentLevel.reverse();
        result.push(currentLevel);
        leftToRight = !leftToRight;
    }
    return result;
}

// === RIGHT SIDE VIEW ===

function rightSideView(root) {
    if (root === null) return [];
    const result = [];
    const queue = [root];

    while (queue.length > 0) {
        const levelSize = queue.length;
        for (let i = 0; i < levelSize; i++) {
            const node = queue.shift();
            if (i === levelSize - 1) result.push(node.data);  // last node in level
            if (node.left) queue.push(node.left);
            if (node.right) queue.push(node.right);
        }
    }
    return result;
}

// === MAXIMUM WIDTH ===

function maxWidth(root) {
    if (root === null) return 0;
    let maxW = 0;
    const queue = [root];

    while (queue.length > 0) {
        const levelSize = queue.length;
        if (levelSize > maxW) maxW = levelSize;

        for (let i = 0; i < levelSize; i++) {
            const node = queue.shift();
            if (node.left) queue.push(node.left);
            if (node.right) queue.push(node.right);
        }
    }
    return maxW;
}

// === DEMO 1: Basic level-order ===

console.log("=== Tree ===");
const root = buildFromArray([1, 2, 3, 4, 5, null, 6, 7]);
printTree(root, "", false);

console.log("\n=== Level-order traversal ===");
console.log(`Flat:    [${levelOrder(root)}]`);
console.log(`Grouped: [${levelOrderGrouped(root).map(l => `[${l}]`).join(", ")}]`);

// === DEMO 2: Step-by-step trace ===

console.log("\n=== Level-order trace ===");
function levelOrderTrace(root) {
    const queue = [root];
    let step = 0;
    while (queue.length > 0) {
        const node = queue.shift();
        step++;
        const queueContents = queue.map(n => n.data).join(", ");
        console.log(`  Step ${step}: dequeue ${node.data}, queue = [${queueContents}]`);
        if (node.left) {
            queue.push(node.left);
            console.log(`    enqueue left child ${node.left.data}`);
        }
        if (node.right) {
            queue.push(node.right);
            console.log(`    enqueue right child ${node.right.data}`);
        }
    }
}
const small = buildFromArray([1, 2, 3, 4, 5]);
levelOrderTrace(small);

// === DEMO 3: Zigzag ===

console.log("\n=== Zigzag traversal ===");
const zigTree = buildFromArray([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
printTree(zigTree, "", false);
const zig = zigzagOrder(zigTree);
for (let i = 0; i < zig.length; i++) {
    const dir = i % 2 === 0 ? "→" : "←";
    console.log(`  Level ${i} ${dir}: [${zig[i]}]`);
}

// === DEMO 4: Right side view ===

console.log("\n=== Right side view ===");
console.log(`Right side: [${rightSideView(root)}]`);
console.log("(What you see looking at the tree from the right)");

// === DEMO 5: Maximum width ===

console.log("\n=== Maximum width ===");
console.log(`Max width: ${maxWidth(root)}`);
console.log(`Max width (perfect tree): ${maxWidth(zigTree)}`);

// === DEMO 6: DFS vs BFS comparison ===

console.log("\n=== DFS vs BFS — traversal order ===");
function preorder(node, result = []) {
    if (node === null) return result;
    result.push(node.data);
    preorder(node.left, result);
    preorder(node.right, result);
    return result;
}

const tree = buildFromArray([1, 2, 3, 4, 5, 6, 7]);
console.log("Tree: complete binary tree [1..7]");
console.log(`DFS (preorder):  [${preorder(tree)}]`);
console.log(`BFS (level-order): [${levelOrder(tree)}]`);
console.log("");
console.log("DFS dives deep:  1 → 2 → 4 → 5 → 3 → 6 → 7");
console.log("BFS goes wide:   1 → 2, 3 → 4, 5, 6, 7");

// Expected output:
// Level-order: [1, 2, 3, 4, 5, 6, 7]
// Grouped: [[1], [2, 3], [4, 5, 6], [7]]
// Zigzag: [1], [3, 2], [4, 5, 6, 7], [15, 14, ..., 8]
// Right side view: [1, 3, 6, 7]
// Max width: 3
```

## C99 Implementation

```c
/* level-order-traversal.c */
/* Compile: gcc -std=c99 -Wall level-order-traversal.c -o level-order-traversal */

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

/* === QUEUE === */

typedef struct {
    TreeNode *items[QUEUE_MAX];
    int front, rear;
} Queue;

void qInit(Queue *q) { q->front = q->rear = 0; }
int qEmpty(Queue *q) { return q->front == q->rear; }
int qSize(Queue *q) { return q->rear - q->front; }
void qPush(Queue *q, TreeNode *n) { q->items[q->rear++] = n; }
TreeNode *qPop(Queue *q) { return q->items[q->front++]; }

/* === LEVEL-ORDER FLAT === */

int levelOrder(TreeNode *root, int *result) {
    if (!root) return 0;
    Queue q;
    qInit(&q);
    qPush(&q, root);
    int idx = 0;

    while (!qEmpty(&q)) {
        TreeNode *n = qPop(&q);
        result[idx++] = n->data;
        if (n->left) qPush(&q, n->left);
        if (n->right) qPush(&q, n->right);
    }
    return idx;
}

/* === LEVEL-BY-LEVEL === */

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

/* === RIGHT SIDE VIEW === */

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

/* === MAX WIDTH === */

int maxWidth(TreeNode *root) {
    if (!root) return 0;
    Queue q;
    qInit(&q);
    qPush(&q, root);
    int maxW = 0;

    while (!qEmpty(&q)) {
        int size = qSize(&q);
        if (size > maxW) maxW = size;
        for (int i = 0; i < size; i++) {
            TreeNode *n = qPop(&q);
            if (n->left) qPush(&q, n->left);
            if (n->right) qPush(&q, n->right);
        }
    }
    return maxW;
}

/* === ZIGZAG === */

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

void printResult(const char *name, int *arr, int len) {
    printf("%s: [", name);
    for (int i = 0; i < len; i++)
        printf("%d%s", arr[i], i < len - 1 ? ", " : "");
    printf("]\n");
}

int main(void) {
    /* Tree: 1,2,3,4,5,null,6,7 */
    int arr[] = {1, 2, 3, 4, 5, NULL_VAL, 6, 7};
    TreeNode *root = buildFromArray(arr, 8, 0);

    printf("=== Tree ===\n");
    printTree(root);

    /* Level-order flat */
    printf("\n=== Level-order traversal ===\n");
    int result[64];
    int len = levelOrder(root, result);
    printResult("Flat", result, len);

    /* Grouped */
    printf("Grouped:\n");
    levelOrderGrouped(root);

    /* Trace */
    printf("\n=== Level-order trace ===\n");
    {
        int small[] = {1, 2, 3, 4, 5};
        TreeNode *s = buildFromArray(small, 5, 0);
        Queue q;
        qInit(&q);
        qPush(&q, s);
        int step = 0;
        while (!qEmpty(&q)) {
            TreeNode *n = qPop(&q);
            step++;
            printf("  Step %d: dequeue %d, queue size = %d\n",
                   step, n->data, qSize(&q));
            if (n->left) {
                qPush(&q, n->left);
                printf("    enqueue left %d\n", n->left->data);
            }
            if (n->right) {
                qPush(&q, n->right);
                printf("    enqueue right %d\n", n->right->data);
            }
        }
        freeTree(s);
    }

    /* Zigzag */
    printf("\n=== Zigzag traversal ===\n");
    int perfArr[] = {1,2,3,4,5,6,7,8,9,10,11,12,13,14,15};
    TreeNode *perf = buildFromArray(perfArr, 15, 0);
    zigzagOrder(perf);
    freeTree(perf);

    /* Right side view */
    printf("\n=== Right side view ===\n");
    len = rightSideView(root, result);
    printResult("Right side", result, len);

    /* Max width */
    printf("\n=== Maximum width ===\n");
    printf("Max width: %d\n", maxWidth(root));

    /* DFS vs BFS */
    printf("\n=== DFS vs BFS ===\n");
    printf("DFS dives deep first (uses stack/recursion)\n");
    printf("BFS goes wide first (uses queue)\n");
    printf("Both visit every node exactly once: O(n)\n");

    freeTree(root);
    return 0;
}

/* Expected output:
   Level-order: [1, 2, 3, 4, 5, 6, 7]
   Grouped by level
   Zigzag with alternating direction
   Right side view: last node per level
*/
```

## Explanation

### Why a queue makes BFS work

The queue's FIFO property guarantees that nodes are processed in the order they were discovered:

```
Step 1: queue = [1]           → dequeue 1, enqueue 2, 3
Step 2: queue = [2, 3]        → dequeue 2, enqueue 4, 5
Step 3: queue = [3, 4, 5]     → dequeue 3, enqueue 6
Step 4: queue = [4, 5, 6]     → dequeue 4, enqueue 7
Step 5: queue = [5, 6, 7]     → dequeue 5 (no children)
Step 6: queue = [6, 7]        → dequeue 6 (no children)
Step 7: queue = [7]           → dequeue 7 (no children)
Step 8: queue = []            → done!

Visit order: 1, 2, 3, 4, 5, 6, 7 ✓
```

Compare with a stack (DFS): if we used a stack instead, popping 1 and pushing 2, 3 would process 3 next (LIFO) — depth-first, not breadth-first.

### Level-by-level trick

The key insight: at the start of each level, the queue contains **exactly** the nodes for that level (and nothing else). So `queue.length` at that moment equals the level's node count.

```
Start of level 0: queue = [1]         → levelSize = 1
Start of level 1: queue = [2, 3]     → levelSize = 2
Start of level 2: queue = [4, 5, 6]  → levelSize = 3
Start of level 3: queue = [7]         → levelSize = 1
```

By processing exactly `levelSize` nodes and then starting a new level, we get perfect level grouping.

### DFS vs BFS on trees

| Property | DFS (pre/in/post) | BFS (level-order) |
|----------|-------------------|-------------------|
| Data structure | Stack (or recursion) | Queue |
| Visit order | Deep first | Wide first |
| Memory | O(h) — height of tree | O(w) — max width |
| Best for | Path finding, tree structure | Shortest path, level operations |

For a balanced tree: height h ≈ log n, max width w ≈ n/2. So DFS uses less memory. For a degenerate tree: h ≈ n, w = 1. BFS uses less memory.

## Caution

**"BFS always uses more memory than DFS."** Depends on the tree shape. For a balanced tree with n nodes, BFS needs O(n/2) queue space (widest level), while DFS needs O(log n) stack space. But for a degenerate tree (linked list), BFS uses O(1) and DFS uses O(n).

**"Level-order is always better for finding a node."** If you need the shallowest node matching a condition, BFS finds it first (and you can stop early). But if the node is deep, DFS reaches it faster without processing the entire upper tree.

**"The queue `shift()` operation is O(1)."** In JavaScript, `Array.shift()` is actually O(n) because it reindexes the array. For production code, use a proper queue implementation (linked list or circular buffer). For learning, it doesn't matter.

## Tips

- **BFS = queue, DFS = stack (or recursion).** This pattern extends beyond trees to graphs (Phase 17).
- **Level-order is how binary heaps are stored.** The array representation `[1, 2, 3, 4, 5, 6, 7]` is exactly the level-order traversal of the heap's tree shape.
- **Zigzag traversal** is a popular interview question. The trick is just reversing alternate levels.
- **For the canvas visualization:** show the queue growing and shrinking as nodes are processed. Color each level differently. Animate the BFS wave expanding outward from the root.
- Next: computing tree height, depth, and size — fundamental metrics that drive complexity analysis.

## Practice Exercises

**Exercise 1 — Level averages**
Compute the average value of nodes at each level. For tree `[3, 9, 20, null, null, 15, 7]`, level 0 average = 3.0, level 1 average = 14.5, level 2 average = 11.0. Implement in both languages.

**Exercise 2 — Left side view**
Print the left side view of the tree — the first node visible at each level (mirror of right side view). For the tree `[1, 2, 3, 4, 5, null, 6, 7]`, the left view is `[1, 2, 4, 7]`. Implement in both languages.

**Exercise 3 — Level-order with depth markers**
Modify level-order traversal to output each node with its depth, like `(value, depth)`. Then find all nodes at a specific depth k without BFS — use DFS with a depth counter instead. Compare the two approaches. Implement in both languages.
