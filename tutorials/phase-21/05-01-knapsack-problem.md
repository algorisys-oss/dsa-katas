---
id: 01-knapsack
phase: 21
phase_title: Dynamic Programming Introduction
sequence: 5
title: 0/1 Knapsack Problem
hints:
  - For each item, you have exactly two choices — take it or skip it — hence "0/1" knapsack (0 = skip, 1 = take)
  - dp[i][w] = maximum value achievable using items 0..i with capacity w; the recurrence is dp[i][w] = max(dp[i-1][w], dp[i-1][w-weight[i]] + value[i])
---

## Description

You're a thief with a knapsack that can carry at most `W` kilograms. There are `n` items, each with a weight and a value. You want to maximize the total value without exceeding the weight capacity. Each item can be taken at most once — you can't take half an item or take it twice.

```
Capacity: W = 7

Item  Weight  Value
  A      1      1
  B      3      4
  C      4      5
  D      5      7

Take B + C: weight=7, value=9 ← not optimal
Take B + D: weight=8 > 7 ← doesn't fit
Take A + C: weight=5, value=6
Take A + B + C: weight=8 > 7 ← doesn't fit
Take A + D: weight=6, value=8
Take C + D: weight=9 > 7 ← doesn't fit
Take A + B: weight=4, value=5

Best: B + C → weight=7, value=9? Let's check A + B + something...
Actually: A + B = weight 4, value 5. We have 3 kg left but no item fits except A again (can't reuse).
Best is B + C = weight 7, value 9.
```

### Why not greedy?

You might think: "Take items with the best value-per-weight ratio first." But that doesn't always work:

```
Capacity: W = 5
Item  Weight  Value  Ratio
  A      3      4    1.33
  B      4      5    1.25
  C      2      3    1.50  ← best ratio

Greedy (by ratio): Take C (w=2, v=3), then A (w=2+3=5, v=3+4=7)? Fits! Value = 7
Optimal: Take A + C = weight 5, value 7. Same here.

But consider:
  A      3      4    1.33
  B      4      5    1.25
  C      1      2    2.00  ← best ratio

Greedy: Take C (w=1, v=2), then A (w=4, v=6). Value = 6.
Optimal: Take B + C = weight 5, value 7. Greedy missed it!
```

Greedy fails because taking a high-ratio item might prevent you from using the remaining capacity optimally. DP considers all possibilities.

### The 2D table

We build a table where:
- Rows represent items (0 to n)
- Columns represent capacities (0 to W)
- `dp[i][w]` = best value using items 0..i-1 with capacity w

For each item, we decide: **take it or leave it?**

```
dp[i][w] = max(
    dp[i-1][w],                          // Skip item i
    dp[i-1][w - weight[i]] + value[i]    // Take item i (if it fits)
)
```

## Pseudocode

```
FUNCTION knapsack(weights, values, n, W):
    dp ← 2D ARRAY of size (n+1) × (W+1), filled with 0

    FOR i ← 1 TO n:
        FOR w ← 0 TO W:
            dp[i][w] ← dp[i-1][w]           // Don't take item i
            IF weights[i-1] ≤ w:
                take ← dp[i-1][w - weights[i-1]] + values[i-1]
                dp[i][w] ← max(dp[i][w], take)

    RETURN dp[n][W]

// --- Reconstruct which items were taken ---

FUNCTION findItems(dp, weights, values, n, W):
    items ← EMPTY LIST
    w ← W
    FOR i ← n DOWN TO 1:
        IF dp[i][w] ≠ dp[i-1][w]:       // Item i was taken
            ADD item i TO items
            w ← w - weights[i-1]
    RETURN items

// --- Space-optimized (1D array) ---

FUNCTION knapsack1D(weights, values, n, W):
    dp ← ARRAY of size W+1, filled with 0

    FOR i ← 0 TO n-1:
        FOR w ← W DOWN TO weights[i]:    // Reverse order!
            dp[w] ← max(dp[w], dp[w - weights[i]] + values[i])

    RETURN dp[W]
```

## JavaScript implementation

```javascript
// === 2D DP solution ===

function knapsack(weights, values, W) {
    const n = weights.length;
    // Create (n+1) × (W+1) table
    const dp = Array.from({ length: n + 1 }, () => new Array(W + 1).fill(0));

    for (let i = 1; i <= n; i++) {
        for (let w = 0; w <= W; w++) {
            dp[i][w] = dp[i - 1][w];  // Skip item i
            if (weights[i - 1] <= w) {
                const take = dp[i - 1][w - weights[i - 1]] + values[i - 1];
                dp[i][w] = Math.max(dp[i][w], take);
            }
        }
    }

    return { maxValue: dp[n][W], table: dp };
}

// === Path reconstruction ===

function knapsackWithItems(weights, values, W) {
    const { maxValue, table: dp } = knapsack(weights, values, W);
    const n = weights.length;

    const taken = [];
    let w = W;
    for (let i = n; i >= 1; i--) {
        if (dp[i][w] !== dp[i - 1][w]) {
            taken.push(i - 1);  // 0-indexed item
            w -= weights[i - 1];
        }
    }
    taken.reverse();

    return {
        maxValue,
        items: taken,
        totalWeight: taken.reduce((sum, i) => sum + weights[i], 0),
    };
}

// === Space-optimized 1D DP ===

function knapsack1D(weights, values, W) {
    const dp = new Array(W + 1).fill(0);

    for (let i = 0; i < weights.length; i++) {
        // Traverse capacity in REVERSE to avoid using same item twice
        for (let w = W; w >= weights[i]; w--) {
            dp[w] = Math.max(dp[w], dp[w - weights[i]] + values[i]);
        }
    }

    return dp[W];
}

// === Demonstrations ===

// Demo 1: Basic example
console.log("=== 0/1 Knapsack ===\n");

const weights1 = [1, 3, 4, 5];
const values1 = [1, 4, 5, 7];
const W1 = 7;

const result1 = knapsackWithItems(weights1, values1, W1);
console.log(`Items: weights=[${weights1}], values=[${values1}], capacity=${W1}`);
console.log(`Max value: ${result1.maxValue}`);
console.log(`Items taken: [${result1.items.map(i => `item${i}(w=${weights1[i]},v=${values1[i]})`).join(", ")}]`);
console.log(`Total weight: ${result1.totalWeight}/${W1}\n`);

// Demo 2: DP table trace
console.log("=== DP Table Construction ===\n");

function knapsackTrace(weights, values, W) {
    const n = weights.length;
    const dp = Array.from({ length: n + 1 }, () => new Array(W + 1).fill(0));

    // Header
    let header = "        ";
    for (let w = 0; w <= W; w++) header += `w=${w} `.padStart(5);
    console.log(header);
    console.log("  " + "-".repeat(header.length));

    // Row 0 (no items)
    let row0 = "  none  ";
    for (let w = 0; w <= W; w++) row0 += String(dp[0][w]).padStart(5);
    console.log(row0);

    for (let i = 1; i <= n; i++) {
        for (let w = 0; w <= W; w++) {
            dp[i][w] = dp[i - 1][w];
            if (weights[i - 1] <= w) {
                const take = dp[i - 1][w - weights[i - 1]] + values[i - 1];
                dp[i][w] = Math.max(dp[i][w], take);
            }
        }

        let row = `  w=${weights[i-1]},v=${values[i-1]}`;
        row = row.padEnd(8);
        for (let w = 0; w <= W; w++) {
            const val = String(dp[i][w]);
            const changed = dp[i][w] !== dp[i - 1][w];
            row += (changed ? `[${val}]` : ` ${val} `).padStart(5);
        }
        console.log(row);
    }

    console.log(`\n  Answer: ${dp[n][W]}`);
}

console.log("weights=[1,3,4,5], values=[1,4,5,7], W=7\n");
knapsackTrace([1, 3, 4, 5], [1, 4, 5, 7], 7);

// Demo 3: Space optimization comparison
console.log("\n=== 2D vs 1D Comparison ===\n");

const tests = [
    { w: [2, 3, 4, 5], v: [3, 4, 5, 6], W: 5 },
    { w: [1, 2, 3], v: [6, 10, 12], W: 5 },
    { w: [10, 20, 30], v: [60, 100, 120], W: 50 },
];

for (const t of tests) {
    const val2D = knapsack(t.w, t.v, t.W).maxValue;
    const val1D = knapsack1D(t.w, t.v, t.W);
    console.log(`  w=[${t.w}], v=[${t.v}], W=${t.W}`);
    console.log(`  2D: ${val2D}, 1D: ${val1D}, match: ${val2D === val1D ? "✓" : "✗"}\n`);
}

// Demo 4: Why reverse order matters in 1D
console.log("=== Why Reverse Order in 1D ===\n");

function knapsack1DForward(weights, values, W) {
    const dp = new Array(W + 1).fill(0);
    // WRONG: forward order allows reusing items (unbounded knapsack)
    for (let i = 0; i < weights.length; i++) {
        for (let w = weights[i]; w <= W; w++) {  // Forward = wrong for 0/1!
            dp[w] = Math.max(dp[w], dp[w - weights[i]] + values[i]);
        }
    }
    return dp[W];
}

console.log("  weights=[3], values=[4], W=9");
console.log(`  1D reverse (correct 0/1): ${knapsack1D([3], [4], 9)}  ← takes item once`);
console.log(`  1D forward (unbounded):   ${knapsack1DForward([3], [4], 9)}  ← takes item 3 times!`);

// Demo 5: Greedy vs DP
console.log("\n=== Greedy vs DP ===\n");

function greedyKnapsack(weights, values, W) {
    const n = weights.length;
    const items = [];
    for (let i = 0; i < n; i++) {
        items.push({ w: weights[i], v: values[i], ratio: values[i] / weights[i], idx: i });
    }
    items.sort((a, b) => b.ratio - a.ratio);

    let totalValue = 0, totalWeight = 0;
    const taken = [];
    for (const item of items) {
        if (totalWeight + item.w <= W) {
            taken.push(item.idx);
            totalValue += item.v;
            totalWeight += item.w;
        }
    }
    return { totalValue, taken, totalWeight };
}

const greedyTests = [
    { w: [1, 3, 4, 5], v: [1, 4, 5, 7], W: 7, names: ["A", "B", "C", "D"] },
    { w: [3, 4, 1], v: [4, 5, 2], W: 5, names: ["A", "B", "C"] },
];

for (const t of greedyTests) {
    const dp = knapsackWithItems(t.w, t.v, t.W);
    const greedy = greedyKnapsack(t.w, t.v, t.W);

    console.log(`  Capacity=${t.W}, items: ${t.names.map((n, i) => `${n}(w=${t.w[i]},v=${t.v[i]})`).join(", ")}`);
    console.log(`  Greedy: value=${greedy.totalValue}, items=[${greedy.taken.map(i => t.names[i]).join(",")}]`);
    console.log(`  DP:     value=${dp.maxValue}, items=[${dp.items.map(i => t.names[i]).join(",")}]`);
    console.log(`  ${greedy.totalValue === dp.maxValue ? "Same!" : "DP wins!"}\n`);
}
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>

/* === 2D DP Knapsack === */

int knapsack_2d(int weights[], int values[], int n, int W) {
    /* dp[i][w] stored in a flat array: dp[i * (W+1) + w] */
    int *dp = calloc((n + 1) * (W + 1), sizeof(int));

    for (int i = 1; i <= n; i++) {
        for (int w = 0; w <= W; w++) {
            dp[i * (W + 1) + w] = dp[(i - 1) * (W + 1) + w];  /* skip */
            if (weights[i - 1] <= w) {
                int take = dp[(i - 1) * (W + 1) + (w - weights[i - 1])] + values[i - 1];
                if (take > dp[i * (W + 1) + w]) {
                    dp[i * (W + 1) + w] = take;
                }
            }
        }
    }

    int result = dp[n * (W + 1) + W];

    /* Reconstruct items */
    printf("  Items taken: ");
    int remaining = W;
    for (int i = n; i >= 1; i--) {
        if (dp[i * (W + 1) + remaining] != dp[(i - 1) * (W + 1) + remaining]) {
            printf("item%d(w=%d,v=%d) ", i - 1, weights[i - 1], values[i - 1]);
            remaining -= weights[i - 1];
        }
    }
    printf("\n");

    free(dp);
    return result;
}

/* === 1D DP (space-optimized) === */

int knapsack_1d(int weights[], int values[], int n, int W) {
    int *dp = calloc(W + 1, sizeof(int));

    for (int i = 0; i < n; i++) {
        for (int w = W; w >= weights[i]; w--) {  /* Reverse! */
            int take = dp[w - weights[i]] + values[i];
            if (take > dp[w]) dp[w] = take;
        }
    }

    int result = dp[W];
    free(dp);
    return result;
}

/* === Print DP table === */

void knapsack_trace(int weights[], int values[], int n, int W) {
    int *dp = calloc((n + 1) * (W + 1), sizeof(int));

    printf("        ");
    for (int w = 0; w <= W; w++) printf("w=%-3d ", w);
    printf("\n  ");
    for (int w = 0; w <= W; w++) printf("------");
    printf("\n");

    printf("  none  ");
    for (int w = 0; w <= W; w++) printf("%-5d ", 0);
    printf("\n");

    for (int i = 1; i <= n; i++) {
        for (int w = 0; w <= W; w++) {
            dp[i * (W + 1) + w] = dp[(i - 1) * (W + 1) + w];
            if (weights[i - 1] <= w) {
                int take = dp[(i - 1) * (W + 1) + (w - weights[i - 1])] + values[i - 1];
                if (take > dp[i * (W + 1) + w]) {
                    dp[i * (W + 1) + w] = take;
                }
            }
        }

        printf("  w%d,v%d ", weights[i - 1], values[i - 1]);
        for (int w = 0; w <= W; w++) {
            int val = dp[i * (W + 1) + w];
            int prev = dp[(i - 1) * (W + 1) + w];
            if (val != prev)
                printf("[%-3d] ", val);
            else
                printf("%-5d ", val);
        }
        printf("\n");
    }

    printf("\n  Answer: %d\n", dp[n * (W + 1) + W]);
    free(dp);
}

int main(void) {
    printf("=== 0/1 Knapsack ===\n\n");

    int w1[] = {1, 3, 4, 5};
    int v1[] = {1, 4, 5, 7};
    int W1 = 7;

    printf("  weights=[1,3,4,5], values=[1,4,5,7], capacity=%d\n", W1);
    int max_val = knapsack_2d(w1, v1, 4, W1);
    printf("  Max value: %d\n", max_val);

    /* DP table trace */
    printf("\n=== DP Table ===\n\n");
    knapsack_trace(w1, v1, 4, W1);

    /* 1D comparison */
    printf("\n=== 2D vs 1D Comparison ===\n\n");

    int w2[] = {2, 3, 4, 5};
    int v2[] = {3, 4, 5, 6};
    printf("  w=[2,3,4,5], v=[3,4,5,6], W=5: 2D=%d, 1D=%d\n",
           knapsack_2d(w2, v2, 4, 5), knapsack_1d(w2, v2, 4, 5));

    int w3[] = {1, 2, 3};
    int v3[] = {6, 10, 12};
    printf("  w=[1,2,3], v=[6,10,12], W=5: 2D=%d, 1D=%d\n",
           knapsack_2d(w3, v3, 3, 5), knapsack_1d(w3, v3, 3, 5));

    int w4[] = {10, 20, 30};
    int v4[] = {60, 100, 120};
    printf("  w=[10,20,30], v=[60,100,120], W=50: 2D=%d, 1D=%d\n",
           knapsack_2d(w4, v4, 3, 50), knapsack_1d(w4, v4, 3, 50));

    /* Why reverse order */
    printf("\n=== Why Reverse Order ===\n\n");
    int ws[] = {3};
    int vs[] = {4};
    printf("  w=[3], v=[4], W=9\n");
    printf("  1D reverse (0/1): %d  (takes item once)\n", knapsack_1d(ws, vs, 1, 9));

    /* Forward order = unbounded */
    int *dp_fwd = calloc(10, sizeof(int));
    for (int w = 3; w <= 9; w++) {
        int take = dp_fwd[w - 3] + 4;
        if (take > dp_fwd[w]) dp_fwd[w] = take;
    }
    printf("  1D forward (unbounded): %d  (takes item 3 times!)\n", dp_fwd[9]);
    free(dp_fwd);

    return 0;
}
```

## Explanation

### Building the DP table

For `weights=[1,3,4,5]`, `values=[1,4,5,7]`, `W=7`:

```
             w=0  w=1  w=2  w=3  w=4  w=5  w=6  w=7
  no items:   0    0    0    0    0    0    0    0
  item 0:     0   [1]   1    1    1    1    1    1    ← w=1,v=1
  item 1:     0    1    1   [4]  [5]   5    5    5    ← w=3,v=4
  item 2:     0    1    1    4   [5]  [6]   6   [9]   ← w=4,v=5
  item 3:     0    1    1    4    5   [7]  [8]   9    ← w=5,v=7
```

Reading the answer: dp[4][7] = 9. Backtracking: item 2 was taken (dp[3][7]=9 ≠ dp[2][7]=5), then item 1 (dp[2][3]=4 ≠ dp[1][3]=1). Items 1 and 2 → weights 3+4=7, values 4+5=9.

### Why reverse order in the 1D optimization

In the 2D version, `dp[i][w]` uses values from row `i-1` (the previous row). The 1D version uses a single row, overwriting values in place.

If we iterate capacities **forward** (w = 0 to W), when we compute `dp[w]`, the value `dp[w - weight]` might already be updated in this iteration — meaning we'd use item `i` twice!

Iterating **backward** (w = W down to weight) ensures that when we read `dp[w - weight]`, it still holds the value from the previous item's iteration. This guarantees each item is used at most once.

```
Forward (wrong for 0/1):      Reverse (correct):
  dp[3] uses dp[0] ✓           dp[9] uses dp[6] ✓ (not yet updated)
  dp[6] uses dp[3] ✗ updated!  dp[6] uses dp[3] ✓ (not yet updated)
  dp[9] uses dp[6] ✗ updated!  dp[3] uses dp[0] ✓
```

### Complexity

- **Time:** O(n × W) — for each of n items, we consider all capacities from 0 to W
- **Space:** O(n × W) for the 2D version, O(W) for the 1D version
- This is called **pseudo-polynomial** — it's polynomial in the numeric value of W, but W could be exponentially large in the number of bits needed to represent it

## Caution

- **0/1 knapsack vs unbounded knapsack:** In 0/1, each item can be used once. In unbounded, items can be reused. The difference is just the loop direction in the 1D version (reverse for 0/1, forward for unbounded). Don't mix them up.
- **The 2D table can be huge.** If W = 1,000,000 and n = 1000, the table has a billion entries. The 1D optimization helps with space but not time. For very large W, consider alternative approaches.
- **Floating-point weights don't work with this approach.** The DP table is indexed by integer capacities. If weights are real numbers, you'd need a different technique (like branch and bound).
- **Always initialize dp to 0.** Unlike some DP problems where you initialize to infinity, knapsack starts at 0 (zero value with no items taken).

## Tips

- The 0/1 knapsack is one of the most important DP problems. It models resource allocation, budget optimization, and many real-world scheduling problems.
- In Phase 23 (Greedy), you'll see the **fractional knapsack** where items can be split. That version IS solvable greedily — the 0/1 constraint is what makes greedy fail.
- The coin change problem from Tutorial 03 is essentially an **unbounded knapsack** — each coin can be used multiple times. The forward loop direction there is correct because coins are reusable.
- When you see "maximize/minimize value subject to a capacity constraint" in an interview, think knapsack.

## Practice exercises

1. **Subset sum:** Given an array of positive integers and a target sum, determine if any subset sums to exactly the target. This is knapsack with weights = values. Implement it with O(target) space.

2. **Equal partition:** Given an array of positive integers, determine if it can be partitioned into two subsets with equal sum. (Hint: this reduces to subset sum with target = totalSum / 2.)

3. **Bounded knapsack:** Each item has a maximum count `count[i]`. You can take item `i` at most `count[i]` times. Modify the 0/1 knapsack to handle this constraint.
