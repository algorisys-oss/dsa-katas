---
id: permutations-combinations
phase: 20
phase_title: Backtracking
sequence: 2
title: Generating Permutations and Combinations
hints:
  - Permutations are all orderings of elements (n! total) — use a "used" array to track which elements are already placed
  - Combinations are selections without regard to order (C(n,k) total) — use a "start" index to avoid duplicates
---

## Description

Two of the most common backtracking problems are generating all **permutations** (orderings) and **combinations** (selections) of a set of elements.

**Permutations** of {1, 2, 3}: every possible arrangement.
```
[1,2,3]  [1,3,2]  [2,1,3]  [2,3,1]  [3,1,2]  [3,2,1]
6 total = 3! = 3 × 2 × 1
```

**Combinations** of {1, 2, 3} choosing 2: every possible selection (order doesn't matter).
```
{1,2}  {1,3}  {2,3}
3 total = C(3,2) = 3!/(2!×1!) = 3
```

### The difference in backtracking

| | Permutations | Combinations |
|-|-------------|-------------|
| Order matters? | Yes: [1,2] ≠ [2,1] | No: {1,2} = {2,1} |
| Track "used" elements | Yes (boolean array) | No (use start index) |
| Available choices | All unused elements | Elements after current |
| Count | n! | C(n,k) = n!/(k!(n-k)!) |

### Handling duplicates

When the input has duplicate elements (e.g., [1, 1, 2]), naive backtracking produces duplicate results. The fix: **sort the input** and **skip adjacent duplicates** at each decision level.

## Pseudocode

```
// === Permutations ===
FUNCTION permutations(nums):
    result = []
    used = ARRAY of booleans, all FALSE

    FUNCTION backtrack(current):
        IF |current| = |nums|:
            ADD copy of current TO result
            RETURN

        FOR i ← 0 TO |nums| - 1:
            IF used[i]: CONTINUE
            // Skip duplicates: same value, previous copy not used
            IF i > 0 AND nums[i] = nums[i-1] AND NOT used[i-1]: CONTINUE

            used[i] = TRUE
            APPEND nums[i] TO current
            backtrack(current)
            REMOVE last from current
            used[i] = FALSE

    SORT nums
    backtrack([])
    RETURN result

// === Combinations ===
FUNCTION combinations(n, k):
    result = []

    FUNCTION backtrack(start, current):
        IF |current| = k:
            ADD copy of current TO result
            RETURN

        FOR i ← start TO n:
            APPEND i TO current
            backtrack(i + 1, current)
            REMOVE last from current

    backtrack(1, [])
    RETURN result
```

## JavaScript implementation

```javascript
// === Permutations (no duplicates) ===

function permutations(nums) {
    const result = [];
    const used = new Array(nums.length).fill(false);

    function backtrack(current) {
        if (current.length === nums.length) {
            result.push([...current]);
            return;
        }

        for (let i = 0; i < nums.length; i++) {
            if (used[i]) continue;

            used[i] = true;
            current.push(nums[i]);
            backtrack(current);
            current.pop();
            used[i] = false;
        }
    }

    backtrack([]);
    return result;
}

console.log("=== Permutations of [1, 2, 3] ===\n");
const perms = permutations([1, 2, 3]);
for (const p of perms) console.log(`  [${p.join(", ")}]`);
console.log(`Total: ${perms.length} (3! = 6)`);

// === Permutations with duplicates ===

function permutationsUnique(nums) {
    const result = [];
    const used = new Array(nums.length).fill(false);
    nums.sort((a, b) => a - b);  // Sort first!

    function backtrack(current) {
        if (current.length === nums.length) {
            result.push([...current]);
            return;
        }

        for (let i = 0; i < nums.length; i++) {
            if (used[i]) continue;
            // Skip duplicates: if same as previous and previous not used
            if (i > 0 && nums[i] === nums[i - 1] && !used[i - 1]) continue;

            used[i] = true;
            current.push(nums[i]);
            backtrack(current);
            current.pop();
            used[i] = false;
        }
    }

    backtrack([]);
    return result;
}

console.log("\n=== Permutations of [1, 1, 2] (with duplicates) ===\n");
const uniquePerms = permutationsUnique([1, 1, 2]);
for (const p of uniquePerms) console.log(`  [${p.join(", ")}]`);
console.log(`Total: ${uniquePerms.length} (3!/2! = 3, not 6)`);

// === Combinations C(n, k) ===

function combinations(n, k) {
    const result = [];

    function backtrack(start, current) {
        if (current.length === k) {
            result.push([...current]);
            return;
        }

        // Pruning: need (k - current.length) more elements
        // If remaining elements < needed, no point continuing
        const remaining = n - start + 1;
        const needed = k - current.length;
        if (remaining < needed) return;  // Prune!

        for (let i = start; i <= n; i++) {
            current.push(i);
            backtrack(i + 1, current);
            current.pop();
        }
    }

    backtrack(1, []);
    return result;
}

console.log("\n=== Combinations C(5, 3) ===\n");
const combos = combinations(5, 3);
for (const c of combos) console.log(`  {${c.join(", ")}}`);
console.log(`Total: ${combos.length} (C(5,3) = 10)`);

// === Combinations from array, choosing k ===

function choose(nums, k) {
    const result = [];

    function backtrack(start, current) {
        if (current.length === k) {
            result.push([...current]);
            return;
        }

        for (let i = start; i < nums.length; i++) {
            // Skip duplicates
            if (i > start && nums[i] === nums[i - 1]) continue;

            current.push(nums[i]);
            backtrack(i + 1, current);
            current.pop();
        }
    }

    nums.sort((a, b) => a - b);
    backtrack(0, []);
    return result;
}

console.log("\n=== Choose 2 from [1, 2, 2, 3] (skip duplicates) ===\n");
const chosen = choose([1, 2, 2, 3], 2);
for (const c of chosen) console.log(`  {${c.join(", ")}}`);
console.log(`Total: ${chosen.length}`);

// === Permutations by swapping (in-place) ===

function permuteSwap(nums) {
    const result = [];

    function backtrack(start) {
        if (start === nums.length) {
            result.push([...nums]);
            return;
        }

        for (let i = start; i < nums.length; i++) {
            [nums[start], nums[i]] = [nums[i], nums[start]];  // Swap
            backtrack(start + 1);
            [nums[start], nums[i]] = [nums[i], nums[start]];  // Swap back
        }
    }

    backtrack(0);
    return result;
}

console.log("\n=== Permutations by swapping [1, 2, 3] ===\n");
const swapPerms = permuteSwap([1, 2, 3]);
for (const p of swapPerms) console.log(`  [${p.join(", ")}]`);
console.log(`Total: ${swapPerms.length}`);

// === Decision tree trace ===

console.log("\n=== Decision tree for permutations of [1, 2, 3] ===\n");

function permsTrace(nums) {
    const used = new Array(nums.length).fill(false);

    function backtrack(current, depth) {
        const indent = "  ".repeat(depth);
        if (current.length === nums.length) {
            console.log(`${indent}✓ [${current.join(",")}]`);
            return;
        }

        for (let i = 0; i < nums.length; i++) {
            if (used[i]) continue;
            console.log(`${indent}choose ${nums[i]}`);
            used[i] = true;
            current.push(nums[i]);
            backtrack(current, depth + 1);
            current.pop();
            used[i] = false;
        }
    }

    backtrack([], 0);
}

permsTrace([1, 2, 3]);

// === Counting: permutations and combinations scale ===

console.log("\n=== Scale comparison ===\n");
function factorial(n) {
    let f = 1;
    for (let i = 2; i <= n; i++) f *= i;
    return f;
}

function comb(n, k) {
    return factorial(n) / (factorial(k) * factorial(n - k));
}

console.log("n  | Permutations (n!) | Combinations C(n, n/2)");
for (const n of [4, 6, 8, 10, 12, 15, 20]) {
    const k = Math.floor(n / 2);
    console.log(`${String(n).padStart(2)} | ${String(factorial(n)).padStart(17)} | ${String(comb(n, k)).padStart(22)}`);
}
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>
#include <string.h>

#define MAX_N 10

/* === Permutations === */

int perm_count;

void permutations(int nums[], int n, int current[], int curr_size,
                  bool used[]) {
    if (curr_size == n) {
        printf("  [");
        for (int i = 0; i < n; i++) {
            if (i > 0) printf(", ");
            printf("%d", current[i]);
        }
        printf("]\n");
        perm_count++;
        return;
    }

    for (int i = 0; i < n; i++) {
        if (used[i]) continue;

        used[i] = true;
        current[curr_size] = nums[i];
        permutations(nums, n, current, curr_size + 1, used);
        used[i] = false;
    }
}

/* === Permutations with duplicates === */

int cmp_int(const void *a, const void *b) {
    return *(int *)a - *(int *)b;
}

int unique_perm_count;

void permutations_unique(int nums[], int n, int current[], int curr_size,
                         bool used[]) {
    if (curr_size == n) {
        printf("  [");
        for (int i = 0; i < n; i++) {
            if (i > 0) printf(", ");
            printf("%d", current[i]);
        }
        printf("]\n");
        unique_perm_count++;
        return;
    }

    for (int i = 0; i < n; i++) {
        if (used[i]) continue;
        if (i > 0 && nums[i] == nums[i - 1] && !used[i - 1]) continue;

        used[i] = true;
        current[curr_size] = nums[i];
        permutations_unique(nums, n, current, curr_size + 1, used);
        used[i] = false;
    }
}

/* === Combinations C(n, k) === */

int combo_count;

void combinations(int n, int k, int start, int current[], int curr_size) {
    if (curr_size == k) {
        printf("  {");
        for (int i = 0; i < k; i++) {
            if (i > 0) printf(", ");
            printf("%d", current[i]);
        }
        printf("}\n");
        combo_count++;
        return;
    }

    /* Pruning: check if enough elements remain */
    if (n - start + 1 < k - curr_size) return;

    for (int i = start; i <= n; i++) {
        current[curr_size] = i;
        combinations(n, k, i + 1, current, curr_size + 1);
    }
}

int main(void) {
    int current[MAX_N];
    bool used[MAX_N] = {false};

    /* Permutations */
    printf("=== Permutations of [1, 2, 3] ===\n\n");
    int nums[] = {1, 2, 3};
    perm_count = 0;
    permutations(nums, 3, current, 0, used);
    printf("Total: %d\n", perm_count);

    /* Permutations with duplicates */
    printf("\n=== Permutations of [1, 1, 2] ===\n\n");
    int dups[] = {1, 1, 2};
    qsort(dups, 3, sizeof(int), cmp_int);
    memset(used, false, sizeof(used));
    unique_perm_count = 0;
    permutations_unique(dups, 3, current, 0, used);
    printf("Total: %d\n", unique_perm_count);

    /* Combinations */
    printf("\n=== Combinations C(5, 3) ===\n\n");
    combo_count = 0;
    combinations(5, 3, 1, current, 0);
    printf("Total: %d\n", combo_count);

    return 0;
}
```

## Explanation

### Permutations: why we need "used"

For permutations, every element must appear exactly once, in any position. At each step, we choose from ALL elements that haven't been used yet. The `used` array tracks which elements are taken.

```
Permutations of [1, 2, 3]:

Position 0: choose from {1, 2, 3}
  Choose 1:
    Position 1: choose from {2, 3} (1 is used)
      Choose 2:
        Position 2: choose from {3} → [1, 2, 3] ✓
      Choose 3:
        Position 2: choose from {2} → [1, 3, 2] ✓
  Choose 2:
    Position 1: choose from {1, 3} → [2, 1, 3], [2, 3, 1]
  Choose 3:
    Position 1: choose from {1, 2} → [3, 1, 2], [3, 2, 1]
```

### Combinations: why "start" prevents duplicates

For combinations, {1, 2} and {2, 1} are the same. To avoid generating both, we only consider elements with index ≥ start. This ensures we always pick elements in increasing order.

```
Combinations C(4, 2):

start=1: choose 1
  start=2: choose 2 → {1,2}
  start=3: choose 3 → {1,3}
  start=4: choose 4 → {1,4}
start=2: choose 2
  start=3: choose 3 → {2,3}
  start=4: choose 4 → {2,4}
start=3: choose 3
  start=4: choose 4 → {3,4}

Never generates {2,1} because when start=2, we can't go back to choose 1.
```

### The duplicate-skipping trick

When input has duplicates like [1, 1, 2], sorting + skip-adjacent prevents duplicate results:

```
Sorted: [1, 1, 2]

Without skip: [1a,1b,2], [1a,2,1b], [1b,1a,2], [1b,2,1a], [2,1a,1b], [2,1b,1a]
  6 permutations — but [1a,1b,2] and [1b,1a,2] are the same!

With skip (i>0 && nums[i]==nums[i-1] && !used[i-1]):
  When choosing for position 0: try 1a, skip 1b (same value, 1a not used), try 2
  Result: [1,1,2], [1,2,1], [2,1,1] — only 3 unique permutations
```

## Caution

- **Always sort before handling duplicates.** The skip condition `nums[i] === nums[i-1]` only works when duplicates are adjacent, which requires sorting.
- **Copy the current array when recording results.** Both JS and C store references/pointers. Without copying, all results point to the same (eventually empty) array.
- **Permutation time is O(n × n!).** Generating n! results, each of length n. This grows extremely fast: 10! = 3.6 million, 15! = 1.3 trillion.
- **The pruning in combinations matters.** If you need k more elements but only n-start+1 remain, there's no point continuing. This pruning is simple but eliminates many unnecessary branches.

## Tips

- Permutations and combinations are building blocks for harder backtracking problems (N-Queens, Sudoku, graph coloring).
- In interviews, start by asking: "Does order matter?" If yes → permutation. If no → combination. "Can elements repeat?" determines whether you use `start` index or a `used` array.
- The swap-based permutation method is elegant but doesn't handle duplicates easily. Prefer the `used` array approach when duplicates are possible.

## Practice exercises

1. **k-permutations:** Generate all permutations of k elements chosen from n (order matters, no repetition). For n=4, k=2, the answer includes [1,2], [2,1], [1,3], [3,1], etc.

2. **Combinations with repetition:** Generate all combinations of k elements from [1..n] where each element can be used multiple times. For n=3, k=2: {1,1}, {1,2}, {1,3}, {2,2}, {2,3}, {3,3}.

3. **Next permutation:** Given a permutation, find the lexicographically next permutation without generating all permutations. For [1,3,2], the answer is [2,1,3]. (Hint: find the rightmost pair where a[i] < a[i+1], then swap and reverse.)
