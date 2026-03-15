---
id: bst-search-and-insert
phase: 11
phase_title: Binary Search Trees
sequence: 2
title: BST Search and Insert
hints:
  - BST insert always creates a new leaf — walk down the tree using the BST property until you find a null spot, then attach the new node there
  - The shape of the BST depends entirely on insertion order — inserting sorted data creates a degenerate tree (linked list)
---

## Description

Now let's build BSTs dynamically. Instead of constructing them by hand, we'll insert values one at a time. Each insertion follows the BST property to find the right spot and adds a new leaf node.

### Insert algorithm

To insert a value:
1. Start at the root
2. If the value is less than the current node, go left
3. If the value is greater, go right
4. When you reach a null position — that's where the new node goes

```
Insert 5 into:     Insert 5:          Result:
      8               8                  8
     / \              / \                / \
    3   10           3   10             3   10
   /               / \                / \
  1               1   ?              1   5
                      ↑
                  3 < 5, go right
                  null → insert here!
```

New nodes are **always** leaves. No existing node moves or changes. This is why BST insertion is O(h) — you just walk from root to a leaf position.

### Insertion order determines shape

The same set of values produces wildly different trees depending on insertion order:

```
Insert [4, 2, 6, 1, 3, 5, 7]:     Insert [1, 2, 3, 4, 5, 6, 7]:
        4                          1
       / \                          \
      2   6                          2
     / \ / \                          \
    1  3 5  7                          3
                                        \
   Height: 2                             4
   Balanced!                              \
                                           5
                                            \
                                             6
                                              \
                                               7
                                        Height: 6
                                        Degenerate!
```

Random insertion order tends to produce roughly balanced trees (height ≈ 1.39 log₂ n). Sorted insertion always produces the worst case.

## Pseudocode

### Recursive insert

```
FUNCTION insert(node, value)
    IF node IS null
        RETURN createNode(value)      // found the spot!
    IF value < node.data
        SET node.left ← insert(node.left, value)
    ELSE IF value > node.data
        SET node.right ← insert(node.right, value)
    // if value = node.data, duplicate — do nothing
    RETURN node
```

### Iterative insert

```
FUNCTION insertIterative(root, value)
    SET newNode ← createNode(value)
    IF root IS null
        RETURN newNode

    SET current ← root
    WHILE true
        IF value < current.data
            IF current.left IS null
                SET current.left ← newNode
                RETURN root
            SET current ← current.left
        ELSE IF value > current.data
            IF current.right IS null
                SET current.right ← newNode
                RETURN root
            SET current ← current.right
        ELSE
            RETURN root    // duplicate, do nothing
```

### Build BST from array

```
FUNCTION buildBST(values)
    SET root ← null
    FOR each value IN values
        SET root ← insert(root, value)
    RETURN root
```

## JavaScript Implementation

```javascript
// bst-search-insert.js

class TreeNode {
    constructor(data) {
        this.data = data;
        this.left = null;
        this.right = null;
    }
}

function printTree(node, prefix = "", isLeft = true) {
    if (node === null) return;
    if (node.right) printTree(node.right, prefix + (isLeft ? "│   " : "    "), false);
    console.log(prefix + (isLeft ? "└── " : "┌── ") + node.data);
    if (node.left) printTree(node.left, prefix + (isLeft ? "    " : "│   "), true);
}

function height(node) {
    if (node === null) return -1;
    return 1 + Math.max(height(node.left), height(node.right));
}

function countNodes(node) {
    if (node === null) return 0;
    return 1 + countNodes(node.left) + countNodes(node.right);
}

function inorder(node, result = []) {
    if (node === null) return result;
    inorder(node.left, result);
    result.push(node.data);
    inorder(node.right, result);
    return result;
}

// === RECURSIVE INSERT ===

function insert(node, value) {
    if (node === null) return new TreeNode(value);
    if (value < node.data) {
        node.left = insert(node.left, value);
    } else if (value > node.data) {
        node.right = insert(node.right, value);
    }
    // duplicate: do nothing
    return node;
}

// === ITERATIVE INSERT ===

function insertIterative(root, value) {
    const newNode = new TreeNode(value);
    if (root === null) return newNode;

    let current = root;
    while (true) {
        if (value < current.data) {
            if (current.left === null) { current.left = newNode; return root; }
            current = current.left;
        } else if (value > current.data) {
            if (current.right === null) { current.right = newNode; return root; }
            current = current.right;
        } else {
            return root;  // duplicate
        }
    }
}

// === SEARCH ===

function search(node, target) {
    while (node !== null) {
        if (target === node.data) return node;
        if (target < node.data) node = node.left;
        else node = node.right;
    }
    return null;
}

// === BUILD BST FROM ARRAY ===

function buildBST(values) {
    let root = null;
    for (const v of values) {
        root = insert(root, v);
    }
    return root;
}

// === DEMO 1: Insert step by step ===

console.log("=== Building BST by inserting [8, 3, 10, 1, 6, 14, 4, 7] ===");
const values = [8, 3, 10, 1, 6, 14, 4, 7];
let root = null;

for (const v of values) {
    root = insert(root, v);
    console.log(`\nAfter insert(${v}):`);
    printTree(root, "", false);
}

console.log(`\nInorder (sorted): [${inorder(root)}]`);
console.log(`Height: ${height(root)}, Nodes: ${countNodes(root)}`);

// === DEMO 2: Insert trace ===

console.log("\n=== Insert trace: inserting 5 ===");
function insertTrace(node, value, path = []) {
    if (node === null) {
        console.log(`  Path: [${path}] → insert ${value} here (new leaf)`);
        return new TreeNode(value);
    }
    path.push(node.data);
    if (value < node.data) {
        console.log(`  At ${node.data}: ${value} < ${node.data} → go LEFT`);
        node.left = insertTrace(node.left, value, path);
    } else if (value > node.data) {
        console.log(`  At ${node.data}: ${value} > ${node.data} → go RIGHT`);
        node.right = insertTrace(node.right, value, path);
    } else {
        console.log(`  At ${node.data}: duplicate! Skipping.`);
    }
    return node;
}
insertTrace(root, 5);

console.log("\nAfter insert(5):");
printTree(root, "", false);
console.log(`Inorder: [${inorder(root)}]`);

// === DEMO 3: Insertion order matters ===

console.log("\n=== Insertion order determines shape ===");

const balanced = buildBST([4, 2, 6, 1, 3, 5, 7]);
console.log("Insert [4, 2, 6, 1, 3, 5, 7] (balanced root first):");
printTree(balanced, "", false);
console.log(`  Height: ${height(balanced)}`);

const degenerate = buildBST([1, 2, 3, 4, 5, 6, 7]);
console.log("\nInsert [1, 2, 3, 4, 5, 6, 7] (sorted — degenerate!):");
printTree(degenerate, "", false);
console.log(`  Height: ${height(degenerate)}`);

const reversed = buildBST([7, 6, 5, 4, 3, 2, 1]);
console.log("\nInsert [7, 6, 5, 4, 3, 2, 1] (reverse sorted — degenerate!):");
printTree(reversed, "", false);
console.log(`  Height: ${height(reversed)}`);

// === DEMO 4: Search after building ===

console.log("\n=== Search in BST ===");
const bst = buildBST([50, 30, 70, 20, 40, 60, 80]);
printTree(bst, "", false);

for (const target of [40, 60, 25, 80, 55]) {
    const found = search(bst, target);
    console.log(`  search(${target}) = ${found ? "found" : "NOT FOUND"}`);
}

// === DEMO 5: Duplicate handling ===

console.log("\n=== Duplicate handling ===");
let dupTree = null;
const dupsInput = [5, 3, 7, 3, 5, 8];
for (const v of dupsInput) {
    const oldSize = countNodes(dupTree);
    dupTree = insert(dupTree, v);
    const newSize = countNodes(dupTree);
    console.log(`  insert(${v}): size ${oldSize} → ${newSize}${newSize === oldSize ? " (duplicate ignored)" : ""}`);
}

// === DEMO 6: Random vs sorted performance ===

console.log("\n=== Height comparison: random vs sorted insertion ===");
for (const n of [100, 1000, 10000]) {
    // Sorted insertion
    let sorted = null;
    for (let i = 0; i < n; i++) sorted = insert(sorted, i);

    // Random insertion
    const shuffled = Array.from({length: n}, (_, i) => i);
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    let random = null;
    for (const v of shuffled) random = insert(random, v);

    const idealH = Math.floor(Math.log2(n));
    console.log(`  n=${String(n).padStart(5)}: sorted h=${height(sorted)}, random h=${height(random)}, ideal h=${idealH}`);
}

// Expected output:
// Step-by-step BST construction
// Insert trace showing path decisions
// Balanced (h=2) vs degenerate (h=6) trees
// Search results
// Random height ≈ 2× ideal, sorted height = n-1
```

## C99 Implementation

```c
/* bst-search-insert.c */
/* Compile: gcc -std=c99 -Wall bst-search-insert.c -o bst-search-insert */

#include <stdio.h>
#include <stdlib.h>
#include <time.h>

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

int height(TreeNode *n) {
    if (!n) return -1;
    int lh = height(n->left), rh = height(n->right);
    return 1 + (lh > rh ? lh : rh);
}

int countNodes(TreeNode *n) {
    if (!n) return 0;
    return 1 + countNodes(n->left) + countNodes(n->right);
}

/* === RECURSIVE INSERT === */

TreeNode *insert(TreeNode *node, int value) {
    if (node == NULL) return createNode(value);
    if (value < node->data)
        node->left = insert(node->left, value);
    else if (value > node->data)
        node->right = insert(node->right, value);
    return node;
}

/* === SEARCH === */

TreeNode *search(TreeNode *node, int target) {
    while (node) {
        if (target == node->data) return node;
        if (target < node->data) node = node->left;
        else node = node->right;
    }
    return NULL;
}

/* === INORDER === */

void inorder(TreeNode *node) {
    if (!node) return;
    inorder(node->left);
    printf("%d ", node->data);
    inorder(node->right);
}

/* Shuffle array (Fisher-Yates) */
void shuffle(int *arr, int n) {
    for (int i = n - 1; i > 0; i--) {
        int j = rand() % (i + 1);
        int t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
}

int main(void) {
    srand(42);

    /* === Build BST step by step === */
    printf("=== Building BST by inserting [8, 3, 10, 1, 6, 14, 4, 7] ===\n");
    int values[] = {8, 3, 10, 1, 6, 14, 4, 7};
    TreeNode *root = NULL;
    for (int i = 0; i < 8; i++) {
        root = insert(root, values[i]);
    }
    printTree(root);
    printf("Inorder: ");
    inorder(root);
    printf("\nHeight: %d, Nodes: %d\n", height(root), countNodes(root));

    /* === Search === */
    printf("\n=== Search ===\n");
    int targets[] = {6, 14, 5, 7};
    for (int i = 0; i < 4; i++) {
        TreeNode *r = search(root, targets[i]);
        printf("  search(%d) = %s\n", targets[i], r ? "found" : "NOT FOUND");
    }
    freeTree(root);

    /* === Insertion order === */
    printf("\n=== Insertion order determines shape ===\n");

    int bal[] = {4, 2, 6, 1, 3, 5, 7};
    TreeNode *balanced = NULL;
    for (int i = 0; i < 7; i++) balanced = insert(balanced, bal[i]);
    printf("Balanced insertion [4,2,6,1,3,5,7]:\n");
    printTree(balanced);
    printf("  Height: %d\n", height(balanced));
    freeTree(balanced);

    TreeNode *degen = NULL;
    for (int i = 1; i <= 7; i++) degen = insert(degen, i);
    printf("\nSorted insertion [1..7] (degenerate):\n");
    printTree(degen);
    printf("  Height: %d\n", height(degen));
    freeTree(degen);

    /* === Height comparison === */
    printf("\n=== Height: random vs sorted insertion ===\n");
    int sizes[] = {100, 1000, 10000};
    for (int s = 0; s < 3; s++) {
        int n = sizes[s];

        /* Sorted */
        TreeNode *sorted = NULL;
        for (int i = 0; i < n; i++) sorted = insert(sorted, i);
        int sortedH = height(sorted);
        freeTree(sorted);

        /* Random */
        int *arr = malloc(n * sizeof(int));
        for (int i = 0; i < n; i++) arr[i] = i;
        shuffle(arr, n);
        TreeNode *random = NULL;
        for (int i = 0; i < n; i++) random = insert(random, arr[i]);
        int randomH = height(random);
        freeTree(random);
        free(arr);

        int idealH = 0;
        int tmp = n;
        while (tmp > 1) { tmp /= 2; idealH++; }

        printf("  n=%5d: sorted h=%d, random h=%d, ideal h=%d\n",
               n, sortedH, randomH, idealH);
    }

    return 0;
}

/* Expected output:
   BST construction with inorder sorted output
   Search results
   Balanced (h=2) vs degenerate (h=6)
   Random height ≈ 2× ideal, sorted = n-1
*/
```

## Explanation

### Why recursive insert works

The recursive insert returns the (possibly new) subtree root:

```
insert(null, 5) → creates and returns new node(5)

insert(8, 5):
  5 < 8 → node.left = insert(node.left, 5)
         = insert(3, 5)
           5 > 3 → node.right = insert(node.right, 5)
                  = insert(null, 5)
                  = new node(5)  ← creates leaf
           return 3  (with new right child 5)
  return 8  (unchanged, but left subtree now includes 5)
```

The key insight: `node.left = insert(node.left, value)` handles both cases:
- If `node.left` is null: `insert` creates a new node, and we assign it
- If `node.left` exists: `insert` returns it unchanged (it modifies deeper), and we reassign the same pointer

### The shape problem

Inserting sorted data `[1, 2, 3, 4, 5]`:
```
1 → root                1
2 > 1 → right of 1       \
3 > 2 → right of 2        2
4 > 3 → right of 3         \
5 > 4 → right of 4          3
                              \
                               4
                                \
                                 5     height = 4 = n - 1
```

Every element is larger than all previous elements, so every insertion goes right. The tree becomes a linked list. This is why balanced BSTs (AVL, Red-Black) are necessary for guaranteed O(log n) performance.

### Random insertion gives O(log n) on average

When values are inserted in random order, each insertion goes left or right with roughly equal probability. The expected height of a random BST with n nodes is approximately:

```
E[height] ≈ 4.311 · ln(n) ≈ 2.99 · log₂(n)
```

So random BSTs are about 3× the ideal height — not perfect, but still O(log n).

## Caution

**"Always insert at the root for better balance."** Inserting at the root is a different operation (root insertion) that changes the tree structure more dramatically. Standard BST insertion always creates a leaf — it's simpler and correct, just potentially unbalanced.

**"I can insert duplicates by going either left or right."** You can, but it complicates deletion and can create unbalanced trees. The cleanest approach is to either reject duplicates or store a count in each node.

**"The iterative version is just an optimization."** Iterative insert avoids recursion overhead and stack overflow risk on deep trees. For a degenerate tree of 1 million nodes, recursive insert would need 1 million stack frames — likely crashing. Iterative handles any depth.

## Tips

- **To build a balanced BST from sorted data:** sort the data, then insert the middle element first, then recursively insert middles of left and right halves. This is "build BST from sorted array" — a common interview question.
- **If your data arrives in sorted order (like timestamps), a plain BST is a disaster.** Use a balanced BST (AVL, Red-Black) or a different structure entirely.
- **For the canvas visualization:** animate each insertion — show the value traveling down the tree, comparing at each node, then landing at its leaf position. Show the tree growing over time.
- Next: deleting from a BST — the trickiest BST operation, with three distinct cases.

## Practice Exercises

**Exercise 1 — Build BST from sorted array (balanced)**
Write `buildBalancedBST(sortedArray)`: pick the middle element as root, recursively build left subtree from the left half and right subtree from the right half. Build from `[1, 2, 3, 4, 5, 6, 7]`. The result should have height 2 (perfect binary tree). Implement in both languages.

**Exercise 2 — Count comparisons**
Modify insert to count the number of comparisons made during insertion. Build a BST from 1000 random values and from 1000 sorted values. Report total comparisons for each. Verify that random ≈ O(n log n) total and sorted ≈ O(n²) total. Implement in both languages.

**Exercise 3 — Closest value**
Write `closestValue(root, target)` that finds the BST node with the value closest to the given target (which may not exist in the tree). For BST `[8, 3, 10, 1, 6, 14, 4, 7]` and target 5, the answer is 4 or 6 (both differ by 1). Walk the tree, tracking the closest value seen so far. This runs in O(h). Implement in both languages.
