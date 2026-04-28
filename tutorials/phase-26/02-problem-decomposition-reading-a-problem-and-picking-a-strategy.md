---
id: problem-decomposition
phase: 26
phase_title: Algorithm Design Paradigms Review
sequence: 2
title: Problem Decomposition — Reading a Problem and Picking a Strategy
hints:
  - Break every problem into three parts — input/output (what), constraints (how big), and structure (relationships between elements) — before writing any code
  - The constraint size tells you the expected time complexity — n ≤ 20 means exponential is OK, n ≤ 10^5 means you need O(n log n) or better
---

## Description

You're staring at a problem. Maybe it's on LeetCode, in a textbook, or during an interview. The description is a wall of text. Where do you start?

This tutorial teaches you a systematic process for **decomposing** any algorithmic problem into solvable pieces. This isn't about a specific algorithm — it's about the meta-skill of understanding problems.

### The 5-step decomposition process

```
Step 1: EXTRACT — What are the inputs and outputs?
Step 2: CONSTRAIN — How big can the inputs be?
Step 3: EXAMPLES — Work through small cases by hand
Step 4: PATTERN — What structure does the problem have?
Step 5: SOLVE — Pick a paradigm and implement
```

### Step 1: Extract inputs and outputs

Every problem boils down to: "Given X, find Y."

```
Problem: "Given an array of integers, find the longest increasing
subsequence."

Input:  array of integers, arr
Output: length of the longest increasing subsequence (integer)

Problem: "Given a weighted graph, find the shortest path from
source to all vertices."

Input:  graph (adjacency list + weights), source vertex
Output: array of shortest distances
```

Strip away the story. What goes in, what comes out.

### Step 2: Read the constraints

Constraints tell you the **expected time complexity**:

```
n ≤ 10      → O(n!) or O(2^n) is fine → Brute force / backtracking
n ≤ 20      → O(2^n) is fine → Bitmask DP, backtracking
n ≤ 500     → O(n³) is fine → Floyd-Warshall, matrix DP
n ≤ 5,000   → O(n²) is fine → Most DP problems
n ≤ 100,000 → O(n log n) needed → Sort-based, segment trees
n ≤ 10^6    → O(n) or O(n log n) → Linear algorithms
n ≤ 10^9    → O(log n) or O(1) → Binary search, math
```

If the constraint says n ≤ 10^5 and your solution is O(n²), you need a better approach.

### Step 3: Work examples by hand

Always trace through 2-3 small examples **before coding**. This reveals:
- Edge cases you'd otherwise miss
- The structure that suggests an algorithm
- Whether your understanding of the problem is correct

### Step 4: Identify the pattern

Look for these structural signals:

```
"Find min/max/count of..."    → Optimization → Greedy or DP
"Find all..."                 → Enumeration → Backtracking
"Is it possible to..."       → Decision → Graph search or binary search
"Given a sorted array..."    → Binary search
"Given a tree/graph..."      → DFS, BFS, or tree DP
"Subarray/substring..."      → Sliding window or prefix sums
"Subsequence..."             → DP
"Intervals/schedules..."     → Sort + greedy or sweep line
"Pattern in string..."       → KMP, Rabin-Karp, or trie
```

## Pseudocode

```
// --- The decomposition process as pseudocode ---

FUNCTION decomposeProblem(problemStatement):
    // Step 1: Extract
    input ← IDENTIFY inputs from problem statement
    output ← IDENTIFY what the problem asks for
    PRINT "Input: {input}, Output: {output}"

    // Step 2: Constrain
    n ← READ constraint on input size
    expectedComplexity ← LOOKUP(n) in complexity table
    PRINT "Expected: {expectedComplexity}"

    // Step 3: Examples
    example ← TRACE small input by hand
    VERIFY understanding matches expected output

    // Step 4: Pattern match
    signals ← IDENTIFY keywords in problem statement
    paradigm ← MAP signals to algorithm paradigm

    // Step 5: Solve
    IMPLEMENT paradigm
    TEST on examples from Step 3
    VERIFY complexity matches Step 2


// --- Example decomposition: Two Sum ---

DECOMPOSITION("Given array nums and target, find two indices
               whose elements sum to target"):

    Step 1: Input = array + target, Output = pair of indices
    Step 2: n ≤ 10^4 → need O(n) or O(n log n)
    Step 3: [2,7,11,15], target=9 → indices (0,1) since 2+7=9
    Step 4: "Find pair..." → hash map lookup (complement)
    Step 5: For each num, check if (target - num) is in map


// --- Example decomposition: Longest Increasing Subsequence ---

DECOMPOSITION("Find length of longest increasing subsequence"):

    Step 1: Input = array, Output = integer (length)
    Step 2: n ≤ 2500 → O(n²) OK; n ≤ 10^5 → need O(n log n)
    Step 3: [10,9,2,5,3,7,101,18] → LIS = [2,3,7,101] → length 4
    Step 4: "Subsequence" + "longest" → DP
           State: dp[i] = length of LIS ending at index i
    Step 5: dp[i] = 1 + max(dp[j]) for all j < i where arr[j] < arr[i]
```

## JavaScript implementation

```javascript
// === Problem Decomposition — Worked Examples ===

// We'll solve 5 problems, each time showing the decomposition process.

// === Problem 1: Two Sum ===
// Decomposition:
//   Input: array nums, integer target
//   Output: indices [i, j] where nums[i] + nums[j] = target
//   Constraint: n ≤ 10^4 → O(n) needed
//   Pattern: "find pair" → hash map for complement lookup

function twoSum(nums, target) {
    const map = new Map();
    for (let i = 0; i < nums.length; i++) {
        const complement = target - nums[i];
        if (map.has(complement)) {
            return [map.get(complement), i];
        }
        map.set(nums[i], i);
    }
    return null;
}

// === Problem 2: Maximum Subarray ===
// Decomposition:
//   Input: array of integers
//   Output: maximum sum of contiguous subarray
//   Constraint: n ≤ 10^5 → O(n) needed
//   Pattern: "subarray" + "maximum" → sliding window or DP (Kadane's)

function maxSubarray(nums) {
    let maxHere = nums[0], maxSoFar = nums[0];
    for (let i = 1; i < nums.length; i++) {
        maxHere = Math.max(nums[i], maxHere + nums[i]);
        maxSoFar = Math.max(maxSoFar, maxHere);
    }
    return maxSoFar;
}

// === Problem 3: Longest Increasing Subsequence ===
// Decomposition:
//   Input: array of integers
//   Output: length of longest strictly increasing subsequence
//   Constraint: n ≤ 2500 → O(n²) is fine
//   Pattern: "subsequence" + "longest" → DP

function lis(nums) {
    const n = nums.length;
    const dp = new Array(n).fill(1); // each element is a subsequence of length 1

    for (let i = 1; i < n; i++) {
        for (let j = 0; j < i; j++) {
            if (nums[j] < nums[i]) {
                dp[i] = Math.max(dp[i], dp[j] + 1);
            }
        }
    }

    return Math.max(...dp);
}

// === Problem 4: Meeting Rooms II ===
// Decomposition:
//   Input: array of intervals [start, end]
//   Output: minimum number of meeting rooms
//   Constraint: n ≤ 10^4 → O(n log n) is fine
//   Pattern: "intervals" + "minimum resources" → sort + sweep line

function minMeetingRooms(intervals) {
    const starts = intervals.map(i => i[0]).sort((a, b) => a - b);
    const ends = intervals.map(i => i[1]).sort((a, b) => a - b);

    let rooms = 0, maxRooms = 0;
    let s = 0, e = 0;

    while (s < starts.length) {
        if (starts[s] < ends[e]) {
            rooms++;
            maxRooms = Math.max(maxRooms, rooms);
            s++;
        } else {
            rooms--;
            e++;
        }
    }

    return maxRooms;
}

// === Problem 5: Word Break ===
// Decomposition:
//   Input: string s, dictionary of words
//   Output: can s be segmented into dictionary words?
//   Constraint: n ≤ 300, dict ≤ 1000 → O(n² × m) feasible
//   Pattern: "can we..." + "segment" → DP or BFS

function wordBreak(s, wordDict) {
    const words = new Set(wordDict);
    const dp = new Array(s.length + 1).fill(false);
    dp[0] = true; // empty string is valid

    for (let i = 1; i <= s.length; i++) {
        for (let j = 0; j < i; j++) {
            if (dp[j] && words.has(s.substring(j, i))) {
                dp[i] = true;
                break;
            }
        }
    }

    return dp[s.length];
}

// === Demonstrations ===

console.log("=== Problem Decomposition — 5 Examples ===\n");

// Problem 1
console.log("--- Problem 1: Two Sum ---");
console.log("Pattern: hash map for complement lookup");
console.log(`twoSum([2,7,11,15], 9) = [${twoSum([2, 7, 11, 15], 9)}]`);
console.log(`twoSum([3,2,4], 6) = [${twoSum([3, 2, 4], 6)}]\n`);

// Problem 2
console.log("--- Problem 2: Maximum Subarray ---");
console.log("Pattern: subarray → Kadane's DP");
console.log(`maxSubarray([-2,1,-3,4,-1,2,1,-5,4]) = ${maxSubarray([-2,1,-3,4,-1,2,1,-5,4])}`);
console.log(`maxSubarray([1]) = ${maxSubarray([1])}\n`);

// Problem 3
console.log("--- Problem 3: Longest Increasing Subsequence ---");
console.log("Pattern: subsequence → DP");
console.log(`lis([10,9,2,5,3,7,101,18]) = ${lis([10,9,2,5,3,7,101,18])}`);
console.log(`lis([0,1,0,3,2,3]) = ${lis([0,1,0,3,2,3])}\n`);

// Problem 4
console.log("--- Problem 4: Meeting Rooms II ---");
console.log("Pattern: intervals → sort + sweep line");
console.log(`minMeetingRooms([[0,30],[5,10],[15,20]]) = ${minMeetingRooms([[0,30],[5,10],[15,20]])}`);
console.log(`minMeetingRooms([[1,5],[2,3],[4,6],[5,7]]) = ${minMeetingRooms([[1,5],[2,3],[4,6],[5,7]])}\n`);

// Problem 5
console.log("--- Problem 5: Word Break ---");
console.log("Pattern: segmentation → DP");
console.log(`wordBreak("leetcode", ["leet","code"]) = ${wordBreak("leetcode", ["leet","code"])}`);
console.log(`wordBreak("applepenapple", ["apple","pen"]) = ${wordBreak("applepenapple", ["apple","pen"])}`);
console.log(`wordBreak("catsandog", ["cats","dog","sand","and","cat"]) = ${wordBreak("catsandog", ["cats","dog","sand","and","cat"])}\n`);

// The decomposition checklist
console.log("=== The Decomposition Checklist ===\n");
console.log("For any problem, answer these before coding:\n");
console.log("1. WHAT — Input type? Output type? What exactly is asked?");
console.log("2. HOW BIG — Max input size? This determines target complexity.");
console.log("3. BY HAND — Trace 2-3 small examples. Spot the pattern.");
console.log("4. PATTERN — Match keywords to paradigm (see table above).");
console.log("5. STATE — For DP: what's the state? For greedy: what's the criterion?");
console.log("6. EDGE CASES — Empty input? Single element? All same values?");
console.log("7. VERIFY — Does your solution handle the examples from step 3?");

// Constraint → complexity mapping
console.log("\n=== Constraint → Complexity Guide ===\n");
console.log("Max n         | Target O(?)      | Typical paradigms");
console.log("──────────────+──────────────────+──────────────────────");
console.log("n ≤ 10        | O(n!)            | Permutations, brute force");
console.log("n ≤ 20        | O(2^n)           | Bitmask DP, backtracking");
console.log("n ≤ 500       | O(n³)            | Floyd-Warshall, 3-loop DP");
console.log("n ≤ 5,000     | O(n²)            | 2-loop DP, simple graphs");
console.log("n ≤ 100,000   | O(n log n)       | Sorting, trees, binary search");
console.log("n ≤ 1,000,000 | O(n)             | Linear scan, hash maps");
console.log("n ≤ 10^9      | O(log n) or O(1) | Math, binary search on answer");

// Expected output:
// === Problem Decomposition — 5 Examples ===
//
// --- Problem 1: Two Sum ---
// Pattern: hash map for complement lookup
// twoSum([2,7,11,15], 9) = [0,1]
// ...
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdbool.h>

/* === Problem 1: Two Sum (hash map approach simplified) === */
/* Using brute force O(n²) for C simplicity; real solution uses hash table */

void two_sum(int nums[], int n, int target) {
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            if (nums[i] + nums[j] == target) {
                printf("  twoSum: [%d, %d] (nums[%d]=%d + nums[%d]=%d = %d)\n",
                       i, j, i, nums[i], j, nums[j], target);
                return;
            }
        }
    }
    printf("  twoSum: no solution\n");
}

/* === Problem 2: Maximum Subarray (Kadane's) === */

int max_subarray(int arr[], int n) {
    int max_here = arr[0], max_so_far = arr[0];
    for (int i = 1; i < n; i++) {
        max_here = arr[i] > max_here + arr[i] ? arr[i] : max_here + arr[i];
        if (max_here > max_so_far) max_so_far = max_here;
    }
    return max_so_far;
}

/* === Problem 3: LIS (DP) === */

int lis(int arr[], int n) {
    int *dp = malloc(n * sizeof(int));
    for (int i = 0; i < n; i++) dp[i] = 1;

    int best = 1;
    for (int i = 1; i < n; i++) {
        for (int j = 0; j < i; j++) {
            if (arr[j] < arr[i] && dp[j] + 1 > dp[i]) {
                dp[i] = dp[j] + 1;
            }
        }
        if (dp[i] > best) best = dp[i];
    }

    free(dp);
    return best;
}

/* === Problem 4: Word Break (DP) === */

bool word_break(const char *s, const char *dict[], int dict_size) {
    int n = (int)strlen(s);
    bool *dp = calloc(n + 1, sizeof(bool));
    dp[0] = true;

    for (int i = 1; i <= n; i++) {
        for (int d = 0; d < dict_size && !dp[i]; d++) {
            int wlen = (int)strlen(dict[d]);
            if (i >= wlen && dp[i - wlen]) {
                if (strncmp(s + i - wlen, dict[d], wlen) == 0) {
                    dp[i] = true;
                }
            }
        }
    }

    bool result = dp[n];
    free(dp);
    return result;
}

int main(void) {
    printf("=== Problem Decomposition Examples ===\n\n");

    /* Two Sum */
    printf("--- Two Sum ---\n");
    int nums1[] = {2, 7, 11, 15};
    two_sum(nums1, 4, 9);

    /* Max Subarray */
    printf("\n--- Maximum Subarray ---\n");
    int arr[] = {-2, 1, -3, 4, -1, 2, 1, -5, 4};
    printf("  maxSubarray = %d (expected 6)\n", max_subarray(arr, 9));

    /* LIS */
    printf("\n--- Longest Increasing Subsequence ---\n");
    int lis_arr[] = {10, 9, 2, 5, 3, 7, 101, 18};
    printf("  LIS length = %d (expected 4)\n", lis(lis_arr, 8));

    /* Word Break */
    printf("\n--- Word Break ---\n");
    const char *dict1[] = {"leet", "code"};
    printf("  wordBreak(\"leetcode\") = %s\n",
           word_break("leetcode", dict1, 2) ? "true" : "false");

    const char *dict2[] = {"cats", "dog", "sand", "and", "cat"};
    printf("  wordBreak(\"catsandog\") = %s\n",
           word_break("catsandog", dict2, 5) ? "true" : "false");

    /* Decomposition summary */
    printf("\n=== Decomposition Process ===\n\n");
    printf("1. EXTRACT inputs and outputs\n");
    printf("2. READ constraints (n size -> time complexity)\n");
    printf("3. TRACE small examples by hand\n");
    printf("4. MATCH keywords to paradigm\n");
    printf("5. IMPLEMENT, test, verify complexity\n");

    return 0;
}

/* Expected output:
   === Problem Decomposition Examples ===

   --- Two Sum ---
     twoSum: [0, 1] (nums[0]=2 + nums[1]=7 = 9)

   --- Maximum Subarray ---
     maxSubarray = 6 (expected 6)

   --- Longest Increasing Subsequence ---
     LIS length = 4 (expected 4)

   --- Word Break ---
     wordBreak("leetcode") = true
     wordBreak("catsandog") = false
   ...
*/
```

## Explanation

### Decomposition in action: a complex example

Let's decompose a harder problem step by step.

**Problem:** "Given a 2D grid of 0s and 1s, find the shortest path from top-left to bottom-right. You can move in 4 directions. You may turn at most one 0 into a 1."

**Step 1: Extract**
```
Input:  2D grid of 0s (walls) and 1s (open), dimensions m × n
Output: shortest path length (integer), or -1 if impossible
```

**Step 2: Constrain**
```
m, n ≤ 40 → grid has up to 1600 cells
With "turn one 0 into 1" → state includes whether we've used the power
State space: 1600 × 2 = 3200 → BFS is fine
```

**Step 3: Examples**
```
Grid: 1 1 0    Path without power: blocked
      0 0 0    Path with power (turn [0,2] to 1): (0,0)→(0,1)→(0,2)→(1,2)→(2,2)
      0 0 1    Length: 4
```

**Step 4: Pattern**
```
"Shortest path" → BFS
"May turn one 0 into 1" → state = (row, col, powerUsed)
This is BFS on a state graph with 3D states!
```

**Step 5: Solve**
```
BFS from (0, 0, false)
When hitting a wall: if powerUsed=false, proceed with powerUsed=true
Target: (m-1, n-1, any)
```

### Common patterns you'll recognize with practice

**"Subarray"** problems → sliding window or prefix sums
```
Max subarray sum → Kadane's (DP)
Subarray with sum = k → prefix sum + hash map
Min length subarray with sum ≥ k → sliding window
```

**"Subsequence"** problems → DP
```
Longest increasing subsequence → dp[i] = LIS ending at i
Longest common subsequence → 2D DP on both strings
Number of subsequences matching pattern → DP
```

**"Interval"** problems → sort + greedy or sweep line
```
Max non-overlapping intervals → sort by end, greedy
Min meeting rooms → sort starts/ends, sweep
Merge overlapping intervals → sort by start, merge
```

**"Tree"** problems → DFS (usually recursive)
```
Max depth → DFS, return 1 + max(left, right)
Path sum → DFS with running sum
Lowest common ancestor → DFS with return values
```

## Caution

- **Don't skip Step 3 (examples).** Working through examples by hand is the most important step. It catches misunderstandings and reveals patterns that staring at the problem statement won't.
- **Constraint reading isn't optional.** An O(n²) solution is wrong if n ≤ 10⁶, even if it produces correct output. Competitive programming judges and real systems have time limits.
- **Don't force a paradigm.** If you've decided "this must be DP" but can't define the state, step back. Maybe it's greedy, or graph-based, or something else entirely.
- **Edge cases are part of decomposition.** Empty arrays, single elements, all-same values, negative numbers — think about these during Step 3, not after you've written 50 lines of code.

## Tips

- This decomposition process is what experienced programmers do instinctively. By making it explicit, you build the skill faster.
- In interviews, verbalize your decomposition. Interviewers want to see your thought process, not just the final code. Saying "the constraint is n ≤ 10⁵, so I need O(n log n)" shows algorithmic maturity.
- Tutorial 03 applies this decomposition process to hybrid problems that combine multiple paradigms.
- Build a personal "pattern library" as you solve more problems. After 50-100 problems, you'll recognize most patterns within seconds.

## Practice exercises

1. **Decompose these:** For each problem, write out the 5 steps (extract, constrain, examples, pattern, solve) before coding.
   - "Find the number of islands in a 2D grid" (grid of 0s and 1s, islands are groups of connected 1s)
   - "Given a string, find the length of the longest palindromic subsequence"
   - "Given coins and an amount, find the number of WAYS to make change (not minimum coins)"

2. **Constraint detective:** A problem says n ≤ 1000. Your O(n²) solution gets "Time Limit Exceeded." What went wrong? (Hint: the constant factor matters. Is there a hidden dimension? Is your O(n²) actually O(n² × m)?)

3. **Pattern swap:** Take a problem you solved with DP and try to solve it with greedy. Does it work? If not, find the specific counterexample where greedy fails.
