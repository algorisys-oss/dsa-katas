---
id: serialize-deserialize-and-morris-traversal
phase: 33
phase_title: Tree Problem Patterns
sequence: 6
title: "Serialize/Deserialize and Morris Traversal"
hints:
  - For serialize/deserialize, use pre-order with a sentinel like "#" for missing children — the sentinel is what makes the string uniquely decodable
  - Morris traversal threads the right pointer of each node's inorder predecessor back to the node itself, then unthreads it, achieving O(1) extra space
---

## Description

This tutorial closes Phase 33 with two more tree patterns that look nothing alike but both deal with the same hidden question: *how do you express a tree's structure when you cannot use unbounded extra memory?*

- **Serialize and Deserialize a Binary Tree (LC 297)** — convert a tree into a string and back. The string must encode the structure precisely enough that deserialization rebuilds the **same** tree.
- **Morris Inorder Traversal** — walk a binary tree in inorder using **O(1) extra space**. Recursion uses O(h) stack space; an explicit stack uses O(h) heap space; Morris uses neither. The trick is to temporarily borrow the tree's own unused right pointers to remember where to come back to.

Why pair these two? Because both push the limits of what we usually take for granted. Serialization forces us to ask *what does it mean for a tree shape to be uniquely recoverable?* Morris forces us to ask *do we really need a stack?* The answers are surprisingly elegant.

```
Tree:
        1
       / \
      2   3
         / \
        4   5

Serialized (pre-order, # = null):
"1,2,#,#,3,4,#,#,5,#,#"

Deserialized: rebuild the exact same tree.
```

For Morris we will see that during the walk, the tree temporarily looks "broken" — some leaf's right pointer suddenly points back up to a higher node. By the time the algorithm finishes, every pointer is restored to its original value. The walk leaves no trace.

## Pseudocode

### Serialize (pre-order with sentinel)

```
FUNCTION serialize(root)
    SET parts ← empty list
    serializeHelper(root, parts)
    RETURN join(parts, ",")

FUNCTION serializeHelper(node, parts)
    IF node IS null
        APPEND "#" to parts
        RETURN
    APPEND node.data to parts
    serializeHelper(node.left, parts)
    serializeHelper(node.right, parts)
```

### Deserialize (consume tokens via a shared cursor)

```
FUNCTION deserialize(s)
    SET tokens ← split(s, ",")
    SET cursor ← 0       // shared across recursive calls
    RETURN deserializeHelper(tokens, cursor)

FUNCTION deserializeHelper(tokens, cursor)
    SET t ← tokens[cursor]
    SET cursor ← cursor + 1            // advance past consumed token
    IF t = "#"
        RETURN null
    SET node ← new TreeNode(parse(t))
    SET node.left  ← deserializeHelper(tokens, cursor)
    SET node.right ← deserializeHelper(tokens, cursor)
    RETURN node
```

### Morris Inorder Traversal

```
FUNCTION morrisInorder(root)
    SET current ← root
    WHILE current IS NOT null
        IF current.left IS null
            VISIT current.data        // no left subtree → output now
            SET current ← current.right
        ELSE
            // Find the inorder predecessor of current — the rightmost
            // node in current's left subtree.
            SET pred ← current.left
            WHILE pred.right IS NOT null AND pred.right ≠ current
                SET pred ← pred.right

            IF pred.right IS null
                // First time we see current — thread the predecessor
                // so we can return to current later.
                SET pred.right ← current
                SET current ← current.left
            ELSE
                // We are returning via the thread → unthread, visit, go right.
                SET pred.right ← null
                VISIT current.data
                SET current ← current.right
```

## JavaScript Implementation

```javascript
// serialize-deserialize-and-morris.js

class TreeNode {
    constructor(data) {
        this.data = data;
        this.left = null;
        this.right = null;
    }
}

// === SERIALIZE / DESERIALIZE (LC 297) ===

function serialize(root) {
    const parts = [];

    function helper(node) {
        if (node === null) {
            parts.push("#");
            return;
        }
        parts.push(String(node.data));
        helper(node.left);
        helper(node.right);
    }

    helper(root);
    return parts.join(",");
}

function deserialize(s) {
    const tokens = s.split(",");
    // Use an object so all recursive calls share the same cursor.
    const state = { i: 0 };

    function helper() {
        const t = tokens[state.i++];
        if (t === "#") return null;
        const node = new TreeNode(Number(t));
        node.left = helper();
        node.right = helper();
        return node;
    }

    return helper();
}

// === MORRIS INORDER TRAVERSAL (O(1) extra space) ===

function morrisInorder(root) {
    const visited = [];
    let current = root;

    while (current !== null) {
        if (current.left === null) {
            // No left subtree — visit and move right.
            visited.push(current.data);
            current = current.right;
        } else {
            // Find the inorder predecessor of `current`.
            let pred = current.left;
            while (pred.right !== null && pred.right !== current) {
                pred = pred.right;
            }

            if (pred.right === null) {
                // First visit: install the thread.
                pred.right = current;
                current = current.left;
            } else {
                // Second visit: remove the thread, visit current, go right.
                pred.right = null;
                visited.push(current.data);
                current = current.right;
            }
        }
    }

    return visited;
}

// For comparison: standard recursive inorder (uses O(h) stack space).
function recursiveInorder(root) {
    const visited = [];
    function walk(node) {
        if (node === null) return;
        walk(node.left);
        visited.push(node.data);
        walk(node.right);
    }
    walk(root);
    return visited;
}

// === DEMOS ===

// Build the test tree:
//        1
//       / \
//      2   3
//         / \
//        4   5
const tree = new TreeNode(1);
tree.left = new TreeNode(2);
tree.right = new TreeNode(3);
tree.right.left = new TreeNode(4);
tree.right.right = new TreeNode(5);

console.log("=== Serialize / Deserialize (LC 297) ===");
const encoded = serialize(tree);
console.log(`Serialized: "${encoded}"`);

const decoded = deserialize(encoded);
const reEncoded = serialize(decoded);
console.log(`Re-serialized: "${reEncoded}"`);
console.log(`Round-trip equal: ${encoded === reEncoded}`);

// Edge case: empty tree
console.log(`Empty tree serializes to: "${serialize(null)}"`);
console.log(`Empty tree deserializes to: ${deserialize("#")}`);

// Edge case: single node
const single = new TreeNode(42);
console.log(`Single node: "${serialize(single)}"`);

console.log("\n=== Morris Inorder Traversal ===");
// Build a BST for Morris:
//          4
//         / \
//        2   6
//       / \ / \
//      1  3 5  7
const bst = new TreeNode(4);
bst.left = new TreeNode(2);
bst.right = new TreeNode(6);
bst.left.left = new TreeNode(1);
bst.left.right = new TreeNode(3);
bst.right.left = new TreeNode(5);
bst.right.right = new TreeNode(7);

console.log(`Recursive inorder: [${recursiveInorder(bst)}]`);
console.log(`Morris inorder:    [${morrisInorder(bst)}]`);

// After Morris finishes, the tree should be untouched. Verify by running it again.
console.log(`Morris (again):    [${morrisInorder(bst)}]`);
console.log("(Same output twice → Morris restored every pointer it touched.)");

// Expected output:
// === Serialize / Deserialize (LC 297) ===
// Serialized: "1,2,#,#,3,4,#,#,5,#,#"
// Re-serialized: "1,2,#,#,3,4,#,#,5,#,#"
// Round-trip equal: true
// Empty tree serializes to: "#"
// Empty tree deserializes to: null
// Single node: "42,#,#"
// === Morris Inorder Traversal ===
// Recursive inorder: [1,2,3,4,5,6,7]
// Morris inorder:    [1,2,3,4,5,6,7]
// Morris (again):    [1,2,3,4,5,6,7]
```

## C99 Implementation

```c
/* serialize-deserialize-and-morris.c */
/* Compile: gcc -std=c99 -Wall serialize-deserialize-and-morris.c -o sdm */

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

/* === SERIALIZE (LC 297) === */
/* We grow a buffer using snprintf into a fixed-size string for simplicity. */

#define BUF_SIZE 4096

static void serializeHelper(TreeNode *node, char *out, int *pos) {
    if (!node) {
        *pos += snprintf(out + *pos, BUF_SIZE - *pos, "#,");
        return;
    }
    *pos += snprintf(out + *pos, BUF_SIZE - *pos, "%d,", node->data);
    serializeHelper(node->left, out, pos);
    serializeHelper(node->right, out, pos);
}

void serialize(TreeNode *root, char *out) {
    int pos = 0;
    out[0] = '\0';
    serializeHelper(root, out, &pos);
    /* Trim the trailing comma to match the JS output, if any was written. */
    if (pos > 0 && out[pos - 1] == ',') out[pos - 1] = '\0';
}

/* === DESERIALIZE (LC 297) === */
/* We tokenize once into an array of (char *) and walk through with a cursor. */

#define MAX_TOKENS 4096

static TreeNode *deserializeHelper(char **tokens, int *cursor) {
    char *t = tokens[(*cursor)++];
    if (strcmp(t, "#") == 0) return NULL;
    TreeNode *node = createNode(atoi(t));
    node->left = deserializeHelper(tokens, cursor);
    node->right = deserializeHelper(tokens, cursor);
    return node;
}

TreeNode *deserialize(const char *s) {
    /* strtok modifies its input — copy first. */
    char *copy = malloc(strlen(s) + 1);
    strcpy(copy, s);

    char *tokens[MAX_TOKENS];
    int n = 0;
    char *tok = strtok(copy, ",");
    while (tok != NULL && n < MAX_TOKENS) {
        tokens[n++] = tok;
        tok = strtok(NULL, ",");
    }

    int cursor = 0;
    TreeNode *root = deserializeHelper(tokens, &cursor);
    free(copy);  /* token pointers become invalid here, but we no longer need them */
    return root;
}

/* === MORRIS INORDER TRAVERSAL === */

void morrisInorder(TreeNode *root, int *out, int *count) {
    *count = 0;
    TreeNode *current = root;

    while (current != NULL) {
        if (current->left == NULL) {
            out[(*count)++] = current->data;
            current = current->right;
        } else {
            TreeNode *pred = current->left;
            while (pred->right != NULL && pred->right != current) {
                pred = pred->right;
            }

            if (pred->right == NULL) {
                pred->right = current;       /* install thread */
                current = current->left;
            } else {
                pred->right = NULL;          /* remove thread */
                out[(*count)++] = current->data;
                current = current->right;
            }
        }
    }
}

void recursiveInorderHelper(TreeNode *n, int *out, int *count) {
    if (!n) return;
    recursiveInorderHelper(n->left, out, count);
    out[(*count)++] = n->data;
    recursiveInorderHelper(n->right, out, count);
}

void recursiveInorder(TreeNode *root, int *out, int *count) {
    *count = 0;
    recursiveInorderHelper(root, out, count);
}

void printArray(const char *label, int *a, int n) {
    printf("%s [", label);
    for (int i = 0; i < n; i++) {
        if (i > 0) printf(",");
        printf("%d", a[i]);
    }
    printf("]\n");
}

int main(void) {
    /* Build:
              1
             / \
            2   3
               / \
              4   5
    */
    TreeNode *tree = createNode(1);
    tree->left = createNode(2);
    tree->right = createNode(3);
    tree->right->left = createNode(4);
    tree->right->right = createNode(5);

    char buf[BUF_SIZE];
    serialize(tree, buf);
    printf("=== Serialize / Deserialize (LC 297) ===\n");
    printf("Serialized: \"%s\"\n", buf);

    TreeNode *decoded = deserialize(buf);
    char buf2[BUF_SIZE];
    serialize(decoded, buf2);
    printf("Re-serialized: \"%s\"\n", buf2);
    printf("Round-trip equal: %s\n", strcmp(buf, buf2) == 0 ? "true" : "false");

    /* Edge cases */
    char emptyBuf[BUF_SIZE];
    serialize(NULL, emptyBuf);
    printf("Empty tree serializes to: \"%s\"\n", emptyBuf);

    TreeNode *single = createNode(42);
    char singleBuf[BUF_SIZE];
    serialize(single, singleBuf);
    printf("Single node: \"%s\"\n", singleBuf);

    /* Morris on a BST:
              4
             / \
            2   6
           / \ / \
          1  3 5  7
    */
    TreeNode *bst = createNode(4);
    bst->left = createNode(2);
    bst->right = createNode(6);
    bst->left->left = createNode(1);
    bst->left->right = createNode(3);
    bst->right->left = createNode(5);
    bst->right->right = createNode(7);

    int out[16];
    int count = 0;

    printf("\n=== Morris Inorder Traversal ===\n");
    recursiveInorder(bst, out, &count);
    printArray("Recursive inorder:", out, count);

    morrisInorder(bst, out, &count);
    printArray("Morris inorder:   ", out, count);

    /* Run Morris a second time — proves the tree was restored. */
    morrisInorder(bst, out, &count);
    printArray("Morris (again):   ", out, count);

    freeTree(tree);
    freeTree(decoded);
    freeTree(single);
    freeTree(bst);
    return 0;
}

/* Expected output:
   === Serialize / Deserialize (LC 297) ===
   Serialized: "1,2,#,#,3,4,#,#,5,#,#"
   Re-serialized: "1,2,#,#,3,4,#,#,5,#,#"
   Round-trip equal: true
   Empty tree serializes to: "#"
   Single node: "42,#,#"
   === Morris Inorder Traversal ===
   Recursive inorder: [1,2,3,4,5,6,7]
   Morris inorder:    [1,2,3,4,5,6,7]
   Morris (again):    [1,2,3,4,5,6,7]
*/
```

## Explanation

### Why pre-order with a sentinel uniquely encodes a tree

A common beginner attempt is "just write the inorder traversal" — but inorder alone does not uniquely determine a binary tree (recall Tutorial 03 of this phase: you need *two* traversals to reconstruct). Pre-order with **explicit null markers**, on the other hand, is uniquely decodable. Why?

Walk the algorithm: at each step we either emit a value (and then recursively encode the left subtree, then the right) or emit `#` (signaling "no node here, stop"). On decode, we read tokens left to right and use the same shape — `#` means "this child is null, return"; anything else means "make a node, then recursively read left, then right." The grammar is unambiguous because every branch — null or not — emits exactly one token before recursing.

```
Tree:       Pre-order tokens (left to right):
   1        1, 2, #, #, 3, 4, #, #, 5, #, #
  / \       │  │  │  │  │  │  │  │  │  │  └─ 5.right = null
 2   3      │  │  │  │  │  │  │  │  │  └──── 5.left  = null
    / \     │  │  │  │  │  │  │  │  └─────── 3.right = node 5
   4   5    │  │  │  │  │  │  │  └────────── 4.right = null
            │  │  │  │  │  │  └───────────── 4.left  = null
            │  │  │  │  │  └──────────────── 3.left  = node 4
            │  │  │  │  └─────────────────── 1.right = node 3 (continues...)
```

### Why the cursor must be shared across recursive calls

In JavaScript, primitive numbers are passed by value — if we wrote `function helper(tokens, i)` and incremented `i` inside, the parent's `i` would not see the change. We have two ways out:

1. Wrap the cursor in an object: `state.i++` mutates a shared object.
2. Use a closure: declare the cursor once outside the helper and let the helper read/write the closed-over variable.

In C we just pass `int *cursor` and dereference. The pseudocode hides this concern but a real implementation must address it.

### Morris traversal — the "borrow and return" idea

Recursion saves return addresses on a stack so we know where to come back to. Morris achieves the same memory of "where to come back to" using the **tree itself** as scratch space. The trick: every leaf has a null right pointer, and many internal nodes have null left pointers. Those are wasted bytes — we temporarily reuse them.

Specifically, before descending into a node's left subtree, we find the **inorder predecessor** (the rightmost node of the left subtree) and set its `right` pointer back to the current node. That is the "thread." Then we go left. When we eventually walk back to the current node via the thread, we know two things: (1) we have finished the left subtree, and (2) we need to remove the thread to leave the tree as we found it.

### Step-by-step trace on a small BST

```
Tree:
       2
      / \
     1   3

current = 2
  current.left = 1, not null
  pred = current.left = 1
  pred.right = null  →  install thread: pred.right = 2
  current = current.left = 1

current = 1
  current.left = null  →  visit 1, current = current.right = 2 (via thread!)

current = 2
  current.left = 1, not null
  pred = current.left = 1
  pred.right = 2 = current  →  remove thread: pred.right = null
  visit 2
  current = current.right = 3

current = 3
  current.left = null  →  visit 3, current = current.right = null

Loop ends. Output: 1, 2, 3.
```

Notice how node 2 is visited *exactly once* (during the second time we reach it, after removing the thread). The thread acts as a "I have already finished the left subtree" marker.

### Why the inner `while` (finding the predecessor) does not break O(n)

It might look like the algorithm is O(n × h) — each outer iteration walks down a chain to find the predecessor. But amortized analysis shows it is O(n):

- Each edge of the original tree is traversed at most a constant number of times: once to install the thread, once to unthread, once when visiting.
- Threaded edges are traversed exactly twice each (once to install, once to remove).
- Total edge traversals: O(n), so total time is O(n).

**Time:** O(n). **Space:** O(1) extra (no recursion stack, no explicit stack — only the constant `current` and `pred` pointers).

Compare with recursive inorder (Phase 13): O(n) time but O(h) space. For a degenerate "linked-list" tree, h = n, and recursion can blow the stack on deep inputs. Morris solves both problems at once, at the cost of mutating the tree mid-walk.

### A subtle invariant: the tree is restored at every loop boundary?

No — the tree is restored only **after the entire traversal completes**. *During* the walk, threads are temporarily present. If another thread of execution reads the tree mid-Morris, it will see broken-looking pointers. This is why Morris is unsuitable for shared trees in concurrent code: it is single-threaded only.

## Caution

**Inorder serialization is not enough.** A naive serialize that emits inorder order without sentinels (e.g., "1,2,3,4,5") cannot rebuild the tree — many different trees produce the same inorder. Always include null markers, or pair with a second traversal. (This is why our serialize uses pre-order with `#`.)

**Sharing the cursor in deserialize.** A common bug is `function helper(tokens, i)` followed by `helper(tokens, i + 1)` — the parent never sees the child's advance. Always use a shared mutable cursor (object, closure, or pointer).

**Morris must complete to leave the tree intact.** If you `break` out of the Morris loop early — say, on finding a target value — some threads may still be installed. Either finish the loop, or before breaking, walk the remaining threads and unthread them.

**Morris mutates the tree.** Even though it restores every pointer, *during execution* the tree is modified. If callers iterate the tree from another thread, or if your tree is a frozen/immutable structure, Morris is not appropriate.

**Predecessor loop termination condition.** The inner loop is `while pred.right != null AND pred.right != current`. Both conditions matter: the first stops at "no thread yet" (so we install one); the second stops at "thread already points to me" (so we remove it). Forgetting either condition leads to an infinite loop.

**`atoi` accepts negative numbers and digits but fails silently on garbage.** In production C, prefer `strtol` with error checking. For this tutorial we trust the serialized format because we produced it ourselves.

## Tips

- Serialize/Deserialize is a "communication protocol" problem — anytime you store a tree to disk, send it over a network, or copy it between processes, you need this. The pre-order-with-sentinel format is one of the cleanest options. Level-order with sentinels is another (used in LeetCode's tree input format) — try implementing it as practice.
- The "shared cursor" trick generalizes. Any problem where a recursive function consumes from a stream of tokens (parsing JSON, expression evaluators, parser combinators) uses the same idea.
- Morris traversal is rarely the *first* tool you reach for, but knowing it exists is what separates someone who memorized solutions from someone who understands the constraints. When an interviewer says "now do it in O(1) extra space," Morris is the answer for inorder. (Pre-order has a Morris variant too — same idea, slightly different visit order.)
- The Morris pattern of "temporarily mutate the structure, then restore it" appears in other algorithms — for example, Tarjan's offline LCA, and some in-place linked-list manipulations. Recognizing it once helps you spot it elsewhere.
- Connection to earlier work: serialize/deserialize is the inverse of "construct tree from traversal" (Tutorial 03 of this phase) — you are designing your own traversal format and committing to its inverse.

## Practice Exercises

**Exercise 1 — Serialize/Deserialize using BFS (level order).**
Reimplement `serialize` and `deserialize` using level-order traversal with `null` sentinels. The encoded string for the example tree should look like `"1,2,3,#,#,4,5,#,#,#,#"` (this matches LeetCode's input format). Use a queue: when serializing, append every child including nulls; when deserializing, pop a parent, read two tokens for its children, push non-null children onto the queue. Compare the output sizes against pre-order on a balanced tree and a skewed tree. Implement in both languages.

**Exercise 2 — Morris Pre-order Traversal.**
Adapt the Morris algorithm to produce pre-order output (root, left, right) instead of inorder. The structural change is small but instructive: visit the node *before* descending into the left subtree (i.e., when you install the thread, not when you remove it). Verify on the example BST — pre-order should be `[4, 2, 1, 3, 6, 5, 7]`. Implement in both languages and confirm the tree is restored after traversal.

**Exercise 3 — Detect tampering with a serialized tree.**
Write a function `isValidSerialization(s)` that, given a pre-order-with-null serialization string, decides whether it could have come from any binary tree — without actually building the tree. Hint: track "available slots" — start with 1 slot for the root; each non-null token consumes one slot and produces two; each `#` consumes one slot and produces zero. The string is valid if and only if at the end, slots reach exactly 0 with no underflow along the way. Implement in both languages and test with `"1,#,#"` (valid), `"1,#,#,#"` (invalid — extra token), `"1,#"` (invalid — missing token), and `"9,3,4,#,#,1,#,#,2,#,6,#,#"` (valid).
