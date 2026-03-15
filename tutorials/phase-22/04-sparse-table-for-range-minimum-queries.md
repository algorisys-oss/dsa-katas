---
id: sparse-table-rmq
phase: 22
phase_title: Advanced Data Structures
sequence: 4
title: Sparse Table for Range Minimum Queries
hints:
  - Precompute minimums for all power-of-2 length ranges — table[i][j] stores the minimum of the subarray starting at index i with length 2^j
  - Any range [l, r] can be covered by at most two overlapping power-of-2 ranges, and since min(a, a) = a, overlapping is fine — this gives O(1) queries after O(n log n) preprocessing
---

## Description

You have an array that **never changes**, and you need to answer thousands of "what's the minimum value between index l and r?" queries. What's the fastest way?

- **Brute force:** Scan from l to r each time → O(n) per query
- **Segment tree:** O(log n) per query, O(n) build
- **Sparse table:** O(1) per query, O(n log n) build ← winner for static arrays!

A **sparse table** precomputes answers for all ranges whose length is a power of 2. Then any query can be answered by combining at most two precomputed ranges.

### The key insight

Any range [l, r] of length k can be covered by two overlapping ranges of length 2^⌊log₂(k)⌋:

```
Query: min of [2, 9] (length 8)
  → min(range [2,9] of length 8) = table[2][3]  (one lookup!)

Query: min of [2, 8] (length 7)
  → Cover with two ranges of length 4:
    [2, 5] and [5, 8]
  → min(table[2][2], table[5][2])
  → These overlap at index 5, but that's fine!
    min(a, a) = a, so overlapping doesn't change the answer.
```

This overlap trick works for **min**, **max**, and **GCD** because they're **idempotent**: applying the operation to the same element twice doesn't change the result. It does NOT work for **sum** (adding an element twice gives the wrong answer).

### The table structure

```
Array: [5, 2, 4, 7, 1, 3, 8, 6]

table[i][j] = minimum of subarray starting at i, length 2^j

j=0 (length 1): [5, 2, 4, 7, 1, 3, 8, 6]   ← original array
j=1 (length 2): [2, 2, 4, 1, 1, 3, 6, -]   ← min of pairs
j=2 (length 4): [2, 1, 1, 1, 1, -, -, -]   ← min of quads
j=3 (length 8): [1, -, -, -, -, -, -, -]   ← min of entire array
```

Each row is built from the previous: `table[i][j] = min(table[i][j-1], table[i + 2^(j-1)][j-1])`.

## Pseudocode

```
// --- Build sparse table ---

FUNCTION buildSparseTable(arr, n):
    LOG ← floor(log2(n)) + 1
    table ← 2D ARRAY of size n × LOG

    // Base case: ranges of length 1
    FOR i ← 0 TO n-1:
        table[i][0] ← arr[i]

    // Fill ranges of length 2, 4, 8, ...
    FOR j ← 1 TO LOG-1:
        FOR i ← 0 TO n - 2^j:
            table[i][j] ← min(table[i][j-1], table[i + 2^(j-1)][j-1])

    RETURN table


// --- Query minimum in [l, r] ---

FUNCTION queryMin(table, l, r):
    length ← r - l + 1
    k ← floor(log2(length))
    RETURN min(table[l][k], table[r - 2^k + 1][k])


// --- Precompute floor(log2) for all values ---

FUNCTION precomputeLog(n):
    log ← ARRAY of size n+1
    log[1] ← 0
    FOR i ← 2 TO n:
        log[i] ← log[i/2] + 1
    RETURN log
```

## JavaScript implementation

```javascript
// === Sparse Table for Range Minimum Query ===

class SparseTable {
    constructor(arr) {
        this.n = arr.length;
        this.LOG = Math.floor(Math.log2(this.n)) + 1;

        // Precompute floor(log2) for all lengths
        this.log = new Array(this.n + 1).fill(0);
        for (let i = 2; i <= this.n; i++) {
            this.log[i] = this.log[i >> 1] + 1;
        }

        // Build sparse table
        this.table = Array.from({ length: this.n }, () =>
            new Array(this.LOG).fill(0)
        );

        // Base case: length 1
        for (let i = 0; i < this.n; i++) {
            this.table[i][0] = arr[i];
        }

        // Fill for lengths 2, 4, 8, ...
        for (let j = 1; j < this.LOG; j++) {
            for (let i = 0; i + (1 << j) - 1 < this.n; i++) {
                this.table[i][j] = Math.min(
                    this.table[i][j - 1],
                    this.table[i + (1 << (j - 1))][j - 1]
                );
            }
        }
    }

    // O(1) range minimum query
    queryMin(l, r) {
        const length = r - l + 1;
        const k = this.log[length];
        return Math.min(this.table[l][k], this.table[r - (1 << k) + 1][k]);
    }

    // O(1) range maximum query (separate table)
    // (shown for completeness — would need a separate build)
}

// === Sparse Table for Range GCD ===

class SparseTableGCD {
    constructor(arr) {
        this.n = arr.length;
        this.LOG = Math.floor(Math.log2(this.n)) + 1;
        this.log = new Array(this.n + 1).fill(0);
        for (let i = 2; i <= this.n; i++) this.log[i] = this.log[i >> 1] + 1;

        this.table = Array.from({ length: this.n }, () =>
            new Array(this.LOG).fill(0)
        );

        for (let i = 0; i < this.n; i++) this.table[i][0] = arr[i];

        for (let j = 1; j < this.LOG; j++) {
            for (let i = 0; i + (1 << j) - 1 < this.n; i++) {
                this.table[i][j] = this._gcd(
                    this.table[i][j - 1],
                    this.table[i + (1 << (j - 1))][j - 1]
                );
            }
        }
    }

    _gcd(a, b) {
        while (b) { [a, b] = [b, a % b]; }
        return a;
    }

    queryGCD(l, r) {
        const k = this.log[r - l + 1];
        return this._gcd(this.table[l][k], this.table[r - (1 << k) + 1][k]);
    }
}

// === Demonstrations ===

// Demo 1: Build and query
console.log("=== Sparse Table — Range Minimum ===\n");

const arr = [5, 2, 4, 7, 1, 3, 8, 6];
console.log("Array:", arr.join(", "));

const st = new SparseTable(arr);

console.log("\nSparse table contents:");
console.log("  j=0 (len 1):", st.table.map(row => row[0]).join(", "));
console.log("  j=1 (len 2):", st.table.slice(0, arr.length - 1).map(row => row[1]).join(", "));
console.log("  j=2 (len 4):", st.table.slice(0, arr.length - 3).map(row => row[2]).join(", "));

console.log("\nRange minimum queries:");
const queries = [[0,7], [0,3], [4,7], [2,5], [1,1], [3,6], [0,4]];
for (const [l, r] of queries) {
    const expected = Math.min(...arr.slice(l, r + 1));
    const result = st.queryMin(l, r);
    console.log(`  min[${l},${r}] = ${result} (expected ${expected}) ${result === expected ? "✓" : "✗"}`);
}

// Demo 2: How the query works
console.log("\n=== Query Decomposition ===\n");

function queryTrace(arr, st, l, r) {
    const length = r - l + 1;
    const k = st.log[length];
    const range1 = `[${l}, ${l + (1 << k) - 1}]`;
    const range2 = `[${r - (1 << k) + 1}, ${r}]`;

    console.log(`query min[${l}, ${r}] (length ${length}):`);
    console.log(`  k = floor(log2(${length})) = ${k}`);
    console.log(`  Range 1: ${range1} (length ${1 << k}), min = ${st.table[l][k]}`);
    console.log(`  Range 2: ${range2} (length ${1 << k}), min = ${st.table[r - (1 << k) + 1][k]}`);

    if (l + (1 << k) - 1 >= r - (1 << k) + 1) {
        console.log(`  Ranges overlap — that's OK for min!`);
    }
    console.log(`  Answer: min(${st.table[l][k]}, ${st.table[r - (1 << k) + 1][k]}) = ${st.queryMin(l, r)}\n`);
}

queryTrace(arr, st, 1, 6);
queryTrace(arr, st, 2, 5);
queryTrace(arr, st, 0, 7);

// Demo 3: Build trace
console.log("=== Build Trace ===\n");

function buildTrace(arr) {
    const n = arr.length;
    console.log(`Array: [${arr.join(", ")}]\n`);

    console.log("j=0: copy array (each element is its own range of length 1)");
    console.log(`  [${arr.join(", ")}]\n`);

    const table = arr.map(v => [v]);
    const LOG = Math.floor(Math.log2(n)) + 1;

    for (let j = 1; j < LOG; j++) {
        const row = [];
        console.log(`j=${j}: ranges of length ${1 << j}`);
        for (let i = 0; i + (1 << j) - 1 < n; i++) {
            const left = table[i][j - 1];
            const right = table[i + (1 << (j - 1))][j - 1];
            const val = Math.min(left, right);
            if (!table[i][j]) table[i].push(0);
            table[i][j] = val;
            console.log(`  table[${i}][${j}] = min(table[${i}][${j-1}]=${left}, table[${i + (1 << (j-1))}][${j-1}]=${right}) = ${val}  (range [${i}, ${i + (1 << j) - 1}])`);
        }
        console.log("");
    }
}

buildTrace([3, 1, 4, 1, 5, 9, 2, 6]);

// Demo 4: GCD sparse table
console.log("=== Sparse Table — Range GCD ===\n");

const gcdArr = [12, 18, 24, 36, 60, 48];
console.log("Array:", gcdArr.join(", "));

const gcdSt = new SparseTableGCD(gcdArr);

const gcdQueries = [[0,5], [0,2], [2,4], [1,3], [3,5]];
for (const [l, r] of gcdQueries) {
    console.log(`  gcd[${l},${r}] = ${gcdSt.queryGCD(l, r)}`);
}

// Demo 5: When NOT to use sparse table
console.log("\n=== When to Use What ===\n");

console.log("Scenario                         | Best structure");
console.log("─────────────────────────────────+─────────────────");
console.log("Static array, many min queries   | Sparse Table (O(1) query!)");
console.log("Array with updates + queries     | Segment Tree");
console.log("Array with updates + sum queries | Fenwick Tree");
console.log("Static array, sum queries        | Prefix Sum Array");
console.log("Range updates + range queries    | Lazy Segment Tree");
console.log("");
console.log("Sparse table ONLY works for idempotent operations:");
console.log("  min(a,a) = a  ✓   → Sparse table works");
console.log("  max(a,a) = a  ✓   → Sparse table works");
console.log("  gcd(a,a) = a  ✓   → Sparse table works");
console.log("  a + a = 2a    ✗   → Overlapping ranges double-count!");

// Expected output:
// === Sparse Table — Range Minimum ===
//
// Array: 5, 2, 4, 7, 1, 3, 8, 6
// ...
// Range minimum queries:
//   min[0,7] = 1 (expected 1) ✓
//   min[0,3] = 2 (expected 2) ✓
//   min[4,7] = 1 (expected 1) ✓
//   ...
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <math.h>

#define MAXN 100000
#define MAXLOG 17   /* log2(100000) < 17 */

int table[MAXN][MAXLOG];
int log_table[MAXN + 1];

/* Precompute floor(log2) for all values */
void precompute_log(int n) {
    log_table[1] = 0;
    for (int i = 2; i <= n; i++) {
        log_table[i] = log_table[i / 2] + 1;
    }
}

/* Build sparse table */
void build(int arr[], int n) {
    /* Base case: length 1 */
    for (int i = 0; i < n; i++) {
        table[i][0] = arr[i];
    }

    /* Fill for lengths 2, 4, 8, ... */
    for (int j = 1; (1 << j) <= n; j++) {
        for (int i = 0; i + (1 << j) - 1 < n; i++) {
            int left = table[i][j - 1];
            int right = table[i + (1 << (j - 1))][j - 1];
            table[i][j] = left < right ? left : right;
        }
    }
}

/* O(1) range minimum query */
int query_min(int l, int r) {
    int k = log_table[r - l + 1];
    int left = table[l][k];
    int right = table[r - (1 << k) + 1][k];
    return left < right ? left : right;
}

int main(void) {
    printf("=== Sparse Table ===\n\n");

    int arr[] = {5, 2, 4, 7, 1, 3, 8, 6};
    int n = 8;

    precompute_log(n);
    build(arr, n);

    printf("Array: ");
    for (int i = 0; i < n; i++) printf("%d ", arr[i]);
    printf("\n\n");

    /* Show table */
    printf("Sparse table:\n");
    for (int j = 0; (1 << j) <= n; j++) {
        printf("  j=%d (len %d): ", j, 1 << j);
        for (int i = 0; i + (1 << j) - 1 < n; i++) {
            printf("%d ", table[i][j]);
        }
        printf("\n");
    }

    /* Queries */
    printf("\nRange minimum queries:\n");

    int queries[][2] = {{0,7}, {0,3}, {4,7}, {2,5}, {1,1}, {3,6}};
    for (int q = 0; q < 6; q++) {
        int l = queries[q][0], r = queries[q][1];

        /* Brute force for verification */
        int expected = arr[l];
        for (int i = l + 1; i <= r; i++) {
            if (arr[i] < expected) expected = arr[i];
        }

        int result = query_min(l, r);
        printf("  min[%d,%d] = %d (expected %d) %s\n",
               l, r, result, expected,
               result == expected ? "ok" : "FAIL");
    }

    /* Query decomposition */
    printf("\n=== Query Decomposition ===\n\n");

    int l = 1, r = 6;
    int length = r - l + 1;
    int k = log_table[length];
    printf("query min[%d,%d] (length %d):\n", l, r, length);
    printf("  k = floor(log2(%d)) = %d\n", length, k);
    printf("  Range 1: [%d, %d], min = %d\n", l, l + (1 << k) - 1, table[l][k]);
    printf("  Range 2: [%d, %d], min = %d\n", r - (1 << k) + 1, r, table[r - (1<<k) + 1][k]);
    printf("  Answer: %d\n", query_min(l, r));

    /* Comparison */
    printf("\n=== Complexity Comparison ===\n\n");
    printf("Structure       | Build      | Query    | Update    | Space\n");
    printf("────────────────+────────────+──────────+───────────+──────────\n");
    printf("Brute force     | O(1)       | O(n)     | O(1)      | O(n)\n");
    printf("Prefix sum      | O(n)       | O(1)     | O(n)      | O(n)\n");
    printf("Segment tree    | O(n)       | O(log n) | O(log n)  | O(n)\n");
    printf("Fenwick tree    | O(n)       | O(log n) | O(log n)  | O(n)\n");
    printf("Sparse table    | O(n log n) | O(1)     | N/A       | O(n log n)\n");

    return 0;
}

/* Expected output:
   === Sparse Table ===

   Array: 5 2 4 7 1 3 8 6

   Sparse table:
     j=0 (len 1): 5 2 4 7 1 3 8 6
     j=1 (len 2): 2 2 4 1 1 3 6
     j=2 (len 4): 2 1 1 1 1
     j=3 (len 8): 1

   Range minimum queries:
     min[0,7] = 1 (expected 1) ok
     min[0,3] = 2 (expected 2) ok
     ...
*/
```

## Explanation

### Building the table: O(n log n)

The table has O(log n) rows and n columns. Each cell is computed in O(1) from two cells in the previous row:

```
table[i][j] = min(table[i][j-1], table[i + 2^(j-1)][j-1])

This says: "the minimum of a range of length 2^j is the minimum of
its left half (length 2^(j-1)) and its right half (length 2^(j-1))."

          [i, i + 2^j - 1]
         /                \
[i, i + 2^(j-1) - 1]  [i + 2^(j-1), i + 2^j - 1]
     table[i][j-1]     table[i + 2^(j-1)][j-1]
```

Total cells: n × log n. Each computed in O(1). Total: O(n log n).

### Querying in O(1)

For any range [l, r] of length k:
1. Find k = floor(log₂(length))
2. The range is covered by `[l, l + 2^k - 1]` and `[r - 2^k + 1, r]`
3. These two ranges overlap (unless length is exactly a power of 2), but that's fine for min/max/GCD

```
Query min[2, 6] (length 5):
  k = floor(log2(5)) = 2
  Range 1: [2, 5] → table[2][2] = 1
  Range 2: [3, 6] → table[3][2] = 1
  Answer: min(1, 1) = 1

          [2  3  4  5  6]
Range 1:  [2  3  4  5]
Range 2:     [3  4  5  6]
Overlap:     [3  4  5]      ← OK, min is idempotent!
```

### Why overlapping works for min but not sum

```
min(a, b, c, d, e) = min(min(a,b,c,d), min(b,c,d,e))
                    = min(a, b, c, d, e)  ✓ correct!

sum(a, b, c, d, e) ≠ sum(a,b,c,d) + sum(b,c,d,e)
                    = a + 2b + 2c + 2d + e  ✗ wrong!
```

An operation f is **idempotent** if f(x, x) = x. For idempotent operations, overlapping ranges give correct results. For non-idempotent operations (like sum), you'd need non-overlapping decomposition, which can't be done in O(1).

### Space complexity: O(n log n)

The table has n × O(log n) entries. For n = 100,000, that's about 100,000 × 17 ≈ 1.7 million integers ≈ 6.8 MB. This is the main downside compared to segment trees (O(n) space).

### Precomputing log values

Instead of calling `Math.log2()` for every query (which involves floating point), we precompute `floor(log2(i))` for all i:

```
log[1] = 0
log[2] = log[1] + 1 = 1
log[3] = log[1] + 1 = 1
log[4] = log[2] + 1 = 2
log[5] = log[2] + 1 = 2
...
```

The recurrence `log[i] = log[i/2] + 1` follows from the definition of logarithm.

## Caution

- **Sparse tables do NOT support updates.** If the array changes, you must rebuild the entire table — O(n log n). For dynamic arrays, use segment trees or Fenwick trees.
- **Doesn't work for sum queries.** The overlapping ranges trick only works for idempotent operations (min, max, GCD, bitwise OR/AND). For sums, use a prefix sum array (static) or Fenwick tree (dynamic).
- **Memory can be an issue.** O(n log n) space is acceptable for n up to ~10⁶, but for very large arrays, the memory overhead matters. Segment trees use only O(4n).
- **Off-by-one in range calculation.** The formula `r - (1 << k) + 1` is subtle. Double-check with small examples. A common bug is writing `r - (1 << k)` (missing the +1).

## Tips

- This completes your range query toolkit: prefix sums (Phase 02), segment trees (Tutorial 01), lazy segment trees (Tutorial 02), Fenwick trees (Tutorial 03), and now sparse tables. Each has its sweet spot — choosing the right one for the problem is a key skill.
- Sparse tables are the standard solution for **static RMQ** (Range Minimum Query) in competitive programming. When a problem says "no updates, many min queries," think sparse table.
- The sparse table idea connects to the **doubling technique** used in Lowest Common Ancestor (LCA) algorithms on trees. If you continue studying algorithms, you'll see this pattern again.
- In Phase 23, you'll review all algorithm design paradigms. The range query structures from this phase are tools in your toolkit — knowing when to use each one is as important as knowing how they work.

## Practice exercises

1. **Range maximum:** Modify the sparse table to answer range maximum queries. Test with array [3, 8, 1, 5, 2, 9, 4, 7] for queries max[0,3], max[2,6], max[5,7].

2. **Static range sum:** Why can't you use a sparse table for range sum queries? Implement range sum queries using a prefix sum array instead. Compare: prefix sums give O(1) queries with O(n) space and O(n) build — even better than a sparse table for this specific operation!

3. **Second minimum:** Modify the sparse table to also track the second minimum in each range. When querying, combine the results from two overlapping ranges carefully — the second minimum of the combined range might come from either half. What changes in the build and query?
