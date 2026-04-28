---
id: lazy-propagation-segment-tree
phase: 25
phase_title: Advanced Data Structures
sequence: 2
title: Lazy Propagation on Segment Trees
hints:
  - Instead of updating every leaf in a range, mark internal nodes as "pending update" and only push the update down when a child is actually accessed — this defers work until it's needed
  - The key insight is that if a node's entire range is covered by the update, you can update just that node and mark it lazy — children get updated later when queried
---

## Description

In Tutorial 01, you built a segment tree that handles point updates in O(log n). But what if you need to update an entire range?

"Add 5 to every element from index 10 to index 50."

With point updates, you'd call update 41 times — O(n log n). That defeats the purpose of using a segment tree!

**Lazy propagation** solves this: update a range in **O(log n)** by deferring work.

### The lazy idea

Think of it like a manager delegating tasks:

```
Boss: "Everyone in departments 3 through 7 gets a $500 raise."

Eager approach (no lazy):
  Tell each of the 50 employees individually → slow!

Lazy approach:
  Tell department heads: "Your department gets a $500 raise."
  Heads don't tell individual employees yet — they write a note.
  When an employee's salary is actually needed, THEN the head
  applies the raise to that person.
```

In segment tree terms:
- When updating a range, mark internal nodes as "pending" (lazy tag)
- Don't propagate to children yet
- When you later query or update a child, push the lazy value down first
- This way, you only do work when it's actually needed

```
Range update: add 3 to [0, 3]

Before:            [16]              lazy=0
                  /    \
              [6]       [10]         lazy=0
             /   \     /    \
           [3]   [3] [5]    [5]     lazy=0

After (eager):     [28]
                  /    \
             [12]       [16]
             /   \     /    \
           [6]   [6] [8]    [8]     ← updated every node!

After (lazy):      [28]             lazy=0
                  /    \
             [12]       [10]        lazy=3  ← "pending +3"
             /   \     /    \
           [3]   [3] [5]    [5]     ← NOT updated yet!
```

The left subtree was fully inside [0,3], so we updated it eagerly. The right subtree [2,3] gets a lazy tag — its children are outdated but the node's sum is correct.

## Pseudocode

```
STRUCTURE LazySegTree:
    tree ← ARRAY of sums
    lazy ← ARRAY of pending updates (initialized to 0)

// --- Push lazy value down to children ---

FUNCTION pushDown(node, start, end):
    IF lazy[node] ≠ 0:
        mid ← (start + end) / 2
        // Apply to left child
        tree[2*node] ← tree[2*node] + lazy[node] × (mid - start + 1)
        lazy[2*node] ← lazy[2*node] + lazy[node]
        // Apply to right child
        tree[2*node+1] ← tree[2*node+1] + lazy[node] × (end - mid)
        lazy[2*node+1] ← lazy[2*node+1] + lazy[node]
        // Clear this node's lazy
        lazy[node] ← 0


// --- Range update: add val to all elements in [l, r] ---

FUNCTION rangeUpdate(node, start, end, l, r, val):
    IF r < start OR end < l:
        RETURN                          // no overlap

    IF l ≤ start AND end ≤ r:
        // Complete overlap — apply and mark lazy
        tree[node] ← tree[node] + val × (end - start + 1)
        lazy[node] ← lazy[node] + val
        RETURN

    // Partial overlap — push down, then recurse
    pushDown(node, start, end)
    mid ← (start + end) / 2
    rangeUpdate(2*node, start, mid, l, r, val)
    rangeUpdate(2*node+1, mid+1, end, l, r, val)
    tree[node] ← tree[2*node] + tree[2*node+1]


// --- Range query (same as before, but push down first) ---

FUNCTION rangeQuery(node, start, end, l, r):
    IF r < start OR end < l:
        RETURN 0

    IF l ≤ start AND end ≤ r:
        RETURN tree[node]

    pushDown(node, start, end)
    mid ← (start + end) / 2
    RETURN rangeQuery(2*node, start, mid, l, r) +
           rangeQuery(2*node+1, mid+1, end, l, r)
```

## JavaScript implementation

```javascript
// === Lazy Segment Tree (Range Update + Range Query) ===

class LazySegTree {
    constructor(arr) {
        this.n = arr.length;
        this.tree = new Array(4 * this.n).fill(0);
        this.lazy = new Array(4 * this.n).fill(0);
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
        this.tree[node] = this.tree[2 * node] + this.tree[2 * node + 1];
    }

    // Push lazy value to children
    _pushDown(node, start, end) {
        if (this.lazy[node] !== 0) {
            const mid = (start + end) >> 1;
            const leftSize = mid - start + 1;
            const rightSize = end - mid;

            // Update children's tree values
            this.tree[2 * node] += this.lazy[node] * leftSize;
            this.tree[2 * node + 1] += this.lazy[node] * rightSize;

            // Pass lazy to children
            this.lazy[2 * node] += this.lazy[node];
            this.lazy[2 * node + 1] += this.lazy[node];

            // Clear this node's lazy
            this.lazy[node] = 0;
        }
    }

    // Range update: add val to all elements in [l, r]
    rangeUpdate(l, r, val) {
        this._rangeUpdate(1, 0, this.n - 1, l, r, val);
    }

    _rangeUpdate(node, start, end, l, r, val) {
        if (r < start || end < l) return; // no overlap

        if (l <= start && end <= r) {
            // Complete overlap — update and mark lazy
            this.tree[node] += val * (end - start + 1);
            this.lazy[node] += val;
            return;
        }

        // Partial overlap — push down, then recurse
        this._pushDown(node, start, end);
        const mid = (start + end) >> 1;
        this._rangeUpdate(2 * node, start, mid, l, r, val);
        this._rangeUpdate(2 * node + 1, mid + 1, end, l, r, val);
        this.tree[node] = this.tree[2 * node] + this.tree[2 * node + 1];
    }

    // Range query: sum of [l, r]
    query(l, r) {
        return this._query(1, 0, this.n - 1, l, r);
    }

    _query(node, start, end, l, r) {
        if (r < start || end < l) return 0;

        if (l <= start && end <= r) return this.tree[node];

        this._pushDown(node, start, end);
        const mid = (start + end) >> 1;
        return (
            this._query(2 * node, start, mid, l, r) +
            this._query(2 * node + 1, mid + 1, end, l, r)
        );
    }

    // Point update (still works)
    pointUpdate(idx, val) {
        this.rangeUpdate(idx, idx, val);
    }
}

// === Demonstrations ===

// Demo 1: Range update basics
console.log("=== Lazy Segment Tree — Range Update ===\n");

const arr = [1, 3, 5, 7, 9, 11];
console.log("Array:", arr.join(", "));

const lst = new LazySegTree(arr);

console.log(`\nInitial sum[0,5] = ${lst.query(0, 5)}`);
console.log(`Initial sum[1,3] = ${lst.query(1, 3)}`);

console.log("\nrangeUpdate(1, 4, +10) — add 10 to indices 1 through 4");
lst.rangeUpdate(1, 4, 10);

console.log(`\nAfter update:`);
console.log(`  sum[0,5] = ${lst.query(0, 5)} (expected ${1 + 13 + 15 + 17 + 19 + 11})`);
console.log(`  sum[1,3] = ${lst.query(1, 3)} (expected ${13 + 15 + 17})`);
console.log(`  sum[0,0] = ${lst.query(0, 0)} (expected 1, not affected)`);
console.log(`  sum[5,5] = ${lst.query(5, 5)} (expected 11, not affected)`);

// Demo 2: Multiple range updates
console.log("\n=== Multiple Range Updates ===\n");

const lst2 = new LazySegTree([0, 0, 0, 0, 0, 0, 0, 0]);
console.log("Start: [0, 0, 0, 0, 0, 0, 0, 0]");

console.log("\nUpdate [0,3] += 5");
lst2.rangeUpdate(0, 3, 5);
console.log("  Array is now effectively: [5, 5, 5, 5, 0, 0, 0, 0]");
console.log(`  sum[0,7] = ${lst2.query(0, 7)}`);

console.log("\nUpdate [2,5] += 3");
lst2.rangeUpdate(2, 5, 3);
console.log("  Array is now effectively: [5, 5, 8, 8, 3, 3, 0, 0]");
console.log(`  sum[0,7] = ${lst2.query(0, 7)}`);
console.log(`  sum[2,5] = ${lst2.query(2, 5)}`);

console.log("\nUpdate [0,7] += 1");
lst2.rangeUpdate(0, 7, 1);
console.log("  Array is now effectively: [6, 6, 9, 9, 4, 4, 1, 1]");
console.log(`  sum[0,7] = ${lst2.query(0, 7)}`);

// Demo 3: Step-by-step lazy propagation trace
console.log("\n=== Lazy Propagation Trace ===\n");

function lazyTrace() {
    const arr = [1, 2, 3, 4];
    const n = arr.length;
    const tree = new Array(4 * n).fill(0);
    const lazy = new Array(4 * n).fill(0);

    function build(node, s, e) {
        if (s === e) { tree[node] = arr[s]; return; }
        const m = (s + e) >> 1;
        build(2*node, s, m);
        build(2*node+1, m+1, e);
        tree[node] = tree[2*node] + tree[2*node+1];
    }
    build(1, 0, n-1);

    console.log("Array: [1, 2, 3, 4]");
    console.log("Tree:  ", tree.slice(1, 2*n).join(", "));
    console.log("Lazy:  ", lazy.slice(1, 2*n).join(", "));

    console.log("\n--- rangeUpdate(0, 3, +5) ---\n");

    // The range [0,3] completely covers root [0,3]
    tree[1] += 5 * 4; // sum increases by 5 × 4 elements
    lazy[1] += 5;
    console.log("Root covers [0,3] completely → update tree[1], set lazy[1]=5");
    console.log("Tree:  ", tree.slice(1, 2*n).join(", "));
    console.log("Lazy:  ", lazy.slice(1, 2*n).join(", "));
    console.log("Children NOT updated yet!");

    console.log("\n--- query(0, 1) — triggers pushDown ---\n");

    // Push down from root
    const mid = 1;
    tree[2] += lazy[1] * (mid - 0 + 1);  // +5 × 2 = +10
    lazy[2] += lazy[1];
    tree[3] += lazy[1] * (3 - mid);       // +5 × 2 = +10
    lazy[3] += lazy[1];
    lazy[1] = 0;

    console.log("pushDown: root lazy=5 pushed to children");
    console.log(`  tree[2] (left)  += 5×2 = 10 → ${tree[2]}`);
    console.log(`  tree[3] (right) += 5×2 = 10 → ${tree[3]}`);
    console.log("Tree:  ", tree.slice(1, 2*n).join(", "));
    console.log("Lazy:  ", lazy.slice(1, 2*n).join(", "));
    console.log("Leaves STILL not updated — only pushed one level!");
}

lazyTrace();

// Demo 4: Comparing eager vs lazy performance
console.log("\n=== Performance Comparison ===\n");

function benchmark(n, numUpdates) {
    const arr = new Array(n).fill(1);
    const lst = new LazySegTree(arr);

    const start = performance.now();
    for (let i = 0; i < numUpdates; i++) {
        const l = Math.floor(Math.random() * n);
        const r = l + Math.floor(Math.random() * (n - l));
        lst.rangeUpdate(l, r, 1);
    }
    // Also do some queries
    for (let i = 0; i < numUpdates; i++) {
        const l = Math.floor(Math.random() * n);
        const r = l + Math.floor(Math.random() * (n - l));
        lst.query(l, r);
    }
    const elapsed = performance.now() - start;

    return elapsed;
}

for (const n of [1000, 10000, 100000]) {
    const t = benchmark(n, 1000);
    console.log(`  n=${String(n).padStart(6)}, 1000 updates + 1000 queries: ${t.toFixed(1)}ms`);
}

// Demo 5: Range assignment (different type of lazy)
console.log("\n=== Complexity Summary ===\n");

console.log("Operation          | No Lazy    | With Lazy");
console.log("───────────────────+────────────+───────────");
console.log("Build              | O(n)       | O(n)");
console.log("Point update       | O(log n)   | O(log n)");
console.log("Range update       | O(n log n) | O(log n)  ← the win!");
console.log("Range query        | O(log n)   | O(log n)");
console.log("Space              | O(n)       | O(n)");

// Expected output:
// === Lazy Segment Tree — Range Update ===
//
// Array: 1, 3, 5, 7, 9, 11
//
// Initial sum[0,5] = 36
// Initial sum[1,3] = 15
//
// rangeUpdate(1, 4, +10) — add 10 to indices 1 through 4
//
// After update:
//   sum[0,5] = 76 (expected 76)
//   sum[1,3] = 45 (expected 45)
//   sum[0,0] = 1 (expected 1, not affected)
//   sum[5,5] = 11 (expected 11, not affected)
// ...
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct {
    int *tree;
    int *lazy;
    int n;
} LazySegTree;

/* Build the segment tree recursively from the input array */
static void build(LazySegTree *lst, int arr[], int node, int s, int e) {
    if (s == e) { lst->tree[node] = arr[s]; return; }
    int m = (s + e) / 2;
    build(lst, arr, 2*node, s, m);
    build(lst, arr, 2*node+1, m+1, e);
    lst->tree[node] = lst->tree[2*node] + lst->tree[2*node+1];
}

LazySegTree *lst_create(int arr[], int n) {
    LazySegTree *lst = malloc(sizeof(LazySegTree));
    lst->n = n;
    lst->tree = calloc(4 * n, sizeof(int));
    lst->lazy = calloc(4 * n, sizeof(int));
    build(lst, arr, 1, 0, n - 1);
    return lst;
}

void push_down(LazySegTree *lst, int node, int start, int end) {
    if (lst->lazy[node] != 0) {
        int mid = (start + end) / 2;
        int left_size = mid - start + 1;
        int right_size = end - mid;

        lst->tree[2*node] += lst->lazy[node] * left_size;
        lst->tree[2*node+1] += lst->lazy[node] * right_size;
        lst->lazy[2*node] += lst->lazy[node];
        lst->lazy[2*node+1] += lst->lazy[node];
        lst->lazy[node] = 0;
    }
}

void range_update(LazySegTree *lst, int node, int start, int end,
                  int l, int r, int val) {
    if (r < start || end < l) return;

    if (l <= start && end <= r) {
        lst->tree[node] += val * (end - start + 1);
        lst->lazy[node] += val;
        return;
    }

    push_down(lst, node, start, end);
    int mid = (start + end) / 2;
    range_update(lst, 2*node, start, mid, l, r, val);
    range_update(lst, 2*node+1, mid+1, end, l, r, val);
    lst->tree[node] = lst->tree[2*node] + lst->tree[2*node+1];
}

int range_query(LazySegTree *lst, int node, int start, int end,
                int l, int r) {
    if (r < start || end < l) return 0;
    if (l <= start && end <= r) return lst->tree[node];

    push_down(lst, node, start, end);
    int mid = (start + end) / 2;
    return range_query(lst, 2*node, start, mid, l, r) +
           range_query(lst, 2*node+1, mid+1, end, l, r);
}

void lst_free(LazySegTree *lst) {
    free(lst->tree);
    free(lst->lazy);
    free(lst);
}

int main(void) {
    printf("=== Lazy Segment Tree ===\n\n");

    int arr[] = {1, 3, 5, 7, 9, 11};
    int n = 6;
    LazySegTree *lst = lst_create(arr, n);

    printf("Array: 1, 3, 5, 7, 9, 11\n");
    printf("sum[0,5] = %d\n", range_query(lst, 1, 0, n-1, 0, 5));
    printf("sum[1,3] = %d\n\n", range_query(lst, 1, 0, n-1, 1, 3));

    printf("rangeUpdate(1, 4, +10)\n\n");
    range_update(lst, 1, 0, n-1, 1, 4, 10);

    printf("After update:\n");
    printf("  sum[0,5] = %d (expected 76)\n", range_query(lst, 1, 0, n-1, 0, 5));
    printf("  sum[1,3] = %d (expected 45)\n", range_query(lst, 1, 0, n-1, 1, 3));
    printf("  sum[0,0] = %d (expected 1)\n", range_query(lst, 1, 0, n-1, 0, 0));
    printf("  sum[5,5] = %d (expected 11)\n", range_query(lst, 1, 0, n-1, 5, 5));

    /* Multiple updates */
    printf("\n=== Multiple Range Updates ===\n\n");

    int zeros[] = {0, 0, 0, 0, 0, 0, 0, 0};
    LazySegTree *lst2 = lst_create(zeros, 8);

    printf("Start: [0, 0, 0, 0, 0, 0, 0, 0]\n\n");

    range_update(lst2, 1, 0, 7, 0, 3, 5);
    printf("After [0,3] += 5: sum[0,7] = %d\n",
           range_query(lst2, 1, 0, 7, 0, 7));

    range_update(lst2, 1, 0, 7, 2, 5, 3);
    printf("After [2,5] += 3: sum[0,7] = %d, sum[2,5] = %d\n",
           range_query(lst2, 1, 0, 7, 0, 7),
           range_query(lst2, 1, 0, 7, 2, 5));

    range_update(lst2, 1, 0, 7, 0, 7, 1);
    printf("After [0,7] += 1: sum[0,7] = %d\n",
           range_query(lst2, 1, 0, 7, 0, 7));

    /* Individual element queries to verify */
    printf("\nIndividual elements:\n  ");
    for (int i = 0; i < 8; i++) {
        printf("%d ", range_query(lst2, 1, 0, 7, i, i));
    }
    printf("\n  Expected: 6 6 9 9 4 4 1 1\n");

    lst_free(lst);
    lst_free(lst2);
    return 0;
}

/* Expected output:
   === Lazy Segment Tree ===

   Array: 1, 3, 5, 7, 9, 11
   sum[0,5] = 36
   sum[1,3] = 15

   rangeUpdate(1, 4, +10)

   After update:
     sum[0,5] = 76 (expected 76)
     sum[1,3] = 45 (expected 45)
     sum[0,0] = 1 (expected 1)
     sum[5,5] = 11 (expected 11)

   === Multiple Range Updates ===

   Start: [0, 0, 0, 0, 0, 0, 0, 0]

   After [0,3] += 5: sum[0,7] = 20
   After [2,5] += 3: sum[0,7] = 32, sum[2,5] = 22
   After [0,7] += 1: sum[0,7] = 40

   Individual elements:
     6 6 9 9 4 4 1 1
     Expected: 6 6 9 9 4 4 1 1
*/
```

## Explanation

### The pushDown operation

PushDown is the heart of lazy propagation. It transfers a pending update from a parent to its children:

```
Before pushDown:
  node 1: tree=30, lazy=5, range [0,3]
    node 2: tree=3, lazy=0, range [0,1]   ← outdated!
    node 3: tree=7, lazy=0, range [2,3]   ← outdated!

pushDown(node 1, start=0, end=3):
  mid = 1
  left_size = 2, right_size = 2

  tree[2] += 5 × 2 = 10  → tree[2] = 13
  lazy[2] += 5            → lazy[2] = 5

  tree[3] += 5 × 2 = 10  → tree[3] = 17
  lazy[3] += 5            → lazy[3] = 5

  lazy[1] = 0             → cleared!

After pushDown:
  node 1: tree=30, lazy=0
    node 2: tree=13, lazy=5   ← updated, but THEIR children still outdated
    node 3: tree=17, lazy=5   ← updated, but THEIR children still outdated
```

Lazy values cascade down level by level — each pushDown moves the pending update one level deeper.

### When does pushDown happen?

PushDown is called whenever we need to access a node's **children** (either during a partial-overlap query or a partial-overlap update). If the query/update completely covers a node's range, we don't need to go deeper, so no pushDown.

```
rangeUpdate([0, 5], +3) on tree with root [0, 7]:

node 1 [0,7]: partial overlap → pushDown, then recurse
  node 2 [0,3]: complete overlap → update tree, set lazy → STOP
  node 3 [4,7]: partial overlap → pushDown, then recurse
    node 6 [4,5]: complete overlap → update tree, set lazy → STOP
    node 7 [6,7]: outside → STOP
```

Only nodes with partial overlap trigger pushDown. Fully covered or outside nodes don't.

### Range update trace

```
Array: [1, 2, 3, 4, 5, 6, 7, 8]
rangeUpdate(2, 5, +10):

node 1 [0,7]: partial → pushDown (no lazy, skip) → recurse
  node 2 [0,3]: partial → pushDown → recurse
    node 4 [0,1]: outside [2,5] → return
    node 5 [2,3]: fully inside → tree[5] += 10×2, lazy[5] = 10 → STOP
  recalculate node 2

  node 3 [4,7]: partial → pushDown → recurse
    node 6 [4,5]: fully inside → tree[6] += 10×2, lazy[6] = 10 → STOP
    node 7 [6,7]: outside → return
  recalculate node 3

recalculate node 1

Total: 7 nodes visited (O(log n)), not 4 leaves!
```

### Multiple lazy updates stack

When two range updates overlap, lazy values accumulate:

```
rangeUpdate(0, 3, +5):  node [0,3] gets lazy=5
rangeUpdate(0, 3, +3):  node [0,3] gets lazy=5+3=8

The lazy values ADD because we're doing additive updates.
For assignment updates (set range to value), you'd REPLACE the lazy value.
```

### Complexity analysis

| Operation | Without Lazy | With Lazy |
|-----------|-------------|-----------|
| Range update | O(n log n) or O(n) | **O(log n)** |
| Range query | O(log n) | O(log n) |
| Point update | O(log n) | O(log n) |
| Space | O(n) | O(n) extra for lazy array |

The lazy array doubles the memory, but the time savings are enormous.

## Caution

- **Always pushDown before accessing children.** Forgetting pushDown is the #1 bug in lazy segment trees. If you access a child without pushing, you'll read stale data.
- **Don't pushDown at leaves.** Leaves have no children. Guard your pushDown with `if (start != end)` or let the recursion handle it naturally.
- **Lazy type must match the update type.** For additive updates, lazy values accumulate (add). For assignment updates (set all to X), lazy replaces. Mixing these requires careful design.
- **Order matters for combined operations.** If you have both "add" and "set" operations, the lazy tag needs to encode both. This is significantly more complex — start with single-operation lazy trees.
- **Keep helper functions like `build` as static functions** that take the tree struct as a parameter. Avoid nested functions (defining a function inside another function) — that's a GCC extension, not standard C99.

## Tips

- Lazy propagation is one of the most powerful competitive programming techniques. Problems tagged "segment tree with lazy propagation" appear frequently in contests.
- The pattern generalizes: any time you can defer work until it's needed, you're using a form of lazy evaluation. This concept appears in databases (lazy materialization), functional programming (lazy lists), and operating systems (copy-on-write).
- Tutorial 03 covers Fenwick trees, which are simpler than segment trees but don't support lazy propagation. If you need range updates AND range queries, lazy segment tree is the way to go.
- Common lazy segment tree problem types: range add + range sum, range set + range sum, range add + range min/max.

## Practice exercises

1. **Range set:** Modify the lazy segment tree to support "set all elements in [l, r] to value v" instead of "add v to [l, r]". What changes in pushDown? (Hint: the lazy value replaces rather than accumulates, and you need a sentinel value like -1 to mean "no pending set".)

2. **Range add + range min:** Build a lazy segment tree that supports "add v to range [l, r]" but answers **minimum** queries instead of sum queries. How does pushDown change? (Hint: when you add v to an entire range, the minimum increases by v.)

3. **Mix of operations:** Start with array [5, 3, 8, 1, 6, 4, 2, 7]. Perform: rangeUpdate(1, 5, +3), query(0, 7), rangeUpdate(3, 6, +2), query(2, 5), query(0, 3). Verify your answers against a brute-force calculation.
