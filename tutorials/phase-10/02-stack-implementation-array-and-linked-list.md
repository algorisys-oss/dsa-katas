---
id: stack-implementation
phase: 10
phase_title: Stacks and Queues
sequence: 2
title: Stack Implementation — Array and Linked List
hints:
  - Array-based stacks use push/pop at the end of the array — O(1) amortized
  - Linked-list-based stacks use insert/delete at the head — O(1) guaranteed
---

## Description

A stack is an abstract data type — it defines WHAT operations are available (push, pop, peek). HOW it's implemented is a separate choice. The two natural implementations are:

1. **Array-based:** use a dynamic array, push/pop at the end
2. **Linked-list-based:** use a singly linked list, push/pop at the head

Both give O(1) operations, but with different tradeoffs.

### Array-based stack

```
push(10): items = [10]          top index = 0
push(20): items = [10, 20]      top index = 1
push(30): items = [10, 20, 30]  top index = 2
pop():    items = [10, 20]      top index = 1, returns 30
```

The top is the last array element. Push appends, pop removes the last element. Both are O(1) — no shifting needed.

### Linked-list-based stack

```
push(10): head → [10] → null
push(20): head → [20] → [10] → null
push(30): head → [30] → [20] → [10] → null
pop():    head → [20] → [10] → null, returns 30
```

The top is the head of the linked list. Push inserts at head, pop removes from head. Both are O(1) — no traversal needed.

## Pseudocode

### Array-based stack with dynamic resizing

```
STRUCTURE ArrayStack
    items[]           // dynamic array
    topIndex ← -1     // index of top element
    capacity          // current array size

FUNCTION push(stack, element)
    IF topIndex = capacity - 1
        RESIZE items to 2× capacity    // amortized O(1)
    SET topIndex ← topIndex + 1
    SET items[topIndex] ← element

FUNCTION pop(stack)
    IF topIndex = -1
        ERROR "stack underflow"
    SET element ← items[topIndex]
    SET topIndex ← topIndex - 1
    RETURN element
```

### Linked-list-based stack

```
STRUCTURE LinkedStack
    head ← null       // top of stack

FUNCTION push(stack, element)
    SET newNode ← NEW Node(element)
    SET newNode.next ← head
    SET head ← newNode

FUNCTION pop(stack)
    IF head = null
        ERROR "stack underflow"
    SET element ← head.data
    SET head ← head.next
    RETURN element
```

## JavaScript Implementation

```javascript
// stack-implementations.js

// === ARRAY-BASED STACK ===

class ArrayStack {
    constructor() {
        this.items = [];
    }

    push(element) {
        this.items.push(element);
    }

    pop() {
        if (this.isEmpty()) return undefined;
        return this.items.pop();
    }

    peek() {
        if (this.isEmpty()) return undefined;
        return this.items[this.items.length - 1];
    }

    isEmpty() {
        return this.items.length === 0;
    }

    size() {
        return this.items.length;
    }

    clear() {
        this.items = [];
    }
}

// === LINKED-LIST-BASED STACK ===

class SNode {
    constructor(data) {
        this.data = data;
        this.next = null;
    }
}

class LinkedStack {
    constructor() {
        this.head = null;
        this._size = 0;
    }

    push(element) {
        const newNode = new SNode(element);
        newNode.next = this.head;
        this.head = newNode;
        this._size++;
    }

    pop() {
        if (this.isEmpty()) return undefined;
        const data = this.head.data;
        this.head = this.head.next;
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

    clear() {
        this.head = null;
        this._size = 0;
    }
}

// === VERIFY IDENTICAL BEHAVIOR ===

function testStack(name, stack) {
    console.log(`\n--- ${name} ---`);

    stack.push(10);
    stack.push(20);
    stack.push(30);
    console.log(`After push 10, 20, 30: size=${stack.size()}, peek=${stack.peek()}`);

    console.log(`pop: ${stack.pop()}`);  // 30
    console.log(`pop: ${stack.pop()}`);  // 20
    console.log(`peek: ${stack.peek()}`);  // 10
    console.log(`size: ${stack.size()}`);  // 1

    stack.pop();
    console.log(`isEmpty: ${stack.isEmpty()}`);  // true
    console.log(`pop empty: ${stack.pop()}`);    // undefined
}

console.log("=== Identical behavior ===");
testStack("ArrayStack", new ArrayStack());
testStack("LinkedStack", new LinkedStack());

// === PERFORMANCE COMPARISON ===

console.log("\n=== Performance comparison ===");

function benchmark(name, StackClass, n) {
    const stack = new StackClass();

    // Push n elements
    const pushStart = performance.now();
    for (let i = 0; i < n; i++) stack.push(i);
    const pushTime = (performance.now() - pushStart).toFixed(3);

    // Pop all elements
    const popStart = performance.now();
    for (let i = 0; i < n; i++) stack.pop();
    const popTime = (performance.now() - popStart).toFixed(3);

    console.log(`  ${name.padEnd(12)} n=${String(n).padStart(7)}: push=${pushTime}ms, pop=${popTime}ms`);
}

for (const n of [10000, 100000, 1000000]) {
    benchmark("Array", ArrayStack, n);
    benchmark("LinkedList", LinkedStack, n);
    console.log();
}

// === MIN STACK (PRACTICAL EXAMPLE) ===

console.log("=== Min Stack ===");
console.log("A stack that also provides getMin() in O(1)\n");

class MinStack {
    constructor() {
        this.stack = new ArrayStack();
        this.minStack = new ArrayStack();  // tracks minimums
    }

    push(element) {
        this.stack.push(element);
        // Push to minStack if it's empty or element is ≤ current min
        if (this.minStack.isEmpty() || element <= this.minStack.peek()) {
            this.minStack.push(element);
        }
    }

    pop() {
        const element = this.stack.pop();
        // If we're popping the current minimum, pop from minStack too
        if (element === this.minStack.peek()) {
            this.minStack.pop();
        }
        return element;
    }

    peek() {
        return this.stack.peek();
    }

    getMin() {
        return this.minStack.peek();
    }

    isEmpty() {
        return this.stack.isEmpty();
    }
}

const ms = new MinStack();
ms.push(5);
console.log(`push 5, min = ${ms.getMin()}`);    // 5
ms.push(3);
console.log(`push 3, min = ${ms.getMin()}`);    // 3
ms.push(7);
console.log(`push 7, min = ${ms.getMin()}`);    // 3
ms.push(1);
console.log(`push 1, min = ${ms.getMin()}`);    // 1
ms.pop();
console.log(`pop ${1},  min = ${ms.getMin()}`);  // 3
ms.pop();
console.log(`pop ${7},  min = ${ms.getMin()}`);  // 3
ms.pop();
console.log(`pop ${3},  min = ${ms.getMin()}`);  // 5

// === STACK WITH MAX CAPACITY ===

console.log("\n=== Fixed-capacity stack ===");
class FixedStack {
    constructor(capacity) {
        this.items = new Array(capacity);
        this.capacity = capacity;
        this.top = -1;
    }

    push(element) {
        if (this.top === this.capacity - 1) {
            console.log(`  Stack full! Cannot push ${element}`);
            return false;
        }
        this.items[++this.top] = element;
        return true;
    }

    pop() {
        if (this.top === -1) return undefined;
        return this.items[this.top--];
    }

    peek() {
        if (this.top === -1) return undefined;
        return this.items[this.top];
    }

    isEmpty() { return this.top === -1; }
    isFull() { return this.top === this.capacity - 1; }
    size() { return this.top + 1; }
}

const fixed = new FixedStack(3);
console.log(`push 1: ${fixed.push(1)}`);
console.log(`push 2: ${fixed.push(2)}`);
console.log(`push 3: ${fixed.push(3)}`);
fixed.push(4);  // Stack full!
console.log(`isFull: ${fixed.isFull()}`);
```

## C99 Implementation

```c
/* stack-implementations.c */
/* Compile: gcc -std=c99 -Wall stack-implementations.c -o stack-implementations */

#include <stdio.h>
#include <stdlib.h>
#include <time.h>

/* === ARRAY-BASED STACK (DYNAMIC) === */

typedef struct {
    int *items;
    int top;
    int capacity;
} ArrayStack;

ArrayStack *createArrayStack(int capacity) {
    ArrayStack *s = malloc(sizeof(ArrayStack));
    s->items = malloc(capacity * sizeof(int));
    s->top = -1;
    s->capacity = capacity;
    return s;
}

void arrayPush(ArrayStack *s, int element) {
    if (s->top == s->capacity - 1) {
        /* Double the capacity */
        s->capacity *= 2;
        s->items = realloc(s->items, s->capacity * sizeof(int));
    }
    s->items[++(s->top)] = element;
}

int arrayPop(ArrayStack *s) {
    if (s->top == -1) {
        printf("Stack underflow!\n");
        return -1;
    }
    return s->items[(s->top)--];
}

int arrayPeek(ArrayStack *s) {
    if (s->top == -1) return -1;
    return s->items[s->top];
}

int arrayIsEmpty(ArrayStack *s) { return s->top == -1; }
int arraySize(ArrayStack *s) { return s->top + 1; }

void freeArrayStack(ArrayStack *s) {
    free(s->items);
    free(s);
}

/* === LINKED-LIST-BASED STACK === */

typedef struct SNode {
    int data;
    struct SNode *next;
} SNode;

typedef struct {
    SNode *head;
    int size;
} LinkedStack;

LinkedStack *createLinkedStack(void) {
    LinkedStack *s = malloc(sizeof(LinkedStack));
    s->head = NULL;
    s->size = 0;
    return s;
}

void linkedPush(LinkedStack *s, int element) {
    SNode *node = malloc(sizeof(SNode));
    node->data = element;
    node->next = s->head;
    s->head = node;
    s->size++;
}

int linkedPop(LinkedStack *s) {
    if (s->head == NULL) {
        printf("Stack underflow!\n");
        return -1;
    }
    SNode *top = s->head;
    int data = top->data;
    s->head = top->next;
    free(top);
    s->size--;
    return data;
}

int linkedPeek(LinkedStack *s) {
    if (s->head == NULL) return -1;
    return s->head->data;
}

int linkedIsEmpty(LinkedStack *s) { return s->head == NULL; }
int linkedSize(LinkedStack *s) { return s->size; }

void freeLinkedStack(LinkedStack *s) {
    while (s->head) {
        SNode *next = s->head->next;
        free(s->head);
        s->head = next;
    }
    free(s);
}

/* === BENCHMARK === */

double timeMs(clock_t start) {
    return (double)(clock() - start) / CLOCKS_PER_SEC * 1000;
}

int main(void) {
    /* Verify identical behavior */
    printf("=== Array-based stack ===\n");
    ArrayStack *as = createArrayStack(4);
    arrayPush(as, 10);
    arrayPush(as, 20);
    arrayPush(as, 30);
    printf("size=%d, peek=%d\n", arraySize(as), arrayPeek(as));
    printf("pop: %d\n", arrayPop(as));
    printf("pop: %d\n", arrayPop(as));
    printf("peek: %d, size: %d\n", arrayPeek(as), arraySize(as));
    freeArrayStack(as);

    printf("\n=== Linked-list-based stack ===\n");
    LinkedStack *ls = createLinkedStack();
    linkedPush(ls, 10);
    linkedPush(ls, 20);
    linkedPush(ls, 30);
    printf("size=%d, peek=%d\n", linkedSize(ls), linkedPeek(ls));
    printf("pop: %d\n", linkedPop(ls));
    printf("pop: %d\n", linkedPop(ls));
    printf("peek: %d, size: %d\n", linkedPeek(ls), linkedSize(ls));
    freeLinkedStack(ls);

    /* Performance comparison */
    printf("\n=== Performance comparison ===\n");
    int sizes[] = {10000, 100000, 1000000};
    for (int s = 0; s < 3; s++) {
        int n = sizes[s];

        /* Array stack */
        ArrayStack *a = createArrayStack(16);
        clock_t start = clock();
        for (int i = 0; i < n; i++) arrayPush(a, i);
        double aPushMs = timeMs(start);
        start = clock();
        for (int i = 0; i < n; i++) arrayPop(a);
        double aPopMs = timeMs(start);
        freeArrayStack(a);

        /* Linked stack */
        LinkedStack *l = createLinkedStack();
        start = clock();
        for (int i = 0; i < n; i++) linkedPush(l, i);
        double lPushMs = timeMs(start);
        start = clock();
        for (int i = 0; i < n; i++) linkedPop(l);
        double lPopMs = timeMs(start);
        freeLinkedStack(l);

        printf("n=%7d:\n", n);
        printf("  Array:  push=%.2fms, pop=%.2fms\n", aPushMs, aPopMs);
        printf("  Linked: push=%.2fms, pop=%.2fms\n", lPushMs, lPopMs);
    }

    /* Memory comparison */
    printf("\n=== Memory comparison ===\n");
    printf("Array stack (1000 ints):\n");
    printf("  Data: %zu bytes\n", 1000 * sizeof(int));
    printf("  Overhead: %zu bytes (struct)\n", sizeof(ArrayStack));
    printf("  Total: ~%zu bytes\n", 1000 * sizeof(int) + sizeof(ArrayStack));

    printf("Linked stack (1000 ints):\n");
    printf("  Data + pointers: %zu bytes\n", 1000 * sizeof(SNode));
    printf("  Overhead: %zu bytes (struct)\n", sizeof(LinkedStack));
    printf("  Total: ~%zu bytes\n", 1000 * sizeof(SNode) + sizeof(LinkedStack));

    printf("\nArray stack uses ~%.0f%% less memory\n",
           (1.0 - (double)(1000 * sizeof(int)) / (1000 * sizeof(SNode))) * 100);

    /* Tradeoff summary */
    printf("\n=== Tradeoff summary ===\n");
    printf("Array-based:       cache-friendly, less memory, occasional resize\n");
    printf("Linked-list-based: no resize, guaranteed O(1), more memory\n");
    printf("Recommendation:    array-based for most use cases\n");

    return 0;
}
```

## Explanation

### Array-based: amortized O(1)

When the array is full, we double its capacity. The copy operation takes O(n), but it happens rarely. Over n pushes, the total cost of all resizes is O(n), so each push is O(1) **amortized** — on average.

```
Capacity 4: push push push push [RESIZE to 8] push push push push [RESIZE to 16] ...

n pushes → log₂(n) resizes → total resize cost = 1 + 2 + 4 + ... + n = 2n
Amortized cost per push = 2n/n = O(1)
```

### Linked-list-based: guaranteed O(1)

Every push is exactly one `malloc` + two pointer assignments. No resizing, no copying, no amortization. Each operation is O(1) in the worst case.

But `malloc` itself can be slow (system call, memory fragmentation). And each node adds pointer overhead + poor cache locality.

### When to choose which

**Array-based (default choice):**
- Cache-friendly — elements are contiguous
- Less memory — no pointer overhead
- Simpler code
- Great when you have a rough idea of maximum size

**Linked-list-based (specific situations):**
- When worst-case O(1) is required (no amortized spikes)
- When maximum size is truly unknown and highly variable
- When building a stack as part of another linked structure

### The MinStack pattern

The MinStack from the exercises demonstrates how stacks can be composed. A second "auxiliary" stack tracks the running minimum:

```
Main stack:  [5, 3, 7, 1]   (1 on top)
Min stack:   [5, 3, 1]      (1 on top — only pushed when new minimum found)

getMin() = minStack.peek() = 1    O(1)!
```

When we pop 1 from the main stack, we also pop from the min stack (since they match). The new min is 3.

## Caution

**"The array-based stack wastes memory when the array is much larger than needed."** True — after many pops, the array stays large. You can shrink it (halve when 1/4 full), but that adds complexity.

**"malloc is slow for the linked list version."** In tight loops with millions of operations, the per-operation malloc overhead adds up. Use array-based stacks for hot paths.

**"I used the wrong end of the array/list."** For arrays, push/pop at the END (not the beginning — that would be O(n)). For linked lists, push/pop at the HEAD (not the tail — that would be O(n) without a prev pointer).

## Tips

- **In production code, use your language's built-in stack:** JS arrays with `push()`/`pop()`, C++ `std::stack`, Python `list`.
- **The linked list implementation is the foundation for linked-list-based queues** in tutorial 04.
- **For the canvas visualization:** show both implementations side by side — array with an index arrow, linked list with head pointer. Animate push/pop on both.
- Next: the queue — FIFO instead of LIFO.

## Practice Exercises

**Exercise 1 — Two-stack queue**
Implement a queue using two stacks. Push elements onto stack 1. When you need to dequeue, pop all elements from stack 1 into stack 2 (reversing the order), then pop from stack 2. What's the amortized time complexity of enqueue and dequeue? Implement in both languages.

**Exercise 2 — Dynamic array stack with shrinking**
Implement an array-based stack that doubles when full AND halves when 1/4 full (not 1/2 — to avoid thrashing). Track the capacity changes. Push 100 elements, then pop 90. When does shrinking happen? Implement in both languages.

**Exercise 3 — Stack with iterator**
Add iteration support to both stack implementations. In JavaScript, implement `[Symbol.iterator]()` so you can use `for...of`. In C, implement a function that calls a callback for each element (top to bottom). Iterate without modifying the stack. Implement in both languages.
