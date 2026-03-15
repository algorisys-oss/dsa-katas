---
id: circular-linked-list
phase: 6
phase_title: Linked Lists
sequence: 4
title: Circular Linked List
hints:
  - In a circular list, the last node points back to the first — there's no null at the end
  - Be careful with traversal — without null, your loop can run forever if you don't track where you started
---

## Description

In a regular linked list, the last node's `next` pointer is null — that's how you know you've reached the end. A **circular linked list** changes this: the last node points back to the first node, forming a loop.

```
Regular:    head → [3] → [7] → [1] → null

Circular:   head → [3] → [7] → [1] ─┐
                    ↑                  │
                    └──────────────────┘
```

### Why circular?

Circular lists model naturally cyclic situations:
- **Round-robin scheduling:** processes take turns in a cycle — after the last process, go back to the first
- **Multiplayer games:** after the last player's turn, it's the first player's turn again
- **Circular buffers:** a fixed-size buffer that wraps around
- **Josephus problem:** people standing in a circle, every k-th person is eliminated

The key property: there's no "end" — you can traverse forever, cycling through the elements.

### Traversal difference

In a regular list, you stop when `current === null`. In a circular list, there's no null — you stop when you return to where you started:

```
// Regular:
while (current !== null) { ... current = current.next; }

// Circular:
do { ... current = current.next; } while (current !== head);
```

## Pseudocode

### Insert at head (circular singly linked)

```
FUNCTION insertAtHead(head, data)
    SET newNode ← NEW Node(data)
    IF head = null
        SET newNode.next ← newNode    // points to itself
        RETURN newNode

    // Find the last node (the one whose next is head)
    SET current ← head
    WHILE current.next ≠ head
        SET current ← current.next
    SET current.next ← newNode        // last node now points to new head
    SET newNode.next ← head           // new head points to old head
    RETURN newNode
```

### Insert at tail (circular singly linked)

```
FUNCTION insertAtTail(head, data)
    SET newNode ← NEW Node(data)
    IF head = null
        SET newNode.next ← newNode
        RETURN newNode

    SET current ← head
    WHILE current.next ≠ head
        SET current ← current.next
    SET current.next ← newNode        // old tail points to new node
    SET newNode.next ← head           // new tail points to head
    RETURN head
```

### Traverse

```
FUNCTION printCircular(head)
    IF head = null
        RETURN
    SET current ← head
    DO
        PRINT current.data
        SET current ← current.next
    WHILE current ≠ head
```

### Delete by value

```
FUNCTION deleteByValue(head, target)
    IF head = null
        RETURN null
    // Special case: single node
    IF head.next = head AND head.data = target
        RETURN null

    // Find the node before the target
    SET current ← head
    DO
        IF current.next.data = target
            IF current.next = head
                // Deleting the head
                SET head ← head.next
            SET current.next ← current.next.next
            RETURN head
        SET current ← current.next
    WHILE current ≠ head
    RETURN head    // not found
```

## JavaScript Implementation

```javascript
// circular-linked-list.js

class Node {
    constructor(data) {
        this.data = data;
        this.next = null;
    }
}

class CircularLinkedList {
    constructor() {
        this.head = null;
        this.size = 0;
    }

    // === INSERT ===

    insertAtHead(data) {
        const newNode = new Node(data);
        this.size++;

        if (this.head === null) {
            newNode.next = newNode;  // points to itself
            this.head = newNode;
            return;
        }

        // Find the tail (node whose next is head)
        let tail = this.head;
        while (tail.next !== this.head) {
            tail = tail.next;
        }

        newNode.next = this.head;
        tail.next = newNode;
        this.head = newNode;
    }

    insertAtTail(data) {
        const newNode = new Node(data);
        this.size++;

        if (this.head === null) {
            newNode.next = newNode;
            this.head = newNode;
            return;
        }

        let tail = this.head;
        while (tail.next !== this.head) {
            tail = tail.next;
        }

        tail.next = newNode;
        newNode.next = this.head;
    }

    // === DELETE ===

    deleteByValue(target) {
        if (this.head === null) return false;

        // Single node
        if (this.size === 1) {
            if (this.head.data === target) {
                this.head = null;
                this.size--;
                return true;
            }
            return false;
        }

        // Find the node before the target
        let current = this.head;
        let prev = null;

        // Find the tail first (for case when head is deleted)
        let tail = this.head;
        while (tail.next !== this.head) {
            tail = tail.next;
        }

        // Check if head is the target
        if (this.head.data === target) {
            tail.next = this.head.next;
            this.head = this.head.next;
            this.size--;
            return true;
        }

        // Search the rest
        current = this.head.next;
        prev = this.head;
        while (current !== this.head) {
            if (current.data === target) {
                prev.next = current.next;
                this.size--;
                return true;
            }
            prev = current;
            current = current.next;
        }
        return false;
    }

    // === TRAVERSAL ===

    print() {
        if (this.head === null) {
            console.log("(empty)");
            return;
        }

        const parts = [];
        let current = this.head;
        do {
            parts.push(current.data);
            current = current.next;
        } while (current !== this.head);

        console.log(parts.join(" → ") + ` → [${this.head.data}] (circular, size: ${this.size})`);
    }

    // === SEARCH ===

    search(target) {
        if (this.head === null) return -1;

        let current = this.head;
        let index = 0;
        do {
            if (current.data === target) return index;
            current = current.next;
            index++;
        } while (current !== this.head);

        return -1;
    }

    // === CONVERT TO ARRAY ===

    toArray() {
        if (this.head === null) return [];
        const arr = [];
        let current = this.head;
        do {
            arr.push(current.data);
            current = current.next;
        } while (current !== this.head);
        return arr;
    }
}

// === TESTING ===

const list = new CircularLinkedList();

console.log("=== Build circular list ===");
list.insertAtTail(1);
list.insertAtTail(2);
list.insertAtTail(3);
list.insertAtTail(4);
list.print();  // 1 → 2 → 3 → 4 → [1]

console.log("\n=== Insert at head ===");
list.insertAtHead(0);
list.print();  // 0 → 1 → 2 → 3 → 4 → [0]

console.log("\n=== Search ===");
console.log(`Search 3: index ${list.search(3)}`);
console.log(`Search 9: index ${list.search(9)}`);

console.log("\n=== Delete ===");
list.deleteByValue(3);
list.print();  // 0 → 1 → 2 → 4 → [0]

list.deleteByValue(0);   // delete head
list.print();  // 1 → 2 → 4 → [1]

// === ROUND ROBIN ===

console.log("\n=== Round Robin Simulation ===");
const players = new CircularLinkedList();
players.insertAtTail("Alice");
players.insertAtTail("Bob");
players.insertAtTail("Charlie");
players.insertAtTail("Diana");

let current = players.head;
console.log("Players:", players.toArray().join(", "));
console.log("Taking turns (3 rounds):");

for (let round = 0; round < 3; round++) {
    const roundPlays = [];
    for (let i = 0; i < players.size; i++) {
        roundPlays.push(current.data);
        current = current.next;
    }
    console.log(`  Round ${round + 1}: ${roundPlays.join(" → ")}`);
}

// === JOSEPHUS PROBLEM ===

console.log("\n=== Josephus Problem ===");
console.log("n people in a circle, every k-th person is eliminated.");
console.log("Who is the last one standing?");

function josephus(n, k) {
    // Build circular list of people numbered 1..n
    const circle = new Node(1);
    let tail = circle;
    for (let i = 2; i <= n; i++) {
        tail.next = new Node(i);
        tail = tail.next;
    }
    tail.next = circle;  // make it circular

    let current = tail;  // start before head so counting works
    let remaining = n;
    const elimOrder = [];

    while (remaining > 1) {
        // Count k steps
        for (let i = 0; i < k; i++) {
            current = current.next;
        }

        // Eliminate current.next... wait, eliminate the node we landed on
        // Actually, we need to remove current by having prev point past it
        // Let's re-think: current is the k-th person
        elimOrder.push(current.data);

        // Find prev of current to remove it
        let prev = current;
        while (prev.next !== current) {
            prev = prev.next;
        }
        prev.next = current.next;
        current = prev;  // step back so next counting starts right
        remaining--;
    }

    const survivor = current.next.data;
    elimOrder.push(survivor);

    return { elimOrder, survivor };
}

const result = josephus(7, 3);
console.log(`n=7, k=3`);
console.log(`Elimination order: ${result.elimOrder.join(", ")}`);
console.log(`Survivor: person ${result.survivor}`);

// === CYCLE DETECTION ===

console.log("\n=== Detecting a cycle ===");
console.log("How do you know if a list is circular?");
console.log("Floyd's cycle detection (tortoise and hare):");
console.log("  - Slow pointer moves 1 step at a time");
console.log("  - Fast pointer moves 2 steps at a time");
console.log("  - If they meet, there's a cycle");
console.log("  - If fast reaches null, no cycle");

function hasCycle(head) {
    if (head === null) return false;

    let slow = head;
    let fast = head;

    while (fast.next !== null && fast.next.next !== null) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow === fast) return true;
    }
    return false;  // fast reached null — no cycle
}

// Test with circular list
const circNode = new Node(1);
circNode.next = new Node(2);
circNode.next.next = new Node(3);
circNode.next.next.next = circNode;  // cycle!

console.log(`Circular list has cycle: ${hasCycle(circNode)}`);

// Test with regular list
const regNode = new Node(1);
regNode.next = new Node(2);
regNode.next.next = new Node(3);

console.log(`Regular list has cycle: ${hasCycle(regNode)}`);
```

## C99 Implementation

```c
/* circular-linked-list.c */
/* Compile: gcc -std=c99 -Wall circular-linked-list.c -o circular-linked-list */

#include <stdio.h>
#include <stdlib.h>

typedef struct Node {
    int data;
    struct Node *next;
} Node;

Node *createNode(int data) {
    Node *node = malloc(sizeof(Node));
    node->data = data;
    node->next = NULL;
    return node;
}

/* === TRAVERSAL === */

void printCircular(Node *head) {
    if (head == NULL) {
        printf("(empty)\n");
        return;
    }
    Node *current = head;
    do {
        printf("%d", current->data);
        current = current->next;
        if (current != head) printf(" -> ");
    } while (current != head);
    printf(" -> [%d] (circular)\n", head->data);
}

/* === INSERT === */

Node *insertAtTail(Node *head, int data) {
    Node *newNode = createNode(data);

    if (head == NULL) {
        newNode->next = newNode;
        return newNode;
    }

    Node *tail = head;
    while (tail->next != head) {
        tail = tail->next;
    }
    tail->next = newNode;
    newNode->next = head;
    return head;
}

Node *insertAtHead(Node *head, int data) {
    Node *newNode = createNode(data);

    if (head == NULL) {
        newNode->next = newNode;
        return newNode;
    }

    Node *tail = head;
    while (tail->next != head) {
        tail = tail->next;
    }

    newNode->next = head;
    tail->next = newNode;
    return newNode;
}

/* === DELETE === */

Node *deleteByValue(Node *head, int target) {
    if (head == NULL) return NULL;

    /* Single node */
    if (head->next == head) {
        if (head->data == target) {
            free(head);
            return NULL;
        }
        return head;
    }

    /* Find tail */
    Node *tail = head;
    while (tail->next != head) {
        tail = tail->next;
    }

    /* Delete head */
    if (head->data == target) {
        tail->next = head->next;
        Node *newHead = head->next;
        free(head);
        return newHead;
    }

    /* Delete non-head */
    Node *current = head;
    while (current->next != head) {
        if (current->next->data == target) {
            Node *toDelete = current->next;
            current->next = toDelete->next;
            free(toDelete);
            return head;
        }
        current = current->next;
    }
    return head;
}

/* === FREE === */

void freeCircular(Node *head) {
    if (head == NULL) return;
    Node *current = head->next;
    while (current != head) {
        Node *next = current->next;
        free(current);
        current = next;
    }
    free(head);
}

/* === JOSEPHUS PROBLEM === */

int josephus(int n, int k) {
    /* Build circular list */
    Node *head = createNode(1);
    Node *tail = head;
    for (int i = 2; i <= n; i++) {
        tail->next = createNode(i);
        tail = tail->next;
    }
    tail->next = head;

    Node *current = tail;  /* start before head */
    int remaining = n;

    printf("Elimination order: ");
    while (remaining > 1) {
        /* Count k steps */
        for (int i = 0; i < k; i++) {
            current = current->next;
        }

        printf("%d ", current->data);

        /* Remove current */
        Node *prev = current;
        while (prev->next != current) {
            prev = prev->next;
        }
        prev->next = current->next;
        Node *toFree = current;
        current = prev;
        free(toFree);
        remaining--;
    }

    int survivor = current->next->data;
    printf("\nSurvivor: %d\n", survivor);
    free(current->next);  /* last node might point to itself */
    return survivor;
}

/* === CYCLE DETECTION === */

int hasCycle(Node *head) {
    if (head == NULL) return 0;

    Node *slow = head;
    Node *fast = head;

    while (fast->next != NULL && fast->next->next != NULL) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) return 1;
    }
    return 0;
}

int main(void) {
    /* Build circular list */
    printf("=== Build circular list ===\n");
    Node *list = NULL;
    list = insertAtTail(list, 1);
    list = insertAtTail(list, 2);
    list = insertAtTail(list, 3);
    list = insertAtTail(list, 4);
    printCircular(list);

    /* Insert at head */
    printf("\n=== Insert at head ===\n");
    list = insertAtHead(list, 0);
    printCircular(list);

    /* Delete */
    printf("\n=== Delete 3 ===\n");
    list = deleteByValue(list, 3);
    printCircular(list);

    printf("\n=== Delete head (0) ===\n");
    list = deleteByValue(list, 0);
    printCircular(list);

    freeCircular(list);

    /* Josephus */
    printf("\n=== Josephus Problem ===\n");
    printf("n=7, k=3: ");
    josephus(7, 3);

    printf("n=5, k=2: ");
    josephus(5, 2);

    /* Cycle detection */
    printf("\n=== Cycle detection ===\n");
    Node *circ = createNode(1);
    circ->next = createNode(2);
    circ->next->next = createNode(3);
    circ->next->next->next = circ;
    printf("Circular: has cycle = %s\n", hasCycle(circ) ? "true" : "false");
    /* Don't freeCircular here — hasCycle already proved it's circular */
    /* Manual cleanup for this specific case */
    Node *n2 = circ->next;
    Node *n3 = n2->next;
    free(n3);
    free(n2);
    free(circ);

    Node *reg = createNode(1);
    reg->next = createNode(2);
    reg->next->next = createNode(3);
    printf("Regular:  has cycle = %s\n", hasCycle(reg) ? "true" : "false");
    free(reg->next->next);
    free(reg->next);
    free(reg);

    return 0;
}
```

## Explanation

### The do-while pattern

With circular lists, you can't use `while (current !== null)` because there's no null. Instead, use do-while to ensure you visit the starting node and stop when you come back:

```javascript
do {
    // process current
    current = current.next;
} while (current !== head);
```

A regular `while` would skip processing entirely if `current === head` initially — which is always true at the start!

### Finding the tail is O(n)

In our singly circular list, finding the tail requires walking the entire list. This makes `insertAtHead` O(n) — we need to update the tail's next pointer to point to the new head.

**Optimization:** maintain a `tail` pointer. Then:
- Insert at head: `newNode.next = tail.next; tail.next = newNode;` — O(1)
- Insert at tail: `newNode.next = tail.next; tail.next = newNode; tail = newNode;` — O(1)

With a tail pointer only (no head pointer), you still have O(1) access to the head via `tail.next`.

### Floyd's cycle detection

The tortoise-and-hare algorithm detects cycles in O(n) time with O(1) space:

```
Slow (tortoise): moves 1 step per iteration
Fast (hare):     moves 2 steps per iteration

If there's a cycle, the fast pointer will eventually "lap" the slow pointer.
If there's no cycle, the fast pointer reaches null.
```

Why they must meet: once both pointers are in the cycle, the fast pointer gains 1 step per iteration on the slow pointer. The gap shrinks by 1 each step until they collide.

### The Josephus problem

A classic problem that maps perfectly to circular lists:
- n people stand in a circle numbered 1 to n
- Starting from person 1, count k people clockwise
- The k-th person is eliminated
- Continue from the next person until one remains

With n=7, k=3: the survivor is person 4 (elimination order: 3, 6, 2, 7, 5, 1, **4**).

There's also a mathematical formula: `J(n,k) = (J(n-1,k) + k) % n` with `J(1,k) = 0`. But the linked list simulation is more intuitive.

## Caution

**"My traversal runs forever."** Without a null sentinel, forgetting the `while (current !== head)` check creates an infinite loop. Always track your starting point.

**"I freed a circular list and crashed."** You can't use the regular `freeList` loop — it checks for null, which never appears. Use the modified version that tracks the start.

**"Circular lists seem niche — when would I use one?"** They're specialized. Use them for round-robin scheduling, circular buffers, and cyclic data. For most purposes, regular linked lists with a tail pointer are simpler.

## Tips

- **Use a tail pointer** instead of walking to find the tail every time. With a circular list, `tail.next` gives you the head — you don't need a separate head pointer.
- **Floyd's cycle detection** is a classic interview question. It also finds the cycle start point and cycle length — worth exploring in the exercises.
- **For the canvas visualization:** draw the list in a circle rather than a line. Animate the current pointer moving around the circle.
- Next: a head-to-head comparison of arrays vs linked lists — the real tradeoffs.

## Practice Exercises

**Exercise 1 — Circular list with tail pointer**
Rewrite the circular linked list using only a `tail` pointer (no `head` field). Access the head via `tail.next`. Implement insert at head, insert at tail, delete by value, and traversal. All inserts should be O(1). Implement in both languages.

**Exercise 2 — Split circular list**
Write `splitCircular(head)` that splits a circular list into two roughly equal circular lists. If the list has n elements, the first gets ceil(n/2) and the second gets floor(n/2). Use the slow/fast pointer technique to find the midpoint. Implement in both languages.

**Exercise 3 — Cycle length and start**
Given a linked list that might have a cycle (not necessarily at the head), write functions to: (a) detect if there's a cycle, (b) find the length of the cycle, (c) find the node where the cycle begins. Hint: after Floyd's detection finds the meeting point, send one pointer back to the head and advance both by 1 — they meet at the cycle start. Implement in both languages.
