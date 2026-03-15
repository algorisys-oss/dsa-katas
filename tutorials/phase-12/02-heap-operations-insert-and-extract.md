---
id: heap-operations-insert-and-extract
phase: 12
phase_title: Heaps and Priority Queues
sequence: 2
title: Heap Operations — Insert and Extract
hints:
  - Insert adds to the end of the array (maintaining completeness) then "bubbles up" to restore the heap property — swap with parent while smaller (min-heap)
  - Extract removes the root, moves the last element to the root, then "bubbles down" — swap with the smaller child until the heap property is restored
---

## Description

A heap supports two core operations:
- **Insert:** Add a new element while maintaining the heap property
- **Extract:** Remove the root (min or max) while maintaining the heap property

Both operations run in O(log n) time because they work along a single root-to-leaf path, and the height of a complete binary tree is always ⌊log₂ n⌋.

### Insert — bubble up (sift up)

To insert a value:
1. Add it at the **end** of the array (next available position in the complete tree)
2. **Bubble up:** compare with parent, swap if the heap property is violated, repeat until it's in the right place

```
Insert 2 into min-heap [1, 3, 5, 7, 4, 8]:

Step 1: Add at end     [1, 3, 5, 7, 4, 8, 2]
                              1
                             / \
                            3   5
                           / \ / \
                          7  4 8  2 ← added here

Step 2: Bubble up       2 < 5 (parent) → swap
                              1
                             / \
                            3   2
                           / \ / \
                          7  4 8  5

Step 3: Bubble up       2 > 1 (parent) → stop!
                        [1, 3, 2, 7, 4, 8, 5]
```

### Extract min — bubble down (sift down)

To extract the minimum (root):
1. Save the root value (that's what we return)
2. Move the **last** element to the root (maintaining completeness)
3. **Bubble down:** compare with children, swap with the smaller child if violated, repeat

```
Extract min from [1, 3, 2, 7, 4, 8, 5]:

Step 1: Save root=1, move last to root
                        [5, 3, 2, 7, 4, 8]
                              5 ← was last element
                             / \
                            3   2
                           / \ /
                          7  4 8

Step 2: Bubble down     5 > min(3, 2)=2 → swap with 2
                              2
                             / \
                            3   5
                           / \ /
                          7  4 8

Step 3: Bubble down     5 > min(8)=8? No, 5 < 8 → stop!
                        [2, 3, 5, 7, 4, 8]

Return 1.
```

### Peek

Just return `arr[0]` — O(1). The root is always the min (or max).

## Pseudocode

### Insert (min-heap)

```
FUNCTION insert(heap, value)
    APPEND value to heap
    SET i ← length(heap) - 1

    // Bubble up
    WHILE i > 0 AND heap[i] < heap[parent(i)]
        SWAP heap[i] AND heap[parent(i)]
        SET i ← parent(i)
```

### Extract min

```
FUNCTION extractMin(heap)
    IF heap IS empty
        ERROR "heap is empty"
    SET min ← heap[0]
    SET heap[0] ← heap[last]
    REMOVE last element from heap

    // Bubble down
    SET i ← 0
    WHILE true
        SET smallest ← i
        SET left ← leftChild(i)
        SET right ← rightChild(i)
        IF left < size AND heap[left] < heap[smallest]
            SET smallest ← left
        IF right < size AND heap[right] < heap[smallest]
            SET smallest ← right
        IF smallest = i
            BREAK        // heap property restored
        SWAP heap[i] AND heap[smallest]
        SET i ← smallest

    RETURN min
```

## JavaScript Implementation

```javascript
// heap-operations.js

class MinHeap {
    constructor() {
        this.data = [];
    }

    // Index helpers
    parent(i) { return Math.floor((i - 1) / 2); }
    left(i) { return 2 * i + 1; }
    right(i) { return 2 * i + 2; }

    size() { return this.data.length; }
    isEmpty() { return this.data.length === 0; }
    peek() { return this.data[0]; }

    // === INSERT ===
    insert(value) {
        this.data.push(value);      // add at end
        this.bubbleUp(this.data.length - 1);
    }

    bubbleUp(i) {
        while (i > 0 && this.data[i] < this.data[this.parent(i)]) {
            const p = this.parent(i);
            [this.data[i], this.data[p]] = [this.data[p], this.data[i]];
            i = p;
        }
    }

    // === EXTRACT MIN ===
    extractMin() {
        if (this.isEmpty()) throw new Error("Heap is empty");
        const min = this.data[0];
        const last = this.data.pop();
        if (!this.isEmpty()) {
            this.data[0] = last;
            this.bubbleDown(0);
        }
        return min;
    }

    bubbleDown(i) {
        while (true) {
            let smallest = i;
            const l = this.left(i);
            const r = this.right(i);

            if (l < this.size() && this.data[l] < this.data[smallest]) {
                smallest = l;
            }
            if (r < this.size() && this.data[r] < this.data[smallest]) {
                smallest = r;
            }

            if (smallest === i) break;

            [this.data[i], this.data[smallest]] = [this.data[smallest], this.data[i]];
            i = smallest;
        }
    }

    printLevels() {
        let i = 0, level = 0;
        while (i < this.data.length) {
            const count = Math.min(1 << level, this.data.length - i);
            console.log(`  Level ${level}: [${this.data.slice(i, i + count)}]`);
            i += count;
            level++;
        }
    }
}

// === MAX HEAP ===

class MaxHeap {
    constructor() {
        this.data = [];
    }

    parent(i) { return Math.floor((i - 1) / 2); }
    left(i) { return 2 * i + 1; }
    right(i) { return 2 * i + 2; }
    size() { return this.data.length; }
    isEmpty() { return this.data.length === 0; }
    peek() { return this.data[0]; }

    insert(value) {
        this.data.push(value);
        let i = this.data.length - 1;
        while (i > 0 && this.data[i] > this.data[this.parent(i)]) {
            const p = this.parent(i);
            [this.data[i], this.data[p]] = [this.data[p], this.data[i]];
            i = p;
        }
    }

    extractMax() {
        if (this.isEmpty()) throw new Error("Heap is empty");
        const max = this.data[0];
        const last = this.data.pop();
        if (!this.isEmpty()) {
            this.data[0] = last;
            let i = 0;
            while (true) {
                let largest = i;
                const l = this.left(i);
                const r = this.right(i);
                if (l < this.size() && this.data[l] > this.data[largest]) largest = l;
                if (r < this.size() && this.data[r] > this.data[largest]) largest = r;
                if (largest === i) break;
                [this.data[i], this.data[largest]] = [this.data[largest], this.data[i]];
                i = largest;
            }
        }
        return max;
    }
}

// === DEMO 1: Insert step by step ===

console.log("=== Min-Heap Insert ===");
const heap = new MinHeap();
const values = [8, 5, 3, 1, 7, 2, 4, 6];

for (const v of values) {
    heap.insert(v);
    console.log(`  insert(${v}): [${heap.data}]`);
}
console.log("\nFinal heap:");
heap.printLevels();

// === DEMO 2: Insert trace ===

console.log("\n=== Insert trace: inserting 0 ===");
function insertTrace(heap, value) {
    heap.data.push(value);
    let i = heap.data.length - 1;
    console.log(`  Added ${value} at index ${i}: [${heap.data}]`);

    while (i > 0 && heap.data[i] < heap.data[heap.parent(i)]) {
        const p = heap.parent(i);
        console.log(`  ${heap.data[i]} < ${heap.data[p]} (parent) → swap indices ${i} and ${p}`);
        [heap.data[i], heap.data[p]] = [heap.data[p], heap.data[i]];
        console.log(`  [${heap.data}]`);
        i = p;
    }
    if (i === 0) console.log(`  Reached root — done!`);
    else console.log(`  ${heap.data[i]} ≥ ${heap.data[heap.parent(i)]} (parent) — done!`);
}
insertTrace(heap, 0);

// === DEMO 3: Extract min step by step ===

console.log("\n=== Extract Min ===");
const extractHeap = new MinHeap();
for (const v of [3, 5, 8, 10, 7, 12, 9]) extractHeap.insert(v);
console.log(`Heap: [${extractHeap.data}]`);

while (!extractHeap.isEmpty()) {
    const min = extractHeap.extractMin();
    console.log(`  extractMin() = ${min}, remaining: [${extractHeap.data}]`);
}
console.log("  (Elements come out in sorted order!)");

// === DEMO 4: Extract trace ===

console.log("\n=== Extract trace ===");
const traceHeap = new MinHeap();
for (const v of [1, 3, 5, 7, 4, 8, 6]) traceHeap.insert(v);

function extractTrace(heap) {
    const min = heap.data[0];
    const last = heap.data.pop();
    console.log(`  Root = ${min}, move last (${last}) to root`);

    if (heap.isEmpty()) return min;
    heap.data[0] = last;
    console.log(`  [${heap.data}]`);

    let i = 0;
    while (true) {
        let smallest = i;
        const l = heap.left(i);
        const r = heap.right(i);
        if (l < heap.size() && heap.data[l] < heap.data[smallest]) smallest = l;
        if (r < heap.size() && heap.data[r] < heap.data[smallest]) smallest = r;

        if (smallest === i) {
            console.log(`  ${heap.data[i]} ≤ both children — done!`);
            break;
        }

        console.log(`  ${heap.data[i]} > ${heap.data[smallest]} (child at ${smallest}) → swap`);
        [heap.data[i], heap.data[smallest]] = [heap.data[smallest], heap.data[i]];
        console.log(`  [${heap.data}]`);
        i = smallest;
    }
    return min;
}
console.log(`Heap: [${traceHeap.data}]`);
extractTrace(traceHeap);

// === DEMO 5: Max-Heap ===

console.log("\n=== Max-Heap ===");
const maxH = new MaxHeap();
for (const v of [3, 7, 1, 9, 4, 8, 2]) maxH.insert(v);
console.log(`Max-heap: [${maxH.data}]`);
while (!maxH.isEmpty()) {
    console.log(`  extractMax() = ${maxH.extractMax()}`);
}

// === DEMO 6: Priority queue simulation ===

console.log("\n=== Priority Queue: Hospital ER ===");
const er = new MinHeap();  // lower number = higher priority (more urgent)

console.log("Patients arrive:");
const patients = [
    [3, "broken arm"], [1, "cardiac arrest"], [4, "headache"],
    [2, "deep cut"], [5, "mild fever"], [1, "stroke"],
];
for (const [priority, condition] of patients) {
    er.insert(priority);
    console.log(`  Arrived: ${condition} (priority ${priority})`);
}

console.log("\nTreatment order:");
const conditions = ["cardiac arrest", "stroke", "deep cut", "broken arm", "headache", "mild fever"];
let idx = 0;
while (!er.isEmpty()) {
    const p = er.extractMin();
    console.log(`  Treating priority ${p}: ${conditions[idx++]}`);
}

// Expected output:
// Step-by-step insertions showing array changes
// Extract min returns elements in sorted order
// Bubble up/down traces
// Max-heap extraction in descending order
// Priority queue treating most urgent first
```

## C99 Implementation

```c
/* heap-operations.c */
/* Compile: gcc -std=c99 -Wall heap-operations.c -o heap-operations */

#include <stdio.h>
#include <stdlib.h>

#define MAX_HEAP_SIZE 256

typedef struct {
    int data[MAX_HEAP_SIZE];
    int size;
} MinHeap;

void heapInit(MinHeap *h) { h->size = 0; }
int heapParent(int i) { return (i - 1) / 2; }
int heapLeft(int i) { return 2 * i + 1; }
int heapRight(int i) { return 2 * i + 2; }
int heapIsEmpty(MinHeap *h) { return h->size == 0; }
int heapPeek(MinHeap *h) { return h->data[0]; }

void swap(int *a, int *b) { int t = *a; *a = *b; *b = t; }

void printHeap(MinHeap *h) {
    printf("[");
    for (int i = 0; i < h->size; i++) {
        printf("%d%s", h->data[i], i < h->size - 1 ? ", " : "");
    }
    printf("]");
}

/* === INSERT === */

void heapInsert(MinHeap *h, int value) {
    h->data[h->size] = value;
    int i = h->size;
    h->size++;

    /* Bubble up */
    while (i > 0 && h->data[i] < h->data[heapParent(i)]) {
        swap(&h->data[i], &h->data[heapParent(i)]);
        i = heapParent(i);
    }
}

/* === EXTRACT MIN === */

int heapExtractMin(MinHeap *h) {
    int min = h->data[0];
    h->size--;
    h->data[0] = h->data[h->size];

    /* Bubble down */
    int i = 0;
    while (1) {
        int smallest = i;
        int l = heapLeft(i);
        int r = heapRight(i);

        if (l < h->size && h->data[l] < h->data[smallest]) smallest = l;
        if (r < h->size && h->data[r] < h->data[smallest]) smallest = r;

        if (smallest == i) break;
        swap(&h->data[i], &h->data[smallest]);
        i = smallest;
    }
    return min;
}

void printLevels(MinHeap *h) {
    int i = 0, level = 0;
    while (i < h->size) {
        int count = 1 << level;
        if (i + count > h->size) count = h->size - i;
        printf("  Level %d: [", level);
        for (int j = 0; j < count; j++) {
            printf("%d%s", h->data[i + j], j < count - 1 ? ", " : "");
        }
        printf("]\n");
        i += count;
        level++;
    }
}

int main(void) {
    MinHeap heap;
    heapInit(&heap);

    /* === Insert step by step === */
    printf("=== Min-Heap Insert ===\n");
    int values[] = {8, 5, 3, 1, 7, 2, 4, 6};
    for (int i = 0; i < 8; i++) {
        heapInsert(&heap, values[i]);
        printf("  insert(%d): ", values[i]);
        printHeap(&heap);
        printf("\n");
    }
    printf("\nFinal heap:\n");
    printLevels(&heap);

    /* === Extract min === */
    printf("\n=== Extract Min (sorted output) ===\n");
    MinHeap h2;
    heapInit(&h2);
    int vals2[] = {3, 5, 8, 10, 7, 12, 9};
    for (int i = 0; i < 7; i++) heapInsert(&h2, vals2[i]);
    printf("Heap: ");
    printHeap(&h2);
    printf("\n");

    while (!heapIsEmpty(&h2)) {
        int min = heapExtractMin(&h2);
        printf("  extractMin() = %d, remaining: ", min);
        printHeap(&h2);
        printf("\n");
    }

    /* === Insert trace === */
    printf("\n=== Insert trace: inserting 0 ===\n");
    MinHeap h3;
    heapInit(&h3);
    int vals3[] = {1, 3, 5, 7, 4, 8, 6};
    for (int i = 0; i < 7; i++) heapInsert(&h3, vals3[i]);

    printf("Before: ");
    printHeap(&h3);
    printf("\n");

    /* Manual traced insert */
    h3.data[h3.size] = 0;
    int idx = h3.size;
    h3.size++;
    printf("  Added 0 at index %d: ", idx);
    printHeap(&h3);
    printf("\n");

    while (idx > 0 && h3.data[idx] < h3.data[heapParent(idx)]) {
        int p = heapParent(idx);
        printf("  %d < %d (parent at %d) -> swap\n",
               h3.data[idx], h3.data[p], p);
        swap(&h3.data[idx], &h3.data[p]);
        printf("  ");
        printHeap(&h3);
        printf("\n");
        idx = p;
    }
    printf("  Done! 0 is now at root\n");

    /* === Priority queue === */
    printf("\n=== Priority Queue: Hospital ER ===\n");
    MinHeap er;
    heapInit(&er);

    int priorities[] = {3, 1, 4, 2, 5, 1};
    const char *conditions[] = {"broken arm", "cardiac arrest", "headache",
                                "deep cut", "mild fever", "stroke"};

    printf("Patients arrive:\n");
    for (int i = 0; i < 6; i++) {
        heapInsert(&er, priorities[i]);
        printf("  %s (priority %d)\n", conditions[i], priorities[i]);
    }

    printf("\nTreatment order (lowest priority number = most urgent):\n");
    while (!heapIsEmpty(&er)) {
        printf("  Treating priority %d\n", heapExtractMin(&er));
    }

    return 0;
}

/* Expected output:
   Step-by-step insertions
   Extract min produces sorted order
   Insert trace showing bubble up
   Priority queue ordering
*/
```

## Explanation

### Bubble up — why it works

After inserting at the end, the new element might be smaller than its parent (violating min-heap). We fix this by swapping with the parent repeatedly:

```
Insert 2 into [1, 5, 3, 7, 6, 8]:

[1, 5, 3, 7, 6, 8, 2]     2 at index 6, parent = (6-1)/2 = 2
                            2 < 3 (parent) → swap

[1, 5, 2, 7, 6, 8, 3]     2 at index 2, parent = (2-1)/2 = 0
                            2 > 1 (parent) → stop

Swaps: 1. Only touched 2 elements on the path to root.
```

The maximum number of swaps is the height of the tree = ⌊log₂ n⌋ = O(log n).

### Bubble down — why we swap with the smaller child

When bubbling down, we must choose which child to swap with. We pick the **smaller** child (in a min-heap) because:

```
      10          Swap with left (3):       Swap with right (5):
     /  \              3                         5
    3    5            / \                        / \
                    10   5                      3   10

If we swap with 5, the result has 5 as parent of 3 → 5 > 3 → violation!
Swapping with the smaller child (3) guarantees no violation between siblings.
```

### Why extractMin gives sorted output

Repeatedly extracting the minimum produces elements in sorted order. Each extraction returns the current minimum and restructures the heap to bring the next smallest to the root:

```
Extract 1 → [3, 4, 5, 7, 6, 8]
Extract 3 → [4, 6, 5, 7, 8]
Extract 4 → [5, 6, 8, 7]
Extract 5 → [6, 7, 8]
Extract 6 → [7, 8]
Extract 7 → [8]
Extract 8 → []

Output: 1, 3, 4, 5, 6, 7, 8 — sorted!
```

This is actually the basis of **heap sort**, which we'll implement in tutorial 04.

## Caution

**"Bubble up should compare with both children."** No — bubble up only compares with the parent. It's moving upward. Bubble down compares with children. Don't mix them up.

**"I can use bubble down for insert."** No. After inserting at the end, the new element is at the bottom. It needs to move UP (toward the root), not down. Bubble down is only for extractMin, where the misplaced element is at the root.

**"ExtractMin should remove the minimum and leave the rest."** You must replace the root with the last element first. Directly removing the root would leave a gap — the tree wouldn't be complete anymore.

**"The heap property means the array is sorted."** The heap `[1, 5, 2, 7, 6, 8, 3]` is a valid min-heap but NOT sorted. Only the root-to-leaf paths are partially ordered.

## Tips

- **Insert is O(log n) worst case, but O(1) average case.** Most insertions only bubble up a few levels. The expected number of swaps for a random insert is about 1.6.
- **ExtractMin is always O(log n)** — the root must bubble all the way down in the worst case.
- **In JavaScript, there's no built-in heap.** You'll need to implement your own or use a library. In Python, use `heapq`. In Java, use `PriorityQueue`. In C++, use `priority_queue`.
- **For the canvas visualization:** show the array and tree side by side. Animate bubble up with the inserted element rising through the tree. For extract, show the last element dropping to the root and sinking down.
- Next: building a heap from an unsorted array in O(n) — faster than inserting one by one.

## Practice Exercises

**Exercise 1 — Max-heap full implementation**
Implement a MaxHeap class with insert, extractMax, and peek. Build it from `[4, 1, 7, 3, 8, 5, 2, 9, 6]`. Extract all elements and verify they come out in descending order. Implement in both languages.

**Exercise 2 — Decrease key**
Implement `decreaseKey(heap, index, newValue)` for a min-heap: change the value at `index` to `newValue` (which must be smaller), then bubble up to restore the heap property. This operation is critical for Dijkstra's algorithm. Test: build heap `[3, 5, 8, 10, 7]`, decrease index 3 (value 10) to 1, verify heap is valid. Implement in both languages.

**Exercise 3 — Merge two heaps**
Given two min-heaps, merge them into one min-heap. The naive approach: insert all elements of heap2 into heap1 (O(m log(n+m))). The better approach: concatenate arrays and build a new heap (O(n+m) using heapify from next tutorial). Implement the naive approach now. Implement in both languages.
