---
id: hybrid-problems
phase: 26
phase_title: Algorithm Design Paradigms Review
sequence: 3
title: Hybrid Problems — Combining Graph, DP, and Greedy
hints:
  - Many real problems require combining paradigms — Dijkstra is greedy + graph, tree DP uses recursion + memoization on a graph structure, and interval DP combines sorting with dynamic programming
  - The key skill is recognizing which paradigm handles which part of the problem — decompose the problem into subproblems and apply the right tool to each
---

## Description

Real problems rarely fit neatly into one paradigm. The most interesting and practical algorithmic challenges combine multiple techniques:

- **Dijkstra's algorithm** = Greedy + Graph + Priority Queue
- **Tree DP** = Dynamic Programming + DFS on a Tree
- **Interval scheduling with weights** = Greedy sort + Binary Search + DP
- **Word Ladder** = Graph search (BFS) + String processing

In this tutorial, we'll solve four hybrid problems, showing how paradigms combine and how to recognize the combination.

### How paradigms combine

```
Problem structure       → Technique for that part
──────────────────────────────────────────────────
Nodes and edges         → Graph traversal (BFS/DFS)
"Shortest" or "minimum" → BFS (unweighted) or Dijkstra (weighted)
Optimal over choices    → DP or Greedy
Tree structure          → Recursive DFS
Ordering constraint     → Topological sort
Sorted input needed     → Sort first (often enables greedy)
Efficient lookup        → Hash map or binary search
Priority-based          → Heap / priority queue
```

A hybrid problem uses 2-3 of these together. The skill is identifying which parts of the problem map to which technique.

## Pseudocode

```
// --- Hybrid 1: Shortest path in a weighted grid ---
// Combines: Graph (grid) + Greedy (Dijkstra) + Priority Queue

FUNCTION shortestPathGrid(grid):
    dist ← 2D ARRAY filled with INFINITY
    dist[0][0] ← grid[0][0]
    heap ← MIN_HEAP with (grid[0][0], 0, 0)

    WHILE heap is not empty:
        (cost, row, col) ← EXTRACT_MIN(heap)
        IF (row, col) = (m-1, n-1): RETURN cost
        IF cost > dist[row][col]: CONTINUE

        FOR each neighbor (nr, nc):
            newCost ← cost + grid[nr][nc]
            IF newCost < dist[nr][nc]:
                dist[nr][nc] ← newCost
                INSERT (newCost, nr, nc) INTO heap

    RETURN dist[m-1][n-1]


// --- Hybrid 2: Tree DP — Maximum path sum in binary tree ---
// Combines: DP (optimal substructure) + DFS (tree traversal)

FUNCTION maxPathSum(root):
    globalMax ← -INFINITY

    FUNCTION dfs(node):
        IF node = NULL: RETURN 0
        leftGain ← max(dfs(node.left), 0)
        rightGain ← max(dfs(node.right), 0)

        // Path through this node
        pathSum ← node.val + leftGain + rightGain
        globalMax ← max(globalMax, pathSum)

        // Return max gain continuing upward (can only go one direction)
        RETURN node.val + max(leftGain, rightGain)

    dfs(root)
    RETURN globalMax


// --- Hybrid 3: Weighted job scheduling ---
// Combines: Sort (greedy setup) + Binary Search + DP

FUNCTION weightedJobScheduling(jobs):
    SORT jobs by finish time

    dp[0] ← jobs[0].profit

    FOR i ← 1 TO n-1:
        include ← jobs[i].profit
        j ← binarySearch(latest non-conflicting job before i)
        IF j ≥ 0: include ← include + dp[j]
        dp[i] ← max(dp[i-1], include)

    RETURN dp[n-1]
```

## JavaScript implementation

```javascript
// === Hybrid Problem 1: Shortest Path in a Weighted Grid ===
// Paradigms: Graph (grid as graph) + Greedy (Dijkstra) + Heap

class MinHeap {
    constructor() { this.data = []; }
    push(item) {
        this.data.push(item);
        let i = this.data.length - 1;
        while (i > 0) {
            const p = (i - 1) >> 1;
            if (this.data[p][0] <= this.data[i][0]) break;
            [this.data[p], this.data[i]] = [this.data[i], this.data[p]];
            i = p;
        }
    }
    pop() {
        const top = this.data[0];
        const last = this.data.pop();
        if (this.data.length > 0) {
            this.data[0] = last;
            let i = 0;
            while (true) {
                let s = i, l = 2*i+1, r = 2*i+2;
                if (l < this.data.length && this.data[l][0] < this.data[s][0]) s = l;
                if (r < this.data.length && this.data[r][0] < this.data[s][0]) s = r;
                if (s === i) break;
                [this.data[s], this.data[i]] = [this.data[i], this.data[s]];
                i = s;
            }
        }
        return top;
    }
    get size() { return this.data.length; }
}

function shortestPathGrid(grid) {
    const m = grid.length, n = grid[0].length;
    const dist = Array.from({ length: m }, () => new Array(n).fill(Infinity));
    const dirs = [[0,1],[0,-1],[1,0],[-1,0]];

    dist[0][0] = grid[0][0];
    const heap = new MinHeap();
    heap.push([grid[0][0], 0, 0]);

    while (heap.size > 0) {
        const [cost, r, c] = heap.pop();
        if (r === m-1 && c === n-1) return cost;
        if (cost > dist[r][c]) continue;

        for (const [dr, dc] of dirs) {
            const nr = r + dr, nc = c + dc;
            if (nr >= 0 && nr < m && nc >= 0 && nc < n) {
                const newCost = cost + grid[nr][nc];
                if (newCost < dist[nr][nc]) {
                    dist[nr][nc] = newCost;
                    heap.push([newCost, nr, nc]);
                }
            }
        }
    }

    return dist[m-1][n-1];
}

// === Hybrid Problem 2: Tree DP — Max Path Sum ===
// Paradigms: DFS (tree traversal) + DP (optimal substructure)

class TreeNode {
    constructor(val, left = null, right = null) {
        this.val = val;
        this.left = left;
        this.right = right;
    }
}

function maxPathSum(root) {
    let globalMax = -Infinity;

    function dfs(node) {
        if (node === null) return 0;

        // Max gain from left and right subtrees (ignore negative paths)
        const leftGain = Math.max(dfs(node.left), 0);
        const rightGain = Math.max(dfs(node.right), 0);

        // Path through this node using both sides
        const pathSum = node.val + leftGain + rightGain;
        globalMax = Math.max(globalMax, pathSum);

        // Return max gain going upward (can only choose one direction)
        return node.val + Math.max(leftGain, rightGain);
    }

    dfs(root);
    return globalMax;
}

// === Hybrid Problem 3: Weighted Job Scheduling ===
// Paradigms: Sort (greedy prep) + Binary Search + DP

function weightedJobScheduling(jobs) {
    // Sort by finish time
    const sorted = [...jobs].sort((a, b) => a.finish - b.finish);
    const n = sorted.length;
    const dp = new Array(n);

    // Binary search for latest non-conflicting job
    function findLatest(i) {
        let lo = 0, hi = i - 1;
        while (lo <= hi) {
            const mid = (lo + hi) >> 1;
            if (sorted[mid].finish <= sorted[i].start) {
                if (mid + 1 <= hi && sorted[mid + 1].finish <= sorted[i].start) {
                    lo = mid + 1;
                } else {
                    return mid;
                }
            } else {
                hi = mid - 1;
            }
        }
        return -1;
    }

    dp[0] = sorted[0].profit;

    for (let i = 1; i < n; i++) {
        let include = sorted[i].profit;
        const j = findLatest(i);
        if (j >= 0) include += dp[j];
        dp[i] = Math.max(dp[i - 1], include);
    }

    return dp[n - 1];
}

// === Hybrid Problem 4: Word Ladder ===
// Paradigms: Graph (implicit) + BFS (shortest path) + String processing

function wordLadder(beginWord, endWord, wordList) {
    const wordSet = new Set(wordList);
    if (!wordSet.has(endWord)) return 0;

    const queue = [[beginWord, 1]];
    const visited = new Set([beginWord]);

    while (queue.length > 0) {
        const [word, steps] = queue.shift();

        for (let i = 0; i < word.length; i++) {
            for (let c = 97; c <= 122; c++) { // a-z
                const newWord = word.slice(0, i) + String.fromCharCode(c) + word.slice(i + 1);
                if (newWord === endWord) return steps + 1;
                if (wordSet.has(newWord) && !visited.has(newWord)) {
                    visited.add(newWord);
                    queue.push([newWord, steps + 1]);
                }
            }
        }
    }

    return 0;
}

// === Demonstrations ===

// Demo 1: Shortest path in weighted grid
console.log("=== Hybrid 1: Shortest Path in Weighted Grid ===\n");
console.log("Paradigms: Grid-as-Graph + Dijkstra (Greedy) + Min-Heap\n");

const grid = [
    [1, 3, 1, 2],
    [1, 5, 1, 1],
    [4, 2, 1, 3],
    [1, 1, 1, 1],
];

console.log("Grid:");
for (const row of grid) console.log("  " + row.join("  "));
console.log(`\nShortest path cost (0,0) → (3,3): ${shortestPathGrid(grid)}`);

// Demo 2: Max path sum in binary tree
console.log("\n=== Hybrid 2: Max Path Sum in Binary Tree ===\n");
console.log("Paradigms: DFS (Tree traversal) + DP (Optimal substructure)\n");

const tree = new TreeNode(-10,
    new TreeNode(9),
    new TreeNode(20,
        new TreeNode(15),
        new TreeNode(7)
    )
);

console.log("Tree:    -10");
console.log("        /   \\");
console.log("       9    20");
console.log("           /  \\");
console.log("         15    7");
console.log(`\nMax path sum: ${maxPathSum(tree)}`);
console.log("Path: 15 → 20 → 7 = 42");

const tree2 = new TreeNode(1,
    new TreeNode(2),
    new TreeNode(3)
);
console.log(`\nTree: 1-2-3, Max path sum: ${maxPathSum(tree2)} (path: 2→1→3)`);

// Demo 3: Weighted job scheduling
console.log("\n=== Hybrid 3: Weighted Job Scheduling ===\n");
console.log("Paradigms: Sort + Binary Search + DP\n");

const jobs = [
    { name: "A", start: 1, finish: 3, profit: 5 },
    { name: "B", start: 2, finish: 5, profit: 6 },
    { name: "C", start: 4, finish: 6, profit: 5 },
    { name: "D", start: 6, finish: 8, profit: 4 },
    { name: "E", start: 5, finish: 7, profit: 11 },
    { name: "F", start: 7, finish: 9, profit: 2 },
];

console.log("Jobs:");
for (const j of jobs) {
    console.log(`  ${j.name}: [${j.start},${j.finish}) profit=${j.profit}`);
}
console.log(`\nMax profit: ${weightedJobScheduling(jobs)}`);

// Demo 4: Word Ladder
console.log("\n=== Hybrid 4: Word Ladder ===\n");
console.log("Paradigms: Implicit Graph + BFS + String Processing\n");

const result = wordLadder("hit", "cog", ["hot","dot","dog","lot","log","cog"]);
console.log(`"hit" → "cog": ${result} steps`);
console.log("Path: hit → hot → dot → dog → cog\n");

const result2 = wordLadder("hit", "cog", ["hot","dot","dog","lot","log"]);
console.log(`"hit" → "cog" (no "cog" in dict): ${result2} steps`);

// Demo 5: Paradigm combination patterns
console.log("\n=== Common Paradigm Combinations ===\n");

console.log("Combination               | Example Problem");
console.log("──────────────────────────+─────────────────────────────");
console.log("Graph + Greedy + Heap     | Dijkstra, Prim's MST");
console.log("Graph + DP                | Shortest path with states");
console.log("Tree + DP                 | Max path sum, tree diameter");
console.log("Sort + Greedy             | Activity selection, intervals");
console.log("Sort + Binary Search + DP | Weighted job scheduling, LIS O(n log n)");
console.log("Graph + BFS + Strings     | Word ladder, transformation");
console.log("DP + Binary Search        | LIS in O(n log n)");
console.log("Greedy + Heap             | Huffman coding, task scheduler");
console.log("Graph + Topo Sort + DP    | DAG shortest/longest path");

// Expected output:
// === Hybrid 1: Shortest Path in Weighted Grid ===
//
// Paradigms: Grid-as-Graph + Dijkstra (Greedy) + Min-Heap
//
// Grid:
//   1  3  1  2
//   1  5  1  1
//   4  2  1  3
//   1  1  1  1
//
// Shortest path cost (0,0) → (3,3): 8
// ...
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <limits.h>

/* === Hybrid 1: Shortest Path in Grid (Dijkstra) === */

typedef struct { int cost, row, col; } GridState;

/* Simple min-heap for grid states */
typedef struct {
    GridState *data;
    int size, capacity;
} GridHeap;

GridHeap *gh_create(int cap) {
    GridHeap *h = malloc(sizeof(GridHeap));
    h->data = malloc(cap * sizeof(GridState));
    h->size = 0; h->capacity = cap;
    return h;
}

void gh_push(GridHeap *h, int cost, int r, int c) {
    int i = h->size++;
    h->data[i] = (GridState){cost, r, c};
    while (i > 0) {
        int p = (i-1)/2;
        if (h->data[p].cost <= h->data[i].cost) break;
        GridState t = h->data[p]; h->data[p] = h->data[i]; h->data[i] = t;
        i = p;
    }
}

GridState gh_pop(GridHeap *h) {
    GridState top = h->data[0];
    h->data[0] = h->data[--h->size];
    int i = 0;
    while (1) {
        int s = i, l = 2*i+1, r = 2*i+2;
        if (l < h->size && h->data[l].cost < h->data[s].cost) s = l;
        if (r < h->size && h->data[r].cost < h->data[s].cost) s = r;
        if (s == i) break;
        GridState t = h->data[s]; h->data[s] = h->data[i]; h->data[i] = t;
        i = s;
    }
    return top;
}

int shortest_path_grid(int grid[][4], int m, int n) {
    int dist[4][4];
    for (int i = 0; i < m; i++)
        for (int j = 0; j < n; j++)
            dist[i][j] = INT_MAX;

    int dr[] = {0,0,1,-1}, dc[] = {1,-1,0,0};

    dist[0][0] = grid[0][0];
    GridHeap *heap = gh_create(m * n * 4);
    gh_push(heap, grid[0][0], 0, 0);

    while (heap->size > 0) {
        GridState cur = gh_pop(heap);
        if (cur.row == m-1 && cur.col == n-1) {
            free(heap->data); free(heap);
            return cur.cost;
        }
        if (cur.cost > dist[cur.row][cur.col]) continue;

        for (int d = 0; d < 4; d++) {
            int nr = cur.row + dr[d], nc = cur.col + dc[d];
            if (nr >= 0 && nr < m && nc >= 0 && nc < n) {
                int newCost = cur.cost + grid[nr][nc];
                if (newCost < dist[nr][nc]) {
                    dist[nr][nc] = newCost;
                    gh_push(heap, newCost, nr, nc);
                }
            }
        }
    }

    free(heap->data); free(heap);
    return dist[m-1][n-1];
}

/* === Hybrid 2: Weighted Job Scheduling === */

typedef struct { int start, finish, profit; char name[4]; } Job;

int cmp_finish(const void *a, const void *b) {
    return ((Job *)a)->finish - ((Job *)b)->finish;
}

int weighted_job_schedule(Job jobs[], int n) {
    qsort(jobs, n, sizeof(Job), cmp_finish);

    int *dp = malloc(n * sizeof(int));
    dp[0] = jobs[0].profit;

    for (int i = 1; i < n; i++) {
        int include = jobs[i].profit;

        /* Binary search for latest non-conflicting */
        int lo = 0, hi = i - 1, j = -1;
        while (lo <= hi) {
            int mid = (lo + hi) / 2;
            if (jobs[mid].finish <= jobs[i].start) {
                j = mid;
                lo = mid + 1;
            } else {
                hi = mid - 1;
            }
        }

        if (j >= 0) include += dp[j];
        dp[i] = dp[i-1] > include ? dp[i-1] : include;
    }

    int result = dp[n-1];
    free(dp);
    return result;
}

int main(void) {
    /* Grid shortest path */
    printf("=== Shortest Path in Weighted Grid ===\n");
    printf("(Graph + Dijkstra + Heap)\n\n");

    int grid[4][4] = {
        {1, 3, 1, 2},
        {1, 5, 1, 1},
        {4, 2, 1, 3},
        {1, 1, 1, 1},
    };

    printf("Grid:\n");
    for (int i = 0; i < 4; i++) {
        printf("  ");
        for (int j = 0; j < 4; j++) printf("%d ", grid[i][j]);
        printf("\n");
    }
    printf("\nShortest path: %d\n", shortest_path_grid(grid, 4, 4));

    /* Weighted job scheduling */
    printf("\n=== Weighted Job Scheduling ===\n");
    printf("(Sort + Binary Search + DP)\n\n");

    Job jobs[] = {
        {1, 3, 5, "A"}, {2, 5, 6, "B"}, {4, 6, 5, "C"},
        {6, 8, 4, "D"}, {5, 7, 11, "E"}, {7, 9, 2, "F"},
    };

    printf("Jobs:\n");
    for (int i = 0; i < 6; i++) {
        printf("  %s: [%d,%d) profit=%d\n",
               jobs[i].name, jobs[i].start, jobs[i].finish, jobs[i].profit);
    }
    printf("\nMax profit: %d\n", weighted_job_schedule(jobs, 6));

    return 0;
}

/* Expected output:
   === Shortest Path in Weighted Grid ===
   (Graph + Dijkstra + Heap)

   Grid:
     1 3 1 2
     1 5 1 1
     4 2 1 3
     1 1 1 1

   Shortest path: 8

   === Weighted Job Scheduling ===
   (Sort + Binary Search + DP)

   Jobs:
     A: [1,3) profit=5
     ...
   Max profit: 17
*/
```

## Explanation

### Hybrid 1: Grid + Dijkstra

The grid IS a graph — each cell is a node, edges connect adjacent cells. The weight of entering a cell is its value. This is exactly Dijkstra's problem.

```
Grid:          Graph:
1 3 1          (0,0)--3--(0,1)--1--(0,2)
1 5 1            |1        |5        |1
4 2 1          (1,0)--2--(1,1)--1--(1,2)
                 |4        |2        |1
               (2,0)--1--(2,1)--1--(2,2)

Dijkstra finds: 1→1→5→2→1→1→1 is NOT optimal
                1→1→4→2→1→1→1 = path with cost 8 is better
```

**Paradigm breakdown:**
- Graph: the grid structure and neighbor relationships
- Greedy: Dijkstra always processes the cheapest unvisited cell
- Heap: efficiently finds the minimum-cost cell

### Hybrid 2: Tree DP

Tree DP is a natural combination — trees have recursive structure (each subtree is a smaller tree), and DP captures optimal substructure.

```
Tree:     -10
         /    \
        9     20
             /  \
           15    7

DFS returns max single-path gain:
  Node 15: leaf → returns 15
  Node 7:  leaf → returns 7
  Node 20: path through = 15+20+7 = 42 (update global max!)
           returns 20 + max(15,7) = 35 (best upward path)
  Node 9:  leaf → returns 9
  Node -10: path through = 9+(-10)+35 = 34 (< 42, no update)
            returns -10 + max(9,35) = 25

Global max = 42 (path: 15→20→7)
```

**Paradigm breakdown:**
- Tree traversal: DFS visits every node once
- DP: each node computes its optimal value from children's values
- The "choose one direction" constraint makes this DP, not greedy

### Hybrid 3: Sort + Binary Search + DP

Weighted job scheduling shows three paradigms in one algorithm:

```
1. SORT jobs by finish time (enables sequential DP)
2. For each job, BINARY SEARCH for the latest non-conflicting job
3. DP recurrence: dp[i] = max(dp[i-1], job[i].profit + dp[latestNonConflicting])

Step 1 is greedy prep (sorting). Step 2 is divide-and-conquer (binary search).
Step 3 is DP (choosing to include or exclude each job).
```

### Hybrid 4: Word Ladder

An implicit graph where words are nodes and edges connect words differing by one character:

```
hit → hot → dot → dog → cog
       ↓         ↑
      lot → log ─┘

BFS finds shortest transformation: 5 steps
```

**Paradigm breakdown:**
- Graph: implicit graph (never built explicitly)
- BFS: shortest path in unweighted graph
- String processing: generating neighbors by changing one character

## Caution

- **Don't over-combine.** If a problem can be solved with one paradigm, don't add complexity by combining techniques unnecessarily.
- **Identify the primary paradigm first.** Usually one paradigm is dominant (e.g., DP for weighted scheduling) and others are supporting (sort and binary search).
- **Test paradigm interactions.** When combining, bugs often hide at the boundaries — e.g., off-by-one in the binary search within a DP loop.
- **Grid problems are graphs.** Whenever you see a 2D grid with movement, think graph. BFS for unweighted, Dijkstra for weighted.

## Tips

- These four hybrid problems are among the most commonly asked in interviews. Practice them until the paradigm combinations feel natural.
- The Capstone Projects in Phase 27 are all hybrid problems. You'll build complete systems combining hash maps + linked lists, Dijkstra + DP, tries + heaps, and graphs + greedy + priority queues.
- When you encounter a new hybrid problem, decompose it using the process from Tutorial 02: extract inputs/outputs, identify constraints, then map each aspect to a paradigm.
- The best competitive programmers don't think in terms of isolated paradigms — they see problems as combinations of tools, just like a carpenter uses a saw AND a hammer on the same project.

## Practice exercises

1. **Cheapest flights with k stops:** Given a flight network (weighted directed graph), find the cheapest route from source to destination with at most k stops. Which paradigms combine here? (Hint: BFS/Dijkstra + DP, where state = (node, stops_remaining).)

2. **Longest path in a DAG:** Given a directed acyclic graph with weighted edges, find the longest path. Why doesn't Dijkstra work? (Hint: topological sort + DP. Process nodes in topological order, relaxing edges in the opposite direction.)

3. **Course schedule with prerequisites and parallel execution:** Given n courses with prerequisites (DAG) and each course takes a certain time, find the minimum total time to complete all courses assuming unlimited parallelism. Which paradigms combine? (Hint: topological sort + DP. The answer is the longest path in the DAG — the critical path.)
