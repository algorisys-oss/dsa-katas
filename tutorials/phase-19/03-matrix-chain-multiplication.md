---
id: matrix-chain-multiplication
phase: 19
phase_title: Dynamic Programming Intermediate
sequence: 3
title: Matrix Chain Multiplication
hints:
  - The order you multiply matrices matters hugely for performance — (A×B)×C vs A×(B×C) gives different numbers of scalar multiplications even though the final result is the same
  - dp[i][j] = minimum cost to multiply matrices i through j; try every possible split point k where you multiply (i..k) and (k+1..j) separately, then combine
---

## Description

When multiplying a chain of matrices, the **order of multiplication** doesn't change the result (matrix multiplication is associative), but it dramatically changes the **number of scalar multiplications** needed.

Consider three matrices: A (10×30), B (30×5), C (5×60).

```
Option 1: (A × B) × C
  A × B:  10 × 30 × 5  =  1,500 multiplications → result is 10×5
  × C:    10 × 5 × 60  =  3,000 multiplications
  Total:                    4,500

Option 2: A × (B × C)
  B × C:  30 × 5 × 60  =  9,000 multiplications → result is 30×60
  A ×:    10 × 30 × 60 = 18,000 multiplications
  Total:                   27,000
```

Same result, but Option 1 is **6 times faster**! With longer chains, the difference can be astronomical.

The **matrix chain multiplication problem** asks: given the dimensions of n matrices, find the parenthesization that minimizes the total number of scalar multiplications.

### Why is this DP?

With n matrices, there are C(n-1) = Catalan(n-1) possible parenthesizations. For n=10, that's 4,862 options; for n=20, it's over 1.7 billion. Brute force is hopeless.

**Optimal substructure:** The optimal way to multiply matrices i through j consists of optimally multiplying some left portion (i through k) and some right portion (k+1 through j), then multiplying the results together.

**Overlapping subproblems:** Different split points of larger chains lead to the same smaller subchains being evaluated multiple times.

### The recurrence

Given matrices A₁, A₂, ..., Aₙ where Aᵢ has dimensions `dims[i-1] × dims[i]`:

```
dp[i][j] = minimum cost to multiply matrices i through j

dp[i][i] = 0                    (single matrix, no multiplication needed)

dp[i][j] = min over k from i to j-1:
    dp[i][k] + dp[k+1][j] + dims[i-1] × dims[k] × dims[j]
```

The last term is the cost of multiplying the two resulting matrices together.

## Pseudocode

```
FUNCTION matrixChainOrder(dims):
    n ← length of dims - 1    // number of matrices
    dp ← 2D ARRAY of size n × n, filled with 0
    split ← 2D ARRAY of size n × n, filled with -1

    // Fill diagonally: chains of length 2, then 3, then 4, ...
    FOR len ← 2 TO n:
        FOR i ← 0 TO n - len:
            j ← i + len - 1
            dp[i][j] ← INFINITY

            FOR k ← i TO j - 1:
                cost ← dp[i][k] + dp[k+1][j] + dims[i] × dims[k+1] × dims[j+1]
                IF cost < dp[i][j]:
                    dp[i][j] ← cost
                    split[i][j] ← k

    RETURN dp[0][n-1], split

// --- Reconstruct parenthesization ---

FUNCTION printParens(split, i, j):
    IF i = j:
        PRINT "A" + (i+1)
    ELSE:
        PRINT "("
        printParens(split, i, split[i][j])
        PRINT " × "
        printParens(split, split[i][j] + 1, j)
        PRINT ")"
```

## JavaScript implementation

```javascript
// === Matrix Chain Multiplication ===

function matrixChainOrder(dims) {
    const n = dims.length - 1;  // number of matrices
    const dp = Array.from({ length: n }, () => new Array(n).fill(0));
    const split = Array.from({ length: n }, () => new Array(n).fill(-1));

    // Fill by chain length
    for (let len = 2; len <= n; len++) {
        for (let i = 0; i <= n - len; i++) {
            const j = i + len - 1;
            dp[i][j] = Infinity;

            for (let k = i; k < j; k++) {
                const cost = dp[i][k] + dp[k + 1][j] +
                             dims[i] * dims[k + 1] * dims[j + 1];
                if (cost < dp[i][j]) {
                    dp[i][j] = cost;
                    split[i][j] = k;
                }
            }
        }
    }

    return { minCost: dp[0][n - 1], dp, split };
}

// === Print optimal parenthesization ===

function buildParens(split, i, j) {
    if (i === j) return `A${i + 1}`;
    const k = split[i][j];
    const left = buildParens(split, i, k);
    const right = buildParens(split, k + 1, j);
    return `(${left} × ${right})`;
}

// === Brute force (for comparison) ===

function matrixChainBrute(dims, i, j) {
    if (i === j) return 0;
    let minCost = Infinity;

    for (let k = i; k < j; k++) {
        const cost = matrixChainBrute(dims, i, k) +
                     matrixChainBrute(dims, k + 1, j) +
                     dims[i] * dims[k + 1] * dims[j + 1];
        minCost = Math.min(minCost, cost);
    }

    return minCost;
}

// === Demonstrations ===

// Demo 1: Basic example
console.log("=== Matrix Chain Multiplication ===\n");

const dims1 = [10, 30, 5, 60];  // A₁(10×30), A₂(30×5), A₃(5×60)
const result1 = matrixChainOrder(dims1);
console.log(`Matrices: A1(10×30), A2(30×5), A3(5×60)`);
console.log(`Minimum multiplications: ${result1.minCost}`);
console.log(`Optimal order: ${buildParens(result1.split, 0, 2)}\n`);

// Demo 2: Larger chain
const dims2 = [40, 20, 30, 10, 30];  // 4 matrices
const result2 = matrixChainOrder(dims2);
console.log(`Matrices: A1(40×20), A2(20×30), A3(30×10), A4(10×30)`);
console.log(`Minimum multiplications: ${result2.minCost}`);
console.log(`Optimal order: ${buildParens(result2.split, 0, 3)}\n`);

// Demo 3: Show how bad naive ordering can be
console.log("=== Naive vs Optimal ===\n");

function naiveLeftToRight(dims) {
    // (((...((A1 × A2) × A3) × ...) × An)
    let cost = 0;
    let rows = dims[0];
    for (let i = 1; i < dims.length - 1; i++) {
        cost += rows * dims[i] * dims[i + 1];
        // After multiplying, result has dims: rows × dims[i+1]
        // rows stays the same since we keep the left dimension
    }
    return cost;
}

const testChains = [
    { dims: [10, 30, 5, 60], label: "3 matrices" },
    { dims: [40, 20, 30, 10, 30], label: "4 matrices" },
    { dims: [10, 20, 30, 40, 30], label: "4 matrices (v2)" },
    { dims: [5, 10, 3, 12, 5, 50, 6], label: "6 matrices" },
];

for (const { dims, label } of testChains) {
    const optimal = matrixChainOrder(dims);
    const naive = naiveLeftToRight(dims);
    const ratio = (naive / optimal.minCost).toFixed(1);
    console.log(`  ${label}: dims=[${dims.join(",")}]`);
    console.log(`    Left-to-right: ${naive.toLocaleString()}`);
    console.log(`    Optimal:       ${optimal.minCost.toLocaleString()} (${ratio}x better)`);
    console.log(`    Order: ${buildParens(optimal.split, 0, dims.length - 2)}\n`);
}

// Demo 4: DP table trace
console.log("=== DP Table Trace ===\n");

function matrixChainTrace(dims) {
    const n = dims.length - 1;
    const dp = Array.from({ length: n }, () => new Array(n).fill(0));
    const split = Array.from({ length: n }, () => new Array(n).fill(-1));

    console.log(`  Matrices: ${Array.from({length: n}, (_, i) => `A${i+1}(${dims[i]}×${dims[i+1]})`).join(", ")}\n`);

    for (let len = 2; len <= n; len++) {
        console.log(`  Chain length ${len}:`);
        for (let i = 0; i <= n - len; i++) {
            const j = i + len - 1;
            dp[i][j] = Infinity;

            const candidates = [];
            for (let k = i; k < j; k++) {
                const cost = dp[i][k] + dp[k + 1][j] +
                             dims[i] * dims[k + 1] * dims[j + 1];
                candidates.push({ k, cost });
                if (cost < dp[i][j]) {
                    dp[i][j] = cost;
                    split[i][j] = k;
                }
            }

            const details = candidates.map(c =>
                `k=${c.k}: ${c.cost}${c.k === split[i][j] ? " ✓" : ""}`
            ).join(", ");
            console.log(`    dp[${i}][${j}] (A${i+1}..A${j+1}): ${details} → ${dp[i][j]}`);
        }
    }

    console.log(`\n  Answer: ${dp[0][n-1]}`);
    console.log(`  Order: ${buildParens(split, 0, n - 1)}`);
}

matrixChainTrace([10, 30, 5, 60]);

// Demo 5: Catalan numbers (number of parenthesizations)
console.log("\n=== Number of Parenthesizations (Catalan Numbers) ===\n");

function catalanNumber(n) {
    if (n <= 1) return 1;
    const dp = new Array(n + 1).fill(0);
    dp[0] = dp[1] = 1;
    for (let i = 2; i <= n; i++) {
        for (let k = 0; k < i; k++) {
            dp[i] += dp[k] * dp[i - 1 - k];
        }
    }
    return dp[n];
}

for (let n = 2; n <= 15; n++) {
    const c = catalanNumber(n - 1);
    console.log(`  ${n} matrices: ${c.toLocaleString()} possible orderings`);
}

// Demo 6: Brute force vs DP timing
console.log("\n=== Brute Force vs DP ===\n");

for (const n of [5, 8, 10, 12, 15]) {
    const dims = [];
    for (let i = 0; i <= n; i++) dims.push(10 + Math.floor(Math.random() * 90));

    const startDP = performance.now();
    const dpResult = matrixChainOrder(dims);
    const timeDP = performance.now() - startDP;

    let timeBrute = "-";
    if (n <= 12) {
        const startBrute = performance.now();
        matrixChainBrute(dims, 0, n - 1);
        timeBrute = (performance.now() - startBrute).toFixed(3) + "ms";
    }

    console.log(`  n=${String(n).padStart(2)}: DP=${timeDP.toFixed(3)}ms, Brute=${timeBrute}, cost=${dpResult.minCost.toLocaleString()}`);
}
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <limits.h>
#include <string.h>

/* === Matrix Chain Order === */

void matrix_chain(int dims[], int n_matrices, int dp[][20], int split[][20]) {
    int n = n_matrices;

    for (int i = 0; i < n; i++) dp[i][i] = 0;

    for (int len = 2; len <= n; len++) {
        for (int i = 0; i <= n - len; i++) {
            int j = i + len - 1;
            dp[i][j] = INT_MAX;

            for (int k = i; k < j; k++) {
                int cost = dp[i][k] + dp[k + 1][j] +
                           dims[i] * dims[k + 1] * dims[j + 1];
                if (cost < dp[i][j]) {
                    dp[i][j] = cost;
                    split[i][j] = k;
                }
            }
        }
    }
}

/* === Print parenthesization === */

void print_parens(int split[][20], int i, int j) {
    if (i == j) {
        printf("A%d", i + 1);
        return;
    }
    printf("(");
    print_parens(split, i, split[i][j]);
    printf(" x ");
    print_parens(split, split[i][j] + 1, j);
    printf(")");
}

/* === Left-to-right cost === */

int naive_cost(int dims[], int n) {
    int cost = 0;
    int rows = dims[0];
    for (int i = 1; i < n; i++) {
        cost += rows * dims[i] * dims[i + 1];
    }
    return cost;
}

int main(void) {
    printf("=== Matrix Chain Multiplication ===\n\n");

    /* Example 1: 3 matrices */
    {
        int dims[] = {10, 30, 5, 60};
        int n = 3;
        int dp[20][20], split[20][20];
        memset(dp, 0, sizeof(dp));
        memset(split, 0, sizeof(split));

        matrix_chain(dims, n, dp, split);

        printf("Matrices: A1(10x30), A2(30x5), A3(5x60)\n");
        printf("Minimum multiplications: %d\n", dp[0][n - 1]);
        printf("Optimal order: ");
        print_parens(split, 0, n - 1);
        printf("\n\n");
    }

    /* Example 2: 4 matrices */
    {
        int dims[] = {40, 20, 30, 10, 30};
        int n = 4;
        int dp[20][20], split[20][20];
        memset(dp, 0, sizeof(dp));
        memset(split, 0, sizeof(split));

        matrix_chain(dims, n, dp, split);

        printf("Matrices: A1(40x20), A2(20x30), A3(30x10), A4(10x30)\n");
        printf("Minimum multiplications: %d\n", dp[0][n - 1]);
        printf("Optimal order: ");
        print_parens(split, 0, n - 1);
        printf("\n\n");
    }

    /* Naive vs optimal comparison */
    printf("=== Naive vs Optimal ===\n\n");

    int test_dims[][7] = {
        {10, 30, 5, 60, 0, 0, 0},
        {40, 20, 30, 10, 30, 0, 0},
        {5, 10, 3, 12, 5, 50, 6},
    };
    int test_n[] = {3, 4, 6};

    for (int t = 0; t < 3; t++) {
        int n = test_n[t];
        int dp[20][20], split[20][20];
        memset(dp, 0, sizeof(dp));
        memset(split, 0, sizeof(split));

        matrix_chain(test_dims[t], n, dp, split);
        int naive = naive_cost(test_dims[t], n);

        printf("  %d matrices: naive=%d, optimal=%d (%.1fx better)\n",
               n, naive, dp[0][n - 1], (double)naive / dp[0][n - 1]);
        printf("  Order: ");
        print_parens(split, 0, n - 1);
        printf("\n\n");
    }

    /* DP table trace for 3 matrices */
    printf("=== DP Table Trace: dims=[10,30,5,60] ===\n\n");
    {
        int dims[] = {10, 30, 5, 60};
        int n = 3;
        int dp[20][20], split[20][20];
        memset(dp, 0, sizeof(dp));

        printf("  Chain length 2:\n");
        for (int i = 0; i <= n - 2; i++) {
            int j = i + 1;
            dp[i][j] = dims[i] * dims[i + 1] * dims[j + 1];
            split[i][j] = i;
            printf("    dp[%d][%d] (A%d..A%d): k=%d, cost=%d\n",
                   i, j, i + 1, j + 1, i, dp[i][j]);
        }

        printf("  Chain length 3:\n");
        {
            int i = 0, j = 2;
            dp[i][j] = INT_MAX;
            for (int k = i; k < j; k++) {
                int cost = dp[i][k] + dp[k + 1][j] +
                           dims[i] * dims[k + 1] * dims[j + 1];
                printf("    dp[%d][%d] k=%d: %d + %d + %d*%d*%d = %d",
                       i, j, k, dp[i][k], dp[k + 1][j],
                       dims[i], dims[k + 1], dims[j + 1], cost);
                if (cost < dp[i][j]) {
                    dp[i][j] = cost;
                    split[i][j] = k;
                    printf(" <- best");
                }
                printf("\n");
            }
        }
        printf("\n  Answer: %d\n", dp[0][n - 1]);
    }

    return 0;
}
```

## Explanation

### Diagonal filling pattern

Unlike LCS and edit distance which fill row by row, matrix chain multiplication fills **by chain length** — diagonals of the table:

```
        A1    A2    A3    A4
  A1  [ 0   len=2 len=3 len=4 ]
  A2  [      0    len=2 len=3  ]
  A3  [            0    len=2  ]
  A4  [                  0     ]

Fill order: len=2 first (all adjacent pairs),
            then len=3 (triples),
            then len=4 (the full chain)
```

Each cell dp[i][j] depends on cells to its left in the same row and cells below in the same column — both of which have shorter chain lengths, so they're already computed.

### Why the cost formula works

Multiplying an (a×b) matrix by a (b×c) matrix requires a×b×c scalar multiplications and produces an (a×c) result.

When we split the chain at position k:
- Left portion (matrices i..k) produces a matrix of size `dims[i] × dims[k+1]`
- Right portion (matrices k+1..j) produces a matrix of size `dims[k+1] × dims[j+1]`
- Combining them: `dims[i] × dims[k+1] × dims[j+1]` multiplications

Total cost = cost(left) + cost(right) + combining cost.

### Tracing the 3-matrix example

dims = [10, 30, 5, 60]: A₁(10×30), A₂(30×5), A₃(5×60)

```
Chain length 2:
  dp[0][1] = 10 × 30 × 5 = 1500    (A₁ × A₂)
  dp[1][2] = 30 × 5 × 60 = 9000    (A₂ × A₃)

Chain length 3:
  dp[0][2], try k=0: dp[0][0] + dp[1][2] + 10×30×60 = 0 + 9000 + 18000 = 27000
  dp[0][2], try k=1: dp[0][1] + dp[2][2] + 10×5×60  = 1500 + 0 + 3000 = 4500 ✓

Answer: 4500, split at k=1 → (A₁ × A₂) × A₃
```

### Complexity

- **Time:** O(n³) — three nested loops (length, start, split point)
- **Space:** O(n²) for the DP and split tables
- This is a huge improvement over the brute force Catalan(n-1) which grows exponentially

## Caution

- **Indexing can be confusing.** The `dims` array has n+1 elements for n matrices. Matrix i has dimensions `dims[i] × dims[i+1]` (0-indexed) or `dims[i-1] × dims[i]` (1-indexed). Be consistent.
- **The table is upper-triangular.** Only entries where i ≤ j are meaningful. Don't read below the diagonal.
- **This problem is about the order of multiplication, not the actual matrix multiplication.** You never actually multiply matrices — you just compute the optimal cost and parenthesization.
- **The split table is essential for reconstruction.** Without it, you know the minimum cost but not how to achieve it.

## Tips

- Matrix chain multiplication is a classic example of **interval DP** — problems where the state is defined by a range [i, j] and you try all possible split points. Other interval DP problems include optimal BST construction and burst balloons.
- The diagonal filling pattern (by chain length) is less common than row-by-row filling but appears in several important problems. Recognizing this pattern is valuable.
- In practice, high-performance linear algebra libraries (like BLAS) handle matrix multiplication ordering automatically.

## Practice exercises

1. **Verify by enumeration:** For 4 matrices with dims=[1, 2, 3, 4, 3], enumerate all 5 possible parenthesizations, compute the cost of each, and verify that the DP finds the minimum.

2. **Burst balloons (LeetCode #312):** Given n balloons with numbers on them, bursting balloon i gives `nums[i-1] × nums[i] × nums[i+1]` coins. Find the maximum coins by bursting all balloons. This is interval DP similar to matrix chain.

3. **Optimal BST:** Given keys with known search frequencies, construct a BST that minimizes the total search cost (sum of depth × frequency for each key). The recurrence is similar to matrix chain — try each key as the root of a subtree.
