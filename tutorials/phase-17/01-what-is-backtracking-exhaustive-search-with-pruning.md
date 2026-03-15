---
id: what-is-backtracking
phase: 17
phase_title: Backtracking
sequence: 1
title: What Is Backtracking — Exhaustive Search with Pruning
hints:
  - Backtracking builds solutions incrementally, abandoning a partial solution as soon as it determines the solution cannot be completed — this is called pruning
  - Think of backtracking as DFS on a decision tree where invalid branches are cut early instead of explored fully
---

## Description

You've used DFS to explore graphs (Phase 14). Backtracking applies the same idea to **decision problems**: explore all possible choices, but abandon a path the moment you know it can't lead to a valid solution.

Imagine you're solving a maze by walking through it. At each fork, you pick a direction. If you hit a dead end, you **backtrack** — walk back to the last fork and try a different direction. You don't explore every inch of a dead-end corridor; you turn back as soon as you see the wall.

### The framework

Every backtracking algorithm follows this pattern:

1. **Choose:** Make a decision (pick the next element, place a piece, etc.)
2. **Explore:** Recursively solve the remaining problem
3. **Unchoose:** Undo the decision and try the next option

```
FUNCTION backtrack(state):
    IF state is a complete solution:
        RECORD or RETURN the solution

    FOR each possible choice at this state:
        IF choice is valid (pruning check):
            MAKE the choice
            backtrack(new state)
            UNDO the choice  // Backtrack!
```

### Brute force vs backtracking

**Brute force** generates ALL possible combinations, then filters valid ones. If there are n choices at each of d steps, brute force explores n^d possibilities.

**Backtracking** prunes invalid branches early. If a partial solution already violates constraints, we skip the entire subtree. This can reduce the search space dramatically — from exponential to manageable.

```
Brute force:                    Backtracking:
    ●                               ●
   /|\                             /|\
  ● ● ●    ← all branches        ● ✗ ●    ← prune invalid
 /|\ ...   ← keep expanding     /|\       ← only expand valid
● ● ● ...                      ● ✗ ●     ← prune again
                                |
Explores everything             Explores much less
```

### The decision tree

Backtracking explores a **decision tree** where:
- Each internal node represents a partial solution
- Each edge represents a choice
- Leaves are complete solutions (or dead ends)
- Pruning cuts off entire subtrees

## Pseudocode

```
// General backtracking template
FUNCTION backtrack(choices, currentSolution, allSolutions):
    IF currentSolution IS COMPLETE:
        ADD copy of currentSolution TO allSolutions
        RETURN

    FOR each option IN availableChoices(choices, currentSolution):
        IF isValid(option, currentSolution):  // Pruning
            ADD option TO currentSolution         // Choose
            backtrack(choices, currentSolution, allSolutions)  // Explore
            REMOVE option FROM currentSolution    // Unchoose

// Example: find all subsets of {1, 2, 3}
FUNCTION subsets(nums):
    allSubsets = []
    backtrack(nums, 0, [], allSubsets)
    RETURN allSubsets

FUNCTION backtrack(nums, start, current, result):
    APPEND copy of current TO result  // Every partial solution is a subset

    FOR i ← start TO length(nums) - 1:
        APPEND nums[i] TO current     // Choose
        backtrack(nums, i + 1, current, result)  // Explore
        REMOVE last from current      // Unchoose
```

## JavaScript implementation

```javascript
// === Example 1: Generate all subsets ===

function subsets(nums) {
    const result = [];

    function backtrack(start, current) {
        result.push([...current]);  // Every state is a valid subset

        for (let i = start; i < nums.length; i++) {
            current.push(nums[i]);       // Choose
            backtrack(i + 1, current);   // Explore
            current.pop();               // Unchoose
        }
    }

    backtrack(0, []);
    return result;
}

console.log("=== All subsets of [1, 2, 3] ===\n");
const subs = subsets([1, 2, 3]);
for (const s of subs) {
    console.log(`  {${s.join(", ")}}`);
}
console.log(`Total: ${subs.length} subsets (2^3 = 8)`);

// === Example 2: Find all paths in a maze ===

function findAllPaths(maze, startR, startC, endR, endC) {
    const rows = maze.length;
    const cols = maze[0].length;
    const paths = [];
    const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];
    const dirNames = ["R", "L", "D", "U"];

    function backtrack(r, c, path, visited) {
        if (r === endR && c === endC) {
            paths.push([...path]);
            return;
        }

        for (let d = 0; d < 4; d++) {
            const nr = r + dirs[d][0];
            const nc = c + dirs[d][1];
            const key = nr * cols + nc;

            // Pruning: bounds, walls, already visited
            if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
            if (maze[nr][nc] === 1) continue;
            if (visited.has(key)) continue;

            visited.add(key);           // Choose
            path.push(dirNames[d]);
            backtrack(nr, nc, path, visited);  // Explore
            path.pop();                 // Unchoose
            visited.delete(key);
        }
    }

    const startKey = startR * cols + startC;
    backtrack(startR, startC, [], new Set([startKey]));
    return paths;
}

console.log("\n=== All paths in a maze ===\n");
const maze = [
    [0, 0, 0],
    [0, 1, 0],
    [0, 0, 0]
];
console.log("Maze (0=open, 1=wall):");
for (const row of maze) console.log("  " + row.join(" "));

const allPaths = findAllPaths(maze, 0, 0, 2, 2);
console.log(`\nPaths from (0,0) to (2,2): ${allPaths.length}`);
for (const p of allPaths) {
    console.log(`  ${p.join("")}`);
}

// === Example 3: Sum target (subset sum) ===

function combinationSum(candidates, target) {
    const result = [];

    function backtrack(start, remaining, current) {
        if (remaining === 0) {
            result.push([...current]);
            return;
        }
        if (remaining < 0) return;  // Pruning!

        for (let i = start; i < candidates.length; i++) {
            // Pruning: if sorted and candidate > remaining, skip all further
            if (candidates[i] > remaining) break;

            current.push(candidates[i]);           // Choose
            backtrack(i, remaining - candidates[i], current);  // Can reuse
            current.pop();                          // Unchoose
        }
    }

    candidates.sort((a, b) => a - b);
    backtrack(0, target, []);
    return result;
}

console.log("\n=== Combination Sum (target = 7) ===\n");
const combos = combinationSum([2, 3, 5], 7);
for (const c of combos) {
    console.log(`  [${c.join(", ")}] = ${c.reduce((a, b) => a + b, 0)}`);
}

// === Example 4: Backtracking with pruning impact ===

function countNodes(nums, target) {
    let withPruning = 0;
    let withoutPruning = 0;

    // Without pruning — explore everything
    function bruteForce(start, sum) {
        withoutPruning++;
        if (start === nums.length) return;
        for (let i = start; i < nums.length; i++) {
            bruteForce(i + 1, sum + nums[i]);
        }
    }

    // With pruning — stop if sum exceeds target
    function backtrack(start, sum) {
        withPruning++;
        if (sum > target) return;  // Prune!
        if (start === nums.length) return;
        for (let i = start; i < nums.length; i++) {
            backtrack(i + 1, sum + nums[i]);
        }
    }

    bruteForce(0, 0);
    backtrack(0, 0);
    return { withPruning, withoutPruning };
}

console.log("\n=== Pruning impact ===\n");
const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const target = 15;
const counts = countNodes(nums, target);
console.log(`Searching subsets of [1..10] that sum ≤ ${target}:`);
console.log(`  Without pruning: ${counts.withoutPruning} nodes explored`);
console.log(`  With pruning:    ${counts.withPruning} nodes explored`);
console.log(`  Pruning saved:   ${((1 - counts.withPruning / counts.withoutPruning) * 100).toFixed(1)}%`);

// === Example 5: Decision tree visualization ===

console.log("\n=== Decision tree for subsets of {1, 2, 3} ===\n");

function subsetsWithTrace(nums) {
    const result = [];

    function backtrack(start, current, depth) {
        const indent = "  ".repeat(depth);
        console.log(`${indent}→ {${current.join(",")}}`);
        result.push([...current]);

        for (let i = start; i < nums.length; i++) {
            current.push(nums[i]);
            backtrack(i + 1, current, depth + 1);
            current.pop();
            console.log(`${indent}  ← undo ${nums[i]}`);
        }
    }

    backtrack(0, [], 0);
    return result;
}

subsetsWithTrace([1, 2, 3]);
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

/* === Subsets === */

void print_subset(int subset[], int size) {
    printf("{");
    for (int i = 0; i < size; i++) {
        if (i > 0) printf(", ");
        printf("%d", subset[i]);
    }
    printf("}\n");
}

int subset_count;

void subsets(int nums[], int n, int start, int current[], int curr_size) {
    print_subset(current, curr_size);
    subset_count++;

    for (int i = start; i < n; i++) {
        current[curr_size] = nums[i];         /* Choose */
        subsets(nums, n, i + 1, current, curr_size + 1);  /* Explore */
        /* Unchoose: handled by not incrementing curr_size permanently */
    }
}

/* === Combination Sum === */

int combo_results[100][20];
int combo_sizes[100];
int combo_count;

void combo_sum(int candidates[], int n, int start, int remaining,
               int current[], int curr_size) {
    if (remaining == 0) {
        for (int i = 0; i < curr_size; i++)
            combo_results[combo_count][i] = current[i];
        combo_sizes[combo_count] = curr_size;
        combo_count++;
        return;
    }
    if (remaining < 0) return;  /* Prune */

    for (int i = start; i < n; i++) {
        if (candidates[i] > remaining) break;  /* Prune (sorted) */
        current[curr_size] = candidates[i];
        combo_sum(candidates, n, i, remaining - candidates[i],
                  current, curr_size + 1);
    }
}

/* === Pruning impact counter === */

int with_pruning, without_pruning;

void brute_force(int nums[], int n, int start, int sum) {
    without_pruning++;
    if (start == n) return;
    for (int i = start; i < n; i++)
        brute_force(nums, n, i + 1, sum + nums[i]);
}

void backtrack_prune(int nums[], int n, int start, int sum, int target) {
    with_pruning++;
    if (sum > target) return;
    if (start == n) return;
    for (int i = start; i < n; i++)
        backtrack_prune(nums, n, i + 1, sum + nums[i], target);
}

int main(void) {
    /* Subsets */
    printf("=== Subsets of {1, 2, 3} ===\n\n");
    int nums[] = {1, 2, 3};
    int current[10];
    subset_count = 0;
    subsets(nums, 3, 0, current, 0);
    printf("Total: %d subsets\n", subset_count);

    /* Combination Sum */
    printf("\n=== Combination Sum (target=7) ===\n\n");
    int candidates[] = {2, 3, 5};
    int combo_curr[20];
    combo_count = 0;
    combo_sum(candidates, 3, 0, 7, combo_curr, 0);

    for (int i = 0; i < combo_count; i++) {
        printf("  [");
        for (int j = 0; j < combo_sizes[i]; j++) {
            if (j > 0) printf(", ");
            printf("%d", combo_results[i][j]);
        }
        printf("]\n");
    }

    /* Pruning impact */
    printf("\n=== Pruning impact ===\n\n");
    int big_nums[] = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10};
    with_pruning = 0;
    without_pruning = 0;
    brute_force(big_nums, 10, 0, 0);
    backtrack_prune(big_nums, 10, 0, 0, 15);
    printf("Without pruning: %d nodes\n", without_pruning);
    printf("With pruning:    %d nodes\n", with_pruning);
    printf("Saved: %.1f%%\n",
           (1.0 - (double)with_pruning / without_pruning) * 100);

    return 0;
}
```

## Explanation

### The choose-explore-unchoose pattern

This three-step pattern is the heart of all backtracking. Let's trace it for subsets of {1, 2, 3}:

```
backtrack(start=0, current=[]):
  Record [] as a subset
  i=0: Choose 1 → current=[1]
    backtrack(start=1, current=[1]):
      Record [1]
      i=1: Choose 2 → current=[1,2]
        backtrack(start=2, current=[1,2]):
          Record [1,2]
          i=2: Choose 3 → current=[1,2,3]
            backtrack(start=3, current=[1,2,3]):
              Record [1,2,3]
              No more choices
            Unchoose 3 → current=[1,2]
          No more choices
        Unchoose 2 → current=[1]
      i=2: Choose 3 → current=[1,3]
        backtrack(start=3, current=[1,3]):
          Record [1,3]
        Unchoose 3 → current=[1]
    Unchoose 1 → current=[]
  i=1: Choose 2 → current=[2]
    ... (similar)
```

### Why "unchoose" is critical

Without undoing the choice, the state carries over to the next iteration. If we choose 1, then choose 2, then don't unchoose, we'd have [1, 2] when we try to explore starting from 2 alone. The unchoose step restores the state so each branch of the decision tree starts clean.

In JavaScript, `current.pop()` is the unchoose. In C, we use `curr_size` as a parameter (passed by value), so the caller's size is automatically restored.

### Backtracking complexity

The worst case is still exponential — backtracking explores 2^n subsets, n! permutations, etc. But with good pruning, it explores far less. The effectiveness of pruning depends on how early constraints are violated:

- **Strong pruning:** Constraints detected at depth 2 in a tree of depth 10 → prune ~99% of nodes
- **Weak pruning:** Constraints only detected at depth 9 → prune ~1% of nodes

## Caution

- **Always copy the current solution before recording it.** In JavaScript, `result.push(current)` pushes a reference — when you modify current later, the recorded solution changes too. Use `result.push([...current])`.
- **Backtracking is still exponential.** Pruning helps but doesn't change the worst case. Don't expect polynomial time from backtracking.
- **Order of choices matters for pruning efficiency.** If you sort candidates, you can break early when the remaining choices are too large. Unsorted exploration misses this optimization.
- **Stack overflow on deep recursion.** If the decision tree is very deep (e.g., 10000 levels), convert to iterative backtracking using an explicit stack.

## Tips

- Every backtracking problem fits the template: what are the **choices**, what is the **constraint** (for pruning), and what is the **goal** (complete solution)?
- Tutorials 02-04 apply this template to three classic problems: permutations/combinations, N-Queens, and Sudoku.
- Many graph problems (DFS, all paths, cycle detection) are secretly backtracking — the "unchoose" is marking a vertex as unvisited when you backtrack.

## Practice exercises

1. **Letter combinations of a phone number:** Given a string of digits 2-9, return all possible letter combinations (like old phone keypads: 2="abc", 3="def", etc.). Use backtracking.

2. **Palindrome partitioning:** Given a string, partition it such that every substring is a palindrome. Return all possible partitions. For "aab", the answer is [["a","a","b"], ["aa","b"]].

3. **Pruning comparison:** For the subset sum problem with nums=[1..20] and target=50, count the number of recursive calls with and without pruning. Calculate the percentage reduction.
