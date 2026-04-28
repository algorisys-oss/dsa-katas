---
id: bst-patterns-validate-kth-lca
phase: 33
phase_title: Tree Problem Patterns
sequence: 4
title: "BST Patterns — Validate, Kth, LCA"
hints:
  - To validate a BST, pass a valid range [min, max] down the tree — each node must fall within its range, and the range tightens as you go deeper
  - Inorder traversal of a BST visits nodes in sorted order — the kth node visited during inorder is the kth smallest element
  - For LCA in a BST, use the ordering property — if both nodes are smaller than current, go left; if both are larger, go right; otherwise current node is the LCA
---

## Description

Binary Search Trees have a special property: for every node, all values in the left subtree are smaller, and all values in the right subtree are larger. Back in Phase 14, you learned to insert, search, and delete in a BST. Now we exploit the BST ordering property to solve four classic problems efficiently.

The ordering property gives us two powerful tools:
1. **Valid range narrowing** — as you move left, the current node becomes the new upper bound; as you move right, it becomes the new lower bound
2. **Inorder traversal produces sorted output** — the kth element in an inorder walk is the kth smallest value

```
BST example:

         8
        / \
       3   10
      / \    \
     1   6    14
        / \   /
       4   7 13

Inorder: [1, 3, 4, 6, 7, 8, 10, 13, 14]  ← sorted!
3rd smallest = 4 (index 2 in 0-based, 3rd in 1-based)

Valid ranges:
  8:  (-inf, +inf)
  3:  (-inf, 8)
  10: (8, +inf)
  1:  (-inf, 3)
  6:  (3, 8)
  14: (10, +inf)
```

We will cover four problems:
- **Validate BST** (LC 98) — is this tree actually a valid BST?
- **Kth Smallest Element** (LC 230) — find the kth smallest value
- **LCA of BST** (LC 235) — lowest common ancestor using BST properties
- **BST Iterator** (LC 173) — iterate through BST values in sorted order

## Pseudocode

### Validate BST (LC 98)

```
FUNCTION isValidBST(root)
    RETURN validate(root, negative infinity, positive infinity)

FUNCTION validate(node, minVal, maxVal)
    IF node IS null
        RETURN true
    IF node.data <= minVal OR node.data >= maxVal
        RETURN false
    RETURN validate(node.left, minVal, node.data)
        AND validate(node.right, node.data, maxVal)
```

### Kth Smallest (LC 230)

```
FUNCTION kthSmallest(root, k)
    SET count ← 0
    SET result ← -1

    FUNCTION inorderWalk(node)
        IF node IS null OR count >= k
            RETURN
        inorderWalk(node.left)
        SET count ← count + 1
        IF count = k
            SET result ← node.data
            RETURN
        inorderWalk(node.right)

    CALL inorderWalk(root)
    RETURN result
```

### LCA of BST (LC 235)

```
FUNCTION lcaBST(root, p, q)
    SET node ← root
    WHILE node IS NOT null
        IF p.data < node.data AND q.data < node.data
            SET node ← node.left
        ELSE IF p.data > node.data AND q.data > node.data
            SET node ← node.right
        ELSE
            RETURN node
```

### BST Iterator (LC 173)

```
CLASS BSTIterator
    SET stack ← empty stack

    CONSTRUCTOR(root)
        pushAllLeft(root)

    FUNCTION pushAllLeft(node)
        WHILE node IS NOT null
            PUSH node onto stack
            SET node ← node.left

    FUNCTION next()
        SET node ← POP from stack
        pushAllLeft(node.right)
        RETURN node.data

    FUNCTION hasNext()
        RETURN stack IS NOT empty
```

## JavaScript Implementation

```javascript
// bst-patterns.js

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

// Build a BST by inserting values
function insertBST(root, data) {
    if (root === null) return new TreeNode(data);
    if (data < root.data) root.left = insertBST(root.left, data);
    else root.right = insertBST(root.right, data);
    return root;
}

function buildBST(values) {
    let root = null;
    for (const val of values) {
        root = insertBST(root, val);
    }
    return root;
}

// === VALIDATE BST (LC 98) ===

function isValidBST(root) {
    function validate(node, minVal, maxVal) {
        if (node === null) return true;
        // Node must be strictly within (minVal, maxVal)
        if (node.data <= minVal || node.data >= maxVal) return false;

        // Left child's upper bound becomes this node's value
        // Right child's lower bound becomes this node's value
        return validate(node.left, minVal, node.data)
            && validate(node.right, node.data, maxVal);
    }
    return validate(root, -Infinity, Infinity);
}

// === KTH SMALLEST (LC 230) ===

function kthSmallest(root, k) {
    let count = 0;
    let result = -1;

    function inorderWalk(node) {
        if (node === null || count >= k) return;

        inorderWalk(node.left);

        count++;
        if (count === k) {
            result = node.data;
            return;  // early exit — no need to visit more nodes
        }

        inorderWalk(node.right);
    }

    inorderWalk(root);
    return result;
}

// === LCA OF BST (LC 235) ===

function lcaBST(root, p, q) {
    let node = root;
    while (node !== null) {
        if (p < node.data && q < node.data) {
            // Both values are in the left subtree
            node = node.left;
        } else if (p > node.data && q > node.data) {
            // Both values are in the right subtree
            node = node.right;
        } else {
            // Split point — one is left, one is right (or one equals node)
            return node;
        }
    }
    return null;
}

// === BST ITERATOR (LC 173) ===

class BSTIterator {
    constructor(root) {
        this.stack = [];
        this._pushAllLeft(root);
    }

    // Push the node and all its left descendants onto the stack
    _pushAllLeft(node) {
        while (node !== null) {
            this.stack.push(node);
            node = node.left;
        }
    }

    next() {
        const node = this.stack.pop();
        // If this node has a right child, push it and all its left descendants
        this._pushAllLeft(node.right);
        return node.data;
    }

    hasNext() {
        return this.stack.length > 0;
    }
}

// === DEMOS ===

console.log("=== Validate BST (LC 98) ===");
const bst1 = buildBST([8, 3, 10, 1, 6, 14, 4, 7, 13]);
printTree(bst1, "", false);
console.log(`Valid BST: ${isValidBST(bst1)}`);

// Create an invalid BST by tampering with a node
const fakeBST = new TreeNode(5);
fakeBST.left = new TreeNode(1);
fakeBST.right = new TreeNode(4);  // 4 < 5, should not be on the right!
fakeBST.right.left = new TreeNode(3);
fakeBST.right.right = new TreeNode(6);
console.log("\nTampered tree:");
printTree(fakeBST, "", false);
console.log(`Valid BST: ${isValidBST(fakeBST)}`);

// Subtle invalid case: left subtree node > root
const fakeBST2 = new TreeNode(5);
fakeBST2.left = new TreeNode(3);
fakeBST2.left.right = new TreeNode(7);  // 7 > 5, violates BST at grandparent level
console.log("\nSubtle invalid (3's right child is 7, but 7 > root 5):");
printTree(fakeBST2, "", false);
console.log(`Valid BST: ${isValidBST(fakeBST2)}`);

console.log("\n=== Kth Smallest (LC 230) ===");
console.log("BST inorder: 1, 3, 4, 6, 7, 8, 10, 13, 14");
for (let k = 1; k <= 5; k++) {
    console.log(`  k=${k}: ${kthSmallest(bst1, k)}`);
}

console.log("\n=== LCA of BST (LC 235) ===");
console.log(`LCA(1, 7)  = ${lcaBST(bst1, 1, 7).data}`);
console.log(`LCA(1, 14) = ${lcaBST(bst1, 1, 14).data}`);
console.log(`LCA(4, 7)  = ${lcaBST(bst1, 4, 7).data}`);
console.log(`LCA(13,14) = ${lcaBST(bst1, 13, 14).data}`);
console.log(`LCA(3, 6)  = ${lcaBST(bst1, 3, 6).data}`);

console.log("\n=== BST Iterator (LC 173) ===");
const iter = new BSTIterator(bst1);
const iterResult = [];
while (iter.hasNext()) {
    iterResult.push(iter.next());
}
console.log(`Iterator output: [${iterResult}]`);
console.log("(Should be sorted — that confirms it is a correct inorder walk)");

// Expected output:
// === Validate BST (LC 98) ===
// Valid BST: true
// Tampered tree — Valid BST: false
// Subtle invalid — Valid BST: false
// === Kth Smallest (LC 230) ===
// k=1: 1, k=2: 3, k=3: 4, k=4: 6, k=5: 7
// === LCA of BST (LC 235) ===
// LCA(1,7) = 3, LCA(1,14) = 8, LCA(4,7) = 6, LCA(13,14) = 14, LCA(3,6) = 3
// === BST Iterator (LC 173) ===
// Iterator output: [1,3,4,6,7,8,10,13,14]
```

## C99 Implementation

```c
/* bst-patterns.c */
/* Compile: gcc -std=c99 -Wall bst-patterns.c -o bst-patterns */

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

TreeNode *insertBST(TreeNode *root, int data) {
    if (!root) return createNode(data);
    if (data < root->data) root->left = insertBST(root->left, data);
    else root->right = insertBST(root->right, data);
    return root;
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

/* === VALIDATE BST (LC 98) === */

int validate(TreeNode *node, long minVal, long maxVal) {
    if (!node) return 1;
    if (node->data <= minVal || node->data >= maxVal) return 0;
    return validate(node->left, minVal, node->data)
        && validate(node->right, node->data, maxVal);
}

int isValidBST(TreeNode *root) {
    /* Use long to handle INT_MIN/INT_MAX edge cases */
    return validate(root, (long)INT_MIN - 1, (long)INT_MAX + 1);
}

/* === KTH SMALLEST (LC 230) === */

int kthCount;
int kthResult;

void inorderKth(TreeNode *node, int k) {
    if (!node || kthCount >= k) return;

    inorderKth(node->left, k);

    kthCount++;
    if (kthCount == k) {
        kthResult = node->data;
        return;
    }

    inorderKth(node->right, k);
}

int kthSmallest(TreeNode *root, int k) {
    kthCount = 0;
    kthResult = -1;
    inorderKth(root, k);
    return kthResult;
}

/* === LCA OF BST (LC 235) === */

TreeNode *lcaBST(TreeNode *root, int p, int q) {
    TreeNode *node = root;
    while (node) {
        if (p < node->data && q < node->data) {
            node = node->left;
        } else if (p > node->data && q > node->data) {
            node = node->right;
        } else {
            return node;  /* split point or match */
        }
    }
    return NULL;
}

/* === BST ITERATOR (LC 173) === */

#define STACK_MAX 256

typedef struct {
    TreeNode *items[STACK_MAX];
    int top;
} BSTIterator;

void pushAllLeft(BSTIterator *it, TreeNode *node) {
    while (node) {
        it->items[it->top++] = node;
        node = node->left;
    }
}

void iterInit(BSTIterator *it, TreeNode *root) {
    it->top = 0;
    pushAllLeft(it, root);
}

int iterHasNext(BSTIterator *it) {
    return it->top > 0;
}

int iterNext(BSTIterator *it) {
    TreeNode *node = it->items[--it->top];
    pushAllLeft(it, node->right);
    return node->data;
}

int main(void) {
    /* Build BST: 8, 3, 10, 1, 6, 14, 4, 7, 13 */
    int values[] = {8, 3, 10, 1, 6, 14, 4, 7, 13};
    TreeNode *bst = NULL;
    for (int i = 0; i < 9; i++) {
        bst = insertBST(bst, values[i]);
    }

    printf("=== BST ===\n");
    printTree(bst);

    /* Validate BST */
    printf("\n=== Validate BST (LC 98) ===\n");
    printf("Valid BST: %s\n", isValidBST(bst) ? "true" : "false");

    /* Invalid BST */
    TreeNode *fake = createNode(5);
    fake->left = createNode(1);
    fake->right = createNode(4);
    printf("Tampered tree valid: %s\n", isValidBST(fake) ? "true" : "false");

    /* Subtle invalid */
    TreeNode *fake2 = createNode(5);
    fake2->left = createNode(3);
    fake2->left->right = createNode(7);
    printf("Subtle invalid valid: %s\n", isValidBST(fake2) ? "true" : "false");

    /* Kth Smallest */
    printf("\n=== Kth Smallest (LC 230) ===\n");
    for (int k = 1; k <= 5; k++) {
        printf("  k=%d: %d\n", k, kthSmallest(bst, k));
    }

    /* LCA */
    printf("\n=== LCA of BST (LC 235) ===\n");
    printf("LCA(1, 7)  = %d\n", lcaBST(bst, 1, 7)->data);
    printf("LCA(1, 14) = %d\n", lcaBST(bst, 1, 14)->data);
    printf("LCA(4, 7)  = %d\n", lcaBST(bst, 4, 7)->data);
    printf("LCA(13,14) = %d\n", lcaBST(bst, 13, 14)->data);
    printf("LCA(3, 6)  = %d\n", lcaBST(bst, 3, 6)->data);

    /* BST Iterator */
    printf("\n=== BST Iterator (LC 173) ===\n");
    BSTIterator it;
    iterInit(&it, bst);
    printf("Iterator: [");
    int first = 1;
    while (iterHasNext(&it)) {
        if (!first) printf(", ");
        printf("%d", iterNext(&it));
        first = 0;
    }
    printf("]\n");

    freeTree(bst);
    freeTree(fake);
    freeTree(fake2);
    return 0;
}

/* Expected output:
   === BST ===
   (tree diagram)
   === Validate BST (LC 98) ===
   Valid BST: true
   Tampered tree valid: false
   Subtle invalid valid: false
   === Kth Smallest (LC 230) ===
     k=1: 1, k=2: 3, k=3: 4, k=4: 6, k=5: 7
   === LCA of BST (LC 235) ===
   LCA(1,7) = 3, LCA(1,14) = 8, LCA(4,7) = 6, LCA(13,14) = 14, LCA(3,6) = 3
   === BST Iterator (LC 173) ===
   Iterator: [1, 3, 4, 6, 7, 8, 10, 13, 14]
*/
```

## Explanation

### Validate BST — why checking only immediate children fails

A common mistake is checking `node.left.data < node.data` and `node.right.data > node.data`. This only validates the immediate parent-child relationship, not the global BST invariant.

```
         5
        / \
       3   7
        \
         8    ← 8 > 3 (valid locally), but 8 > 5 (invalid globally!)
```

Node 8 is a valid right child of 3, but it violates the constraint that everything in node 5's left subtree must be less than 5. The range-based approach catches this: node 8 is checked against the range `(3, 5)`, and 8 >= 5 fails.

### How the range tightens

```
         8              range: (-inf, +inf)
        / \
       3   10           3: (-inf, 8)    10: (8, +inf)
      / \    \
     1   6    14        1: (-inf, 3)    6: (3, 8)    14: (10, +inf)
        / \   /
       4   7 13         4: (3, 6)    7: (6, 8)    13: (10, 14)
```

Going left tightens the upper bound. Going right tightens the lower bound. Every node inherits the tightest constraints from all its ancestors.

### Kth smallest — controlled inorder

Inorder traversal of a BST visits nodes in sorted order. To find the kth smallest, we simply count nodes during an inorder walk and stop at k.

```
Inorder walk: 1, 3, 4, 6, 7, 8, 10, 13, 14
              ^  ^  ^
              1  2  3 ← k=3, answer is 4
```

The early exit (`if count >= k, return`) is important. Without it, we would visit all n nodes even when k = 1. With the early exit, we visit at most k nodes in the best case (plus the depth of the leftmost path).

**Time complexity:** O(H + k) where H is the height of the tree. We traverse down the leftmost path (O(H)), then visit k nodes. For a balanced BST, this is O(log n + k).

### LCA of BST — exploiting the ordering

In a general binary tree, finding the Lowest Common Ancestor requires checking both subtrees (LC 236, O(n)). In a BST, the ordering property lets us do it in O(H) time.

The logic is elegant: if both target values are smaller than the current node, the LCA must be in the left subtree. If both are larger, it must be in the right subtree. Otherwise, the current node is the split point — one target is on each side (or one equals the current node).

```
Find LCA(4, 7) in:
         8
        / \
       3   10
      / \
     1   6
        / \
       4   7

Step 1: node=8, both 4 and 7 < 8  → go left
Step 2: node=3, both 4 and 7 > 3  → go right
Step 3: node=6, 4 < 6 and 7 > 6   → split! LCA = 6
```

### BST Iterator — controlled inorder with a stack

The iterator simulates an inorder traversal but lets the caller control the pace. Instead of visiting all nodes in one recursive call, we maintain an explicit stack.

The key operation is `pushAllLeft`: starting from a node, push it and all its left descendants onto the stack. This sets up the "go as far left as possible" part of inorder traversal.

When `next()` is called, we pop the top node (the leftmost unvisited node), then call `pushAllLeft` on its right child. This handles the "after visiting a node, visit its right subtree" part.

```
Initial: pushAllLeft(8) → stack = [8, 3, 1]  (1 on top)
next(): pop 1, pushAllLeft(1.right=null) → return 1
        stack = [8, 3]
next(): pop 3, pushAllLeft(3.right=6) → stack = [8, 6, 4]
        return 3
next(): pop 4, pushAllLeft(4.right=null) → return 4
        stack = [8, 6]
...continues in sorted order
```

**Space:** O(H) — the stack never holds more than H nodes (the height of the tree). **Time per call:** O(H) worst case, but O(1) amortized — each node is pushed and popped exactly once across all `next()` calls.

## Caution

**Using `int` bounds for validation in C.** If node values can be INT_MIN or INT_MAX, using `int` for bounds causes overflow. Use `long` (as shown in the C code) or pass pointers-to-int where null means "no bound."

**Forgetting that BST does not allow equal values (in most definitions).** The standard BST definition uses strict inequality: left < node < right. If a node equals its parent, `isValidBST` should return false. Some problems allow duplicates — read the constraints carefully.

**LCA assumes both values exist in the tree.** The algorithm does not verify that p and q are actually in the BST. If one is missing, you might return a wrong answer. In an interview, clarify this assumption.

**Modifying the BST during iteration.** The BST Iterator assumes the tree does not change between `next()` calls. Inserting or deleting nodes during iteration invalidates the stack and produces wrong results.

## Tips

- **Validate BST is the gateway problem.** If you understand the range-narrowing technique, you can apply it to many BST problems: finding the closest value, checking if a tree is a valid AVL tree, and more.
- **Kth smallest generalizes.** To find the kth largest, do a reverse inorder walk (right, node, left). Or use the relationship: kth largest = (n - k + 1)th smallest.
- **LCA of BST (LC 235) vs LCA of Binary Tree (LC 236).** The BST version is O(H) because we use ordering to choose a direction. The general version is O(n) because we must check both subtrees. Know both.
- **The BST Iterator pattern is reusable.** Any time you need to "pause and resume" a tree traversal, use an explicit stack. This is the foundation of lazy evaluation on trees.
- These four problems appear in almost every DSA interview involving trees. Master them and you have covered the most common BST patterns.

## Practice Exercises

**Exercise 1 — Closest Value in BST (LC 270)**
Given a BST and a target floating-point value, find the node value closest to the target. Use the BST ordering to decide whether to go left or right, tracking the closest value seen so far. Time: O(H). Implement in both JavaScript and C99.

**Exercise 2 — Convert BST to Sorted Doubly Linked List (LC 426)**
Convert a BST into a circular doubly linked list in-place. The left pointer becomes the "prev" pointer and the right pointer becomes the "next" pointer. Nodes should be in sorted order. Use inorder traversal, maintaining a "prev" pointer. After the traversal, connect the head and tail to make it circular. Implement in both languages.

**Exercise 3 — Kth Smallest with Augmented BST**
Modify the BST node to store a `leftCount` field (number of nodes in its left subtree). With this augmentation, finding the kth smallest takes O(H) time without walking k nodes: if `leftCount + 1 = k`, the current node is the answer; if `k <= leftCount`, go left; otherwise, go right with `k = k - leftCount - 1`. Implement the augmented BST with insert and kthSmallest in both languages. Compare with the non-augmented version.
