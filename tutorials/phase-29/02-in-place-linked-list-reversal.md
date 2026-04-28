---
id: in-place-linked-list-reversal
phase: 29
phase_title: Linked List Patterns
sequence: 2
title: In-Place Linked List Reversal
hints:
  - Use three pointers — prev, current, next — and flip one link per iteration
  - For partial reversal, save the nodes at the boundaries to stitch back together
  - For k-group reversal, first check if k nodes remain before reversing
---

## Description

Back in Phase 09 you learned how linked lists work — nodes connected by `next` pointers. Now we are going to master one of the most important patterns you will ever encounter with linked lists: **reversing them in place**.

The core idea is beautifully simple. You walk through the list one node at a time, and at each step you flip the current node's `next` pointer so it points backward instead of forward. To pull this off without losing your place, you need exactly three pointers: `prev`, `current`, and `next`.

Think of it like turning around a line of people holding hands. You start at the front, tap each person on the shoulder, and tell them to face the other way and grab the hand of the person who was behind them. You need to remember who was next in the original line before you turn each person around — otherwise you lose the chain.

This pattern is a fundamental building block that extends far beyond simple full reversal. Once you master the three-pointer technique, you can apply it to:

- **Reverse a sublist** — reverse only the nodes between positions `m` and `n`, leaving the rest untouched.
- **Reverse in groups of k** — break the list into chunks of `k` nodes and reverse each chunk independently.
- **Palindrome checking** — reverse the second half of the list and compare it to the first half.

**Pattern recognition triggers**: whenever you see a problem that says "reverse a linked list", "reverse between positions", "reverse every k nodes", or "check if a linked list is a palindrome", your brain should immediately jump to this in-place reversal technique.

## Pseudocode

### Full Reversal

```
FUNCTION reverseList(head)
    prev ← NULL
    curr ← head

    WHILE curr ≠ NULL
        next ← curr.next       // save the next node before we break the link
        curr.next ← prev       // flip the pointer backward
        prev ← curr            // advance prev one step
        curr ← next            // advance curr one step

    RETURN prev                 // prev is now the new head
```

### Reverse Between Positions m and n

```
FUNCTION reverseBetween(head, m, n)
    IF head = NULL OR m = n
        RETURN head

    dummy ← new Node(0)        // dummy node simplifies edge cases
    dummy.next ← head
    beforeStart ← dummy

    // Walk to the node just before position m
    FOR i ← 1 TO m - 1
        beforeStart ← beforeStart.next

    // 'start' is the first node in the sublist to reverse
    start ← beforeStart.next

    // Reverse (n - m) links
    FOR i ← 1 TO n - m
        nodeToMove ← start.next
        start.next ← nodeToMove.next
        nodeToMove.next ← beforeStart.next
        beforeStart.next ← nodeToMove

    RETURN dummy.next
```

### Reverse in Groups of k

```
FUNCTION reverseKGroup(head, k)
    // First, check if there are at least k nodes remaining
    check ← head
    FOR i ← 1 TO k
        IF check = NULL
            RETURN head         // fewer than k nodes left — don't reverse
        check ← check.next

    // Reverse the first k nodes using the standard technique
    prev ← NULL
    curr ← head
    FOR i ← 1 TO k
        next ← curr.next
        curr.next ← prev
        prev ← curr
        curr ← next

    // head is now the tail of the reversed group
    // Recursively reverse the remaining list and connect it
    head.next ← reverseKGroup(curr, k)

    RETURN prev                 // prev is the new head of this group
```

## JavaScript Implementation

```javascript
// ============================================================
// In-Place Linked List Reversal — JavaScript
// ============================================================

class ListNode {
  constructor(val, next = null) {
    this.val = val;
    this.next = next;
  }
}

// Helper: build a linked list from an array
function buildList(arr) {
  let head = null;
  for (let i = arr.length - 1; i >= 0; i--) {
    head = new ListNode(arr[i], head);
  }
  return head;
}

// Helper: convert a linked list to a string for display
function listToString(head) {
  const parts = [];
  let curr = head;
  while (curr !== null) {
    parts.push(curr.val);
    curr = curr.next;
  }
  return parts.join(" -> ") + " -> NULL";
}

// -----------------------------------------------------------
// 1. Reverse an entire linked list
// -----------------------------------------------------------
function reverseList(head) {
  let prev = null;
  let curr = head;

  while (curr !== null) {
    const next = curr.next;   // save next before breaking the link
    curr.next = prev;         // flip the pointer backward
    prev = curr;              // move prev forward
    curr = next;              // move curr forward
  }

  return prev;                // prev is now the new head
}

// -----------------------------------------------------------
// 2. Reverse a sublist from position m to position n (1-indexed)
// -----------------------------------------------------------
function reverseBetween(head, m, n) {
  if (head === null || m === n) return head;

  // Dummy node to handle the case where m = 1
  const dummy = new ListNode(0);
  dummy.next = head;
  let beforeStart = dummy;

  // Walk to the node just before position m
  for (let i = 1; i < m; i++) {
    beforeStart = beforeStart.next;
  }

  // start is the first node in the section we reverse
  const start = beforeStart.next;

  // Reverse by repeatedly pulling nodes from after 'start'
  // and inserting them right after 'beforeStart'
  for (let i = 0; i < n - m; i++) {
    const nodeToMove = start.next;
    start.next = nodeToMove.next;       // detach nodeToMove
    nodeToMove.next = beforeStart.next;  // point it to current front
    beforeStart.next = nodeToMove;       // place it at front of sublist
  }

  return dummy.next;
}

// -----------------------------------------------------------
// 3. Reverse nodes in groups of k
// -----------------------------------------------------------
function reverseKGroup(head, k) {
  // Check if k nodes remain
  let check = head;
  for (let i = 0; i < k; i++) {
    if (check === null) return head;  // fewer than k nodes — stop
    check = check.next;
  }

  // Reverse the first k nodes
  let prev = null;
  let curr = head;
  for (let i = 0; i < k; i++) {
    const next = curr.next;
    curr.next = prev;
    prev = curr;
    curr = next;
  }

  // head is now the tail of the reversed group
  // Connect it to the result of reversing the rest
  head.next = reverseKGroup(curr, k);

  return prev;
}

// ======================== TEST CASES ========================

// Test 1: Full reversal
console.log("=== Full Reversal ===");
let list1 = buildList([1, 2, 3, 4, 5]);
console.log("Before:", listToString(list1));
list1 = reverseList(list1);
console.log("After: ", listToString(list1));

// Test 2: Reverse between positions 2 and 4
console.log("\n=== Reverse Between (m=2, n=4) ===");
let list2 = buildList([1, 2, 3, 4, 5]);
console.log("Before:", listToString(list2));
list2 = reverseBetween(list2, 2, 4);
console.log("After: ", listToString(list2));

// Test 3: Reverse in groups of 3
console.log("\n=== Reverse in Groups of k=3 ===");
let list3 = buildList([1, 2, 3, 4, 5, 6, 7, 8]);
console.log("Before:", listToString(list3));
list3 = reverseKGroup(list3, 3);
console.log("After: ", listToString(list3));

// Test 4: Reverse in groups of 2
console.log("\n=== Reverse in Groups of k=2 ===");
let list4 = buildList([1, 2, 3, 4, 5]);
console.log("Before:", listToString(list4));
list4 = reverseKGroup(list4, 2);
console.log("After: ", listToString(list4));

// Expected output:
// === Full Reversal ===
// Before: 1 -> 2 -> 3 -> 4 -> 5 -> NULL
// After:  5 -> 4 -> 3 -> 2 -> 1 -> NULL
//
// === Reverse Between (m=2, n=4) ===
// Before: 1 -> 2 -> 3 -> 4 -> 5 -> NULL
// After:  1 -> 4 -> 3 -> 2 -> 5 -> NULL
//
// === Reverse in Groups of k=3 ===
// Before: 1 -> 2 -> 3 -> 4 -> 5 -> 6 -> 7 -> 8 -> NULL
// After:  3 -> 2 -> 1 -> 6 -> 5 -> 4 -> 7 -> 8 -> NULL
//
// === Reverse in Groups of k=2 ===
// Before: 1 -> 2 -> 3 -> 4 -> 5 -> NULL
// After:  2 -> 1 -> 4 -> 3 -> 5 -> NULL
```

## C99 Implementation

```c
/* ============================================================
 * In-Place Linked List Reversal — C99
 * Compile: gcc -std=c99 -Wall -o reversal reversal.c
 * ============================================================ */

#include <stdio.h>
#include <stdlib.h>

typedef struct Node {
    int val;
    struct Node *next;
} Node;

/* Create a new node on the heap */
Node *createNode(int val) {
    Node *node = (Node *)malloc(sizeof(Node));
    if (!node) {
        fprintf(stderr, "malloc failed\n");
        exit(1);
    }
    node->val = val;
    node->next = NULL;
    return node;
}

/* Build a linked list from an array */
Node *buildList(int *arr, int size) {
    if (size == 0) return NULL;
    Node *head = createNode(arr[0]);
    Node *curr = head;
    for (int i = 1; i < size; i++) {
        curr->next = createNode(arr[i]);
        curr = curr->next;
    }
    return head;
}

/* Print a linked list */
void printList(Node *head) {
    Node *curr = head;
    while (curr != NULL) {
        printf("%d -> ", curr->val);
        curr = curr->next;
    }
    printf("NULL\n");
}

/* Free all nodes in a linked list */
void freeList(Node *head) {
    while (head != NULL) {
        Node *tmp = head;
        head = head->next;
        free(tmp);
    }
}

/* -----------------------------------------------------------
 * 1. Reverse an entire linked list
 * ----------------------------------------------------------- */
Node *reverseList(Node *head) {
    Node *prev = NULL;
    Node *curr = head;

    while (curr != NULL) {
        Node *next = curr->next;  /* save next before breaking link */
        curr->next = prev;        /* flip the pointer backward */
        prev = curr;              /* advance prev */
        curr = next;              /* advance curr */
    }

    return prev;  /* new head */
}

/* -----------------------------------------------------------
 * 2. Reverse a sublist from position m to n (1-indexed)
 * ----------------------------------------------------------- */
Node *reverseBetween(Node *head, int m, int n) {
    if (head == NULL || m == n) return head;

    /* Dummy node simplifies edge cases (m = 1) */
    Node dummy = {0, head};
    Node *beforeStart = &dummy;

    /* Walk to the node just before position m */
    for (int i = 1; i < m; i++) {
        beforeStart = beforeStart->next;
    }

    Node *start = beforeStart->next;

    /* Reverse by pulling nodes from after start to the front */
    for (int i = 0; i < n - m; i++) {
        Node *nodeToMove = start->next;
        start->next = nodeToMove->next;
        nodeToMove->next = beforeStart->next;
        beforeStart->next = nodeToMove;
    }

    return dummy.next;
}

/* -----------------------------------------------------------
 * 3. Reverse nodes in groups of k
 * ----------------------------------------------------------- */
Node *reverseKGroup(Node *head, int k) {
    /* Check if k nodes remain */
    Node *check = head;
    for (int i = 0; i < k; i++) {
        if (check == NULL) return head;  /* fewer than k — stop */
        check = check->next;
    }

    /* Reverse the first k nodes */
    Node *prev = NULL;
    Node *curr = head;
    for (int i = 0; i < k; i++) {
        Node *next = curr->next;
        curr->next = prev;
        prev = curr;
        curr = next;
    }

    /* head is now the tail — connect to result of remaining */
    head->next = reverseKGroup(curr, k);

    return prev;
}

int main(void) {
    /* Test 1: Full reversal */
    printf("=== Full Reversal ===\n");
    int a1[] = {1, 2, 3, 4, 5};
    Node *list1 = buildList(a1, 5);
    printf("Before: "); printList(list1);
    list1 = reverseList(list1);
    printf("After:  "); printList(list1);
    freeList(list1);

    /* Test 2: Reverse between positions 2 and 4 */
    printf("\n=== Reverse Between (m=2, n=4) ===\n");
    int a2[] = {1, 2, 3, 4, 5};
    Node *list2 = buildList(a2, 5);
    printf("Before: "); printList(list2);
    list2 = reverseBetween(list2, 2, 4);
    printf("After:  "); printList(list2);
    freeList(list2);

    /* Test 3: Reverse in groups of 3 */
    printf("\n=== Reverse in Groups of k=3 ===\n");
    int a3[] = {1, 2, 3, 4, 5, 6, 7, 8};
    Node *list3 = buildList(a3, 8);
    printf("Before: "); printList(list3);
    list3 = reverseKGroup(list3, 3);
    printf("After:  "); printList(list3);
    freeList(list3);

    /* Test 4: Reverse in groups of 2 */
    printf("\n=== Reverse in Groups of k=2 ===\n");
    int a4[] = {1, 2, 3, 4, 5};
    Node *list4 = buildList(a4, 5);
    printf("Before: "); printList(list4);
    list4 = reverseKGroup(list4, 2);
    printf("After:  "); printList(list4);
    freeList(list4);

    return 0;
}

/* Expected output:
 * === Full Reversal ===
 * Before: 1 -> 2 -> 3 -> 4 -> 5 -> NULL
 * After:  5 -> 4 -> 3 -> 2 -> 1 -> NULL
 *
 * === Reverse Between (m=2, n=4) ===
 * Before: 1 -> 2 -> 3 -> 4 -> 5 -> NULL
 * After:  1 -> 4 -> 3 -> 2 -> 5 -> NULL
 *
 * === Reverse in Groups of k=3 ===
 * Before: 1 -> 2 -> 3 -> 4 -> 5 -> 6 -> 7 -> 8 -> NULL
 * After:  3 -> 2 -> 1 -> 6 -> 5 -> 4 -> 7 -> 8 -> NULL
 *
 * === Reverse in Groups of k=2 ===
 * Before: 1 -> 2 -> 3 -> 4 -> 5 -> NULL
 * After:  2 -> 1 -> 4 -> 3 -> 5 -> NULL
 */
```

## Explanation

### The Three-Pointer Dance (Full Reversal)

Let's trace through reversing the list `1 -> 2 -> 3 -> NULL` step by step. Watch how `prev`, `curr`, and `next` move together like a carefully choreographed dance.

**Initial state:**

```
prev   curr
 |      |
NULL   [1] -> [2] -> [3] -> NULL
```

**Step 1:** Save `next = curr.next` (which is `[2]`). Flip `curr.next` to point to `prev`. Advance both `prev` and `curr`.

```
       prev   curr
        |      |
NULL <- [1]   [2] -> [3] -> NULL
                next saved [2] before the flip
```

**Step 2:** Save `next = curr.next` (which is `[3]`). Flip `curr.next` to point to `prev`. Advance.

```
              prev   curr
               |      |
NULL <- [1] <- [2]   [3] -> NULL
```

**Step 3:** Save `next = curr.next` (which is `NULL`). Flip `curr.next` to point to `prev`. Advance.

```
                     prev   curr
                      |      |
NULL <- [1] <- [2] <- [3]  NULL
```

The loop ends because `curr` is `NULL`. We return `prev`, which points to `[3]` — the new head. The list is now `3 -> 2 -> 1 -> NULL`.

### How reverseBetween Stitches the Boundaries

Reversing a sublist is trickier because you need to connect the unreversed parts to the reversed section. Let's trace `reverseBetween([1,2,3,4,5], 2, 4)`.

We use a dummy node to avoid special-casing when `m = 1`. After walking to position `m-1`, we have:

```
[dummy] -> [1] -> [2] -> [3] -> [4] -> [5] -> NULL
            |      |
       beforeStart start
```

Now we repeatedly take the node after `start` and move it to the front of the sublist:

**Iteration 1:** Move `[3]` to front.
```
[dummy] -> [1] -> [3] -> [2] -> [4] -> [5] -> NULL
            |             |
       beforeStart      start (start doesn't move!)
```

**Iteration 2:** Move `[4]` to front.
```
[dummy] -> [1] -> [4] -> [3] -> [2] -> [5] -> NULL
            |                    |
       beforeStart             start
```

Done! The key insight is that `start` never moves — it was the first node in the sublist and it naturally ends up as the last node after reversal. The stitching happens automatically because `beforeStart.next` always points to the current front of the sublist, and `start.next` always points to the first node after the sublist.

### Why reverseKGroup Counts First

The `reverseKGroup` function must check that at least `k` nodes remain before reversing. Without this check, a partial group at the end would get reversed when it should stay in its original order.

The function uses recursion: reverse the first `k` nodes, then recursively handle the rest. After reversing, the original `head` is now the tail of the reversed group, so we connect it to whatever the recursive call returns. This chains all the reversed groups together cleanly.

## Caution

**Losing the next pointer.** This is the single most common bug. If you write `curr.next = prev` before saving `curr.next` into a temporary variable, you have just severed the link to the rest of the list. There is no way to get it back. Always save `next` first.

**Returning the wrong node.** After the reversal loop, `curr` is `NULL` — it has walked off the end of the list. The new head is `prev`, not `curr`. Returning `curr` gives you `NULL`, which looks like an empty list.

**Forgetting to stitch in reverseBetween.** When reversing a sublist, you must connect the node before position `m` to the new front of the reversed section, and the old front (now the tail) to the node after position `n`. The dummy node technique and the "pull to front" approach handle this automatically, but if you try to do it with a plain prev/curr/next reversal you will need to save `beforeStart` and `afterEnd` manually.

**Off-by-one in position counting.** Positions are 1-indexed in these problems. Walking `m - 1` steps from the dummy node lands you at the node just before position `m`. Double-check your loop bounds — drawing it out on paper helps enormously.

**Not checking for fewer than k nodes.** In `reverseKGroup`, if you forget the count check at the top, you will reverse a partial group at the end of the list. Many problems specifically require that partial groups remain unchanged.

## Tips

**Time and space complexity.** All three algorithms run in O(n) time where n is the number of nodes, because each node is visited a constant number of times. The space complexity is O(1) for `reverseList` and `reverseBetween` — you are only using a fixed number of pointers. For `reverseKGroup`, the recursive version uses O(n/k) stack space; you can convert it to an iterative approach for true O(1) space.

**Draw it out.** Whenever you are stuck on a linked list reversal problem, grab a piece of paper and draw boxes with arrows. Label your pointers. Step through one iteration at a time. This technique will save you more debugging time than any other strategy.

**The dummy node trick.** Creating a dummy node that points to `head` is a powerful technique for linked list problems where the head might change. Instead of writing separate logic for "what if m = 1", the dummy node gives you a consistent `beforeStart` node to work with. You will see this trick again and again.

**Iterative vs. recursive.** The iterative three-pointer approach is generally preferred for full reversal because it uses O(1) space. Recursion is elegant for `reverseKGroup` because the structure naturally breaks into subproblems, but be aware that deep recursion on a very long list could cause a stack overflow.

**Building block for harder problems.** Once you have this pattern down, you can tackle problems like "reorder list" (interleave first and second halves), "palindrome linked list" (reverse the second half and compare), and "rotate list" (which is really just finding the right split point and reversing connections).

## Practice Exercises

1. **LC 206 — Reverse Linked List.** Given the head of a singly linked list, reverse the list and return the new head. Implement it both iteratively (three pointers) and recursively. Compare the space complexity of each approach.

2. **LC 92 — Reverse Linked List II.** Given a linked list and two positions `m` and `n`, reverse the nodes from position `m` to position `n` in one pass. Pay special attention to edge cases: what happens when `m = 1`? When `m = n`? When the list has only one node?

3. **LC 25 — Reverse Nodes in k-Group.** Given a linked list and an integer `k`, reverse the nodes in groups of `k`. Nodes that are left over at the end (fewer than `k`) should remain in their original order. First solve it recursively, then challenge yourself to write a fully iterative solution that uses O(1) extra space.
