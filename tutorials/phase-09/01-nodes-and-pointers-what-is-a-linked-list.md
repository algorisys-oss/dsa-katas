---
id: what-is-a-linked-list
phase: 9
phase_title: Linked Lists
sequence: 1
title: Nodes and Pointers — What Is a Linked List
hints:
  - A linked list is a chain of nodes — each node holds a value and a pointer to the next node
  - Unlike arrays, linked list elements are scattered in memory, connected by pointers
---

## Description

An array stores elements side-by-side in memory — element 0, then element 1, then element 2, all contiguous. A **linked list** takes a completely different approach: elements can live **anywhere** in memory, and each element stores a **pointer** to the next one.

Think of a scavenger hunt. Each clue tells you where to find the next clue. You don't need all the clues in one place — you just follow the chain. A linked list works the same way.

### The node

The building block of a linked list is a **node**. Each node contains:
1. **Data** — the value stored at this position
2. **Next pointer** — the address of the next node (or null if this is the last node)

```
Node:
┌───────┬──────┐
│ data  │ next │──→ (points to another node or null)
└───────┴──────┘
```

### The linked list

A linked list is a chain of nodes:

```
head
 │
 ▼
┌───┬───┐    ┌───┬───┐    ┌───┬───┐    ┌───┬──────┐
│ 3 │ ──┼──→ │ 7 │ ──┼──→ │ 1 │ ──┼──→ │ 9 │ null │
└───┴───┘    └───┴───┘    └───┴───┘    └───┴──────┘
```

The **head** pointer points to the first node. To access any element, you start at the head and follow the chain. There's no random access — you can't jump to the 3rd element directly like `arr[2]`.

### Arrays vs linked lists — first look

| Operation | Array | Linked List |
|-----------|-------|-------------|
| Access by index | O(1) | O(n) — must walk from head |
| Insert at front | O(n) — shift everything | O(1) — just update head |
| Insert at end | O(1) amortized | O(n) — must walk to end* |
| Insert at middle | O(n) — shift elements | O(1) — if you have the node* |
| Delete from front | O(n) — shift everything | O(1) — just update head |
| Memory layout | Contiguous | Scattered |
| Extra memory | None | One pointer per node |

*With a tail pointer, insert at end is O(1). We'll see this in tutorial 02.

The fundamental tradeoff: arrays give you O(1) access but O(n) insertion. Linked lists give you O(1) insertion (at known positions) but O(n) access.

## Pseudocode

### Defining a node

```
STRUCTURE Node
    data    // the value
    next    // pointer to the next node (or null)
```

### Creating a linked list by hand

```
// Create three nodes
SET node1 ← NEW Node(data: 3, next: null)
SET node2 ← NEW Node(data: 7, next: null)
SET node3 ← NEW Node(data: 1, next: null)

// Link them together
SET node1.next ← node2
SET node2.next ← node3

// node1 is the head of the list: 3 → 7 → 1 → null
SET head ← node1
```

### Traversing a linked list

```
FUNCTION printList(head)
    SET current ← head
    WHILE current ≠ null
        PRINT current.data
        SET current ← current.next
```

Trace for `3 → 7 → 1 → null`:
```
current = node1 (data: 3) → print 3, move to node2
current = node2 (data: 7) → print 7, move to node3
current = node3 (data: 1) → print 1, move to null
current = null → stop
```

### Counting nodes

```
FUNCTION length(head)
    SET count ← 0
    SET current ← head
    WHILE current ≠ null
        SET count ← count + 1
        SET current ← current.next
    RETURN count
```

### Searching

```
FUNCTION search(head, target)
    SET current ← head
    WHILE current ≠ null
        IF current.data = target
            RETURN true
        SET current ← current.next
    RETURN false
```

This is linear search — O(n) — just like on arrays. But unlike arrays, we can't use binary search because there's no random access.

## JavaScript Implementation

```javascript
// linked-list-intro.js

// === NODE CLASS ===

class Node {
    constructor(data) {
        this.data = data;
        this.next = null;
    }
}

// === BUILDING A LIST BY HAND ===

console.log("=== Building a list ===");
const node1 = new Node(3);
const node2 = new Node(7);
const node3 = new Node(1);
const node4 = new Node(9);

node1.next = node2;
node2.next = node3;
node3.next = node4;

let head = node1;  // head points to the first node

// Let's look at what we built
console.log("node1:", node1.data, "→", node1.next.data);
console.log("node2:", node2.data, "→", node2.next.data);
console.log("node3:", node3.data, "→", node3.next.data);
console.log("node4:", node4.data, "→", node4.next);  // null

// === TRAVERSAL ===

function printList(head) {
    let current = head;
    const parts = [];
    while (current !== null) {
        parts.push(current.data);
        current = current.next;
    }
    console.log(parts.join(" → ") + " → null");
}

console.log("\n=== Traversal ===");
printList(head);  // 3 → 7 → 1 → 9 → null

// === LENGTH ===

function length(head) {
    let count = 0;
    let current = head;
    while (current !== null) {
        count++;
        current = current.next;
    }
    return count;
}

console.log("\n=== Length ===");
console.log(`Length: ${length(head)}`);  // 4
console.log(`Empty list length: ${length(null)}`);  // 0

// === SEARCH ===

function search(head, target) {
    let current = head;
    let position = 0;
    while (current !== null) {
        if (current.data === target) return position;
        current = current.next;
        position++;
    }
    return -1;
}

console.log("\n=== Search ===");
console.log(`Search for 7: position ${search(head, 7)}`);
console.log(`Search for 9: position ${search(head, 9)}`);
console.log(`Search for 5: position ${search(head, 5)}`);

// === GET NTH ELEMENT ===

function getNth(head, n) {
    let current = head;
    let index = 0;
    while (current !== null) {
        if (index === n) return current.data;
        current = current.next;
        index++;
    }
    return undefined;  // out of bounds
}

console.log("\n=== Get Nth element ===");
console.log(`Element 0: ${getNth(head, 0)}`);  // 3
console.log(`Element 2: ${getNth(head, 2)}`);  // 1
console.log(`Element 5: ${getNth(head, 5)}`);  // undefined

// === HELPER: BUILD LIST FROM ARRAY ===

function buildList(arr) {
    if (arr.length === 0) return null;

    const head = new Node(arr[0]);
    let current = head;
    for (let i = 1; i < arr.length; i++) {
        current.next = new Node(arr[i]);
        current = current.next;
    }
    return head;
}

console.log("\n=== Build from array ===");
const list1 = buildList([10, 20, 30, 40, 50]);
printList(list1);

const list2 = buildList([42]);
printList(list2);

const list3 = buildList([]);
printList(list3);  // (empty — null)

// === RECURSIVE TRAVERSAL ===

function printListRec(node) {
    if (node === null) {
        console.log("null");
        return;
    }
    process.stdout.write(`${node.data} → `);
    printListRec(node.next);
}

console.log("\n=== Recursive traversal ===");
printListRec(head);

// === RECURSIVE LENGTH ===

function lengthRec(node) {
    if (node === null) return 0;
    return 1 + lengthRec(node.next);
}

console.log(`\nRecursive length: ${lengthRec(head)}`);

// A linked list IS a recursive structure:
// A list is either:
//   - empty (null)                      ← base case
//   - a node followed by another list   ← recursive case

// === MEMORY COMPARISON ===

console.log("\n=== Memory overhead ===");
console.log("Array of 4 ints:  4 × 4 bytes = 16 bytes (contiguous)");
console.log("Linked list of 4: 4 × (4 + 8) bytes = 48 bytes (data + pointer)");
console.log("Linked list uses 3× more memory for integers.");
console.log("The pointer overhead matters less for large objects.");
```

## C99 Implementation

```c
/* linked-list-intro.c */
/* Compile: gcc -std=c99 -Wall linked-list-intro.c -o linked-list-intro */

#include <stdio.h>
#include <stdlib.h>

/* === NODE STRUCTURE === */

typedef struct Node {
    int data;
    struct Node *next;   /* pointer to the next node */
} Node;

/* Create a new node (allocated on the heap) */
Node *createNode(int data) {
    Node *node = malloc(sizeof(Node));
    node->data = data;
    node->next = NULL;
    return node;
}

/* === TRAVERSAL === */

void printList(Node *head) {
    Node *current = head;
    while (current != NULL) {
        printf("%d", current->data);
        if (current->next != NULL) printf(" -> ");
        current = current->next;
    }
    printf(" -> null\n");
}

/* === LENGTH === */

int length(Node *head) {
    int count = 0;
    Node *current = head;
    while (current != NULL) {
        count++;
        current = current->next;
    }
    return count;
}

/* === SEARCH === */

int search(Node *head, int target) {
    Node *current = head;
    int position = 0;
    while (current != NULL) {
        if (current->data == target) return position;
        current = current->next;
        position++;
    }
    return -1;
}

/* === GET NTH === */

int getNth(Node *head, int n, int *found) {
    Node *current = head;
    int index = 0;
    while (current != NULL) {
        if (index == n) {
            *found = 1;
            return current->data;
        }
        current = current->next;
        index++;
    }
    *found = 0;
    return -1;
}

/* === BUILD FROM ARRAY === */

Node *buildList(int arr[], int length) {
    if (length == 0) return NULL;

    Node *head = createNode(arr[0]);
    Node *current = head;
    for (int i = 1; i < length; i++) {
        current->next = createNode(arr[i]);
        current = current->next;
    }
    return head;
}

/* === FREE LIST === */

void freeList(Node *head) {
    Node *current = head;
    while (current != NULL) {
        Node *next = current->next;
        free(current);
        current = next;
    }
}

/* === RECURSIVE TRAVERSAL === */

void printListRec(Node *node) {
    if (node == NULL) {
        printf("null\n");
        return;
    }
    printf("%d -> ", node->data);
    printListRec(node->next);
}

/* === RECURSIVE LENGTH === */

int lengthRec(Node *node) {
    if (node == NULL) return 0;
    return 1 + lengthRec(node->next);
}

int main(void) {
    /* Build a list by hand */
    printf("=== Building a list ===\n");
    Node *node1 = createNode(3);
    Node *node2 = createNode(7);
    Node *node3 = createNode(1);
    Node *node4 = createNode(9);

    node1->next = node2;
    node2->next = node3;
    node3->next = node4;

    Node *head = node1;

    printf("node1: %d -> %d\n", node1->data, node1->next->data);
    printf("node2: %d -> %d\n", node2->data, node2->next->data);
    printf("node3: %d -> %d\n", node3->data, node3->next->data);
    printf("node4: %d -> null\n", node4->data);

    /* Traversal */
    printf("\n=== Traversal ===\n");
    printList(head);

    /* Length */
    printf("\n=== Length ===\n");
    printf("Length: %d\n", length(head));
    printf("Empty list length: %d\n", length(NULL));

    /* Search */
    printf("\n=== Search ===\n");
    printf("Search for 7: position %d\n", search(head, 7));
    printf("Search for 9: position %d\n", search(head, 9));
    printf("Search for 5: position %d\n", search(head, 5));

    /* Get Nth */
    printf("\n=== Get Nth element ===\n");
    int found;
    int val;

    val = getNth(head, 0, &found);
    printf("Element 0: %s%s\n", found ? "" : "not found", found ? "" : "");
    if (found) printf("Element 0: %d\n", val);

    val = getNth(head, 2, &found);
    if (found) printf("Element 2: %d\n", val);

    val = getNth(head, 5, &found);
    printf("Element 5: %s\n", found ? "found" : "out of bounds");

    freeList(head);

    /* Build from array */
    printf("\n=== Build from array ===\n");
    int arr1[] = {10, 20, 30, 40, 50};
    Node *list1 = buildList(arr1, 5);
    printList(list1);

    int arr2[] = {42};
    Node *list2 = buildList(arr2, 1);
    printList(list2);

    Node *list3 = buildList(NULL, 0);
    printList(list3);

    /* Recursive */
    printf("\n=== Recursive traversal ===\n");
    printListRec(list1);

    printf("\nRecursive length: %d\n", lengthRec(list1));

    /* Memory */
    printf("\n=== Memory layout ===\n");
    printf("sizeof(Node) = %zu bytes\n", sizeof(Node));
    printf("  int data:    %zu bytes\n", sizeof(int));
    printf("  Node *next:  %zu bytes\n", sizeof(Node *));
    printf("\nA 4-element list uses %zu bytes (vs %zu for an int array)\n",
           4 * sizeof(Node), 4 * sizeof(int));
    printf("Pointer overhead: %.0f%% extra memory\n",
           (double)sizeof(Node *) / sizeof(int) * 100);

    /* Cleanup */
    freeList(list1);
    freeList(list2);

    return 0;
}
```

## Explanation

### Why linked lists exist

If arrays are so good at random access, why do linked lists exist? Because arrays are terrible at insertion and deletion in the middle.

Inserting at position 2 in an array of 1000 elements:
```
[a, b, c, d, e, ...]     Insert X at position 2
[a, b, _, c, d, e, ...]   Shift 998 elements right
[a, b, X, c, d, e, ...]   Place X
```

That's 998 element copies — O(n) work. In a linked list:
```
... → b → c → d → ...    Insert X after b
... → b → X → c → d → ... Just rewire two pointers — O(1)!
```

The tradeoff is clear: if you do many insertions/deletions, linked lists win. If you do many random accesses, arrays win.

### Linked lists are recursive structures

A linked list can be defined recursively:
- An empty list is **null**
- A non-empty list is a **node** followed by a **linked list**

This is why recursive functions on linked lists look so natural:

```javascript
function length(node) {
    if (node === null) return 0;          // empty list has length 0
    return 1 + length(node.next);         // 1 + length of the rest
}
```

The `.next` pointer IS the "rest of the list" — the recursive subproblem.

### Memory management in C

In JavaScript, memory management is automatic (garbage collection). In C, you must:

1. **Allocate** each node with `malloc()` when creating it
2. **Free** each node with `free()` when you're done with it
3. **Never lose a pointer** — if you lose the only pointer to a node, that memory is leaked forever

The `freeList()` function is critical:
```c
void freeList(Node *head) {
    while (head != NULL) {
        Node *next = head->next;   // save next BEFORE freeing
        free(head);                 // free current node
        head = next;                // move to saved next
    }
}
```

If you free `head` first without saving `head->next`, you've destroyed the pointer to the rest of the list — memory leak.

### The `->` operator in C

`node->data` is shorthand for `(*node).data`. It means "follow the pointer `node`, then access the `data` field." You'll see `->` everywhere in C linked list code.

## Caution

**"I tried to access list[2] like an array."** Linked lists don't support index-based access. You must traverse from the head. If you need frequent random access, use an array.

**"My C program crashes with a segfault."** Common causes: dereferencing a null pointer (`null->data`), using a freed node, or losing the head pointer. Always check for null before accessing `->data` or `->next`.

**"I forgot to free the list in C."** Memory leak. In a long-running program, this adds up. Always pair `malloc` with `free`. JavaScript handles this automatically.

## Tips

- **The traversal pattern `while (current !== null)` is the linked list equivalent of `for (let i = 0; i < n; i++)` for arrays.** You'll write this loop hundreds of times.
- **Always draw diagrams.** Linked list bugs are almost always pointer rewiring mistakes. Draw the nodes, draw the arrows, trace through your code.
- **A linked list is a recursive structure,** so recursive solutions are often natural. But iterative solutions avoid stack overflow for long lists.
- Next: the full singly linked list with insert, delete, and search operations.

## Practice Exercises

**Exercise 1 — Sum and average**
Write `sumList(head)` that returns the sum of all elements, and `averageList(head)` that returns the average. Handle the empty list case. Implement iteratively and recursively in both languages.

**Exercise 2 — Find last element**
Write `getLast(head)` that returns the data in the last node. Write it both iteratively (traverse until `current.next === null`) and recursively. What should it return for an empty list? Implement in both languages.

**Exercise 3 — Convert to array**
Write `toArray(head)` that converts a linked list to an array (JavaScript: return an array, C: fill a pre-allocated array and return the count). Then write `fromArray(arr)` that converts an array to a linked list (we already have `buildList` — make sure you understand how it works). Implement in both languages.
