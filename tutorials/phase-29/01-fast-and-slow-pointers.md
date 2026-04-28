---
id: fast-and-slow-pointers
phase: 29
phase_title: Linked List Patterns
sequence: 1
title: Fast and Slow Pointers — Cycles and Midpoints
hints:
  - Slow moves 1 step, fast moves 2 — if they meet, there is a cycle
  - To find the cycle start, reset one pointer to head and move both at speed 1
  - When fast reaches the end, slow is at the middle of the list
---

## Description

Back in Phase 09 you learned how linked lists work — nodes connected by pointers, each one pointing to the next. You built them, inserted into them, and deleted from them. Now we are going to learn a powerful *pattern* that solves an entire family of linked list problems using nothing more than two pointers moving at different speeds.

The pattern is called **fast and slow pointers**, also known as **Floyd's tortoise and hare algorithm**. The idea is dead simple: you have two pointers that both start at the head of the list. The **slow** pointer moves one step at a time. The **fast** pointer moves two steps at a time.

### Why does this work?

Imagine two runners on a circular track. One runs twice as fast as the other. Even though the fast runner keeps lapping the slow one, they *will* eventually be at the same spot at the same time. The fast runner gains one position per step, so after enough steps they close the gap.

Now imagine the track is not circular — it has an end. The fast runner reaches the finish line while the slow runner is only halfway through. That gives us the **midpoint** of the track for free.

### When to reach for this pattern

You should think "fast and slow pointers" whenever a problem asks you to:

- **Detect a cycle** in a linked list (or any sequence)
- **Find the middle** of a linked list in one pass
- **Find the start** of a cycle
- **Check if a linked list is a palindrome** (uses finding the middle as a sub-step)
- **Detect cycles in number sequences** like the "happy number" problem, where the "list" is implicit

The beauty of this pattern is that it uses **O(1) extra space** — just two pointers — while a brute-force approach would need a hash set storing every visited node.

## Pseudocode

### Detect if a cycle exists

```
FUNCTION hasCycle(head)
    SET slow ← head
    SET fast ← head

    WHILE fast ≠ null AND fast.next ≠ null
        SET slow ← slow.next
        SET fast ← fast.next.next

        IF slow = fast
            RETURN true

    RETURN false
```

### Find the start of a cycle

After the slow and fast pointers meet inside the cycle, reset one pointer to the head. Then move both pointers one step at a time. The node where they meet again is the **start** of the cycle.

```
FUNCTION findCycleStart(head)
    SET slow ← head
    SET fast ← head

    // Phase 1: Detect meeting point
    WHILE fast ≠ null AND fast.next ≠ null
        SET slow ← slow.next
        SET fast ← fast.next.next

        IF slow = fast
            // Phase 2: Find cycle start
            SET slow ← head
            WHILE slow ≠ fast
                SET slow ← slow.next
                SET fast ← fast.next
            RETURN slow

    RETURN null   // no cycle
```

### Find the middle of a linked list

```
FUNCTION findMiddle(head)
    SET slow ← head
    SET fast ← head

    WHILE fast ≠ null AND fast.next ≠ null
        SET slow ← slow.next
        SET fast ← fast.next.next

    RETURN slow
```

When fast reaches the end, slow has taken exactly half as many steps — it is at the middle. For even-length lists, this returns the second of the two middle nodes.

### Check if a linked list is a palindrome

```
FUNCTION isPalindromeList(head)
    IF head = null OR head.next = null
        RETURN true

    // Step 1: Find the middle
    SET middle ← findMiddle(head)

    // Step 2: Reverse the second half
    SET secondHalf ← reverse(middle)

    // Step 3: Compare first half with reversed second half
    SET p1 ← head
    SET p2 ← secondHalf

    SET result ← true
    WHILE p2 ≠ null
        IF p1.data ≠ p2.data
            SET result ← false
            BREAK
        SET p1 ← p1.next
        SET p2 ← p2.next

    // Step 4: Restore the list (reverse second half back)
    reverse(secondHalf)

    RETURN result
```

## JavaScript Implementation

```javascript
class Node {
    constructor(val) {
        this.val = val;
        this.next = null;
    }
}

// ── Helper: build a linked list from an array ──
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

// ── Helper: get node at index (0-based) ──
function getNodeAt(head, index) {
    let current = head;
    for (let i = 0; i < index; i++) {
        current = current.next;
    }
    return current;
}

// ── 1. Detect cycle ──
function hasCycle(head) {
    let slow = head;
    let fast = head;

    while (fast !== null && fast.next !== null) {
        slow = slow.next;        // 1 step
        fast = fast.next.next;   // 2 steps

        if (slow === fast) {
            return true;
        }
    }

    return false;
}

// ── 2. Find the start of a cycle ──
function findCycleStart(head) {
    let slow = head;
    let fast = head;

    // Phase 1: detect meeting point inside the cycle
    while (fast !== null && fast.next !== null) {
        slow = slow.next;
        fast = fast.next.next;

        if (slow === fast) {
            // Phase 2: reset slow to head, move both at speed 1
            slow = head;
            while (slow !== fast) {
                slow = slow.next;
                fast = fast.next;
            }
            return slow; // this is the cycle start
        }
    }

    return null; // no cycle
}

// ── 3. Find the middle node ──
function findMiddle(head) {
    let slow = head;
    let fast = head;

    while (fast !== null && fast.next !== null) {
        slow = slow.next;
        fast = fast.next.next;
    }

    return slow;
}

// ── 4. Reverse a linked list (returns new head) ──
function reverseList(head) {
    let prev = null;
    let current = head;

    while (current !== null) {
        const nextTemp = current.next;
        current.next = prev;
        prev = current;
        current = nextTemp;
    }

    return prev;
}

// ── 5. Check if a linked list is a palindrome ──
function isPalindromeList(head) {
    if (head === null || head.next === null) return true;

    // Find the middle
    const middle = findMiddle(head);

    // Reverse second half
    let secondHalf = reverseList(middle);
    const secondHalfHead = secondHalf; // save for restoring later

    // Compare
    let firstHalf = head;
    let result = true;

    while (secondHalf !== null) {
        if (firstHalf.val !== secondHalf.val) {
            result = false;
            break;
        }
        firstHalf = firstHalf.next;
        secondHalf = secondHalf.next;
    }

    // Restore the list
    reverseList(secondHalfHead);

    return result;
}

// ═══════════════ TESTS ═══════════════

// Test hasCycle — no cycle
const list1 = buildList([1, 2, 3, 4, 5]);
console.log("hasCycle([1,2,3,4,5]):", hasCycle(list1));

// Test hasCycle — with cycle: 5 → 3 (index 2)
const list2 = buildList([1, 2, 3, 4, 5]);
getNodeAt(list2, 4).next = getNodeAt(list2, 2); // 5 points back to 3
console.log("hasCycle([1,2,3,4,5] with 5→3):", hasCycle(list2));

// Test findCycleStart
const cycleStart = findCycleStart(list2);
console.log("findCycleStart value:", cycleStart.val);

// Test findMiddle — odd length
const list3 = buildList([1, 2, 3, 4, 5]);
console.log("findMiddle([1,2,3,4,5]):", findMiddle(list3).val);

// Test findMiddle — even length
const list4 = buildList([1, 2, 3, 4]);
console.log("findMiddle([1,2,3,4]):", findMiddle(list4).val);

// Test isPalindromeList
const list5 = buildList([1, 2, 3, 2, 1]);
console.log("isPalindrome([1,2,3,2,1]):", isPalindromeList(list5));

const list6 = buildList([1, 2, 3, 4, 5]);
console.log("isPalindrome([1,2,3,4,5]):", isPalindromeList(list6));

const list7 = buildList([1, 2, 2, 1]);
console.log("isPalindrome([1,2,2,1]):", isPalindromeList(list7));

// Expected output:
// hasCycle([1,2,3,4,5]): false
// hasCycle([1,2,3,4,5] with 5→3): true
// findCycleStart value: 3
// findMiddle([1,2,3,4,5]): 3
// findMiddle([1,2,3,4]): 3
// isPalindrome([1,2,3,2,1]): true
// isPalindrome([1,2,3,4,5]): false
// isPalindrome([1,2,2,1]): true
```

## C99 Implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

typedef struct Node {
    int val;
    struct Node *next;
} Node;

/* Create a new node on the heap */
Node *createNode(int val) {
    Node *node = (Node *)malloc(sizeof(Node));
    if (node == NULL) {
        fprintf(stderr, "malloc failed\n");
        exit(1);
    }
    node->val = val;
    node->next = NULL;
    return node;
}

/* Build a linked list from an array. Caller must free. */
Node *buildList(int arr[], int size) {
    if (size == 0) return NULL;
    Node *head = createNode(arr[0]);
    Node *current = head;
    for (int i = 1; i < size; i++) {
        current->next = createNode(arr[i]);
        current = current->next;
    }
    return head;
}

/* Get the node at a given index (0-based) */
Node *getNodeAt(Node *head, int index) {
    Node *current = head;
    for (int i = 0; i < index; i++) {
        current = current->next;
    }
    return current;
}

/* Free a list that has NO cycle */
void freeList(Node *head) {
    Node *current = head;
    while (current != NULL) {
        Node *temp = current;
        current = current->next;
        free(temp);
    }
}

/* ── 1. Detect cycle ── */
bool hasCycle(Node *head) {
    Node *slow = head;
    Node *fast = head;

    while (fast != NULL && fast->next != NULL) {
        slow = slow->next;          /* 1 step  */
        fast = fast->next->next;    /* 2 steps */

        if (slow == fast) {
            return true;
        }
    }

    return false;
}

/* ── 2. Find the start of a cycle ── */
Node *findCycleStart(Node *head) {
    Node *slow = head;
    Node *fast = head;

    while (fast != NULL && fast->next != NULL) {
        slow = slow->next;
        fast = fast->next->next;

        if (slow == fast) {
            /* Reset slow to head, both move at speed 1 */
            slow = head;
            while (slow != fast) {
                slow = slow->next;
                fast = fast->next;
            }
            return slow;
        }
    }

    return NULL; /* no cycle */
}

/* ── 3. Find the middle node ── */
Node *findMiddle(Node *head) {
    Node *slow = head;
    Node *fast = head;

    while (fast != NULL && fast->next != NULL) {
        slow = slow->next;
        fast = fast->next->next;
    }

    return slow;
}

/* ── 4. Reverse a linked list (returns new head) ── */
Node *reverseList(Node *head) {
    Node *prev = NULL;
    Node *current = head;

    while (current != NULL) {
        Node *nextTemp = current->next;
        current->next = prev;
        prev = current;
        current = nextTemp;
    }

    return prev;
}

/* ── 5. Check if a linked list is a palindrome ── */
bool isPalindromeList(Node *head) {
    if (head == NULL || head->next == NULL) return true;

    /* Find the middle */
    Node *middle = findMiddle(head);

    /* Reverse second half */
    Node *secondHalf = reverseList(middle);
    Node *secondHalfHead = secondHalf; /* save for restoring */

    /* Compare */
    Node *firstHalf = head;
    bool result = true;

    while (secondHalf != NULL) {
        if (firstHalf->val != secondHalf->val) {
            result = false;
            break;
        }
        firstHalf = firstHalf->next;
        secondHalf = secondHalf->next;
    }

    /* Restore the list */
    reverseList(secondHalfHead);

    return result;
}

int main(void) {
    /* Test hasCycle — no cycle */
    int arr1[] = {1, 2, 3, 4, 5};
    Node *list1 = buildList(arr1, 5);
    printf("hasCycle([1,2,3,4,5]): %s\n",
           hasCycle(list1) ? "true" : "false");
    freeList(list1);

    /* Test hasCycle — with cycle: node 5 points back to node 3 */
    int arr2[] = {1, 2, 3, 4, 5};
    Node *list2 = buildList(arr2, 5);
    getNodeAt(list2, 4)->next = getNodeAt(list2, 2); /* 5 → 3 */
    printf("hasCycle([1,2,3,4,5] with 5->3): %s\n",
           hasCycle(list2) ? "true" : "false");

    /* Test findCycleStart */
    Node *cycleStart = findCycleStart(list2);
    printf("findCycleStart value: %d\n", cycleStart->val);

    /* Break the cycle before freeing */
    getNodeAt(list2, 4)->next = NULL;
    freeList(list2);

    /* Test findMiddle — odd length */
    int arr3[] = {1, 2, 3, 4, 5};
    Node *list3 = buildList(arr3, 5);
    printf("findMiddle([1,2,3,4,5]): %d\n", findMiddle(list3)->val);
    freeList(list3);

    /* Test findMiddle — even length */
    int arr4[] = {1, 2, 3, 4};
    Node *list4 = buildList(arr4, 4);
    printf("findMiddle([1,2,3,4]): %d\n", findMiddle(list4)->val);
    freeList(list4);

    /* Test isPalindromeList */
    int arr5[] = {1, 2, 3, 2, 1};
    Node *list5 = buildList(arr5, 5);
    printf("isPalindrome([1,2,3,2,1]): %s\n",
           isPalindromeList(list5) ? "true" : "false");
    freeList(list5);

    int arr6[] = {1, 2, 3, 4, 5};
    Node *list6 = buildList(arr6, 5);
    printf("isPalindrome([1,2,3,4,5]): %s\n",
           isPalindromeList(list6) ? "true" : "false");
    freeList(list6);

    int arr7[] = {1, 2, 2, 1};
    Node *list7 = buildList(arr7, 4);
    printf("isPalindrome([1,2,2,1]): %s\n",
           isPalindromeList(list7) ? "true" : "false");
    freeList(list7);

    return 0;
}

/* Expected output:
 * hasCycle([1,2,3,4,5]): false
 * hasCycle([1,2,3,4,5] with 5->3): true
 * findCycleStart value: 3
 * findMiddle([1,2,3,4,5]): 3
 * findMiddle([1,2,3,4]): 3
 * isPalindrome([1,2,3,2,1]): true
 * isPalindrome([1,2,3,4,5]): false
 * isPalindrome([1,2,2,1]): true
 */
```

## Explanation

### How cycle detection works

Let's trace through `hasCycle` on a list where node 5 points back to node 3:

```
head
 │
 ▼
┌───┐    ┌───┐    ┌───┐    ┌───┐    ┌───┐
│ 1 │──→ │ 2 │──→ │ 3 │──→ │ 4 │──→ │ 5 │
└───┘    └───┘    └───┘    └───┘    └───┘
                    ▲                  │
                    └──────────────────┘
```

Here is where slow (S) and fast (F) are at each step:

```
Start:   S=1, F=1
Step 1:  S=2, F=3
Step 2:  S=3, F=5
Step 3:  S=4, F=4   ← they meet! Cycle detected.
```

Wait — how did fast get to 4? After step 2 fast is at node 5. Fast moves two steps: 5 → 3 → 4. Meanwhile slow moves one step: 3 → 4. They collide at node 4.

### Why they MUST meet

Think about it this way. Once both pointers are inside the cycle, fast gains exactly **one position** on slow with every iteration (because fast moves 2 and slow moves 1, the gap shrinks by 1 each time). If the cycle has length C, the maximum gap between them is C - 1. So after at most C - 1 more steps, fast catches slow. They always meet.

This is the key mathematical insight: inside a cycle of length C, the relative speed is 1, so the gap closes by 1 per step. Meeting is guaranteed.

### Why the "reset to head" trick finds the cycle start

This is the cleverest part. Let's define some distances:

```
head ──(d)──→ cycle start ──(k)──→ meeting point
                    │                     │
                    └─────── (C-k) ───────┘
                         (rest of cycle)
```

- **d** = distance from head to cycle start
- **k** = distance from cycle start to meeting point (inside the cycle)
- **C** = total cycle length

When slow and fast meet, slow has traveled `d + k` steps. Fast has traveled `2(d + k)` steps (it moves twice as fast). The difference between them is some number of full laps around the cycle:

```
2(d + k) - (d + k) = n * C    (for some integer n)
d + k = n * C
d = n * C - k
```

This means if you start a pointer at the **head** and another at the **meeting point**, and move both one step at a time, after `d` steps:
- The head pointer has walked `d` steps and is at the cycle start.
- The meeting-point pointer has walked `d = nC - k` steps inside the cycle. Starting from position `k` into the cycle, it moves `nC - k` more steps, landing at position `k + nC - k = nC`, which is exactly the cycle start (n full laps).

They meet at the cycle start. It feels like magic, but it is just arithmetic.

### How findMiddle works

This one is more intuitive. When fast reaches the end of the list, it has traveled the full length. Slow has traveled exactly half that distance, so it sits at the middle.

```
List: 1 → 2 → 3 → 4 → 5

Start:   S=1, F=1
Step 1:  S=2, F=3
Step 2:  S=3, F=5   ← fast.next is null, stop. Slow is at 3 (the middle).
```

For an even-length list like `1 → 2 → 3 → 4`:

```
Start:   S=1, F=1
Step 1:  S=2, F=3
Step 2:  S=3, F=null (fast went past the end)
```

Wait — at step 1 fast is at node 3. Then `fast.next` is node 4 and `fast.next.next` is null. But we check `fast != null && fast.next != null` — node 4's next is null, so the while condition `fast.next != null` fails. Let's re-trace: after step 1, fast = 3. `fast.next` = 4, `fast.next.next` = 5... Actually for list `[1,2,3,4]`, fast moves: 1 → 3 (step 1), then fast = 3, `fast.next` = 4, `fast.next.next` = null... no, node 4 is the last node. So `fast` becomes `fast.next.next` which is null. The while loop checks `fast != null` which is false, so we stop. Slow is at node 3, the second of the two middle nodes.

### How the palindrome check works

The palindrome check combines findMiddle and reverseList:

1. Find the middle node (node 3 in `[1, 2, 3, 2, 1]`).
2. Reverse the second half: `1 → 2 → 3 ← 2 ← 1` (the second half becomes `1 → 2 → 3`).
3. Compare node-by-node from head and from the reversed second half.
4. Restore the list by reversing the second half again.

## Caution

**Always check both `fast` and `fast.next` before advancing.** The most common bug is writing `fast.next.next` without first confirming that `fast.next` is not null. In C this causes a segmentation fault. In JavaScript it throws a TypeError. The while condition must be `fast !== null && fast.next !== null` — both checks, in that order (short-circuit evaluation protects the second check).

**Even-length lists give you the *second* middle node.** If your problem needs the first middle node (for a list of length 4, that would be node 2 instead of node 3), adjust the while condition to `fast.next !== null && fast.next.next !== null`. Be clear about which definition of "middle" the problem expects.

**The palindrome check modifies the list.** When you reverse the second half to compare it, you are changing `next` pointers in the original list. If other code holds references to those nodes, it will see a broken list. Always reverse the second half back when you are done. In an interview, mention this — it shows you understand side effects.

**Do not free nodes inside a cycle.** In C, if you call `freeList` on a list that has a cycle, you will follow the cycle forever (infinite loop) or double-free nodes. Always break the cycle first by setting the back-pointer to NULL, then free normally.

**Do not confuse pointer equality with value equality.** When detecting a cycle, you compare `slow === fast` (same *node*, same memory address), not `slow.val === fast.val`. Two different nodes can have the same value without being the same node.

## Tips

**Time and space complexity.** Every algorithm in this tutorial runs in **O(n) time** and **O(1) space**. The naive approach to cycle detection — storing every visited node in a hash set — uses O(n) space. Fast and slow pointers eliminate that extra memory entirely.

**This pattern works beyond linked lists.** The "happy number" problem (LeetCode 202) asks you to repeatedly sum the squares of a number's digits. The sequence either reaches 1 or enters a cycle. You can treat the sequence as an implicit linked list and apply Floyd's algorithm — `slow = f(slow)`, `fast = f(f(fast))`. No actual list needed.

**Finding the middle is a building block.** You will use findMiddle as a sub-step in merge sort on linked lists (you learned merge sort in Phase 11 for arrays — the linked list version splits by finding the middle instead of using indices). It also appears in the palindrome check you just saw.

**In interviews, state the pattern name.** When you recognize a fast-and-slow-pointers problem, say it out loud: "This looks like a two-pointer cycle detection problem — I will use Floyd's algorithm." Naming the pattern shows the interviewer you have a structured approach, not just a lucky guess.

**Variants to explore.** What if fast moves 3 steps instead of 2? It still catches slow inside a cycle, but the meeting point changes and the "reset to head" trick for finding the cycle start no longer works cleanly. Stick with speeds 1 and 2 — they are special because the relative speed is exactly 1.

## Practice Exercises

1. **LeetCode 141 — Linked List Cycle.** Given the head of a linked list, determine if the list has a cycle. Return `true` or `false`. This is a direct application of `hasCycle`. Try it before looking at the solution above.

2. **LeetCode 142 — Linked List Cycle II.** Given the head of a linked list, return the node where the cycle begins. If there is no cycle, return null. This requires the "reset to head" trick from `findCycleStart`. After solving it, re-read the mathematical explanation above and make sure you can explain *why* both pointers meet at the cycle start.

3. **LeetCode 876 — Middle of the Linked List.** Given a non-empty linked list, return the middle node. If there are two middle nodes (even length), return the second one. This is a direct application of `findMiddle`.

4. **LeetCode 234 — Palindrome Linked List.** Determine whether a singly linked list is a palindrome. Solve it in O(n) time and O(1) space using the approach from `isPalindromeList`. Pay attention to restoring the list after the check — write a test that verifies the list is intact after your function returns.
