---
id: design-combining-structures
phase: 36
phase_title: Greedy and Data Structure Design
sequence: 4
title: "Design — Combining Simple Structures"
hints:
  - For Min Stack, maintain a second stack that tracks the current minimum — push onto it whenever the new value is less than or equal to the current min, pop from it when the main stack pops that same value
  - For Queue Using Stacks, use an "inbox" stack for pushes and an "outbox" stack for pops — only transfer from inbox to outbox when the outbox is empty, giving amortized O(1) per operation
  - For Insert Delete GetRandom O(1), the trick is swapping the element to delete with the last element in the array, then popping — this avoids shifting and keeps all operations O(1)
---

## Description

Some of the most elegant data structure designs in computer science come from combining two or more simple structures to achieve properties that neither has alone. You already saw this in the previous tutorial with the LRU cache (hash map + doubly linked list). Now we formalise this as a general design pattern.

The recipe is always the same: you have a set of operations, each requiring O(1) time. No single structure supports all of them. So you run two (or more) structures in parallel, each one responsible for the operations it is good at, and you keep them synchronised on every mutation.

We tackle three classic problems:

- **Min Stack (LC 155)** — a stack that also supports `getMin()` in O(1).
- **Queue Using Two Stacks (LC 232)** — a FIFO queue built from two LIFO stacks.
- **Insert Delete GetRandom O(1) (LC 380)** — a set supporting insert, delete, and uniform random access, all in O(1).

## Pseudocode

### Min Stack (LC 155)

```
CLASS MinStack
    mainStack ← empty stack
    minStack ← empty stack

    FUNCTION push(val)
        push val onto mainStack
        IF minStack is empty OR val <= top(minStack)
            push val onto minStack

    FUNCTION pop()
        val ← pop from mainStack
        IF val = top(minStack)
            pop from minStack

    FUNCTION top()
        RETURN top(mainStack)

    FUNCTION getMin()
        RETURN top(minStack)
```

### Queue Using Two Stacks (LC 232)

```
CLASS MyQueue
    inbox ← empty stack
    outbox ← empty stack

    FUNCTION push(val)
        push val onto inbox

    FUNCTION pop()
        IF outbox is empty
            WHILE inbox is not empty
                push pop(inbox) onto outbox
        RETURN pop(outbox)

    FUNCTION peek()
        IF outbox is empty
            WHILE inbox is not empty
                push pop(inbox) onto outbox
        RETURN top(outbox)

    FUNCTION empty()
        RETURN inbox is empty AND outbox is empty
```

### Insert Delete GetRandom O(1) (LC 380)

```
CLASS RandomizedSet
    arr ← empty array
    indexMap ← empty hash map

    FUNCTION insert(val)
        IF val in indexMap
            RETURN false
        indexMap[val] ← length(arr)
        append val to arr
        RETURN true

    FUNCTION remove(val)
        IF val not in indexMap
            RETURN false
        idx ← indexMap[val]
        lastVal ← arr[length(arr) - 1]
        arr[idx] ← lastVal
        indexMap[lastVal] ← idx
        pop last element from arr
        delete indexMap[val]
        RETURN true

    FUNCTION getRandom()
        RETURN arr[random(0, length(arr) - 1)]
```

## JavaScript Implementation

```javascript
// ============================================
// Min Stack (LC 155)
// ============================================
class MinStack {
  constructor() {
    this.mainStack = [];
    this.minStack = [];
  }

  push(val) {
    this.mainStack.push(val);
    if (this.minStack.length === 0 ||
        val <= this.minStack[this.minStack.length - 1]) {
      this.minStack.push(val);
    }
  }

  pop() {
    const val = this.mainStack.pop();
    if (val === this.minStack[this.minStack.length - 1]) {
      this.minStack.pop();
    }
  }

  top() {
    return this.mainStack[this.mainStack.length - 1];
  }

  getMin() {
    return this.minStack[this.minStack.length - 1];
  }
}

// ============================================
// Queue Using Two Stacks (LC 232)
// ============================================
class MyQueue {
  constructor() {
    this.inbox = [];
    this.outbox = [];
  }

  push(val) {
    this.inbox.push(val);
  }

  _transfer() {
    if (this.outbox.length === 0) {
      while (this.inbox.length > 0) {
        this.outbox.push(this.inbox.pop());
      }
    }
  }

  pop() {
    this._transfer();
    return this.outbox.pop();
  }

  peek() {
    this._transfer();
    return this.outbox[this.outbox.length - 1];
  }

  empty() {
    return this.inbox.length === 0 && this.outbox.length === 0;
  }
}

// ============================================
// Insert Delete GetRandom O(1) (LC 380)
// ============================================
class RandomizedSet {
  constructor() {
    this.arr = [];
    this.indexMap = new Map();
  }

  insert(val) {
    if (this.indexMap.has(val)) return false;
    this.indexMap.set(val, this.arr.length);
    this.arr.push(val);
    return true;
  }

  remove(val) {
    if (!this.indexMap.has(val)) return false;

    const idx = this.indexMap.get(val);
    const lastVal = this.arr[this.arr.length - 1];

    // Swap target with last element
    this.arr[idx] = lastVal;
    this.indexMap.set(lastVal, idx);

    // Remove last element
    this.arr.pop();
    this.indexMap.delete(val);
    return true;
  }

  getRandom() {
    const randomIdx = Math.floor(Math.random() * this.arr.length);
    return this.arr[randomIdx];
  }
}

// --- Demo ---
console.log("=== Min Stack ===");
const ms = new MinStack();
ms.push(-2);
ms.push(0);
ms.push(-3);
console.log(ms.getMin());   // -3
ms.pop();
console.log(ms.top());      // 0
console.log(ms.getMin());   // -2

console.log("\n=== Queue Using Two Stacks ===");
const q = new MyQueue();
q.push(1);
q.push(2);
console.log(q.peek());      // 1
console.log(q.pop());       // 1
console.log(q.empty());     // false
console.log(q.pop());       // 2
console.log(q.empty());     // true

console.log("\n=== RandomizedSet ===");
const rs = new RandomizedSet();
console.log(rs.insert(1));  // true
console.log(rs.remove(2));  // false
console.log(rs.insert(2));  // true
const rand = rs.getRandom();
console.log(rand === 1 || rand === 2);  // true
console.log(rs.remove(1));  // true
console.log(rs.getRandom()); // 2

// Expected output:
// === Min Stack ===
// -3
// 0
// -2
//
// === Queue Using Two Stacks ===
// 1
// 1
// false
// 2
// true
//
// === RandomizedSet ===
// true
// false
// true
// true
// true
// 2
```

## C99 Implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

/* ============================================
 * Min Stack (LC 155)
 * ============================================ */
#define STACK_CAP 1024

typedef struct {
    int mainStack[STACK_CAP];
    int minStack[STACK_CAP];
    int mainTop;
    int minTop;
} MinStack;

void minStackInit(MinStack *s) {
    s->mainTop = -1;
    s->minTop = -1;
}

void minStackPush(MinStack *s, int val) {
    s->mainStack[++(s->mainTop)] = val;
    if (s->minTop == -1 || val <= s->minStack[s->minTop]) {
        s->minStack[++(s->minTop)] = val;
    }
}

void minStackPop(MinStack *s) {
    int val = s->mainStack[(s->mainTop)--];
    if (val == s->minStack[s->minTop]) {
        (s->minTop)--;
    }
}

int minStackTop(MinStack *s) {
    return s->mainStack[s->mainTop];
}

int minStackGetMin(MinStack *s) {
    return s->minStack[s->minTop];
}

/* ============================================
 * Queue Using Two Stacks (LC 232)
 * ============================================ */
typedef struct {
    int inbox[STACK_CAP];
    int outbox[STACK_CAP];
    int inTop;
    int outTop;
} MyQueue;

void myQueueInit(MyQueue *q) {
    q->inTop = -1;
    q->outTop = -1;
}

void myQueuePush(MyQueue *q, int val) {
    q->inbox[++(q->inTop)] = val;
}

static void myQueueTransfer(MyQueue *q) {
    if (q->outTop == -1) {
        while (q->inTop >= 0) {
            q->outbox[++(q->outTop)] = q->inbox[(q->inTop)--];
        }
    }
}

int myQueuePop(MyQueue *q) {
    myQueueTransfer(q);
    return q->outbox[(q->outTop)--];
}

int myQueuePeek(MyQueue *q) {
    myQueueTransfer(q);
    return q->outbox[q->outTop];
}

int myQueueEmpty(MyQueue *q) {
    return q->inTop == -1 && q->outTop == -1;
}

/* ============================================
 * Insert Delete GetRandom O(1) (LC 380)
 * ============================================ */
#define RS_CAP 1024
#define RS_MAP_SIZE 2048

typedef struct {
    int key;
    int idx;
    int occupied;
} RSEntry;

typedef struct {
    int arr[RS_CAP];
    int size;
    RSEntry map[RS_MAP_SIZE];
} RandomizedSet;

static unsigned int rsHash(int key) {
    unsigned int h = (unsigned int)key;
    h = ((h >> 16) ^ h) * 0x45d9f3b;
    h = ((h >> 16) ^ h) * 0x45d9f3b;
    h = (h >> 16) ^ h;
    return h % RS_MAP_SIZE;
}

void rsInit(RandomizedSet *rs) {
    rs->size = 0;
    memset(rs->map, 0, sizeof(rs->map));
}

static int rsFindSlot(RandomizedSet *rs, int key, int *found) {
    unsigned int h = rsHash(key);
    for (unsigned int i = 0; i < RS_MAP_SIZE; i++) {
        unsigned int pos = (h + i) % RS_MAP_SIZE;
        if (!rs->map[pos].occupied) {
            *found = 0;
            return (int)pos;
        }
        if (rs->map[pos].key == key) {
            *found = 1;
            return (int)pos;
        }
    }
    *found = 0;
    return -1;
}

int rsInsert(RandomizedSet *rs, int val) {
    int found;
    int pos = rsFindSlot(rs, val, &found);
    if (found) return 0;

    rs->map[pos].key = val;
    rs->map[pos].idx = rs->size;
    rs->map[pos].occupied = 1;
    rs->arr[rs->size] = val;
    rs->size++;
    return 1;
}

int rsRemove(RandomizedSet *rs, int val) {
    int found;
    int pos = rsFindSlot(rs, val, &found);
    if (!found) return 0;

    int idx = rs->map[pos].idx;
    int lastVal = rs->arr[rs->size - 1];

    /* Swap with last */
    rs->arr[idx] = lastVal;

    /* Update lastVal's index in map */
    int f2;
    int lastPos = rsFindSlot(rs, lastVal, &f2);
    if (f2) rs->map[lastPos].idx = idx;

    rs->size--;

    /* Delete val from map (mark unoccupied and rehash) */
    rs->map[pos].occupied = 0;
    unsigned int j = 1;
    while (1) {
        unsigned int next = ((unsigned int)pos + j) % RS_MAP_SIZE;
        if (!rs->map[next].occupied) break;
        unsigned int natural = rsHash(rs->map[next].key);
        if (((unsigned int)pos < next && (natural <= (unsigned int)pos || natural > next)) ||
            ((unsigned int)pos > next && (natural <= (unsigned int)pos && natural > next))) {
            rs->map[pos] = rs->map[next];
            rs->map[next].occupied = 0;
            pos = (int)next;
        }
        j++;
    }

    return 1;
}

int rsGetRandom(RandomizedSet *rs) {
    return rs->arr[rand() % rs->size];
}

int main(void) {
    srand((unsigned int)time(NULL));

    /* Min Stack */
    printf("=== Min Stack ===\n");
    MinStack ms;
    minStackInit(&ms);
    minStackPush(&ms, -2);
    minStackPush(&ms, 0);
    minStackPush(&ms, -3);
    printf("%d\n", minStackGetMin(&ms));   /* -3 */
    minStackPop(&ms);
    printf("%d\n", minStackTop(&ms));      /* 0 */
    printf("%d\n", minStackGetMin(&ms));   /* -2 */

    /* Queue Using Two Stacks */
    printf("\n=== Queue Using Two Stacks ===\n");
    MyQueue q;
    myQueueInit(&q);
    myQueuePush(&q, 1);
    myQueuePush(&q, 2);
    printf("%d\n", myQueuePeek(&q));       /* 1 */
    printf("%d\n", myQueuePop(&q));        /* 1 */
    printf("%d\n", myQueueEmpty(&q));      /* 0 (false) */
    printf("%d\n", myQueuePop(&q));        /* 2 */
    printf("%d\n", myQueueEmpty(&q));      /* 1 (true) */

    /* RandomizedSet */
    printf("\n=== RandomizedSet ===\n");
    RandomizedSet rs;
    rsInit(&rs);
    printf("%d\n", rsInsert(&rs, 1));      /* 1 (true) */
    printf("%d\n", rsRemove(&rs, 2));      /* 0 (false) */
    printf("%d\n", rsInsert(&rs, 2));      /* 1 (true) */
    int r = rsGetRandom(&rs);
    printf("%d\n", r == 1 || r == 2);      /* 1 (true) */
    printf("%d\n", rsRemove(&rs, 1));      /* 1 (true) */
    printf("%d\n", rsGetRandom(&rs));      /* 2 */

    return 0;
}

/* Expected output:
 * === Min Stack ===
 * -3
 * 0
 * -2
 *
 * === Queue Using Two Stacks ===
 * 1
 * 1
 * 0
 * 2
 * 1
 *
 * === RandomizedSet ===
 * 1
 * 0
 * 1
 * 1
 * 1
 * 2
 */
```

## Explanation

### Min Stack — Parallel Tracking

The idea is to run a second stack in parallel that only records values when they become the new minimum. Every push and pop keeps both stacks synchronised.

```
Operation    mainStack       minStack       getMin
---------    ----------      ---------      ------
push(-2)     [-2]            [-2]           -2
push(0)      [-2, 0]         [-2]           -2
push(-3)     [-2, 0, -3]     [-2, -3]       -3
pop()        [-2, 0]         [-2]           -2
             -3 was top of   -3 matched,
             main, removed   so pop min too
```

Why push to `minStack` when `val <= top` (not just `<`)? Because duplicates matter. If you push -2 twice and then pop once, the min is still -2. Without `<=`, you would only have one -2 in `minStack` and popping would incorrectly remove it.

**Time**: O(1) for all operations. **Space**: O(n) worst case for `minStack` (when values arrive in decreasing order).

### Queue Using Two Stacks — Amortized Reversal

A stack reverses order: push 1, 2, 3, pop gets 3, 2, 1. If you reverse twice, you get back to the original FIFO order. That is exactly what the two-stack queue does.

```
Push 1, 2, 3 into inbox:

  inbox:  [1, 2, 3]  (3 on top)
  outbox: []

Pop → outbox empty, transfer:

  inbox:  []
  outbox: [3, 2, 1]  (1 on top)  ← reversed!

Pop from outbox → 1  (FIFO order!)
Pop from outbox → 2
```

Each element is moved at most twice (once into inbox, once into outbox), so the amortized cost per operation is O(1). The worst-case single `pop` is O(n) when a transfer happens, but averaged over n operations the total work is O(n).

### Insert Delete GetRandom O(1) — Swap-to-End Trick

The core problem: arrays support O(1) random access but O(n) deletion (because of shifting). Hash maps support O(1) deletion but cannot do uniform random selection (you would need to list all keys).

Solution: use both. The array stores values. The hash map maps each value to its index in the array. To delete a value:

1. Look up its index via the hash map — O(1).
2. Swap it with the last element — O(1).
3. Pop the last element — O(1).
4. Update the swapped element's index in the hash map — O(1).

```
arr:      [10, 20, 30, 40]
indexMap: {10:0, 20:1, 30:2, 40:3}

remove(20):
  idx = 1, lastVal = 40
  swap: arr = [10, 40, 30, 40] → pop → [10, 40, 30]
  update map: indexMap = {10:0, 40:1, 30:2}

  Before:             After:
  +---------+         +---------+
  | 10 | 20 | 30 | 40 |   →   | 10 | 40 | 30 |
  +---------+         +---------+
         ^  swap  ^
         |________|
```

**Time**: O(1) for all three operations. **Space**: O(n).

## Caution

**Min Stack: using `<` instead of `<=` for the minStack push.** If you push the same minimum twice and pop once, you lose the minimum too early. Always use `<=`.

**Queue Using Stacks: transferring when outbox is not empty.** Only transfer from inbox to outbox when the outbox is empty. If you transfer while the outbox still has elements, you will mix up the order.

**RandomizedSet: forgetting to handle the case where the removed element IS the last element.** When `idx == size - 1`, the swap is a no-op (the element swaps with itself), and the subsequent `pop` and `delete` work correctly. Make sure your code does not crash or corrupt state in this case. The code above handles it because the swap writes `lastVal` (which equals `val`) at `idx`, updates the map for `lastVal` (also the position does not change), then removes `val` from the map. This is safe.

**Open-addressing hash map pitfalls in C.** The C implementation uses linear probing. Deletion requires rehashing subsequent entries to fill gaps. If you simply mark a slot as empty without rehashing, future lookups may fail to find elements that were placed past the deleted slot.

## Tips

- The "parallel auxiliary structure" pattern is a general tool. Max Stack? Use a main stack + max stack. Median tracker? Use two heaps (a max-heap for the lower half and a min-heap for the upper half). Whenever you need O(1) access to an aggregate (min, max, median), ask: "Can I maintain a secondary structure cheaply?"

- The two-stack queue is the basis of the **Banker's Queue** in functional programming, where immutable data structures cannot support O(1) dequeue otherwise.

- The swap-to-end trick for O(1) array deletion appears in many places: removing an element from a heap, the Fisher-Yates shuffle, and partition-based algorithms like quickselect. Recognise the pattern: if order does not matter, swap with the last and shrink.

- In interviews, when you see "design a data structure with O(1) X, Y, and Z," list the structures that support each operation individually, then combine them. This systematic approach impresses interviewers more than jumping straight to the answer.

## Practice Exercises

1. **Max Stack (LC 716).** Design a stack that supports `push`, `pop`, `top`, `peekMax`, and `popMax`, all in O(1) time (or O(log n) for `popMax`). The tricky part is `popMax` — you need to remove an element that may not be on top. Consider using a doubly linked list + TreeMap (balanced BST) combination, or a lazy-deletion approach with two heaps.

2. **Design a Stack with Increment (LC 1381).** Support `push`, `pop`, and `increment(k, val)` which adds `val` to the bottom `k` elements. The naive approach is O(k) for increment. Can you achieve O(1) for all three operations? Hint: use a lazy increment array — store the pending increment at index `k-1` and propagate it downward only when you pop.

3. **Insert Delete GetRandom O(1) — Duplicates Allowed (LC 381).** Extend the RandomizedSet to allow duplicate values. Each value can appear multiple times. `insert` always succeeds, `remove` removes one occurrence, and `getRandom` returns any element with probability proportional to its count. The hash map must now store a set of indices per value. Think carefully about how the swap-to-end trick interacts with multiple indices.
