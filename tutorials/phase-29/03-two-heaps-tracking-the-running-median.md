---
id: two-heaps-tracking-the-running-median
phase: 29
phase_title: Heap Patterns
sequence: 3
title: "Two Heaps — Tracking the Running Median"
hints:
  - Split the numbers into a lower half (max-heap) and an upper half (min-heap) — the median lives at the boundary between them
  - The balancing invariant is that the max-heap has the same size as the min-heap, or exactly one more element — this determines whether the median is one root or the average of both roots
  - When a new number arrives, decide which heap it belongs to by comparing it against the max-heap's root, then rebalance if the size invariant is violated
---

## Description

You've now seen heaps used to find top-k elements and to merge sorted streams. In this tutorial, we use **two heaps together** to solve a problem that neither heap could handle alone: tracking the **running median** as numbers arrive one at a time.

### The problem

You receive a stream of numbers: 5, 2, 8, 1, 9, 3... At any point, someone asks: "What's the median of all numbers you've seen so far?" If you sort every time, that's O(n log n) per query. We want O(log n) per insertion and O(1) to read the median.

### The two-heap trick

Split your numbers into two halves:

- A **max-heap** holding the **smaller half** (the left side of the sorted order).
- A **min-heap** holding the **larger half** (the right side of the sorted order).

```
All numbers seen so far, sorted: [1, 2, 3, | 5, 8, 9]
                                  ─────────   ─────────
                                  lower half   upper half
                                  (max-heap)   (min-heap)

Max-heap (lower):     Min-heap (upper):
      3                     5
     / \                   / \
    2   1                 8   9

max-heap root = 3     min-heap root = 5

Median = (3 + 5) / 2 = 4.0   (even count)
```

The max-heap's root is the **largest of the small numbers** — the boundary element on the left. The min-heap's root is the **smallest of the large numbers** — the boundary element on the right. The median is always at this boundary.

### The balancing invariant

We enforce one simple rule: the max-heap's size equals the min-heap's size, or the max-heap has exactly one more element. In other words:

```
maxHeap.size() = minHeap.size()        → median = (maxHeap.root + minHeap.root) / 2
maxHeap.size() = minHeap.size() + 1    → median = maxHeap.root
```

No other size combinations are allowed. After every insertion, if the sizes drift, we rebalance by moving the root from the larger heap to the smaller heap.

### Step-by-step example

```
Stream: 5, 2, 8, 1, 9, 3

Add 5:  maxHeap=[5]  minHeap=[]        → median = 5
Add 2:  maxHeap=[2]  minHeap=[5]       → median = (2+5)/2 = 3.5
Add 8:  maxHeap=[2]  minHeap=[5,8]     → rebalance!
        maxHeap=[5,2] minHeap=[8]      → median = 5
Add 1:  maxHeap=[5,2,1] minHeap=[8]    → rebalance!
        maxHeap=[2,1] minHeap=[5,8]    → median = (2+5)/2 = 3.5
        Wait — 1 < maxHeap root (5), so 1 goes to maxHeap.
        maxHeap=[5,2,1] has 3, minHeap=[8] has 1. Diff = 2 → move 5 to minHeap.
        maxHeap=[2,1] minHeap=[5,8]    → median = (2+5)/2 = 3.5
Add 9:  9 > maxHeap root (2), so 9 → minHeap.
        maxHeap=[2,1] minHeap=[5,8,9]  → rebalance!
        maxHeap=[5,2,1] minHeap=[8,9]  → median = 5
        Wait — move minHeap root (5) to maxHeap.
        maxHeap=[5,2,1] minHeap=[8,9]  → median = 5
Add 3:  3 > maxHeap root (5)? No. 3 → maxHeap.
        maxHeap=[5,3,2,1] minHeap=[8,9] → rebalance!
        maxHeap=[3,2,1] minHeap=[5,8,9] → median = (3+5)/2 = 4.0
```

### Classic problems

- **Find Median from Data Stream** (LeetCode 295): The exact problem we're solving here.
- **Sliding Window Median** (LeetCode 480): Maintain a two-heap structure but also remove elements that leave the window.

## Pseudocode

### MedianFinder

```
CLASS MedianFinder
    maxHeap ← new MaxHeap()     // lower half
    minHeap ← new MinHeap()     // upper half

    FUNCTION addNum(num)
        // Step 1: Decide which heap gets the number
        IF maxHeap.size() = 0 OR num ≤ maxHeap.peek()
            maxHeap.push(num)
        ELSE
            minHeap.push(num)

        // Step 2: Rebalance so maxHeap.size() ∈ {minHeap.size(), minHeap.size() + 1}
        IF maxHeap.size() > minHeap.size() + 1
            minHeap.push(maxHeap.pop())
        ELSE IF minHeap.size() > maxHeap.size()
            maxHeap.push(minHeap.pop())

    FUNCTION findMedian()
        IF maxHeap.size() > minHeap.size()
            RETURN maxHeap.peek()
        ELSE
            RETURN (maxHeap.peek() + minHeap.peek()) / 2.0
```

## JavaScript Implementation

```javascript
// === MinHeap ===

class MinHeap {
  constructor() {
    this.data = [];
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
      if (this.data[i] < this.data[parent]) {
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
      if (left < n && this.data[left] < this.data[smallest]) smallest = left;
      if (right < n && this.data[right] < this.data[smallest]) smallest = right;
      if (smallest !== i) {
        [this.data[i], this.data[smallest]] = [this.data[smallest], this.data[i]];
        i = smallest;
      } else break;
    }
  }
}

// === MaxHeap (just a MinHeap with negated values) ===

class MaxHeap {
  constructor() {
    this.heap = new MinHeap();
  }

  size() { return this.heap.size(); }
  peek() { return -this.heap.peek(); }
  push(val) { this.heap.push(-val); }
  pop() { return -this.heap.pop(); }
}

// === MedianFinder ===

class MedianFinder {
  constructor() {
    this.lower = new MaxHeap();  // max-heap: largest of the small half
    this.upper = new MinHeap();  // min-heap: smallest of the large half
  }

  addNum(num) {
    // Step 1: Route the number to the correct heap
    if (this.lower.size() === 0 || num <= this.lower.peek()) {
      this.lower.push(num);
    } else {
      this.upper.push(num);
    }

    // Step 2: Rebalance
    // lower can have at most 1 more element than upper
    if (this.lower.size() > this.upper.size() + 1) {
      this.upper.push(this.lower.pop());
    } else if (this.upper.size() > this.lower.size()) {
      this.lower.push(this.upper.pop());
    }
  }

  findMedian() {
    if (this.lower.size() > this.upper.size()) {
      return this.lower.peek();
    }
    return (this.lower.peek() + this.upper.peek()) / 2;
  }
}

// === Test: Find Median from Data Stream ===

const mf = new MedianFinder();
const stream = [5, 2, 8, 1, 9, 3];
const medians = [];

for (const num of stream) {
  mf.addNum(num);
  medians.push(mf.findMedian());
}

console.log("Stream:", stream);
console.log("Medians after each insertion:", medians);
// Expected output:
// Stream: [ 5, 2, 8, 1, 9, 3 ]
// Medians after each insertion: [ 5, 3.5, 5, 3.5, 5, 4 ]

// === Test: Another sequence ===

const mf2 = new MedianFinder();
const stream2 = [1, 2, 3, 4, 5];

for (const num of stream2) {
  mf2.addNum(num);
  console.log(`After adding ${num}: median = ${mf2.findMedian()}`);
}
// Expected output:
// After adding 1: median = 1
// After adding 2: median = 1.5
// After adding 3: median = 2
// After adding 4: median = 2.5
// After adding 5: median = 3

// === Sliding Window Median (simplified) ===

function medianSlidingWindow(nums, windowSize) {
  // For each window position, build a fresh MedianFinder
  // (A production solution uses lazy deletion for O(n log n) total,
  //  but this O(n * w) approach demonstrates the concept clearly.)
  const result = [];

  for (let i = 0; i <= nums.length - windowSize; i++) {
    const finder = new MedianFinder();
    for (let j = i; j < i + windowSize; j++) {
      finder.addNum(nums[j]);
    }
    result.push(finder.findMedian());
  }

  return result;
}

console.log("Sliding window medians:",
  medianSlidingWindow([1, 3, -1, -3, 5, 3, 6, 7], 3));
// Expected output: Sliding window medians: [ 1, -1, -1, 3, 5, 6 ]
```

## C99 Implementation

```c
#include <stdio.h>
#include <stdlib.h>

/* ============================================
   Min-Heap
   ============================================ */

typedef struct {
    double *data;
    int size;
    int capacity;
} Heap;

Heap *heap_create(int capacity) {
    Heap *h = malloc(sizeof(Heap));
    h->data = malloc(sizeof(double) * capacity);
    h->size = 0;
    h->capacity = capacity;
    return h;
}

void heap_free(Heap *h) {
    free(h->data);
    free(h);
}

void hswap(double *a, double *b) {
    double tmp = *a; *a = *b; *b = tmp;
}

/* Min-heap operations */
void min_bubble_up(Heap *h, int i) {
    while (i > 0) {
        int parent = (i - 1) / 2;
        if (h->data[i] < h->data[parent]) {
            hswap(&h->data[i], &h->data[parent]);
            i = parent;
        } else break;
    }
}

void min_sink_down(Heap *h, int i) {
    while (1) {
        int smallest = i;
        int left = 2 * i + 1, right = 2 * i + 2;
        if (left < h->size && h->data[left] < h->data[smallest])
            smallest = left;
        if (right < h->size && h->data[right] < h->data[smallest])
            smallest = right;
        if (smallest != i) {
            hswap(&h->data[i], &h->data[smallest]);
            i = smallest;
        } else break;
    }
}

void min_push(Heap *h, double val) {
    h->data[h->size] = val;
    min_bubble_up(h, h->size);
    h->size++;
}

double min_peek(Heap *h) { return h->data[0]; }

double min_pop(Heap *h) {
    double top = h->data[0];
    h->size--;
    h->data[0] = h->data[h->size];
    min_sink_down(h, 0);
    return top;
}

/* Max-heap operations (same structure, reversed comparisons) */
void max_bubble_up(Heap *h, int i) {
    while (i > 0) {
        int parent = (i - 1) / 2;
        if (h->data[i] > h->data[parent]) {
            hswap(&h->data[i], &h->data[parent]);
            i = parent;
        } else break;
    }
}

void max_sink_down(Heap *h, int i) {
    while (1) {
        int largest = i;
        int left = 2 * i + 1, right = 2 * i + 2;
        if (left < h->size && h->data[left] > h->data[largest])
            largest = left;
        if (right < h->size && h->data[right] > h->data[largest])
            largest = right;
        if (largest != i) {
            hswap(&h->data[i], &h->data[largest]);
            i = largest;
        } else break;
    }
}

void max_push(Heap *h, double val) {
    h->data[h->size] = val;
    max_bubble_up(h, h->size);
    h->size++;
}

double max_peek(Heap *h) { return h->data[0]; }

double max_pop(Heap *h) {
    double top = h->data[0];
    h->size--;
    h->data[0] = h->data[h->size];
    max_sink_down(h, 0);
    return top;
}

/* ============================================
   MedianFinder
   ============================================ */

typedef struct {
    Heap *lower;   /* max-heap: stores smaller half */
    Heap *upper;   /* min-heap: stores larger half */
} MedianFinder;

MedianFinder *mf_create(int capacity) {
    MedianFinder *mf = malloc(sizeof(MedianFinder));
    mf->lower = heap_create(capacity);
    mf->upper = heap_create(capacity);
    return mf;
}

void mf_free(MedianFinder *mf) {
    heap_free(mf->lower);
    heap_free(mf->upper);
    free(mf);
}

void mf_add(MedianFinder *mf, double num) {
    /* Step 1: Route to correct heap */
    if (mf->lower->size == 0 || num <= max_peek(mf->lower)) {
        max_push(mf->lower, num);
    } else {
        min_push(mf->upper, num);
    }

    /* Step 2: Rebalance */
    if (mf->lower->size > mf->upper->size + 1) {
        min_push(mf->upper, max_pop(mf->lower));
    } else if (mf->upper->size > mf->lower->size) {
        max_push(mf->lower, min_pop(mf->upper));
    }
}

double mf_median(MedianFinder *mf) {
    if (mf->lower->size > mf->upper->size) {
        return max_peek(mf->lower);
    }
    return (max_peek(mf->lower) + min_peek(mf->upper)) / 2.0;
}

/* ============================================
   Main
   ============================================ */

int main(void) {
    /* Test 1: Stream of numbers */
    double stream[] = {5, 2, 8, 1, 9, 3};
    int n = sizeof(stream) / sizeof(stream[0]);

    MedianFinder *mf = mf_create(n);

    printf("Stream: [");
    for (int i = 0; i < n; i++)
        printf("%.0f%s", stream[i], i < n - 1 ? ", " : "");
    printf("]\n");

    printf("Medians: [");
    for (int i = 0; i < n; i++) {
        mf_add(mf, stream[i]);
        double med = mf_median(mf);
        /* Print as integer if whole, otherwise one decimal */
        if (med == (int)med)
            printf("%.0f", med);
        else
            printf("%.1f", med);
        if (i < n - 1) printf(", ");
    }
    printf("]\n");
    /* Expected output:
       Stream: [5, 2, 8, 1, 9, 3]
       Medians: [5, 3.5, 5, 3.5, 5, 4] */

    mf_free(mf);

    /* Test 2: Sequential stream */
    double stream2[] = {1, 2, 3, 4, 5};
    int n2 = sizeof(stream2) / sizeof(stream2[0]);

    MedianFinder *mf2 = mf_create(n2);

    for (int i = 0; i < n2; i++) {
        mf_add(mf2, stream2[i]);
        double med = mf_median(mf2);
        if (med == (int)med)
            printf("After adding %.0f: median = %.0f\n", stream2[i], med);
        else
            printf("After adding %.0f: median = %.1f\n", stream2[i], med);
    }
    /* Expected output:
       After adding 1: median = 1
       After adding 2: median = 1.5
       After adding 3: median = 2
       After adding 4: median = 2.5
       After adding 5: median = 3 */

    mf_free(mf2);

    return 0;
}
```

## Explanation

### Why two heaps?

The median splits a sorted sequence into two equal halves. If we could always maintain these two halves — the lower half and the upper half — we'd always know the median: it's the boundary between them.

A max-heap is perfect for the lower half because its root is the **maximum of the smaller elements** — the right edge of the left half. A min-heap is perfect for the upper half because its root is the **minimum of the larger elements** — the left edge of the right half.

```
Sorted view:  1  2  3  |  5  8  9

              └── lower ──┘  └── upper ──┘
              max-heap       min-heap
              root = 3       root = 5

Even count → median = (3 + 5) / 2 = 4.0
```

```
Sorted view:  1  2  3  5  8

              └── lower ──┘  └── upper ──┘
              max-heap       min-heap
              root = 3       root = 5

Odd count → median = lower root = 3
(We keep the extra element in the lower/max-heap)
```

### The insertion algorithm

When a new number `num` arrives:

1. **Route it.** If `num <= lower.peek()`, it belongs in the lower half (max-heap). Otherwise, it belongs in the upper half (min-heap). If the lower heap is empty, route to lower by default.

2. **Rebalance.** After insertion, check the size invariant:
   - If `lower.size > upper.size + 1`: lower has too many. Move lower's root to upper.
   - If `upper.size > lower.size`: upper has too many. Move upper's root to lower.

Each insertion is O(log n) — one push plus at most one pop-and-push for rebalancing. Reading the median is O(1) — just peek at one or both roots.

### The MaxHeap trick in JavaScript

JavaScript doesn't have a built-in max-heap, so we wrap a MinHeap and negate all values. Pushing 5 stores -5; peeking returns -(-5) = 5. This reverses the ordering without changing the heap logic. It's a common trick you'll see everywhere.

### Sliding window median

The sliding window variant adds a complication: you need to **remove** elements that leave the window. Standard heaps don't support efficient arbitrary deletion. The production solution uses **lazy deletion** — mark elements as deleted but don't actually remove them until they surface at the root. This keeps the amortized cost at O(log n) per operation.

## Caution

**Getting the heap directions backwards.** The lower half uses a **max-heap** and the upper half uses a **min-heap**. If you swap these, the roots are the wrong boundary elements and your median will be wrong. Remember: you want the **largest** of the small numbers and the **smallest** of the large numbers.

**Negation bugs with the MaxHeap wrapper.** When using the "negate values" trick, be careful with zero — negative zero equals zero in JavaScript, so this isn't a problem. But in C, if you're using integer types, make sure negation doesn't overflow (`-INT_MIN` is undefined behavior).

**Rebalancing in the wrong direction.** If the lower heap has 4 elements and the upper has 2, you need to move from lower to upper — not the other way around. Always check which heap is too large.

**Floating-point median.** When the total count is even, the median is the average of two integers. In C, make sure you use floating-point division (`/ 2.0`), not integer division (`/ 2`), or you'll truncate the result.

**Empty heap peeks.** Before calling `findMedian()`, make sure at least one number has been added. Peeking at an empty heap is undefined behavior in C and returns `undefined` in JavaScript.

## Tips

**When to use two heaps.** Any time you need to track a "middle" value or split data into two halves dynamically, think two heaps. Variations include:
- Maximize the cost difference between two groups
- Balance load between two servers
- Track the 25th and 75th percentiles (use four heaps!)

**Space complexity.** Both heaps together store all n elements, so space is O(n). There's no duplication — each element lives in exactly one heap.

**Comparison with a balanced BST.** A self-balancing BST (like an AVL tree from Phase 13) can also find the median in O(log n) by maintaining subtree sizes. But a BST is much more complex to implement. The two-heap approach is simpler and equally efficient for the median-finding use case.

**For interviews,** practice writing the MedianFinder class from scratch in under 10 minutes. The code is short (about 30 lines excluding the heap class), but the logic is subtle. Make sure you can explain the invariant clearly: "the max-heap holds the smaller half, the min-heap holds the larger half, and the max-heap is either the same size or one element larger."

**Connection to order statistics.** The median is the element of rank n/2. The two-heap approach generalizes: by adjusting the size ratio, you can track any fixed percentile. For example, to track the 90th percentile, keep 90% of elements in the lower heap and 10% in the upper heap.

## Practice Exercises

1. **Percentile Tracker.** Modify the `MedianFinder` class to track an arbitrary percentile instead of the median. The constructor takes a value `p` between 0 and 1 (e.g., 0.75 for the 75th percentile). The lower max-heap should hold approximately `p * n` elements. Test with the stream `[10, 20, 30, 40, 50, 60, 70, 80, 90, 100]` and `p = 0.25` — the 25th percentile after all insertions should be near 25. Implement in both JavaScript and C99.

2. **IPO — Maximize Capital.** You are given `n` projects, each with a `profit[i]` and a `capital[i]` (minimum capital required to start it). You start with capital `w` and can complete at most `k` projects. After completing a project, your capital increases by its profit. Maximize your final capital. Use a min-heap sorted by capital requirement and a max-heap sorted by profit. At each step, move all affordable projects (capital[i] <= w) from the min-heap to the max-heap, then pick the most profitable. Test with `k=2, w=0, profits=[1,2,3], capital=[0,1,1]` (expected: 4). Implement in JavaScript.

3. **Sliding Window Median (with lazy deletion).** Implement a proper O(n log n) sliding window median using two heaps with lazy deletion. Maintain a hash map of elements that have been logically removed but not yet physically popped. When an element leaves the window, mark it as deleted. When peeking or popping, skip deleted elements at the root. Test with `nums=[1,3,-1,-3,5,3,6,7]`, window size 3 (expected medians: `[1,-1,-1,3,5,6]`). Implement in JavaScript.
