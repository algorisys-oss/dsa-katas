---
id: queue-implementation
phase: 10
phase_title: Stacks and Queues
sequence: 4
title: Queue Implementation — Array and Linked List
hints:
  - A circular array queue wraps around — when you reach the end of the array, continue from the beginning
  - A linked list queue uses head for dequeue and tail for enqueue — both O(1)
---

## Description

The naive array queue (using `shift()`) is O(n) for dequeue. Let's build proper O(1) implementations.

### Circular array queue

The problem with a linear array: dequeuing from the front leaves empty space that's never reused, or requires shifting everything.

The solution: treat the array as a **circle**. When the back index reaches the end, wrap it around to the beginning. Empty spaces left by dequeues are reused.

```
Linear (wasteful):
  [_, _, _, 4, 5, 6, 7]    front=3, 3 wasted slots

Circular (reuse):
  [8, 9, _, 4, 5, 6, 7]    front=3, back=1, slots 0-1 are reused
  Logical order: 4, 5, 6, 7, 8, 9
```

The wrap-around formula: `nextIndex = (currentIndex + 1) % capacity`

### Linked list queue

Use a singly linked list with both **head** and **tail** pointers:
- **Enqueue:** insert at tail — O(1)
- **Dequeue:** remove from head — O(1)

```
head                              tail
 │                                 │
 ▼                                 ▼
[3] → [7] → [1] → [9] → null

Dequeue: remove head (3), head moves to 7
Enqueue 5: tail.next = [5], tail moves to 5
```

## Pseudocode

### Circular array queue

```
STRUCTURE CircularQueue
    items[capacity]
    front ← 0
    back ← -1
    count ← 0

FUNCTION enqueue(queue, element)
    IF count = capacity
        ERROR "queue full" (or resize)
    SET back ← (back + 1) MOD capacity
    SET items[back] ← element
    SET count ← count + 1

FUNCTION dequeue(queue)
    IF count = 0
        ERROR "queue empty"
    SET element ← items[front]
    SET front ← (front + 1) MOD capacity
    SET count ← count - 1
    RETURN element
```

### Linked list queue

```
STRUCTURE LinkedQueue
    head ← null
    tail ← null

FUNCTION enqueue(queue, element)
    SET newNode ← NEW Node(element)
    IF tail ≠ null
        SET tail.next ← newNode
    SET tail ← newNode
    IF head = null
        SET head ← newNode

FUNCTION dequeue(queue)
    IF head = null
        ERROR "queue empty"
    SET element ← head.data
    SET head ← head.next
    IF head = null
        SET tail ← null        // queue is now empty
    RETURN element
```

## JavaScript Implementation

```javascript
// queue-implementations.js

// === CIRCULAR ARRAY QUEUE ===

class CircularQueue {
    constructor(capacity = 16) {
        this.items = new Array(capacity);
        this.capacity = capacity;
        this.front = 0;
        this.back = -1;
        this.count = 0;
    }

    enqueue(element) {
        if (this.count === this.capacity) {
            this._resize();
        }
        this.back = (this.back + 1) % this.capacity;
        this.items[this.back] = element;
        this.count++;
    }

    dequeue() {
        if (this.isEmpty()) return undefined;
        const element = this.items[this.front];
        this.items[this.front] = undefined;  // help GC
        this.front = (this.front + 1) % this.capacity;
        this.count--;
        return element;
    }

    peek() {
        if (this.isEmpty()) return undefined;
        return this.items[this.front];
    }

    isEmpty() {
        return this.count === 0;
    }

    size() {
        return this.count;
    }

    _resize() {
        const newCapacity = this.capacity * 2;
        const newItems = new Array(newCapacity);

        // Copy elements in logical order
        for (let i = 0; i < this.count; i++) {
            newItems[i] = this.items[(this.front + i) % this.capacity];
        }

        this.items = newItems;
        this.front = 0;
        this.back = this.count - 1;
        this.capacity = newCapacity;
    }

    print() {
        const elements = [];
        for (let i = 0; i < this.count; i++) {
            elements.push(this.items[(this.front + i) % this.capacity]);
        }
        console.log(`CircularQ: front ← [${elements.join(", ")}] ← back (cap: ${this.capacity})`);
    }

    // Debug view showing the actual array
    debug() {
        const display = this.items.map((v, i) => {
            const val = v !== undefined ? String(v) : "_";
            if (i === this.front && i === this.back && this.count > 0) return `[${val}]FB`;
            if (i === this.front && this.count > 0) return `[${val}]F`;
            if (i === this.back && this.count > 0) return `[${val}]B`;
            return val;
        });
        console.log(`  Internal: [${display.join(", ")}]`);
    }
}

// === LINKED LIST QUEUE ===

class QNode {
    constructor(data) {
        this.data = data;
        this.next = null;
    }
}

class LinkedQueue {
    constructor() {
        this.head = null;
        this.tail = null;
        this._size = 0;
    }

    enqueue(element) {
        const newNode = new QNode(element);
        if (this.tail !== null) {
            this.tail.next = newNode;
        }
        this.tail = newNode;
        if (this.head === null) {
            this.head = newNode;
        }
        this._size++;
    }

    dequeue() {
        if (this.isEmpty()) return undefined;
        const data = this.head.data;
        this.head = this.head.next;
        if (this.head === null) {
            this.tail = null;  // queue is empty
        }
        this._size--;
        return data;
    }

    peek() {
        if (this.isEmpty()) return undefined;
        return this.head.data;
    }

    isEmpty() {
        return this.head === null;
    }

    size() {
        return this._size;
    }

    print() {
        const elements = [];
        let current = this.head;
        while (current !== null) {
            elements.push(current.data);
            current = current.next;
        }
        console.log(`LinkedQ:   front ← [${elements.join(", ")}] ← back`);
    }
}

// === VERIFY IDENTICAL BEHAVIOR ===

function testQueue(name, queue) {
    console.log(`\n--- ${name} ---`);
    queue.enqueue(10);
    queue.enqueue(20);
    queue.enqueue(30);
    queue.print();

    console.log(`peek:    ${queue.peek()}`);      // 10
    console.log(`dequeue: ${queue.dequeue()}`);    // 10
    console.log(`dequeue: ${queue.dequeue()}`);    // 20
    queue.print();

    queue.enqueue(40);
    queue.enqueue(50);
    queue.print();

    console.log(`size: ${queue.size()}`);
    while (!queue.isEmpty()) {
        console.log(`  dequeue: ${queue.dequeue()}`);
    }
    console.log(`isEmpty: ${queue.isEmpty()}`);
}

console.log("=== Identical behavior ===");
testQueue("CircularQueue", new CircularQueue(4));
testQueue("LinkedQueue", new LinkedQueue());

// === CIRCULAR QUEUE: WRAP-AROUND VISUALIZATION ===

console.log("\n=== Circular queue wrap-around ===");
const cq = new CircularQueue(5);

cq.enqueue(1); cq.enqueue(2); cq.enqueue(3);
console.log("After enqueue 1, 2, 3:");
cq.debug();

cq.dequeue(); cq.dequeue();
console.log("After dequeue twice:");
cq.debug();

cq.enqueue(4); cq.enqueue(5); cq.enqueue(6);
console.log("After enqueue 4, 5, 6 (wraps around!):");
cq.debug();
cq.print();

// === PERFORMANCE COMPARISON ===

console.log("\n=== Performance comparison ===");

// Naive queue (shift-based) for comparison
class NaiveQueue {
    constructor() { this.items = []; }
    enqueue(x) { this.items.push(x); }
    dequeue() { return this.items.shift(); }  // O(n)!
    isEmpty() { return this.items.length === 0; }
}

function benchmark(name, QueueClass, n) {
    const q = typeof QueueClass === "function" ? new QueueClass() : QueueClass;

    const start = performance.now();
    for (let i = 0; i < n; i++) q.enqueue(i);
    for (let i = 0; i < n; i++) q.dequeue();
    const time = (performance.now() - start).toFixed(2);

    console.log(`  ${name.padEnd(15)} n=${String(n).padStart(6)}: ${time}ms`);
}

for (const n of [10000, 50000]) {
    benchmark("Naive (shift)", NaiveQueue, n);
    benchmark("Circular array", CircularQueue, n);
    benchmark("Linked list", LinkedQueue, n);
    console.log();
}

// === DYNAMIC RESIZING ===

console.log("=== Dynamic resizing ===");
const growing = new CircularQueue(2);
for (let i = 1; i <= 10; i++) {
    growing.enqueue(i);
    console.log(`  enqueue ${String(i).padStart(2)}: size=${growing.size()}, capacity=${growing.capacity}`);
}
// Watch capacity double: 2 → 4 → 8 → 16

// === DEQUE (DOUBLE-ENDED QUEUE) ===

console.log("\n=== Deque (bonus) ===");
class Deque {
    constructor() {
        this.items = [];
    }
    addFront(x) { this.items.unshift(x); }
    addBack(x) { this.items.push(x); }
    removeFront() { return this.items.shift(); }
    removeBack() { return this.items.pop(); }
    peekFront() { return this.items[0]; }
    peekBack() { return this.items[this.items.length - 1]; }
    isEmpty() { return this.items.length === 0; }
    size() { return this.items.length; }
    print() { console.log(`  Deque: [${this.items.join(", ")}]`); }
}

const dq = new Deque();
dq.addBack(1); dq.addBack(2); dq.addBack(3);
dq.print();                            // [1, 2, 3]
dq.addFront(0);
dq.print();                            // [0, 1, 2, 3]
console.log(`removeFront: ${dq.removeFront()}`);  // 0
console.log(`removeBack:  ${dq.removeBack()}`);   // 3
dq.print();                            // [1, 2]
console.log("A deque can act as both a stack AND a queue!");
```

## C99 Implementation

```c
/* queue-implementations.c */
/* Compile: gcc -std=c99 -Wall queue-implementations.c -o queue-implementations */

#include <stdio.h>
#include <stdlib.h>
#include <time.h>

/* === CIRCULAR ARRAY QUEUE === */

typedef struct {
    int *items;
    int front;
    int back;
    int count;
    int capacity;
} CircularQueue;

CircularQueue *createCircularQueue(int capacity) {
    CircularQueue *q = malloc(sizeof(CircularQueue));
    q->items = malloc(capacity * sizeof(int));
    q->front = 0;
    q->back = -1;
    q->count = 0;
    q->capacity = capacity;
    return q;
}

void circularResize(CircularQueue *q) {
    int newCap = q->capacity * 2;
    int *newItems = malloc(newCap * sizeof(int));

    for (int i = 0; i < q->count; i++) {
        newItems[i] = q->items[(q->front + i) % q->capacity];
    }

    free(q->items);
    q->items = newItems;
    q->front = 0;
    q->back = q->count - 1;
    q->capacity = newCap;
}

void circularEnqueue(CircularQueue *q, int element) {
    if (q->count == q->capacity) {
        circularResize(q);
    }
    q->back = (q->back + 1) % q->capacity;
    q->items[q->back] = element;
    q->count++;
}

int circularDequeue(CircularQueue *q) {
    if (q->count == 0) return -1;
    int element = q->items[q->front];
    q->front = (q->front + 1) % q->capacity;
    q->count--;
    return element;
}

int circularPeek(CircularQueue *q) {
    if (q->count == 0) return -1;
    return q->items[q->front];
}

int circularIsEmpty(CircularQueue *q) { return q->count == 0; }
int circularSize(CircularQueue *q) { return q->count; }

void circularPrint(CircularQueue *q) {
    printf("CircularQ: front <- [");
    for (int i = 0; i < q->count; i++) {
        printf("%d", q->items[(q->front + i) % q->capacity]);
        if (i < q->count - 1) printf(", ");
    }
    printf("] <- back (cap: %d)\n", q->capacity);
}

void freeCircularQueue(CircularQueue *q) {
    free(q->items);
    free(q);
}

/* === LINKED LIST QUEUE === */

typedef struct QNode {
    int data;
    struct QNode *next;
} QNode;

typedef struct {
    QNode *head;
    QNode *tail;
    int size;
} LinkedQueue;

LinkedQueue *createLinkedQueue(void) {
    LinkedQueue *q = malloc(sizeof(LinkedQueue));
    q->head = NULL;
    q->tail = NULL;
    q->size = 0;
    return q;
}

void linkedEnqueue(LinkedQueue *q, int element) {
    QNode *node = malloc(sizeof(QNode));
    node->data = element;
    node->next = NULL;

    if (q->tail != NULL) {
        q->tail->next = node;
    }
    q->tail = node;
    if (q->head == NULL) {
        q->head = node;
    }
    q->size++;
}

int linkedDequeue(LinkedQueue *q) {
    if (q->head == NULL) return -1;
    QNode *old = q->head;
    int data = old->data;
    q->head = old->next;
    if (q->head == NULL) {
        q->tail = NULL;
    }
    free(old);
    q->size--;
    return data;
}

int linkedPeek(LinkedQueue *q) {
    if (q->head == NULL) return -1;
    return q->head->data;
}

int linkedIsEmpty(LinkedQueue *q) { return q->head == NULL; }
int linkedSize(LinkedQueue *q) { return q->size; }

void linkedPrint(LinkedQueue *q) {
    printf("LinkedQ:   front <- [");
    QNode *c = q->head;
    while (c != NULL) {
        printf("%d", c->data);
        if (c->next != NULL) printf(", ");
        c = c->next;
    }
    printf("] <- back\n");
}

void freeLinkedQueue(LinkedQueue *q) {
    while (q->head) {
        QNode *next = q->head->next;
        free(q->head);
        q->head = next;
    }
    free(q);
}

/* === BENCHMARK === */

double timeMs(clock_t start) {
    return (double)(clock() - start) / CLOCKS_PER_SEC * 1000;
}

int main(void) {
    /* Verify identical behavior */
    printf("=== Circular Queue ===\n");
    CircularQueue *cq = createCircularQueue(4);
    circularEnqueue(cq, 10);
    circularEnqueue(cq, 20);
    circularEnqueue(cq, 30);
    circularPrint(cq);
    printf("peek: %d, dequeue: %d, dequeue: %d\n",
           circularPeek(cq), circularDequeue(cq), circularDequeue(cq));
    circularEnqueue(cq, 40);
    circularEnqueue(cq, 50);
    circularPrint(cq);
    freeCircularQueue(cq);

    printf("\n=== Linked Queue ===\n");
    LinkedQueue *lq = createLinkedQueue();
    linkedEnqueue(lq, 10);
    linkedEnqueue(lq, 20);
    linkedEnqueue(lq, 30);
    linkedPrint(lq);
    printf("peek: %d, dequeue: %d, dequeue: %d\n",
           linkedPeek(lq), linkedDequeue(lq), linkedDequeue(lq));
    linkedEnqueue(lq, 40);
    linkedEnqueue(lq, 50);
    linkedPrint(lq);
    freeLinkedQueue(lq);

    /* Wrap-around demo */
    printf("\n=== Wrap-around demo ===\n");
    CircularQueue *wrap = createCircularQueue(5);
    for (int i = 1; i <= 3; i++) circularEnqueue(wrap, i);
    printf("After enqueue 1,2,3: ");
    circularPrint(wrap);

    circularDequeue(wrap); circularDequeue(wrap);
    printf("After 2 dequeues:    ");
    circularPrint(wrap);

    for (int i = 4; i <= 6; i++) circularEnqueue(wrap, i);
    printf("After enqueue 4,5,6: ");
    circularPrint(wrap);
    freeCircularQueue(wrap);

    /* Performance */
    printf("\n=== Performance comparison ===\n");
    int sizes[] = {10000, 100000, 1000000};
    for (int s = 0; s < 3; s++) {
        int n = sizes[s];

        /* Circular */
        CircularQueue *c = createCircularQueue(16);
        clock_t start = clock();
        for (int i = 0; i < n; i++) circularEnqueue(c, i);
        for (int i = 0; i < n; i++) circularDequeue(c);
        double cMs = timeMs(start);
        freeCircularQueue(c);

        /* Linked */
        LinkedQueue *l = createLinkedQueue();
        start = clock();
        for (int i = 0; i < n; i++) linkedEnqueue(l, i);
        for (int i = 0; i < n; i++) linkedDequeue(l);
        double lMs = timeMs(start);
        freeLinkedQueue(l);

        printf("n=%7d: circular=%.2fms, linked=%.2fms\n", n, cMs, lMs);
    }

    /* Dynamic resizing */
    printf("\n=== Dynamic resizing ===\n");
    CircularQueue *grow = createCircularQueue(2);
    for (int i = 1; i <= 10; i++) {
        circularEnqueue(grow, i);
        printf("  enqueue %2d: size=%d, capacity=%d\n",
               i, circularSize(grow), grow->capacity);
    }
    freeCircularQueue(grow);

    /* Memory comparison */
    printf("\n=== Memory per element ===\n");
    printf("Circular array: %zu bytes/element (just the int)\n", sizeof(int));
    printf("Linked list:    %zu bytes/element (int + pointer)\n", sizeof(QNode));

    /* Summary */
    printf("\n=== Summary ===\n");
    printf("Circular array: cache-friendly, less memory, needs capacity management\n");
    printf("Linked list:    no capacity limit, guaranteed O(1), more memory\n");
    printf("Both are O(1) for enqueue and dequeue.\n");

    return 0;
}
```

## Explanation

### How circular indexing works

The magic formula: `nextIndex = (currentIndex + 1) % capacity`

```
Capacity = 5, indices are 0-4

Index:  0  1  2  3  4
After 4: (4 + 1) % 5 = 0    ← wraps back to start!
After 0: (0 + 1) % 5 = 1
After 1: (1 + 1) % 5 = 2
```

This creates a virtual circle from a linear array. The front and back indices chase each other around the circle.

```
Enqueue: back moves clockwise
Dequeue: front moves clockwise

     [0] [1] [2] [3] [4]
      ↑               ↑
    front            back

After 2 dequeues and 2 enqueues:
     [0] [1] [2] [3] [4]
               ↑   ↑
             front back

After more enqueues (wrap):
     [0] [1] [2] [3] [4]
      ↑        ↑
    back     front

Logical order: items[front], items[front+1], ..., items[back]
               (with wrapping)
```

### Full vs empty: the count trick

How do you distinguish a full queue from an empty queue? Both could have `front === back`. Our solution: maintain a separate `count` field.

Alternative approaches:
- **Waste one slot:** queue is full when `(back + 1) % capacity === front`. Max elements = capacity - 1.
- **Boolean flag:** track whether the last operation was enqueue or dequeue.

The count approach is clearest and most common.

### Resizing a circular queue

When the queue is full, we allocate a new array of double size and copy elements in logical order (front to back, handling wrap-around):

```
Before resize (capacity 4, full):
  Array:   [C, D, A, B]     front=2, back=1
  Logical: A, B, C, D

After resize (capacity 8):
  Array:   [A, B, C, D, _, _, _, _]    front=0, back=3
  Logical: A, B, C, D
```

The copy straightens out the wrap-around.

### Deque: double-ended queue

A **deque** (pronounced "deck") supports insert and remove at both ends:

| Operation | Deque | Stack | Queue |
|-----------|-------|-------|-------|
| addFront | Yes | push | - |
| addBack | Yes | - | enqueue |
| removeFront | Yes | - | dequeue |
| removeBack | Yes | pop | - |

A deque can simulate both a stack (use one end) and a queue (use opposite ends). It's implemented with either a doubly linked list (all O(1)) or a circular array.

## Caution

**"My circular queue overwrites data."** You're probably not checking if the queue is full before enqueuing. Always check `count === capacity` and resize or reject.

**"The linked queue leaks memory in C."** When you dequeue, you must `free()` the removed node. We save the pointer to the old head, extract the data, then free it.

**"I forgot to set tail to null when the last element is dequeued."** This causes a dangling pointer — `tail` points to freed memory. Always check: if `head` becomes null after dequeue, set `tail` to null too.

## Tips

- **Circular arrays are the standard queue implementation** in most languages and libraries. Java's `ArrayDeque`, C++'s `std::deque`, Python's `collections.deque` all use this approach.
- **The linked list queue is simpler to implement correctly** — no modular arithmetic, no resizing. Good for quick implementations.
- **For the canvas visualization:** show the circular array as an actual circle with front/back pointers rotating. Show the linked list with head and tail pointers.
- Next: practical applications that combine stacks and queues.

## Practice Exercises

**Exercise 1 — Circular queue without count**
Implement a circular queue that distinguishes full from empty by wasting one slot. The queue is full when `(back + 1) % capacity === front`. Compare with the count-based version — which is simpler? Implement in both languages.

**Exercise 2 — Deque with circular array**
Implement a deque using a circular array with `addFront()`, `addBack()`, `removeFront()`, `removeBack()`. `addFront` moves the front index backward: `front = (front - 1 + capacity) % capacity`. Implement in both languages.

**Exercise 3 — Priority queue preview**
Implement a simple priority queue where each element has a priority (lower number = higher priority). Use a sorted linked list: insert in sorted order, dequeue from the front. Compare with an unsorted list (insert at back, find minimum to dequeue). Which is better for many enqueues vs many dequeues? Implement in both languages.
