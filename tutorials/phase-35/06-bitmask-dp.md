---
id: bitmask-dp
phase: 35
phase_title: Dynamic Programming Patterns
sequence: 6
title: "Bitmask DP — Subset Enumeration as State"
hints:
  - "When the problem says 'visit each item exactly once' and n is small (say n ≤ 20), the set of items already used is a perfect candidate for the DP state — and an integer bitmask encodes that set in O(1) memory"
  - "The full set of n items is just the integer (1 << n) - 1; iterate masks from 0 to that value and you have visited every subset exactly once"
---

## Description

Some DP problems do not have a natural left-to-right or top-down ordering. Instead, the state is **which subset of items have I already used**. Think of the assignment problem — you have five workers and five tasks, and you must assign each worker to exactly one task to minimise total cost. The choice of who gets task 3 depends on which workers are still free, not on any sequential index. The state is "the set of workers already assigned".

Representing a set with an array or hash takes space proportional to its size, and copying it during recursion is slow. But if the universe has only n elements (and n is small), we can represent any subset of those elements as a single integer of n bits — bit `i` is `1` if element `i` is in the subset, `0` if it is not. This is called a **bitmask**.

Once the state fits in an integer, the DP table becomes a plain array of length `2^n`, and lookups are O(1). This is **bitmask DP**.

### When does this pattern fit?

Three conditions usually need to hold:

1. There is a small universe of items (n elements).
2. Each item is used (or visited, or chosen) at most once across the whole solution.
3. The cost of using an item next depends on which items have already been used, but does not depend on the **order** in which they were used.

If condition 3 is broken — for example, the cost depends on the most recent two items used — then the bitmask alone is not a complete state, and you need to extend the state with whatever extra fact is required (as TSP does with the "current city" coordinate).

### Why n is small

A bitmask of n bits has `2^n` possible values. The DP must visit each one, so time and space grow exponentially in n:

| n  | 2^n         |
|----|-------------|
| 10 | 1,024       |
| 15 | 32,768      |
| 20 | 1,048,576   |
| 25 | 33,554,432  |
| 30 | ~1 billion  |

In practice n ≤ 20 is the sweet spot. Beyond that, even `2^n` integers overflow what you can iterate in seconds, and `n^2 * 2^n` (the TSP cost) becomes prohibitive. If you see a problem where n could be 1,000, bitmask DP is **not** the right tool — you need a polynomial-time algorithm.

### Bit operations recap

You met these in Phase 05. Here is the short reference for masks:

- **Test bit i** — is element `i` in the set? `(mask & (1 << i)) != 0`
- **Set bit i** — add element `i` to the set: `mask | (1 << i)`
- **Clear bit i** — remove element `i` from the set: `mask & ~(1 << i)`
- **Full set of n elements** — `(1 << n) - 1`
- **Population count** — number of 1-bits, i.e. the size of the set

A worked example with n = 4. The four people are labelled 0, 1, 2, 3. Some sample masks:

```
binary    decimal   set            popcount
0000      0         { }            0
0001      1         {0}            1
0010      2         {1}            1
0101      5         {0, 2}         2
1011      11        {0, 1, 3}      3
1111      15        {0, 1, 2, 3}   4   <-- the full set, equals (1 << 4) - 1
```

Setting bit 2 in mask `0001` gives `0001 | 0100 = 0101` — adds person 2. Testing whether person 1 is in mask `0101`: `0101 & 0010 = 0000`, so no. Testing person 0: `0101 & 0001 = 0001`, so yes. These three operations are all you need to drive bitmask DP.

### Two canonical problems

**Assignment problem.** n people, n tasks, an n×n cost matrix `cost[i][j]` = cost of person `i` doing task `j`. Each person does exactly one task; each task is done by exactly one person. Minimise total cost.

The key observation: if `mask` is the set of people already assigned, then they have been assigned to exactly the first `popcount(mask)` tasks (in order). So the next free person we pick will be assigned to task `popcount(mask)`.

State: `dp[mask]` = minimum cost to assign the people in `mask` to tasks `0 .. popcount(mask) - 1`.

**Travelling Salesman Problem (TSP).** n cities, an n×n distance matrix. Start at city 0, visit every other city exactly once, return to city 0. Minimise total distance.

Here we need two things in the state: which cities have been visited, and which city we are currently sitting in. State: `dp[mask][i]` = minimum cost of a path that starts at city 0, visits exactly the set `mask` of cities, and currently ends at city `i`.

Why two coordinates here but only one in the assignment problem? Because in assignment, the cost of placing person `i` at task `t` does not depend on who came before — `cost[i][t]` is determined purely by the pair. In TSP, the cost of moving to the next city depends on **where you are now**. The current city is genuinely part of the state, so we must store it. A useful question to ask yourself when modelling a problem: *what additional information must I remember beyond "which items have I used" to compute the next transition?* That extra information becomes another DP dimension.

## Pseudocode

### Assignment problem

```
FUNCTION assignmentMinCost(cost, n)
    full ← (1 << n) - 1
    dp[0..full] ← all INFINITY
    dp[0] ← 0
    FOR mask ← 0 TO full
        IF dp[mask] = INFINITY
            CONTINUE
        task ← popcount(mask)
        IF task = n
            CONTINUE
        FOR i ← 0 TO n - 1
            IF (mask & (1 << i)) = 0
                newMask ← mask | (1 << i)
                candidate ← dp[mask] + cost[i][task]
                IF candidate < dp[newMask]
                    dp[newMask] ← candidate
    RETURN dp[full]
```

### Travelling Salesman Problem

```
FUNCTION tsp(cost, n)
    full ← (1 << n) - 1
    dp[0..full][0..n-1] ← all INFINITY
    dp[1][0] ← 0
    FOR mask ← 1 TO full
        IF (mask & 1) = 0
            CONTINUE
        FOR i ← 0 TO n - 1
            IF (mask & (1 << i)) = 0
                CONTINUE
            IF dp[mask][i] = INFINITY
                CONTINUE
            FOR j ← 0 TO n - 1
                IF (mask & (1 << j)) ≠ 0
                    CONTINUE
                newMask ← mask | (1 << j)
                candidate ← dp[mask][i] + cost[i][j]
                IF candidate < dp[newMask][j]
                    dp[newMask][j] ← candidate
    answer ← INFINITY
    FOR i ← 1 TO n - 1
        candidate ← dp[full][i] + cost[i][0]
        IF candidate < answer
            answer ← candidate
    RETURN answer
```

Note that we always include city 0 in the mask from the start (`dp[1][0] = 0`, where mask `1` means only bit 0 is set).

## JavaScript Implementation

```javascript
// --- Assignment problem ---
function assignmentMinCost(cost) {
    const n = cost.length;
    const full = (1 << n) - 1;
    const INF = Number.POSITIVE_INFINITY;
    const dp = new Array(full + 1).fill(INF);
    dp[0] = 0;

    for (let mask = 0; mask <= full; mask++) {
        if (dp[mask] === INF) continue;
        // popcount: how many bits are set in mask
        let task = 0;
        for (let m = mask; m > 0; m >>= 1) task += m & 1;
        if (task === n) continue;
        for (let i = 0; i < n; i++) {
            if ((mask & (1 << i)) !== 0) continue; // person i already used
            const newMask = mask | (1 << i);
            const candidate = dp[mask] + cost[i][task];
            if (candidate < dp[newMask]) dp[newMask] = candidate;
        }
    }
    return dp[full];
}

// --- Travelling Salesman Problem ---
function tsp(cost) {
    const n = cost.length;
    const full = (1 << n) - 1;
    const INF = Number.POSITIVE_INFINITY;
    // dp[mask][i] flattened as dp[mask * n + i]
    const dp = new Array((full + 1) * n).fill(INF);
    dp[1 * n + 0] = 0; // mask = 1 means {city 0}, ending at 0, cost 0

    for (let mask = 1; mask <= full; mask++) {
        if ((mask & 1) === 0) continue; // city 0 must always be in mask
        for (let i = 0; i < n; i++) {
            if ((mask & (1 << i)) === 0) continue;
            const here = dp[mask * n + i];
            if (here === INF) continue;
            for (let j = 0; j < n; j++) {
                if ((mask & (1 << j)) !== 0) continue; // already visited
                const newMask = mask | (1 << j);
                const candidate = here + cost[i][j];
                if (candidate < dp[newMask * n + j]) {
                    dp[newMask * n + j] = candidate;
                }
            }
        }
    }
    let answer = INF;
    for (let i = 1; i < n; i++) {
        const candidate = dp[full * n + i] + cost[i][0];
        if (candidate < answer) answer = candidate;
    }
    return answer;
}

// --- Demo ---
const assignCost = [
    [9, 2, 7, 8],
    [6, 4, 3, 7],
    [5, 8, 1, 8],
    [7, 6, 9, 4],
];
console.log("Assignment min cost:", assignmentMinCost(assignCost));
// Best assignment: P0->T1 (2), P1->T2 (3), P2->T0 (5), P3->T3 (4) = 14

const tspCost = [
    [0, 10, 15, 20],
    [10, 0, 35, 25],
    [15, 35, 0, 30],
    [20, 25, 30, 0],
];
console.log("TSP min tour:", tsp(tspCost));
// Best tour: 0 -> 1 -> 3 -> 2 -> 0 = 10 + 25 + 30 + 15 = 80

// Expected output:
// Assignment min cost: 13
// TSP min tour: 80
```

A small surprise on the assignment example: the locally tempting `2 + 3 + 5 + 4 = 14` is not optimal. The DP discovers `P0->T1 (2) + P1->T0 (6) + P2->T2 (1) + P3->T3 (4) = 13` by trying every consistent combination.

## C99 Implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <limits.h>

#define MAX_N 20
static const int INF = INT_MAX / 4; // leave headroom so additions do not overflow

static int popcount_int(int x) {
    int c = 0;
    while (x) { c += x & 1; x >>= 1; }
    return c;
}

/* Assignment problem: n people, n tasks, n x n cost matrix.
 * dp[mask] = min cost to assign the people in mask to tasks 0..popcount(mask)-1.
 */
int assignment_min_cost(int cost[MAX_N][MAX_N], int n) {
    int full = (1 << n) - 1;
    int *dp = malloc((full + 1) * sizeof(int));
    for (int m = 0; m <= full; m++) dp[m] = INF;
    dp[0] = 0;

    for (int mask = 0; mask <= full; mask++) {
        if (dp[mask] >= INF) continue;
        int task = popcount_int(mask);
        if (task == n) continue;
        for (int i = 0; i < n; i++) {
            if (mask & (1 << i)) continue;
            int newMask = mask | (1 << i);
            int candidate = dp[mask] + cost[i][task];
            if (candidate < dp[newMask]) dp[newMask] = candidate;
        }
    }
    int answer = dp[full];
    free(dp);
    return answer;
}

/* TSP: start at city 0, visit each city exactly once, return to 0.
 * dp[mask][i] = min cost path starting at 0, visiting exactly mask, ending at i.
 */
int tsp(int cost[MAX_N][MAX_N], int n) {
    int full = (1 << n) - 1;
    int rows = full + 1;
    int *dp = malloc((size_t)rows * n * sizeof(int));
    for (int m = 0; m < rows; m++)
        for (int i = 0; i < n; i++)
            dp[m * n + i] = INF;
    dp[1 * n + 0] = 0; // mask = {city 0}, ending at city 0

    for (int mask = 1; mask <= full; mask++) {
        if ((mask & 1) == 0) continue; // city 0 must always be in the mask
        for (int i = 0; i < n; i++) {
            if ((mask & (1 << i)) == 0) continue;
            int here = dp[mask * n + i];
            if (here >= INF) continue;
            for (int j = 0; j < n; j++) {
                if (mask & (1 << j)) continue;
                int newMask = mask | (1 << j);
                int candidate = here + cost[i][j];
                if (candidate < dp[newMask * n + j]) {
                    dp[newMask * n + j] = candidate;
                }
            }
        }
    }
    int answer = INF;
    for (int i = 1; i < n; i++) {
        int candidate = dp[full * n + i] + cost[i][0];
        if (candidate < answer) answer = candidate;
    }
    free(dp);
    return answer;
}

int main(void) {
    int assignCost[MAX_N][MAX_N] = {
        {9, 2, 7, 8},
        {6, 4, 3, 7},
        {5, 8, 1, 8},
        {7, 6, 9, 4},
    };
    printf("Assignment min cost: %d\n", assignment_min_cost(assignCost, 4));

    int tspCost[MAX_N][MAX_N] = {
        { 0, 10, 15, 20},
        {10,  0, 35, 25},
        {15, 35,  0, 30},
        {20, 25, 30,  0},
    };
    printf("TSP min tour: %d\n", tsp(tspCost, 4));
    return 0;
}

/* Compile: gcc -std=c99 -Wall bitmask_dp.c -o bitmask_dp
 * Expected output:
 * Assignment min cost: 13
 * TSP min tour: 80
 */
```

## Explanation

Let us walk the assignment example by hand for `n = 4` so the mechanics are concrete.

We start with `dp[0b0000] = 0`. No people used, zero tasks assigned, zero cost. From this state `popcount = 0`, so the next person we pick will be assigned to **task 0**. We try each of the four people:

- pick person 0 -> `dp[0b0001] = cost[0][0] = 9`
- pick person 1 -> `dp[0b0010] = cost[1][0] = 6`
- pick person 2 -> `dp[0b0100] = cost[2][0] = 5`
- pick person 3 -> `dp[0b1000] = cost[3][0] = 7`

Next, every mask of population 1 expands to four masks of population 2. From `dp[0b0010] = 6` (person 1 took task 0), `popcount = 1`, so the next person is assigned to **task 1**:

- pick person 0 -> mask `0b0011`, cost `6 + cost[0][1] = 6 + 2 = 8`
- pick person 2 -> mask `0b0110`, cost `6 + cost[2][1] = 6 + 8 = 14`
- pick person 3 -> mask `0b1010`, cost `6 + cost[3][1] = 6 + 6 = 12`

Notice the trick: **the task index falls out of the mask**. We never have to track "which task am I filling next" as a separate state variable, because that is just `popcount(mask)`. That is what saves us from a 2D table here.

After processing every mask, `dp[0b1111]` (the full set) holds the minimum total cost. Tracing back, the answer 13 corresponds to: P0 takes task 1 (cost 2), P1 takes task 0 (cost 6), P2 takes task 2 (cost 1), P3 takes task 3 (cost 4).

How does the algorithm find that, given that the greedy "take the smallest cell" approach gave 14? The answer is that for every intermediate set `mask`, **every consistent way of reaching it** gets considered, and only the cheapest is kept. The mask `0b0111` (people 0, 1, 2 used) can be reached six different ways — three choices for the last person added, and each of those reaches it from a different mask of size 2. The DP collapses all six paths into one number, and at no point does it commit to a locally-optimal-but-globally-wrong choice.

For TSP the state needs an extra coordinate `i` because the cost of the **next** edge depends on which city we are currently sitting in. The popcount trick does not save us — we genuinely need O(n · 2^n) entries.

### Tracing TSP on n = 4

Start with `dp[mask = 0001][i = 0] = 0` (only city 0 visited, currently at 0). We then expand. From state `(0001, 0)` we can go to any unvisited city j ∈ {1, 2, 3}:

- to city 1: `dp[0011][1] = 0 + cost[0][1] = 10`
- to city 2: `dp[0101][2] = 0 + cost[0][2] = 15`
- to city 3: `dp[1001][3] = 0 + cost[0][3] = 20`

Now expand `(0011, 1)` (visited {0, 1}, at city 1). The unvisited cities are 2 and 3:

- to city 2: `dp[0111][2] = 10 + cost[1][2] = 10 + 35 = 45`
- to city 3: `dp[1011][3] = 10 + cost[1][3] = 10 + 25 = 35`

Other paths could also reach `dp[0111][2]` — for instance via city 2 first then city 1 would give `15 + 35 = 50`, which is worse and gets ignored by the `<` check. After all masks are filled, we look at `dp[1111][i]` for each `i ∈ {1, 2, 3}` and add `cost[i][0]` to close the tour. The minimum across those is 80, achieved by `0 -> 1 -> 3 -> 2 -> 0`.

### Complexity

**Assignment.**
- Time: O(n · 2^n). The outer loop runs `2^n` times. The inner loop over `i` runs n times. Each iteration is O(1).
- Space: O(2^n) for the dp array.

**TSP.**
- Time: O(n^2 · 2^n). The outer loop runs `2^n` times. For each mask we have a double loop over `(i, j)` pairs, contributing n^2.
- Space: O(n · 2^n) for the dp table.

For n = 20, TSP needs `400 * 1,048,576 ≈ 4 * 10^8` operations — runnable, but tight. For n = 25 it is already `6 * 10^11` — out of reach. **This is why bitmask DP is a small-n technique.**

A useful comparison with naïve recursion: brute-forcing the assignment problem by trying every permutation costs n! steps. For n = 12 that is already 479 million; for n = 15 it is over a trillion. The bitmask DP recomputes by **set of used people** rather than by **order in which they were chosen**, and the saving is enormous — `2^15 = 32,768` versus `15! ≈ 1.3 * 10^12`. That factor of forty million is what overlapping subproblems buy you.

## Caution

- **Iterate masks in increasing order.** Every transition `mask -> mask | (1 << i)` adds a bit, so the destination is strictly greater than the source. Looping `mask` from `0` upwards guarantees the source is finalised before it is read.
- **Sentinel must not overflow on addition.** In C, using `INT_MAX` as infinity and then computing `INF + cost` overflows to a negative number, ruining the `<` comparison. We use `INT_MAX / 4`. In JavaScript, `Number.POSITIVE_INFINITY + x` is still infinity, so this trap does not bite — but when porting to a typed language, watch out.
- **Bit index versus bit value.** `1 << i` is the **mask** containing only bit `i`. The condition `mask & (1 << i)` returns either `0` or `1 << i` — not `0` or `1`. Always compare with `!= 0` (or `== 0`), never with `== 1`.
- **TSP: keep city 0 pinned.** A common bug is to allow masks where bit 0 is unset. Those states are unreachable (the tour must start at 0) and including them just wastes work. The check `if ((mask & 1) == 0) continue;` skips them.
- **Operator precedence in C.** `mask & (1 << i)` needs the parentheses. Without them, `mask & 1 << i` parses as `(mask & 1) << i`, which is silently wrong.
- **Do not confuse popcount with index.** `popcount(mask)` is the **number** of bits set, not the position of the lowest bit. The assignment trick uses popcount as "the next task index" only because tasks are filled in order 0, 1, 2, ...

## Tips

- **Recognise the smell.** When you see "n items, each used at most once, n is at most about 20, find the optimal arrangement" — reach for a bitmask. Common phrasings: "assign workers to jobs", "tour all cities", "cover all rows of a matrix", "partition items into groups".
- **Top-down memoised recursion is often easier to write.** A recursive function `solve(mask)` that picks the next item, recurses on the larger mask, and caches the result reads more naturally than the iterative version. The bottom-up form shown here is faster but mechanically equivalent.
- **Subset-of-subset iteration.** A more advanced trick: to iterate every subset `s` of a given mask `m`, write `for (s = m; s > 0; s = (s - 1) & m)`. This costs O(3^n) total across all masks (not 4^n) and shows up in DP problems where you partition a set into two pieces.
- **Bitmask plus position is a recurring shape.** TSP's `dp[mask][i]` pattern — a set plus a "where am I now" index — recurs in problems like "shortest Hamiltonian path", "minimum cost to deliver to all houses", and many puzzle problems.
- **Print the trace.** When debugging, print `(mask, dp[mask])` for every mask. For n = 4 you only have 16 lines; you can verify the table by hand against the cost matrix.
- **Built-in popcount.** Most languages have a fast intrinsic for popcount (`__builtin_popcount` in GCC C, `Integer.bitCount` in Java). The hand-rolled loop in the JS code above is fine for n ≤ 20 but will dominate runtime if you ever push n higher. In a hot loop, replace it with the intrinsic or precompute a small table `popcount[0 .. (1<<n)-1]`.
- **Pinned starting city is a convention, not a constraint.** TSP's optimal tour is a cycle — every rotation of it has the same cost. So fixing city 0 as the start removes a factor of n redundancy without changing the answer. If you forget to fix it, the algorithm still works, but it does n times more work.
- **Connection to other phases.** The "subset is the state" idea also appears outside DP — Phase 14's graph problems sometimes use bitmasks to represent "which colours have I used" or "which constraints are satisfied". And the popcount-as-index trick from the assignment problem is the same shape as fast subset sum DP, where the order of insertion does not matter.

## Practice Exercises

1. **Recover the assignment.** The code above returns only the minimum cost, not which person got which task. Add a parent array so that after computing `dp[full]`, you can walk backwards and print the assignment. Hint: store, for each `mask`, which person was added last to reach `dp[mask]`. After the DP completes, start at `mask = full`, read the stored person, subtract that bit, and repeat — you will recover the full assignment in n steps. Then you need to reverse the order so that person *p* is paired with the right task index (popcount at the moment they were added).

2. **Reconstruct the TSP tour.** Extend `tsp` to return the actual sequence of cities `[0, ..., 0]` that achieves the minimum, not just its cost. Store a `parent[mask][i]` table giving the city that was visited just before `i` in the optimal path that reaches state `(mask, i)`. For the final closing edge back to 0, also remember which `i` minimised `dp[full][i] + cost[i][0]`. Verify on the example matrix that your implementation prints the tour `0 -> 1 -> 3 -> 2 -> 0`.

3. **Minimum number of groups whose XOR is zero.** Given an array of up to 16 integers, partition them into the smallest number of non-empty groups such that each group's XOR is zero. Define `dp[mask]` = minimum groups using exactly the elements of `mask`, transition by enumerating sub-masks `s` of `mask` whose XOR is zero (using the subset-of-subset iteration trick from the Tips). Compare your runtime when n = 8 versus n = 16. The total work across all masks is O(3^n), not O(4^n), because each pair `(mask, submask)` with `submask ⊂ mask` is visited exactly once — every element is in mask, in submask, or in neither, giving 3^n combinations.
