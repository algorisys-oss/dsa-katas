---
id: fenwick-tree-bit
phase: 22
phase_title: Advanced Data Structures
sequence: 3
title: Fenwick Tree (Binary Indexed Tree)
hints:
  - A Fenwick tree stores partial sums in a flat array where each index is responsible for a range determined by its lowest set bit — this gives O(log n) prefix sums and point updates with minimal code
  - The key operations use bit manipulation — i & (-i) extracts the lowest set bit, which determines the range length each index covers
---

## Description

In Tutorials 01-02, you built segment trees — powerful but with a fair amount of code (recursive build, query, update, and possibly lazy propagation). For many problems, there's a simpler alternative: the **Fenwick tree** (also called **Binary Indexed Tree** or **BIT**).

A Fenwick tree supports:
- **Prefix sum query** in O(log n)
- **Point update** in O(log n)
- Uses only a flat array of size n+1
- About 10 lines of code total

The tradeoff: Fenwick trees only naturally support **prefix sums** (sum from index 1 to i). For arbitrary range sums [l, r], you compute `prefix(r) - prefix(l-1)`. And they don't support min/max queries like segment trees do.

### The magic of the lowest set bit

The Fenwick tree's structure is based on binary representation. Each index `i` is responsible for a range of elements determined by its **lowest set bit** (LSB):

```
Index  Binary  LSB  Responsible for
  1    0001     1    arr[1]             (1 element)
  2    0010     2    arr[1..2]          (2 elements)
  3    0011     1    arr[3]             (1 element)
  4    0100     4    arr[1..4]          (4 elements)
  5    0101     1    arr[5]             (1 element)
  6    0110     2    arr[5..6]          (2 elements)
  7    0111     1    arr[7]             (1 element)
  8    1000     8    arr[1..8]          (8 elements)
```

To get the lowest set bit: `LSB(i) = i & (-i)` (bitwise AND with two's complement).

### Prefix sum: walk up by removing LSBs

To compute prefix sum up to index 7:

```
sum = 0
i = 7 (0111):  sum += tree[7]  → covers arr[7]
i = 6 (0110):  sum += tree[6]  → covers arr[5..6]
i = 4 (0100):  sum += tree[4]  → covers arr[1..4]
i = 0:         stop!

Total: arr[1] + arr[2] + arr[3] + arr[4] + arr[5] + arr[6] + arr[7] ✓
```

Each step removes the lowest set bit: `i -= i & (-i)`.

### Point update: walk up by adding LSBs

To update index 3 (add delta):

```
i = 3 (011):  tree[3] += delta  → updates partial sum covering arr[3]
i = 4 (100):  tree[4] += delta  → updates partial sum covering arr[1..4]
i = 8 (1000): tree[8] += delta  → updates partial sum covering arr[1..8]
i > n:        stop!

Every partial sum that includes arr[3] is updated ✓
```

Each step adds the lowest set bit: `i += i & (-i)`.

## Pseudocode

```
// Fenwick tree uses 1-based indexing
// tree is an array of size n+1, initialized to 0

// --- Point update: add delta to position i ---

FUNCTION update(tree, n, i, delta):
    WHILE i ≤ n:
        tree[i] ← tree[i] + delta
        i ← i + (i AND (-i))        // add lowest set bit


// --- Prefix sum: sum of elements 1 to i ---

FUNCTION prefixSum(tree, i):
    sum ← 0
    WHILE i > 0:
        sum ← sum + tree[i]
        i ← i - (i AND (-i))        // remove lowest set bit
    RETURN sum


// --- Range sum: sum of elements l to r ---

FUNCTION rangeSum(tree, l, r):
    RETURN prefixSum(tree, r) - prefixSum(tree, l - 1)


// --- Build from array ---

FUNCTION buildFenwick(arr, n):
    tree ← ARRAY of size n+1, filled with 0
    FOR i ← 1 TO n:
        update(tree, n, i, arr[i])
    RETURN tree
```

## JavaScript implementation

```javascript
// === Fenwick Tree (Binary Indexed Tree) ===

class FenwickTree {
    constructor(n) {
        // 1-indexed: positions 1 to n
        this.n = n;
        this.tree = new Array(n + 1).fill(0);
    }

    // Build from array (0-indexed input → 1-indexed internal)
    static fromArray(arr) {
        const ft = new FenwickTree(arr.length);
        for (let i = 0; i < arr.length; i++) {
            ft.update(i + 1, arr[i]);
        }
        return ft;
    }

    // Add delta to position i (1-indexed)
    update(i, delta) {
        while (i <= this.n) {
            this.tree[i] += delta;
            i += i & (-i); // add lowest set bit
        }
    }

    // Sum of elements from 1 to i (1-indexed)
    prefixSum(i) {
        let sum = 0;
        while (i > 0) {
            sum += this.tree[i];
            i -= i & (-i); // remove lowest set bit
        }
        return sum;
    }

    // Sum of elements from l to r (1-indexed, inclusive)
    rangeSum(l, r) {
        return this.prefixSum(r) - this.prefixSum(l - 1);
    }

    // Get single element value at position i
    pointQuery(i) {
        return this.rangeSum(i, i);
    }
}

// === Demonstrations ===

// Demo 1: Basic operations
console.log("=== Fenwick Tree — Basic Operations ===\n");

const arr = [3, 1, 4, 1, 5, 9, 2, 6];
console.log("Array (0-indexed):", arr.join(", "));

const ft = FenwickTree.fromArray(arr);

console.log("\nPrefix sums (1-indexed):");
for (let i = 1; i <= arr.length; i++) {
    const expected = arr.slice(0, i).reduce((a, b) => a + b, 0);
    console.log(`  prefixSum(${i}) = ${ft.prefixSum(i)} (expected ${expected})`);
}

console.log("\nRange sums:");
const ranges = [[1,4], [3,6], [1,8], [5,5], [2,7]];
for (const [l, r] of ranges) {
    const expected = arr.slice(l-1, r).reduce((a, b) => a + b, 0);
    console.log(`  sum[${l},${r}] = ${ft.rangeSum(l, r)} (expected ${expected})`);
}

// Demo 2: Point update
console.log("\n=== Point Update ===\n");

console.log("Before: arr[3] = 4 (1-indexed: position 3)");
console.log(`  sum[1,8] = ${ft.rangeSum(1, 8)}`);

ft.update(3, 10); // add 10 to position 3 (arr[2] becomes 14)
arr[2] += 10;

console.log("\nAfter: arr[3] += 10 (now 14)");
console.log(`  sum[1,8] = ${ft.rangeSum(1, 8)}`);
console.log(`  sum[1,3] = ${ft.rangeSum(1, 3)}`);
console.log(`  sum[4,8] = ${ft.rangeSum(4, 8)} (unchanged)`);

// Demo 3: LSB visualization
console.log("\n=== Lowest Set Bit (LSB) ===\n");

console.log("Index  Binary    LSB   Range covered");
console.log("─────  ────────  ────  ─────────────");
for (let i = 1; i <= 16; i++) {
    const lsb = i & (-i);
    const rangeStart = i - lsb + 1;
    const bin = i.toString(2).padStart(5, "0");
    console.log(`  ${String(i).padStart(2)}   ${bin}     ${String(lsb).padStart(2)}    [${rangeStart}, ${i}]`);
}

// Demo 4: Query trace
console.log("\n=== Prefix Sum Trace ===\n");

function prefixSumTrace(i) {
    console.log(`prefixSum(${i}):`);
    let sum = 0;
    let step = 1;
    while (i > 0) {
        const lsb = i & (-i);
        const rangeStart = i - lsb + 1;
        console.log(`  Step ${step}: i=${i} (${i.toString(2)}), LSB=${lsb}, covers [${rangeStart},${i}], tree[${i}]=${ft.tree[i]}`);
        sum += ft.tree[i];
        i -= lsb;
        step++;
    }
    console.log(`  Total: ${sum}\n`);
}

prefixSumTrace(7);
prefixSumTrace(6);

// Demo 5: Update trace
console.log("=== Update Trace ===\n");

function updateTrace(i, delta) {
    console.log(`update(${i}, +${delta}):`);
    let step = 1;
    let j = i;
    while (j <= ft.n) {
        const lsb = j & (-j);
        console.log(`  Step ${step}: i=${j} (${j.toString(2)}), LSB=${lsb}, tree[${j}] += ${delta}`);
        j += lsb;
        step++;
    }
    console.log("");
}

updateTrace(3, 5);
updateTrace(5, 5);

// Demo 6: Comparison with segment tree
console.log("=== Fenwick vs Segment Tree ===\n");

console.log("Feature          | Fenwick Tree    | Segment Tree");
console.log("─────────────────+─────────────────+────────────────");
console.log("Code complexity  | ~10 lines       | ~50 lines");
console.log("Space            | O(n)            | O(4n)");
console.log("Prefix sum       | O(log n)        | O(log n)");
console.log("Range sum        | O(log n)        | O(log n)");
console.log("Point update     | O(log n)        | O(log n)");
console.log("Range update     | O(log n)*       | O(log n) w/ lazy");
console.log("Min/Max query    | Not supported** | O(log n)");
console.log("Constant factor  | Very small      | Larger");
console.log("");
console.log("* With two Fenwick trees (difference array trick)");
console.log("** Fenwick trees for min/max exist but are less common");

// Expected output:
// === Fenwick Tree — Basic Operations ===
//
// Array (0-indexed): 3, 1, 4, 1, 5, 9, 2, 6
//
// Prefix sums (1-indexed):
//   prefixSum(1) = 3 (expected 3)
//   prefixSum(2) = 4 (expected 4)
//   prefixSum(3) = 8 (expected 8)
//   ...
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* === Fenwick Tree === */

typedef struct {
    int *tree;
    int n;
} FenwickTree;

FenwickTree *ft_create(int n) {
    FenwickTree *ft = malloc(sizeof(FenwickTree));
    ft->n = n;
    ft->tree = calloc(n + 1, sizeof(int));  /* 1-indexed, init to 0 */
    return ft;
}

void ft_update(FenwickTree *ft, int i, int delta) {
    while (i <= ft->n) {
        ft->tree[i] += delta;
        i += i & (-i);
    }
}

int ft_prefix_sum(FenwickTree *ft, int i) {
    int sum = 0;
    while (i > 0) {
        sum += ft->tree[i];
        i -= i & (-i);
    }
    return sum;
}

int ft_range_sum(FenwickTree *ft, int l, int r) {
    return ft_prefix_sum(ft, r) - ft_prefix_sum(ft, l - 1);
}

FenwickTree *ft_from_array(int arr[], int n) {
    FenwickTree *ft = ft_create(n);
    for (int i = 0; i < n; i++) {
        ft_update(ft, i + 1, arr[i]);  /* convert to 1-indexed */
    }
    return ft;
}

void ft_free(FenwickTree *ft) {
    free(ft->tree);
    free(ft);
}

int main(void) {
    printf("=== Fenwick Tree ===\n\n");

    int arr[] = {3, 1, 4, 1, 5, 9, 2, 6};
    int n = 8;
    FenwickTree *ft = ft_from_array(arr, n);

    printf("Array: ");
    for (int i = 0; i < n; i++) printf("%d ", arr[i]);
    printf("\n\n");

    /* Prefix sums */
    printf("Prefix sums:\n");
    for (int i = 1; i <= n; i++) {
        int expected = 0;
        for (int j = 0; j < i; j++) expected += arr[j];
        int result = ft_prefix_sum(ft, i);
        printf("  prefixSum(%d) = %d (expected %d) %s\n",
               i, result, expected, result == expected ? "ok" : "FAIL");
    }

    /* Range sums */
    printf("\nRange sums:\n");
    int queries[][2] = {{1,4}, {3,6}, {1,8}, {5,5}};
    for (int q = 0; q < 4; q++) {
        int l = queries[q][0], r = queries[q][1];
        int expected = 0;
        for (int i = l-1; i < r; i++) expected += arr[i];
        printf("  sum[%d,%d] = %d (expected %d)\n",
               l, r, ft_range_sum(ft, l, r), expected);
    }

    /* Point update */
    printf("\nPoint update: position 3 += 10\n");
    printf("  Before: sum[1,8] = %d\n", ft_prefix_sum(ft, 8));
    ft_update(ft, 3, 10);
    printf("  After:  sum[1,8] = %d\n", ft_prefix_sum(ft, 8));

    /* LSB visualization */
    printf("\n=== Lowest Set Bit ===\n\n");
    printf("Index  LSB  Range\n");
    for (int i = 1; i <= 8; i++) {
        int lsb = i & (-i);
        printf("  %d      %d    [%d, %d]\n", i, lsb, i - lsb + 1, i);
    }

    /* Trace */
    printf("\n=== Prefix Sum Trace (i=7) ===\n\n");
    {
        int i = 7, sum = 0, step = 1;
        while (i > 0) {
            int lsb = i & (-i);
            printf("  Step %d: i=%d, LSB=%d, tree[%d]=%d\n",
                   step++, i, lsb, i, ft->tree[i]);
            sum += ft->tree[i];
            i -= lsb;
        }
        printf("  Total: %d\n", sum);
    }

    printf("\n=== Update Trace (i=3) ===\n\n");
    {
        int i = 3, step = 1;
        while (i <= n) {
            int lsb = i & (-i);
            printf("  Step %d: update tree[%d] (LSB=%d)\n", step++, i, lsb);
            i += lsb;
        }
    }

    ft_free(ft);
    return 0;
}

/* Expected output:
   === Fenwick Tree ===

   Array: 3 1 4 1 5 9 2 6

   Prefix sums:
     prefixSum(1) = 3 (expected 3) ok
     prefixSum(2) = 4 (expected 4) ok
     prefixSum(3) = 8 (expected 8) ok
     ...

   Range sums:
     sum[1,4] = 9 (expected 9)
     sum[3,6] = 19 (expected 19)
     ...
*/
```

## Explanation

### How `i & (-i)` works

The lowest set bit (LSB) is extracted using two's complement:

```
i = 12:   0000 1100
-i:       1111 0100    (flip all bits, add 1)
i & (-i): 0000 0100 = 4

i = 7:    0000 0111
-i:       1111 1001
i & (-i): 0000 0001 = 1

i = 8:    0000 1000
-i:       1111 1000
i & (-i): 0000 1000 = 8
```

This one operation drives both prefix sum (subtract LSB) and update (add LSB).

### Why prefix sum works

Each index `i` stores the sum of `LSB(i)` elements ending at `i`. When we compute `prefixSum(7)`:

```
i=7: covers [7, 7]     (LSB=1, 1 element)
i=6: covers [5, 6]     (LSB=2, 2 elements)
i=4: covers [1, 4]     (LSB=4, 4 elements)

Combined: [1,4] ∪ [5,6] ∪ [7,7] = [1,7] ← complete prefix!
```

The ranges never overlap and always cover exactly [1, i]. This works because removing the LSB "jumps" to the next non-overlapping range.

### Why update works

When we update position 3, we need to update every `tree[j]` whose range includes position 3:

```
i=3:  range [3, 3]  → includes position 3 ✓
i=4:  range [1, 4]  → includes position 3 ✓
i=8:  range [1, 8]  → includes position 3 ✓

These are exactly the indices reached by adding LSB!
```

### Build optimization

Our `fromArray` calls `update` for each element — O(n log n). There's an O(n) build:

```javascript
function buildOptimal(arr) {
    const n = arr.length;
    const tree = [0, ...arr]; // 1-indexed copy

    for (let i = 1; i <= n; i++) {
        const parent = i + (i & (-i));
        if (parent <= n) {
            tree[parent] += tree[i];
        }
    }
    return tree;
}
```

Each element propagates its value to its "parent" in the Fenwick tree.

### Complexity analysis

| Operation | Time | Space |
|-----------|------|-------|
| Build | O(n log n) simple, O(n) optimal | O(n) |
| Prefix sum | O(log n) | O(1) |
| Point update | O(log n) | O(1) |
| Range sum | O(log n) | O(1) |

**Why O(log n)?** Each step removes (or adds) the lowest set bit. A number with k bits can have at most k set bits, so at most k = O(log n) steps.

### Range update with Fenwick tree

You can support range updates using the **difference array** trick:

```
To add val to range [l, r]:
  update(l, +val)
  update(r+1, -val)

Then prefixSum(i) gives the actual value at position i.
```

For range update + range query, you need two Fenwick trees. But at that point, a lazy segment tree might be clearer.

## Caution

- **1-indexed, not 0-indexed.** Fenwick trees don't work with index 0 (since `0 & (-0) = 0`, causing an infinite loop). Always use 1-indexed positions.
- **Don't confuse update semantics.** Fenwick's `update(i, delta)` ADDS delta to position i. It doesn't SET position i to delta. To set, compute `delta = newValue - currentValue` first.
- **Not suitable for min/max.** The "undo" step in prefix sum doesn't work for min/max (you can't subtract a minimum). Use a segment tree for those.
- **Integer overflow.** For large arrays with large values, the prefix sum can overflow `int`. Use `long long` in C or be aware of JavaScript's number limits.

## Tips

- Fenwick trees are the go-to data structure in competitive programming when you need prefix sums with updates. They're faster (smaller constant factor) and shorter to code than segment trees.
- The name "Binary Indexed Tree" comes from the binary structure of the indices. The name "Fenwick tree" comes from Peter Fenwick, who described the structure in 1994.
- Tutorial 04 covers **sparse tables**, which are the opposite tradeoff: O(n log n) preprocessing, O(1) queries, but NO updates. Use sparse tables for static arrays, Fenwick/segment trees for dynamic arrays.
- A common interview pattern: "given an array, answer many sum queries and updates." If queries far outnumber updates, consider a prefix sum array. If both are frequent, use a Fenwick tree.

## Practice exercises

1. **Count inversions:** An inversion is a pair (i, j) where i < j but arr[i] > arr[j]. Use a Fenwick tree to count inversions in O(n log n). Process elements right to left; for each element, query how many smaller elements you've already seen.

2. **Range update, point query:** Use the difference array trick with a Fenwick tree. Support "add val to range [l, r]" and "query value at index i". Test with: add 5 to [2,5], add 3 to [3,7], query positions 1 through 8.

3. **2D Fenwick tree:** Extend the Fenwick tree to 2D. Support point updates on a grid and prefix sum queries (sum of all elements in the rectangle from (1,1) to (r,c)). What are the time complexities?
