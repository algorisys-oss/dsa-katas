---
id: arrays-vs-linked-lists
phase: 6
phase_title: Linked Lists
sequence: 5
title: Arrays vs Linked Lists — The Real Tradeoffs
hints:
  - The theoretical complexity comparison doesn't tell the whole story — cache behavior matters enormously in practice
  - Choose based on your dominant operation — frequent random access favors arrays, frequent insert/delete favors linked lists
---

## Description

You've now implemented arrays (Phase 02) and three types of linked lists. Time for the honest comparison. The textbook answer — "arrays for access, linked lists for insertion" — is a simplification. Reality is more nuanced.

### The complexity comparison

| Operation | Array | Singly LL | Doubly LL |
|-----------|-------|-----------|-----------|
| Access by index | **O(1)** | O(n) | O(n) |
| Search (unsorted) | O(n) | O(n) | O(n) |
| Search (sorted) | **O(log n)** | O(n) | O(n) |
| Insert at front | O(n) | **O(1)** | **O(1)** |
| Insert at end | **O(1)*** | O(n)** | **O(1)** |
| Insert at middle | O(n) | O(n)*** | O(n)*** |
| Delete from front | O(n) | **O(1)** | **O(1)** |
| Delete from end | **O(1)** | O(n) | **O(1)** |
| Delete from middle | O(n) | O(n) | O(n)*** |
| Memory per element | data only | data + 1 ptr | data + 2 ptrs |
| Memory layout | contiguous | scattered | scattered |

\* Amortized O(1) with dynamic array
\** O(1) with tail pointer
\*** O(1) for the actual rewiring, but O(n) to find the position

### The hidden factor: cache performance

Modern CPUs don't access memory one byte at a time. They load entire **cache lines** (typically 64 bytes) from RAM into fast cache. When you access `arr[5]`, the CPU also loads `arr[6]`, `arr[7]`, etc. into cache — they're adjacent in memory. This is called **spatial locality**.

```
Array (cache-friendly):
Memory: [a₀][a₁][a₂][a₃][a₄][a₅][a₆][a₇]
         └──── one cache line ────────────┘
         Accessing a₀ preloads a₁ through a₇ for free!

Linked list (cache-unfriendly):
Memory: ...[node₃]......[node₁]...[node₅]......[node₂]...
         Nodes are scattered — every access is a potential cache miss
```

A cache miss costs 100-300× more time than a cache hit. This means arrays can be faster even when they do more theoretical "work."

## JavaScript Implementation

```javascript
// arrays-vs-linked-lists.js

class Node {
    constructor(data) {
        this.data = data;
        this.next = null;
    }
}

function buildLinkedList(n) {
    const head = new Node(0);
    let current = head;
    for (let i = 1; i < n; i++) {
        current.next = new Node(i);
        current = current.next;
    }
    return head;
}

// === SEQUENTIAL ACCESS ===

console.log("=== Sequential access (traversal) ===");
for (const n of [1000, 10000, 100000]) {
    // Array
    const arr = [];
    for (let i = 0; i < n; i++) arr.push(i);

    let start = performance.now();
    let sum = 0;
    for (let i = 0; i < n; i++) sum += arr[i];
    const arrTime = (performance.now() - start).toFixed(3);

    // Linked list
    const head = buildLinkedList(n);

    start = performance.now();
    sum = 0;
    let current = head;
    while (current !== null) {
        sum += current.data;
        current = current.next;
    }
    const llTime = (performance.now() - start).toFixed(3);

    console.log(`n=${String(n).padStart(6)}: array=${arrTime}ms, linked list=${llTime}ms`);
}

// === RANDOM ACCESS ===

console.log("\n=== Random access (get element at index) ===");
for (const n of [1000, 10000]) {
    const arr = [];
    for (let i = 0; i < n; i++) arr.push(i);
    const head = buildLinkedList(n);

    // Access 1000 random indices
    const indices = [];
    for (let i = 0; i < 1000; i++) indices.push(Math.floor(Math.random() * n));

    // Array: O(1) per access
    let start = performance.now();
    let total = 0;
    for (const idx of indices) total += arr[idx];
    const arrTime = (performance.now() - start).toFixed(3);

    // Linked list: O(n) per access
    start = performance.now();
    total = 0;
    for (const idx of indices) {
        let current = head;
        for (let i = 0; i < idx; i++) current = current.next;
        total += current.data;
    }
    const llTime = (performance.now() - start).toFixed(3);

    console.log(`n=${String(n).padStart(5)}, 1000 lookups: array=${arrTime}ms, LL=${llTime}ms`);
}

// === INSERT AT FRONT ===

console.log("\n=== Insert at front (1000 insertions) ===");
for (const n of [1000, 5000, 10000]) {
    // Array: shift everything right — O(n) per insertion
    const arr = [];
    for (let i = 0; i < n; i++) arr.push(i);

    let start = performance.now();
    for (let i = 0; i < 1000; i++) arr.unshift(-i);
    const arrTime = (performance.now() - start).toFixed(3);

    // Linked list: just update head — O(1) per insertion
    let head = buildLinkedList(n);

    start = performance.now();
    for (let i = 0; i < 1000; i++) {
        const newNode = new Node(-i);
        newNode.next = head;
        head = newNode;
    }
    const llTime = (performance.now() - start).toFixed(3);

    console.log(`n=${String(n).padStart(5)}: array=${arrTime}ms, LL=${llTime}ms`);
}
// Linked list wins dramatically — no shifting needed

// === DELETE FROM FRONT ===

console.log("\n=== Delete from front (1000 deletions) ===");
for (const n of [5000, 10000, 50000]) {
    const arr = [];
    for (let i = 0; i < n; i++) arr.push(i);

    let start = performance.now();
    for (let i = 0; i < 1000; i++) arr.shift();
    const arrTime = (performance.now() - start).toFixed(3);

    let head = buildLinkedList(n);

    start = performance.now();
    for (let i = 0; i < 1000; i++) head = head.next;
    const llTime = (performance.now() - start).toFixed(3);

    console.log(`n=${String(n).padStart(5)}: array=${arrTime}ms, LL=${llTime}ms`);
}

// === INSERT AT END ===

console.log("\n=== Insert at end (10000 insertions) ===");
// Array: amortized O(1)
let start = performance.now();
const arrEnd = [];
for (let i = 0; i < 10000; i++) arrEnd.push(i);
const arrEndTime = (performance.now() - start).toFixed(3);

// Linked list with tail pointer: O(1)
start = performance.now();
let llHead = null;
let llTail = null;
for (let i = 0; i < 10000; i++) {
    const newNode = new Node(i);
    if (llTail === null) {
        llHead = newNode;
        llTail = newNode;
    } else {
        llTail.next = newNode;
        llTail = newNode;
    }
}
const llEndTime = (performance.now() - start).toFixed(3);

console.log(`10000 push/append: array=${arrEndTime}ms, LL (with tail)=${llEndTime}ms`);

// === MEMORY COMPARISON ===

console.log("\n=== Memory overhead (approximate) ===");
console.log("Storing 1000 integers:");
console.log("  Array:      ~8,000 bytes (8 bytes per JS number)");
console.log("  Singly LL:  ~24,000 bytes (data + next ptr + object overhead)");
console.log("  Doubly LL:  ~32,000 bytes (data + next + prev + object overhead)");
console.log("Linked lists use 3-4× more memory than arrays for simple values.");
console.log("");
console.log("Storing 1000 large objects (500 bytes each):");
console.log("  Array:      ~500,000 bytes (references to objects)");
console.log("  Singly LL:  ~516,000 bytes (references + node overhead)");
console.log("  The overhead becomes negligible for large elements.");

// === DECISION GUIDE ===

console.log("\n=== When to use which ===");
console.log("");
console.log("USE ARRAYS when:");
console.log("  ✓ You need random access (by index)");
console.log("  ✓ You need binary search (sorted data)");
console.log("  ✓ You iterate sequentially (cache-friendly)");
console.log("  ✓ Memory is tight (no pointer overhead)");
console.log("  ✓ You mostly add/remove at the end (push/pop)");
console.log("  ✓ Your data size is known or bounded");
console.log("");
console.log("USE LINKED LISTS when:");
console.log("  ✓ You frequently insert/delete at the front");
console.log("  ✓ You frequently insert/delete in the middle (with node reference)");
console.log("  ✓ You need O(1) guaranteed insertion (no amortized resizing)");
console.log("  ✓ You're implementing stacks, queues, or deques (Phase 07)");
console.log("  ✓ You need to merge/split lists efficiently");
console.log("  ✓ Data size is highly variable and unpredictable");
console.log("");
console.log("IN PRACTICE:");
console.log("  Arrays win ~90% of the time.");
console.log("  Linked lists are essential for specific data structures");
console.log("  (stacks, queues, LRU caches, hash table chaining).");
```

## C99 Implementation

```c
/* arrays-vs-linked-lists.c */
/* Compile: gcc -std=c99 -Wall -O2 arrays-vs-linked-lists.c -o arrays-vs-linked-lists */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

typedef struct Node {
    int data;
    struct Node *next;
} Node;

Node *buildList(int n) {
    Node *head = malloc(sizeof(Node));
    head->data = 0;
    head->next = NULL;
    Node *current = head;
    for (int i = 1; i < n; i++) {
        current->next = malloc(sizeof(Node));
        current->next->data = i;
        current->next->next = NULL;
        current = current->next;
    }
    return head;
}

void freeList(Node *head) {
    while (head) {
        Node *next = head->next;
        free(head);
        head = next;
    }
}

double timeMs(clock_t start) {
    return (double)(clock() - start) / CLOCKS_PER_SEC * 1000;
}

int main(void) {
    srand(42);

    /* Sequential access */
    printf("=== Sequential access (sum all elements) ===\n");
    int seqSizes[] = {1000, 10000, 100000, 1000000};
    for (int s = 0; s < 4; s++) {
        int n = seqSizes[s];

        /* Array */
        int *arr = malloc(n * sizeof(int));
        for (int i = 0; i < n; i++) arr[i] = i;

        clock_t start = clock();
        long sum = 0;
        for (int i = 0; i < n; i++) sum += arr[i];
        double arrMs = timeMs(start);

        /* Linked list */
        Node *head = buildList(n);

        start = clock();
        sum = 0;
        Node *current = head;
        while (current) {
            sum += current->data;
            current = current->next;
        }
        double llMs = timeMs(start);

        printf("n=%7d: array=%.3fms, LL=%.3fms, ratio=%.1fx\n",
               n, arrMs, llMs, llMs / (arrMs > 0 ? arrMs : 0.001));

        free(arr);
        freeList(head);
    }

    /* Random access */
    printf("\n=== Random access (1000 lookups) ===\n");
    int randSizes[] = {1000, 10000, 100000};
    for (int s = 0; s < 3; s++) {
        int n = randSizes[s];

        int *arr = malloc(n * sizeof(int));
        for (int i = 0; i < n; i++) arr[i] = i;
        Node *head = buildList(n);

        int indices[1000];
        for (int i = 0; i < 1000; i++) indices[i] = rand() % n;

        /* Array */
        clock_t start = clock();
        long total = 0;
        for (int i = 0; i < 1000; i++) total += arr[indices[i]];
        double arrMs = timeMs(start);

        /* Linked list */
        start = clock();
        total = 0;
        for (int i = 0; i < 1000; i++) {
            Node *c = head;
            for (int j = 0; j < indices[i]; j++) c = c->next;
            total += c->data;
        }
        double llMs = timeMs(start);

        printf("n=%6d: array=%.3fms, LL=%.3fms\n", n, arrMs, llMs);

        free(arr);
        freeList(head);
    }

    /* Insert at front */
    printf("\n=== Insert at front (1000 insertions into n-element collection) ===\n");
    int insSizes[] = {1000, 5000, 10000};
    for (int s = 0; s < 3; s++) {
        int n = insSizes[s];

        /* Array: memmove to shift */
        int *arr = malloc((n + 1000) * sizeof(int));
        for (int i = 0; i < n; i++) arr[i] = i;
        int arrLen = n;

        clock_t start = clock();
        for (int i = 0; i < 1000; i++) {
            memmove(arr + 1, arr, arrLen * sizeof(int));
            arr[0] = -i;
            arrLen++;
        }
        double arrMs = timeMs(start);

        /* Linked list */
        Node *head = buildList(n);

        start = clock();
        for (int i = 0; i < 1000; i++) {
            Node *newNode = malloc(sizeof(Node));
            newNode->data = -i;
            newNode->next = head;
            head = newNode;
        }
        double llMs = timeMs(start);

        printf("n=%5d: array=%.3fms, LL=%.3fms\n", n, arrMs, llMs);

        free(arr);
        freeList(head);
    }

    /* Memory comparison */
    printf("\n=== Memory per element ===\n");
    printf("int array element: %zu bytes\n", sizeof(int));
    printf("LL node (singly):  %zu bytes (int + pointer)\n", sizeof(Node));
    printf("Overhead per node: %zu bytes (%.0f%% extra)\n",
           sizeof(Node) - sizeof(int),
           (double)(sizeof(Node) - sizeof(int)) / sizeof(int) * 100);

    printf("\nFor 10000 ints:\n");
    printf("  Array: %zu bytes\n", 10000 * sizeof(int));
    printf("  LL:    %zu bytes\n", 10000 * sizeof(Node));

    /* Cache line demonstration */
    printf("\n=== Why arrays are faster: cache lines ===\n");
    printf("Cache line size: typically 64 bytes\n");
    printf("ints per cache line: %zu\n", 64 / sizeof(int));
    printf("When array reads arr[0], arr[1]..arr[%zu] are already in cache\n",
           64 / sizeof(int) - 1);
    printf("When LL reads node->data, the next node is likely NOT in cache\n");
    printf("Cache miss penalty: ~100 CPU cycles vs ~4 for a cache hit\n");

    /* Decision guide */
    printf("\n=== Summary ===\n");
    printf("Arrays:       fast traversal, fast random access, cache-friendly\n");
    printf("Linked lists: fast insert/delete at known positions, no resizing\n");
    printf("In practice:  arrays win most benchmarks due to cache effects\n");
    printf("Linked lists shine in: stacks, queues, LRU caches, hash chains\n");

    return 0;
}
```

## Explanation

### The cache effect is massive

In theory, traversing an array and a linked list both do O(n) work. In practice, the array can be 5-50× faster for large n because of cache behavior.

When the CPU loads `arr[0]` from RAM, it loads an entire cache line (64 bytes = 16 ints). The next 15 accesses (`arr[1]` through `arr[15]`) hit the cache — nearly free. With a linked list, each node might be in a different cache line, causing a cache miss for every single access.

```
Array traversal:    1 cache miss per 16 elements
Linked list:        up to 1 cache miss per element
Difference:         up to 16× just from cache behavior
```

This is why database systems, game engines, and high-performance code overwhelmingly prefer arrays and array-like structures.

### When linked lists genuinely win

**1. Frequent insert/delete at the front:** Arrays need O(n) shifting; linked lists need O(1) pointer updates. For a queue that processes millions of events, this matters.

**2. When you have a node reference:** If you're holding a reference to a specific node and need to delete it or insert next to it, a doubly linked list does this in O(1). An array would need to find the element first.

**3. As building blocks for other structures:** Hash tables use linked lists for chaining (Phase 09). LRU caches combine a hash map with a doubly linked list (Phase 24). Stacks and queues (Phase 07) are naturally implemented with linked lists.

**4. When worst-case matters:** Dynamic arrays occasionally resize (copying everything). If you need guaranteed O(1) insertion without any occasional O(n) spike, linked lists deliver.

### The practical reality

In most real programs:
- Arrays (or dynamic arrays like `std::vector`, `ArrayList`, JS arrays) are the default
- Linked lists are used within specific data structures
- You rarely implement linked lists from scratch — they're inside other abstractions

But understanding linked lists is essential because:
- They teach pointer manipulation, which is fundamental to CS
- Many interview questions test linked list understanding
- They're the backbone of stacks, queues, and hash table chaining
- Trees and graphs are generalizations of linked lists

### The sorted data asymmetry

Arrays support binary search — O(log n) to find an element in sorted data. Linked lists don't support random access, so binary search is impossible. Sorted linked lists can only be searched linearly — O(n).

This makes arrays vastly better for sorted data: searching 1 million sorted elements takes ~20 comparisons in an array vs 500,000 average in a linked list.

## Caution

**"So linked lists are useless?"** No. They're specialized. You wouldn't use a screwdriver to hammer a nail, but that doesn't make screwdrivers useless. Linked lists are the right tool for specific jobs.

**"My benchmark shows arrays are always faster."** For simple element storage, yes. But the benchmark changes when you add frequent front-insertion, deletion by reference, or need guaranteed worst-case O(1) operations.

**"Should I always use arrays in interviews?"** Know both. Many interview questions specifically test linked list skills. But in system design, arrays/hash maps are usually the right choice.

## Tips

- **Default to arrays.** Switch to linked lists only when you have a specific reason (frequent front-insert, need O(1) guaranteed, building a specific data structure).
- **The cache lesson applies beyond arrays vs linked lists.** Any time you have a choice between contiguous and scattered memory layout, contiguous usually wins for traversal.
- **For the canvas visualization:** show the memory layout difference — array elements packed together, linked list nodes scattered. Animate cache line loading.
- This completes Phase 06! Next: Phase 07 — Stacks and Queues, where linked lists become the implementation backbone.

## Practice Exercises

**Exercise 1 — Empirical comparison**
Write a benchmark that tests array vs linked list for: (a) building a collection of n elements by appending, (b) summing all elements, (c) inserting 100 elements at the front, (d) inserting 100 elements at random positions. Run for n=100, 1000, 10000, 100000. Which data structure wins each test? Implement in both languages.

**Exercise 2 — Sorted operations**
Build a sorted array and a sorted linked list, each with 10000 elements. Compare: (a) search time for a random target (binary search vs linear), (b) insert time for a new element while maintaining sorted order. For which n does the linked list's O(1) insert (after finding position) overcome the array's O(log n) search advantage? Implement in both languages.

**Exercise 3 — Hybrid approach**
Implement an "unrolled linked list" — a linked list where each node contains a small array of elements (e.g., 16 elements per node) instead of a single element. This combines array cache-friendliness with linked list insert flexibility. Implement insert, delete, search, and traversal. Compare traversal speed against a regular linked list and a regular array for n=10000. Implement in both languages.
