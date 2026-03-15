---
id: choosing-algorithm-paradigm
phase: 23
phase_title: Algorithm Design Paradigms Review
sequence: 1
title: Brute Force, Greedy, DP, Divide-and-Conquer — Choosing the Right Tool
hints:
  - Each paradigm has signature clues — greedy problems have a clear sorting criterion, DP problems have overlapping subproblems, and divide-and-conquer problems split cleanly into independent halves
  - When stuck, start with brute force to understand the problem, then look for repeated work (DP), a greedy choice property (greedy), or a way to split the problem (divide-and-conquer)
---

## Description

You've now learned four major algorithm design paradigms:

1. **Brute Force** (Phase 02) — try everything, keep the best
2. **Divide and Conquer** (Phase 04) — split the problem, solve halves, combine
3. **Greedy** (Phase 20) — make the locally best choice at each step
4. **Dynamic Programming** (Phases 18-19) — solve overlapping subproblems, memoize

Plus supporting paradigms:
- **Backtracking** (Phase 17) — explore with pruning
- **Graph Algorithms** (Phases 14-16) — BFS, DFS, shortest paths

The hardest skill in algorithms isn't implementing any one technique — it's **recognizing which technique fits the problem**. This tutorial is your decision guide.

### The paradigm decision tree

```
Can you identify optimal substructure?
├── NO → Brute force or backtracking
│        (Search all possibilities)
│
├── YES → Does the problem have overlapping subproblems?
│         ├── YES → Dynamic Programming
│         │         (Memoize repeated computations)
│         │
│         └── NO → Can you make a locally optimal choice?
│                  ├── YES, and you can prove it → Greedy
│                  │   (Sort + pick best at each step)
│                  │
│                  └── NO → Can the problem split into
│                           independent subproblems?
│                           ├── YES → Divide and Conquer
│                           └── NO → Back to DP or brute force
```

### The four paradigms side by side

```
Paradigm          | Key Question         | Time (typical)  | When It Fails
──────────────────+──────────────────────+─────────────────+──────────────────
Brute Force       | Can I enumerate?     | O(2^n), O(n!)   | Large inputs
Divide & Conquer  | Can I split cleanly? | O(n log n)      | Subproblems overlap
Greedy            | Best local = best    | O(n log n)      | No greedy choice
                  | global?              |                 |   property
DP                | Overlapping          | O(n×m), O(n²)   | Too many states
                  | subproblems?         |                 |   (curse of dim.)
```

## Pseudocode

```
// --- Decision process for a new problem ---

FUNCTION chooseParadigm(problem):
    // Step 1: Understand the problem
    IDENTIFY: what are the inputs, outputs, constraints?
    FIND: a brute force solution (always works as baseline)

    // Step 2: Look for structure
    IF problem asks for count/existence on a graph:
        USE graph algorithms (BFS, DFS, shortest path)

    IF problem involves making sequential choices:
        CHECK: does greedy choice property hold?
        IF YES: USE greedy (sort + pick)
        ELSE: CHECK for overlapping subproblems
            IF YES: USE DP
            ELSE: USE backtracking

    IF problem involves "split, solve, merge":
        USE divide and conquer

    IF problem asks for optimal value over combinations:
        USUALLY DP (knapsack, LCS, edit distance)

    IF nothing fits:
        USE brute force + optimizations

// --- Classic problem → paradigm mapping ---

MAPPING:
    "Minimum coins for amount"      → DP (overlapping subproblems)
    "Activity selection"            → Greedy (earliest finish)
    "Merge sort"                    → Divide & Conquer (split, sort, merge)
    "N-Queens"                      → Backtracking (constraint satisfaction)
    "Shortest path"                 → Graph + Greedy (Dijkstra)
    "Longest common subsequence"    → DP (two-dimensional table)
    "Fractional knapsack"           → Greedy (value/weight ratio)
    "0/1 Knapsack"                  → DP (greedy fails here!)
    "Maximum subarray"              → D&C or DP (Kadane's)
    "All permutations"              → Backtracking or brute force
```

## JavaScript implementation

```javascript
// === Paradigm Comparison: Same Problem, Different Approaches ===

// Problem: Find the maximum sum subarray

// --- Approach 1: Brute Force O(n³) ---
function maxSubarrayBrute(arr) {
    const n = arr.length;
    let maxSum = -Infinity;
    let bestL = 0, bestR = 0;

    for (let l = 0; l < n; l++) {
        for (let r = l; r < n; r++) {
            let sum = 0;
            for (let k = l; k <= r; k++) {
                sum += arr[k];
            }
            if (sum > maxSum) {
                maxSum = sum;
                bestL = l;
                bestR = r;
            }
        }
    }
    return { maxSum, l: bestL, r: bestR };
}

// --- Approach 2: DP / Kadane's O(n) ---
function maxSubarrayDP(arr) {
    let maxEndingHere = arr[0];
    let maxSoFar = arr[0];
    let start = 0, end = 0, tempStart = 0;

    for (let i = 1; i < arr.length; i++) {
        if (arr[i] > maxEndingHere + arr[i]) {
            maxEndingHere = arr[i];
            tempStart = i;
        } else {
            maxEndingHere += arr[i];
        }

        if (maxEndingHere > maxSoFar) {
            maxSoFar = maxEndingHere;
            start = tempStart;
            end = i;
        }
    }
    return { maxSum: maxSoFar, l: start, r: end };
}

// --- Approach 3: Divide and Conquer O(n log n) ---
function maxSubarrayDC(arr, lo = 0, hi = arr.length - 1) {
    if (lo === hi) return arr[lo];

    const mid = (lo + hi) >> 1;

    // Max subarray entirely in left half
    const leftMax = maxSubarrayDC(arr, lo, mid);
    // Max subarray entirely in right half
    const rightMax = maxSubarrayDC(arr, mid + 1, hi);

    // Max subarray crossing the midpoint
    let leftCross = -Infinity, sum = 0;
    for (let i = mid; i >= lo; i--) {
        sum += arr[i];
        leftCross = Math.max(leftCross, sum);
    }
    let rightCross = -Infinity;
    sum = 0;
    for (let i = mid + 1; i <= hi; i++) {
        sum += arr[i];
        rightCross = Math.max(rightCross, sum);
    }

    return Math.max(leftMax, rightMax, leftCross + rightCross);
}

// === Paradigm Decision Examples ===

// Problem: Coin change — minimum coins
// Why DP? Greedy fails for some coin sets (see Phase 20)

function coinChangeDP(coins, amount) {
    const dp = new Array(amount + 1).fill(Infinity);
    dp[0] = 0;
    for (let i = 1; i <= amount; i++) {
        for (const coin of coins) {
            if (coin <= i && dp[i - coin] + 1 < dp[i]) {
                dp[i] = dp[i - coin] + 1;
            }
        }
    }
    return dp[amount] === Infinity ? -1 : dp[amount];
}

function coinChangeGreedy(coins, amount) {
    const sorted = [...coins].sort((a, b) => b - a);
    let count = 0, remaining = amount;
    for (const coin of sorted) {
        while (remaining >= coin) {
            remaining -= coin;
            count++;
        }
    }
    return remaining === 0 ? count : -1;
}

// === Demonstrations ===

// Demo 1: Maximum subarray — three approaches
console.log("=== Maximum Subarray — Three Approaches ===\n");

const arr = [-2, 1, -3, 4, -1, 2, 1, -5, 4];
console.log("Array:", arr.join(", "));

const bf = maxSubarrayBrute(arr);
const dp = maxSubarrayDP(arr);
const dc = maxSubarrayDC(arr);

console.log(`\nBrute force (O(n³)): max sum = ${bf.maxSum}, range [${bf.l}, ${bf.r}]`);
console.log(`Kadane/DP (O(n)):    max sum = ${dp.maxSum}, range [${dp.l}, ${dp.r}]`);
console.log(`Divide & Conquer:    max sum = ${dc}`);

// Demo 2: Coin change — greedy vs DP
console.log("\n=== Coin Change — Greedy vs DP ===\n");

const coinTests = [
    { coins: [1, 5, 10, 25], amount: 41, label: "US coins" },
    { coins: [1, 3, 4], amount: 6, label: "Non-standard" },
    { coins: [1, 7, 10], amount: 14, label: "Tricky" },
];

for (const { coins, amount, label } of coinTests) {
    const greedy = coinChangeGreedy(coins, amount);
    const dpResult = coinChangeDP(coins, amount);
    const match = greedy === dpResult ? "✓ greedy works" : "✗ greedy fails!";
    console.log(`  ${label} [${coins}], amount=${amount}:`);
    console.log(`    Greedy: ${greedy} coins, DP: ${dpResult} coins  ${match}`);
}

// Demo 3: Paradigm recognition quiz
console.log("\n=== Paradigm Recognition Guide ===\n");

const problems = [
    { name: "Sort an array", paradigm: "Divide & Conquer", why: "Merge sort splits, sorts halves, merges" },
    { name: "Shortest path (no neg edges)", paradigm: "Greedy", why: "Dijkstra: always pick closest unvisited node" },
    { name: "Longest common subsequence", paradigm: "DP", why: "Overlapping subproblems, 2D table" },
    { name: "N-Queens placement", paradigm: "Backtracking", why: "Constraint satisfaction, prune invalid placements" },
    { name: "Fractional knapsack", paradigm: "Greedy", why: "Sort by ratio, take greedily" },
    { name: "0/1 Knapsack", paradigm: "DP", why: "Greedy fails (can't take fractions)" },
    { name: "Find closest pair of points", paradigm: "Divide & Conquer", why: "Split by x-coordinate, combine with strip" },
    { name: "Edit distance", paradigm: "DP", why: "Overlapping subproblems on prefixes of two strings" },
    { name: "Activity selection", paradigm: "Greedy", why: "Earliest finish time, exchange argument proves it" },
    { name: "Generate all subsets", paradigm: "Backtracking/Brute Force", why: "Must enumerate 2^n possibilities" },
    { name: "Matrix chain multiplication", paradigm: "DP", why: "Overlapping subproblems on intervals" },
    { name: "Huffman coding", paradigm: "Greedy", why: "Always merge two smallest frequencies" },
];

console.log("Problem                        | Paradigm          | Key Signal");
console.log("───────────────────────────────+───────────────────+──────────────────────");
for (const p of problems) {
    console.log(`${p.name.padEnd(32)}| ${p.paradigm.padEnd(18)}| ${p.why}`);
}

// Demo 4: Signal words in problem statements
console.log("\n=== Signal Words in Problem Statements ===\n");

const signals = [
    { signal: '"minimum number of..."', paradigm: "DP or Greedy", example: "min coins, min edges" },
    { signal: '"all possible..."', paradigm: "Backtracking", example: "all permutations, all paths" },
    { signal: '"longest/shortest..."', paradigm: "DP", example: "LCS, shortest path" },
    { signal: '"divide the array..."', paradigm: "Divide & Conquer", example: "merge sort, quick select" },
    { signal: '"schedule/select max..."', paradigm: "Greedy", example: "activity selection, job scheduling" },
    { signal: '"count the number of ways..."', paradigm: "DP", example: "staircase, coin combinations" },
    { signal: '"is it possible to..."', paradigm: "Graph/BFS", example: "reachability, connectivity" },
    { signal: '"optimal substructure"', paradigm: "DP or Greedy", example: "depends on overlapping subproblems" },
];

for (const { signal, paradigm, example } of signals) {
    console.log(`  ${signal}`);
    console.log(`    → ${paradigm} (e.g., ${example})\n`);
}

// Demo 5: Complexity comparison
console.log("=== Complexity Comparison ===\n");

console.log("Paradigm         | Typical Complexity | Space");
console.log("─────────────────+────────────────────+───────────");
console.log("Brute Force      | O(2^n) or O(n!)    | O(n)");
console.log("Backtracking     | O(2^n) but pruned  | O(n)");
console.log("Divide & Conquer | O(n log n)         | O(n)");
console.log("Greedy           | O(n log n)         | O(n)");
console.log("DP               | O(n²) or O(n×W)    | O(n²) or O(n)");

// Expected output:
// === Maximum Subarray — Three Approaches ===
//
// Array: -2, 1, -3, 4, -1, 2, 1, -5, 4
//
// Brute force (O(n³)): max sum = 6, range [3, 6]
// Kadane/DP (O(n)):    max sum = 6, range [3, 6]
// Divide & Conquer:    max sum = 6
// ...
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <limits.h>

/* === Maximum Subarray — Three Approaches === */

/* Brute force O(n^2) — optimized from O(n^3) */
int max_subarray_brute(int arr[], int n, int *best_l, int *best_r) {
    int max_sum = INT_MIN;
    for (int l = 0; l < n; l++) {
        int sum = 0;
        for (int r = l; r < n; r++) {
            sum += arr[r];
            if (sum > max_sum) {
                max_sum = sum;
                *best_l = l;
                *best_r = r;
            }
        }
    }
    return max_sum;
}

/* Kadane's / DP O(n) */
int max_subarray_dp(int arr[], int n) {
    int max_here = arr[0], max_so_far = arr[0];
    for (int i = 1; i < n; i++) {
        max_here = arr[i] > max_here + arr[i] ? arr[i] : max_here + arr[i];
        if (max_here > max_so_far) max_so_far = max_here;
    }
    return max_so_far;
}

/* Divide and conquer O(n log n) */
int max_crossing(int arr[], int lo, int mid, int hi) {
    int left_max = INT_MIN, sum = 0;
    for (int i = mid; i >= lo; i--) {
        sum += arr[i];
        if (sum > left_max) left_max = sum;
    }
    int right_max = INT_MIN;
    sum = 0;
    for (int i = mid + 1; i <= hi; i++) {
        sum += arr[i];
        if (sum > right_max) right_max = sum;
    }
    return left_max + right_max;
}

int max_subarray_dc(int arr[], int lo, int hi) {
    if (lo == hi) return arr[lo];
    int mid = (lo + hi) / 2;
    int left = max_subarray_dc(arr, lo, mid);
    int right = max_subarray_dc(arr, mid + 1, hi);
    int cross = max_crossing(arr, lo, mid, hi);

    int best = left;
    if (right > best) best = right;
    if (cross > best) best = cross;
    return best;
}

/* === Coin Change — Greedy vs DP === */

int coin_change_dp(int coins[], int num_coins, int amount) {
    int *dp = malloc((amount + 1) * sizeof(int));
    for (int i = 0; i <= amount; i++) dp[i] = amount + 1;
    dp[0] = 0;

    for (int i = 1; i <= amount; i++) {
        for (int j = 0; j < num_coins; j++) {
            if (coins[j] <= i && dp[i - coins[j]] + 1 < dp[i]) {
                dp[i] = dp[i - coins[j]] + 1;
            }
        }
    }

    int result = dp[amount] > amount ? -1 : dp[amount];
    free(dp);
    return result;
}

int coin_change_greedy(int coins[], int num_coins, int amount) {
    int count = 0, remaining = amount;
    for (int i = num_coins - 1; i >= 0 && remaining > 0; i--) {
        while (remaining >= coins[i]) {
            remaining -= coins[i];
            count++;
        }
    }
    return remaining == 0 ? count : -1;
}

int main(void) {
    /* Maximum subarray */
    printf("=== Maximum Subarray — Three Approaches ===\n\n");

    int arr[] = {-2, 1, -3, 4, -1, 2, 1, -5, 4};
    int n = 9;

    printf("Array: ");
    for (int i = 0; i < n; i++) printf("%d ", arr[i]);
    printf("\n\n");

    int l, r;
    int bf = max_subarray_brute(arr, n, &l, &r);
    int dp = max_subarray_dp(arr, n);
    int dc = max_subarray_dc(arr, 0, n - 1);

    printf("Brute force: %d (range [%d,%d])\n", bf, l, r);
    printf("Kadane (DP): %d\n", dp);
    printf("D&C:         %d\n", dc);

    /* Coin change */
    printf("\n=== Coin Change — Greedy vs DP ===\n\n");

    int us[] = {1, 5, 10, 25};
    printf("US coins [1,5,10,25], amount=41:\n");
    printf("  Greedy: %d, DP: %d\n",
           coin_change_greedy(us, 4, 41),
           coin_change_dp(us, 4, 41));

    int weird[] = {1, 3, 4};
    printf("Non-standard [1,3,4], amount=6:\n");
    printf("  Greedy: %d, DP: %d\n",
           coin_change_greedy(weird, 3, 6),
           coin_change_dp(weird, 3, 6));

    /* Paradigm summary */
    printf("\n=== Paradigm Decision Summary ===\n\n");
    printf("Question to ask yourself         | Paradigm\n");
    printf("─────────────────────────────────+──────────────────\n");
    printf("Can I sort + pick the best?      | Greedy\n");
    printf("Do subproblems repeat?           | Dynamic Programming\n");
    printf("Can I split into halves?         | Divide & Conquer\n");
    printf("Must I explore all options?      | Backtracking\n");
    printf("Is it a graph/network?           | Graph Algorithms\n");
    printf("Nothing else works?              | Brute Force\n");

    return 0;
}

/* Expected output:
   === Maximum Subarray — Three Approaches ===

   Array: -2 1 -3 4 -1 2 1 -5 4

   Brute force: 6 (range [3,6])
   Kadane (DP): 6
   D&C:         6
   ...
*/
```

## Explanation

### The paradigm decision process

When you face a new problem, here's a systematic approach:

**Step 1: Understand the problem**
- What are the inputs and outputs?
- What are the constraints (size of n)?
- Write a brute force solution (it always works and helps you understand the structure)

**Step 2: Identify the structure**

| What you notice | Paradigm to try |
|----------------|-----------------|
| Clear "best at each step" criterion | Greedy |
| Same subproblem computed multiple times | DP |
| Problem splits into independent halves | Divide & Conquer |
| Need to explore a decision tree | Backtracking |
| Nodes and edges | Graph algorithms |

**Step 3: Verify your choice**

For greedy: Can you prove the greedy choice property? (Exchange argument or greedy-stays-ahead.) If not, it's probably DP.

For DP: Can you define the state? What are the dimensions? Is the state space tractable?

For D&C: Are the subproblems truly independent? Can you combine results efficiently?

### Why the same problem can use different paradigms

Maximum subarray is solvable by brute force (O(n³)), DP (O(n)), and divide & conquer (O(n log n)). This is unusual — most problems have one natural paradigm.

The reason: maximum subarray has both optimal substructure AND no overlapping subproblems (Kadane's works in one pass) AND can be split at the midpoint. It's a rare problem that fits multiple paradigms.

### Common mistakes in paradigm selection

1. **Trying greedy when DP is needed:** 0/1 knapsack, coin change with non-standard coins. Always check if greedy gives the right answer on small examples!

2. **Using DP when greedy suffices:** Activity selection can be solved with DP, but greedy is simpler and faster. If greedy works, prefer it.

3. **Using D&C when the subproblems overlap:** Fibonacci via D&C gives O(2^n). The overlapping subproblems scream "use DP!"

4. **Forgetting brute force as a starting point:** Brute force helps you understand the problem and gives a correct baseline to test against.

## Caution

- **There's no universal formula.** Paradigm selection is a skill that improves with practice. The decision tree above is a guide, not a rule.
- **Some problems combine paradigms.** Dijkstra is greedy + graph. Knuth's optimal BST is DP + trees. Real problems often mix techniques.
- **Constraints hint at the expected paradigm.** n ≤ 20 → brute force/backtracking. n ≤ 10⁴ → DP (O(n²)). n ≤ 10⁶ → greedy or D&C (O(n log n)). n ≤ 10⁹ → O(n) or O(log n) only.
- **"Optimal" doesn't always mean DP.** Activity selection is an optimization problem, but greedy works. Check for the greedy choice property first.

## Tips

- Practice is the only way to build paradigm recognition. Solve 5-10 problems of each type and the patterns become automatic.
- Tutorial 02 goes deeper into problem decomposition — how to read a problem statement and extract the paradigm signals.
- Tutorial 03 covers hybrid problems that combine multiple paradigms.
- In Phase 24 (Capstone Projects), you'll apply everything from this curriculum to build real systems. That's where paradigm choice becomes truly practical.

## Practice exercises

1. **Classify these problems:** For each, identify the best paradigm and explain why.
   - Find the kth smallest element in an unsorted array
   - Count paths from top-left to bottom-right of a grid (can only move right or down)
   - Find the maximum number of events you can attend (events have start and end times)

2. **Solve it two ways:** Take the "climbing stairs" problem (how many ways to reach step n if you can take 1 or 2 steps). Solve it with (a) brute force recursion, (b) DP. Time both for n=30. How much faster is DP?

3. **Greedy trap:** Come up with a problem that LOOKS like it should be solved greedily but actually requires DP. Prove that greedy fails by finding a counterexample.
