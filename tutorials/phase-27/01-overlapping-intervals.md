---
id: overlapping-intervals
phase: 27
phase_title: Interval and Matrix Patterns
sequence: 1
title: "Overlapping Intervals — Merge, Insert, Schedule"
hints:
  - Sort intervals by start time first, then walk through them checking if current.start is less than or equal to prev.end
  - To insert a new interval, collect all intervals that come before, merge all that overlap, then collect all that come after
  - For minimum meeting rooms, separate all start times and end times into two sorted arrays and sweep through them with two pointers
---

## Description

An **interval** is just a pair of numbers `[start, end]` representing a range — a meeting from 2pm to 4pm, a TV show airing from 8:00 to 9:30, a reservation from Monday to Wednesday. Whenever you have a list of these ranges, the natural question is: which ones overlap?

Think about a wall calendar where you draw horizontal bars for each event. If two bars share any space, those events conflict. If you wanted to simplify the calendar, you could merge overlapping bars into one longer bar. That is exactly what "merge overlapping intervals" means.

### The core insight

Here is the trick that makes interval problems manageable: **sort by start time first**. Once the intervals are sorted, you only need to compare each interval with the one right before it. If the current interval's start is less than or equal to the previous interval's end, they overlap and you merge them. If not, they are separate.

```
Before sorting:    [3,6]  [1,4]  [8,10]  [2,5]

After sorting:     [1,4]  [2,5]  [3,6]   [8,10]

Timeline:
  1---4
    2---5
      3---6
                   8--10

Merged result:     [1,6]  [8,10]
```

### Pattern recognition

Whenever a problem mentions any of these, think "interval pattern":

- **Merge overlapping intervals** — combine ranges that share any overlap
- **Insert a new interval** into a sorted, non-overlapping list
- **Find scheduling conflicts** — which meetings clash?
- **Minimum meeting rooms** — how many rooms do we need so no two overlapping meetings share a room?
- **Non-overlapping intervals** — what is the minimum number of intervals to remove so none overlap?

These are all variations of the same underlying pattern: sort, then sweep through checking for overlaps.

### Analogy: the TV guide

Imagine you are looking at tonight's TV guide and you want to record shows. Your DVR can only record one show at a time. You list all the shows with their start and end times, sort them by start time, and then walk through the list. Whenever a new show starts before the current recording ends, you have a conflict. If you had multiple DVRs, the question becomes: what is the minimum number of DVRs you need to record everything? That is the "minimum meeting rooms" problem.

## Pseudocode

### Merge Overlapping Intervals

```
FUNCTION mergeIntervals(intervals)
    IF length(intervals) ≤ 1
        RETURN intervals

    SORT intervals BY start time ascending

    SET merged ← empty list
    SET current ← intervals[0]

    FOR i ← 1 TO length(intervals) - 1
        IF intervals[i].start ≤ current.end
            // Overlap — extend current interval
            SET current.end ← max(current.end, intervals[i].end)
        ELSE
            // No overlap — save current, start new
            APPEND current TO merged
            SET current ← intervals[i]

    // Don't forget the last interval
    APPEND current TO merged
    RETURN merged
```

### Insert Interval

```
FUNCTION insertInterval(intervals, newInterval)
    // intervals is already sorted and non-overlapping
    SET result ← empty list
    SET i ← 0
    SET n ← length(intervals)

    // Step 1: Add all intervals that end before newInterval starts
    WHILE i < n AND intervals[i].end < newInterval.start
        APPEND intervals[i] TO result
        SET i ← i + 1

    // Step 2: Merge all overlapping intervals with newInterval
    WHILE i < n AND intervals[i].start ≤ newInterval.end
        SET newInterval.start ← min(newInterval.start, intervals[i].start)
        SET newInterval.end ← max(newInterval.end, intervals[i].end)
        SET i ← i + 1

    APPEND newInterval TO result

    // Step 3: Add remaining intervals
    WHILE i < n
        APPEND intervals[i] TO result
        SET i ← i + 1

    RETURN result
```

### Minimum Meeting Rooms

```
FUNCTION minMeetingRooms(intervals)
    IF length(intervals) = 0
        RETURN 0

    SET starts ← empty array of size n
    SET ends ← empty array of size n

    FOR i ← 0 TO length(intervals) - 1
        SET starts[i] ← intervals[i].start
        SET ends[i] ← intervals[i].end

    SORT starts ascending
    SORT ends ascending

    SET rooms ← 0
    SET maxRooms ← 0
    SET s ← 0
    SET e ← 0

    WHILE s < length(starts)
        IF starts[s] < ends[e]
            // A meeting starts before the earliest one ends
            SET rooms ← rooms + 1
            SET maxRooms ← max(maxRooms, rooms)
            SET s ← s + 1
        ELSE
            // A meeting ends, freeing a room
            SET rooms ← rooms - 1
            SET e ← e + 1

    RETURN maxRooms
```

The meeting rooms trick works because we treat starts and ends as separate events on a timeline. Every start adds a room, every end frees a room. By processing them in chronological order, we track the maximum concurrent meetings.

## JavaScript Implementation

```javascript
// ═══════════════════════════════════════════════════════
// 1. Merge Overlapping Intervals
// ═══════════════════════════════════════════════════════

function mergeIntervals(intervals) {
    if (intervals.length <= 1) return intervals.map(iv => [...iv]);

    // Sort by start time
    const sorted = intervals.map(iv => [...iv]).sort((a, b) => a[0] - b[0]);

    const merged = [];
    let current = sorted[0];

    for (let i = 1; i < sorted.length; i++) {
        if (sorted[i][0] <= current[1]) {
            // Overlap: extend the end of current
            current[1] = Math.max(current[1], sorted[i][1]);
        } else {
            // No overlap: push current, move on
            merged.push(current);
            current = sorted[i];
        }
    }

    // Don't forget the last interval
    merged.push(current);
    return merged;
}

// ═══════════════════════════════════════════════════════
// 2. Insert Interval
// ═══════════════════════════════════════════════════════

function insertInterval(intervals, newInterval) {
    const result = [];
    let i = 0;
    const n = intervals.length;

    // Copy newInterval so we don't mutate the input
    let newStart = newInterval[0];
    let newEnd = newInterval[1];

    // Step 1: Add all intervals that end before newInterval starts
    while (i < n && intervals[i][1] < newStart) {
        result.push([...intervals[i]]);
        i++;
    }

    // Step 2: Merge all overlapping intervals
    while (i < n && intervals[i][0] <= newEnd) {
        newStart = Math.min(newStart, intervals[i][0]);
        newEnd = Math.max(newEnd, intervals[i][1]);
        i++;
    }
    result.push([newStart, newEnd]);

    // Step 3: Add remaining intervals
    while (i < n) {
        result.push([...intervals[i]]);
        i++;
    }

    return result;
}

// ═══════════════════════════════════════════════════════
// 3. Minimum Meeting Rooms
// ═══════════════════════════════════════════════════════

function minMeetingRooms(intervals) {
    if (intervals.length === 0) return 0;

    const n = intervals.length;
    const starts = new Array(n);
    const ends = new Array(n);

    for (let i = 0; i < n; i++) {
        starts[i] = intervals[i][0];
        ends[i] = intervals[i][1];
    }

    starts.sort((a, b) => a - b);
    ends.sort((a, b) => a - b);

    let rooms = 0;
    let maxRooms = 0;
    let s = 0;
    let e = 0;

    while (s < n) {
        if (starts[s] < ends[e]) {
            // A new meeting starts before the earliest one ends
            rooms++;
            maxRooms = Math.max(maxRooms, rooms);
            s++;
        } else {
            // A meeting ends, freeing up a room
            rooms--;
            e++;
        }
    }

    return maxRooms;
}

// ═══════════════════════════════════════════════════════
// TESTS
// ═══════════════════════════════════════════════════════

// Test mergeIntervals
console.log("=== Merge Intervals ===");
console.log(JSON.stringify(mergeIntervals([[1,3],[2,6],[8,10],[15,18]])));
console.log(JSON.stringify(mergeIntervals([[1,4],[4,5]])));
console.log(JSON.stringify(mergeIntervals([[1,4],[0,4]])));
console.log(JSON.stringify(mergeIntervals([[1,10]])));

// Test insertInterval
console.log("\n=== Insert Interval ===");
console.log(JSON.stringify(insertInterval([[1,3],[6,9]], [2,5])));
console.log(JSON.stringify(insertInterval([[1,2],[3,5],[6,7],[8,10],[12,16]], [4,8])));
console.log(JSON.stringify(insertInterval([], [5,7])));

// Test minMeetingRooms
console.log("\n=== Min Meeting Rooms ===");
console.log(minMeetingRooms([[0,30],[5,10],[15,20]]));
console.log(minMeetingRooms([[7,10],[2,4]]));
console.log(minMeetingRooms([[1,5],[2,6],[3,7],[4,8]]));
console.log(minMeetingRooms([]));

// Expected output:
// === Merge Intervals ===
// [[1,6],[8,10],[15,18]]
// [[1,5]]
// [[0,4]]
// [[1,10]]
//
// === Insert Interval ===
// [[1,5],[6,9]]
// [[1,2],[3,10],[12,16]]
// [[5,7]]
//
// === Min Meeting Rooms ===
// 2
// 1
// 4
// 0
```

## C99 Implementation

```c
#include <stdio.h>
#include <stdlib.h>

/* ── Interval struct ── */
typedef struct {
    int start;
    int end;
} Interval;

/* ── Comparison function for qsort (sort by start time) ── */
int compareByStart(const void *a, const void *b) {
    const Interval *ia = (const Interval *)a;
    const Interval *ib = (const Interval *)b;
    return ia->start - ib->start;
}

/* ── Comparison function for qsort (sort ints ascending) ── */
int compareInts(const void *a, const void *b) {
    return (*(const int *)a) - (*(const int *)b);
}

/* ── Helper: max of two ints ── */
int maxInt(int a, int b) { return a > b ? a : b; }

/* ── Helper: min of two ints ── */
int minInt(int a, int b) { return a < b ? a : b; }

/* ── Helper: print an array of intervals ── */
void printIntervals(Interval *arr, int size) {
    printf("[");
    for (int i = 0; i < size; i++) {
        printf("[%d,%d]", arr[i].start, arr[i].end);
        if (i < size - 1) printf(",");
    }
    printf("]\n");
}

/* ═══════════════════════════════════════════════════════
 * 1. Merge Overlapping Intervals
 *
 * Caller must free the returned array.
 * resultSize is set to the number of merged intervals.
 * ═══════════════════════════════════════════════════════ */
Interval *mergeIntervals(Interval *intervals, int n, int *resultSize) {
    if (n <= 0) {
        *resultSize = 0;
        return NULL;
    }

    /* Copy so we don't mutate the input */
    Interval *sorted = (Interval *)malloc(n * sizeof(Interval));
    for (int i = 0; i < n; i++) sorted[i] = intervals[i];

    qsort(sorted, n, sizeof(Interval), compareByStart);

    /* Worst case: no merges, so result is same size as input */
    Interval *merged = (Interval *)malloc(n * sizeof(Interval));
    int count = 0;

    Interval current = sorted[0];

    for (int i = 1; i < n; i++) {
        if (sorted[i].start <= current.end) {
            /* Overlap: extend the end */
            current.end = maxInt(current.end, sorted[i].end);
        } else {
            /* No overlap: save current, start new */
            merged[count++] = current;
            current = sorted[i];
        }
    }

    /* Don't forget the last interval */
    merged[count++] = current;

    free(sorted);
    *resultSize = count;
    return merged;
}

/* ═══════════════════════════════════════════════════════
 * 2. Insert Interval
 *
 * intervals is already sorted and non-overlapping.
 * Caller must free the returned array.
 * ═══════════════════════════════════════════════════════ */
Interval *insertInterval(Interval *intervals, int n,
                          Interval newIv, int *resultSize) {
    /* At most n + 1 intervals in the result */
    Interval *result = (Interval *)malloc((n + 1) * sizeof(Interval));
    int count = 0;
    int i = 0;

    /* Step 1: Add all intervals that end before newIv starts */
    while (i < n && intervals[i].end < newIv.start) {
        result[count++] = intervals[i];
        i++;
    }

    /* Step 2: Merge all overlapping intervals with newIv */
    while (i < n && intervals[i].start <= newIv.end) {
        newIv.start = minInt(newIv.start, intervals[i].start);
        newIv.end = maxInt(newIv.end, intervals[i].end);
        i++;
    }
    result[count++] = newIv;

    /* Step 3: Add remaining intervals */
    while (i < n) {
        result[count++] = intervals[i];
        i++;
    }

    *resultSize = count;
    return result;
}

/* ═══════════════════════════════════════════════════════
 * 3. Minimum Meeting Rooms
 * ═══════════════════════════════════════════════════════ */
int minMeetingRooms(Interval *intervals, int n) {
    if (n == 0) return 0;

    int *starts = (int *)malloc(n * sizeof(int));
    int *ends   = (int *)malloc(n * sizeof(int));

    for (int i = 0; i < n; i++) {
        starts[i] = intervals[i].start;
        ends[i]   = intervals[i].end;
    }

    qsort(starts, n, sizeof(int), compareInts);
    qsort(ends,   n, sizeof(int), compareInts);

    int rooms = 0;
    int maxRooms = 0;
    int s = 0;
    int e = 0;

    while (s < n) {
        if (starts[s] < ends[e]) {
            rooms++;
            if (rooms > maxRooms) maxRooms = rooms;
            s++;
        } else {
            rooms--;
            e++;
        }
    }

    free(starts);
    free(ends);
    return maxRooms;
}

int main(void) {
    /* ── Test mergeIntervals ── */
    printf("=== Merge Intervals ===\n");

    Interval m1[] = {{1,3},{2,6},{8,10},{15,18}};
    int size1;
    Interval *r1 = mergeIntervals(m1, 4, &size1);
    printIntervals(r1, size1);
    free(r1);

    Interval m2[] = {{1,4},{4,5}};
    int size2;
    Interval *r2 = mergeIntervals(m2, 2, &size2);
    printIntervals(r2, size2);
    free(r2);

    Interval m3[] = {{1,4},{0,4}};
    int size3;
    Interval *r3 = mergeIntervals(m3, 2, &size3);
    printIntervals(r3, size3);
    free(r3);

    Interval m4[] = {{1,10}};
    int size4;
    Interval *r4 = mergeIntervals(m4, 1, &size4);
    printIntervals(r4, size4);
    free(r4);

    /* ── Test insertInterval ── */
    printf("\n=== Insert Interval ===\n");

    Interval ins1[] = {{1,3},{6,9}};
    int insSize1;
    Interval *ir1 = insertInterval(ins1, 2, (Interval){2,5}, &insSize1);
    printIntervals(ir1, insSize1);
    free(ir1);

    Interval ins2[] = {{1,2},{3,5},{6,7},{8,10},{12,16}};
    int insSize2;
    Interval *ir2 = insertInterval(ins2, 5, (Interval){4,8}, &insSize2);
    printIntervals(ir2, insSize2);
    free(ir2);

    int insSize3;
    Interval *ir3 = insertInterval(NULL, 0, (Interval){5,7}, &insSize3);
    printIntervals(ir3, insSize3);
    free(ir3);

    /* ── Test minMeetingRooms ── */
    printf("\n=== Min Meeting Rooms ===\n");

    Interval rooms1[] = {{0,30},{5,10},{15,20}};
    printf("%d\n", minMeetingRooms(rooms1, 3));

    Interval rooms2[] = {{7,10},{2,4}};
    printf("%d\n", minMeetingRooms(rooms2, 2));

    Interval rooms3[] = {{1,5},{2,6},{3,7},{4,8}};
    printf("%d\n", minMeetingRooms(rooms3, 4));

    printf("%d\n", minMeetingRooms(NULL, 0));

    return 0;
}

/* Expected output:
 * === Merge Intervals ===
 * [[1,6],[8,10],[15,18]]
 * [[1,5]]
 * [[0,4]]
 * [[1,10]]
 *
 * === Insert Interval ===
 * [[1,5],[6,9]]
 * [[1,2],[3,10],[12,16]]
 * [[5,7]]
 *
 * === Min Meeting Rooms ===
 * 2
 * 1
 * 4
 * 0
 */
```

## Explanation

### How mergeIntervals works

Let's trace through with the input `[[1,3],[2,6],[8,10],[15,18]]`.

After sorting by start time (already sorted in this case), we draw them on a timeline:

```
  1---3
    2-------6
                8--10
                        15--18
```

We start with `current = [1,3]` and walk through the rest:

| Step | Interval | Overlap with current? | Action | current |
|------|----------|-----------------------|--------|---------|
| 1 | [2,6] | 2 <= 3? Yes | Extend end: max(3,6) = 6 | [1,6] |
| 2 | [8,10] | 8 <= 6? No | Push [1,6], set current = [8,10] | [8,10] |
| 3 | [15,18] | 15 <= 10? No | Push [8,10], set current = [15,18] | [15,18] |

After the loop, push the last `current = [15,18]`. Result: `[[1,6],[8,10],[15,18]]`.

The key comparison is `sorted[i].start <= current.end`. If the next interval starts before (or exactly when) the current one ends, they overlap. We use `max` for the end because the current interval might extend further than the overlapping one (imagine `[1,10]` and `[2,5]` — the merged result is `[1,10]`, not `[1,5]`).

**Time complexity: O(n log n)** for the sort, plus O(n) for the single pass. Overall O(n log n). **Space: O(n)** for the result array.

### How insertInterval works

The insert algorithm splits the problem into three clean phases:

```
Input:  [[1,3], [6,9]]    newInterval: [2,5]

Phase 1 — Before: intervals that end before [2,5] starts
         [1,3] ends at 3, newInterval starts at 2 → 3 < 2? No → skip to phase 2

Phase 2 — Overlap: intervals that start before [2,5] ends
         [1,3] starts at 1, newInterval ends at 5 → 1 <= 5? Yes → merge
             newStart = min(2,1) = 1, newEnd = max(5,3) = 5
         [6,9] starts at 6, newInterval ends at 5 → 6 <= 5? No → stop
         Push merged [1,5]

Phase 3 — After: remaining intervals
         Push [6,9]

Result: [[1,5], [6,9]]
```

This works because the input is already sorted and non-overlapping. We take advantage of that structure to avoid re-sorting.

**Time complexity: O(n)** — single pass through the array. **Space: O(n)** for the result.

### How minMeetingRooms works — the counting trick

This is the cleverest of the three algorithms. Instead of thinking about intervals as pairs, we separate the starts and ends into two independent sorted arrays and sweep through them like a timeline.

```
Input: [[0,30], [5,10], [15,20]]

starts: [0, 5, 15]    (sorted)
ends:   [10, 20, 30]  (sorted)
```

Now we use two pointers, `s` and `e`, and track the number of active rooms:

```
Timeline:  0    5    10    15    20    30
           |    |     |     |     |     |
           S    S     E     S     E     E
```

| Step | Compare | Action | rooms | maxRooms |
|------|---------|--------|-------|----------|
| 1 | starts[0]=0 < ends[0]=10 | Start: rooms++ | 1 | 1 |
| 2 | starts[1]=5 < ends[0]=10 | Start: rooms++ | 2 | 2 |
| 3 | starts[2]=15 >= ends[0]=10 | End: rooms-- | 1 | 2 |
| 4 | starts[2]=15 < ends[1]=20 | Start: rooms++ | 2 | 2 |

All starts processed. Answer: 2 rooms.

Why does this work? Every time a meeting starts before any current meeting ends, we need an additional room. Every time a meeting ends, we free one up. By sorting starts and ends separately, we process events in chronological order. We do not need to know *which* meeting ended — just that *some* meeting ended, freeing a room.

**Time complexity: O(n log n)** for sorting. **Space: O(n)** for the start/end arrays.

## Caution

**Forgetting to sort first.** The merge algorithm only works because we process intervals in order of start time. Without sorting, you would need to compare every interval against every other interval — O(n^2) instead of O(n log n). Always sort first.

**Using `<` instead of `<=` for the overlap check.** The overlap condition is `current.start <= previous.end`, using less-than-or-equal. If you use strict less-than (`<`), you will treat touching intervals like `[1,3]` and `[3,5]` as non-overlapping. Whether touching intervals should merge depends on the problem — read the problem statement carefully. LeetCode 56 considers `[1,3]` and `[3,5]` as overlapping (they share the point 3), so you need `<=`.

**Touching intervals: `[1,3]` and `[3,5]`.** These share exactly one point. Some problems say they overlap, others say they do not. For the merge problem, they typically overlap and should become `[1,5]`. For the meeting rooms problem, if one meeting ends at 3 and another starts at 3, most problems say that is fine (no conflict) because you use `starts[s] < ends[e]` with strict less-than. Pay attention to the difference.

**Mutating the input array.** In the merge algorithm, if you sort the input array directly, you modify the caller's data. In the JavaScript implementation above, we copy with `map(iv => [...iv])` before sorting. In C, we malloc a copy. This is a good habit — do not surprise the caller by rearranging their data.

**Forgetting the last interval.** After the for-loop in mergeIntervals, the last `current` interval has not been pushed yet. If you forget the final `merged.push(current)` after the loop, you will silently drop the last group of merged intervals. This is one of the most common bugs in interval merge code.

**Off-by-one in insertInterval.** The three phases use different comparisons: Phase 1 uses `intervals[i].end < newInterval.start` (strict), Phase 2 uses `intervals[i].start <= newInterval.end` (non-strict). Mixing these up will either skip intervals that should be merged or merge intervals that should stay separate.

## Tips

**Interval problems appear constantly in real-world software.** Calendar applications merge overlapping events, operating systems merge overlapping memory ranges, databases merge overlapping key ranges during compaction, and network routers merge overlapping IP address ranges in routing tables. This is not just an interview pattern — it is a genuinely useful skill.

**The merge pattern is a building block.** Many harder problems reduce to "merge intervals first, then do something with the result." For example, finding the total coverage of a set of intervals (the union of all ranges) is just merging and then summing the lengths of the merged intervals.

**Sorting is the secret weapon for interval problems.** Almost every interval problem starts with sorting. If you see intervals and feel stuck, your first move should be: sort by start time (or by end time, depending on the problem). Sorting transforms an unstructured pile of ranges into an ordered sequence where you can make local comparisons.

**The meeting rooms trick generalizes to any "maximum concurrent events" problem.** How many cashiers does a grocery store need? How many runways does an airport need? How many download slots are active at once? Any time you need to count the maximum number of overlapping events, separate the starts and ends, sort them, and sweep.

**For "minimum removals" problems, sort by end time instead.** LeetCode 435 (Non-overlapping Intervals) asks for the minimum number of intervals to remove so that the rest do not overlap. The greedy approach sorts by *end time* and always keeps the interval that ends earliest, because it leaves the most room for future intervals. You learned greedy strategies in Phase 20 — this is a direct application.

**Time complexities to remember.** Merge intervals: O(n log n). Insert interval: O(n). Minimum meeting rooms: O(n log n). The bottleneck is always the sort — the sweep itself is linear.

## Practice Exercises

1. **LeetCode 56 — Merge Intervals.** Given an array of intervals where `intervals[i] = [start, end]`, merge all overlapping intervals and return an array of the non-overlapping intervals that cover all the ranges in the input. This is a direct application of `mergeIntervals`. Sort by start time, walk through, and merge whenever the current interval overlaps the previous one. Test with edge cases: a single interval, all intervals overlapping into one, no overlaps at all.

2. **LeetCode 57 — Insert Interval.** You are given a sorted, non-overlapping list of intervals and a new interval to insert. Return the list after insertion, merging if necessary. Use the three-phase approach: collect intervals before the new one, merge overlapping ones, then collect the rest. The key insight is that the input is already sorted, so you do not need to re-sort — just one linear pass.

3. **LeetCode 435 — Non-overlapping Intervals.** Given an array of intervals, find the minimum number of intervals you need to remove to make the rest non-overlapping. Hint: sort by *end time* (not start time). Then greedily keep each interval whose start is greater than or equal to the end of the last kept interval. Count how many you skip — that is your answer. Think about *why* sorting by end time works: keeping the interval that ends earliest gives the most room for the next one, which is the greedy choice.
