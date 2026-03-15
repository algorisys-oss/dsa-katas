---
id: singly-linked-list
phase: 6
phase_title: Linked Lists
sequence: 2
title: Singly Linked List — Insert, Delete, Search
hints:
  - Always think about edge cases — empty list, single element, operating on head vs tail
  - Draw the pointer changes BEFORE you write the code — the order of pointer updates matters
---

## Description

Now that you understand nodes and pointers, let's build a complete singly linked list with all essential operations. The key insight: every operation is about **rewiring pointers**. Get the order right, and everything works. Get it wrong, and you lose nodes or create cycles.

### Core operations

| Operation | Time | Notes |
|-----------|------|-------|
| Insert at head | O(1) | Update head pointer |
| Insert at tail | O(n) or O(1)* | Walk to end, or use tail pointer |
| Insert at position | O(n) | Walk to position, then O(1) rewiring |
| Delete from head | O(1) | Update head pointer |
| Delete by value | O(n) | Find node, then O(1) rewiring |
| Delete at position | O(n) | Walk to position, then O(1) rewiring |
| Search | O(n) | Linear scan |

*O(1) with a tail pointer — we'll implement both ways.

## Pseudocode

### Insert at head

```
FUNCTION insertAtHead(head, data)
    SET newNode ← NEW Node(data)
    SET newNode.next ← head       // new node points to old head
    SET head ← newNode             // head now points to new node
    RETURN head
```

```
Before: head → [3] → [7] → [1] → null
Insert 5 at head:
  newNode = [5]
  newNode.next = head (the [3] node)
  head = newNode
After:  head → [5] → [3] → [7] → [1] → null
```

### Insert at tail

```
FUNCTION insertAtTail(head, data)
    SET newNode ← NEW Node(data)
    IF head = null                 // empty list
        RETURN newNode
    SET current ← head
    WHILE current.next ≠ null      // walk to last node
        SET current ← current.next
    SET current.next ← newNode     // last node now points to new node
    RETURN head
```

### Insert at position

```
FUNCTION insertAtPosition(head, data, position)
    IF position = 0
        RETURN insertAtHead(head, data)
    SET current ← head
    FOR i ← 0 TO position - 2     // stop one before the target position
        IF current = null
            RETURN head            // position out of bounds
        SET current ← current.next
    SET newNode ← NEW Node(data)
    SET newNode.next ← current.next   // new node points to what was after current
    SET current.next ← newNode         // current now points to new node
    RETURN head
```

```
Before: head → [3] → [7] → [1] → null
Insert 5 at position 2:
  Walk to node at position 1 (value 7)
  newNode = [5]
  newNode.next = current.next ([1] node)
  current.next = newNode
After:  head → [3] → [7] → [5] → [1] → null
```

### Delete from head

```
FUNCTION deleteFromHead(head)
    IF head = null
        RETURN null
    SET newHead ← head.next
    RETURN newHead
```

### Delete by value

```
FUNCTION deleteByValue(head, target)
    IF head = null
        RETURN null
    IF head.data = target          // target is the head
        RETURN head.next
    SET current ← head
    WHILE current.next ≠ null
        IF current.next.data = target
            SET current.next ← current.next.next   // skip the target node
            RETURN head
        SET current ← current.next
    RETURN head                    // target not found
```

## JavaScript Implementation

```javascript
// singly-linked-list.js

class Node {
    constructor(data) {
        this.data = data;
        this.next = null;
    }
}

class SinglyLinkedList {
    constructor() {
        this.head = null;
        this.size = 0;
    }

    // === INSERT OPERATIONS ===

    insertAtHead(data) {
        const newNode = new Node(data);
        newNode.next = this.head;
        this.head = newNode;
        this.size++;
    }

    insertAtTail(data) {
        const newNode = new Node(data);
        this.size++;

        if (this.head === null) {
            this.head = newNode;
            return;
        }

        let current = this.head;
        while (current.next !== null) {
            current = current.next;
        }
        current.next = newNode;
    }

    insertAt(data, position) {
        if (position < 0 || position > this.size) {
            console.log(`Position ${position} out of bounds (size: ${this.size})`);
            return;
        }

        if (position === 0) {
            this.insertAtHead(data);
            return;
        }

        const newNode = new Node(data);
        let current = this.head;
        for (let i = 0; i < position - 1; i++) {
            current = current.next;
        }

        newNode.next = current.next;
        current.next = newNode;
        this.size++;
    }

    // === DELETE OPERATIONS ===

    deleteFromHead() {
        if (this.head === null) return undefined;

        const data = this.head.data;
        this.head = this.head.next;
        this.size--;
        return data;
    }

    deleteFromTail() {
        if (this.head === null) return undefined;

        if (this.head.next === null) {
            const data = this.head.data;
            this.head = null;
            this.size--;
            return data;
        }

        let current = this.head;
        while (current.next.next !== null) {
            current = current.next;
        }
        const data = current.next.data;
        current.next = null;
        this.size--;
        return data;
    }

    deleteByValue(target) {
        if (this.head === null) return false;

        if (this.head.data === target) {
            this.head = this.head.next;
            this.size--;
            return true;
        }

        let current = this.head;
        while (current.next !== null) {
            if (current.next.data === target) {
                current.next = current.next.next;
                this.size--;
                return true;
            }
            current = current.next;
        }
        return false;  // not found
    }

    deleteAt(position) {
        if (position < 0 || position >= this.size) return undefined;

        if (position === 0) return this.deleteFromHead();

        let current = this.head;
        for (let i = 0; i < position - 1; i++) {
            current = current.next;
        }

        const data = current.next.data;
        current.next = current.next.next;
        this.size--;
        return data;
    }

    // === SEARCH OPERATIONS ===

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

    contains(target) {
        return this.search(target) !== -1;
    }

    get(index) {
        if (index < 0 || index >= this.size) return undefined;
        let current = this.head;
        for (let i = 0; i < index; i++) {
            current = current.next;
        }
        return current.data;
    }

    // === UTILITY ===

    print() {
        const parts = [];
        let current = this.head;
        while (current !== null) {
            parts.push(current.data);
            current = current.next;
        }
        console.log(parts.join(" → ") + " → null" + ` (size: ${this.size})`);
    }

    toArray() {
        const arr = [];
        let current = this.head;
        while (current !== null) {
            arr.push(current.data);
            current = current.next;
        }
        return arr;
    }

    isEmpty() {
        return this.head === null;
    }
}

// === TESTING ===

const list = new SinglyLinkedList();

console.log("=== Insert at head ===");
list.insertAtHead(3);
list.insertAtHead(2);
list.insertAtHead(1);
list.print();  // 1 → 2 → 3 → null

console.log("\n=== Insert at tail ===");
list.insertAtTail(4);
list.insertAtTail(5);
list.print();  // 1 → 2 → 3 → 4 → 5 → null

console.log("\n=== Insert at position ===");
list.insertAt(99, 2);   // between 2 and 3
list.print();  // 1 → 2 → 99 → 3 → 4 → 5 → null

list.insertAt(0, 0);    // at head
list.print();  // 0 → 1 → 2 → 99 → 3 → 4 → 5 → null

console.log("\n=== Search ===");
console.log(`Search 99: index ${list.search(99)}`);
console.log(`Search 5:  index ${list.search(5)}`);
console.log(`Search 42: index ${list.search(42)}`);
console.log(`Contains 3: ${list.contains(3)}`);
console.log(`Get index 3: ${list.get(3)}`);

console.log("\n=== Delete from head ===");
console.log(`Deleted: ${list.deleteFromHead()}`);
list.print();

console.log("\n=== Delete from tail ===");
console.log(`Deleted: ${list.deleteFromTail()}`);
list.print();

console.log("\n=== Delete by value ===");
console.log(`Delete 99: ${list.deleteByValue(99)}`);
list.print();

console.log(`Delete 42 (not found): ${list.deleteByValue(42)}`);
list.print();

console.log("\n=== Delete at position ===");
console.log(`Delete at 1: ${list.deleteAt(1)}`);
list.print();

console.log("\n=== Edge cases ===");
const empty = new SinglyLinkedList();
console.log(`Empty list isEmpty: ${empty.isEmpty()}`);
console.log(`Delete from empty: ${empty.deleteFromHead()}`);
console.log(`Search in empty: ${empty.search(1)}`);

const single = new SinglyLinkedList();
single.insertAtHead(42);
single.print();
console.log(`Delete only element: ${single.deleteFromHead()}`);
single.print();
console.log(`Now isEmpty: ${single.isEmpty()}`);

// === OPERATION COUNTING ===

console.log("\n=== Operations comparison ===");
console.log("Building list of 1000 elements:");

const headList = new SinglyLinkedList();
let start = performance.now();
for (let i = 0; i < 1000; i++) headList.insertAtHead(i);
let headTime = (performance.now() - start).toFixed(3);

const tailList = new SinglyLinkedList();
start = performance.now();
for (let i = 0; i < 1000; i++) tailList.insertAtTail(i);
let tailTime = (performance.now() - start).toFixed(3);

console.log(`  1000 insertAtHead: ${headTime}ms (each is O(1))`);
console.log(`  1000 insertAtTail: ${tailTime}ms (each walks to end — O(n))`);
console.log(`  insertAtTail is ~${Math.round(parseFloat(tailTime) / parseFloat(headTime))}× slower`);
```

## C99 Implementation

```c
/* singly-linked-list.c */
/* Compile: gcc -std=c99 -Wall singly-linked-list.c -o singly-linked-list */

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

void printList(Node *head) {
    Node *current = head;
    while (current != NULL) {
        printf("%d", current->data);
        if (current->next != NULL) printf(" -> ");
        current = current->next;
    }
    printf(" -> null\n");
}

int length(Node *head) {
    int count = 0;
    for (Node *c = head; c != NULL; c = c->next) count++;
    return count;
}

/* === INSERT OPERATIONS === */

Node *insertAtHead(Node *head, int data) {
    Node *newNode = createNode(data);
    newNode->next = head;
    return newNode;
}

Node *insertAtTail(Node *head, int data) {
    Node *newNode = createNode(data);
    if (head == NULL) return newNode;

    Node *current = head;
    while (current->next != NULL) {
        current = current->next;
    }
    current->next = newNode;
    return head;
}

Node *insertAt(Node *head, int data, int position) {
    if (position == 0) return insertAtHead(head, data);

    Node *current = head;
    for (int i = 0; i < position - 1 && current != NULL; i++) {
        current = current->next;
    }
    if (current == NULL) return head;  /* position out of bounds */

    Node *newNode = createNode(data);
    newNode->next = current->next;
    current->next = newNode;
    return head;
}

/* === DELETE OPERATIONS === */

Node *deleteFromHead(Node *head, int *deletedValue) {
    if (head == NULL) {
        *deletedValue = -1;
        return NULL;
    }
    *deletedValue = head->data;
    Node *newHead = head->next;
    free(head);
    return newHead;
}

Node *deleteFromTail(Node *head, int *deletedValue) {
    if (head == NULL) {
        *deletedValue = -1;
        return NULL;
    }
    if (head->next == NULL) {
        *deletedValue = head->data;
        free(head);
        return NULL;
    }

    Node *current = head;
    while (current->next->next != NULL) {
        current = current->next;
    }
    *deletedValue = current->next->data;
    free(current->next);
    current->next = NULL;
    return head;
}

Node *deleteByValue(Node *head, int target, int *found) {
    *found = 0;
    if (head == NULL) return NULL;

    if (head->data == target) {
        Node *newHead = head->next;
        free(head);
        *found = 1;
        return newHead;
    }

    Node *current = head;
    while (current->next != NULL) {
        if (current->next->data == target) {
            Node *toDelete = current->next;
            current->next = toDelete->next;
            free(toDelete);
            *found = 1;
            return head;
        }
        current = current->next;
    }
    return head;
}

Node *deleteAt(Node *head, int position, int *deletedValue) {
    if (head == NULL) {
        *deletedValue = -1;
        return NULL;
    }
    if (position == 0) return deleteFromHead(head, deletedValue);

    Node *current = head;
    for (int i = 0; i < position - 1 && current->next != NULL; i++) {
        current = current->next;
    }
    if (current->next == NULL) {
        *deletedValue = -1;
        return head;
    }

    Node *toDelete = current->next;
    *deletedValue = toDelete->data;
    current->next = toDelete->next;
    free(toDelete);
    return head;
}

/* === SEARCH === */

int search(Node *head, int target) {
    Node *current = head;
    int index = 0;
    while (current != NULL) {
        if (current->data == target) return index;
        current = current->next;
        index++;
    }
    return -1;
}

/* === FREE === */

void freeList(Node *head) {
    while (head != NULL) {
        Node *next = head->next;
        free(head);
        head = next;
    }
}

int main(void) {
    Node *list = NULL;
    int val;

    /* Insert at head */
    printf("=== Insert at head ===\n");
    list = insertAtHead(list, 3);
    list = insertAtHead(list, 2);
    list = insertAtHead(list, 1);
    printList(list);  /* 1 -> 2 -> 3 -> null */

    /* Insert at tail */
    printf("\n=== Insert at tail ===\n");
    list = insertAtTail(list, 4);
    list = insertAtTail(list, 5);
    printList(list);  /* 1 -> 2 -> 3 -> 4 -> 5 -> null */

    /* Insert at position */
    printf("\n=== Insert at position ===\n");
    list = insertAt(list, 99, 2);
    printList(list);  /* 1 -> 2 -> 99 -> 3 -> 4 -> 5 -> null */

    list = insertAt(list, 0, 0);
    printList(list);  /* 0 -> 1 -> 2 -> 99 -> 3 -> 4 -> 5 -> null */

    /* Search */
    printf("\n=== Search ===\n");
    printf("Search 99: index %d\n", search(list, 99));
    printf("Search 5:  index %d\n", search(list, 5));
    printf("Search 42: index %d\n", search(list, 42));

    /* Delete from head */
    printf("\n=== Delete from head ===\n");
    list = deleteFromHead(list, &val);
    printf("Deleted: %d\n", val);
    printList(list);

    /* Delete from tail */
    printf("\n=== Delete from tail ===\n");
    list = deleteFromTail(list, &val);
    printf("Deleted: %d\n", val);
    printList(list);

    /* Delete by value */
    printf("\n=== Delete by value ===\n");
    int found;
    list = deleteByValue(list, 99, &found);
    printf("Delete 99: %s\n", found ? "found" : "not found");
    printList(list);

    list = deleteByValue(list, 42, &found);
    printf("Delete 42: %s\n", found ? "found" : "not found");

    /* Delete at position */
    printf("\n=== Delete at position ===\n");
    list = deleteAt(list, 1, &val);
    printf("Deleted at 1: %d\n", val);
    printList(list);

    /* Edge cases */
    printf("\n=== Edge cases ===\n");
    Node *empty = NULL;
    printf("Length of empty: %d\n", length(empty));
    printf("Search in empty: %d\n", search(empty, 1));

    Node *single = insertAtHead(NULL, 42);
    printList(single);
    single = deleteFromHead(single, &val);
    printf("Deleted only element: %d\n", val);
    printf("Now empty: %s\n", single == NULL ? "yes" : "no");

    freeList(list);

    return 0;
}
```

## Explanation

### The pointer rewiring order matters

When inserting a new node, you must update pointers in the right order:

**Correct (insert after `current`):**
```
1. newNode.next = current.next     // new node points to what's after current
2. current.next = newNode           // current now points to new node
```

**Wrong order:**
```
1. current.next = newNode           // OOPS: lost the pointer to the rest of the list!
2. newNode.next = current.next      // current.next is now newNode — circular reference!
```

Rule: **always set the new node's next pointer BEFORE breaking the existing chain.**

### Deleting requires finding the node BEFORE

To delete a node, you need access to the node **before** it, because you need to update that node's `next` pointer to skip the deleted node:

```
Before: ... → [prev] → [target] → [after] → ...
After:  ... → [prev] → [after] → ...

prev.next = target.next    // skip over target
```

This is why deleting by value requires walking the list with `current.next.data` instead of `current.data` — you need to be one node behind the target.

### The head node is a special case

The head has no "previous node." Every operation must handle the head case separately:

- **Insert at head:** update the head pointer
- **Delete head:** update the head pointer
- **Delete by value when target is head:** update the head pointer

In C, we handle this by returning the (possibly new) head from every function. In JavaScript, the class stores `this.head`.

### Why we track size

Maintaining a `size` counter lets us:
- Return the length in O(1) instead of O(n)
- Validate position bounds without traversing
- Check isEmpty() in O(1)

The cost: we must remember to update `size` in every insert and delete. Forgetting causes subtle bugs.

## Caution

**"I updated pointers in the wrong order and lost half my list."** This is the most common linked list bug. Draw the diagram. Number the pointer changes. Execute them in order on paper before coding.

**"I forgot to free the deleted node in C."** Memory leak. Every `createNode` (malloc) must eventually have a matching `free`. When you delete a node, free it.

**"My delete function crashes when the list has one element."** Single-element lists are edge cases — the head and tail are the same node. Test: empty list, single element, deleting the head, deleting the tail.

## Tips

- **Test every operation on: empty list, single element, head, middle, tail.** These are the five edge cases for linked list operations.
- **In C, return the head from every mutating function.** The head might change (insert at head, delete head). The caller must update their pointer.
- **The "previous node" pattern comes up again in doubly linked lists,** where each node has a `prev` pointer that eliminates this awkwardness.
- Next: doubly linked lists — where every node knows both its predecessor and successor.

## Practice Exercises

**Exercise 1 — Insert sorted**
Write `insertSorted(head, data)` that inserts a new node into an already-sorted list so that it remains sorted. Test with inserting 5 into `1 → 3 → 7 → 9 → null` (result: `1 → 3 → 5 → 7 → 9`). Handle edge cases: empty list, insert at head, insert at tail. Implement in both languages.

**Exercise 2 — Reverse a linked list**
Write `reverseList(head)` that reverses a singly linked list in-place (no new nodes). Use three pointers: `prev`, `current`, `next`. Trace through `1 → 2 → 3 → null`. This is a classic interview question. Implement in both languages.

**Exercise 3 — Remove duplicates from sorted list**
Write `removeDuplicates(head)` that removes duplicate values from a sorted linked list. For example, `1 → 1 → 2 → 3 → 3 → 3 → 4 → null` becomes `1 → 2 → 3 → 4 → null`. Don't forget to free removed nodes in C. Implement in both languages.
