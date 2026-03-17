---
id: greedy-scheduling-resource-allocation
phase: 33
phase_title: Greedy and Data Structure Design
sequence: 1
title: "Greedy Scheduling and Resource Allocation"
hints:
  - For Jump Game II, think about the farthest you can reach from any position within your current jump range — you only need a new jump when you exhaust that range
  - For Gas Station, if your running fuel total drops below zero at station i, every starting point from your previous candidate up through i is invalid — restart from i+1
  - For Task Scheduler, the most frequent task dictates the minimum time — idle slots fill the gaps between its mandatory cooldown periods
---

## Description

Back in Phase 20 you learned the greedy philosophy: make the locally optimal choice, prove it does not hurt the global solution, then commit and never look back. Now we push that idea into scheduling and resource allocation — problems where you manage time slots, fuel budgets, or cooldown windows.

The three classics we tackle here are Jump Game II (LC 45), Gas Station (LC 134), and Task Scheduler (LC 621). Each one follows the same meta-pattern:

1. Identify the greedy choice (which jump to take, where to start, which task to run next).
2. Prove it is safe — usually by a small exchange argument: "if we picked anything else, we could swap in our greedy pick and do at least as well."
3. Commit and advance the state.

Think of it like planning a road trip. At every junction you pick the road that gets you the farthest with the least cost. You do not backtrack. If your proof is correct, you will arrive at the destination with the fewest stops.

## Pseudocode

### Jump Game II — Minimum Jumps to Reach End

```
FUNCTION jumpGameII(nums)
    jumps ← 0
    currentEnd ← 0
    farthest ← 0

    FOR i ← 0 TO length(nums) - 2
        farthest ← max(farthest, i + nums[i])
        IF i = currentEnd
            jumps ← jumps + 1
            currentEnd ← farthest
    RETURN jumps
```

### Gas Station — Find Valid Starting Station

```
FUNCTION gasStation(gas, cost)
    totalSurplus ← 0
    currentSurplus ← 0
    start ← 0

    FOR i ← 0 TO length(gas) - 1
        totalSurplus ← totalSurplus + gas[i] - cost[i]
        currentSurplus ← currentSurplus + gas[i] - cost[i]
        IF currentSurplus < 0
            start ← i + 1
            currentSurplus ← 0
    IF totalSurplus < 0
        RETURN -1
    RETURN start
```

### Task Scheduler — Minimum Intervals with Cooldown

```
FUNCTION taskScheduler(tasks, cooldown)
    freq ← array of 26 zeros
    FOR EACH task IN tasks
        freq[task - 'A'] ← freq[task - 'A'] + 1

    maxFreq ← max(freq)
    maxCount ← count of elements in freq that equal maxFreq

    minTime ← (maxFreq - 1) * (cooldown + 1) + maxCount
    RETURN max(minTime, length(tasks))
```

## JavaScript Implementation

```javascript
// --- Jump Game II (LC 45) ---
function jumpGameII(nums) {
  let jumps = 0;
  let currentEnd = 0;
  let farthest = 0;

  for (let i = 0; i < nums.length - 1; i++) {
    farthest = Math.max(farthest, i + nums[i]);
    if (i === currentEnd) {
      jumps++;
      currentEnd = farthest;
    }
  }
  return jumps;
}

// --- Gas Station (LC 134) ---
function gasStation(gas, cost) {
  let totalSurplus = 0;
  let currentSurplus = 0;
  let start = 0;

  for (let i = 0; i < gas.length; i++) {
    totalSurplus += gas[i] - cost[i];
    currentSurplus += gas[i] - cost[i];
    if (currentSurplus < 0) {
      start = i + 1;
      currentSurplus = 0;
    }
  }
  return totalSurplus < 0 ? -1 : start;
}

// --- Task Scheduler (LC 621) ---
function taskScheduler(tasks, cooldown) {
  const freq = new Array(26).fill(0);
  for (const task of tasks) {
    freq[task.charCodeAt(0) - 65]++;
  }

  const maxFreq = Math.max(...freq);
  let maxCount = 0;
  for (const f of freq) {
    if (f === maxFreq) maxCount++;
  }

  const minTime = (maxFreq - 1) * (cooldown + 1) + maxCount;
  return Math.max(minTime, tasks.length);
}

// --- Demo ---
console.log("=== Jump Game II ===");
console.log(jumpGameII([2, 3, 1, 1, 4]));       // 2
console.log(jumpGameII([2, 3, 0, 1, 4]));       // 2
console.log(jumpGameII([1, 1, 1, 1]));           // 3

console.log("\n=== Gas Station ===");
console.log(gasStation([1, 2, 3, 4, 5], [3, 4, 5, 1, 2]));  // 3
console.log(gasStation([2, 3, 4], [3, 4, 3]));               // -1

console.log("\n=== Task Scheduler ===");
console.log(taskScheduler(["A","A","A","B","B","B"], 2));  // 8
console.log(taskScheduler(["A","A","A","B","B","B"], 0));  // 6
console.log(taskScheduler(["A","A","A","A","A","A","B","C","D","E","F","G"], 2)); // 16

// Expected output:
// === Jump Game II ===
// 2
// 2
// 3
//
// === Gas Station ===
// 3
// -1
//
// === Task Scheduler ===
// 8
// 6
// 16
```

## C99 Implementation

```c
#include <stdio.h>
#include <string.h>

/* --- Jump Game II (LC 45) --- */
int jumpGameII(int *nums, int n) {
    int jumps = 0;
    int currentEnd = 0;
    int farthest = 0;

    for (int i = 0; i < n - 1; i++) {
        int reach = i + nums[i];
        if (reach > farthest) farthest = reach;
        if (i == currentEnd) {
            jumps++;
            currentEnd = farthest;
        }
    }
    return jumps;
}

/* --- Gas Station (LC 134) --- */
int gasStation(int *gas, int *cost, int n) {
    int totalSurplus = 0;
    int currentSurplus = 0;
    int start = 0;

    for (int i = 0; i < n; i++) {
        int diff = gas[i] - cost[i];
        totalSurplus += diff;
        currentSurplus += diff;
        if (currentSurplus < 0) {
            start = i + 1;
            currentSurplus = 0;
        }
    }
    return totalSurplus < 0 ? -1 : start;
}

/* --- Task Scheduler (LC 621) --- */
int taskScheduler(char *tasks, int numTasks, int cooldown) {
    int freq[26];
    memset(freq, 0, sizeof(freq));

    for (int i = 0; i < numTasks; i++) {
        freq[tasks[i] - 'A']++;
    }

    int maxFreq = 0;
    for (int i = 0; i < 26; i++) {
        if (freq[i] > maxFreq) maxFreq = freq[i];
    }

    int maxCount = 0;
    for (int i = 0; i < 26; i++) {
        if (freq[i] == maxFreq) maxCount++;
    }

    int minTime = (maxFreq - 1) * (cooldown + 1) + maxCount;
    return minTime > numTasks ? minTime : numTasks;
}

int main(void) {
    /* Jump Game II */
    printf("=== Jump Game II ===\n");
    int a1[] = {2, 3, 1, 1, 4};
    printf("%d\n", jumpGameII(a1, 5));           /* 2 */
    int a2[] = {2, 3, 0, 1, 4};
    printf("%d\n", jumpGameII(a2, 5));           /* 2 */
    int a3[] = {1, 1, 1, 1};
    printf("%d\n", jumpGameII(a3, 4));           /* 3 */

    /* Gas Station */
    printf("\n=== Gas Station ===\n");
    int g1[] = {1, 2, 3, 4, 5};
    int c1[] = {3, 4, 5, 1, 2};
    printf("%d\n", gasStation(g1, c1, 5));       /* 3 */
    int g2[] = {2, 3, 4};
    int c2[] = {3, 4, 3};
    printf("%d\n", gasStation(g2, c2, 3));       /* -1 */

    /* Task Scheduler */
    printf("\n=== Task Scheduler ===\n");
    char t1[] = {'A','A','A','B','B','B'};
    printf("%d\n", taskScheduler(t1, 6, 2));     /* 8 */
    char t2[] = {'A','A','A','B','B','B'};
    printf("%d\n", taskScheduler(t2, 6, 0));     /* 6 */
    char t3[] = {'A','A','A','A','A','A','B','C','D','E','F','G'};
    printf("%d\n", taskScheduler(t3, 12, 2));    /* 16 */

    return 0;
}

/* Expected output:
 * === Jump Game II ===
 * 2
 * 2
 * 3
 *
 * === Gas Station ===
 * 3
 * -1
 *
 * === Task Scheduler ===
 * 8
 * 6
 * 16
 */
```

## Explanation

### Jump Game II

Imagine you are standing on stepping stones across a river. From each stone you can jump forward by up to `nums[i]` stones. You want to cross in the fewest jumps.

The greedy insight: within the range of your current jump, track the farthest stone you could reach next. When you land on `currentEnd` (the last stone reachable by your current jump), you must take a new jump, and the best possible landing extends to `farthest`.

```
Index:   0   1   2   3   4
Value:  [2] [3] [1] [1] [4]

Jump 1: from 0, can reach indices 1 or 2
        farthest seen = max(0+2, 1+3) = 4
        At i=2 (currentEnd), take jump → currentEnd = 4
Jump 2: we already reach index 4 → done

Total jumps = 2
```

Why is this greedy choice safe? If there were a shorter path, it would have to reach at least as far at every step — but we already picked the farthest reach at every step. Any alternative is at best equal.

### Gas Station

Picture a circular highway with gas stations. At station `i` you fill up `gas[i]` litres but the drive to station `i+1` costs `cost[i]` litres. You need to find a starting station where you can complete the full loop.

```
Stations (circular):

  [0] --3--> [1] --4--> [2] --5--> [3] --1--> [4] --2--> [0]
  gas:  1       2       3        4        5
  net: -2      -2      -2       +3       +3

Starting at station 3:
  tank: 0 +4-1 = 3 → +5-2 = 6 → +1-3 = 4 → +2-4 = 2 → +3-5 = 0  ✓
```

The key insight: if your running surplus goes negative at station `i`, then no station between your current candidate and `i` can be a valid start either. Each of those stations would start with even less fuel. So jump the start to `i + 1`.

If `totalSurplus >= 0`, a solution exists and our greedy candidate is correct.

### Task Scheduler

You have tasks with a cooldown: after running task X, you must wait `cooldown` slots before running X again. The most frequent task creates the skeleton of the schedule.

```
Tasks: A A A B B B,  cooldown = 2

Most frequent = A and B, both appear 3 times

Skeleton (maxFreq - 1 = 2 chunks of size cooldown + 1 = 3):
  [A B _] [A B _] [A B]
   chunk1   chunk2  tail

minTime = (3-1) * (2+1) + 2 = 8

Timeline:
  slot: 0  1  2  3  4  5  6  7
  task: A  B  _  A  B  _  A  B
              ^           ^
           idle         idle
```

The formula `(maxFreq - 1) * (cooldown + 1) + maxCount` gives the minimum time dictated by the cooldown constraint. But if there are so many distinct tasks that they fill all gaps, the answer is simply the total number of tasks — no idle time needed.

## Caution

**Jump Game II — do not iterate to the last index.** The loop runs to `n - 2` (inclusive). If you include `n - 1`, you might count an extra jump when `currentEnd` happens to equal the last index.

**Gas Station — off-by-one on the restart.** When `currentSurplus` drops below zero at index `i`, set `start = i + 1`, not `start = i`. Station `i` itself is part of the failing segment.

**Task Scheduler — forgetting the `max(minTime, tasks.length)` guard.** When cooldown is 0 or there are many distinct tasks, the formula can produce a number smaller than the total task count. You always need at least `tasks.length` slots.

**Exchange argument laziness.** In interviews, stating "greedy works" is not enough. You must articulate why the greedy choice never makes things worse. Practice the one-sentence exchange argument for each problem.

## Tips

- The Jump Game II pattern — "expand the reachable window, jump when the window closes" — reappears in BFS level-order traversal. In fact, this algorithm is secretly a BFS on indices where each index connects to all indices reachable in one jump.

- Gas Station's "reset on negative" pattern applies to any circular-array problem where you seek a starting position that keeps a running sum non-negative.

- Task Scheduler's formula generalises: whenever you have repeating events with mandatory spacing, the most frequent event dictates the frame. This shows up in OS process scheduling and network packet pacing.

- When you see a greedy problem, ask yourself: "Can I prove the greedy choice is safe by contradiction or by exchange?" If you cannot, the problem probably needs dynamic programming instead.

## Practice Exercises

1. **Jump Game I (LC 55).** Given the same array, determine whether you can reach the last index at all (return true/false). Adapt the farthest-reach idea but stop early if `farthest < i`.

2. **Rearrange String k Distance Apart (LC 358).** Given a string and integer `k`, rearrange the characters so that the same character is at least `k` positions apart. Use a max-heap combined with the Task Scheduler cooldown idea. Return "" if impossible.

3. **Circular Gas Station Variant.** Modify the Gas Station problem so that each station also has a time delay `delay[i]`. Find the starting station that completes the loop with the minimum total time, assuming fuel is unlimited. Think about whether a greedy approach still works or if you need a different strategy.
