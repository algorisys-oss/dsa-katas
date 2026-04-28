---
id: k-way-merge
phase: 32
phase_title: Heap Patterns
sequence: 2
title: "K-Way Merge — Merging Sorted Streams"
hints:
  - Put the first element of each sorted list into a min-heap, then repeatedly extract the minimum and push the next element from that same list
  - Track which list each heap element came from and the current index within that list so you know what to push next
  - The total work is O(N log k) where N is the total number of elements across all lists and k is the number of lists — each of the N elements enters and leaves the heap exactly once
---

## Description

In the previous tutorial, you used a heap to pick the top k elements from a single collection. Now we flip the problem: you have **k separate sorted sequences** and need to merge them into one sorted sequence. This is the **k-way merge** pattern.

### Where does this come up?

Imagine you run a search engine with 10 servers. Each server returns its results sorted by relevance. You need to merge these 10 sorted lists into one master list, also sorted. You can't just concatenate and re-sort — that throws away the work each server already did.

Or think about external sorting: your data doesn't fit in memory, so you sort it in chunks, write each sorted chunk to disk, then merge all the chunks together. This is exactly k-way merge.

### The pattern

The idea is beautifully simple:

1. Create a min-heap.
2. Push the **first element** from each of the k lists into the heap. Tag each element with which list it came from and its index within that list.
3. Extract the minimum from the heap — this is the next element in the merged output.
4. From the same list that element came from, push the **next element** (if any) into the heap.
5. Repeat until the heap is empty.

The heap always contains at most k elements (one from each list), so each push/pop is O(log k). Every element across all lists enters and leaves the heap exactly once, giving **O(N log k)** total time where N is the total number of elements.

```
List 0: [1, 4, 7]
List 1: [2, 5, 8]
List 2: [3, 6, 9]

        Min-Heap
       ┌───────┐
       │  (1,0)│  ← value 1 from list 0
       │  (2,1)│  ← value 2 from list 1
       │  (3,2)│  ← value 3 from list 2
       └───────┘

Extract 1 (from list 0) → output: [1]
Push next from list 0 → push 4

       ┌───────┐
       │  (2,1)│
       │  (4,0)│
       │  (3,2)│
       └───────┘

Extract 2 (from list 1) → output: [1, 2]
Push next from list 1 → push 5

       ┌───────┐
       │  (3,2)│
       │  (4,0)│
       │  (5,1)│
       └───────┘

... continues until all elements are merged.

Final output: [1, 2, 3, 4, 5, 6, 7, 8, 9]
```

### Classic problems

- **Merge K Sorted Lists** (LeetCode 23): Merge k linked lists into one sorted list.
- **Kth Smallest Element in a Sorted Matrix** (LeetCode 378): Treat each row as a sorted list.
- **Smallest Range Covering Elements from K Lists** (LeetCode 632): Track min and max across the heap window.

## Pseudocode

### K-Way Merge

```
FUNCTION kWayMerge(lists)
    heap ← new MinHeap(compareByValue)
    result ← []

    // Seed the heap with the first element from each list
    FOR i ← 0 TO length(lists) - 1
        IF length(lists[i]) > 0
            heap.push( {value: lists[i][0], listIndex: i, elementIndex: 0} )

    // Extract min and push next from same list
    WHILE heap.size() > 0
        entry ← heap.pop()
        result.append(entry.value)

        nextIdx ← entry.elementIndex + 1
        IF nextIdx < length(lists[entry.listIndex])
            heap.push( {value: lists[entry.listIndex][nextIdx],
                        listIndex: entry.listIndex,
                        elementIndex: nextIdx} )

    RETURN result
```

### Kth Smallest in Sorted Matrix

```
FUNCTION kthSmallestInMatrix(matrix, k)
    heap ← new MinHeap(compareByValue)
    n ← number of rows

    // Seed heap with first element of each row
    FOR i ← 0 TO n - 1
        heap.push( {value: matrix[i][0], row: i, col: 0} )

    // Extract min k times
    FOR count ← 1 TO k
        entry ← heap.pop()
        IF count = k
            RETURN entry.value
        IF entry.col + 1 < number of columns
            heap.push( {value: matrix[entry.row][entry.col + 1],
                        row: entry.row,
                        col: entry.col + 1} )

    RETURN -1   // should not reach here
```

## JavaScript Implementation

```javascript
// === MinHeap with custom comparator ===

class MinHeap {
  constructor(compareFn = (a, b) => a - b) {
    this.data = [];
    this.cmp = compareFn;
  }

  size() { return this.data.length; }
  peek() { return this.data[0]; }

  push(val) {
    this.data.push(val);
    this._bubbleUp(this.data.length - 1);
  }

  pop() {
    const top = this.data[0];
    const last = this.data.pop();
    if (this.data.length > 0) {
      this.data[0] = last;
      this._sinkDown(0);
    }
    return top;
  }

  _bubbleUp(i) {
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.cmp(this.data[i], this.data[parent]) < 0) {
        [this.data[i], this.data[parent]] = [this.data[parent], this.data[i]];
        i = parent;
      } else break;
    }
  }

  _sinkDown(i) {
    const n = this.data.length;
    while (true) {
      let smallest = i;
      const left = 2 * i + 1;
      const right = 2 * i + 2;
      if (left < n && this.cmp(this.data[left], this.data[smallest]) < 0)
        smallest = left;
      if (right < n && this.cmp(this.data[right], this.data[smallest]) < 0)
        smallest = right;
      if (smallest !== i) {
        [this.data[i], this.data[smallest]] = [this.data[smallest], this.data[i]];
        i = smallest;
      } else break;
    }
  }
}

// === 1. K-Way Merge ===

function kWayMerge(lists) {
  const heap = new MinHeap((a, b) => a.value - b.value);
  const result = [];

  // Seed the heap with the first element from each list
  for (let i = 0; i < lists.length; i++) {
    if (lists[i].length > 0) {
      heap.push({ value: lists[i][0], listIndex: i, elemIndex: 0 });
    }
  }

  // Extract min, push next from same list
  while (heap.size() > 0) {
    const entry = heap.pop();
    result.push(entry.value);

    const nextIdx = entry.elemIndex + 1;
    if (nextIdx < lists[entry.listIndex].length) {
      heap.push({
        value: lists[entry.listIndex][nextIdx],
        listIndex: entry.listIndex,
        elemIndex: nextIdx,
      });
    }
  }

  return result;
}

console.log("K-way merge:",
  kWayMerge([[1, 4, 7], [2, 5, 8], [3, 6, 9]]));
// Expected output: K-way merge: [1, 2, 3, 4, 5, 6, 7, 8, 9]

console.log("K-way merge (uneven):",
  kWayMerge([[1, 3, 5, 7], [2, 4], [6, 8, 9, 10, 11]]));
// Expected output: K-way merge (uneven): [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]

// === 2. Kth Smallest in a Sorted Matrix ===

function kthSmallestMatrix(matrix, k) {
  const heap = new MinHeap((a, b) => a.value - b.value);
  const n = matrix.length;

  // Seed heap with first element of each row
  for (let i = 0; i < n; i++) {
    heap.push({ value: matrix[i][0], row: i, col: 0 });
  }

  // Extract min k times
  for (let count = 1; count <= k; count++) {
    const entry = heap.pop();
    if (count === k) return entry.value;

    if (entry.col + 1 < matrix[entry.row].length) {
      heap.push({
        value: matrix[entry.row][entry.col + 1],
        row: entry.row,
        col: entry.col + 1,
      });
    }
  }

  return -1; // unreachable if k is valid
}

const matrix = [
  [ 1,  5,  9],
  [10, 11, 13],
  [12, 13, 15],
];
console.log("8th smallest in matrix:", kthSmallestMatrix(matrix, 8));
// Expected output: 8th smallest in matrix: 13

// === 3. Smallest Range from K Lists ===

function smallestRange(lists) {
  const heap = new MinHeap((a, b) => a.value - b.value);
  let currentMax = -Infinity;

  // Seed heap and track the max of the initial window
  for (let i = 0; i < lists.length; i++) {
    heap.push({ value: lists[i][0], listIndex: i, elemIndex: 0 });
    currentMax = Math.max(currentMax, lists[i][0]);
  }

  let bestStart = heap.peek().value;
  let bestEnd = currentMax;

  while (true) {
    const entry = heap.pop();
    const nextIdx = entry.elemIndex + 1;

    // If any list runs out, we can't shrink further
    if (nextIdx >= lists[entry.listIndex].length) break;

    const nextVal = lists[entry.listIndex][nextIdx];
    heap.push({ value: nextVal, listIndex: entry.listIndex, elemIndex: nextIdx });
    currentMax = Math.max(currentMax, nextVal);

    // Check if new range is smaller
    const rangeStart = heap.peek().value;
    const rangeEnd = currentMax;
    if (rangeEnd - rangeStart < bestEnd - bestStart) {
      bestStart = rangeStart;
      bestEnd = rangeEnd;
    }
  }

  return [bestStart, bestEnd];
}

console.log("Smallest range:",
  smallestRange([[4, 10, 15, 24], [0, 9, 12, 20], [5, 18, 22, 30]]));
// Expected output: Smallest range: [ 20, 24 ]
```

## C99 Implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <limits.h>

/* ============================================
   Heap entry: value + source tracking
   ============================================ */

typedef struct {
    int value;
    int listIndex;
    int elemIndex;
} HeapEntry;

typedef struct {
    HeapEntry *data;
    int size;
    int capacity;
} MinHeap;

MinHeap *heap_create(int capacity) {
    MinHeap *h = malloc(sizeof(MinHeap));
    h->data = malloc(sizeof(HeapEntry) * capacity);
    h->size = 0;
    h->capacity = capacity;
    return h;
}

void heap_free(MinHeap *h) {
    free(h->data);
    free(h);
}

void entry_swap(HeapEntry *a, HeapEntry *b) {
    HeapEntry tmp = *a;
    *a = *b;
    *b = tmp;
}

void heap_bubble_up(MinHeap *h, int i) {
    while (i > 0) {
        int parent = (i - 1) / 2;
        if (h->data[i].value < h->data[parent].value) {
            entry_swap(&h->data[i], &h->data[parent]);
            i = parent;
        } else break;
    }
}

void heap_sink_down(MinHeap *h, int i) {
    while (1) {
        int smallest = i;
        int left = 2 * i + 1, right = 2 * i + 2;
        if (left < h->size && h->data[left].value < h->data[smallest].value)
            smallest = left;
        if (right < h->size && h->data[right].value < h->data[smallest].value)
            smallest = right;
        if (smallest != i) {
            entry_swap(&h->data[i], &h->data[smallest]);
            i = smallest;
        } else break;
    }
}

void heap_push(MinHeap *h, int value, int listIndex, int elemIndex) {
    h->data[h->size].value = value;
    h->data[h->size].listIndex = listIndex;
    h->data[h->size].elemIndex = elemIndex;
    heap_bubble_up(h, h->size);
    h->size++;
}

HeapEntry heap_peek(MinHeap *h) {
    return h->data[0];
}

HeapEntry heap_pop(MinHeap *h) {
    HeapEntry top = h->data[0];
    h->size--;
    h->data[0] = h->data[h->size];
    heap_sink_down(h, 0);
    return top;
}

/* ============================================
   K-Way Merge
   ============================================ */

void k_way_merge(int **lists, int *lengths, int k,
                 int *result, int *resultLen) {
    MinHeap *h = heap_create(k);
    *resultLen = 0;

    /* Seed heap with first element from each list */
    for (int i = 0; i < k; i++) {
        if (lengths[i] > 0) {
            heap_push(h, lists[i][0], i, 0);
        }
    }

    /* Extract min, push next from same list */
    while (h->size > 0) {
        HeapEntry entry = heap_pop(h);
        result[(*resultLen)++] = entry.value;

        int nextIdx = entry.elemIndex + 1;
        if (nextIdx < lengths[entry.listIndex]) {
            heap_push(h, lists[entry.listIndex][nextIdx],
                      entry.listIndex, nextIdx);
        }
    }

    heap_free(h);
}

/* ============================================
   Kth Smallest in Sorted Matrix
   ============================================ */

int kth_smallest_matrix(int *matrix, int rows, int cols, int k) {
    MinHeap *h = heap_create(rows);

    /* Seed heap with first element of each row */
    for (int i = 0; i < rows; i++) {
        heap_push(h, matrix[i * cols + 0], i, 0);
    }

    int result = 0;
    for (int count = 1; count <= k; count++) {
        HeapEntry entry = heap_pop(h);
        result = entry.value;

        if (entry.elemIndex + 1 < cols) {
            heap_push(h, matrix[entry.listIndex * cols + entry.elemIndex + 1],
                      entry.listIndex, entry.elemIndex + 1);
        }
    }

    heap_free(h);
    return result;
}

/* ============================================
   Main
   ============================================ */

int main(void) {
    /* K-Way Merge */
    int list0[] = {1, 4, 7};
    int list1[] = {2, 5, 8};
    int list2[] = {3, 6, 9};
    int *lists[] = {list0, list1, list2};
    int lengths[] = {3, 3, 3};

    int totalLen = 9;
    int *merged = malloc(sizeof(int) * totalLen);
    int resultLen = 0;

    k_way_merge(lists, lengths, 3, merged, &resultLen);

    printf("K-way merge: [");
    for (int i = 0; i < resultLen; i++)
        printf("%d%s", merged[i], i < resultLen - 1 ? ", " : "");
    printf("]\n");
    /* Expected output: K-way merge: [1, 2, 3, 4, 5, 6, 7, 8, 9] */

    free(merged);

    /* K-Way Merge with uneven lists */
    int listA[] = {1, 3, 5, 7};
    int listB[] = {2, 4};
    int listC[] = {6, 8, 9, 10, 11};
    int *lists2[] = {listA, listB, listC};
    int lengths2[] = {4, 2, 5};
    int totalLen2 = 11;

    int *merged2 = malloc(sizeof(int) * totalLen2);
    int resultLen2 = 0;

    k_way_merge(lists2, lengths2, 3, merged2, &resultLen2);

    printf("K-way merge (uneven): [");
    for (int i = 0; i < resultLen2; i++)
        printf("%d%s", merged2[i], i < resultLen2 - 1 ? ", " : "");
    printf("]\n");
    /* Expected output: K-way merge (uneven): [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] */

    free(merged2);

    /* Kth Smallest in Sorted Matrix */
    int matrix[] = {
         1,  5,  9,
        10, 11, 13,
        12, 13, 15
    };
    printf("8th smallest in matrix: %d\n",
           kth_smallest_matrix(matrix, 3, 3, 8));
    /* Expected output: 8th smallest in matrix: 13 */

    return 0;
}
```

## Explanation

### How the heap keeps everything in order

The key insight is that the heap acts as a **smart cursor** across k sorted lists. At any moment, the heap holds one element from each list — specifically, the smallest unprocessed element from each list. Since each list is already sorted internally, the overall smallest unprocessed element must be one of these k candidates. The min-heap gives us that minimum in O(log k) time.

Let's trace through the merge of `[[1, 4, 7], [2, 5, 8], [3, 6, 9]]`:

```
Heap state                          Output so far
─────────────────────────────       ──────────────
{1,L0}, {2,L1}, {3,L2}             []
Pop 1 (L0), push 4 (L0)
{2,L1}, {4,L0}, {3,L2}             [1]
Pop 2 (L1), push 5 (L1)
{3,L2}, {4,L0}, {5,L1}             [1, 2]
Pop 3 (L2), push 6 (L2)
{4,L0}, {6,L2}, {5,L1}             [1, 2, 3]
Pop 4 (L0), push 7 (L0)
{5,L1}, {6,L2}, {7,L0}             [1, 2, 3, 4]
Pop 5 (L1), push 8 (L1)
{6,L2}, {8,L1}, {7,L0}             [1, 2, 3, 4, 5]
Pop 6 (L2), push 9 (L2)
{7,L0}, {8,L1}, {9,L2}             [1, 2, 3, 4, 5, 6]
Pop 7 (L0), L0 exhausted
{8,L1}, {9,L2}                     [1, 2, 3, 4, 5, 6, 7]
Pop 8 (L1), L1 exhausted
{9,L2}                             [1, 2, 3, 4, 5, 6, 7, 8]
Pop 9 (L2), L2 exhausted
{}                                  [1, 2, 3, 4, 5, 6, 7, 8, 9]
```

### Why not just merge two at a time?

You could merge list 0 with list 1, then merge that result with list 2, and so on. But this takes O(Nk) time — each pairwise merge is O(N), and you do it k-1 times. The heap approach is O(N log k), which is significantly faster when k is large.

### Sorted matrix as k-way merge

A sorted matrix where each row and column is sorted can be viewed as k sorted rows. Feed row 0, row 1, ..., row k-1 into the k-way merge, but stop after extracting the kth element. This gives O(k log k) for the kth smallest — much faster than sorting the entire matrix.

### Smallest range

The "smallest range from k lists" variation maintains the same heap structure but also tracks the current maximum across all elements in the heap. The range is `[heap_min, current_max]`. Each time you pop the min and push the next element from that list, update the max and check if the range shrank. Once any list runs out, you stop — you can't have a range covering all k lists if one is exhausted.

## Caution

**Forgetting to track the source.** Each heap entry must carry metadata: which list it came from and the current index within that list. Without this, you don't know where to find the next element after popping.

**Pushing from the wrong list.** After popping an entry from list 2 at index 3, the next push must be from list 2 at index 4 — not from list 3 or from the element after the popped value in the output. The source tracking prevents this error.

**Empty lists.** Always check that a list is non-empty before seeding the heap. If one of the k lists is empty, pushing its "first element" reads garbage memory in C or throws an error in JavaScript.

**Heap size assumption.** The heap never exceeds k entries (one per list). But when lists get exhausted, the heap shrinks below k. Don't assume a fixed heap size in your termination logic — loop until the heap is empty.

**C99: 2D arrays as pointers.** In the C implementation, the sorted matrix is stored as a 1D array with manual row/column indexing (`matrix[row * cols + col]`). Getting this arithmetic wrong causes out-of-bounds reads. Double-check your index calculations.

## Tips

**This is merge sort's merge step, generalized.** In Phase 11, you learned merge sort, which merges two sorted halves. K-way merge generalizes this to k sorted sequences. The heap replaces the simple comparison between two elements.

**Linked lists vs arrays.** For "Merge K Sorted Lists" (LeetCode 23), each list is a linked list. The pattern is identical — seed the heap with each list's head node, pop the min, advance that list's pointer, and push the next node. The heap compares by node value.

**When k = 2, skip the heap.** If you're only merging two sorted lists, a simple two-pointer approach is O(n) with no extra space. The heap only pays off when k > 2.

**Streaming applications.** K-way merge is the foundation of external sorting algorithms used by databases. When data doesn't fit in RAM, it's sorted in chunks and merged using this exact pattern. This is also how systems like MapReduce combine sorted outputs from distributed workers.

**Time complexity recap:**
- K-way merge of N total elements: **O(N log k)**
- Kth smallest in sorted matrix: **O(k log n)** where n is the number of rows
- Smallest range: **O(N log k)** where N is total elements

## Practice Exercises

1. **Merge K Sorted Linked Lists.** Implement the k-way merge where each input is a singly linked list instead of an array. Create a `ListNode` class/struct with `value` and `next` fields. Return a single merged linked list. Test with three lists: `1->4->7`, `2->5->8`, `3->6->9`. Print the merged list. Implement in both JavaScript and C99.

2. **Kth Smallest Pair Sum.** Given two sorted arrays `a` and `b`, find the kth smallest pair sum `a[i] + b[j]`. Treat this as a k-way merge problem: for each element `a[i]`, the sorted sums `a[i]+b[0], a[i]+b[1], ...` form a sorted list. Seed the heap with `a[i]+b[0]` for all i, then extract k times. Test with `a = [1, 7, 11]`, `b = [2, 4, 6]`, `k = 3` (expected: 7, since pairs sorted by sum are (1,2)=3, (1,4)=5, (1,6)=7 or (7,2)=9...).

3. **Merge K Sorted Arrays with Duplicates.** Modify the k-way merge to produce a merged output with **no duplicates**. After popping from the heap, skip if the value equals the last value appended to the result. Test with `[[1, 3, 5, 7], [1, 2, 3], [2, 4, 6, 7, 8]]` (expected: `[1, 2, 3, 4, 5, 6, 7, 8]`).
