---
id: doubly-linked-list
phase: 6
phase_title: Linked Lists
sequence: 3
title: Doubly Linked List
hints:
  - Each node has TWO pointers — next AND prev — so you can traverse in both directions
  - More pointers to update per operation, but deletion becomes O(1) when you have the node
---

## Description

A singly linked list has one frustrating limitation: you can only go forward. If you're at a node and need its predecessor, you must start over from the head and walk the entire list. A **doubly linked list** solves this by giving each node a pointer to both the **next** and **previous** nodes.

```
Singly linked:
head → [3] → [7] → [1] → [9] → null
       Can only go →

Doubly linked:
null ← [3] ⇄ [7] ⇄ [1] ⇄ [9] → null
        Can go ← and →
```

### The node

```
Doubly Linked Node:
┌──────┬───────┬──────┐
│ prev │ data  │ next │
└──────┴───────┴──────┘
```

### Properties

| Aspect | Singly | Doubly |
|--------|--------|--------|
| Memory per node | data + 1 pointer | data + 2 pointers |
| Traverse forward | Yes | Yes |
| Traverse backward | No | Yes |
| Delete given node | O(n) — need predecessor | O(1) — have prev pointer |
| Insert before node | O(n) — need predecessor | O(1) — have prev pointer |

The tradeoff: more memory per node (extra pointer), but O(1) deletion when you have a reference to the node.

## Pseudocode

### Insert at head

```
FUNCTION insertAtHead(head, tail, data)
    SET newNode ← NEW Node(data)
    SET newNode.next ← head
    SET newNode.prev ← null
    IF head ≠ null
        SET head.prev ← newNode
    ELSE
        SET tail ← newNode          // list was empty, new node is also tail
    SET head ← newNode
```

### Insert at tail

```
FUNCTION insertAtTail(head, tail, data)
    SET newNode ← NEW Node(data)
    SET newNode.prev ← tail
    SET newNode.next ← null
    IF tail ≠ null
        SET tail.next ← newNode
    ELSE
        SET head ← newNode          // list was empty, new node is also head
    SET tail ← newNode
```

### Delete a specific node

This is where doubly linked lists shine — O(1) deletion when you have the node:

```
FUNCTION deleteNode(head, tail, node)
    IF node.prev ≠ null
        SET node.prev.next ← node.next
    ELSE
        SET head ← node.next       // deleting the head

    IF node.next ≠ null
        SET node.next.prev ← node.prev
    ELSE
        SET tail ← node.prev       // deleting the tail
```

```
Delete [7] from: null ← [3] ⇄ [7] ⇄ [1] → null
  node.prev ([3]).next = node.next ([1])
  node.next ([1]).prev = node.prev ([3])
Result:          null ← [3] ⇄ [1] → null
```

## JavaScript Implementation

```javascript
// doubly-linked-list.js

class DNode {
    constructor(data) {
        this.data = data;
        this.prev = null;
        this.next = null;
    }
}

class DoublyLinkedList {
    constructor() {
        this.head = null;
        this.tail = null;
        this.size = 0;
    }

    // === INSERT ===

    insertAtHead(data) {
        const newNode = new DNode(data);
        newNode.next = this.head;

        if (this.head !== null) {
            this.head.prev = newNode;
        } else {
            this.tail = newNode;    // first element
        }
        this.head = newNode;
        this.size++;
    }

    insertAtTail(data) {
        const newNode = new DNode(data);
        newNode.prev = this.tail;

        if (this.tail !== null) {
            this.tail.next = newNode;
        } else {
            this.head = newNode;    // first element
        }
        this.tail = newNode;
        this.size++;
    }

    insertAt(data, position) {
        if (position <= 0) { this.insertAtHead(data); return; }
        if (position >= this.size) { this.insertAtTail(data); return; }

        // Walk to the node currently at `position`
        let current = this.head;
        for (let i = 0; i < position; i++) {
            current = current.next;
        }

        // Insert before `current`
        const newNode = new DNode(data);
        newNode.next = current;
        newNode.prev = current.prev;
        current.prev.next = newNode;
        current.prev = newNode;
        this.size++;
    }

    // === DELETE ===

    // O(1) deletion when you have the node reference
    deleteNode(node) {
        if (node.prev !== null) {
            node.prev.next = node.next;
        } else {
            this.head = node.next;
        }

        if (node.next !== null) {
            node.next.prev = node.prev;
        } else {
            this.tail = node.prev;
        }

        this.size--;
        return node.data;
    }

    deleteFromHead() {
        if (this.head === null) return undefined;
        return this.deleteNode(this.head);
    }

    deleteFromTail() {
        if (this.tail === null) return undefined;
        return this.deleteNode(this.tail);
    }

    deleteByValue(target) {
        let current = this.head;
        while (current !== null) {
            if (current.data === target) {
                this.deleteNode(current);
                return true;
            }
            current = current.next;
        }
        return false;
    }

    // === SEARCH ===

    search(target) {
        let current = this.head;
        let index = 0;
        while (current !== null) {
            if (current.data === target) return index;
            current = current.next;
            index++;
        }
        return -1;
    }

    // Get node reference (for O(1) deletion later)
    getNode(index) {
        if (index < 0 || index >= this.size) return null;

        // Optimization: start from whichever end is closer
        let current;
        if (index < this.size / 2) {
            current = this.head;
            for (let i = 0; i < index; i++) current = current.next;
        } else {
            current = this.tail;
            for (let i = this.size - 1; i > index; i--) current = current.prev;
        }
        return current;
    }

    // === TRAVERSAL ===

    printForward() {
        const parts = [];
        let current = this.head;
        while (current !== null) {
            parts.push(current.data);
            current = current.next;
        }
        console.log("Forward:  " + (parts.length > 0 ? parts.join(" ⇄ ") : "(empty)") + ` (size: ${this.size})`);
    }

    printBackward() {
        const parts = [];
        let current = this.tail;
        while (current !== null) {
            parts.push(current.data);
            current = current.prev;
        }
        console.log("Backward: " + (parts.length > 0 ? parts.join(" ⇄ ") : "(empty)"));
    }
}

// === TESTING ===

const list = new DoublyLinkedList();

console.log("=== Insert at head ===");
list.insertAtHead(3);
list.insertAtHead(2);
list.insertAtHead(1);
list.printForward();
list.printBackward();

console.log("\n=== Insert at tail ===");
list.insertAtTail(4);
list.insertAtTail(5);
list.printForward();
list.printBackward();

console.log("\n=== Insert at position ===");
list.insertAt(99, 2);
list.printForward();   // 1 ⇄ 2 ⇄ 99 ⇄ 3 ⇄ 4 ⇄ 5

console.log("\n=== Delete from head and tail ===");
console.log(`Deleted head: ${list.deleteFromHead()}`);
console.log(`Deleted tail: ${list.deleteFromTail()}`);
list.printForward();   // 2 ⇄ 99 ⇄ 3 ⇄ 4

console.log("\n=== O(1) deletion with node reference ===");
const node = list.getNode(1);  // the 99 node
console.log(`Deleting node with data: ${node.data}`);
list.deleteNode(node);
list.printForward();   // 2 ⇄ 3 ⇄ 4

console.log("\n=== Delete by value ===");
list.deleteByValue(3);
list.printForward();   // 2 ⇄ 4

console.log("\n=== Bidirectional access optimization ===");
const bigList = new DoublyLinkedList();
for (let i = 0; i < 100; i++) bigList.insertAtTail(i);

// getNode starts from the closer end
let start = performance.now();
for (let i = 0; i < 1000; i++) bigList.getNode(5);    // near head → start from head
let headTime = (performance.now() - start).toFixed(3);

start = performance.now();
for (let i = 0; i < 1000; i++) bigList.getNode(95);   // near tail → start from tail
let tailTime = (performance.now() - start).toFixed(3);

console.log(`Access near head (index 5):  ${headTime}ms`);
console.log(`Access near tail (index 95): ${tailTime}ms`);
console.log("Both fast — we start from the closer end!");

// === BUILDING A DEQUE ===

console.log("\n=== Deque operations (double-ended queue) ===");
const deque = new DoublyLinkedList();
deque.insertAtHead(2);
deque.insertAtHead(1);
deque.insertAtTail(3);
deque.insertAtTail(4);
deque.printForward();                  // 1 ⇄ 2 ⇄ 3 ⇄ 4

console.log(`Pop front: ${deque.deleteFromHead()}`);  // 1
console.log(`Pop back:  ${deque.deleteFromTail()}`);  // 4
deque.printForward();                  // 2 ⇄ 3
// All operations are O(1)!
```

## C99 Implementation

```c
/* doubly-linked-list.c */
/* Compile: gcc -std=c99 -Wall doubly-linked-list.c -o doubly-linked-list */

#include <stdio.h>
#include <stdlib.h>

typedef struct DNode {
    int data;
    struct DNode *prev;
    struct DNode *next;
} DNode;

typedef struct {
    DNode *head;
    DNode *tail;
    int size;
} DoublyLinkedList;

DNode *createDNode(int data) {
    DNode *node = malloc(sizeof(DNode));
    node->data = data;
    node->prev = NULL;
    node->next = NULL;
    return node;
}

DoublyLinkedList *createList(void) {
    DoublyLinkedList *list = malloc(sizeof(DoublyLinkedList));
    list->head = NULL;
    list->tail = NULL;
    list->size = 0;
    return list;
}

/* === INSERT === */

void insertAtHead(DoublyLinkedList *list, int data) {
    DNode *newNode = createDNode(data);
    newNode->next = list->head;

    if (list->head != NULL) {
        list->head->prev = newNode;
    } else {
        list->tail = newNode;
    }
    list->head = newNode;
    list->size++;
}

void insertAtTail(DoublyLinkedList *list, int data) {
    DNode *newNode = createDNode(data);
    newNode->prev = list->tail;

    if (list->tail != NULL) {
        list->tail->next = newNode;
    } else {
        list->head = newNode;
    }
    list->tail = newNode;
    list->size++;
}

/* === DELETE === */

int deleteNode(DoublyLinkedList *list, DNode *node) {
    int data = node->data;

    if (node->prev != NULL) {
        node->prev->next = node->next;
    } else {
        list->head = node->next;
    }

    if (node->next != NULL) {
        node->next->prev = node->prev;
    } else {
        list->tail = node->prev;
    }

    free(node);
    list->size--;
    return data;
}

int deleteFromHead(DoublyLinkedList *list) {
    if (list->head == NULL) return -1;
    return deleteNode(list, list->head);
}

int deleteFromTail(DoublyLinkedList *list) {
    if (list->tail == NULL) return -1;
    return deleteNode(list, list->tail);
}

/* === SEARCH === */

DNode *getNode(DoublyLinkedList *list, int index) {
    if (index < 0 || index >= list->size) return NULL;

    DNode *current;
    if (index < list->size / 2) {
        current = list->head;
        for (int i = 0; i < index; i++) current = current->next;
    } else {
        current = list->tail;
        for (int i = list->size - 1; i > index; i--) current = current->prev;
    }
    return current;
}

/* === TRAVERSAL === */

void printForward(DoublyLinkedList *list) {
    printf("Forward:  ");
    DNode *current = list->head;
    while (current != NULL) {
        printf("%d", current->data);
        if (current->next != NULL) printf(" <-> ");
        current = current->next;
    }
    printf(" (size: %d)\n", list->size);
}

void printBackward(DoublyLinkedList *list) {
    printf("Backward: ");
    DNode *current = list->tail;
    while (current != NULL) {
        printf("%d", current->data);
        if (current->prev != NULL) printf(" <-> ");
        current = current->prev;
    }
    printf("\n");
}

/* === FREE === */

void freeDoublyList(DoublyLinkedList *list) {
    DNode *current = list->head;
    while (current != NULL) {
        DNode *next = current->next;
        free(current);
        current = next;
    }
    free(list);
}

int main(void) {
    DoublyLinkedList *list = createList();

    /* Insert at head */
    printf("=== Insert at head ===\n");
    insertAtHead(list, 3);
    insertAtHead(list, 2);
    insertAtHead(list, 1);
    printForward(list);
    printBackward(list);

    /* Insert at tail */
    printf("\n=== Insert at tail ===\n");
    insertAtTail(list, 4);
    insertAtTail(list, 5);
    printForward(list);
    printBackward(list);

    /* Delete from head and tail */
    printf("\n=== Delete ===\n");
    printf("Deleted head: %d\n", deleteFromHead(list));
    printf("Deleted tail: %d\n", deleteFromTail(list));
    printForward(list);   /* 2 <-> 3 <-> 4 */

    /* O(1) deletion by node reference */
    printf("\n=== O(1) deletion ===\n");
    DNode *middle = getNode(list, 1);  /* the 3 node */
    printf("Deleting node: %d\n", middle->data);
    deleteNode(list, middle);
    printForward(list);   /* 2 <-> 4 */

    /* Memory layout */
    printf("\n=== Memory ===\n");
    printf("sizeof(DNode) = %zu bytes\n", sizeof(DNode));
    printf("  int data:     %zu bytes\n", sizeof(int));
    printf("  DNode *prev:  %zu bytes\n", sizeof(DNode *));
    printf("  DNode *next:  %zu bytes\n", sizeof(DNode *));
    printf("Singly node:  %zu bytes (1 pointer)\n", sizeof(int) + sizeof(void *));
    printf("Doubly node:  %zu bytes (2 pointers)\n", sizeof(DNode));

    freeDoublyList(list);

    return 0;
}
```

## Explanation

### The deleteNode advantage

In a singly linked list, deleting a node requires finding its predecessor — an O(n) walk from the head. With a doubly linked list, the predecessor is `node->prev` — already there. Deletion is O(1).

This matters in real-world data structures:
- **LRU Cache** (Phase 24): frequently moves items to the front and removes from the back — O(1) with a doubly linked list
- **Deque (double-ended queue):** insert and remove from both ends in O(1)
- **Undo/redo:** navigate backward and forward through operations

### The getNode optimization

Since we can traverse from either end, we start from whichever is closer:

```javascript
if (index < this.size / 2) {
    // Start from head — closer
} else {
    // Start from tail — closer
}
```

This cuts the average access time in half compared to always starting from the head.

### Four pointers to update

Inserting a node in the middle of a doubly linked list requires updating **four** pointers:

```
Before:  ... ← [A] ⇄ [B] → ...
Insert X between A and B:
  1. X.next = B         (X points forward to B)
  2. X.prev = A         (X points backward to A)
  3. A.next = X         (A points forward to X instead of B)
  4. B.prev = X         (B points backward to X instead of A)
After:   ... ← [A] ⇄ [X] ⇄ [B] → ...
```

The order of steps 1-2 vs 3-4 matters. Set the new node's pointers first, then break the existing links.

### Head and tail pointers

We maintain both `head` and `tail` pointers. This gives us O(1) access to both ends, enabling O(1) insert/delete at either end — making this a perfect foundation for a deque.

## Caution

**"I have more pointer bugs than with singly linked lists."** Expected — double the pointers, double the opportunity for mistakes. Draw diagrams for every operation.

**"I forgot to update the tail pointer."** When deleting the last node, the tail must change. When inserting at the end, the tail must change. Always check both head and tail updates.

**"Is the extra memory worth it?"** Each node has an extra pointer (8 bytes on 64-bit systems). For storing integers, that's significant overhead. For storing large objects, it's negligible. Use doubly linked lists when you need bidirectional traversal or O(1) deletion by node reference.

## Tips

- **Doubly linked lists are the backbone of many advanced data structures:** LRU caches, undo systems, text editor buffers, browser history.
- **The head/tail special cases are the most error-prone part.** Consider using a sentinel/dummy node technique: create permanent dummy head and tail nodes that never get deleted. This eliminates all null checks.
- **For the canvas visualization:** show arrows going both directions between nodes. Animate pointer rewiring for insert/delete.
- Next: circular linked lists — where the tail connects back to the head.

## Practice Exercises

**Exercise 1 — Reverse traversal**
Write `printReverse(list)` that prints the list from tail to head using the `prev` pointers. Then write `reverseDoubly(list)` that reverses the list in-place by swapping every node's `prev` and `next` pointers, then swapping head and tail. Implement in both languages.

**Exercise 2 — Sorted insert**
Write `insertSorted(list, data)` that inserts into a sorted doubly linked list while maintaining sort order. Unlike the singly linked list version, you can use `prev` to simplify the logic. Test with inserting values 5, 3, 8, 1, 7 one at a time. Implement in both languages.

**Exercise 3 — Palindrome check**
Write `isPalindrome(list)` that checks if a doubly linked list reads the same forwards and backwards. Use the two-pointer technique: start one pointer at head and one at tail, walk inward comparing data. This is O(n) time and O(1) space. Implement in both languages.
