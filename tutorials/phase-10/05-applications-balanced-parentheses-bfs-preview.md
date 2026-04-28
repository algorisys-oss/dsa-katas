---
id: stack-queue-applications
phase: 10
phase_title: Stacks and Queues
sequence: 5
title: Applications — Balanced Parentheses, BFS Preview
hints:
  - Stack applications follow the pattern — push to save state, pop to recall it in reverse
  - Queue applications follow the pattern — process in order, adding new items to the back
---

## Description

Stacks and queues aren't just academic data structures — they're the engines behind many important algorithms. This tutorial brings together everything from Phase 10 with practical applications that preview future topics.

### Stack applications we'll build

1. **Balanced parentheses** (expanded) — validate nested brackets with detailed error messages
2. **Postfix expression evaluator** — calculate `3 4 + 5 *` = 35
3. **Infix to postfix converter** — transform `3 + 4 * 5` to `3 4 5 * +`
4. **Browser history** — back/forward navigation with two stacks

### Queue applications we'll build

1. **BFS on a grid** — find the shortest path in a maze
2. **Level-order tree generation** — produce nodes level by level

## Pseudocode

### Postfix evaluation

In **postfix** (Reverse Polish Notation), the operator comes AFTER its operands:
- Infix: `3 + 4` → Postfix: `3 4 +`
- Infix: `3 + 4 * 5` → Postfix: `3 4 5 * +`

```
FUNCTION evaluatePostfix(expression)
    CREATE empty stack
    FOR each token IN expression
        IF token is a number
            stack.push(token)
        ELSE IF token is an operator
            SET b ← stack.pop()       // right operand (popped first!)
            SET a ← stack.pop()       // left operand
            SET result ← a OPERATOR b
            stack.push(result)
    RETURN stack.pop()                // final answer
```

Trace of `3 4 5 * +`:
```
Token 3: push 3          Stack: [3]
Token 4: push 4          Stack: [3, 4]
Token 5: push 5          Stack: [3, 4, 5]
Token *: pop 5, pop 4    4 * 5 = 20, push 20    Stack: [3, 20]
Token +: pop 20, pop 3   3 + 20 = 23, push 23   Stack: [23]
Result: 23
```

### BFS on a grid (maze)

```
FUNCTION bfsMaze(grid, start, end)
    CREATE empty queue
    queue.enqueue(start)
    MARK start as visited

    WHILE queue is not empty
        SET current ← queue.dequeue()
        IF current = end
            RETURN distance to end

        FOR each neighbor of current (up, down, left, right)
            IF neighbor is valid AND not visited AND not a wall
                MARK neighbor as visited
                SET neighbor.distance ← current.distance + 1
                queue.enqueue(neighbor)

    RETURN -1    // no path found
```

## JavaScript Implementation

```javascript
// stack-queue-applications.js

// === STACK AND QUEUE CLASSES ===

class Stack {
    constructor() { this.items = []; }
    push(x) { this.items.push(x); }
    pop() { return this.items.pop(); }
    peek() { return this.items[this.items.length - 1]; }
    isEmpty() { return this.items.length === 0; }
    size() { return this.items.length; }
}

class Queue {
    constructor() { this.items = []; this.front = 0; }
    enqueue(x) { this.items.push(x); }
    dequeue() { return this.items[this.front++]; }
    peek() { return this.items[this.front]; }
    isEmpty() { return this.front >= this.items.length; }
    size() { return this.items.length - this.front; }
}

// ============================================================
// STACK APPLICATION 1: BALANCED PARENTHESES (DETAILED)
// ============================================================

console.log("=== Balanced Parentheses (detailed) ===\n");

function checkBrackets(expression) {
    const stack = new Stack();
    const pairs = { ")": "(", "]": "[", "}": "{" };
    const names = { "(": "parenthesis", "[": "bracket", "{": "brace",
                    ")": "parenthesis", "]": "bracket", "}": "brace" };

    for (let i = 0; i < expression.length; i++) {
        const ch = expression[i];

        if ("([{".includes(ch)) {
            stack.push({ char: ch, position: i });
        } else if (")]}".includes(ch)) {
            if (stack.isEmpty()) {
                return { valid: false, error: `Unexpected closing ${names[ch]} '${ch}' at position ${i}` };
            }
            const opener = stack.pop();
            if (opener.char !== pairs[ch]) {
                return {
                    valid: false,
                    error: `Mismatched: '${opener.char}' at position ${opener.position} closed by '${ch}' at position ${i}`
                };
            }
        }
    }

    if (!stack.isEmpty()) {
        const unclosed = stack.pop();
        return {
            valid: false,
            error: `Unclosed '${unclosed.char}' at position ${unclosed.position}`
        };
    }

    return { valid: true, error: null };
}

const bracketTests = [
    "({[()]})",
    "(()",
    "([)]",
    "}{",
    "function(arr[i], obj{key})",
    "((((()))))",
    "",
];

for (const expr of bracketTests) {
    const result = checkBrackets(expr);
    console.log(`  "${expr}"`);
    console.log(`    ${result.valid ? "Valid" : "Invalid: " + result.error}`);
}

// ============================================================
// STACK APPLICATION 2: POSTFIX EXPRESSION EVALUATOR
// ============================================================

console.log("\n=== Postfix Evaluator ===\n");

function evaluatePostfix(expression) {
    const stack = new Stack();
    const tokens = expression.split(" ");

    console.log(`  Evaluating: ${expression}`);

    for (const token of tokens) {
        if ("+-*/".includes(token) && token.length === 1) {
            const b = stack.pop();
            const a = stack.pop();
            let result;
            switch (token) {
                case "+": result = a + b; break;
                case "-": result = a - b; break;
                case "*": result = a * b; break;
                case "/": result = Math.trunc(a / b); break;
            }
            console.log(`    ${a} ${token} ${b} = ${result}`);
            stack.push(result);
        } else {
            stack.push(Number(token));
        }
    }

    const answer = stack.pop();
    console.log(`  Result: ${answer}\n`);
    return answer;
}

evaluatePostfix("3 4 +");              // 7
evaluatePostfix("3 4 5 * +");          // 23 (= 3 + 4*5)
evaluatePostfix("5 1 2 + 4 * + 3 -");  // 14 (= 5 + (1+2)*4 - 3)

// ============================================================
// STACK APPLICATION 3: INFIX TO POSTFIX
// ============================================================

console.log("=== Infix to Postfix ===\n");

function infixToPostfix(expression) {
    const precedence = { "+": 1, "-": 1, "*": 2, "/": 2 };
    const stack = new Stack();
    const output = [];
    const tokens = expression.split(" ");

    for (const token of tokens) {
        if (!isNaN(token)) {
            output.push(token);
        } else if (token === "(") {
            stack.push(token);
        } else if (token === ")") {
            while (stack.peek() !== "(") {
                output.push(stack.pop());
            }
            stack.pop();  // discard the "("
        } else if (precedence[token] !== undefined) {
            while (!stack.isEmpty() && stack.peek() !== "(" &&
                   (precedence[stack.peek()] || 0) >= precedence[token]) {
                output.push(stack.pop());
            }
            stack.push(token);
        }
    }

    while (!stack.isEmpty()) {
        output.push(stack.pop());
    }

    return output.join(" ");
}

const infixTests = [
    ["3 + 4", "3 4 +"],
    ["3 + 4 * 5", "3 4 5 * +"],
    ["( 3 + 4 ) * 5", "3 4 + 5 *"],
    ["5 + ( 1 + 2 ) * 4 - 3", "5 1 2 + 4 * + 3 -"],
];

for (const [infix, expected] of infixTests) {
    const postfix = infixToPostfix(infix);
    const status = postfix === expected ? "ok" : "FAIL";
    console.log(`  ${status}: "${infix}" → "${postfix}"`);
    // Verify by evaluating
    const result = evaluatePostfix(postfix);
}

// ============================================================
// STACK APPLICATION 4: BROWSER HISTORY
// ============================================================

console.log("=== Browser History ===\n");

class BrowserHistory {
    constructor(homepage) {
        this.current = homepage;
        this.backStack = new Stack();
        this.forwardStack = new Stack();
    }

    visit(url) {
        this.backStack.push(this.current);
        this.current = url;
        // Visiting a new page clears forward history
        this.forwardStack = new Stack();
        console.log(`  Visit: ${url}`);
    }

    back() {
        if (this.backStack.isEmpty()) {
            console.log("  Back: no history");
            return this.current;
        }
        this.forwardStack.push(this.current);
        this.current = this.backStack.pop();
        console.log(`  Back → ${this.current}`);
        return this.current;
    }

    forward() {
        if (this.forwardStack.isEmpty()) {
            console.log("  Forward: no history");
            return this.current;
        }
        this.backStack.push(this.current);
        this.current = this.forwardStack.pop();
        console.log(`  Forward → ${this.current}`);
        return this.current;
    }
}

const browser = new BrowserHistory("google.com");
browser.visit("github.com");
browser.visit("stackoverflow.com");
browser.visit("mdn.dev");
browser.back();                  // stackoverflow.com
browser.back();                  // github.com
browser.forward();               // stackoverflow.com
browser.visit("reddit.com");     // clears forward
browser.forward();               // no history (cleared)
browser.back();                  // stackoverflow.com

// ============================================================
// QUEUE APPLICATION 1: BFS ON A GRID (MAZE SOLVER)
// ============================================================

console.log("\n=== BFS Maze Solver ===\n");

function solveMaze(grid, startRow, startCol, endRow, endCol) {
    const rows = grid.length;
    const cols = grid[0].length;

    // Distance grid (-1 = unvisited)
    const dist = [];
    for (let r = 0; r < rows; r++) {
        dist.push(new Array(cols).fill(-1));
    }

    const queue = new Queue();
    queue.enqueue([startRow, startCol]);
    dist[startRow][startCol] = 0;

    const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];  // up, down, left, right

    while (!queue.isEmpty()) {
        const [r, c] = queue.dequeue();

        if (r === endRow && c === endCol) {
            return dist[r][c];
        }

        for (const [dr, dc] of directions) {
            const nr = r + dr;
            const nc = c + dc;

            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols &&
                grid[nr][nc] === 0 && dist[nr][nc] === -1) {
                dist[nr][nc] = dist[r][c] + 1;
                queue.enqueue([nr, nc]);
            }
        }
    }

    return -1;  // no path
}

// 0 = open, 1 = wall
const maze = [
    [0, 0, 1, 0, 0],
    [0, 1, 0, 0, 1],
    [0, 0, 0, 1, 0],
    [1, 1, 0, 0, 0],
    [0, 0, 0, 1, 0],
];

console.log("Maze (0=open, 1=wall):");
for (const row of maze) {
    console.log("  " + row.map(c => c === 1 ? "##" : "..").join(" "));
}

const distance = solveMaze(maze, 0, 0, 4, 4);
console.log(`\nShortest path from (0,0) to (4,4): ${distance} steps`);
console.log("BFS guarantees the shortest path in an unweighted grid!");

// ============================================================
// QUEUE APPLICATION 2: LEVEL-ORDER TREE GENERATION
// ============================================================

console.log("\n=== Level-order tree generation ===\n");

function generateTree(depth) {
    const queue = new Queue();
    queue.enqueue({ value: 1, level: 0 });

    const levels = [];
    for (let i = 0; i <= depth; i++) levels.push([]);

    while (!queue.isEmpty()) {
        const node = queue.dequeue();
        if (node.level > depth) break;

        levels[node.level].push(node.value);

        queue.enqueue({ value: node.value * 2, level: node.level + 1 });
        queue.enqueue({ value: node.value * 2 + 1, level: node.level + 1 });
    }

    for (let i = 0; i <= depth; i++) {
        const padding = " ".repeat((depth - i) * 2);
        console.log(`  Level ${i}: ${padding}${levels[i].join("  ")}`);
    }
}

console.log("Complete binary tree (4 levels):");
generateTree(3);

// ============================================================
// COMBINED: DFS vs BFS COMPARISON
// ============================================================

console.log("\n=== DFS vs BFS: Stack vs Queue ===\n");

function exploreGrid(grid, startR, startC, useStack) {
    const rows = grid.length;
    const cols = grid[0].length;
    const visited = [];
    for (let r = 0; r < rows; r++) visited.push(new Array(cols).fill(false));

    const container = useStack ? { items: [], add(x) { this.items.push(x); }, remove() { return this.items.pop(); }, empty() { return this.items.length === 0; } }
                               : { items: [], front: 0, add(x) { this.items.push(x); }, remove() { return this.items[this.front++]; }, empty() { return this.front >= this.items.length; } };

    container.add([startR, startC]);
    visited[startR][startC] = true;
    const order = [];

    const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];

    while (!container.empty()) {
        const [r, c] = container.remove();
        order.push(`(${r},${c})`);

        for (const [dr, dc] of directions) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols &&
                grid[nr][nc] === 0 && !visited[nr][nc]) {
                visited[nr][nc] = true;
                container.add([nr, nc]);
            }
        }
    }

    return order;
}

const smallGrid = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
];

console.log("3x3 open grid, starting at (0,0):");
console.log(`  DFS (stack): ${exploreGrid(smallGrid, 0, 0, true).join(" → ")}`);
console.log(`  BFS (queue): ${exploreGrid(smallGrid, 0, 0, false).join(" → ")}`);
console.log("\nDFS goes deep first, BFS goes wide first.");
console.log("Same code structure — the only difference is stack vs queue!");
```

## C99 Implementation

```c
/* stack-queue-applications.c */
/* Compile: gcc -std=c99 -Wall stack-queue-applications.c -o stack-queue-applications */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h>

/* === STACK === */

typedef struct {
    int items[1000];
    int top;
} IntStack;

void initStack(IntStack *s) { s->top = -1; }
void pushInt(IntStack *s, int x) { s->items[++(s->top)] = x; }
int popInt(IntStack *s) { return s->items[(s->top)--]; }
int peekInt(IntStack *s) { return s->items[s->top]; }
int stackEmpty(IntStack *s) { return s->top == -1; }

typedef struct {
    char items[1000];
    int top;
} CharStack;

void initCharStack(CharStack *s) { s->top = -1; }
void pushChar(CharStack *s, char c) { s->items[++(s->top)] = c; }
char popChar(CharStack *s) { return s->items[(s->top)--]; }
char peekChar(CharStack *s) { return s->items[s->top]; }
int charStackEmpty(CharStack *s) { return s->top == -1; }

/* === QUEUE === */

typedef struct {
    int items[10000];
    int front;
    int back;
} IntQueue;

void initQueue(IntQueue *q) { q->front = 0; q->back = -1; }
void enqueueInt(IntQueue *q, int x) { q->items[++(q->back)] = x; }
int dequeueInt(IntQueue *q) { return q->items[(q->front)++]; }
int queueEmpty(IntQueue *q) { return q->front > q->back; }

/* === BALANCED PARENTHESES === */

int checkBrackets(const char *expr) {
    CharStack stack;
    initCharStack(&stack);
    IntStack positions;
    initStack(&positions);

    for (int i = 0; expr[i]; i++) {
        char c = expr[i];
        if (c == '(' || c == '[' || c == '{') {
            pushChar(&stack, c);
            pushInt(&positions, i);
        } else if (c == ')' || c == ']' || c == '}') {
            if (charStackEmpty(&stack)) {
                printf("  Invalid: unexpected '%c' at position %d\n", c, i);
                return 0;
            }
            char opener = popChar(&stack);
            popInt(&positions);
            if ((c == ')' && opener != '(') ||
                (c == ']' && opener != '[') ||
                (c == '}' && opener != '{')) {
                printf("  Invalid: '%c' does not match '%c'\n", opener, c);
                return 0;
            }
        }
    }

    if (!charStackEmpty(&stack)) {
        char unclosed = popChar(&stack);
        int pos = popInt(&positions);
        printf("  Invalid: unclosed '%c' at position %d\n", unclosed, pos);
        return 0;
    }

    printf("  Valid\n");
    return 1;
}

/* === POSTFIX EVALUATOR === */

int evaluatePostfix(const char *expr) {
    IntStack stack;
    initStack(&stack);

    char copy[200];
    strcpy(copy, expr);
    char *token = strtok(copy, " ");

    while (token != NULL) {
        if (isdigit(token[0]) || (token[0] == '-' && token[1] != '\0')) {
            pushInt(&stack, atoi(token));
        } else {
            int b = popInt(&stack);
            int a = popInt(&stack);
            int result;
            switch (token[0]) {
                case '+': result = a + b; break;
                case '-': result = a - b; break;
                case '*': result = a * b; break;
                case '/': result = a / b; break;
                default: result = 0;
            }
            printf("    %d %c %d = %d\n", a, token[0], b, result);
            pushInt(&stack, result);
        }
        token = strtok(NULL, " ");
    }

    return popInt(&stack);
}

/* === BFS MAZE SOLVER === */

int solveMaze(int grid[][5], int rows, int cols,
              int startR, int startC, int endR, int endC) {
    int dist[5][5];
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++)
            dist[r][c] = -1;

    /* Queue stores row*cols + col to pack coordinates */
    IntQueue queue;
    initQueue(&queue);

    enqueueInt(&queue, startR * cols + startC);
    dist[startR][startC] = 0;

    int dr[] = {-1, 1, 0, 0};
    int dc[] = {0, 0, -1, 1};

    while (!queueEmpty(&queue)) {
        int pos = dequeueInt(&queue);
        int r = pos / cols;
        int c = pos % cols;

        if (r == endR && c == endC) return dist[r][c];

        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d];
            int nc = c + dc[d];
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols &&
                grid[nr][nc] == 0 && dist[nr][nc] == -1) {
                dist[nr][nc] = dist[r][c] + 1;
                enqueueInt(&queue, nr * cols + nc);
            }
        }
    }

    return -1;
}

/* === DFS vs BFS === */

void explore(int grid[][3], int rows, int cols, int useStack) {
    int visited[3][3] = {{0}};

    /* Using array as stack or queue */
    int container[100];
    int front = 0, back = -1;

    container[++back] = 0;  /* (0,0) */
    visited[0][0] = 1;

    int dr[] = {-1, 1, 0, 0};
    int dc[] = {0, 0, -1, 1};

    printf("  %s: ", useStack ? "DFS (stack)" : "BFS (queue)");

    while (front <= back) {
        int pos;
        if (useStack) {
            pos = container[back--];   /* pop from back = stack */
        } else {
            pos = container[front++];  /* dequeue from front = queue */
        }

        int r = pos / cols;
        int c = pos % cols;
        printf("(%d,%d) ", r, c);

        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d];
            int nc = c + dc[d];
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols &&
                grid[nr][nc] == 0 && !visited[nr][nc]) {
                visited[nr][nc] = 1;
                container[++back] = nr * cols + nc;
            }
        }
    }
    printf("\n");
}

int main(void) {
    /* Balanced parentheses */
    printf("=== Balanced Parentheses ===\n");
    const char *exprs[] = {"({[()]})", "(()", "([)]", "}{", ""};
    for (int i = 0; i < 5; i++) {
        printf("\"%s\": ", exprs[i]);
        checkBrackets(exprs[i]);
    }

    /* Postfix evaluation */
    printf("\n=== Postfix Evaluator ===\n");
    printf("  \"3 4 +\":\n");
    printf("  Result: %d\n\n", evaluatePostfix("3 4 +"));

    printf("  \"3 4 5 * +\":\n");
    printf("  Result: %d\n\n", evaluatePostfix("3 4 5 * +"));

    printf("  \"5 1 2 + 4 * + 3 -\":\n");
    printf("  Result: %d\n", evaluatePostfix("5 1 2 + 4 * + 3 -"));

    /* Maze solver */
    printf("\n=== BFS Maze Solver ===\n");
    int maze[5][5] = {
        {0, 0, 1, 0, 0},
        {0, 1, 0, 0, 1},
        {0, 0, 0, 1, 0},
        {1, 1, 0, 0, 0},
        {0, 0, 0, 1, 0},
    };

    printf("Maze:\n");
    for (int r = 0; r < 5; r++) {
        printf("  ");
        for (int c = 0; c < 5; c++) {
            printf("%s ", maze[r][c] ? "##" : "..");
        }
        printf("\n");
    }

    int dist = solveMaze(maze, 5, 5, 0, 0, 4, 4);
    printf("Shortest path (0,0) to (4,4): %d steps\n", dist);

    /* DFS vs BFS */
    printf("\n=== DFS vs BFS ===\n");
    int smallGrid[3][3] = {{0,0,0},{0,0,0},{0,0,0}};
    explore(smallGrid, 3, 3, 1);  /* DFS */
    explore(smallGrid, 3, 3, 0);  /* BFS */
    printf("Same code, different container = different order!\n");

    return 0;
}
```

## Explanation

### The Shunting-Yard algorithm (infix to postfix)

Edsger Dijkstra invented this algorithm. It uses a stack to handle operator precedence:

1. **Numbers** go straight to the output
2. **Operators** go to the stack, but first pop any operators with higher or equal precedence
3. **Open parens** go to the stack
4. **Close parens** pop until an open paren is found
5. At the end, pop remaining operators to output

```
Infix:   3 + 4 * 5

Token 3: output [3]                   stack: []
Token +: output [3]                   stack: [+]
Token 4: output [3, 4]               stack: [+]
Token *: * has higher prec than +     stack: [+, *]
Token 5: output [3, 4, 5]            stack: [+, *]
End:     pop * → output [3, 4, 5, *]  stack: [+]
         pop + → output [3, 4, 5, *, +]

Postfix: 3 4 5 * +
```

The stack ensures that higher-precedence operators are applied before lower-precedence ones.

### BFS gives shortest paths

Why does BFS find the shortest path in an unweighted grid? Because it explores nodes in order of distance from the start:

```
BFS explores:
  Distance 0: start
  Distance 1: all neighbors of start
  Distance 2: all neighbors of distance-1 nodes
  Distance 3: ...
```

The queue ensures this order. When we first reach the destination, the path through the BFS tree is guaranteed shortest.

DFS does NOT guarantee shortest paths — it might find a long winding path first.

### The DFS vs BFS insight

The DFS and BFS code is nearly identical. The only difference:

```
DFS:  remove from BACK  of container (stack — LIFO)
BFS:  remove from FRONT of container (queue — FIFO)
```

Stack → depth-first: explore one branch deeply before backtracking.
Queue → breadth-first: explore all neighbors before going deeper.

This single data structure choice fundamentally changes the algorithm's behavior. We'll explore this deeply in Phase 17.

### Browser history: two stacks

Back and forward navigation uses two stacks:

```
Visit A → B → C → D:
  Back stack:    [A, B, C]     Current: D
  Forward stack: []

Press Back twice:
  Back stack:    [A]           Current: B
  Forward stack: [C, D]

Press Forward once:
  Back stack:    [A, B]        Current: C
  Forward stack: [D]

Visit new page E (clears forward):
  Back stack:    [A, B, C]     Current: E
  Forward stack: []            ← cleared!
```

## Caution

**"My postfix evaluator gives wrong results."** The order of operands matters for subtraction and division. When you pop, the FIRST pop is the RIGHT operand, the SECOND pop is the LEFT. `5 3 -` means `5 - 3 = 2`, not `3 - 5 = -2`.

**"My maze solver doesn't find the shortest path."** Make sure you're using a queue (BFS), not a stack (DFS). Also mark nodes as visited when you ENQUEUE them, not when you DEQUEUE — otherwise you might enqueue the same node multiple times.

**"The infix to postfix converter doesn't handle all cases."** Our implementation handles `+`, `-`, `*`, `/` and parentheses. It doesn't handle unary minus, exponentiation, or right-associative operators. Those are extensions.

## Tips

- **Postfix evaluation is how calculators work internally.** HP calculators famously use RPN (Reverse Polish Notation) / postfix.
- **The BFS maze solver is the foundation of graph BFS** (Phase 17). The grid is just a graph where each cell connects to its 4 neighbors.
- **"Stack vs Queue = DFS vs BFS"** is one of the most important insights in CS. Remember it.
- This completes Phase 10! Next: Phase 11 — Efficient Sorting, where recursion and divide-and-conquer combine to give us O(n log n) sorting.

## Practice Exercises

**Exercise 1 — Evaluate infix directly**
Combine the infix-to-postfix converter and the postfix evaluator into a single `evaluateInfix(expression)` function. Test with `( 3 + 4 ) * ( 5 - 2 )` = 21. Implement in both languages.

**Exercise 2 — BFS with path reconstruction**
Modify the maze solver to not only return the shortest distance but also the actual path. Hint: store each cell's parent (the cell it was discovered from). After reaching the destination, follow parents back to the start. Implement in both languages.

**Exercise 3 — Valid parentheses generator**
Write a function that generates ALL valid combinations of n pairs of parentheses. For n=3: `((()))`, `(()())`, `(())()`, `()(())`, `()()()`. Use a stack or recursion with backtracking. Verify each result with your `checkBrackets` function. Implement in both languages.
