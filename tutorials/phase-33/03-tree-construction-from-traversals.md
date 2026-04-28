---
id: tree-construction-from-traversals
phase: 33
phase_title: Tree Problem Patterns
sequence: 3
title: "Tree Construction from Traversals"
hints:
  - The first element of preorder (or the last element of postorder) is always the root — use it to split the inorder array into left and right subtrees
  - Build a hash map from value to index in the inorder array so you can find the root's position in O(1) instead of scanning each time
  - For serialization, use preorder with null markers so you can reconstruct the tree without needing a second traversal
---

## Description

In Phase 13 Tutorial 03 you learned three traversals — preorder, inorder, and postorder. Each produces a different ordering of the same tree. Now we ask the reverse question: given a traversal output, can you rebuild the original tree?

One traversal alone is not enough. Given preorder `[1, 2, 3]`, many trees could produce it. But two traversals together (with the right combination) uniquely determine the tree structure — as long as all values are distinct.

The key insight comes from understanding what each traversal tells you:
- **Preorder** visits root first — so `preorder[0]` is the root of the tree (or subtree)
- **Postorder** visits root last — so `postorder[last]` is the root
- **Inorder** splits left and right — everything before the root is the left subtree, everything after is the right subtree

```
Preorder:  [3, 9, 20, 15, 7]    root is always first: 3
Inorder:   [9, 3, 15, 20, 7]    root splits left/right

Step 1: root = 3
        inorder left of 3:  [9]        → left subtree
        inorder right of 3: [15, 20, 7] → right subtree

Step 2: Next preorder element = 9 → root of left subtree
        inorder [9]: no children → leaf

Step 3: Next preorder element = 20 → root of right subtree
        inorder left of 20:  [15] → left child
        inorder right of 20: [7]  → right child

Result:
         3
        / \
       9   20
          /  \
        15    7
```

We will cover three problems:
- **Construct from Preorder + Inorder** (LC 105)
- **Construct from Postorder + Inorder** (LC 106)
- **Serialize and Deserialize** (LC 297)

## Pseudocode

### Build from Preorder + Inorder (LC 105)

```
FUNCTION buildTree(preorder, inorder)
    SET indexMap ← hash map of {value → index} for inorder
    SET preIdx ← 0

    FUNCTION build(inLeft, inRight)
        IF inLeft > inRight
            RETURN null
        SET rootVal ← preorder[preIdx]
        SET preIdx ← preIdx + 1
        SET node ← new TreeNode(rootVal)

        SET inRootIdx ← indexMap[rootVal]
        node.left ← build(inLeft, inRootIdx - 1)
        node.right ← build(inRootIdx + 1, inRight)

        RETURN node

    RETURN build(0, length(inorder) - 1)
```

### Build from Postorder + Inorder (LC 106)

```
FUNCTION buildTree(inorder, postorder)
    SET indexMap ← hash map of {value → index} for inorder
    SET postIdx ← length(postorder) - 1

    FUNCTION build(inLeft, inRight)
        IF inLeft > inRight
            RETURN null
        SET rootVal ← postorder[postIdx]
        SET postIdx ← postIdx - 1
        SET node ← new TreeNode(rootVal)

        SET inRootIdx ← indexMap[rootVal]
        node.right ← build(inRootIdx + 1, inRight)     ← right FIRST
        node.left ← build(inLeft, inRootIdx - 1)

        RETURN node

    RETURN build(0, length(inorder) - 1)
```

### Serialize and Deserialize (LC 297)

```
FUNCTION serialize(root)
    SET result ← empty list
    FUNCTION preorderSerialize(node)
        IF node IS null
            APPEND "N" TO result
            RETURN
        APPEND node.data TO result
        preorderSerialize(node.left)
        preorderSerialize(node.right)
    CALL preorderSerialize(root)
    RETURN join result with ","

FUNCTION deserialize(data)
    SET tokens ← split data by ","
    SET idx ← 0

    FUNCTION build()
        IF tokens[idx] = "N"
            SET idx ← idx + 1
            RETURN null
        SET node ← new TreeNode(tokens[idx])
        SET idx ← idx + 1
        node.left ← build()
        node.right ← build()
        RETURN node

    RETURN build()
```

## JavaScript Implementation

```javascript
// tree-construction.js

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

// Helper: collect traversal orders for verification
function preorder(node, result = []) {
    if (!node) return result;
    result.push(node.data);
    preorder(node.left, result);
    preorder(node.right, result);
    return result;
}

function inorder(node, result = []) {
    if (!node) return result;
    inorder(node.left, result);
    result.push(node.data);
    inorder(node.right, result);
    return result;
}

function postorder(node, result = []) {
    if (!node) return result;
    postorder(node.left, result);
    postorder(node.right, result);
    result.push(node.data);
    return result;
}

// === BUILD FROM PREORDER + INORDER (LC 105) ===

function buildFromPreIn(preorderArr, inorderArr) {
    // Map each inorder value to its index for O(1) lookup
    const indexMap = new Map();
    inorderArr.forEach((val, idx) => indexMap.set(val, idx));

    let preIdx = 0;  // tracks which preorder element is the next root

    function build(inLeft, inRight) {
        if (inLeft > inRight) return null;

        const rootVal = preorderArr[preIdx];
        preIdx++;
        const node = new TreeNode(rootVal);

        // Find where this root sits in the inorder array
        const inRootIdx = indexMap.get(rootVal);

        // Everything left of inRootIdx is the left subtree
        // Everything right of inRootIdx is the right subtree
        node.left = build(inLeft, inRootIdx - 1);
        node.right = build(inRootIdx + 1, inRight);

        return node;
    }

    return build(0, inorderArr.length - 1);
}

// === BUILD FROM POSTORDER + INORDER (LC 106) ===

function buildFromPostIn(inorderArr, postorderArr) {
    const indexMap = new Map();
    inorderArr.forEach((val, idx) => indexMap.set(val, idx));

    let postIdx = postorderArr.length - 1;  // start from end

    function build(inLeft, inRight) {
        if (inLeft > inRight) return null;

        const rootVal = postorderArr[postIdx];
        postIdx--;
        const node = new TreeNode(rootVal);

        const inRootIdx = indexMap.get(rootVal);

        // IMPORTANT: build RIGHT subtree first because postorder
        // processes right subtree roots before left subtree roots
        // when reading backwards
        node.right = build(inRootIdx + 1, inRight);
        node.left = build(inLeft, inRootIdx - 1);

        return node;
    }

    return build(0, inorderArr.length - 1);
}

// === SERIALIZE AND DESERIALIZE (LC 297) ===

function serialize(root) {
    const parts = [];

    function helper(node) {
        if (node === null) {
            parts.push("N");
            return;
        }
        parts.push(String(node.data));
        helper(node.left);
        helper(node.right);
    }

    helper(root);
    return parts.join(",");
}

function deserialize(data) {
    const tokens = data.split(",");
    let idx = 0;

    function build() {
        if (tokens[idx] === "N") {
            idx++;
            return null;
        }
        const node = new TreeNode(parseInt(tokens[idx]));
        idx++;
        node.left = build();
        node.right = build();
        return node;
    }

    return build();
}

// === DEMOS ===

console.log("=== Build from Preorder + Inorder (LC 105) ===");
const pre1 = [3, 9, 20, 15, 7];
const ino1 = [9, 3, 15, 20, 7];
console.log(`Preorder: [${pre1}]`);
console.log(`Inorder:  [${ino1}]`);
const tree1 = buildFromPreIn(pre1, ino1);
console.log("Reconstructed tree:");
printTree(tree1, "", false);

// Verify
console.log(`Verify preorder:  [${preorder(tree1)}]`);
console.log(`Verify inorder:   [${inorder(tree1)}]`);

console.log("\n=== Build from Postorder + Inorder (LC 106) ===");
const post2 = [9, 15, 7, 20, 3];
const ino2 = [9, 3, 15, 20, 7];
console.log(`Postorder: [${post2}]`);
console.log(`Inorder:   [${ino2}]`);
const tree2 = buildFromPostIn(ino2, post2);
console.log("Reconstructed tree:");
printTree(tree2, "", false);

console.log(`Verify postorder: [${postorder(tree2)}]`);
console.log(`Verify inorder:   [${inorder(tree2)}]`);

console.log("\n=== Serialize / Deserialize (LC 297) ===");
const tree3 = new TreeNode(1);
tree3.left = new TreeNode(2);
tree3.right = new TreeNode(3);
tree3.right.left = new TreeNode(4);
tree3.right.right = new TreeNode(5);

console.log("Original tree:");
printTree(tree3, "", false);

const serialized = serialize(tree3);
console.log(`Serialized: "${serialized}"`);

const restored = deserialize(serialized);
console.log("Deserialized tree:");
printTree(restored, "", false);

console.log(`Match: ${serialize(restored) === serialized}`);

// Null tree
console.log(`\nNull tree serialized: "${serialize(null)}"`);
const nullRestored = deserialize("N");
console.log(`Null tree deserialized: ${nullRestored}`);

// Expected output:
// === Build from Preorder + Inorder (LC 105) ===
// Preorder: [3,9,20,15,7]
// Inorder:  [9,3,15,20,7]
// Reconstructed tree:
//     ┌── 7
// ┌── 20
// │   └── 15
// 3
// └── 9
// Verify preorder:  [3,9,20,15,7]
// Verify inorder:   [9,3,15,20,7]
//
// === Build from Postorder + Inorder (LC 106) ===
// (same tree reconstructed)
//
// === Serialize / Deserialize (LC 297) ===
// Serialized: "1,2,N,N,3,4,N,N,5,N,N"
// Match: true
// Null tree serialized: "N"
// Null tree deserialized: null
```

## C99 Implementation

```c
/* tree-construction.c */
/* Compile: gcc -std=c99 -Wall tree-construction.c -o tree-construction */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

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

/* Simple hash map: value -> index (works for values -1000..1000) */
#define MAP_OFFSET 1001
#define MAP_SIZE 2002
int indexMap[MAP_SIZE];

void buildIndexMap(int arr[], int len) {
    memset(indexMap, -1, sizeof(indexMap));
    for (int i = 0; i < len; i++) {
        indexMap[arr[i] + MAP_OFFSET] = i;
    }
}

int lookupIndex(int val) {
    return indexMap[val + MAP_OFFSET];
}

/* === BUILD FROM PREORDER + INORDER (LC 105) === */

int preIdx;

TreeNode *buildPreIn(int preorder[], int inLeft, int inRight) {
    if (inLeft > inRight) return NULL;

    int rootVal = preorder[preIdx++];
    TreeNode *node = createNode(rootVal);

    int inRootIdx = lookupIndex(rootVal);

    /* Left subtree first (matches preorder's left-before-right) */
    node->left = buildPreIn(preorder, inLeft, inRootIdx - 1);
    node->right = buildPreIn(preorder, inRootIdx + 1, inRight);

    return node;
}

TreeNode *buildFromPreIn(int preorder[], int inorderArr[], int len) {
    buildIndexMap(inorderArr, len);
    preIdx = 0;
    return buildPreIn(preorder, 0, len - 1);
}

/* === BUILD FROM POSTORDER + INORDER (LC 106) === */

int postIdx;

TreeNode *buildPostIn(int postorder[], int inLeft, int inRight) {
    if (inLeft > inRight) return NULL;

    int rootVal = postorder[postIdx--];
    TreeNode *node = createNode(rootVal);

    int inRootIdx = lookupIndex(rootVal);

    /* Right subtree first (reading postorder backwards) */
    node->right = buildPostIn(postorder, inRootIdx + 1, inRight);
    node->left = buildPostIn(postorder, inLeft, inRootIdx - 1);

    return node;
}

TreeNode *buildFromPostIn(int inorderArr[], int postorder[], int len) {
    buildIndexMap(inorderArr, len);
    postIdx = len - 1;
    return buildPostIn(postorder, 0, len - 1);
}

/* === SERIALIZE / DESERIALIZE (LC 297) === */

#define BUF_SIZE 4096

void serializeHelper(TreeNode *node, char *buf) {
    if (!node) {
        strcat(buf, "N,");
        return;
    }
    char tmp[16];
    sprintf(tmp, "%d,", node->data);
    strcat(buf, tmp);
    serializeHelper(node->left, buf);
    serializeHelper(node->right, buf);
}

char *serialize(TreeNode *root) {
    char *buf = calloc(BUF_SIZE, 1);
    serializeHelper(root, buf);
    /* Remove trailing comma */
    int len = strlen(buf);
    if (len > 0) buf[len - 1] = '\0';
    return buf;
}

/* Tokenize the serialized string */
char *tokens[BUF_SIZE];
int tokenCount;
int tokenIdx;

void tokenize(char *data) {
    tokenCount = 0;
    char *copy = strdup(data);
    char *tok = strtok(copy, ",");
    while (tok) {
        tokens[tokenCount++] = strdup(tok);
        tok = strtok(NULL, ",");
    }
    free(copy);
    tokenIdx = 0;
}

void freeTokens(void) {
    for (int i = 0; i < tokenCount; i++) free(tokens[i]);
}

TreeNode *deserializeHelper(void) {
    if (tokenIdx >= tokenCount) return NULL;
    if (strcmp(tokens[tokenIdx], "N") == 0) {
        tokenIdx++;
        return NULL;
    }
    TreeNode *node = createNode(atoi(tokens[tokenIdx]));
    tokenIdx++;
    node->left = deserializeHelper();
    node->right = deserializeHelper();
    return node;
}

TreeNode *deserializeTree(char *data) {
    tokenize(data);
    TreeNode *root = deserializeHelper();
    freeTokens();
    return root;
}

/* Traversal helpers for verification */
void printPreorder(TreeNode *n) {
    if (!n) return;
    printf("%d ", n->data);
    printPreorder(n->left);
    printPreorder(n->right);
}

void printInorder(TreeNode *n) {
    if (!n) return;
    printInorder(n->left);
    printf("%d ", n->data);
    printInorder(n->right);
}

int main(void) {
    printf("=== Build from Preorder + Inorder (LC 105) ===\n");
    int pre1[] = {3, 9, 20, 15, 7};
    int ino1[] = {9, 3, 15, 20, 7};
    TreeNode *tree1 = buildFromPreIn(pre1, ino1, 5);
    printTree(tree1);
    printf("Verify preorder:  ");
    printPreorder(tree1);
    printf("\nVerify inorder:   ");
    printInorder(tree1);
    printf("\n");

    printf("\n=== Build from Postorder + Inorder (LC 106) ===\n");
    int post2[] = {9, 15, 7, 20, 3};
    int ino2[] = {9, 3, 15, 20, 7};
    TreeNode *tree2 = buildFromPostIn(ino2, post2, 5);
    printTree(tree2);
    printf("Verify inorder:   ");
    printInorder(tree2);
    printf("\n");

    printf("\n=== Serialize / Deserialize (LC 297) ===\n");
    TreeNode *tree3 = createNode(1);
    tree3->left = createNode(2);
    tree3->right = createNode(3);
    tree3->right->left = createNode(4);
    tree3->right->right = createNode(5);

    printf("Original:\n");
    printTree(tree3);

    char *serialized = serialize(tree3);
    printf("Serialized: \"%s\"\n", serialized);

    TreeNode *restored = deserializeTree(serialized);
    printf("Restored:\n");
    printTree(restored);

    char *serialized2 = serialize(restored);
    printf("Match: %s\n", strcmp(serialized, serialized2) == 0 ? "true" : "false");

    /* Null tree */
    char *nullSer = serialize(NULL);
    printf("\nNull serialized: \"%s\"\n", nullSer);

    free(serialized);
    free(serialized2);
    free(nullSer);
    freeTree(tree1);
    freeTree(tree2);
    freeTree(tree3);
    freeTree(restored);
    return 0;
}

/* Expected output:
   === Build from Preorder + Inorder (LC 105) ===
       ┌── 7
   ┌── 20
   │   └── 15
   3
   └── 9
   Verify preorder:  3 9 20 15 7
   Verify inorder:   9 3 15 20 7

   === Build from Postorder + Inorder (LC 106) ===
   (same tree)

   === Serialize / Deserialize (LC 297) ===
   Serialized: "1,2,N,N,3,4,N,N,5,N,N"
   Match: true
   Null serialized: "N"
*/
```

## Explanation

### Why preorder + inorder works

Consider preorder `[3, 9, 20, 15, 7]` and inorder `[9, 3, 15, 20, 7]`.

**Step 1:** Preorder tells us the root is 3. We find 3 in inorder at index 1. Everything to the left of index 1 in inorder — `[9]` — belongs to the left subtree. Everything to the right — `[15, 20, 7]` — belongs to the right subtree.

```
Inorder:  [ 9 | 3 | 15, 20, 7 ]
            ^    ^    ^
          left  root  right
```

**Step 2:** We advance the preorder index. The next value is 9 — the root of the left subtree. In inorder, `[9]` has nothing on either side, so 9 is a leaf.

**Step 3:** Next preorder value is 20 — the root of the right subtree. In inorder, `[15, 20, 7]` splits as `[15]` left of 20 and `[7]` right of 20.

The recursion naturally builds the tree by shrinking the inorder window and advancing through the preorder array.

### Why postorder + inorder requires reversed order

Postorder visits left, right, root. Reading postorder backwards gives root, right, left. So when we consume from the end of the postorder array, we get roots in the order: overall root, then right subtree root, then left subtree root. That is why we must build the right subtree before the left subtree.

```
Postorder:      [9, 15, 7, 20, 3]
Read backward:   3,  20,  7, 15, 9
                root  right...  left...
```

If you accidentally build left before right, the preorder index gets consumed by the wrong subtree and the tree comes out wrong.

### The hash map optimization

Without the hash map, finding the root in the inorder array takes O(n) per level, giving O(n^2) total time. With the hash map, each lookup is O(1), so the total is O(n).

This is a perfect example of the space-time tradeoff: O(n) extra space for the hash map saves us from O(n) to O(1) per lookup.

### Serialization uses null markers

The clever part of serialize/deserialize is encoding null children as "N". This means every node has exactly two children recorded (either a value or "N"). When deserializing, we know exactly when to stop: hitting "N" means "no child here, go back up."

```
Tree:    1
        / \
       2   3

Serialize preorder with nulls:
  visit 1 → "1"
  visit 2 → "2"
  visit null → "N"
  visit null → "N"
  visit 3 → "3"
  visit null → "N"
  visit null → "N"

Result: "1,2,N,N,3,N,N"
```

Deserializing reads tokens left to right, recursively building left then right children. The "N" tokens act as base cases that terminate the recursion.

## Caution

**Duplicate values break the two-traversal approach.** If the tree has duplicate values, the inorder index is ambiguous — you cannot tell which occurrence of a value is the root. LC 105 and 106 guarantee distinct values. Serialization handles duplicates fine because it uses null markers instead of relying on uniqueness.

**Building subtrees in the wrong order for postorder.** This is the number one mistake. With preorder, you build left then right. With postorder (reading backwards), you must build right then left. If you get this backwards, the preorder/postorder index gets consumed by the wrong subtree.

**Off-by-one errors in the inorder window.** When splitting around `inRootIdx`, the left window is `[inLeft, inRootIdx - 1]` and the right is `[inRootIdx + 1, inRight]`. The root itself is excluded from both. Including it causes infinite recursion.

**Forgetting to handle empty subtrees in serialization.** If you skip null markers, the deserializer cannot distinguish between "no left child" and "left child exists." Always encode nulls explicitly.

## Tips

- **Two traversals are needed because one gives structure (inorder) and one gives root order (preorder/postorder).** Neither alone is sufficient for a unique reconstruction.
- **Preorder + postorder** (without inorder) only works if the tree is a full binary tree — every node has 0 or 2 children. Otherwise the reconstruction is ambiguous.
- **Serialization is the practical version** of this problem. Real systems (databases, network protocols) serialize trees all the time. JSON itself is a serialization of a tree structure.
- **The token-index pattern** in deserialization (advancing a global or closure-captured index) appears in many parsing problems. It is essentially a simple recursive descent parser.
- If you are stuck on LC 106, implement LC 105 first. Then the only change is: read postorder from the end and swap the order of left/right recursive calls.

## Practice Exercises

**Exercise 1 — Construct from Preorder (LC 1008)**
Given a preorder traversal of a BST (not a general binary tree), reconstruct the BST. You do not need the inorder array because for a BST, the inorder traversal is just the sorted preorder. But there is a more elegant O(n) approach: pass valid `[min, max]` bounds and only create a node if the next preorder value falls within bounds. Implement both approaches in JavaScript and C99.

**Exercise 2 — Verify Serialization (LC 331)**
Given a serialized string (preorder with "#" for nulls), determine if it is a valid serialization WITHOUT actually building the tree. Hint: count "slots" — start with 1 slot, each non-null node consumes 1 slot and creates 2 new slots, each null consumes 1 slot. The string is valid if and only if we end with 0 slots and never go negative. Implement in both languages.

**Exercise 3 — Level-Order Serialization**
Implement serialize/deserialize using BFS (level-order) instead of preorder. This is actually how LeetCode represents trees in its examples: `[1, 2, 3, null, null, 4, 5]`. Use a queue for both serialization and deserialization. Compare the output size with preorder serialization for different tree shapes (balanced, skewed). Implement in both languages.
