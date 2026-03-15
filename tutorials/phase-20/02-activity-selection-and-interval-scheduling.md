---
id: activity-selection
phase: 20
phase_title: Greedy Algorithms
sequence: 2
title: Activity Selection and Interval Scheduling
hints:
  - Sort activities by finish time, then greedily pick the next activity that starts after the current one finishes — this maximizes the number of non-overlapping activities
  - The greedy choice of earliest finish time works because it leaves the maximum room for future activities — proven by exchange argument
---

## Description

You have a set of activities, each with a start time and finish time. You want to select the **maximum number of non-overlapping activities** — no two selected activities can overlap in time.

```
Activities (sorted by finish time):
  A: [1,  3)    ████
  B: [2,  5)      ██████
  C: [4,  7)          ██████
  D: [1,  8)    ██████████████
  E: [5,  9)            ████████
  F: [8, 10)                  ████
  G: [9, 11)                    ████

Timeline:  1  2  3  4  5  6  7  8  9  10 11

Greedy (earliest finish): A, C, F → 3 activities
Alternative:              A, E, G → 3 activities (also optimal)
Picking D:                D, F    → 2 activities (suboptimal — D is long!)
```

The key insight: **always pick the activity that finishes earliest.** This leaves the most room for future activities.

### Variations

This problem appears in many forms:

- **Meeting room scheduling:** Maximize the number of meetings in one room
- **Job scheduling:** Maximize the number of jobs completed on one machine
- **Interval scheduling:** Select maximum non-overlapping intervals
- **Minimum meeting rooms:** How many rooms do you need for ALL meetings? (Different problem!)

## Pseudocode

```
// --- Maximum activities (greedy) ---

FUNCTION activitySelection(activities):
    SORT activities by finish time

    selected ← [activities[0]]
    lastFinish ← activities[0].finish

    FOR i ← 1 TO length(activities) - 1:
        IF activities[i].start ≥ lastFinish:
            APPEND activities[i] TO selected
            lastFinish ← activities[i].finish

    RETURN selected

// --- Minimum meeting rooms ---

FUNCTION minMeetingRooms(intervals):
    events ← []
    FOR each interval:
        ADD (interval.start, "start") TO events
        ADD (interval.end, "end") TO events

    SORT events by time (break ties: "end" before "start")

    maxRooms ← 0
    currentRooms ← 0

    FOR each event IN events:
        IF event.type = "start":
            currentRooms ← currentRooms + 1
            maxRooms ← max(maxRooms, currentRooms)
        ELSE:
            currentRooms ← currentRooms - 1

    RETURN maxRooms

// --- Weighted job scheduling (DP, not greedy) ---

FUNCTION weightedJobScheduling(jobs):
    SORT jobs by finish time
    dp[0] ← jobs[0].profit

    FOR i ← 1 TO n-1:
        include ← jobs[i].profit
        j ← latest job that doesn't conflict with job i
        IF j ≥ 0: include ← include + dp[j]
        dp[i] ← max(dp[i-1], include)

    RETURN dp[n-1]
```

## JavaScript implementation

```javascript
// === Activity Selection (greedy) ===

function activitySelection(activities) {
    // Sort by finish time
    const sorted = [...activities].sort((a, b) => a.finish - b.finish);

    const selected = [sorted[0]];
    let lastFinish = sorted[0].finish;

    for (let i = 1; i < sorted.length; i++) {
        if (sorted[i].start >= lastFinish) {
            selected.push(sorted[i]);
            lastFinish = sorted[i].finish;
        }
    }

    return selected;
}

// === Minimum Meeting Rooms ===

function minMeetingRooms(intervals) {
    const starts = intervals.map(i => i.start).sort((a, b) => a - b);
    const ends = intervals.map(i => i.finish).sort((a, b) => a - b);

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

// === Weighted Job Scheduling (DP needed) ===

function weightedJobScheduling(jobs) {
    const sorted = [...jobs].sort((a, b) => a.finish - b.finish);
    const n = sorted.length;
    const dp = new Array(n);

    // Find latest non-conflicting job using binary search
    function findLatest(i) {
        let lo = 0, hi = i - 1;
        while (lo <= hi) {
            const mid = (lo + hi) >> 1;
            if (sorted[mid].finish <= sorted[i].start) {
                if (mid + 1 < i && sorted[mid + 1].finish <= sorted[i].start) {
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

// === Demonstrations ===

// Demo 1: Activity selection
console.log("=== Activity Selection ===\n");

const activities = [
    { name: "A", start: 1, finish: 3 },
    { name: "B", start: 2, finish: 5 },
    { name: "C", start: 4, finish: 7 },
    { name: "D", start: 1, finish: 8 },
    { name: "E", start: 5, finish: 9 },
    { name: "F", start: 8, finish: 10 },
    { name: "G", start: 9, finish: 11 },
];

console.log("Activities:");
for (const a of activities) {
    const bar = " ".repeat(a.start) + "█".repeat(a.finish - a.start);
    console.log(`  ${a.name}: [${a.start},${a.finish})  ${bar}`);
}

const selected = activitySelection(activities);
console.log(`\nSelected (${selected.length}): ${selected.map(a => a.name).join(", ")}`);

// Demo 2: Step-by-step trace
console.log("\n=== Step-by-Step Trace ===\n");

function activitySelectionTrace(activities) {
    const sorted = [...activities].sort((a, b) => a.finish - b.finish);
    console.log("Sorted by finish time:");
    for (const a of sorted) {
        console.log(`  ${a.name}: [${a.start}, ${a.finish})`);
    }

    const selected = [sorted[0]];
    let lastFinish = sorted[0].finish;
    console.log(`\nPick ${sorted[0].name} (first). Last finish = ${lastFinish}`);

    for (let i = 1; i < sorted.length; i++) {
        const a = sorted[i];
        if (a.start >= lastFinish) {
            selected.push(a);
            lastFinish = a.finish;
            console.log(`Pick ${a.name}: start ${a.start} >= ${lastFinish - (a.finish - lastFinish)}? Yes. Last finish = ${lastFinish}`);
        } else {
            console.log(`Skip ${a.name}: start ${a.start} < ${lastFinish}? Overlaps.`);
        }
    }

    return selected;
}

activitySelectionTrace(activities);

// Demo 3: Minimum meeting rooms
console.log("\n=== Minimum Meeting Rooms ===\n");

const meetings = [
    { start: 0, finish: 30 },
    { start: 5, finish: 10 },
    { start: 15, finish: 20 },
];

console.log("Meetings:");
for (const m of meetings) console.log(`  [${m.start}, ${m.finish})`);
console.log(`Rooms needed: ${minMeetingRooms(meetings)}\n`);

const meetings2 = [
    { start: 1, finish: 4 },
    { start: 2, finish: 5 },
    { start: 3, finish: 6 },
    { start: 4, finish: 7 },
    { start: 5, finish: 8 },
];

console.log("Meetings:");
for (const m of meetings2) console.log(`  [${m.start}, ${m.finish})`);
console.log(`Rooms needed: ${minMeetingRooms(meetings2)}`);

// Demo 4: Weighted job scheduling
console.log("\n=== Weighted Job Scheduling ===\n");

const jobs = [
    { name: "J1", start: 1, finish: 3, profit: 5 },
    { name: "J2", start: 2, finish: 5, profit: 6 },
    { name: "J3", start: 4, finish: 6, profit: 5 },
    { name: "J4", start: 6, finish: 8, profit: 4 },
    { name: "J5", start: 5, finish: 7, profit: 11 },
    { name: "J6", start: 7, finish: 9, profit: 2 },
];

console.log("Jobs (with profits):");
for (const j of jobs) {
    console.log(`  ${j.name}: [${j.start},${j.finish}) profit=${j.profit}`);
}

const greedyCount = activitySelection(jobs.map(j => ({ ...j }))).length;
const maxProfit = weightedJobScheduling(jobs);

console.log(`\nMax activities (greedy, unweighted): ${greedyCount}`);
console.log(`Max profit (DP, weighted): ${maxProfit}`);
console.log("Greedy maximizes count; DP maximizes profit.\n");

// Demo 5: Why earliest-finish beats other strategies
console.log("=== Why Earliest Finish Time? ===\n");

function activityByStart(activities) {
    const sorted = [...activities].sort((a, b) => a.start - b.start);
    const selected = [sorted[0]];
    let lastFinish = sorted[0].finish;
    for (let i = 1; i < sorted.length; i++) {
        if (sorted[i].start >= lastFinish) {
            selected.push(sorted[i]);
            lastFinish = sorted[i].finish;
        }
    }
    return selected.length;
}

function activityByShortest(activities) {
    const sorted = [...activities].sort((a, b) => (a.finish - a.start) - (b.finish - b.start));
    const selected = [sorted[0]];
    let lastFinish = sorted[0].finish;
    for (let i = 1; i < sorted.length; i++) {
        if (sorted[i].start >= lastFinish) {
            selected.push(sorted[i]);
            lastFinish = sorted[i].finish;
        }
    }
    return selected.length;
}

// Counterexample for shortest-first
const counter = [
    { name: "Long1", start: 0, finish: 4 },
    { name: "Short", start: 3, finish: 5 },
    { name: "Long2", start: 4, finish: 8 },
];

console.log("Counterexample for shortest-first strategy:");
for (const a of counter) console.log(`  ${a.name}: [${a.start},${a.finish})`);
console.log(`  Earliest finish: ${activitySelection(counter).length} activities`);
console.log(`  Shortest first:  ${activityByShortest(counter)} activities`);
console.log(`  Earliest start:  ${activityByStart(counter)} activities`);
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>

typedef struct {
    char name[10];
    int start;
    int finish;
} Activity;

int cmp_finish(const void *a, const void *b) {
    return ((Activity *)a)->finish - ((Activity *)b)->finish;
}

/* === Activity Selection === */

int activity_selection(Activity acts[], int n, Activity selected[]) {
    qsort(acts, n, sizeof(Activity), cmp_finish);

    selected[0] = acts[0];
    int count = 1;
    int last_finish = acts[0].finish;

    for (int i = 1; i < n; i++) {
        if (acts[i].start >= last_finish) {
            selected[count++] = acts[i];
            last_finish = acts[i].finish;
        }
    }

    return count;
}

/* === Minimum Meeting Rooms === */

int cmp_int(const void *a, const void *b) {
    return *(int *)a - *(int *)b;
}

int min_meeting_rooms(Activity acts[], int n) {
    int *starts = malloc(n * sizeof(int));
    int *ends = malloc(n * sizeof(int));

    for (int i = 0; i < n; i++) {
        starts[i] = acts[i].start;
        ends[i] = acts[i].finish;
    }

    qsort(starts, n, sizeof(int), cmp_int);
    qsort(ends, n, sizeof(int), cmp_int);

    int rooms = 0, max_rooms = 0;
    int s = 0, e = 0;

    while (s < n) {
        if (starts[s] < ends[e]) {
            rooms++;
            if (rooms > max_rooms) max_rooms = rooms;
            s++;
        } else {
            rooms--;
            e++;
        }
    }

    free(starts);
    free(ends);
    return max_rooms;
}

int main(void) {
    printf("=== Activity Selection ===\n\n");

    Activity acts[] = {
        {"A", 1, 3}, {"B", 2, 5}, {"C", 4, 7},
        {"D", 1, 8}, {"E", 5, 9}, {"F", 8, 10}, {"G", 9, 11},
    };
    int n = 7;

    printf("Activities:\n");
    for (int i = 0; i < n; i++) {
        printf("  %s: [%d, %d)\n", acts[i].name, acts[i].start, acts[i].finish);
    }

    Activity selected[7];
    int count = activity_selection(acts, n, selected);

    printf("\nSelected (%d): ", count);
    for (int i = 0; i < count; i++) {
        printf("%s ", selected[i].name);
    }
    printf("\n");

    /* Minimum meeting rooms */
    printf("\n=== Minimum Meeting Rooms ===\n\n");

    Activity meetings[] = {
        {"M1", 0, 30}, {"M2", 5, 10}, {"M3", 15, 20},
    };
    printf("Meetings: [0,30), [5,10), [15,20)\n");
    printf("Rooms needed: %d\n", min_meeting_rooms(meetings, 3));

    Activity meetings2[] = {
        {"M1", 1, 4}, {"M2", 2, 5}, {"M3", 3, 6},
        {"M4", 4, 7}, {"M5", 5, 8},
    };
    printf("\nMeetings: [1,4), [2,5), [3,6), [4,7), [5,8)\n");
    printf("Rooms needed: %d\n", min_meeting_rooms(meetings2, 5));

    return 0;
}
```

## Explanation

### The exchange argument for earliest finish time

**Claim:** The greedy algorithm that selects activities by earliest finish time is optimal.

**Proof sketch:**
1. Let G = greedy solution, O = some optimal solution
2. Both are sorted by finish time. Let g₁, g₂, ... be greedy's picks and o₁, o₂, ... be optimal's picks
3. **Greedy stays ahead:** g₁ finishes ≤ o₁ finishes (greedy picks earliest), so g₁ leaves at least as much room
4. By induction, gₖ finishes ≤ oₖ finishes for all k
5. If optimal had more activities, greedy would have found them too (since greedy's last activity finishes no later)
6. Therefore |G| ≥ |O|, and greedy is optimal ∎

### Why other strategies fail

**Earliest start time:** A long activity starting at time 0 blocks many short activities.
```
[0, ─────────────── 100)
   [1, 3) [4, 6) [7, 9) ...  ← many short activities blocked
```

**Shortest duration:** A short activity in the middle can block two longer non-overlapping ones.
```
[0, ──── 4) [4, ──── 8)   ← 2 activities possible
   [3, 5)                 ← shortest, but blocks both!
```

**Fewest conflicts:** Even minimizing conflicts can fail in constructed counterexamples.

### Minimum meeting rooms: the sweep line technique

Instead of scheduling activities, we count how many overlap at any point:

```
Events: +1 at each start, -1 at each end
Sort events by time.

Meetings: [1,4), [2,5), [3,6)

Time: 1  → rooms: 1
Time: 2  → rooms: 2
Time: 3  → rooms: 3  ← peak!
Time: 4  → rooms: 2
Time: 5  → rooms: 1
Time: 6  → rooms: 0

Answer: 3 rooms needed
```

This sweep line approach runs in O(n log n) for sorting.

### Weighted vs unweighted

When activities have different values (profits), greedy doesn't work — a high-value long activity might be worth more than several short ones. This becomes the **weighted job scheduling** problem, which requires DP.

## Caution

- **"Non-overlapping" definition matters.** Does `[1, 3)` and `[3, 5)` conflict? Usually no (finish of first = start of second is OK). Be clear about whether endpoints are inclusive or exclusive.
- **Minimum rooms ≠ maximum activities.** These are different problems. Maximum activities = select non-overlapping subset. Minimum rooms = schedule ALL activities with minimum resources.
- **Weighted scheduling needs DP.** Don't use greedy when activities have different values — the greedy (earliest finish) maximizes count, not total value.

## Tips

- Activity selection is one of the most classic greedy problems. It's often the first example in textbooks because the greedy proof is clean and intuitive.
- The sweep line technique for minimum meeting rooms generalizes to many interval problems: finding the maximum number of overlapping intervals, interval partitioning, etc.
- You saw interval-like problems in Phase 16 (scheduling in topological sort). The connection: intervals are a special case of directed graphs where edges represent "must happen before."

## Practice exercises

1. **Non-overlapping intervals (LeetCode #435):** Find the minimum number of intervals to remove so the remaining intervals don't overlap. (Hint: this is n minus the maximum number of non-overlapping intervals.)

2. **Merge intervals (LeetCode #56):** Given a list of intervals, merge all overlapping intervals. Sort by start time and greedily merge.

3. **Interval scheduling with k machines:** You have k identical machines. Maximize the total number of activities that can be scheduled across all machines. How does this relate to minimum meeting rooms?
