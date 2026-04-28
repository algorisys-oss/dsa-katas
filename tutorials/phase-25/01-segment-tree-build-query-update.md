---
id: segment-tree-build-query-update
phase: 25
phase_title: Advanced Data Structures
sequence: 1
title: Segment Tree — Build, Query, Update
hints:
  - A segment tree stores aggregate values (sum, min, max) for array segments in a binary tree — each leaf is an array element, each internal node stores the combined result of its children
  - Build in O(n), query any range in O(log n), update a single element in O(log n) — much better than recomputing from scratch each time
---

## Description

Imagine you run a chain of 100 stores, and your boss keeps asking questions like:
- "What were total sales for stores 15 through 42?"
- "What's the maximum sales for stores 60 through 80?"

And then: "Store 23 just updated their numbers. Recalculate."

With a plain array, answering a range query takes O(n) — you scan every element in the range. Updating is O(1), but queries are slow. With a prefix sum array, queries become O(1), but updates are O(n) because you must rebuild the prefix sums.

A **segment tree** gives you the best of both worlds: **O(log n) queries AND O(log n) updates**.

### What is a segment tree?

A segment tree is a binary tree where:
- Each **leaf** represents a single array element
- Each **internal node** represents the **aggregate** (sum, min, max, etc.) of a range of elements
- The **root** represents the aggregate of the entire array

```
Array: [2, 5, 1, 4, 9, 3]

Segment tree (sum):
                   [24]              range [0,5]
                  /    \
              [8]       [16]         [0,2]  [3,5]
             /   \     /    \
           [7]   [1] [13]   [3]     [0,1] [2,2] [3,4] [5,5]
          /   \      /   \
        [2]   [5]  [4]   [9]       [0,0] [1,1] [3,3] [4,4]
```

To find the sum of range [1, 4] (elements 5+1+4+9 = 19):
- We don't scan all four elements
- We combine pre-computed subtree results: node[1,1]=5 + node[2,2]=1 + node[3,4]=13 = 19
- Only O(log n) nodes visited!

### Array representation

Like a heap (Phase 14), we store the segment tree in a flat array:
- Root at index 1
- Left child of node `i` at `2*i`
- Right child of node `i` at `2*i + 1`
- Parent of node `i` at `i / 2`

We need an array of size 4n to be safe (accounts for non-power-of-2 sizes).

## Pseudocode

```
// --- Build segment tree ---

FUNCTION build(arr, tree, node, start, end):
    IF start = end:
        tree[node] ← arr[start]       // leaf node
        RETURN

    mid ← (start + end) / 2
    build(arr, tree, 2*node, start, mid)        // build left child
    build(arr, tree, 2*node+1, mid+1, end)      // build right child
    tree[node] ← tree[2*node] + tree[2*node+1]  // combine children


// --- Range query (sum from l to r) ---

FUNCTION query(tree, node, start, end, l, r):
    IF r < start OR end < l:
        RETURN 0                 // range completely outside

    IF l ≤ start AND end ≤ r:
        RETURN tree[node]        // range completely inside

    mid ← (start + end) / 2
    leftSum ← query(tree, 2*node, start, mid, l, r)
    rightSum ← query(tree, 2*node+1, mid+1, end, l, r)
    RETURN leftSum + rightSum


// --- Point update (set arr[idx] = val) ---

FUNCTION update(tree, node, start, end, idx, val):
    IF start = end:
        tree[node] ← val        // update leaf
        RETURN

    mid ← (start + end) / 2
    IF idx ≤ mid:
        update(tree, 2*node, start, mid, idx, val)
    ELSE:
        update(tree, 2*node+1, mid+1, end, idx, val)

    tree[node] ← tree[2*node] + tree[2*node+1]  // recalculate parent
```

## JavaScript implementation

```javascript
// === Segment Tree ===

class SegmentTree {
    constructor(arr) {
        this.n = arr.length;
        this.tree = new Array(4 * this.n).fill(0);
        this._build(arr, 1, 0, this.n - 1);
    }

    // Build the tree recursively
    _build(arr, node, start, end) {
        if (start === end) {
            this.tree[node] = arr[start];
            return;
        }

        const mid = (start + end) >> 1;
        this._build(arr, 2 * node, start, mid);
        this._build(arr, 2 * node + 1, mid + 1, end);
        this.tree[node] = this.tree[2 * node] + this.tree[2 * node + 1];
    }

    // Query sum in range [l, r]
    query(l, r) {
        return this._query(1, 0, this.n - 1, l, r);
    }

    _query(node, start, end, l, r) {
        // No overlap
        if (r < start || end < l) return 0;

        // Complete overlap
        if (l <= start && end <= r) return this.tree[node];

        // Partial overlap — recurse both children
        const mid = (start + end) >> 1;
        return (
            this._query(2 * node, start, mid, l, r) +
            this._query(2 * node + 1, mid + 1, end, l, r)
        );
    }

    // Update arr[idx] = val
    update(idx, val) {
        this._update(1, 0, this.n - 1, idx, val);
    }

    _update(node, start, end, idx, val) {
        if (start === end) {
            this.tree[node] = val;
            return;
        }

        const mid = (start + end) >> 1;
        if (idx <= mid) {
            this._update(2 * node, start, mid, idx, val);
        } else {
            this._update(2 * node + 1, mid + 1, end, idx, val);
        }

        this.tree[node] = this.tree[2 * node] + this.tree[2 * node + 1];
    }
}

// === Min Segment Tree (same structure, different combine) ===

class MinSegTree {
    constructor(arr) {
        this.n = arr.length;
        this.tree = new Array(4 * this.n).fill(Infinity);
        this._build(arr, 1, 0, this.n - 1);
    }

    _build(arr, node, start, end) {
        if (start === end) {
            this.tree[node] = arr[start];
            return;
        }
        const mid = (start + end) >> 1;
        this._build(arr, 2 * node, start, mid);
        this._build(arr, 2 * node + 1, mid + 1, end);
        this.tree[node] = Math.min(this.tree[2 * node], this.tree[2 * node + 1]);
    }

    query(l, r) {
        return this._query(1, 0, this.n - 1, l, r);
    }

    _query(node, start, end, l, r) {
        if (r < start || end < l) return Infinity;
        if (l <= start && end <= r) return this.tree[node];
        const mid = (start + end) >> 1;
        return Math.min(
            this._query(2 * node, start, mid, l, r),
            this._query(2 * node + 1, mid + 1, end, l, r)
        );
    }

    update(idx, val) {
        this._update(1, 0, this.n - 1, idx, val);
    }

    _update(node, start, end, idx, val) {
        if (start === end) { this.tree[node] = val; return; }
        const mid = (start + end) >> 1;
        if (idx <= mid) this._update(2 * node, start, mid, idx, val);
        else this._update(2 * node + 1, mid + 1, end, idx, val);
        this.tree[node] = Math.min(this.tree[2 * node], this.tree[2 * node + 1]);
    }
}

// === Demonstrations ===

// Demo 1: Sum segment tree — basic operations
console.log("=== Sum Segment Tree ===\n");

const arr = [2, 5, 1, 4, 9, 3];
console.log("Array:", arr.join(", "));

const st = new SegmentTree(arr);

console.log("\nRange sum queries:");
const queries = [[0, 5], [1, 4], [2, 3], [0, 0], [3, 5]];
for (const [l, r] of queries) {
    const expected = arr.slice(l, r + 1).reduce((a, b) => a + b, 0);
    const result = st.query(l, r);
    console.log(`  sum[${l},${r}] = ${result} (expected ${expected}) ${result === expected ? "✓" : "✗"}`);
}

// Demo 2: Point update
console.log("\n=== Point Update ===\n");

console.log("Before: arr[2] = 1");
console.log(`  sum[0,5] = ${st.query(0, 5)}`);
console.log(`  sum[1,3] = ${st.query(1, 3)}`);

st.update(2, 10); // change arr[2] from 1 to 10
arr[2] = 10;

console.log("\nAfter: arr[2] = 10");
console.log(`  sum[0,5] = ${st.query(0, 5)}`);
console.log(`  sum[1,3] = ${st.query(1, 3)}`);

// Demo 3: Step-by-step build trace
console.log("\n=== Build Trace ===\n");

function buildTrace(arr) {
    const n = arr.length;
    const tree = new Array(4 * n).fill(0);

    function build(node, start, end) {
        const indent = "  ".repeat(Math.floor(Math.log2(node)));
        if (start === end) {
            tree[node] = arr[start];
            console.log(`${indent}node[${node}] = arr[${start}] = ${arr[start]}  (leaf)`);
            return;
        }
        const mid = (start + end) >> 1;
        build(2 * node, start, mid);
        build(2 * node + 1, mid + 1, end);
        tree[node] = tree[2 * node] + tree[2 * node + 1];
        console.log(`${indent}node[${node}] = ${tree[2*node]} + ${tree[2*node+1]} = ${tree[node]}  (range [${start},${end}])`);
    }

    build(1, 0, n - 1);
    return tree;
}

buildTrace([3, 1, 4, 1]);

// Demo 4: Query trace
console.log("\n=== Query Trace: sum[1,4] ===\n");

function queryTrace(tree, n, l, r) {
    function q(node, start, end, depth) {
        const indent = "  ".repeat(depth);
        if (r < start || end < l) {
            console.log(`${indent}node[${node}] range[${start},${end}] → outside [${l},${r}] → return 0`);
            return 0;
        }
        if (l <= start && end <= r) {
            console.log(`${indent}node[${node}] range[${start},${end}] → inside [${l},${r}] → return ${tree[node]}`);
            return tree[node];
        }
        console.log(`${indent}node[${node}] range[${start},${end}] → partial overlap → recurse`);
        const mid = (start + end) >> 1;
        const left = q(2 * node, start, mid, depth + 1);
        const right = q(2 * node + 1, mid + 1, end, depth + 1);
        console.log(`${indent}  → ${left} + ${right} = ${left + right}`);
        return left + right;
    }
    return q(1, 0, n - 1, 0);
}

const traceArr = [2, 5, 1, 4, 9, 3];
const traceSt = new SegmentTree(traceArr);
queryTrace(traceSt.tree, traceArr.length, 1, 4);

// Demo 5: Min segment tree
console.log("\n=== Min Segment Tree ===\n");

const minArr = [7, 2, 5, 1, 8, 4, 3, 6];
console.log("Array:", minArr.join(", "));

const minSt = new MinSegTree(minArr);

const minQueries = [[0, 7], [0, 3], [4, 7], [2, 5], [1, 1]];
for (const [l, r] of minQueries) {
    console.log(`  min[${l},${r}] = ${minSt.query(l, r)}`);
}

// Demo 6: Comparison with naive approach
console.log("\n=== Complexity Comparison ===\n");

console.log("Operation        | Array  | Prefix Sum | Segment Tree");
console.log("─────────────────+────────+────────────+──────────────");
console.log("Build            | O(1)   | O(n)       | O(n)");
console.log("Range query      | O(n)   | O(1)       | O(log n)");
console.log("Point update     | O(1)   | O(n)       | O(log n)");
console.log("Range update     | O(n)   | O(n)       | O(log n)*");
console.log("");
console.log("* Range update with lazy propagation (Tutorial 02)");

// Expected output:
// === Sum Segment Tree ===
//
// Array: 2, 5, 1, 4, 9, 3
//
// Range sum queries:
//   sum[0,5] = 24 (expected 24) ✓
//   sum[1,4] = 19 (expected 19) ✓
//   sum[2,3] = 5 (expected 5) ✓
//   sum[0,0] = 2 (expected 2) ✓
//   sum[3,5] = 16 (expected 16) ✓
// ...
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <limits.h>

/* === Sum Segment Tree === */

void build(int arr[], int tree[], int node, int start, int end) {
    if (start == end) {
        tree[node] = arr[start];
        return;
    }
    int mid = (start + end) / 2;
    build(arr, tree, 2 * node, start, mid);
    build(arr, tree, 2 * node + 1, mid + 1, end);
    tree[node] = tree[2 * node] + tree[2 * node + 1];
}

int query(int tree[], int node, int start, int end, int l, int r) {
    if (r < start || end < l) return 0;         /* no overlap */
    if (l <= start && end <= r) return tree[node]; /* complete overlap */

    int mid = (start + end) / 2;
    return query(tree, 2 * node, start, mid, l, r) +
           query(tree, 2 * node + 1, mid + 1, end, l, r);
}

void update(int tree[], int node, int start, int end, int idx, int val) {
    if (start == end) {
        tree[node] = val;
        return;
    }
    int mid = (start + end) / 2;
    if (idx <= mid)
        update(tree, 2 * node, start, mid, idx, val);
    else
        update(tree, 2 * node + 1, mid + 1, end, idx, val);

    tree[node] = tree[2 * node] + tree[2 * node + 1];
}

/* === Min Segment Tree === */

void build_min(int arr[], int tree[], int node, int start, int end) {
    if (start == end) { tree[node] = arr[start]; return; }
    int mid = (start + end) / 2;
    build_min(arr, tree, 2 * node, start, mid);
    build_min(arr, tree, 2 * node + 1, mid + 1, end);
    tree[node] = tree[2*node] < tree[2*node+1] ? tree[2*node] : tree[2*node+1];
}

int query_min(int tree[], int node, int start, int end, int l, int r) {
    if (r < start || end < l) return INT_MAX;
    if (l <= start && end <= r) return tree[node];
    int mid = (start + end) / 2;
    int left = query_min(tree, 2 * node, start, mid, l, r);
    int right = query_min(tree, 2 * node + 1, mid + 1, end, l, r);
    return left < right ? left : right;
}

int main(void) {
    /* === Sum segment tree === */
    printf("=== Sum Segment Tree ===\n\n");

    int arr[] = {2, 5, 1, 4, 9, 3};
    int n = 6;
    int *tree = calloc(4 * n, sizeof(int));

    build(arr, tree, 1, 0, n - 1);

    printf("Array: ");
    for (int i = 0; i < n; i++) printf("%d ", arr[i]);
    printf("\n\nRange sum queries:\n");

    int queries[][2] = {{0,5}, {1,4}, {2,3}, {0,0}, {3,5}};
    for (int q = 0; q < 5; q++) {
        int l = queries[q][0], r = queries[q][1];
        int result = query(tree, 1, 0, n-1, l, r);

        /* Compute expected by brute force */
        int expected = 0;
        for (int i = l; i <= r; i++) expected += arr[i];

        printf("  sum[%d,%d] = %d (expected %d) %s\n",
               l, r, result, expected, result == expected ? "ok" : "FAIL");
    }

    /* Point update */
    printf("\n=== Point Update ===\n\n");

    printf("Before: sum[0,5] = %d\n", query(tree, 1, 0, n-1, 0, 5));

    update(tree, 1, 0, n-1, 2, 10);  /* arr[2] = 1 -> 10 */
    arr[2] = 10;

    printf("After arr[2]=10: sum[0,5] = %d\n", query(tree, 1, 0, n-1, 0, 5));

    /* === Min segment tree === */
    printf("\n=== Min Segment Tree ===\n\n");

    int arr2[] = {7, 2, 5, 1, 8, 4, 3, 6};
    int n2 = 8;
    int *min_tree = calloc(4 * n2, sizeof(int));

    build_min(arr2, min_tree, 1, 0, n2 - 1);

    printf("Array: ");
    for (int i = 0; i < n2; i++) printf("%d ", arr2[i]);
    printf("\n\n");

    int min_queries[][2] = {{0,7}, {0,3}, {4,7}, {2,5}};
    for (int q = 0; q < 4; q++) {
        int l = min_queries[q][0], r = min_queries[q][1];
        printf("  min[%d,%d] = %d\n", l, r,
               query_min(min_tree, 1, 0, n2-1, l, r));
    }

    /* Tree structure */
    printf("\n=== Internal Tree Array ===\n\n");
    printf("Index:  ");
    for (int i = 1; i <= 2 * n - 1; i++) printf("%3d ", i);
    printf("\nValue:  ");
    for (int i = 1; i <= 2 * n - 1; i++) printf("%3d ", tree[i]);
    printf("\n");

    free(tree);
    free(min_tree);
    return 0;
}

/* Expected output:
   === Sum Segment Tree ===

   Array: 2 5 1 4 9 3

   Range sum queries:
     sum[0,5] = 24 (expected 24) ok
     sum[1,4] = 19 (expected 19) ok
     sum[2,3] = 5 (expected 5) ok
     sum[0,0] = 2 (expected 2) ok
     sum[3,5] = 16 (expected 16) ok

   === Point Update ===

   Before: sum[0,5] = 24
   After arr[2]=10: sum[0,5] = 33
   ...
*/
```

## Explanation

### Build: O(n)

Building is a post-order traversal — compute children first, then combine:

```
Array: [3, 1, 4, 1]

build(1, 0, 3):                          → will be 9
  build(2, 0, 1):                        → will be 4
    build(4, 0, 0): tree[4] = arr[0] = 3   (leaf)
    build(5, 1, 1): tree[5] = arr[1] = 1   (leaf)
    tree[2] = 3 + 1 = 4
  build(3, 2, 3):                        → will be 5
    build(6, 2, 2): tree[6] = arr[2] = 4   (leaf)
    build(7, 3, 3): tree[7] = arr[3] = 1   (leaf)
    tree[3] = 4 + 1 = 5
  tree[1] = 4 + 5 = 9

Tree array: [_, 9, 4, 5, 3, 1, 4, 1]
                 ↑root     ↑leaves
```

Each element is visited once → O(n).

### Query: O(log n)

The query visits at most O(log n) nodes by handling three cases:

```
Query sum[1, 4] on array [2, 5, 1, 4, 9, 3]:

node 1 [0,5]: partial overlap with [1,4] → recurse
  node 2 [0,2]: partial overlap → recurse
    node 4 [0,0]: outside [1,4] → return 0
    node 5 [1,1]: inside [1,4] → return 5
  → 0 + 5 = 5
  node 3 [3,5]: partial overlap → recurse
    node 6 [3,3]: inside [1,4] → return 4
    node 7 [4,5]: partial overlap → recurse
      ... → 9 + 0 = 9  (node [4,4] inside, node [5,5] outside)
  → 4 + 9 = 13

node 2 returned 5, plus we need node[2,2]=1 → 5 + 1 + 13 = 19
```

At each level, at most 2 nodes have partial overlap (the rest are fully inside or outside). So we visit O(log n) nodes.

### Update: O(log n)

Update follows one path from root to the target leaf, then recalculates ancestors:

```
Update arr[2] = 10 (was 1):

update(1, 0, 5, idx=2, val=10):
  mid=2, idx ≤ mid → go left
  update(2, 0, 2, idx=2, val=10):
    mid=1, idx > mid → go right
    update(5, 2, 2, idx=2, val=10):
      start=end → tree[5] = 10  (leaf updated)
    tree[2] = tree[4] + tree[5] = 7 + 10 = 17  (recalculate)
  tree[1] = tree[2] + tree[3] = 17 + 16 = 33  (recalculate)
```

One path from root to leaf = O(log n).

### Complexity summary

| Operation | Time | Space |
|-----------|------|-------|
| Build | O(n) | O(n) |
| Range query | O(log n) | O(log n) recursion stack |
| Point update | O(log n) | O(log n) recursion stack |
| Space | — | O(4n) = O(n) |

### Generalization

The segment tree works for any **associative** operation with an **identity element**:

| Operation | Combine | Identity | "No overlap" returns |
|-----------|---------|----------|---------------------|
| Sum | a + b | 0 | 0 |
| Min | min(a, b) | +∞ | +∞ |
| Max | max(a, b) | −∞ | −∞ |
| GCD | gcd(a, b) | 0 | 0 |
| Product | a × b | 1 | 1 |
| Bitwise OR | a \| b | 0 | 0 |

Just replace the combine function and identity — the tree structure stays the same.

## Caution

- **Array size: use 4n, not 2n.** For non-power-of-2 sizes, the tree can use more than 2n nodes. Always allocate 4n to be safe.
- **1-indexed vs 0-indexed.** Our implementation uses 1-indexed tree nodes (root at index 1). Some implementations use 0-indexed. Be consistent.
- **Off-by-one in ranges.** Make sure your query uses inclusive [l, r]. A common bug is passing half-open ranges [l, r) to an inclusive implementation.
- **Recursion depth.** For n up to 10⁶, recursion depth is about 20 — no stack overflow risk. For n up to 10⁹, you'd need an iterative implementation.

## Tips

- Tutorial 02 adds **lazy propagation** — this lets you update an entire range in O(log n), not just a single element. That's the real power move.
- Tutorial 03 covers **Fenwick trees**, which are simpler and faster for sum queries specifically. Segment trees are more general (they handle min/max/GCD), but if you only need sums, Fenwick trees are preferred.
- Segment trees appear constantly in competitive programming. The pattern "range query + point/range update" should immediately make you think "segment tree."
- You've seen trees throughout this curriculum: binary trees (Phase 13), BSTs (Phase 14), heaps (Phase 14), tries (Phase 24). A segment tree is yet another specialized tree — this one optimized for range aggregate queries.

## Practice exercises

1. **Range max query:** Modify the segment tree to support range maximum queries. Build it for array [3, 7, 2, 5, 1, 8, 4, 6] and query max[0,3], max[2,6], max[4,7].

2. **Count of elements in range:** Build a segment tree where each node counts elements in a range. Support queries like "how many elements between index l and r have value greater than k?" (Hint: this requires a different approach — think about what to store at each node.)

3. **Range sum with multiple updates:** Starting with array [1, 2, 3, 4, 5], perform these operations in sequence: update(0, 10), query(0, 4), update(3, 20), query(1, 3), query(0, 4). Verify your answers by hand.
