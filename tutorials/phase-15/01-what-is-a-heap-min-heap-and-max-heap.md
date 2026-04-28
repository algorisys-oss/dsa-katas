---
id: what-is-a-heap-min-max
phase: 15
phase_title: Heaps and Priority Queues
sequence: 1
title: What Is a Heap — Min-Heap and Max-Heap
hints:
  - A heap is a complete binary tree where every parent is smaller (min-heap) or larger (max-heap) than its children — this guarantees the root is always the extreme value
  - Heaps are stored as arrays using the level-order layout from Phase 13 — no pointers needed, just index math
---

## Description

Imagine a hospital emergency room. Patients don't wait in FIFO order — the most critical patient gets treated first, regardless of arrival time. You need a data structure that always gives you the highest-priority element instantly. That's a **priority queue**, and the most efficient way to implement one is a **heap**.

### The heap property

A **heap** is a complete binary tree satisfying the **heap property**:

- **Min-heap:** Every parent is ≤ its children. The root is the minimum.
- **Max-heap:** Every parent is ≥ its children. The root is the maximum.

```
Min-heap:              Max-heap:
      1                     9
     / \                   / \
    3   5                 7   8
   / \ /                 / \ /
  7  4 8                3  4 5

Root = minimum (1)     Root = maximum (9)
```

Notice: there's no left-right ordering like a BST. Node 3 is left of 5 in the min-heap, but we don't require left < right. We only require parent ≤ children. This is a weaker property than BST ordering, which makes heaps simpler to maintain.

### Why complete?

A heap is always a **complete** binary tree — every level is full except possibly the last, which is filled left to right. This guarantees:

- Height is always ⌊log₂ n⌋ — no degenerate cases
- Can be stored in an array with no wasted space
- No pointers needed — just index arithmetic

```
Array:  [1, 3, 5, 7, 4, 8]
Index:   0  1  2  3  4  5

Tree:       1         For index i:
           / \          Left child:  2i + 1
          3   5         Right child: 2i + 2
         / \ /          Parent:      ⌊(i-1)/2⌋
        7  4 8
```

### Heap vs BST

| Feature | Heap | BST |
|---------|------|-----|
| Find min/max | O(1) — just the root | O(log n) — leftmost/rightmost |
| Insert | O(log n) | O(log n) |
| Delete min/max | O(log n) | O(log n) |
| Search arbitrary | O(n) — no ordering | O(log n) — BST property |
| Sorted traversal | O(n log n) | O(n) |
| Implementation | Array | Pointers |

Heaps are specialized: they're the best for "give me the extreme value." BSTs are general-purpose for any key lookup.

### Priority queue

A **priority queue** is an abstract data type with these operations:
- `insert(element, priority)` — add an element
- `extractMin()` / `extractMax()` — remove and return the highest-priority element
- `peek()` — see the highest-priority element without removing it

A heap is the standard implementation. Other options (sorted array, unsorted array, BST) are all worse in at least one operation.

## Pseudocode

```
// Heap stored as array, 0-indexed

FUNCTION parent(i)
    RETURN (i - 1) / 2

FUNCTION leftChild(i)
    RETURN 2 * i + 1

FUNCTION rightChild(i)
    RETURN 2 * i + 2

FUNCTION isMinHeap(array, size, i)
    IF i ≥ size
        RETURN true
    SET left ← leftChild(i)
    SET right ← rightChild(i)
    IF left < size AND array[left] < array[i]
        RETURN false
    IF right < size AND array[right] < array[i]
        RETURN false
    RETURN isMinHeap(array, size, left)
        AND isMinHeap(array, size, right)
```

## JavaScript Implementation

```javascript
// heap-intro.js

// === HEAP INDEX FUNCTIONS ===

function parent(i) { return Math.floor((i - 1) / 2); }
function leftChild(i) { return 2 * i + 1; }
function rightChild(i) { return 2 * i + 2; }

// === CHECK HEAP PROPERTY ===

function isMinHeap(arr) {
    for (let i = 0; i < arr.length; i++) {
        const left = leftChild(i);
        const right = rightChild(i);
        if (left < arr.length && arr[left] < arr[i]) return false;
        if (right < arr.length && arr[right] < arr[i]) return false;
    }
    return true;
}

function isMaxHeap(arr) {
    for (let i = 0; i < arr.length; i++) {
        const left = leftChild(i);
        const right = rightChild(i);
        if (left < arr.length && arr[left] > arr[i]) return false;
        if (right < arr.length && arr[right] > arr[i]) return false;
    }
    return true;
}

// === VISUALIZE HEAP AS TREE ===

function printHeapTree(arr) {
    if (arr.length === 0) { console.log("  (empty)"); return; }
    // Level by level
    let level = 0;
    let i = 0;
    while (i < arr.length) {
        const count = Math.min(Math.pow(2, level), arr.length - i);
        const indent = " ".repeat(Math.pow(2, Math.floor(Math.log2(arr.length)) - level + 1));
        const spacing = " ".repeat(Math.pow(2, Math.floor(Math.log2(arr.length)) - level + 2));
        let line = indent;
        for (let j = 0; j < count; j++) {
            line += String(arr[i + j]).padStart(3) + spacing;
        }
        console.log(line);
        i += count;
        level++;
    }
}

// Simple level-by-level display
function printHeapLevels(arr) {
    let i = 0;
    let level = 0;
    while (i < arr.length) {
        const count = Math.min(1 << level, arr.length - i);
        const values = arr.slice(i, i + count);
        console.log(`  Level ${level}: [${values}]`);
        i += count;
        level++;
    }
}

// === DEMO 1: Min-heap and max-heap ===

console.log("=== Min-Heap ===");
const minHeap = [1, 3, 5, 7, 4, 8, 6];
console.log(`Array: [${minHeap}]`);
printHeapLevels(minHeap);
console.log(`Is min-heap: ${isMinHeap(minHeap)}`);
console.log(`Root (minimum): ${minHeap[0]}`);

console.log("\n=== Max-Heap ===");
const maxHeap = [9, 7, 8, 3, 4, 5, 2];
console.log(`Array: [${maxHeap}]`);
printHeapLevels(maxHeap);
console.log(`Is max-heap: ${isMaxHeap(maxHeap)}`);
console.log(`Root (maximum): ${maxHeap[0]}`);

// === DEMO 2: Index relationships ===

console.log("\n=== Index relationships ===");
const heap = [10, 20, 30, 40, 50, 60, 70];
console.log(`Heap: [${heap}]`);
for (let i = 0; i < heap.length; i++) {
    const l = leftChild(i);
    const r = rightChild(i);
    const p = parent(i);
    console.log(`  [${i}]=${heap[i]}: parent=${i > 0 ? `[${p}]=${heap[p]}` : "none"}, ` +
                `left=${l < heap.length ? `[${l}]=${heap[l]}` : "none"}, ` +
                `right=${r < heap.length ? `[${r}]=${heap[r]}` : "none"}`);
}

// === DEMO 3: What's NOT a heap ===

console.log("\n=== What's NOT a heap ===");

const notHeap1 = [1, 5, 3, 7, 2];
console.log(`[${notHeap1}]:`);
printHeapLevels(notHeap1);
console.log(`  Is min-heap: ${isMinHeap(notHeap1)}`);
console.log(`  Problem: parent 5 > child 2 at indices 1 and 4`);

const notHeap2 = [9, 7, 8, 10, 4];
console.log(`\n[${notHeap2}]:`);
printHeapLevels(notHeap2);
console.log(`  Is max-heap: ${isMaxHeap(notHeap2)}`);
console.log(`  Problem: parent 7 < child 10 at indices 1 and 3`);

// === DEMO 4: Heap vs BST ===

console.log("\n=== Heap vs BST — different guarantees ===");
console.log("Min-heap [1, 3, 5, 7, 4, 8]:");
console.log("  ✓ Root is minimum (1)");
console.log("  ✓ Every parent ≤ children");
console.log("  ✗ No left-right ordering (3 is left of 5, but could be swapped)");
console.log("");
console.log("BST [4, 2, 6, 1, 3, 5, 7]:");
console.log("  ✗ Root is NOT min or max (it's 4)");
console.log("  ✓ Left subtree < parent < right subtree");
console.log("  ✓ Inorder gives sorted output");

// === DEMO 5: Priority queue concept ===

console.log("\n=== Priority queue use cases ===");
console.log("Hospital ER:     priority = severity (cardiac arrest > broken finger)");
console.log("OS scheduler:    priority = process importance (system > background)");
console.log("Dijkstra's:      priority = shortest distance found so far");
console.log("Huffman coding:  priority = character frequency (lowest first)");
console.log("Event simulation: priority = event timestamp (earliest first)");

// === DEMO 6: Why not other structures? ===

console.log("\n=== Priority queue implementations ===");
console.log("Structure        Insert      ExtractMin  Peek");
console.log("Unsorted array   O(1)        O(n)        O(n)    ← slow extract");
console.log("Sorted array     O(n)        O(1)        O(1)    ← slow insert");
console.log("BST (balanced)   O(log n)    O(log n)    O(log n)");
console.log("Binary heap      O(log n)    O(log n)    O(1)    ← best overall");

// Expected output:
// Min-heap with root 1, max-heap with root 9
// Index relationships showing parent/child connections
// Invalid heaps detected
// Heap vs BST comparison
// Priority queue implementation comparison table
```

## C99 Implementation

```c
/* heap-intro.c */
/* Compile: gcc -std=c99 -Wall heap-intro.c -o heap-intro */

#include <stdio.h>

int parent(int i) { return (i - 1) / 2; }
int leftChild(int i) { return 2 * i + 1; }
int rightChild(int i) { return 2 * i + 2; }

int isMinHeap(int arr[], int size) {
    for (int i = 0; i < size; i++) {
        int left = leftChild(i);
        int right = rightChild(i);
        if (left < size && arr[left] < arr[i]) return 0;
        if (right < size && arr[right] < arr[i]) return 0;
    }
    return 1;
}

int isMaxHeap(int arr[], int size) {
    for (int i = 0; i < size; i++) {
        int left = leftChild(i);
        int right = rightChild(i);
        if (left < size && arr[left] > arr[i]) return 0;
        if (right < size && arr[right] > arr[i]) return 0;
    }
    return 1;
}

void printArray(int arr[], int size) {
    printf("[");
    for (int i = 0; i < size; i++) {
        printf("%d%s", arr[i], i < size - 1 ? ", " : "");
    }
    printf("]");
}

void printHeapLevels(int arr[], int size) {
    int i = 0, level = 0;
    while (i < size) {
        int count = 1 << level;  /* 2^level */
        if (i + count > size) count = size - i;
        printf("  Level %d: [", level);
        for (int j = 0; j < count; j++) {
            printf("%d%s", arr[i + j], j < count - 1 ? ", " : "");
        }
        printf("]\n");
        i += count;
        level++;
    }
}

int main(void) {
    /* === Min-heap === */
    printf("=== Min-Heap ===\n");
    int minH[] = {1, 3, 5, 7, 4, 8, 6};
    int minSize = 7;
    printf("Array: ");
    printArray(minH, minSize);
    printf("\n");
    printHeapLevels(minH, minSize);
    printf("Is min-heap: %s\n", isMinHeap(minH, minSize) ? "true" : "false");
    printf("Root (minimum): %d\n", minH[0]);

    /* === Max-heap === */
    printf("\n=== Max-Heap ===\n");
    int maxH[] = {9, 7, 8, 3, 4, 5, 2};
    int maxSize = 7;
    printf("Array: ");
    printArray(maxH, maxSize);
    printf("\n");
    printHeapLevels(maxH, maxSize);
    printf("Is max-heap: %s\n", isMaxHeap(maxH, maxSize) ? "true" : "false");
    printf("Root (maximum): %d\n", maxH[0]);

    /* === Index relationships === */
    printf("\n=== Index relationships ===\n");
    int heap[] = {10, 20, 30, 40, 50, 60, 70};
    int heapSize = 7;
    for (int i = 0; i < heapSize; i++) {
        int l = leftChild(i), r = rightChild(i), p = parent(i);
        printf("  [%d]=%d: parent=", i, heap[i]);
        if (i > 0) printf("[%d]=%d", p, heap[p]);
        else printf("none");
        printf(", left=");
        if (l < heapSize) printf("[%d]=%d", l, heap[l]);
        else printf("none");
        printf(", right=");
        if (r < heapSize) printf("[%d]=%d", r, heap[r]);
        else printf("none");
        printf("\n");
    }

    /* === Invalid heaps === */
    printf("\n=== What's NOT a heap ===\n");
    int bad1[] = {1, 5, 3, 7, 2};
    printf("Array: ");
    printArray(bad1, 5);
    printf("\n  Is min-heap: %s (parent 5 > child 2)\n",
           isMinHeap(bad1, 5) ? "true" : "false");

    /* === Comparison === */
    printf("\n=== Priority queue implementations ===\n");
    printf("Structure        Insert      ExtractMin  Peek\n");
    printf("Unsorted array   O(1)        O(n)        O(n)\n");
    printf("Sorted array     O(n)        O(1)        O(1)\n");
    printf("BST (balanced)   O(log n)    O(log n)    O(log n)\n");
    printf("Binary heap      O(log n)    O(log n)    O(1)  <- best\n");

    return 0;
}

/* Expected output:
   Min-heap root=1, max-heap root=9
   Index relationships
   Invalid heap detected
   Implementation comparison table
*/
```

## Explanation

### The heap property is weaker than BST

In a BST, you know exactly where every element is — go left for smaller, right for larger. In a heap, you only know the root is the extreme value. To find an arbitrary element, you might need to check every node — O(n).

```
BST:                    Min-heap:
    4                       1
   / \                     / \
  2   6                   3   5
 / \ / \                 / \ /
1  3 5  7               7  4 8

Find 5:                 Find 5:
  4→right→6→left→5       Must check every node
  3 comparisons           Could be anywhere
```

This is the trade-off: heaps sacrifice search capability for guaranteed O(1) access to the extreme value.

### Complete binary tree = array perfection

Because a heap is always complete, the array representation wastes no space:

```
Array: [1, 3, 5, 7, 4, 8]

Mapping:
  Index 0 → root
  Index 1, 2 → level 1
  Index 3, 4, 5 → level 2

No nulls, no gaps, no pointers.
Memory: exactly n integers.
```

Compare to a BST stored as pointers: each node needs data + left pointer + right pointer. On 64-bit systems, that's 8 + 8 + 8 = 24 bytes per node vs 4 bytes per integer in a heap array.

### Why min-heap and max-heap are separate

You can't have both min at the root and max at the root. You choose one based on your use case:

- **Min-heap:** Dijkstra's algorithm (process nearest vertex first), event scheduling (process earliest event first)
- **Max-heap:** finding the top-k largest elements, process scheduling (highest priority first)

To convert between them, negate all values: a max-heap of negated values acts as a min-heap.

## Caution

**"A heap is sorted."** No! Only the root-to-leaf paths are partially ordered (each parent ≤ children). The heap `[1, 3, 5, 7, 4, 8]` is not sorted — 4 comes after 7. Inorder traversal does NOT give sorted output.

**"I can search a heap in O(log n)."** No. Unlike BSTs, heaps don't have left-right ordering. Searching requires checking up to all n nodes — O(n).

**"Min-heap and max-heap have different implementations."** They're identical except for the comparison direction. Every `<` becomes `>` (or vice versa). Most implementations use a single heap class with a comparator parameter.

**"A heap is the same as a BST."** They're fundamentally different. BSTs maintain left < parent < right. Heaps maintain parent ≤ children (or ≥). Different invariants, different operations, different use cases.

## Tips

- **Python's `heapq` is a min-heap.** For a max-heap, negate values: `heapq.heappush(h, -value)`.
- **Java's `PriorityQueue` is a min-heap.** Pass `Collections.reverseOrder()` for a max-heap.
- **C++'s `priority_queue` is a max-heap** by default. Pass `greater<int>` for a min-heap.
- **For the canvas visualization:** show the array below the tree, with lines connecting array indices to tree nodes. Highlight the parent-child relationship at each index. Color root differently as the extreme value.
- Next: implementing insert and extract — the two fundamental heap operations using "bubble up" and "bubble down."

## Practice Exercises

**Exercise 1 — Identify valid heaps**
For each array, determine if it's a valid min-heap, max-heap, both, or neither: `[1, 2, 3, 4, 5]`, `[5, 4, 3, 2, 1]`, `[1, 1, 1, 1, 1]`, `[3, 5, 7, 8, 4, 9, 6]`, `[10, 5, 3, 2, 4]`. Write code to check all five. Implement in both languages.

**Exercise 2 — Kth smallest without extracting**
Given a min-heap as an array, find the 3rd smallest element WITHOUT modifying the heap. The answer is not simply arr[2] — think about which indices could hold the 3rd smallest. For heap `[1, 3, 5, 7, 4, 8, 6]`, the 3rd smallest is 4 (values in order: 1, 3, 4, ...). Use a helper min-heap to track candidates. Implement in both languages.

**Exercise 3 — Heap from tree check**
Build a complete binary tree from the array `[4, 8, 2, 9, 1, 5, 3]` (using the tree node structure from Phase 13). Write a function that checks if this tree satisfies the min-heap property by traversing with BFS. Convert it to an array and verify your array-based checker agrees. Implement in both languages.
