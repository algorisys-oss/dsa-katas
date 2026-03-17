---
id: monotonic-stack-next-greater-element
phase: 28
phase_title: Binary Search and Stack Patterns
sequence: 3
title: Monotonic Stack — Next Greater Element
hints:
  - A monotonic stack maintains elements in strictly increasing or decreasing order
  - When you push a new element, pop everything that violates the monotonic property — each pop finds a "next greater" relationship
  - Process elements right to left (or use the pop-and-assign trick left to right)
---

## Description

Back in Phase 07, you learned that a stack is a last-in-first-out structure — push items on top, pop them off the top. You used stacks to match parentheses, evaluate postfix expressions, and reverse sequences. Now we are going to push stacks into a powerful pattern-matching role: the **monotonic stack**.

A **monotonic stack** is a stack where the elements are always kept in a specific order — either always increasing from bottom to top, or always decreasing from bottom to top. Whenever a new element would break that order, you pop elements until the order is restored. The magic is that each pop reveals a relationship between elements, like "this is the next greater element for that one."

Think of it like a line of people at a concert, all trying to see the stage. A tall person walks up and stands behind shorter people. Those shorter people can no longer see — the tall person is their "next greater element." You remove the blocked people from consideration and the tall person takes their place in line.

This pattern solves a whole family of problems in O(n) time that would otherwise require O(n^2) brute force: Next Greater Element, Daily Temperatures, Largest Rectangle in Histogram, and many more. The key insight is that every element is pushed and popped at most once, so the total work across all iterations is linear.

### The Core Idea

Given an array, for each element, find the **next greater element** — the first element to its right that is larger. If none exists, the answer is -1.

```
Array:  [4, 5, 2, 10, 8]

For 4  → next greater is 5
For 5  → next greater is 10
For 2  → next greater is 10
For 10 → next greater is -1  (nothing bigger to the right)
For 8  → next greater is -1

Result: [5, 10, 10, -1, -1]
```

### Visualizing the Monotonic Stack (Decreasing, Bottom to Top)

Let's trace through `[4, 5, 2, 10, 8]` processing left to right. We maintain a stack of elements waiting for their next greater element. When we find something greater, we pop and assign.

```
Step 1: element = 4
  Stack is empty, push 4.
  Stack (bottom→top): [4]

Step 2: element = 5
  5 > 4 (top of stack), so pop 4 → next greater of 4 is 5.
  Stack empty, push 5.
  Stack: [5]

Step 3: element = 2
  2 < 5, no pops. Push 2.
  Stack: [5, 2]

Step 4: element = 10
  10 > 2 (top), pop 2 → next greater of 2 is 10.
  10 > 5 (top), pop 5 → next greater of 5 is 10.
  Stack empty, push 10.
  Stack: [10]

Step 5: element = 8
  8 < 10, no pops. Push 8.
  Stack: [10, 8]

Done. Remaining in stack: 10 and 8 have no next greater → -1.
```

### Bar Chart Visualization

Imagine each value as a bar. The next greater element is the first taller bar to the right:

```
     ___
    | 10|
    |   |         ___
    |   |        | 8 |
 ___|   |        |   |
| 5 |   |        |   |
| | |   |  ___   |   |
| 4 | | | | 2 |  |   |
|___|___|_|___|__|___|
  4   5   2  10    8

 4→5  5→10  2→10  10→-1  8→-1
```

Each bar "looks right" for the first taller bar. That is the next greater element.

## Pseudocode

### Next Greater Element (Left to Right, Using Index Stack)

```
FUNCTION nextGreaterElement(array)
    n ← length(array)
    result ← new array of size n, filled with -1
    stack ← empty stack  // stores indices, not values

    FOR i ← 0 TO n - 1
        WHILE stack is not empty AND array[stack.top()] < array[i]
            index ← stack.pop()
            result[index] ← array[i]
        stack.push(i)

    RETURN result
```

### Daily Temperatures (Same Pattern, Different Output)

```
FUNCTION dailyTemperatures(temperatures)
    n ← length(temperatures)
    result ← new array of size n, filled with 0
    stack ← empty stack  // stores indices

    FOR i ← 0 TO n - 1
        WHILE stack is not empty AND temperatures[stack.top()] < temperatures[i]
            index ← stack.pop()
            result[index] ← i - index
        stack.push(i)

    RETURN result
```

### Largest Rectangle in Histogram

```
FUNCTION largestRectangleInHistogram(heights)
    n ← length(heights)
    stack ← empty stack  // stores indices
    maxArea ← 0

    FOR i ← 0 TO n
        currentHeight ← IF i = n THEN 0 ELSE heights[i]

        WHILE stack is not empty AND heights[stack.top()] > currentHeight
            height ← heights[stack.pop()]
            width ← IF stack is empty THEN i ELSE i - stack.top() - 1
            area ← height * width
            IF area > maxArea
                maxArea ← area

        stack.push(i)

    RETURN maxArea
```

## JavaScript Implementation

```javascript
// --- Next Greater Element ---
function nextGreaterElement(arr) {
    const n = arr.length;
    const result = new Array(n).fill(-1);
    const stack = []; // stores indices

    for (let i = 0; i < n; i++) {
        // Pop all elements smaller than current — current is their next greater
        while (stack.length > 0 && arr[stack[stack.length - 1]] < arr[i]) {
            const index = stack.pop();
            result[index] = arr[i];
        }
        stack.push(i);
    }

    return result;
}

// --- Daily Temperatures (LC 739) ---
function dailyTemperatures(temperatures) {
    const n = temperatures.length;
    const result = new Array(n).fill(0);
    const stack = []; // stores indices

    for (let i = 0; i < n; i++) {
        while (
            stack.length > 0 &&
            temperatures[stack[stack.length - 1]] < temperatures[i]
        ) {
            const index = stack.pop();
            result[index] = i - index; // days to wait
        }
        stack.push(i);
    }

    return result;
}

// --- Largest Rectangle in Histogram (LC 84) ---
function largestRectangleInHistogram(heights) {
    const n = heights.length;
    const stack = []; // stores indices
    let maxArea = 0;

    for (let i = 0; i <= n; i++) {
        // Use 0 as a sentinel to flush the stack at the end
        const currentHeight = i === n ? 0 : heights[i];

        while (
            stack.length > 0 &&
            heights[stack[stack.length - 1]] > currentHeight
        ) {
            const height = heights[stack.pop()];
            // Width extends from the element after the new top to i-1
            const width =
                stack.length === 0 ? i : i - stack[stack.length - 1] - 1;
            const area = height * width;
            if (area > maxArea) {
                maxArea = area;
            }
        }
        stack.push(i);
    }

    return maxArea;
}

// --- Demo ---
console.log("=== Next Greater Element ===");
const arr1 = [4, 5, 2, 10, 8];
console.log("Input: ", arr1);
console.log("Output:", nextGreaterElement(arr1));

console.log("\n=== Daily Temperatures ===");
const temps = [73, 74, 75, 71, 69, 72, 76, 73];
console.log("Input: ", temps);
console.log("Output:", dailyTemperatures(temps));

console.log("\n=== Largest Rectangle in Histogram ===");
const hist = [2, 1, 5, 6, 2, 3];
console.log("Input: ", hist);
console.log("Output:", largestRectangleInHistogram(hist));

// Expected output:
// === Next Greater Element ===
// Input:  [ 4, 5, 2, 10, 8 ]
// Output: [ 5, 10, 10, -1, -1 ]
//
// === Daily Temperatures ===
// Input:  [ 73, 74, 75, 71, 69, 72, 76, 73 ]
// Output: [ 1, 1, 4, 2, 1, 1, 0, 0 ]
//
// === Largest Rectangle in Histogram ===
// Input:  [ 2, 1, 5, 6, 2, 3 ]
// Output: 10
```

## C99 Implementation

```c
#include <stdio.h>
#include <stdlib.h>

/* --- Next Greater Element --- */
void nextGreaterElement(const int *arr, int n, int *result) {
    int *stack = malloc(n * sizeof(int)); /* index stack */
    int top = -1;

    /* Initialize result to -1 */
    for (int i = 0; i < n; i++) {
        result[i] = -1;
    }

    for (int i = 0; i < n; i++) {
        /* Pop indices whose values are smaller than arr[i] */
        while (top >= 0 && arr[stack[top]] < arr[i]) {
            int index = stack[top--];
            result[index] = arr[i];
        }
        stack[++top] = i;
    }

    free(stack);
}

/* --- Daily Temperatures --- */
void dailyTemperatures(const int *temps, int n, int *result) {
    int *stack = malloc(n * sizeof(int));
    int top = -1;

    for (int i = 0; i < n; i++) {
        result[i] = 0;
    }

    for (int i = 0; i < n; i++) {
        while (top >= 0 && temps[stack[top]] < temps[i]) {
            int index = stack[top--];
            result[index] = i - index;
        }
        stack[++top] = i;
    }

    free(stack);
}

/* --- Largest Rectangle in Histogram --- */
int largestRectangleInHistogram(const int *heights, int n) {
    /* Allocate stack with room for n+1 entries (sentinel pass) */
    int *stack = malloc((n + 1) * sizeof(int));
    int top = -1;
    int maxArea = 0;

    for (int i = 0; i <= n; i++) {
        int currentHeight = (i == n) ? 0 : heights[i];

        while (top >= 0 && heights[stack[top]] > currentHeight) {
            int height = heights[stack[top--]];
            int width = (top < 0) ? i : i - stack[top] - 1;
            int area = height * width;
            if (area > maxArea) {
                maxArea = area;
            }
        }
        stack[++top] = i;
    }

    free(stack);
    return maxArea;
}

/* --- Helper: print an integer array --- */
void printArray(const int *arr, int n) {
    printf("[");
    for (int i = 0; i < n; i++) {
        printf("%d", arr[i]);
        if (i < n - 1) printf(", ");
    }
    printf("]\n");
}

int main(void) {
    /* Next Greater Element */
    printf("=== Next Greater Element ===\n");
    int arr1[] = {4, 5, 2, 10, 8};
    int n1 = sizeof(arr1) / sizeof(arr1[0]);
    int *result1 = malloc(n1 * sizeof(int));

    printf("Input:  ");
    printArray(arr1, n1);
    nextGreaterElement(arr1, n1, result1);
    printf("Output: ");
    printArray(result1, n1);
    free(result1);

    /* Daily Temperatures */
    printf("\n=== Daily Temperatures ===\n");
    int temps[] = {73, 74, 75, 71, 69, 72, 76, 73};
    int n2 = sizeof(temps) / sizeof(temps[0]);
    int *result2 = malloc(n2 * sizeof(int));

    printf("Input:  ");
    printArray(temps, n2);
    dailyTemperatures(temps, n2, result2);
    printf("Output: ");
    printArray(result2, n2);
    free(result2);

    /* Largest Rectangle in Histogram */
    printf("\n=== Largest Rectangle in Histogram ===\n");
    int hist[] = {2, 1, 5, 6, 2, 3};
    int n3 = sizeof(hist) / sizeof(hist[0]);

    printf("Input:  ");
    printArray(hist, n3);
    printf("Output: %d\n", largestRectangleInHistogram(hist, n3));

    return 0;
}

/* Compile: gcc -std=c99 -Wall -o monotonic_stack monotonic_stack.c
 *
 * Expected output:
 * === Next Greater Element ===
 * Input:  [4, 5, 2, 10, 8]
 * Output: [5, 10, 10, -1, -1]
 *
 * === Daily Temperatures ===
 * Input:  [73, 74, 75, 71, 69, 72, 76, 73]
 * Output: [1, 1, 4, 2, 1, 1, 0, 0]
 *
 * === Largest Rectangle in Histogram ===
 * Input:  [2, 1, 5, 6, 2, 3]
 * Output: 10
 */
```

## Explanation

### Why Monotonic Stacks Work in O(n)

The trick that makes this linear is simple: every element is pushed onto the stack exactly once and popped at most once. Even though we have a `while` loop inside a `for` loop, the total number of pops across all iterations can never exceed n. So the total work is O(n) pushes + O(n) pops = O(n).

### Next Greater Element — Step-by-Step Trace

Let's trace `[4, 5, 2, 10, 8]` with the index-based approach:

```
i=0, arr[0]=4:  Stack empty, push 0.           Stack: [0]       result: [-1,-1,-1,-1,-1]
i=1, arr[1]=5:  arr[0]=4 < 5, pop 0→result[0]=5. Push 1.  Stack: [1]       result: [5,-1,-1,-1,-1]
i=2, arr[2]=2:  arr[1]=5 ≥ 2, no pop. Push 2.  Stack: [1,2]     result: [5,-1,-1,-1,-1]
i=3, arr[3]=10: arr[2]=2 < 10, pop 2→result[2]=10.
                arr[1]=5 < 10, pop 1→result[1]=10. Push 3. Stack: [3]  result: [5,10,10,-1,-1]
i=4, arr[4]=8:  arr[3]=10 ≥ 8, no pop. Push 4. Stack: [3,4]     result: [5,10,10,-1,-1]

Remaining on stack: indices 3,4 → no next greater → stay -1.
Final result: [5, 10, 10, -1, -1]
```

### Daily Temperatures — The Same Pattern, Different Question

Instead of recording the greater value, we record the distance. When we pop index `j` because of index `i`, the answer for position `j` is `i - j` — how many days you had to wait. Same monotonic stack, different bookkeeping.

### Largest Rectangle in Histogram — The Subtle One

This problem flips the monotonic direction. We maintain an **increasing** stack (from bottom to top). When a bar is shorter than the top, we pop — because the popped bar can no longer extend right. The width of the rectangle for the popped bar extends from just after the new stack top to `i - 1`.

The sentinel value of 0 at `i = n` ensures we flush all remaining bars from the stack at the end. Without it, bars that never meet a shorter bar to their right would be missed.

For `[2, 1, 5, 6, 2, 3]`, the largest rectangle is the 5-wide rectangle of height 2 that spans indices 0 through 4 — no wait, let's check. Actually, the 2-wide rectangle at heights 5 and 6 gives area 10 (height 5, width 2). That is indeed the maximum.

```
Heights: [2, 1, 5, 6, 2, 3]

  6
  ___
 |   |
5|   |
 | 5 | 6 |        3
 |   |   |  ___  ___
2|   |   | | 2 || 3 |
 | 2 |   | |   ||   |
1|   | 1 | |   ||   |
 |___|___|_|___|_|___|
  [0] [1] [2] [3] [4] [5]

Largest rectangle: height=5, width=2 (indices 2-3) → area=10
```

## Caution

**Storing indices, not values.** Always push indices onto the stack, not the values themselves. You need the index to write the answer into the correct position and to calculate distances (like in Daily Temperatures). This is the most common beginner mistake.

**Choosing the right monotonic direction.** For "next greater element" you maintain a decreasing stack (bottom to top) — you pop when something greater arrives. For "largest rectangle" you maintain an increasing stack and pop when something shorter arrives. Mixing these up produces wrong answers with no obvious error message.

**Off-by-one in width calculation.** In the histogram problem, the width calculation `i - stack[top] - 1` is correct only when the stack is non-empty. When the stack is empty, the popped bar's rectangle extends from index 0 to index `i - 1`, so the width is simply `i`. Forgetting this edge case misses rectangles that span the entire array.

**Forgetting the sentinel.** In the histogram problem, if you do not process a sentinel value (height 0) after the last real bar, bars remaining on the stack never get their area calculated. Always iterate to `i = n` with a virtual zero-height bar.

**Equal elements.** Be precise about whether you use `<` or `<=` in the comparison. For "next greater" you want strictly greater, so use `<` (pop when the current element is greater). Using `<=` would treat equal elements as "greater" and give wrong answers.

## Tips

**The monotonic stack is a pattern, not a data structure.** You already know stacks from Phase 07. The monotonic stack is just a discipline about what you keep on the stack. Once you recognize a problem as "for each element, find the nearest larger/smaller element," reach for this pattern.

**Right-to-left variant.** You can also solve Next Greater Element by iterating right to left. At each position, pop elements from the stack that are smaller or equal — the top is then your answer. Push the current element. Both directions give the same result; choose whichever feels more natural for the problem.

**Extending to "previous greater" and "next smaller."** The same technique works in all four directions:
- Next Greater: scan left to right, pop when `stack.top() < current`
- Previous Greater: scan right to left, pop when `stack.top() < current`
- Next Smaller: scan left to right, pop when `stack.top() > current`
- Previous Smaller: scan right to left, pop when `stack.top() > current`

**Circular arrays.** For problems like "Next Greater Element II" (LC 503) where the array wraps around, iterate through the array twice (indices 0 to 2n-1) and use `i % n` to get the actual index. The monotonic stack handles this gracefully.

**Connection to future topics.** The histogram problem is a building block for the "Maximal Rectangle" problem (LC 85), where you apply the histogram algorithm to each row of a 2D matrix. You will also see monotonic stacks appear in certain advanced DP optimizations.

## Practice Exercises

**Exercise 1: Next Greater Element I (LC 496 variant)**
You have two arrays: `nums1 = [4, 1, 2]` and `nums2 = [1, 3, 4, 2]`. For each element in `nums1`, find its next greater element in `nums2`. Use a monotonic stack to process `nums2` and store results in a hash map, then look up answers for `nums1`. Expected output: `[-1, 3, -1]`.

**Exercise 2: Stock Span Problem**
Given daily stock prices `[100, 80, 60, 70, 60, 75, 85]`, for each day compute the "span" — the number of consecutive days (including today) where the price was less than or equal to today's price. Use a monotonic stack that tracks indices. Expected output: `[1, 1, 1, 2, 1, 4, 6]`.

**Exercise 3: Largest Rectangle in Histogram (Harder Input)**
Find the largest rectangle for `[3, 1, 3, 2, 2]`. Trace through your algorithm step by step on paper, showing the stack state at each iteration, before running the code. Verify your answer is 6 (height 2, width 3, spanning indices 2-4... or is it? Work it out carefully).
