---
id: queue-fifo
phase: 10
phase_title: Stacks and Queues
sequence: 3
title: The Queue — FIFO Principle
hints:
  - A queue is First In, First Out — like a line at a store, the first person in line is served first
  - Elements enter at the back (enqueue) and leave from the front (dequeue)
---

## Description

If a stack is a stack of plates, a queue is a line of people at a store. The first person who gets in line is the first person to be served. New people join at the **back** of the line, and people leave from the **front**.

This is called **FIFO** — First In, First Out.

```
Enqueue 3: [3]              front ← 3 → back
Enqueue 7: [3, 7]           front ← 3, 7 → back
Enqueue 1: [3, 7, 1]        front ← 3, 7, 1 → back
Dequeue:   [7, 1]           3 removed (first in, first out)
Dequeue:   [1]              7 removed
Front:     1                look at front without removing
```

### Queue operations

| Operation | Description | Time |
|-----------|-------------|------|
| `enqueue(x)` | Add element to the back | O(1) |
| `dequeue()` | Remove and return the front element | O(1) |
| `front()` / `peek()` | Return the front element without removing | O(1) |
| `isEmpty()` | Check if the queue is empty | O(1) |
| `size()` | Return the number of elements | O(1) |

### Stack vs queue

| Aspect | Stack | Queue |
|--------|-------|-------|
| Order | LIFO | FIFO |
| Add | push (top) | enqueue (back) |
| Remove | pop (top) | dequeue (front) |
| Analogy | Stack of plates | Line at a store |
| Use case | Undo, backtracking | Scheduling, BFS |

### Where queues appear

- **Task scheduling** — operating systems schedule processes in FIFO order
- **Print queue** — documents print in the order submitted
- **Breadth-first search** — explores graph nodes level by level using a queue (Phase 17)
- **Message queues** — systems like RabbitMQ and Kafka process messages in order
- **Buffering** — streaming data is buffered in a queue before processing
- **Web server requests** — incoming requests are queued and processed in order

## Pseudocode

### Queue as an abstract data type

```
QUEUE Operations:
    enqueue(element)  — add to back
    dequeue()         — remove from front and return it
    front()           — return front without removing
    isEmpty()         — true if queue has no elements
    size()            — number of elements
```

### Using a queue: level-order numbers

```
FUNCTION printLevelOrder(n)
    CREATE empty queue
    queue.enqueue(1)
    WHILE queue is not empty AND count < n
        SET current ← queue.dequeue()
        PRINT current
        queue.enqueue(current × 2)       // left child
        queue.enqueue(current × 2 + 1)   // right child
```

This generates: `1, 2, 3, 4, 5, 6, 7, 8, 9, 10, ...` — level-order traversal of a complete binary tree. We'll revisit this in Phase 13.

### Using a queue: hot potato game

```
FUNCTION hotPotato(names, passes)
    CREATE queue from names
    WHILE queue.size() > 1
        FOR i ← 1 TO passes
            queue.enqueue(queue.dequeue())   // pass the potato
        SET eliminated ← queue.dequeue()     // k-th person is out
        PRINT eliminated + " is eliminated"
    RETURN queue.dequeue()                   // winner
```

## JavaScript Implementation

```javascript
// queue-fifo.js

// === SIMPLE QUEUE (using array — for understanding, not efficiency) ===

class Queue {
    constructor() {
        this.items = [];
    }

    enqueue(element) {
        this.items.push(element);
    }

    dequeue() {
        if (this.isEmpty()) return undefined;
        return this.items.shift();  // O(n) — we'll fix this in tutorial 04
    }

    front() {
        if (this.isEmpty()) return undefined;
        return this.items[0];
    }

    isEmpty() {
        return this.items.length === 0;
    }

    size() {
        return this.items.length;
    }

    print() {
        console.log(`Queue: front ← [${this.items.join(", ")}] ← back`);
    }
}

// === BASIC OPERATIONS ===

console.log("=== Basic queue operations ===");
const q = new Queue();

q.enqueue(10);
q.enqueue(20);
q.enqueue(30);
q.print();                              // front ← [10, 20, 30] ← back

console.log(`front:   ${q.front()}`);    // 10
console.log(`dequeue: ${q.dequeue()}`);  // 10 (first in, first out)
console.log(`dequeue: ${q.dequeue()}`);  // 20
q.print();                              // front ← [30] ← back
console.log(`size:    ${q.size()}`);     // 1
console.log(`isEmpty: ${q.isEmpty()}`);  // false

q.dequeue();
console.log(`isEmpty: ${q.isEmpty()}`);  // true

// === STACK vs QUEUE COMPARISON ===

console.log("\n=== LIFO vs FIFO ===");
const stack = [];
const queue = new Queue();

for (const x of [1, 2, 3, 4, 5]) {
    stack.push(x);
    queue.enqueue(x);
}

const stackOrder = [];
while (stack.length > 0) stackOrder.push(stack.pop());

const queueOrder = [];
while (!queue.isEmpty()) queueOrder.push(queue.dequeue());

console.log(`Input:  [1, 2, 3, 4, 5]`);
console.log(`Stack (LIFO): [${stackOrder}]`);  // 5, 4, 3, 2, 1
console.log(`Queue (FIFO): [${queueOrder}]`);  // 1, 2, 3, 4, 5

// === HOT POTATO GAME ===

console.log("\n=== Hot Potato Game ===");
function hotPotato(names, passes) {
    const queue = new Queue();
    for (const name of names) queue.enqueue(name);

    while (queue.size() > 1) {
        // Pass the potato k times
        for (let i = 0; i < passes; i++) {
            queue.enqueue(queue.dequeue());  // move front to back
        }
        const eliminated = queue.dequeue();
        console.log(`  ${eliminated} is eliminated`);
    }
    return queue.dequeue();
}

const players = ["Alice", "Bob", "Charlie", "Diana", "Eve"];
const winner = hotPotato(players, 3);
console.log(`Winner: ${winner}`);

// === GENERATE BINARY NUMBERS ===

console.log("\n=== Generate binary numbers 1 to 10 ===");
function generateBinary(n) {
    const queue = new Queue();
    const result = [];

    queue.enqueue("1");

    for (let i = 0; i < n; i++) {
        const current = queue.dequeue();
        result.push(current);

        queue.enqueue(current + "0");  // append 0
        queue.enqueue(current + "1");  // append 1
    }

    return result;
}

const binaries = generateBinary(10);
for (let i = 0; i < binaries.length; i++) {
    console.log(`  ${i + 1} = ${binaries[i]}`);
}

// === TASK SCHEDULER SIMULATION ===

console.log("\n=== Task scheduler ===");
function taskScheduler(tasks, timePerTask) {
    const queue = new Queue();
    for (const task of tasks) {
        queue.enqueue({ name: task.name, remaining: task.time });
    }

    let clock = 0;
    console.log("Processing tasks (round-robin):");

    while (!queue.isEmpty()) {
        const task = queue.dequeue();
        const worked = Math.min(timePerTask, task.remaining);
        clock += worked;
        task.remaining -= worked;

        if (task.remaining > 0) {
            console.log(`  t=${String(clock).padStart(3)}: ${task.name} worked ${worked}s (${task.remaining}s remaining)`);
            queue.enqueue(task);  // not done, back of the line
        } else {
            console.log(`  t=${String(clock).padStart(3)}: ${task.name} COMPLETED`);
        }
    }

    console.log(`Total time: ${clock}s`);
}

taskScheduler([
    { name: "Download", time: 8 },
    { name: "Compile",  time: 4 },
    { name: "Test",     time: 6 },
], 3);  // Each task gets 3 seconds per turn

// === BFS PREVIEW ===

console.log("\n=== BFS preview (level-order counting) ===");
function levelOrder(n) {
    const queue = new Queue();
    const result = [];
    queue.enqueue(1);

    while (result.length < n) {
        const current = queue.dequeue();
        result.push(current);
        queue.enqueue(current * 2);      // left child
        queue.enqueue(current * 2 + 1);  // right child
    }
    return result;
}

console.log("First 15 level-order numbers:");
console.log(levelOrder(15).join(", "));
console.log("This is how BFS traverses a complete binary tree (Phase 13)");

// === PERFORMANCE NOTE ===

console.log("\n=== Performance warning ===");
console.log("This queue uses array.shift() which is O(n) — NOT O(1)!");
console.log("Every dequeue shifts all remaining elements left.");
console.log("For n=100000 operations:");

const perfQ = new Queue();
let start = performance.now();
for (let i = 0; i < 10000; i++) perfQ.enqueue(i);
for (let i = 0; i < 10000; i++) perfQ.dequeue();
const slowTime = (performance.now() - start).toFixed(2);
console.log(`  10000 enqueue + 10000 dequeue: ${slowTime}ms`);
console.log("Next tutorial: proper O(1) implementations!");
```

## C99 Implementation

```c
/* queue-fifo.c */
/* Compile: gcc -std=c99 -Wall queue-fifo.c -o queue-fifo */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* === SIMPLE ARRAY QUEUE (for understanding) === */
/* This version is O(n) for dequeue — we fix this in tutorial 04 */

#define MAX_SIZE 1000

typedef struct {
    int items[MAX_SIZE];
    int front;
    int back;
    int count;
} Queue;

void initQueue(Queue *q) {
    q->front = 0;
    q->back = -1;
    q->count = 0;
}

int queueIsEmpty(Queue *q) { return q->count == 0; }
int queueSize(Queue *q) { return q->count; }

void enqueue(Queue *q, int element) {
    if (q->count == MAX_SIZE) {
        printf("Queue full!\n");
        return;
    }
    q->back = (q->back + 1) % MAX_SIZE;  /* circular wrapping */
    q->items[q->back] = element;
    q->count++;
}

int dequeue(Queue *q) {
    if (queueIsEmpty(q)) {
        printf("Queue empty!\n");
        return -1;
    }
    int element = q->items[q->front];
    q->front = (q->front + 1) % MAX_SIZE;  /* circular wrapping */
    q->count--;
    return element;
}

int queueFront(Queue *q) {
    if (queueIsEmpty(q)) return -1;
    return q->items[q->front];
}

void printQueue(Queue *q) {
    printf("Queue: front <- [");
    int idx = q->front;
    for (int i = 0; i < q->count; i++) {
        printf("%d", q->items[idx]);
        if (i < q->count - 1) printf(", ");
        idx = (idx + 1) % MAX_SIZE;
    }
    printf("] <- back\n");
}

/* === STACK vs QUEUE === */

void compareLifoFifo(void) {
    printf("=== LIFO vs FIFO ===\n");

    /* Stack (array as stack) */
    int stack[5];
    int top = -1;
    for (int i = 1; i <= 5; i++) stack[++top] = i;

    printf("Input:  [1, 2, 3, 4, 5]\n");
    printf("Stack (LIFO): [");
    for (int i = top; i >= 0; i--) {
        printf("%d", stack[i]);
        if (i > 0) printf(", ");
    }
    printf("]\n");

    /* Queue */
    Queue q;
    initQueue(&q);
    for (int i = 1; i <= 5; i++) enqueue(&q, i);

    printf("Queue (FIFO): [");
    while (!queueIsEmpty(&q)) {
        printf("%d", dequeue(&q));
        if (!queueIsEmpty(&q)) printf(", ");
    }
    printf("]\n");
}

/* === HOT POTATO === */

void hotPotato(const char *names[], int numPlayers, int passes) {
    /* Use indices into names array with a simple circular approach */
    int active[20];
    int count = numPlayers;
    for (int i = 0; i < count; i++) active[i] = i;

    Queue q;
    initQueue(&q);
    for (int i = 0; i < count; i++) enqueue(&q, i);

    printf("\n=== Hot Potato ===\n");
    while (queueSize(&q) > 1) {
        for (int i = 0; i < passes; i++) {
            enqueue(&q, dequeue(&q));  /* pass the potato */
        }
        int eliminated = dequeue(&q);
        printf("  %s is eliminated\n", names[eliminated]);
    }
    printf("Winner: %s\n", names[dequeue(&q)]);
}

/* === GENERATE BINARY NUMBERS === */

void generateBinary(int n) {
    printf("\n=== Binary numbers 1 to %d ===\n", n);

    /* String queue — simplified with fixed buffers */
    char strings[100][33];
    int front = 0, back = 0;

    strcpy(strings[back++], "1");

    for (int i = 0; i < n; i++) {
        char current[33];
        strcpy(current, strings[front++]);
        printf("  %d = %s\n", i + 1, current);

        /* Enqueue current + "0" and current + "1" */
        sprintf(strings[back++], "%s0", current);
        sprintf(strings[back++], "%s1", current);
    }
}

/* === TASK SCHEDULER === */

typedef struct {
    char name[20];
    int remaining;
} Task;

void taskScheduler(Task tasks[], int numTasks, int timePerTask) {
    printf("\n=== Task scheduler (round-robin) ===\n");

    /* Queue of task indices */
    Queue q;
    initQueue(&q);
    for (int i = 0; i < numTasks; i++) enqueue(&q, i);

    int clock = 0;
    while (!queueIsEmpty(&q)) {
        int idx = dequeue(&q);
        int worked = tasks[idx].remaining < timePerTask
                     ? tasks[idx].remaining : timePerTask;
        clock += worked;
        tasks[idx].remaining -= worked;

        if (tasks[idx].remaining > 0) {
            printf("  t=%3d: %s worked %ds (%ds remaining)\n",
                   clock, tasks[idx].name, worked, tasks[idx].remaining);
            enqueue(&q, idx);
        } else {
            printf("  t=%3d: %s COMPLETED\n", clock, tasks[idx].name);
        }
    }
    printf("Total time: %ds\n", clock);
}

int main(void) {
    /* Basic operations */
    printf("=== Basic queue operations ===\n");
    Queue q;
    initQueue(&q);

    enqueue(&q, 10);
    enqueue(&q, 20);
    enqueue(&q, 30);
    printQueue(&q);

    printf("front:   %d\n", queueFront(&q));
    printf("dequeue: %d\n", dequeue(&q));
    printf("dequeue: %d\n", dequeue(&q));
    printQueue(&q);
    printf("size:    %d\n", queueSize(&q));

    /* LIFO vs FIFO */
    printf("\n");
    compareLifoFifo();

    /* Hot potato */
    const char *names[] = {"Alice", "Bob", "Charlie", "Diana", "Eve"};
    hotPotato(names, 5, 3);

    /* Binary numbers */
    generateBinary(10);

    /* Task scheduler */
    Task tasks[] = {
        {"Download", 8},
        {"Compile", 4},
        {"Test", 6}
    };
    taskScheduler(tasks, 3, 3);

    return 0;
}
```

## Explanation

### Why FIFO matters

LIFO (stack) processes things in reverse order — the most recent first. FIFO (queue) processes things in the original order — the oldest first. Many real-world systems need FIFO fairness:

- **CPU scheduling:** processes should be served in arrival order (basic fairness)
- **Network packets:** packets should arrive in the order they were sent
- **Print jobs:** you'd be upset if someone's print job jumped ahead of yours
- **Customer service:** first come, first served

### The generate-binary trick

Generating binary numbers 1 through n using a queue is elegant:

```
Start with "1" in the queue.
For each number you dequeue:
  1. Output it
  2. Enqueue it + "0"
  3. Enqueue it + "1"

Queue evolution:
  ["1"]                    → output "1", enqueue "10", "11"
  ["10", "11"]             → output "10", enqueue "100", "101"
  ["11", "100", "101"]     → output "11", enqueue "110", "111"
  ...
```

This works because the queue maintains FIFO order — shorter numbers (smaller values) are processed before longer ones. It's essentially BFS on a binary tree where each node's children append "0" and "1".

### The performance problem

Our JavaScript queue uses `array.shift()` for dequeue, which is O(n) — it shifts all remaining elements left. For n operations, that's O(n^2) total. We'll fix this in the next tutorial with:

1. **Circular array** — O(1) dequeue by moving the front index
2. **Linked list** — O(1) dequeue by updating the head pointer

The C implementation already uses circular indexing (`(index + 1) % MAX_SIZE`), so it's O(1).

### Connection to BFS

The level-order number generator previews breadth-first search (BFS). BFS uses a queue to explore a graph level by level:

1. Start at a node, enqueue it
2. Dequeue a node, process it, enqueue its neighbors
3. Repeat

The queue ensures we process all nodes at distance 1 before distance 2, all at distance 2 before distance 3, etc. We'll implement BFS properly in Phase 17.

## Caution

**"I used a stack when I needed a queue (or vice versa)."** The choice between LIFO and FIFO determines the traversal order. Stack → depth-first (deep before wide). Queue → breadth-first (wide before deep). Pick wrong, and your algorithm explores in the wrong order.

**"My queue dequeue is slow."** If using `array.shift()`, yes — it's O(n). Use a circular buffer or linked list for O(1) dequeue.

**"Queue and stack seem similar — do I really need both?"** Yes. They solve fundamentally different problems. You wouldn't use a queue for undo (you need the most recent action), and you wouldn't use a stack for BFS (you need the oldest node).

## Tips

- **Queue = fairness.** When order of arrival matters, use a queue.
- **Stack = recency.** When the most recent item matters, use a stack.
- **The round-robin pattern** (dequeue from front, enqueue to back) is how many schedulers work. Each task gets a time slice, then goes to the back of the line.
- Next: implementing queues properly with O(1) operations using circular arrays and linked lists.

## Practice Exercises

**Exercise 1 — Interleave a queue**
Write `interleave(queue)` that interleaves the first and second halves. Given `[1, 2, 3, 4, 5, 6]`, produce `[1, 4, 2, 5, 3, 6]`. You may use a second queue or stack as auxiliary storage. Implement in both languages.

**Exercise 2 — Reverse first k elements**
Write `reverseK(queue, k)` that reverses the first k elements of a queue while keeping the rest in order. Use a stack as auxiliary storage. For `[1, 2, 3, 4, 5]` with k=3: result is `[3, 2, 1, 4, 5]`. Implement in both languages.

**Exercise 3 — Moving average**
Implement a `MovingAverage` class that computes the average of the last n numbers added. Use a queue to maintain a sliding window of size n. For window=3 and values 1, 10, 3, 5: averages are 1.0, 5.5, 4.67, 6.0. Implement in both languages.
