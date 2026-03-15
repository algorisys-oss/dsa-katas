---
id: greedy-paradigm
phase: 20
phase_title: Greedy Algorithms
sequence: 1
title: The Greedy Paradigm — When Local Optimum Equals Global
hints:
  - A greedy algorithm makes the locally optimal choice at each step, hoping to find the globally optimal solution — but this only works when the problem has the greedy choice property
  - Greedy works when making the best immediate choice never blocks a better overall solution — proving this usually requires an exchange argument or showing the greedy stays ahead
---

## Description

You've now seen three algorithm design paradigms:

- **Brute force:** Try everything, keep the best
- **Dynamic programming:** Break into subproblems, avoid redundant work
- **Backtracking:** Explore systematically, prune dead ends

Now meet the fourth: **greedy algorithms.** A greedy algorithm builds a solution piece by piece, always making the choice that looks best **right now**, without reconsidering past choices or looking ahead to future consequences.

### The vending machine analogy

When a cashier gives you change for $0.63, they don't try all possible combinations of coins. They just repeatedly pick the largest coin that fits:

```
$0.63 remaining → take 25¢ quarter → $0.38 remaining
$0.38 remaining → take 25¢ quarter → $0.13 remaining
$0.13 remaining → take 10¢ dime    → $0.03 remaining
$0.03 remaining → take 1¢ penny    → $0.02 remaining
$0.02 remaining → take 1¢ penny    → $0.01 remaining
$0.01 remaining → take 1¢ penny    → $0.00 done!

Result: 2 quarters + 1 dime + 3 pennies = 6 coins (optimal!)
```

This works for US coins. But remember from Phase 18 Tutorial 03 — it doesn't work for all coin systems. With coins [1, 3, 4] and amount 6, greedy gives 4+1+1=3 coins, but 3+3=2 coins is better.

### When does greedy work?

A greedy algorithm produces an optimal solution when the problem has two properties:

1. **Greedy choice property:** A locally optimal choice leads to a globally optimal solution. You can always make the greedy choice without missing a better answer.

2. **Optimal substructure:** An optimal solution to the problem contains optimal solutions to its subproblems. (This is shared with DP.)

The key difference from DP: in DP, you **compare** all subproblem choices. In greedy, you **commit** to one choice immediately. This makes greedy algorithms much faster — typically O(n log n) or O(n) — but they only work when the greedy choice property holds.

### Greedy vs DP

```
Problem           | Greedy works? | Why?
------------------+---------------+----------------------------------
Making change     | Sometimes     | Works for US coins, not all systems
  (US coins)      |               |
Activity selection| Yes           | Earliest-finish greedy is optimal
0/1 Knapsack      | No            | Taking best ratio may block better combo
Fractional Knapsack| Yes          | Can take fractions, ratio greedy works
Shortest path     | Yes (Dijkstra)| Greedy + heap, no negative edges
Huffman coding    | Yes           | Merge two smallest frequencies
```

## Pseudocode

```
// --- General greedy template ---

FUNCTION greedySolve(problem):
    solution ← EMPTY
    SORT or PRIORITIZE choices by greedy criterion

    WHILE problem is not solved:
        choice ← BEST available choice (by greedy criterion)
        IF choice is feasible:
            ADD choice TO solution
            UPDATE problem state

    RETURN solution

// --- Example: Coin change (greedy) ---

FUNCTION greedyCoinChange(coins, amount):
    SORT coins in DESCENDING order
    result ← []
    remaining ← amount

    FOR each coin IN coins:
        WHILE remaining ≥ coin:
            APPEND coin TO result
            remaining ← remaining - coin

    IF remaining > 0: RETURN "impossible"
    RETURN result

// --- Example: Fractional knapsack (greedy) ---

FUNCTION fractionalKnapsack(items, capacity):
    SORT items by value/weight ratio DESCENDING
    totalValue ← 0

    FOR each item IN items:
        IF item.weight ≤ capacity:
            TAKE entire item
            totalValue ← totalValue + item.value
            capacity ← capacity - item.weight
        ELSE:
            fraction ← capacity / item.weight
            totalValue ← totalValue + item.value × fraction
            capacity ← 0
            BREAK

    RETURN totalValue
```

## JavaScript implementation

```javascript
// === Fractional Knapsack (greedy works!) ===

function fractionalKnapsack(items, capacity) {
    // Sort by value/weight ratio, descending
    const sorted = items
        .map((item, i) => ({ ...item, index: i, ratio: item.value / item.weight }))
        .sort((a, b) => b.ratio - a.ratio);

    let totalValue = 0;
    let remaining = capacity;
    const taken = [];

    for (const item of sorted) {
        if (remaining <= 0) break;

        if (item.weight <= remaining) {
            // Take entire item
            taken.push({ ...item, fraction: 1.0 });
            totalValue += item.value;
            remaining -= item.weight;
        } else {
            // Take fraction
            const fraction = remaining / item.weight;
            taken.push({ ...item, fraction });
            totalValue += item.value * fraction;
            remaining = 0;
        }
    }

    return { totalValue, taken };
}

// === 0/1 Knapsack (for comparison — greedy fails here) ===

function knapsack01(items, capacity) {
    const n = items.length;
    const dp = new Array(capacity + 1).fill(0);

    for (let i = 0; i < n; i++) {
        for (let w = capacity; w >= items[i].weight; w--) {
            dp[w] = Math.max(dp[w], dp[w - items[i].weight] + items[i].value);
        }
    }

    return dp[capacity];
}

function greedy01Knapsack(items, capacity) {
    const sorted = [...items].sort((a, b) => (b.value / b.weight) - (a.value / a.weight));
    let totalValue = 0, totalWeight = 0;
    const taken = [];

    for (const item of sorted) {
        if (totalWeight + item.weight <= capacity) {
            taken.push(item);
            totalValue += item.value;
            totalWeight += item.weight;
        }
    }

    return { totalValue, taken };
}

// === Greedy coin change ===

function greedyCoinChange(coins, amount) {
    const sorted = [...coins].sort((a, b) => b - a);
    const result = [];
    let remaining = amount;

    for (const coin of sorted) {
        while (remaining >= coin) {
            result.push(coin);
            remaining -= coin;
        }
    }

    return remaining === 0 ? result : null;
}

// === Demonstrations ===

// Demo 1: Fractional knapsack
console.log("=== Fractional Knapsack ===\n");

const items = [
    { name: "Gold", weight: 10, value: 60 },
    { name: "Silver", weight: 20, value: 100 },
    { name: "Bronze", weight: 30, value: 120 },
];

console.log("Items:");
for (const item of items) {
    console.log(`  ${item.name}: weight=${item.weight}, value=${item.value}, ratio=${(item.value/item.weight).toFixed(1)}`);
}

const fracResult = fractionalKnapsack(items, 50);
console.log(`\nCapacity: 50`);
console.log(`Total value: ${fracResult.totalValue}`);
for (const t of fracResult.taken) {
    console.log(`  ${t.name}: ${(t.fraction * 100).toFixed(0)}% taken (weight=${(t.weight * t.fraction).toFixed(0)}, value=${(t.value * t.fraction).toFixed(0)})`);
}

// Demo 2: Fractional vs 0/1 knapsack
console.log("\n=== Fractional vs 0/1 Knapsack ===\n");

const testItems = [
    { name: "A", weight: 10, value: 60 },
    { name: "B", weight: 20, value: 100 },
    { name: "C", weight: 30, value: 120 },
];

for (const cap of [30, 40, 50]) {
    const frac = fractionalKnapsack(testItems, cap);
    const dp = knapsack01(testItems, cap);
    const greedy01 = greedy01Knapsack(testItems, cap);

    console.log(`  Capacity ${cap}:`);
    console.log(`    Fractional (greedy): ${frac.totalValue.toFixed(0)}`);
    console.log(`    0/1 DP (optimal):    ${dp}`);
    console.log(`    0/1 greedy:          ${greedy01.totalValue} ${greedy01.totalValue === dp ? "✓" : "← suboptimal!"}`);
}

// Demo 3: Greedy coin change — when it works and when it doesn't
console.log("\n=== Greedy Coin Change ===\n");

const coinTests = [
    { coins: [1, 5, 10, 25], amount: 63, label: "US coins" },
    { coins: [1, 5, 10, 25], amount: 30, label: "US coins" },
    { coins: [1, 3, 4], amount: 6, label: "Non-standard" },
    { coins: [1, 7, 10], amount: 14, label: "Tricky" },
];

for (const { coins, amount, label } of coinTests) {
    const greedy = greedyCoinChange(coins, amount);
    console.log(`  ${label}: coins=[${coins}], amount=${amount}`);
    console.log(`    Greedy: ${greedy ? `${greedy.length} coins [${greedy.join("+")}]` : "failed"}`);
}

// Demo 4: Why greedy fails for 0/1 knapsack
console.log("\n=== Why Greedy Fails for 0/1 Knapsack ===\n");

const failItems = [
    { name: "Diamond", weight: 1, value: 6 },   // ratio 6.0
    { name: "Emerald", weight: 2, value: 10 },   // ratio 5.0
    { name: "Ruby", weight: 3, value: 12 },      // ratio 4.0
];

console.log("Items (sorted by value/weight ratio):");
for (const item of failItems) {
    console.log(`  ${item.name}: w=${item.weight}, v=${item.value}, ratio=${(item.value/item.weight).toFixed(1)}`);
}

const cap = 5;
console.log(`\nCapacity: ${cap}`);

const greedyResult = greedy01Knapsack(failItems, cap);
const dpResult = knapsack01(failItems, cap);

console.log(`Greedy (by ratio): takes ${greedyResult.taken.map(i => i.name).join(" + ")}`);
console.log(`  Value: ${greedyResult.totalValue}, Weight: ${greedyResult.taken.reduce((s, i) => s + i.weight, 0)}`);
console.log(`DP optimal: value = ${dpResult}`);
console.log(`Greedy ${greedyResult.totalValue === dpResult ? "matches" : "loses"} to DP!`);

// Demo 5: Proving greedy — the exchange argument idea
console.log("\n=== The Exchange Argument (Intuition) ===\n");
console.log("To prove greedy works for fractional knapsack:");
console.log("  1. Suppose an optimal solution takes less of the highest-ratio item");
console.log("  2. We can 'exchange': replace some lower-ratio item with more");
console.log("     of the higher-ratio item");
console.log("  3. This exchange can only increase total value (higher ratio!)");
console.log("  4. So the greedy choice (highest ratio first) is always safe");
console.log("\nThis argument FAILS for 0/1 knapsack because we can't take fractions.");
console.log("We might not have room to fit the high-ratio item after the exchange.");
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct {
    char name[20];
    int weight;
    int value;
    double ratio;
} Item;

/* === Fractional Knapsack === */

int cmp_ratio_desc(const void *a, const void *b) {
    double ra = ((Item *)a)->ratio;
    double rb = ((Item *)b)->ratio;
    return (rb > ra) - (rb < ra);
}

double fractional_knapsack(Item items[], int n, int capacity) {
    /* Sort by ratio descending */
    qsort(items, n, sizeof(Item), cmp_ratio_desc);

    double total_value = 0;
    int remaining = capacity;

    printf("  Taking items (sorted by ratio):\n");
    for (int i = 0; i < n && remaining > 0; i++) {
        if (items[i].weight <= remaining) {
            printf("    %s: 100%% (w=%d, v=%d)\n",
                   items[i].name, items[i].weight, items[i].value);
            total_value += items[i].value;
            remaining -= items[i].weight;
        } else {
            double fraction = (double)remaining / items[i].weight;
            printf("    %s: %.0f%% (w=%d, v=%.0f)\n",
                   items[i].name, fraction * 100,
                   remaining, items[i].value * fraction);
            total_value += items[i].value * fraction;
            remaining = 0;
        }
    }

    return total_value;
}

/* === Greedy coin change === */

void greedy_coins(int coins[], int n, int amount) {
    /* Assume coins are sorted ascending; we go descending */
    int remaining = amount;
    int total_coins = 0;

    printf("  Amount %d: ", amount);
    for (int i = n - 1; i >= 0 && remaining > 0; i--) {
        while (remaining >= coins[i]) {
            remaining -= coins[i];
            total_coins++;
            printf("%d ", coins[i]);
        }
    }

    if (remaining > 0)
        printf("(failed, %d remaining)", remaining);
    else
        printf("= %d coins", total_coins);
    printf("\n");
}

int main(void) {
    /* Fractional knapsack */
    printf("=== Fractional Knapsack ===\n\n");
    {
        Item items[] = {
            {"Gold",   10, 60, 6.0},
            {"Silver", 20, 100, 5.0},
            {"Bronze", 30, 120, 4.0},
        };
        double val = fractional_knapsack(items, 3, 50);
        printf("  Total value: %.0f\n", val);
    }

    /* Greedy coin change */
    printf("\n=== Greedy Coin Change ===\n\n");
    {
        int us[] = {1, 5, 10, 25};
        greedy_coins(us, 4, 63);
        greedy_coins(us, 4, 30);

        int tricky[] = {1, 3, 4};
        greedy_coins(tricky, 3, 6);
        printf("  (Optimal for [1,3,4] amount=6 is 3+3 = 2 coins)\n");
    }

    /* Why greedy fails for 0/1 */
    printf("\n=== Why Greedy Fails for 0/1 Knapsack ===\n\n");
    {
        printf("  Items: Diamond(w=1,v=6,r=6.0), Emerald(w=2,v=10,r=5.0), Ruby(w=3,v=12,r=4.0)\n");
        printf("  Capacity: 5\n");
        printf("  Greedy (by ratio): Diamond + Emerald = value 16, weight 3\n");
        printf("  Optimal (DP):      Emerald + Ruby    = value 22, weight 5\n");
        printf("  Greedy misses the better combination!\n");
    }

    return 0;
}
```

## Explanation

### Greedy vs DP: a side-by-side comparison

Consider items with weights [10, 20, 30] and values [60, 100, 120], capacity 50.

**Fractional knapsack (greedy):**
```
Ratios: 6.0, 5.0, 4.0
Take all of item 1 (w=10, v=60)     → remaining cap: 40
Take all of item 2 (w=20, v=100)    → remaining cap: 20
Take 20/30 of item 3 (v=120×2/3=80) → remaining cap: 0
Total: 60 + 100 + 80 = 240
```

**0/1 knapsack (DP needed):**
```
Can't take fractions!
Item 1 + Item 2: weight=30, value=160
Item 1 + Item 3: weight=40, value=180
Item 2 + Item 3: weight=50, value=220 ← optimal
All three: weight=60 > 50, doesn't fit

Greedy by ratio: Item 1 + Item 2 = 160 (suboptimal!)
```

The difference: with fractions, high-ratio items are always worth taking first. Without fractions, taking a high-ratio item might waste capacity that could fit a more valuable combination.

### The exchange argument

To prove a greedy algorithm is correct, the standard technique is the **exchange argument**:

1. Assume an optimal solution that differs from the greedy solution
2. Show you can "exchange" a non-greedy choice for the greedy choice
3. Prove the exchange doesn't make the solution worse
4. Repeat until the optimal solution matches the greedy solution

This is how we prove fractional knapsack, activity selection (Tutorial 02), and Huffman coding (Tutorial 03) are correct.

### When to suspect greedy might work

- The problem asks for a maximum/minimum with a clear "best" criterion at each step
- There's a natural sorting order that aligns with the optimal strategy
- Making the locally best choice doesn't constrain future choices in harmful ways
- The problem has a matroid structure (advanced theory)

## Caution

- **"Greedy seems to work" is not proof.** You must either prove the greedy choice property (usually by exchange argument) or find a counterexample. Many plausible greedy strategies fail on edge cases.
- **Greedy is not always faster than DP.** Greedy is faster when it works, but if you need DP, using greedy gives a wrong answer, not a fast one.
- **Don't confuse greedy with heuristic.** A greedy algorithm is proven optimal for the problem. A greedy heuristic is a strategy that usually gives good (but not necessarily optimal) results.
- **Sorting is often the key step.** Most greedy algorithms start by sorting the input. The sorting criterion is the "greedy choice." Getting the wrong sorting criterion gives the wrong answer.

## Tips

- Tutorials 02-04 apply greedy to three classic problems: activity selection, Huffman coding, and fractional knapsack (with deeper analysis).
- When facing a new optimization problem in an interview, ask yourself: "Can I sort by some criterion and greedily pick the best?" If the exchange argument holds, use greedy. If not, fall back to DP.
- You've already seen greedy algorithms: Dijkstra (Phase 15), Kruskal and Prim (Phase 16) are all greedy. Now you understand the theoretical framework behind why they work.

## Practice exercises

1. **Jump game:** Given an array where `nums[i]` is the max jump from position i, determine if you can reach the last position. Use a greedy approach tracking the farthest reachable position.

2. **Assign cookies:** You have children with greed factors `g[i]` and cookies with sizes `s[j]`. A child is content if they get a cookie ≥ their greed factor. Maximize the number of content children. Why does greedy work here?

3. **Gas station (LeetCode #134):** There are n gas stations in a circle. At station i, you get `gas[i]` fuel and spend `cost[i]` to reach the next station. Find the starting station that lets you complete the circuit. Greedy: if cumulative gas drops below 0, restart from the next station.
