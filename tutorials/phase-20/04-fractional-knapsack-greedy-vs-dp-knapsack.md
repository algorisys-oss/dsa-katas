---
id: fractional-knapsack-greedy-vs-dp
phase: 20
phase_title: Greedy Algorithms
sequence: 4
title: Fractional Knapsack — Greedy vs DP Knapsack
hints:
  - Sort items by value-to-weight ratio descending, then greedily take as much of each item as possible — fractions are allowed, so the highest-ratio item is always the best next choice
  - The greedy approach fails for 0/1 knapsack because you can't take fractions — taking a high-ratio item might waste capacity that a different combination could fill more profitably
---

## Description

You first met the knapsack problem in Phase 18 (Dynamic Programming). There, you couldn't split items — you either took the whole thing or left it behind. That was the **0/1 knapsack**, and it required DP because greedy didn't work.

Now meet its friendlier cousin: the **fractional knapsack**. Here, you can take **fractions** of items. Got room for half a gold bar? Take half. This seemingly small change makes the problem solvable with a simple greedy algorithm.

### The thief analogy

Imagine you're a thief in a warehouse. Each item has a weight and a value. Your bag holds a maximum weight.

**0/1 knapsack (items are indivisible):**
```
You find a 10kg diamond worth $1000 and a 15kg painting worth $1200.
Your bag holds 15kg.
Option A: Take diamond (10kg, $1000) — 5kg wasted
Option B: Take painting (15kg, $1200) — full bag
Greedy by ratio: diamond has higher ratio ($100/kg vs $80/kg)
                 but painting gives more total value!
```

**Fractional knapsack (items are divisible):**
```
Same items, same 15kg bag.
Take ALL of diamond (10kg, $1000)  — 5kg remaining
Take 5/15 of painting (5kg, $400) — bag full
Total: $1400  ← better than either alone!
```

When you can take fractions, the highest-ratio item is **always** the right first choice. You never waste capacity.

### Why greedy works for fractional but not 0/1

The core difference:

```
Fractional: "I have 3kg left, and the best remaining item weighs 10kg.
             I'll take 3/10 of it. Perfect fit, maximum value."

0/1:        "I have 3kg left, and the best remaining item weighs 10kg.
             I can't take it at all. Maybe a worse-ratio item that
             fits would give more total value."
```

With fractions, there's never wasted capacity. Without fractions, choosing a high-ratio item might leave a gap that a different combination could fill more profitably.

## Pseudocode

```
FUNCTION fractionalKnapsack(items, capacity):
    // Compute and sort by value/weight ratio descending
    FOR each item:
        item.ratio ← item.value / item.weight

    SORT items by ratio DESCENDING

    totalValue ← 0
    remaining ← capacity

    FOR each item IN sorted items:
        IF remaining = 0:
            BREAK

        IF item.weight ≤ remaining:
            // Take entire item
            totalValue ← totalValue + item.value
            remaining ← remaining - item.weight
        ELSE:
            // Take fraction
            fraction ← remaining / item.weight
            totalValue ← totalValue + item.value × fraction
            remaining ← 0

    RETURN totalValue


// --- 0/1 Knapsack (DP) for comparison ---

FUNCTION knapsack01(items, capacity):
    n ← length(items)
    dp ← 2D array of size (n+1) × (capacity+1), filled with 0

    FOR i ← 1 TO n:
        FOR w ← 0 TO capacity:
            dp[i][w] ← dp[i-1][w]           // skip item i
            IF items[i-1].weight ≤ w:
                withItem ← dp[i-1][w - items[i-1].weight] + items[i-1].value
                dp[i][w] ← max(dp[i][w], withItem)

    // Backtrack to find which items were taken
    w ← capacity
    taken ← []
    FOR i ← n DOWN TO 1:
        IF dp[i][w] ≠ dp[i-1][w]:
            APPEND items[i-1] TO taken
            w ← w - items[i-1].weight

    RETURN dp[n][capacity], taken
```

## JavaScript implementation

```javascript
// === Fractional Knapsack (Greedy) ===

function fractionalKnapsack(items, capacity) {
    // Compute ratios and sort descending
    const sorted = items
        .map((item, i) => ({
            ...item,
            index: i,
            ratio: item.value / item.weight,
        }))
        .sort((a, b) => b.ratio - a.ratio);

    let totalValue = 0;
    let remaining = capacity;
    const taken = [];

    for (const item of sorted) {
        if (remaining <= 0) break;

        if (item.weight <= remaining) {
            // Take entire item
            taken.push({ name: item.name, fraction: 1.0, value: item.value, weight: item.weight });
            totalValue += item.value;
            remaining -= item.weight;
        } else {
            // Take fraction
            const fraction = remaining / item.weight;
            const fractionalValue = item.value * fraction;
            taken.push({ name: item.name, fraction, value: fractionalValue, weight: remaining });
            totalValue += fractionalValue;
            remaining = 0;
        }
    }

    return { totalValue, taken };
}

// === 0/1 Knapsack (DP) with backtracking ===

function knapsack01(items, capacity) {
    const n = items.length;

    // Build DP table
    const dp = Array.from({ length: n + 1 }, () => new Array(capacity + 1).fill(0));

    for (let i = 1; i <= n; i++) {
        for (let w = 0; w <= capacity; w++) {
            dp[i][w] = dp[i - 1][w]; // skip
            if (items[i - 1].weight <= w) {
                const withItem = dp[i - 1][w - items[i - 1].weight] + items[i - 1].value;
                dp[i][w] = Math.max(dp[i][w], withItem);
            }
        }
    }

    // Backtrack to find taken items
    const taken = [];
    let w = capacity;
    for (let i = n; i > 0; i--) {
        if (dp[i][w] !== dp[i - 1][w]) {
            taken.push(items[i - 1]);
            w -= items[i - 1].weight;
        }
    }

    return { totalValue: dp[n][capacity], taken };
}

// === Greedy 0/1 (wrong approach, for comparison) ===

function greedy01(items, capacity) {
    const sorted = [...items].sort((a, b) => (b.value / b.weight) - (a.value / a.weight));
    let totalValue = 0;
    let totalWeight = 0;
    const taken = [];

    for (const item of sorted) {
        if (totalWeight + item.weight <= capacity) {
            taken.push(item);
            totalValue += item.value;
            totalWeight += item.weight;
        }
    }

    return { totalValue, taken, totalWeight };
}

// === Demonstrations ===

// Demo 1: Fractional knapsack — full walkthrough
console.log("=== Fractional Knapsack ===\n");

const items = [
    { name: "Gold dust",   weight: 10, value: 60 },
    { name: "Silver bars", weight: 20, value: 100 },
    { name: "Bronze ingot",weight: 30, value: 120 },
];

console.log("Items (with value/weight ratio):");
for (const item of items) {
    console.log(`  ${item.name}: w=${item.weight}, v=${item.value}, ratio=${(item.value / item.weight).toFixed(1)}`);
}

const capacity = 50;
console.log(`\nBag capacity: ${capacity}\n`);

console.log("Greedy strategy: sort by ratio, take greedily\n");

const fracResult = fractionalKnapsack(items, capacity);
console.log("Result:");
for (const t of fracResult.taken) {
    const pct = (t.fraction * 100).toFixed(0);
    console.log(`  ${t.name}: ${pct}% taken (w=${t.weight.toFixed(0)}, v=${t.value.toFixed(0)})`);
}
console.log(`\nTotal value: ${fracResult.totalValue.toFixed(0)}`);

// Demo 2: Side-by-side comparison — fractional vs 0/1
console.log("\n=== Fractional vs 0/1 Knapsack ===\n");

const testItems = [
    { name: "A", weight: 10, value: 60 },
    { name: "B", weight: 20, value: 100 },
    { name: "C", weight: 30, value: 120 },
];

for (const cap of [20, 30, 40, 50]) {
    const frac = fractionalKnapsack(testItems, cap);
    const dp = knapsack01(testItems, cap);
    const greedy = greedy01(testItems, cap);

    console.log(`Capacity ${cap}:`);
    console.log(`  Fractional (greedy): $${frac.totalValue.toFixed(0)} [${frac.taken.map(t => `${t.name}:${(t.fraction*100).toFixed(0)}%`).join(", ")}]`);
    console.log(`  0/1 (DP optimal):    $${dp.totalValue} [${dp.taken.map(t => t.name).join(", ")}]`);
    console.log(`  0/1 (greedy wrong):  $${greedy.totalValue} [${greedy.taken.map(t => t.name).join(", ")}]`);
    console.log(`  Greedy 0/1 ${greedy.totalValue === dp.totalValue ? "= optimal" : "< optimal ← WRONG!"}`);
    console.log("");
}

// Demo 3: A case where greedy 0/1 fails badly
console.log("=== When Greedy 0/1 Fails Badly ===\n");

const badItems = [
    { name: "Diamond",  weight: 1,  value: 10 },   // ratio 10.0
    { name: "Emerald",  weight: 5,  value: 40 },   // ratio 8.0
    { name: "Sapphire", weight: 10, value: 70 },   // ratio 7.0
    { name: "Ruby",     weight: 15, value: 100 },  // ratio 6.67
];

const badCap = 20;
console.log("Items:");
for (const item of badItems) {
    console.log(`  ${item.name}: w=${item.weight}, v=${item.value}, ratio=${(item.value/item.weight).toFixed(1)}`);
}
console.log(`Capacity: ${badCap}\n`);

const badFrac = fractionalKnapsack(badItems, badCap);
const badDP = knapsack01(badItems, badCap);
const badGreedy = greedy01(badItems, badCap);

console.log(`Fractional (greedy): $${badFrac.totalValue.toFixed(0)}`);
console.log(`  Taken: ${badFrac.taken.map(t => `${t.name}(${(t.fraction*100).toFixed(0)}%)`).join(" + ")}`);
console.log(`0/1 DP (optimal):    $${badDP.totalValue}`);
console.log(`  Taken: ${badDP.taken.map(t => t.name).join(" + ")}`);
console.log(`0/1 Greedy (wrong):  $${badGreedy.totalValue}`);
console.log(`  Taken: ${badGreedy.taken.map(t => t.name).join(" + ")}`);
console.log(`  Wasted capacity: ${badCap - badGreedy.totalWeight}kg`);

// Demo 4: Exchange argument visualization
console.log("\n=== Exchange Argument — Why Fractional Greedy is Optimal ===\n");

console.log("Suppose an optimal solution takes less of item X (ratio=10)");
console.log("and more of item Y (ratio=6).\n");
console.log("Exchange: replace 1kg of Y with 1kg of X");
console.log("  Lost value:   1 × 6 = $6");
console.log("  Gained value: 1 × 10 = $10");
console.log("  Net gain: +$4\n");
console.log("Any solution that doesn't maximize the highest-ratio item");
console.log("can be improved by this exchange. Therefore, the greedy");
console.log("solution (highest ratio first) is optimal. ∎");

// Demo 5: Complexity comparison
console.log("\n=== Complexity Comparison ===\n");
console.log("Problem              | Algorithm | Time         | Space");
console.log("─────────────────────+───────────+──────────────+──────────");
console.log("Fractional knapsack  | Greedy    | O(n log n)   | O(n)");
console.log("0/1 knapsack         | DP        | O(n × W)     | O(n × W)");
console.log("0/1 knapsack         | Greedy    | O(n log n)   | O(n)   ← WRONG");
console.log("");
console.log("n = number of items, W = capacity");
console.log("Greedy is faster, but only correct for fractional!");

// Expected output (first section):
// === Fractional Knapsack ===
//
// Items (with value/weight ratio):
//   Gold dust: w=10, v=60, ratio=6.0
//   Silver bars: w=20, v=100, ratio=5.0
//   Bronze ingot: w=30, v=120, ratio=4.0
//
// Bag capacity: 50
//
// Greedy strategy: sort by ratio, take greedily
//
// Result:
//   Gold dust: 100% taken (w=10, v=60)
//   Silver bars: 100% taken (w=20, v=100)
//   Bronze ingot: 67% taken (w=20, v=80)
//
// Total value: 240
// ...
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>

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
    /* Compute ratios */
    for (int i = 0; i < n; i++) {
        items[i].ratio = (double)items[i].value / items[i].weight;
    }

    /* Sort by ratio descending */
    qsort(items, n, sizeof(Item), cmp_ratio_desc);

    double total = 0;
    int remaining = capacity;

    printf("  Greedy choices:\n");
    for (int i = 0; i < n && remaining > 0; i++) {
        if (items[i].weight <= remaining) {
            /* Take entire item */
            printf("    %s: 100%% (w=%d, v=%d)\n",
                   items[i].name, items[i].weight, items[i].value);
            total += items[i].value;
            remaining -= items[i].weight;
        } else {
            /* Take fraction */
            double fraction = (double)remaining / items[i].weight;
            double frac_val = items[i].value * fraction;
            printf("    %s: %.0f%% (w=%d, v=%.0f)\n",
                   items[i].name, fraction * 100, remaining, frac_val);
            total += frac_val;
            remaining = 0;
        }
    }

    return total;
}

/* === 0/1 Knapsack (DP) === */

int knapsack_01(Item items[], int n, int capacity) {
    /* Use 1D DP array (space-optimized) */
    int *dp = calloc(capacity + 1, sizeof(int));

    for (int i = 0; i < n; i++) {
        /* Iterate capacity backwards to avoid using item twice */
        for (int w = capacity; w >= items[i].weight; w--) {
            int with_item = dp[w - items[i].weight] + items[i].value;
            if (with_item > dp[w]) {
                dp[w] = with_item;
            }
        }
    }

    int result = dp[capacity];
    free(dp);
    return result;
}

/* === Greedy 0/1 (incorrect, for demonstration) === */

int greedy_01(Item items[], int n, int capacity) {
    /* Items should already be sorted by ratio descending */
    int total = 0, weight = 0;

    for (int i = 0; i < n; i++) {
        if (weight + items[i].weight <= capacity) {
            total += items[i].value;
            weight += items[i].weight;
            printf("    Take %s (w=%d, v=%d)\n",
                   items[i].name, items[i].weight, items[i].value);
        } else {
            printf("    Skip %s (w=%d, doesn't fit)\n",
                   items[i].name, items[i].weight);
        }
    }

    return total;
}

int main(void) {
    /* === Fractional Knapsack === */
    printf("=== Fractional Knapsack ===\n\n");

    Item items[] = {
        {"Gold dust",    10, 60,  0},
        {"Silver bars",  20, 100, 0},
        {"Bronze ingot", 30, 120, 0},
    };
    int n = 3, cap = 50;

    printf("Items:\n");
    for (int i = 0; i < n; i++) {
        printf("  %s: w=%d, v=%d, ratio=%.1f\n",
               items[i].name, items[i].weight, items[i].value,
               (double)items[i].value / items[i].weight);
    }
    printf("Capacity: %d\n\n", cap);

    double frac_val = fractional_knapsack(items, n, cap);
    printf("  Total value: %.0f\n", frac_val);

    /* === Side-by-side comparison === */
    printf("\n=== Fractional vs 0/1 Comparison ===\n\n");

    /* Reset items (qsort modified order above) */
    Item items2[] = {
        {"A", 10, 60,  6.0},
        {"B", 20, 100, 5.0},
        {"C", 30, 120, 4.0},
    };

    for (int test_cap = 20; test_cap <= 50; test_cap += 10) {
        /* Make copies since fractional_knapsack modifies order */
        Item frac_items[3], dp_items[3];
        for (int i = 0; i < 3; i++) {
            frac_items[i] = items2[i];
            dp_items[i] = items2[i];
        }

        double frac = fractional_knapsack(frac_items, 3, test_cap);
        int dp = knapsack_01(dp_items, 3, test_cap);

        printf("  Capacity %d: Fractional=%.0f, 0/1 DP=%d\n\n",
               test_cap, frac, dp);
    }

    /* === Greedy 0/1 failure case === */
    printf("=== Greedy 0/1 Failure ===\n\n");

    Item fail[] = {
        {"Diamond",  1,  10, 10.0},
        {"Emerald",  5,  40, 8.0},
        {"Sapphire", 10, 70, 7.0},
        {"Ruby",     15, 100, 6.67},
    };

    printf("Items (sorted by ratio):\n");
    for (int i = 0; i < 4; i++) {
        printf("  %s: w=%d, v=%d, ratio=%.1f\n",
               fail[i].name, fail[i].weight, fail[i].value, fail[i].ratio);
    }
    printf("Capacity: 20\n\n");

    printf("Greedy 0/1:\n");
    int greedy = greedy_01(fail, 4, 20);
    printf("  Total: $%d\n\n", greedy);

    printf("DP optimal: $%d\n", knapsack_01(fail, 4, 20));

    /* === Complexity summary === */
    printf("\n=== Complexity Summary ===\n\n");
    printf("Fractional knapsack (greedy): O(n log n) time, O(n) space\n");
    printf("0/1 knapsack (DP):            O(n*W) time, O(W) space\n");
    printf("  n = items, W = capacity\n");

    return 0;
}

/* Expected output:
   === Fractional Knapsack ===

   Items:
     Gold dust: w=10, v=60, ratio=6.0
     Silver bars: w=20, v=100, ratio=5.0
     Bronze ingot: w=30, v=120, ratio=4.0
   Capacity: 50

     Greedy choices:
       Gold dust: 100% (w=10, v=60)
       Silver bars: 100% (w=20, v=100)
       Bronze ingot: 67% (w=20, v=80)
     Total value: 240
   ...
*/
```

## Explanation

### The exchange argument for fractional knapsack

**Claim:** Sorting by value/weight ratio and greedily taking items produces maximum total value.

**Proof:**

Consider two items X and Y where X has a higher ratio than Y. Suppose some optimal solution takes less of X and more of Y than the greedy solution.

```
X: ratio = vx/wx = 10     Y: ratio = vy/wy = 6

Optimal solution takes α kg of X and β kg of Y
Greedy solution takes α' kg of X and β' kg of Y, where α' > α

Exchange: Move ε weight from Y to X (take ε more of X, ε less of Y)

Value change = ε × (vx/wx) - ε × (vy/wy)
             = ε × (10 - 6)
             = +4ε > 0

The solution improves! So the original wasn't optimal. Contradiction.
```

Since we can always improve by shifting weight from low-ratio to high-ratio items, the greedy solution (maximize high-ratio items first) is optimal. ∎

### Why this argument fails for 0/1 knapsack

The exchange requires taking "ε more" of the high-ratio item. But in 0/1 knapsack, you either take the whole item or nothing — you can't take a tiny bit more.

```
Items: A(w=6, v=30, ratio=5), B(w=5, v=24, ratio=4.8), C(w=5, v=24, ratio=4.8)
Capacity: 10

Greedy: Take A (w=6, v=30), 4kg left → nothing else fits → $30
DP:     Take B+C (w=10, v=48)                             → $48

Exchange argument says "take less of B, more of A" — but A is already
fully taken! We can't take more than one of it. The exchange is blocked.
```

### Trace through the algorithm

Items: Gold(w=10, v=60, r=6.0), Silver(w=20, v=100, r=5.0), Bronze(w=30, v=120, r=4.0). Capacity=50.

```
Step 1: Sorted by ratio: Gold(6.0), Silver(5.0), Bronze(4.0)

Step 2: Gold — w=10 ≤ 50 remaining
        Take all: value += 60, remaining = 40

Step 3: Silver — w=20 ≤ 40 remaining
        Take all: value += 100, remaining = 20

Step 4: Bronze — w=30 > 20 remaining
        Take fraction: 20/30 = 66.7%
        value += 120 × 0.667 = 80, remaining = 0

Total: 60 + 100 + 80 = 240
```

### Complexity analysis

**Fractional knapsack (greedy):**
- **Time: O(n log n)** — dominated by sorting. The greedy loop is O(n).
- **Space: O(n)** — for the sorted copy.

**0/1 knapsack (DP):**
- **Time: O(n × W)** — where W is the capacity. This is **pseudo-polynomial** (polynomial in the numeric value of W, not its bit length).
- **Space: O(W)** — using the 1D DP optimization.

The greedy solution is dramatically faster. For n=1000 items with capacity W=1,000,000, greedy does ~10,000 operations while DP does ~1,000,000,000. But greedy only works for the fractional variant!

### When to use which

```
Can you take fractions of items?
├── YES → Fractional knapsack → Greedy (sort by ratio)
└── NO  → 0/1 knapsack
          ├── Exact solution needed → DP (O(nW))
          ├── Large W → Branch and bound or approximation
          └── Quick estimate → Greedy gives a lower bound
```

A useful trick: the fractional knapsack value is always ≥ the 0/1 knapsack value (since fractional has more freedom). This makes it a useful **upper bound** when doing branch-and-bound on 0/1 knapsack.

## Caution

- **Don't use greedy for 0/1 knapsack.** This is the single most important takeaway. Greedy by ratio is tempting but wrong. You must use DP.
- **Ratio ties.** When two items have the same value/weight ratio, the order between them doesn't matter — either ordering gives the same total value.
- **Zero-weight items.** An item with weight 0 and positive value has infinite ratio. Take it first (it's free value). Watch for division by zero in your ratio calculation.
- **Integer vs floating-point capacity.** The algorithm works with both, but be careful with floating-point precision when checking `remaining <= 0`.
- **Greedy gives a lower bound for 0/1.** If you must use greedy on a 0/1 problem (e.g., in an approximation algorithm), know that the answer may be suboptimal. Fractional gives an upper bound.

## Tips

- In interviews, if you see "knapsack" and the problem allows fractions (or says items are "divisible"), immediately think greedy. If items are indivisible, think DP.
- The fractional knapsack is a nice warm-up to explain why greedy doesn't always work — interviewers love asking "why can't you just use greedy for 0/1 knapsack?"
- You've now seen greedy applied to four classic problems across this phase: coin change (Tutorial 01), activity selection (Tutorial 02), Huffman coding (Tutorial 03), and fractional knapsack (this tutorial). Notice the pattern: sort by some criterion, then greedily pick.
- Looking back at your DP journey (Phase 18-19), you can now appreciate the tradeoff: DP is more general but slower; greedy is faster but only works when the greedy choice property holds. Recognizing which approach fits is the real skill.

## Practice exercises

1. **Fractional with constraints:** Modify the fractional knapsack to handle items that have a maximum quantity (e.g., you can take at most 3 units of Gold). Implement this and show it still works with greedy.

2. **Greedy vs DP counterexample:** Create a set of 5 items where greedy 0/1 knapsack gives a result that is **less than half** of the DP optimal. (Hint: use one very high-ratio but lightweight item and several lower-ratio heavy items.)

3. **Bounded knapsack:** Each item can be taken up to k times (not unlimited, not just once). Can you use greedy? When does DP become necessary? Implement both approaches and compare for k=1 (0/1), k=∞ (unbounded), and k=3 (bounded).
