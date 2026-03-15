---
id: bst-delete-the-three-cases
phase: 11
phase_title: Binary Search Trees
sequence: 3
title: BST Delete — The Three Cases
hints:
  - Deleting a leaf is trivial, deleting a node with one child means promoting the child, but deleting a node with two children requires finding the inorder successor (or predecessor) to replace it
  - The inorder successor is the smallest node in the right subtree — it has at most one child (right), making it easy to remove after replacement
---

## Description

BST deletion is the most complex BST operation because removing a node from the middle of the tree must preserve the BST property. There are three cases, each with a different strategy.

### Case 1: Deleting a leaf (no children)

Just remove it. The parent's pointer becomes null.

```
Delete 4:
     5            5
    / \          / \
   3   7   →    3   7
  / \            \
 2   4            2
```

### Case 2: Deleting a node with one child

Replace the node with its only child. The child takes its place.

```
Delete 3 (has only left child):
     5            5
    / \          / \
   3   7   →    2   7
  /
 2
```

The parent of 3 (which is 5) now points to 2 instead. The BST property is preserved because everything in 2's subtree was already less than 5.

### Case 3: Deleting a node with two children

This is the tricky case. You can't just remove the node — both subtrees need a parent. The solution: replace the node's value with its **inorder successor** (the smallest value in the right subtree), then delete the successor.

```
Delete 5 (has two children):

Step 1: Find inorder successor of 5 → it's 6 (smallest in right subtree)
Step 2: Replace 5's value with 6
Step 3: Delete 6 from the right subtree (it's a leaf or has one child)

     5            6
    / \          / \
   3   8   →    3   8
      / \          \
     6   9          9
```

Why the inorder successor? It's the smallest value greater than the deleted node — so it satisfies the BST property for both subtrees. And crucially, the successor has **at most one child** (it can't have a left child, because then that left child would be smaller and be the successor instead). So deleting the successor is Case 1 or Case 2 — easy.

You could also use the **inorder predecessor** (largest in the left subtree) — it works symmetrically.

## Pseudocode

```
FUNCTION delete(node, value)
    IF node IS null
        RETURN null                  // value not found

    IF value < node.data
        SET node.left ← delete(node.left, value)
    ELSE IF value > node.data
        SET node.right ← delete(node.right, value)
    ELSE
        // Found the node to delete!

        // Case 1: Leaf (no children)
        IF node.left IS null AND node.right IS null
            RETURN null

        // Case 2: One child
        IF node.left IS null
            RETURN node.right        // replace with right child
        IF node.right IS null
            RETURN node.left         // replace with left child

        // Case 3: Two children
        // Find inorder successor (smallest in right subtree)
        SET successor ← findMin(node.right)
        SET node.data ← successor.data     // copy successor's value
        SET node.right ← delete(node.right, successor.data)  // delete successor

    RETURN node

FUNCTION findMin(node)
    WHILE node.left IS NOT null
        SET node ← node.left
    RETURN node
```

## JavaScript Implementation

```javascript
// bst-delete.js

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

function insert(node, value) {
    if (node === null) return new TreeNode(value);
    if (value < node.data) node.left = insert(node.left, value);
    else if (value > node.data) node.right = insert(node.right, value);
    return node;
}

function buildBST(values) {
    let root = null;
    for (const v of values) root = insert(root, v);
    return root;
}

function inorder(node, result = []) {
    if (node === null) return result;
    inorder(node.left, result);
    result.push(node.data);
    inorder(node.right, result);
    return result;
}

function findMin(node) {
    while (node.left !== null) node = node.left;
    return node;
}

function isValidBST(node, min = -Infinity, max = Infinity) {
    if (node === null) return true;
    if (node.data <= min || node.data >= max) return false;
    return isValidBST(node.left, min, node.data) &&
           isValidBST(node.right, node.data, max);
}

// === BST DELETE ===

function deleteNode(node, value) {
    if (node === null) return null;  // not found

    if (value < node.data) {
        node.left = deleteNode(node.left, value);
    } else if (value > node.data) {
        node.right = deleteNode(node.right, value);
    } else {
        // Found the node!

        // Case 1: Leaf
        if (node.left === null && node.right === null) {
            return null;
        }

        // Case 2: One child
        if (node.left === null) return node.right;
        if (node.right === null) return node.left;

        // Case 3: Two children
        // Find inorder successor (smallest in right subtree)
        const successor = findMin(node.right);
        node.data = successor.data;            // copy value
        node.right = deleteNode(node.right, successor.data);  // delete successor
    }
    return node;
}

// === DEMO 1: All three cases ===

console.log("=== Case 1: Delete a leaf ===");
let tree = buildBST([8, 3, 10, 1, 6, 14, 4, 7]);
console.log("Before (delete 4):");
printTree(tree, "", false);
tree = deleteNode(tree, 4);
console.log("After:");
printTree(tree, "", false);
console.log(`Valid BST: ${isValidBST(tree)}, Inorder: [${inorder(tree)}]`);

console.log("\n=== Case 2: Delete node with one child ===");
tree = buildBST([8, 3, 10, 1, 6, 14, 4, 7]);
console.log("Before (delete 10, has right child 14):");
printTree(tree, "", false);
tree = deleteNode(tree, 10);
console.log("After:");
printTree(tree, "", false);
console.log(`Valid BST: ${isValidBST(tree)}, Inorder: [${inorder(tree)}]`);

console.log("\n=== Case 3: Delete node with two children ===");
tree = buildBST([8, 3, 10, 1, 6, 14, 4, 7]);
console.log("Before (delete 3, has children 1 and 6):");
printTree(tree, "", false);
console.log(`  Inorder successor of 3 = ${findMin(tree.left.right).data}`);
tree = deleteNode(tree, 3);
console.log("After (3 replaced by successor 4):");
printTree(tree, "", false);
console.log(`Valid BST: ${isValidBST(tree)}, Inorder: [${inorder(tree)}]`);

// === DEMO 2: Delete root ===

console.log("\n=== Delete root (case 3) ===");
tree = buildBST([8, 3, 10, 1, 6, 14, 4, 7]);
console.log("Before (delete root 8):");
printTree(tree, "", false);
console.log(`  Inorder successor of 8 = ${findMin(tree.right).data}`);
tree = deleteNode(tree, 8);
console.log("After (8 replaced by 10):");
printTree(tree, "", false);
console.log(`Valid BST: ${isValidBST(tree)}, Inorder: [${inorder(tree)}]`);

// === DEMO 3: Delete non-existent ===

console.log("\n=== Delete non-existent value ===");
tree = buildBST([5, 3, 7]);
const beforeInorder = inorder(tree).join(",");
tree = deleteNode(tree, 99);
const afterInorder = inorder(tree).join(",");
console.log(`Delete 99 from [5,3,7]: tree unchanged = ${beforeInorder === afterInorder}`);

// === DEMO 4: Delete all nodes ===

console.log("\n=== Delete all nodes one by one ===");
tree = buildBST([5, 3, 7, 2, 4, 6, 8]);
const deleteOrder = [2, 8, 3, 7, 5, 4, 6];
for (const v of deleteOrder) {
    tree = deleteNode(tree, v);
    const remaining = inorder(tree);
    console.log(`  delete(${v}): remaining = [${remaining}], valid = ${isValidBST(tree)}`);
}

// === DEMO 5: Using predecessor instead of successor ===

console.log("\n=== Predecessor vs Successor approach ===");
function deleteWithPredecessor(node, value) {
    if (node === null) return null;
    if (value < node.data) {
        node.left = deleteWithPredecessor(node.left, value);
    } else if (value > node.data) {
        node.right = deleteWithPredecessor(node.right, value);
    } else {
        if (node.left === null) return node.right;
        if (node.right === null) return node.left;

        // Find predecessor (largest in left subtree)
        let pred = node.left;
        while (pred.right !== null) pred = pred.right;
        node.data = pred.data;
        node.left = deleteWithPredecessor(node.left, pred.data);
    }
    return node;
}

let tree1 = buildBST([8, 3, 10, 1, 6, 14, 4, 7]);
let tree2 = buildBST([8, 3, 10, 1, 6, 14, 4, 7]);
tree1 = deleteNode(tree1, 8);               // uses successor (10)
tree2 = deleteWithPredecessor(tree2, 8);     // uses predecessor (7)

console.log("Delete 8 using successor:");
printTree(tree1, "", false);
console.log("Delete 8 using predecessor:");
printTree(tree2, "", false);
console.log("Both are valid BSTs with same inorder:");
console.log(`  Successor:   [${inorder(tree1)}]`);
console.log(`  Predecessor: [${inorder(tree2)}]`);

// Expected output:
// Case 1: leaf removed, tree unchanged otherwise
// Case 2: child promoted to parent's position
// Case 3: successor replaces deleted node
// Delete root: successor takes over
// All deletions maintain valid BST
```

## C99 Implementation

```c
/* bst-delete.c */
/* Compile: gcc -std=c99 -Wall bst-delete.c -o bst-delete */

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

TreeNode *insert(TreeNode *node, int value) {
    if (!node) return createNode(value);
    if (value < node->data) node->left = insert(node->left, value);
    else if (value > node->data) node->right = insert(node->right, value);
    return node;
}

TreeNode *buildBST(int *values, int n) {
    TreeNode *root = NULL;
    for (int i = 0; i < n; i++) root = insert(root, values[i]);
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

void inorder(TreeNode *node) {
    if (!node) return;
    inorder(node->left);
    printf("%d ", node->data);
    inorder(node->right);
}

TreeNode *findMin(TreeNode *node) {
    while (node->left) node = node->left;
    return node;
}

int isValidBST(TreeNode *node, long min, long max) {
    if (!node) return 1;
    if (node->data <= min || node->data >= max) return 0;
    return isValidBST(node->left, min, node->data) &&
           isValidBST(node->right, node->data, max);
}

/* === BST DELETE === */

TreeNode *deleteNode(TreeNode *node, int value) {
    if (node == NULL) return NULL;

    if (value < node->data) {
        node->left = deleteNode(node->left, value);
    } else if (value > node->data) {
        node->right = deleteNode(node->right, value);
    } else {
        /* Found the node */

        /* Case 1: Leaf */
        if (node->left == NULL && node->right == NULL) {
            free(node);
            return NULL;
        }

        /* Case 2: One child */
        if (node->left == NULL) {
            TreeNode *right = node->right;
            free(node);
            return right;
        }
        if (node->right == NULL) {
            TreeNode *left = node->left;
            free(node);
            return left;
        }

        /* Case 3: Two children */
        TreeNode *successor = findMin(node->right);
        node->data = successor->data;
        node->right = deleteNode(node->right, successor->data);
    }
    return node;
}

int main(void) {
    /* === Case 1: Delete leaf === */
    printf("=== Case 1: Delete leaf (4) ===\n");
    int vals[] = {8, 3, 10, 1, 6, 14, 4, 7};
    TreeNode *tree = buildBST(vals, 8);
    printf("Before:\n");
    printTree(tree);
    tree = deleteNode(tree, 4);
    printf("After:\n");
    printTree(tree);
    printf("Valid: %s, Inorder: ", isValidBST(tree, LONG_MIN, LONG_MAX) ? "yes" : "no");
    inorder(tree);
    printf("\n");
    freeTree(tree);

    /* === Case 2: One child === */
    printf("\n=== Case 2: Delete node with one child (10) ===\n");
    tree = buildBST(vals, 8);
    printf("Before:\n");
    printTree(tree);
    tree = deleteNode(tree, 10);
    printf("After:\n");
    printTree(tree);
    printf("Valid: %s, Inorder: ", isValidBST(tree, LONG_MIN, LONG_MAX) ? "yes" : "no");
    inorder(tree);
    printf("\n");
    freeTree(tree);

    /* === Case 3: Two children === */
    printf("\n=== Case 3: Delete node with two children (3) ===\n");
    tree = buildBST(vals, 8);
    printf("Before:\n");
    printTree(tree);
    printf("Inorder successor of 3 = %d\n", findMin(tree->left->right)->data);
    tree = deleteNode(tree, 3);
    printf("After:\n");
    printTree(tree);
    printf("Valid: %s, Inorder: ", isValidBST(tree, LONG_MIN, LONG_MAX) ? "yes" : "no");
    inorder(tree);
    printf("\n");
    freeTree(tree);

    /* === Delete root === */
    printf("\n=== Delete root (8) ===\n");
    tree = buildBST(vals, 8);
    printf("Successor of 8 = %d\n", findMin(tree->right)->data);
    tree = deleteNode(tree, 8);
    printf("After:\n");
    printTree(tree);
    printf("Valid: %s\n", isValidBST(tree, LONG_MIN, LONG_MAX) ? "yes" : "no");
    freeTree(tree);

    /* === Delete all === */
    printf("\n=== Delete all nodes ===\n");
    tree = buildBST(vals, 8);
    int deleteOrder[] = {4, 14, 1, 7, 6, 3, 10, 8};
    for (int i = 0; i < 8; i++) {
        tree = deleteNode(tree, deleteOrder[i]);
        printf("  delete(%d): inorder = ", deleteOrder[i]);
        if (tree) inorder(tree);
        else printf("(empty)");
        printf("\n");
    }

    return 0;
}

/* Expected output:
   Case 1: leaf removed
   Case 2: child promoted
   Case 3: successor replaces deleted node
   Root deletion works
   All nodes deleted one by one
*/
```

## Explanation

### Case 3 in detail

Delete node 3 from:
```
         8
        / \
       3   10
      / \    \
     1   6   14
        / \
       4   7
```

Step 1: Find inorder successor of 3 → go to right child (6), then go left until null → 4 is the successor.

Step 2: Copy successor's value: node 3 becomes node 4.

Step 3: Delete the original 4 from the right subtree of (now) 4. Node 4 (the original) was a leaf → Case 1 deletion.

```
Result:
         8
        / \
       4   10
      / \    \
     1   6   14
          \
           7
```

Check: inorder = [1, 4, 6, 7, 8, 10, 14] ✓ — still sorted!

### Why the successor has at most one child

The inorder successor is the **leftmost** node in the right subtree. By definition, it has no left child (otherwise that left child would be smaller and be the leftmost node instead). So the successor is either:
- A **leaf** (Case 1 deletion) — most common
- A node with only a **right** child (Case 2 deletion)

Either way, deleting the successor is easy. This is the elegance of the algorithm — Case 3 reduces to Case 1 or 2.

### Memory management in C

In the JavaScript implementation, we just set pointers to null and let garbage collection handle cleanup. In C, we must explicitly `free` the deleted node:

```c
// Case 1: Leaf
free(node);
return NULL;

// Case 2: One child — free the node, return the surviving child
TreeNode *child = node->right;  // (or node->left)
free(node);
return child;

// Case 3: We don't free the node — we overwrite its data
// The successor node gets freed when we recursively delete it
```

### Successor vs predecessor

Both approaches are correct:

| Delete 8 using... | Replacement | Result |
|-------------------|-------------|--------|
| Successor (min of right) | 10 | Left subtree unchanged, right loses 10 |
| Predecessor (max of left) | 7 | Right subtree unchanged, left loses 7 |

Alternating between successor and predecessor can help keep the tree balanced after many deletions. Some implementations choose randomly.

## Caution

**"Just remove the node and reattach both subtrees."** You can't reattach two subtrees to one parent slot. The node being deleted had one parent pointer pointing to it — that pointer can only point to one replacement node, not two.

**"The successor is always a leaf."** It can have a right child. The successor is the leftmost node in the right subtree — it has no left child, but it might have a right child.

**"Deletion doesn't affect tree balance."** Repeated deletions can make a balanced tree unbalanced. After many insert/delete cycles, the tree can drift toward degenerate shapes. Balanced trees (AVL, Red-Black) fix this.

**"In C, Case 3 leaks memory."** No — Case 3 copies the successor's value into the current node, then recursively deletes the successor node (which calls `free` in Case 1 or 2). The original node structure survives; the successor's node structure is freed.

## Tips

- **The delete operation is the most common BST interview question.** Practice until you can implement it from memory. Draw the three cases on paper.
- **In practice, "lazy deletion" is sometimes used:** mark nodes as deleted instead of actually removing them. This avoids the complexity of restructuring but wastes memory.
- **For the canvas visualization:** show the three cases with different colors. For Case 3, animate the successor traveling up to replace the deleted node, then show the successor's original position being removed.
- Next: what happens when BSTs degenerate — and why we need balanced trees.

## Practice Exercises

**Exercise 1 — Delete and verify**
Build a BST from `[50, 30, 70, 20, 40, 60, 80, 35, 45]`. Perform these deletions in order: delete 20 (leaf), delete 30 (two children), delete 50 (root, two children). After each deletion, print the tree and verify the BST property using inorder traversal. Implement in both languages.

**Exercise 2 — Delete using predecessor**
Implement `deleteWithPredecessor` that uses the inorder predecessor (maximum of left subtree) instead of the successor. Build BST `[10, 5, 15, 3, 7, 12, 18]` and delete 10 using both methods. Compare the resulting tree shapes. Implement in both languages.

**Exercise 3 — Count operations**
Modify delete to count comparisons and pointer reassignments. Build a BST of 100 random values, then delete all of them in random order. Report total comparisons and pointer changes. Repeat for sorted values. Which case is most common? Implement in both languages.
