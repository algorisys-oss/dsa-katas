---
id: the-bst-property
phase: 11
phase_title: Binary Search Trees
sequence: 1
title: The BST Property
hints:
  - The BST property says every node's left subtree contains only smaller values and every node's right subtree contains only larger values — this makes search O(h) where h is the tree height
  - Inorder traversal of a BST always produces sorted output — if it doesn't, the tree isn't a valid BST
---

## Description

A **Binary Search Tree** (BST) is a binary tree with one powerful rule:

> For every node: **all values in the left subtree are smaller**, and **all values in the right subtree are larger**.

```
         8
        / \
       3   10
      / \    \
     1   6   14
        / \
       4   7
```

Check any node:
- Node 8: left subtree {1, 3, 4, 6, 7} — all < 8. Right subtree {10, 14} — all > 8. ✓
- Node 3: left subtree {1} — all < 3. Right subtree {4, 6, 7} — all > 3. ✓
- Node 6: left {4} < 6, right {7} > 6. ✓

This property makes search incredibly efficient — at each node, you know which half to go to. It's like binary search, but on a tree instead of an array.

### BST = binary search, but dynamic

Remember binary search on a sorted array? O(log n) lookup, but inserting a new element requires shifting everything — O(n). A BST gives you:
- **O(log n) search** — same as binary search
- **O(log n) insert** — just add a new leaf, no shifting
- **O(log n) delete** — remove and reconnect, no shifting
- **O(n) sorted traversal** — inorder traversal

...as long as the tree is balanced. If it degenerates into a linked list, everything becomes O(n). We'll address that in Phase 13.

### What's NOT a BST

```
     5              5              5
    / \            / \            / \
   3   8          3   8          3   8
  / \            / \              \
 2   6          2   4              4
     ↑              ✓              ✓
  6 > 5, but
  it's in the     Valid BST      Valid BST
  LEFT subtree!
  INVALID BST
```

The first tree looks locally correct (6 > 3, so it's a valid right child of 3). But 6 is in the left subtree of 5, and 6 > 5 — that violates the BST property. The rule applies to the **entire subtree**, not just the immediate children.

### Duplicate keys

Different BST implementations handle duplicates differently:
- **No duplicates allowed** (most common for sets)
- **Duplicates go left** (values ≤ go left, > go right)
- **Duplicates go right** (values < go left, ≥ go right)
- **Store count** (each node tracks how many times the key appears)

We'll use the "no duplicates" convention.

## Pseudocode

### BST search

```
FUNCTION search(node, target)
    IF node IS null
        RETURN null           // not found
    IF target = node.data
        RETURN node           // found!
    IF target < node.data
        RETURN search(node.left, target)    // go left
    ELSE
        RETURN search(node.right, target)   // go right
```

### BST validation

```
FUNCTION isValidBST(node, minVal, maxVal)
    IF node IS null
        RETURN true
    IF node.data ≤ minVal OR node.data ≥ maxVal
        RETURN false
    RETURN isValidBST(node.left, minVal, node.data)
        AND isValidBST(node.right, node.data, maxVal)
```

### BST min/max

```
FUNCTION findMin(node)
    IF node.left IS null
        RETURN node           // leftmost node is the minimum
    RETURN findMin(node.left)

FUNCTION findMax(node)
    IF node.right IS null
        RETURN node           // rightmost node is the maximum
    RETURN findMax(node.right)
```

## JavaScript Implementation

```javascript
// bst-property.js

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

// === BST SEARCH ===

function search(node, target) {
    if (node === null) return null;
    if (target === node.data) return node;
    if (target < node.data) return search(node.left, target);
    return search(node.right, target);
}

// Iterative search (no recursion overhead)
function searchIterative(node, target) {
    while (node !== null) {
        if (target === node.data) return node;
        if (target < node.data) node = node.left;
        else node = node.right;
    }
    return null;
}

// === BST VALIDATION ===

function isValidBST(node, min = -Infinity, max = Infinity) {
    if (node === null) return true;
    if (node.data <= min || node.data >= max) return false;
    return isValidBST(node.left, min, node.data) &&
           isValidBST(node.right, node.data, max);
}

// Alternative: inorder traversal should be strictly increasing
function isValidBSTInorder(root) {
    let prev = -Infinity;
    function check(node) {
        if (node === null) return true;
        if (!check(node.left)) return false;
        if (node.data <= prev) return false;
        prev = node.data;
        return check(node.right);
    }
    return check(root);
}

// === MIN / MAX ===

function findMin(node) {
    while (node.left !== null) node = node.left;
    return node;
}

function findMax(node) {
    while (node.right !== null) node = node.right;
    return node;
}

// === INORDER = SORTED ===

function inorder(node, result = []) {
    if (node === null) return result;
    inorder(node.left, result);
    result.push(node.data);
    inorder(node.right, result);
    return result;
}

// === BUILD BST MANUALLY ===

console.log("=== Valid BST ===");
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
console.log(`Valid BST: ${isValidBST(bst)}`);
console.log(`Inorder (should be sorted): [${inorder(bst)}]`);

// === SEARCH DEMO ===

console.log("\n=== Search ===");
for (const target of [6, 14, 5, 1]) {
    const result = search(bst, target);
    console.log(`  search(${target}) = ${result ? `found (node.data = ${result.data})` : "NOT FOUND"}`);
}

// === SEARCH TRACE ===

console.log("\n=== Search trace for target=7 ===");
function searchTrace(node, target, path = []) {
    if (node === null) {
        console.log(`  Path: [${path}] → NOT FOUND`);
        return null;
    }
    path.push(node.data);
    if (target === node.data) {
        console.log(`  Path: [${path}] → FOUND!`);
        return node;
    }
    if (target < node.data) {
        console.log(`  At ${node.data}: ${target} < ${node.data} → go LEFT`);
        return searchTrace(node.left, target, path);
    }
    console.log(`  At ${node.data}: ${target} > ${node.data} → go RIGHT`);
    return searchTrace(node.right, target, path);
}
searchTrace(bst, 7);

// === MIN / MAX ===

console.log("\n=== Min / Max ===");
console.log(`Min: ${findMin(bst).data} (leftmost node)`);
console.log(`Max: ${findMax(bst).data} (rightmost node)`);

// === INVALID BSTs ===

console.log("\n=== Invalid BST examples ===");

// Example 1: locally valid, globally invalid
const bad1 = new TreeNode(5);
bad1.left = new TreeNode(3);
bad1.left.right = new TreeNode(6);  // 6 > 5 but in left subtree!
console.log("Tree with 6 in left subtree of 5:");
printTree(bad1, "", false);
console.log(`  isValidBST: ${isValidBST(bad1)}`);
console.log(`  Inorder: [${inorder(bad1)}] ← not sorted!`);

// Example 2: duplicate
const bad2 = new TreeNode(5);
bad2.left = new TreeNode(5);
console.log("\nTree with duplicate:");
printTree(bad2, "", false);
console.log(`  isValidBST (strict): ${isValidBST(bad2)}`);

// === BST vs SORTED ARRAY ===

console.log("\n=== BST vs Sorted Array ===");
console.log("Operation      Sorted Array    BST (balanced)");
console.log("Search         O(log n)        O(log n)");
console.log("Insert         O(n)            O(log n)      ← BST wins");
console.log("Delete         O(n)            O(log n)      ← BST wins");
console.log("Min/Max        O(1)            O(log n)");
console.log("Sorted iter.   O(n)            O(n)");
console.log("Index access   O(1)            O(n)          ← Array wins");

// Expected output:
// Valid BST with inorder [1, 3, 4, 6, 7, 8, 10, 14]
// Search: 6 found, 14 found, 5 not found, 1 found
// Search trace showing decision at each node
// Min: 1, Max: 14
// Invalid BSTs detected
```

## C99 Implementation

```c
/* bst-property.c */
/* Compile: gcc -std=c99 -Wall bst-property.c -o bst-property */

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

/* === BST SEARCH === */

TreeNode *search(TreeNode *node, int target) {
    while (node != NULL) {
        if (target == node->data) return node;
        if (target < node->data) node = node->left;
        else node = node->right;
    }
    return NULL;
}

/* === BST VALIDATION === */

int isValidBSTHelper(TreeNode *node, long min, long max) {
    if (node == NULL) return 1;
    if (node->data <= min || node->data >= max) return 0;
    return isValidBSTHelper(node->left, min, node->data) &&
           isValidBSTHelper(node->right, node->data, max);
}

int isValidBST(TreeNode *root) {
    return isValidBSTHelper(root, LONG_MIN, LONG_MAX);
}

/* === MIN / MAX === */

TreeNode *findMin(TreeNode *node) {
    while (node->left) node = node->left;
    return node;
}

TreeNode *findMax(TreeNode *node) {
    while (node->right) node = node->right;
    return node;
}

/* === INORDER === */

void inorder(TreeNode *node, int *result, int *idx) {
    if (!node) return;
    inorder(node->left, result, idx);
    result[(*idx)++] = node->data;
    inorder(node->right, result, idx);
}

void printInorder(TreeNode *root) {
    int result[64];
    int idx = 0;
    inorder(root, result, &idx);
    printf("[");
    for (int i = 0; i < idx; i++) {
        printf("%d%s", result[i], i < idx - 1 ? ", " : "");
    }
    printf("]");
}

int main(void) {
    /* Build BST */
    printf("=== Valid BST ===\n");
    TreeNode *bst = createNode(8);
    bst->left = createNode(3);
    bst->right = createNode(10);
    bst->left->left = createNode(1);
    bst->left->right = createNode(6);
    bst->right->right = createNode(14);
    bst->left->right->left = createNode(4);
    bst->left->right->right = createNode(7);

    printTree(bst);
    printf("Valid BST: %s\n", isValidBST(bst) ? "true" : "false");
    printf("Inorder: ");
    printInorder(bst);
    printf("\n");

    /* Search */
    printf("\n=== Search ===\n");
    int targets[] = {6, 14, 5, 1};
    for (int i = 0; i < 4; i++) {
        TreeNode *r = search(bst, targets[i]);
        printf("  search(%d) = %s\n", targets[i],
               r ? "found" : "NOT FOUND");
    }

    /* Search trace */
    printf("\n=== Search trace for target=7 ===\n");
    TreeNode *cur = bst;
    int target = 7;
    while (cur != NULL) {
        if (target == cur->data) {
            printf("  At %d: FOUND!\n", cur->data);
            break;
        } else if (target < cur->data) {
            printf("  At %d: %d < %d -> go LEFT\n", cur->data, target, cur->data);
            cur = cur->left;
        } else {
            printf("  At %d: %d > %d -> go RIGHT\n", cur->data, target, cur->data);
            cur = cur->right;
        }
    }

    /* Min / Max */
    printf("\n=== Min / Max ===\n");
    printf("Min: %d (leftmost)\n", findMin(bst)->data);
    printf("Max: %d (rightmost)\n", findMax(bst)->data);

    /* Invalid BST */
    printf("\n=== Invalid BST ===\n");
    TreeNode *bad = createNode(5);
    bad->left = createNode(3);
    bad->left->right = createNode(6);
    printf("Tree with 6 in left subtree of 5:\n");
    printTree(bad);
    printf("isValidBST: %s\n", isValidBST(bad) ? "true" : "false");
    printf("Inorder: ");
    printInorder(bad);
    printf(" <- not sorted!\n");
    freeTree(bad);

    /* Comparison */
    printf("\n=== BST vs Sorted Array ===\n");
    printf("BST advantage: O(log n) insert and delete\n");
    printf("Array advantage: O(1) index access, O(1) min/max\n");
    printf("Both: O(log n) search, O(n) sorted traversal\n");

    freeTree(bst);
    return 0;
}

/* Expected output:
   Valid BST with sorted inorder
   Search traces
   Min: 1, Max: 14
   Invalid BST detected
*/
```

## Explanation

### BST search is binary search on a tree

```
Search for 7 in the BST:

         8          8 > 7 → go LEFT
        / \
       3             3 < 7 → go RIGHT
        \
         6           6 < 7 → go RIGHT
          \
           7         7 = 7 → FOUND!

Steps: 4 (out of 8 nodes)
```

At each step, we eliminate half the remaining tree — just like binary search eliminates half the array. The number of steps equals the depth of the target node, which is at most the tree height h.

### The validation trap

A common mistake is checking only the immediate children:

```javascript
// WRONG — only checks parent-child, not subtree
function isValidBSTWrong(node) {
    if (node === null) return true;
    if (node.left && node.left.data >= node.data) return false;
    if (node.right && node.right.data <= node.data) return false;
    return isValidBSTWrong(node.left) && isValidBSTWrong(node.right);
}
```

This fails on:
```
     5
    / \
   3   8
    \
     6    ← 6 > 3 (passes local check) but 6 > 5 (fails global BST property)
```

The correct approach passes **min/max bounds** down the recursion:
- Left child of 5: values must be in (-∞, 5)
- Right child of 3: values must be in (3, 5) — this catches the 6!

### Min and max are at the extremes

```
         8
        / \
       3   10
      /      \
     1       14

Min = leftmost = 1    (keep going left until you can't)
Max = rightmost = 14  (keep going right until you can't)
```

This takes O(h) time — you just follow one branch. In a balanced tree, that's O(log n).

## Caution

**"Checking just parent-child relationships validates a BST."** No — you must check the **entire subtree** constraint. Use the min/max bounds approach or verify that inorder traversal is strictly increasing.

**"BST operations are always O(log n)."** Only if the tree is balanced. A degenerate BST (inserting sorted data) has height n, making everything O(n). We'll fix this in Phase 13 with balanced trees.

**"BSTs are just for integers."** BSTs work for any data type with a total ordering — strings (alphabetical), dates, custom objects with comparison functions. The only requirement is that you can compare two elements and decide which is "less."

**"Empty left or right subtree means the BST property is violated."** A node can have 0, 1, or 2 children and still be a valid BST. A single-node tree is a valid BST. An empty tree is a valid BST.

## Tips

- **Inorder traversal is the BST's superpower.** It gives you sorted output in O(n) — no comparison sort needed. This is why BSTs are valuable for ordered data.
- **When you see "find the kth smallest element" in an interview, think BST inorder.** Do an inorder traversal and count to k.
- **The predecessor of a node** (next smaller value) is the maximum of its left subtree. The **successor** (next larger value) is the minimum of its right subtree. These are crucial for deletion.
- **For the canvas visualization:** highlight the search path through the tree. Show the min/max bounds at each node during validation. Color valid ranges green, violations red.
- Next: inserting into and searching a BST — building trees dynamically from a stream of values.

## Practice Exercises

**Exercise 1 — Validate with inorder**
Implement BST validation using inorder traversal: traverse the tree and check that each value is strictly greater than the previous. Test on the valid BST from the demo and the invalid one (6 in left subtree of 5). Implement in both languages.

**Exercise 2 — Floor and ceiling**
Implement `floor(root, target)` — the largest value ≤ target in the BST. And `ceiling(root, target)` — the smallest value ≥ target. For the BST `[1, 3, 4, 6, 7, 8, 10, 14]`: floor(5) = 4, ceiling(5) = 6, floor(8) = 8, ceiling(15) = null. Implement in both languages.

**Exercise 3 — Range query**
Implement `rangeSearch(root, low, high)` — find all values between low and high (inclusive). Use the BST property to prune: if a node's value is < low, skip the left subtree; if > high, skip the right subtree. For the BST, rangeSearch(4, 10) should return `[4, 6, 7, 8, 10]`. Implement in both languages.
