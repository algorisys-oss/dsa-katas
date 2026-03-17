---
id: top-k-elements
phase: 29
phase_title: Heap Patterns
sequence: 1
title: "Top K Elements — Heaps and Quickselect"
hints:
  - To find the k largest elements, keep a min-heap of size k — the smallest of the k largest sits at the root, so anything bigger replaces it
  - Quickselect is the selection analog of quicksort — partition around a pivot, then only recurse into the side that contains the kth element
  - For top-k-frequent problems, first count frequencies with a hash map, then treat the frequency as the value you feed into the heap
---

## Description

You already know how heaps work from Phase 12 — a complete binary tree stored in an array where the root is always the minimum (min-heap) or maximum (max-heap). Now we put that knowledge to work on one of the most common interview patterns: **finding the k largest or k smallest elements** from a collection.

### The core insight

Suppose you have a million numbers and you want the 10 largest. Sorting the whole array costs O(n log n), but you only care about 10 items. That's wasteful.

Instead, keep a **min-heap of size k**. Walk through the array one element at a time. If the heap has fewer than k elements, push the element in. If the heap already has k elements and the new element is larger than the root (the smallest of the k largest), pop the root and push the new element. When you're done, the heap contains exactly the k largest elements.

```
Array: [3, 7, 1, 9, 4, 6, 8, 2]     k = 3

Step through with a min-heap of size 3:

  Push 3  → heap: [3]
  Push 7  → heap: [3, 7]
  Push 1  → heap: [1, 7, 3]           (size = k = 3)
  See 9   → 9 > root(1), pop 1, push 9 → heap: [3, 7, 9]
  See 4   → 4 > root(3), pop 3, push 4 → heap: [4, 7, 9]
  See 6   → 6 > root(4), pop 4, push 6 → heap: [6, 7, 9]
  See 8   → 8 > root(6), pop 6, push 8 → heap: [7, 8, 9]
  See 2   → 2 < root(7), skip

Result: [7, 8, 9] — the 3 largest elements!
```

Why a **min-heap** for the **largest** elements? Because the root of a min-heap is the smallest value in the heap. It acts as a gatekeeper — anything smaller than the root isn't in the top k. This is the key trick.

### Quickselect — the O(n) alternative

There's another approach borrowed from quicksort. **Quickselect** partitions the array around a pivot, just like quicksort, but only recurses into one side — the side containing the kth position. On average this is O(n), though worst case is O(n²). We'll implement both approaches below.

### Classic problems using this pattern

- **Kth Largest Element in an Array** (LeetCode 215): Return the single kth largest element.
- **Top K Frequent Elements** (LeetCode 347): Count frequencies, then find the k most frequent.
- **K Closest Points to Origin** (LeetCode 973): Use distance as the comparison key.

## Pseudocode

### Top K Largest via Min-Heap

```
FUNCTION topKLargest(array, k)
    heap ← new MinHeap()

    FOR i ← 0 TO length(array) - 1
        IF heap.size() < k
            heap.push(array[i])
        ELSE IF array[i] > heap.peek()
            heap.pop()
            heap.push(array[i])

    RETURN heap.toArray()
```

### Kth Largest via Quickselect

```
FUNCTION kthLargest(array, k)
    target ← length(array) - k       // index in sorted order
    RETURN quickselect(array, 0, length(array) - 1, target)

FUNCTION quickselect(array, lo, hi, target)
    pivotIndex ← partition(array, lo, hi)

    IF pivotIndex = target
        RETURN array[pivotIndex]
    ELSE IF pivotIndex < target
        RETURN quickselect(array, pivotIndex + 1, hi, target)
    ELSE
        RETURN quickselect(array, lo, pivotIndex - 1, target)

FUNCTION partition(array, lo, hi)
    pivot ← array[hi]
    i ← lo
    FOR j ← lo TO hi - 1
        IF array[j] ≤ pivot
            swap(array[i], array[j])
            i ← i + 1
    swap(array[i], array[hi])
    RETURN i
```

### Top K Frequent Elements

```
FUNCTION topKFrequent(array, k)
    freq ← new HashMap()
    FOR EACH element IN array
        freq[element] ← freq[element] + 1    // count occurrences

    heap ← new MinHeap(compareByFrequency)

    FOR EACH (element, count) IN freq
        IF heap.size() < k
            heap.push( {element, count} )
        ELSE IF count > heap.peek().count
            heap.pop()
            heap.push( {element, count} )

    RETURN elements from heap
```

## JavaScript Implementation

```javascript
// === MinHeap class (reused throughout Phase 29) ===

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

  toArray() { return [...this.data]; }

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

// === 1. Top K Largest Elements ===

function topKLargest(arr, k) {
  const heap = new MinHeap();
  for (const num of arr) {
    if (heap.size() < k) {
      heap.push(num);
    } else if (num > heap.peek()) {
      heap.pop();
      heap.push(num);
    }
  }
  return heap.toArray().sort((a, b) => b - a);
}

console.log("Top 3 largest:", topKLargest([3, 7, 1, 9, 4, 6, 8, 2], 3));
// Expected output: Top 3 largest: [ 9, 8, 7 ]

// === 2. Kth Largest Element (Quickselect) ===

function kthLargest(arr, k) {
  const nums = [...arr]; // don't mutate original
  const target = nums.length - k;
  return quickselect(nums, 0, nums.length - 1, target);
}

function quickselect(arr, lo, hi, target) {
  if (lo === hi) return arr[lo];

  const pivotIndex = partition(arr, lo, hi);
  if (pivotIndex === target) return arr[pivotIndex];
  if (pivotIndex < target) return quickselect(arr, pivotIndex + 1, hi, target);
  return quickselect(arr, lo, pivotIndex - 1, target);
}

function partition(arr, lo, hi) {
  const pivot = arr[hi];
  let i = lo;
  for (let j = lo; j < hi; j++) {
    if (arr[j] <= pivot) {
      [arr[i], arr[j]] = [arr[j], arr[i]];
      i++;
    }
  }
  [arr[i], arr[hi]] = [arr[hi], arr[i]];
  return i;
}

console.log("2nd largest:", kthLargest([3, 7, 1, 9, 4, 6, 8, 2], 2));
// Expected output: 2nd largest: 8

// === 3. Top K Frequent Elements ===

function topKFrequent(arr, k) {
  const freq = new Map();
  for (const num of arr) {
    freq.set(num, (freq.get(num) || 0) + 1);
  }

  // Min-heap ordered by frequency
  const heap = new MinHeap((a, b) => a.count - b.count);

  for (const [num, count] of freq) {
    if (heap.size() < k) {
      heap.push({ num, count });
    } else if (count > heap.peek().count) {
      heap.pop();
      heap.push({ num, count });
    }
  }

  return heap.toArray().map(item => item.num).sort((a, b) => {
    return freq.get(b) - freq.get(a);
  });
}

console.log("Top 2 frequent:", topKFrequent([1,1,1,2,2,3], 2));
// Expected output: Top 2 frequent: [ 1, 2 ]

// === 4. K Closest Points to Origin ===

function kClosest(points, k) {
  // Max-heap by distance — keep the k smallest distances
  const dist = (p) => p[0] * p[0] + p[1] * p[1];
  // Use a max-heap: we want to kick out the farthest of our k closest
  const heap = new MinHeap((a, b) => dist(b) - dist(a)); // reversed = max-heap

  for (const p of points) {
    if (heap.size() < k) {
      heap.push(p);
    } else if (dist(p) < dist(heap.peek())) {
      heap.pop();
      heap.push(p);
    }
  }

  return heap.toArray();
}

console.log("2 closest to origin:",
  kClosest([[1,3],[-2,2],[5,8],[0,1]], 2));
// Expected output: 2 closest to origin: [ [ -2, 2 ], [ 0, 1 ] ]
```

## C99 Implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* ============================================
   Min-Heap (stores integers)
   ============================================ */

typedef struct {
    int *data;
    int size;
    int capacity;
} MinHeap;

MinHeap *heap_create(int capacity) {
    MinHeap *h = malloc(sizeof(MinHeap));
    h->data = malloc(sizeof(int) * capacity);
    h->size = 0;
    h->capacity = capacity;
    return h;
}

void heap_free(MinHeap *h) {
    free(h->data);
    free(h);
}

void swap(int *a, int *b) {
    int tmp = *a;
    *a = *b;
    *b = tmp;
}

void heap_bubble_up(MinHeap *h, int i) {
    while (i > 0) {
        int parent = (i - 1) / 2;
        if (h->data[i] < h->data[parent]) {
            swap(&h->data[i], &h->data[parent]);
            i = parent;
        } else break;
    }
}

void heap_sink_down(MinHeap *h, int i) {
    while (1) {
        int smallest = i;
        int left = 2 * i + 1;
        int right = 2 * i + 2;
        if (left < h->size && h->data[left] < h->data[smallest])
            smallest = left;
        if (right < h->size && h->data[right] < h->data[smallest])
            smallest = right;
        if (smallest != i) {
            swap(&h->data[i], &h->data[smallest]);
            i = smallest;
        } else break;
    }
}

void heap_push(MinHeap *h, int val) {
    h->data[h->size] = val;
    heap_bubble_up(h, h->size);
    h->size++;
}

int heap_peek(MinHeap *h) {
    return h->data[0];
}

int heap_pop(MinHeap *h) {
    int top = h->data[0];
    h->size--;
    h->data[0] = h->data[h->size];
    heap_sink_down(h, 0);
    return top;
}

/* ============================================
   Top K Largest via Min-Heap
   ============================================ */

void top_k_largest(int *arr, int n, int k, int *result) {
    MinHeap *h = heap_create(k + 1);

    for (int i = 0; i < n; i++) {
        if (h->size < k) {
            heap_push(h, arr[i]);
        } else if (arr[i] > heap_peek(h)) {
            heap_pop(h);
            heap_push(h, arr[i]);
        }
    }

    /* Extract elements from heap into result */
    int count = h->size;
    for (int i = count - 1; i >= 0; i--) {
        result[i] = heap_pop(h);
    }

    heap_free(h);
}

/* ============================================
   Quickselect — Kth Largest
   ============================================ */

int partition(int *arr, int lo, int hi) {
    int pivot = arr[hi];
    int i = lo;
    for (int j = lo; j < hi; j++) {
        if (arr[j] <= pivot) {
            swap(&arr[i], &arr[j]);
            i++;
        }
    }
    swap(&arr[i], &arr[hi]);
    return i;
}

int quickselect(int *arr, int lo, int hi, int target) {
    if (lo == hi) return arr[lo];

    int pivot_idx = partition(arr, lo, hi);
    if (pivot_idx == target)       return arr[pivot_idx];
    else if (pivot_idx < target)   return quickselect(arr, pivot_idx + 1, hi, target);
    else                           return quickselect(arr, lo, pivot_idx - 1, target);
}

int kth_largest(int *arr, int n, int k) {
    /* Work on a copy so we don't mutate the original */
    int *copy = malloc(sizeof(int) * n);
    memcpy(copy, arr, sizeof(int) * n);

    int target = n - k;
    int result = quickselect(copy, 0, n - 1, target);

    free(copy);
    return result;
}

/* ============================================
   Top K Frequent Elements
   ============================================ */

typedef struct {
    int element;
    int count;
} FreqEntry;

/* Min-heap ordered by count */
typedef struct {
    FreqEntry *data;
    int size;
    int capacity;
} FreqHeap;

FreqHeap *fheap_create(int capacity) {
    FreqHeap *h = malloc(sizeof(FreqHeap));
    h->data = malloc(sizeof(FreqEntry) * capacity);
    h->size = 0;
    h->capacity = capacity;
    return h;
}

void fheap_free(FreqHeap *h) {
    free(h->data);
    free(h);
}

void fheap_swap(FreqEntry *a, FreqEntry *b) {
    FreqEntry tmp = *a;
    *a = *b;
    *b = tmp;
}

void fheap_bubble_up(FreqHeap *h, int i) {
    while (i > 0) {
        int parent = (i - 1) / 2;
        if (h->data[i].count < h->data[parent].count) {
            fheap_swap(&h->data[i], &h->data[parent]);
            i = parent;
        } else break;
    }
}

void fheap_sink_down(FreqHeap *h, int i) {
    while (1) {
        int smallest = i;
        int left = 2 * i + 1, right = 2 * i + 2;
        if (left < h->size && h->data[left].count < h->data[smallest].count)
            smallest = left;
        if (right < h->size && h->data[right].count < h->data[smallest].count)
            smallest = right;
        if (smallest != i) {
            fheap_swap(&h->data[i], &h->data[smallest]);
            i = smallest;
        } else break;
    }
}

void fheap_push(FreqHeap *h, int elem, int count) {
    h->data[h->size].element = elem;
    h->data[h->size].count = count;
    fheap_bubble_up(h, h->size);
    h->size++;
}

FreqEntry fheap_peek(FreqHeap *h) {
    return h->data[0];
}

FreqEntry fheap_pop(FreqHeap *h) {
    FreqEntry top = h->data[0];
    h->size--;
    h->data[0] = h->data[h->size];
    fheap_sink_down(h, 0);
    return top;
}

void top_k_frequent(int *arr, int n, int k) {
    /* Step 1: Count frequencies using a simple approach
       (for production code, use a hash table) */
    int *sorted = malloc(sizeof(int) * n);
    memcpy(sorted, arr, sizeof(int) * n);

    /* Simple sort to group equal elements */
    for (int i = 0; i < n - 1; i++)
        for (int j = i + 1; j < n; j++)
            if (sorted[i] > sorted[j])
                swap(&sorted[i], &sorted[j]);

    /* Count distinct elements and their frequencies */
    FreqHeap *h = fheap_create(k + 1);
    int i = 0;
    while (i < n) {
        int val = sorted[i];
        int count = 0;
        while (i < n && sorted[i] == val) { count++; i++; }

        if (h->size < k) {
            fheap_push(h, val, count);
        } else if (count > fheap_peek(h).count) {
            fheap_pop(h);
            fheap_push(h, val, count);
        }
    }

    printf("Top %d frequent: [", k);
    int total = h->size;
    int *results = malloc(sizeof(int) * total);
    for (int j = total - 1; j >= 0; j--) {
        results[j] = fheap_pop(h).element;
    }
    for (int j = 0; j < total; j++) {
        printf("%d%s", results[j], j < total - 1 ? ", " : "");
    }
    printf("]\n");

    free(results);
    free(sorted);
    fheap_free(h);
}

/* ============================================
   Main
   ============================================ */

int main(void) {
    /* Top K Largest */
    int arr1[] = {3, 7, 1, 9, 4, 6, 8, 2};
    int n1 = sizeof(arr1) / sizeof(arr1[0]);
    int k1 = 3;
    int result1[3];

    top_k_largest(arr1, n1, k1, result1);
    printf("Top %d largest: [", k1);
    for (int i = 0; i < k1; i++)
        printf("%d%s", result1[i], i < k1 - 1 ? ", " : "");
    printf("]\n");
    /* Expected output: Top 3 largest: [7, 8, 9] */

    /* Kth Largest via Quickselect */
    int arr2[] = {3, 7, 1, 9, 4, 6, 8, 2};
    int n2 = sizeof(arr2) / sizeof(arr2[0]);
    printf("2nd largest: %d\n", kth_largest(arr2, n2, 2));
    /* Expected output: 2nd largest: 8 */

    /* Top K Frequent */
    int arr3[] = {1, 1, 1, 2, 2, 3};
    int n3 = sizeof(arr3) / sizeof(arr3[0]);
    top_k_frequent(arr3, n3, 2);
    /* Expected output: Top 2 frequent: [1, 2] */

    return 0;
}
```

## Explanation

### Why a min-heap of size k works

Think of the heap as a VIP room with exactly k seats. The min-heap root is the "weakest" VIP — the one closest to getting kicked out. When a new candidate arrives:

- If the room isn't full, they walk right in.
- If the room is full and the candidate is stronger (larger) than the weakest VIP, the weakest gets removed and the candidate takes their place.
- If the candidate is weaker than even the weakest VIP, they don't get in.

After processing all n elements, the k survivors in the room are the k strongest. The time complexity is **O(n log k)** — each of the n elements might trigger a heap push/pop costing O(log k). Since k is typically much smaller than n, this beats O(n log n) sorting.

### Quickselect walkthrough

Let's trace quickselect on `[3, 7, 1, 9, 4, 6, 8, 2]` to find the 2nd largest (k=2, target index = 8-2 = 6):

1. Partition around pivot `2` (last element). After partition: `[1, 2, 7, 9, 4, 6, 8, 3]`, pivot at index 1.
2. Target 6 > 1, recurse right: `quickselect(arr, 2, 7, 6)`.
3. Partition around pivot `3`. After partition: `[..., 3, 9, 4, 6, 8, 7]`, pivot at index 2.
4. Target 6 > 2, recurse right again.
5. Eventually the pivot lands at index 6, and `arr[6] = 8`. That's our answer.

Average time: **O(n)**. Each recursion cuts the problem roughly in half, so total work is n + n/2 + n/4 + ... = O(2n) = O(n).

### Frequency counting + heap

For "Top K Frequent Elements," we separate the problem into two phases:

1. **Count** — Build a frequency map in O(n).
2. **Select** — Use the top-k pattern on the frequencies, treating each unique element's count as the comparison key.

The heap stores `{element, count}` pairs and compares by count. This runs in O(n + m log k) where m is the number of distinct elements.

## Caution

**Flipping min/max for the wrong direction.** The most common mistake is using a max-heap when you want the k largest. You need a **min-heap** so the root is the gatekeeper (the smallest of the large ones). If you use a max-heap, popping removes the largest element — the one you want to keep.

**Quickselect worst case.** If you always pick the worst possible pivot (e.g., the array is already sorted and you pick the last element), quickselect degrades to O(n²). In interviews, mention that randomizing the pivot choice gives expected O(n). In production, use the median-of-medians algorithm for guaranteed O(n), or just use the heap approach.

**Off-by-one in kth largest.** "Kth largest" means k=1 is the maximum. The target index in a sorted array is `n - k`, not `k - 1`. Confusing these gives you the kth smallest instead.

**Forgetting to copy the array before quickselect.** Quickselect mutates the array via partitioning. If you need the original order preserved, work on a copy.

**C99 memory leaks.** Every `malloc` needs a matching `free`. When the heap is done, free both the internal array and the struct itself.

## Tips

**Recognizing the pattern.** Any problem that says "find the k largest / smallest / most frequent / closest" is a candidate for this pattern. The moment you see "top k" or "kth," think heap.

**Choosing between heap and quickselect:**
- Heap: O(n log k), stable, works on streams (you can process elements as they arrive).
- Quickselect: O(n) average, but needs all elements upfront and mutates the array.

**For k closest points,** you don't need to take the square root of the distance. Since sqrt is monotonic, comparing squared distances gives the same ordering and avoids floating-point issues.

**This pattern extends naturally** to problems you'll see with priority queues in graph algorithms (Dijkstra's algorithm from Phase 15) and will combine with the k-way merge pattern in the next tutorial.

**In JavaScript interviews,** having a MinHeap class memorized is essential since JavaScript has no built-in priority queue. Keep this implementation handy — you'll reuse it many times.

## Practice Exercises

1. **Sort an Almost-Sorted Array.** You're given an array where each element is at most k positions away from its sorted position. Sort it in O(n log k) time using a min-heap of size k+1. For example, `[3, 1, 2, 5, 4, 7, 6]` with k=1 should become `[1, 2, 3, 4, 5, 6, 7]`. Implement in both JavaScript and C99.

2. **K Largest Elements in a Stream.** Design a class `KthLargest` that is initialized with an integer k and an array of integers. It has a method `add(val)` that adds a new value and returns the kth largest element in the stream so far. Use a min-heap of size k. Test it with: `KthLargest(3, [4, 5, 8, 2])`, then add 3 (returns 4), add 5 (returns 5), add 10 (returns 5), add 9 (returns 8).

3. **Top K Frequent Words.** Given a list of words, return the k most frequent words. If two words have the same frequency, the one that comes first alphabetically should come first. Use a min-heap with a custom comparator. Test with `["the", "day", "is", "sunny", "the", "the", "sunny", "is", "is"]` and k=2 (expected: `["is", "the"]` since "is" appears 3 times and "the" appears 3 times, but "is" < "the" alphabetically).
