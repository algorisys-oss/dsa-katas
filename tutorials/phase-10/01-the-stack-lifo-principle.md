---
id: stack-lifo
phase: 10
phase_title: Stacks and Queues
sequence: 1
title: The Stack — LIFO Principle
hints:
  - A stack is Last In, First Out — like a stack of plates, you can only access the top
  - You already know a stack — the call stack from Phase 08 is exactly this data structure
---

## Description

You've already used a stack without knowing it — the **call stack** from Phase 08 (Recursion) IS a stack data structure. Now let's understand stacks as a general-purpose tool.

A **stack** is a collection where you can only add and remove elements from one end — the **top**. Think of a stack of plates in a cafeteria: you put plates on top and take plates from the top. The plate you added last is the first one you remove.

This is called **LIFO** — Last In, First Out.

```
Push 3:  [3]          ← 3 is on top
Push 7:  [3, 7]       ← 7 is on top
Push 1:  [3, 7, 1]    ← 1 is on top
Pop:     [3, 7]       ← 1 removed (last in, first out)
Pop:     [3]          ← 7 removed
Peek:    3            ← look at top without removing
```

### Stack operations

| Operation | Description | Time |
|-----------|-------------|------|
| `push(x)` | Add element to the top | O(1) |
| `pop()` | Remove and return the top element | O(1) |
| `peek()` / `top()` | Return the top element without removing | O(1) |
| `isEmpty()` | Check if the stack is empty | O(1) |
| `size()` | Return the number of elements | O(1) |

Every operation is O(1). That's the beauty of a stack — it's simple and fast.

### Where stacks appear

Stacks are everywhere:

- **Function call stack** — every function call pushes a frame, every return pops it (Phase 08)
- **Undo/redo** — each action is pushed onto a stack; undo pops the last action
- **Browser back button** — pages are pushed as you navigate; back pops the last page
- **Expression evaluation** — calculators use stacks to handle operator precedence
- **Balanced parentheses** — push open brackets, pop when you see close brackets
- **Depth-first search** — uses a stack to track which nodes to visit next (Phase 17)

## Pseudocode

### Stack as an abstract data type

```
STACK Operations:
    push(element)    — add to top
    pop()            — remove from top and return it
    peek()           — return top without removing
    isEmpty()        — true if stack has no elements
    size()           — number of elements
```

### Using a stack: reverse a string

```
FUNCTION reverseString(s)
    CREATE empty stack
    FOR each character c IN s
        stack.push(c)
    SET result ← ""
    WHILE NOT stack.isEmpty()
        SET result ← result + stack.pop()
    RETURN result
```

Trace for `"hello"`:
```
Push: h, e, l, l, o     Stack: [h, e, l, l, o] (o on top)
Pop:  o, l, l, e, h     Result: "olleh"
```

### Using a stack: check balanced parentheses

```
FUNCTION isBalanced(expression)
    CREATE empty stack
    FOR each character c IN expression
        IF c IS opening bracket ( [ {
            stack.push(c)
        ELSE IF c IS closing bracket ) ] }
            IF stack.isEmpty()
                RETURN false           // no matching opener
            SET opener ← stack.pop()
            IF opener does not match c
                RETURN false           // mismatched brackets
    RETURN stack.isEmpty()             // true if all openers were matched
```

## JavaScript Implementation

```javascript
// stack-lifo.js

// === STACK USING AN ARRAY ===
// JS arrays have push() and pop() — they're already a stack!

class Stack {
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

    print() {
        // Print with top on the right
        console.log(`Stack: [${this.items.join(", ")}] ← top`);
    }
}

// === BASIC OPERATIONS ===

console.log("=== Basic stack operations ===");
const stack = new Stack();

stack.push(10);
stack.push(20);
stack.push(30);
stack.print();                        // [10, 20, 30] ← top

console.log(`peek: ${stack.peek()}`);  // 30
console.log(`pop:  ${stack.pop()}`);   // 30
console.log(`pop:  ${stack.pop()}`);   // 20
stack.print();                        // [10] ← top
console.log(`size: ${stack.size()}`);  // 1
console.log(`isEmpty: ${stack.isEmpty()}`);  // false

stack.pop();
console.log(`isEmpty: ${stack.isEmpty()}`);  // true
console.log(`pop empty: ${stack.pop()}`);    // undefined

// === REVERSE A STRING ===

function reverseString(s) {
    const stack = new Stack();
    for (const ch of s) {
        stack.push(ch);
    }
    let result = "";
    while (!stack.isEmpty()) {
        result += stack.pop();
    }
    return result;
}

console.log("\n=== Reverse string ===");
console.log(`reverse("hello")     = "${reverseString("hello")}"`);
console.log(`reverse("abcde")     = "${reverseString("abcde")}"`);
console.log(`reverse("racecar")   = "${reverseString("racecar")}"`);

// === BALANCED PARENTHESES ===

function isBalanced(expression) {
    const stack = new Stack();
    const pairs = { ")": "(", "]": "[", "}": "{" };

    for (const ch of expression) {
        if ("([{".includes(ch)) {
            stack.push(ch);
        } else if (")]}".includes(ch)) {
            if (stack.isEmpty()) return false;
            const opener = stack.pop();
            if (opener !== pairs[ch]) return false;
        }
    }
    return stack.isEmpty();
}

console.log("\n=== Balanced parentheses ===");
const tests = [
    ["(())", true],
    ["([{}])", true],
    ["(()", false],
    ["([)]", false],
    ["{[]}", true],
    ["", true],
    [")(", false],
    ["({[()]})", true],
];

for (const [expr, expected] of tests) {
    const result = isBalanced(expr);
    const status = result === expected ? "✓" : "✗";
    console.log(`  ${status} isBalanced("${expr}") = ${result}`);
}

// === UNDO SYSTEM ===

console.log("\n=== Simple undo system ===");
class TextEditor {
    constructor() {
        this.text = "";
        this.undoStack = new Stack();
    }

    type(str) {
        this.undoStack.push(this.text);  // save state before change
        this.text += str;
        console.log(`  Type "${str}" → "${this.text}"`);
    }

    undo() {
        if (this.undoStack.isEmpty()) {
            console.log("  Nothing to undo");
            return;
        }
        const previous = this.undoStack.pop();
        console.log(`  Undo: "${this.text}" → "${previous}"`);
        this.text = previous;
    }
}

const editor = new TextEditor();
editor.type("Hello");
editor.type(" World");
editor.type("!");
editor.undo();      // removes "!"
editor.undo();      // removes " World"
editor.undo();      // removes "Hello"
editor.undo();      // nothing to undo

// === DECIMAL TO BINARY ===

function decimalToBinary(n) {
    if (n === 0) return "0";

    const stack = new Stack();
    while (n > 0) {
        stack.push(n % 2);
        n = Math.floor(n / 2);
    }

    let binary = "";
    while (!stack.isEmpty()) {
        binary += stack.pop();
    }
    return binary;
}

console.log("\n=== Decimal to binary ===");
for (const n of [0, 1, 5, 10, 42, 255]) {
    console.log(`  ${n} → ${decimalToBinary(n)} (verify: ${n.toString(2)})`);
}

// === CONNECTION TO CALL STACK ===

console.log("\n=== Stack = Call stack ===");
console.log("When you call factorial(4):");
console.log("  push factorial(4)");
console.log("  push factorial(3)");
console.log("  push factorial(2)");
console.log("  push factorial(1)  ← base case, start popping");
console.log("  pop  factorial(1) returns 1");
console.log("  pop  factorial(2) returns 2");
console.log("  pop  factorial(3) returns 6");
console.log("  pop  factorial(4) returns 24");
console.log("The call stack IS a stack data structure!");
```

## C99 Implementation

```c
/* stack-lifo.c */
/* Compile: gcc -std=c99 -Wall stack-lifo.c -o stack-lifo */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* === ARRAY-BASED STACK === */

#define MAX_SIZE 1000

typedef struct {
    int items[MAX_SIZE];
    int top;            /* index of the top element (-1 when empty) */
} Stack;

void initStack(Stack *s) {
    s->top = -1;
}

int isEmpty(Stack *s) {
    return s->top == -1;
}

int isFull(Stack *s) {
    return s->top == MAX_SIZE - 1;
}

int stackSize(Stack *s) {
    return s->top + 1;
}

void push(Stack *s, int element) {
    if (isFull(s)) {
        printf("Stack overflow!\n");
        return;
    }
    s->items[++(s->top)] = element;
}

int pop(Stack *s) {
    if (isEmpty(s)) {
        printf("Stack underflow!\n");
        return -1;
    }
    return s->items[(s->top)--];
}

int peek(Stack *s) {
    if (isEmpty(s)) return -1;
    return s->items[s->top];
}

void printStack(Stack *s) {
    printf("Stack: [");
    for (int i = 0; i <= s->top; i++) {
        printf("%d", s->items[i]);
        if (i < s->top) printf(", ");
    }
    printf("] <- top\n");
}

/* === CHARACTER STACK (for string operations) === */

typedef struct {
    char items[MAX_SIZE];
    int top;
} CharStack;

void initCharStack(CharStack *s) { s->top = -1; }
int charStackEmpty(CharStack *s) { return s->top == -1; }
void charPush(CharStack *s, char c) { s->items[++(s->top)] = c; }
char charPop(CharStack *s) { return s->items[(s->top)--]; }
char charPeek(CharStack *s) { return s->items[s->top]; }

/* === REVERSE STRING === */

void reverseString(const char *input, char *output) {
    CharStack stack;
    initCharStack(&stack);

    int len = strlen(input);
    for (int i = 0; i < len; i++) {
        charPush(&stack, input[i]);
    }

    for (int i = 0; i < len; i++) {
        output[i] = charPop(&stack);
    }
    output[len] = '\0';
}

/* === BALANCED PARENTHESES === */

int isBalanced(const char *expr) {
    CharStack stack;
    initCharStack(&stack);

    for (int i = 0; expr[i] != '\0'; i++) {
        char c = expr[i];
        if (c == '(' || c == '[' || c == '{') {
            charPush(&stack, c);
        } else if (c == ')' || c == ']' || c == '}') {
            if (charStackEmpty(&stack)) return 0;
            char opener = charPop(&stack);
            if ((c == ')' && opener != '(') ||
                (c == ']' && opener != '[') ||
                (c == '}' && opener != '{')) {
                return 0;
            }
        }
    }
    return charStackEmpty(&stack);
}

/* === DECIMAL TO BINARY === */

void decimalToBinary(int n, char *output) {
    if (n == 0) {
        strcpy(output, "0");
        return;
    }

    Stack stack;
    initStack(&stack);

    while (n > 0) {
        push(&stack, n % 2);
        n /= 2;
    }

    int i = 0;
    while (!isEmpty(&stack)) {
        output[i++] = '0' + pop(&stack);
    }
    output[i] = '\0';
}

int main(void) {
    /* Basic operations */
    printf("=== Basic stack operations ===\n");
    Stack stack;
    initStack(&stack);

    push(&stack, 10);
    push(&stack, 20);
    push(&stack, 30);
    printStack(&stack);

    printf("peek: %d\n", peek(&stack));
    printf("pop:  %d\n", pop(&stack));
    printf("pop:  %d\n", pop(&stack));
    printStack(&stack);
    printf("size: %d\n", stackSize(&stack));
    printf("isEmpty: %s\n", isEmpty(&stack) ? "true" : "false");

    /* Reverse string */
    printf("\n=== Reverse string ===\n");
    const char *strings[] = {"hello", "abcde", "racecar"};
    for (int i = 0; i < 3; i++) {
        char reversed[100];
        reverseString(strings[i], reversed);
        printf("reverse(\"%s\") = \"%s\"\n", strings[i], reversed);
    }

    /* Balanced parentheses */
    printf("\n=== Balanced parentheses ===\n");
    const char *exprs[] = {"(())", "([{}])", "(()", "([)]", "{[]}", "", ")(", "({[()]})"};
    int expected[] = {1, 1, 0, 0, 1, 1, 0, 1};
    for (int i = 0; i < 8; i++) {
        int result = isBalanced(exprs[i]);
        printf("  %s isBalanced(\"%s\") = %s\n",
               result == expected[i] ? "ok" : "FAIL",
               exprs[i], result ? "true" : "false");
    }

    /* Decimal to binary */
    printf("\n=== Decimal to binary ===\n");
    int nums[] = {0, 1, 5, 10, 42, 255};
    for (int i = 0; i < 6; i++) {
        char binary[33];
        decimalToBinary(nums[i], binary);
        printf("  %d -> %s\n", nums[i], binary);
    }

    /* Stack memory layout */
    printf("\n=== Memory layout ===\n");
    printf("Stack struct size: %zu bytes\n", sizeof(Stack));
    printf("  items array: %zu bytes (%d ints)\n",
           MAX_SIZE * sizeof(int), MAX_SIZE);
    printf("  top index: %zu bytes\n", sizeof(int));
    printf("Fixed size — cannot grow beyond MAX_SIZE\n");

    return 0;
}
```

## Explanation

### Why restrict access?

An array lets you access any element. A stack only lets you access the top. Why would you voluntarily give up flexibility?

**Simplicity leads to correctness.** When every operation is O(1) and there's only one place elements enter and leave, it's very hard to mess up. The restriction IS the feature.

**Intent communication.** When code uses a stack, the reader immediately knows: "LIFO behavior, only touching the top." An array could be used for anything — a stack says exactly what it's for.

**The call stack relies on LIFO.** Function calls MUST return in reverse order — the most recently called function must return first. This is inherently LIFO.

### The stack as a "memory" for algorithms

Many algorithms need to "remember" things temporarily and process them in reverse order:

- **Reverse a sequence:** push everything, then pop everything — reversed!
- **Match brackets:** push openers, pop when you see closers
- **Evaluate expressions:** push operands, pop when you see operators
- **Backtrack:** push state, pop when you need to go back

The pattern: **push to save, pop to recall in reverse.**

### Array-based vs linked-list-based stacks

We implemented the stack with an array. You could also use a linked list (insert/delete at head). We'll compare both in the next tutorial.

| Aspect | Array-based | Linked-list-based |
|--------|------------|-------------------|
| Push/Pop | O(1) amortized | O(1) guaranteed |
| Memory | Contiguous, cache-friendly | Scattered, per-node overhead |
| Max size | Fixed (or needs resize) | Unlimited |
| Simplicity | Very simple | Slightly more complex |

For most use cases, the array-based stack is preferred due to cache performance and simplicity.

## Caution

**"I popped from an empty stack and got garbage."** Always check `isEmpty()` before popping. In C, our stack returns -1 for underflow, but that could be confused with valid data. A better design returns a success/failure flag.

**"My C stack overflows."** The fixed-size array has a maximum capacity. For production use, you'd implement dynamic resizing (like a dynamic array). We keep it simple here.

**"Why not just use an array directly?"** You can. In JavaScript, `arr.push()` and `arr.pop()` ARE stack operations. The Stack class is a wrapper that enforces LIFO discipline and makes intent clear.

## Tips

- **Push = save state, Pop = restore state.** This mental model applies to most stack algorithms.
- **The balanced parentheses problem** is a classic interview question. Make sure you handle all three bracket types and edge cases (empty string, all closers, all openers).
- **For the canvas visualization:** show a vertical stack with elements entering and leaving from the top. Highlight the top element differently.
- Next: implementing stacks with both arrays and linked lists — comparing the two approaches.

## Practice Exercises

**Exercise 1 — Reverse an array using a stack**
Write `reverseArray(arr)` that reverses an array using a stack (push all elements, then pop them back). Compare with the in-place reversal from Phase 02. Which uses more memory? Implement in both languages.

**Exercise 2 — Next greater element**
Given an array, for each element find the next element to its right that is greater. Use a stack. For `[4, 5, 2, 10, 8]`, output `[5, 10, 10, -1, -1]`. Hint: iterate from right to left, using the stack to track candidates. Implement in both languages.

**Exercise 3 — Min stack**
Design a stack that supports `push`, `pop`, `peek`, and also `getMin()` — all in O(1) time. Hint: use a second stack that tracks the current minimum. Implement in both languages.
