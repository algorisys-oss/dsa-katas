---
id: greedy-strings-parentheses
phase: 33
phase_title: Greedy and Data Structure Design
sequence: 2
title: "Greedy on Strings and Parentheses"
hints:
  - For balance-counter problems, scan left to right tracking opens minus closes — every time the balance would go negative, you have found an unmatched close that must be handled immediately
  - For Minimum Remove, use a stack to record indices of unmatched parentheses, then rebuild the string skipping those indices
  - For Partition Labels, precompute the last occurrence of each character — a partition can only end where all characters inside it have made their final appearance
---

## Description

Parentheses and string problems are a favourite playground for greedy algorithms. The central tool is the **balance counter** — a single integer that rises when you see an opening bracket and falls when you see a closing bracket. When the balance would drop below zero, you know a closing bracket is unmatched and you must act immediately.

This is a greedy choice: fixing the problem the instant you detect it is always at least as good as deferring the fix. Why? Because an unmatched close bracket can never become matched by a future open bracket to its right — parentheses only match with partners to their left.

We cover three problems: Minimum Add to Make Parentheses Valid (LC 921), Minimum Remove to Make Valid Parentheses (LC 1249), and Partition Labels (LC 763). All three exploit the idea that you can make an irrevocable local decision and never regret it.

## Pseudocode

### Minimum Add to Make Parentheses Valid (LC 921)

```
FUNCTION minAddToMakeValid(s)
    openNeeded ← 0
    closeNeeded ← 0

    FOR EACH char IN s
        IF char = '('
            closeNeeded ← closeNeeded + 1
        ELSE IF char = ')'
            IF closeNeeded > 0
                closeNeeded ← closeNeeded - 1
            ELSE
                openNeeded ← openNeeded + 1
    RETURN openNeeded + closeNeeded
```

### Minimum Remove to Make Valid Parentheses (LC 1249)

```
FUNCTION minRemoveToMakeValid(s)
    stack ← empty stack of indices
    toRemove ← empty set

    FOR i ← 0 TO length(s) - 1
        IF s[i] = '('
            push i onto stack
        ELSE IF s[i] = ')'
            IF stack is not empty
                pop from stack
            ELSE
                add i to toRemove

    WHILE stack is not empty
        add pop(stack) to toRemove

    result ← ""
    FOR i ← 0 TO length(s) - 1
        IF i is not in toRemove
            result ← result + s[i]
    RETURN result
```

### Partition Labels (LC 763)

```
FUNCTION partitionLabels(s)
    lastOccurrence ← map from character to index
    FOR i ← 0 TO length(s) - 1
        lastOccurrence[s[i]] ← i

    partitions ← empty list
    start ← 0
    end ← 0

    FOR i ← 0 TO length(s) - 1
        end ← max(end, lastOccurrence[s[i]])
        IF i = end
            append (end - start + 1) to partitions
            start ← i + 1
    RETURN partitions
```

## JavaScript Implementation

```javascript
// --- Minimum Add to Make Parentheses Valid (LC 921) ---
function minAddToMakeValid(s) {
  let openNeeded = 0;  // unmatched ')' that need a '(' prepended
  let closeNeeded = 0; // unmatched '(' that need a ')' appended

  for (const ch of s) {
    if (ch === '(') {
      closeNeeded++;
    } else if (ch === ')') {
      if (closeNeeded > 0) {
        closeNeeded--;
      } else {
        openNeeded++;
      }
    }
  }
  return openNeeded + closeNeeded;
}

// --- Minimum Remove to Make Valid Parentheses (LC 1249) ---
function minRemoveToMakeValid(s) {
  const stack = [];          // indices of unmatched '('
  const toRemove = new Set();

  for (let i = 0; i < s.length; i++) {
    if (s[i] === '(') {
      stack.push(i);
    } else if (s[i] === ')') {
      if (stack.length > 0) {
        stack.pop();         // matched pair — discard the '(' index
      } else {
        toRemove.add(i);     // unmatched ')'
      }
    }
  }

  // any '(' still on the stack are unmatched
  for (const idx of stack) {
    toRemove.add(idx);
  }

  let result = "";
  for (let i = 0; i < s.length; i++) {
    if (!toRemove.has(i)) {
      result += s[i];
    }
  }
  return result;
}

// --- Partition Labels (LC 763) ---
function partitionLabels(s) {
  const lastOccurrence = {};
  for (let i = 0; i < s.length; i++) {
    lastOccurrence[s[i]] = i;
  }

  const partitions = [];
  let start = 0;
  let end = 0;

  for (let i = 0; i < s.length; i++) {
    end = Math.max(end, lastOccurrence[s[i]]);
    if (i === end) {
      partitions.push(end - start + 1);
      start = i + 1;
    }
  }
  return partitions;
}

// --- Demo ---
console.log("=== Min Add to Make Valid ===");
console.log(minAddToMakeValid("())"));        // 1
console.log(minAddToMakeValid("((("));        // 3
console.log(minAddToMakeValid("()"));         // 0
console.log(minAddToMakeValid("()))(("));     // 4

console.log("\n=== Min Remove to Make Valid ===");
console.log(minRemoveToMakeValid("lee(t(c)o)de)"));  // "lee(t(c)o)de"
console.log(minRemoveToMakeValid("a)b(c)d"));        // "ab(c)d"
console.log(minRemoveToMakeValid("))(("));            // ""

console.log("\n=== Partition Labels ===");
console.log(partitionLabels("ababcbacadefegdehijhklij")); // [9, 7, 8]
console.log(partitionLabels("eccbbbbdec"));               // [10]

// Expected output:
// === Min Add to Make Valid ===
// 1
// 3
// 0
// 4
//
// === Min Remove to Make Valid ===
// lee(t(c)o)de
// ab(c)d
//
//
// === Partition Labels ===
// [ 9, 7, 8 ]
// [ 10 ]
```

## C99 Implementation

```c
#include <stdio.h>
#include <string.h>
#include <stdlib.h>

/* --- Minimum Add to Make Parentheses Valid (LC 921) --- */
int minAddToMakeValid(const char *s) {
    int openNeeded = 0;
    int closeNeeded = 0;

    for (int i = 0; s[i] != '\0'; i++) {
        if (s[i] == '(') {
            closeNeeded++;
        } else if (s[i] == ')') {
            if (closeNeeded > 0)
                closeNeeded--;
            else
                openNeeded++;
        }
    }
    return openNeeded + closeNeeded;
}

/* --- Minimum Remove to Make Valid Parentheses (LC 1249) --- */
void minRemoveToMakeValid(const char *s, char *result) {
    int n = (int)strlen(s);
    int *stack = malloc(n * sizeof(int));
    int top = -1;
    int *remove = calloc(n, sizeof(int)); /* 0 = keep, 1 = remove */

    for (int i = 0; i < n; i++) {
        if (s[i] == '(') {
            stack[++top] = i;
        } else if (s[i] == ')') {
            if (top >= 0) {
                top--; /* matched */
            } else {
                remove[i] = 1;
            }
        }
    }

    /* remaining unmatched '(' on stack */
    while (top >= 0) {
        remove[stack[top--]] = 1;
    }

    int pos = 0;
    for (int i = 0; i < n; i++) {
        if (!remove[i]) {
            result[pos++] = s[i];
        }
    }
    result[pos] = '\0';

    free(stack);
    free(remove);
}

/* --- Partition Labels (LC 763) --- */
int partitionLabels(const char *s, int *sizes) {
    int last[256];
    memset(last, 0, sizeof(last));

    int n = (int)strlen(s);
    for (int i = 0; i < n; i++) {
        last[(unsigned char)s[i]] = i;
    }

    int count = 0;
    int start = 0;
    int end = 0;

    for (int i = 0; i < n; i++) {
        int l = last[(unsigned char)s[i]];
        if (l > end) end = l;
        if (i == end) {
            sizes[count++] = end - start + 1;
            start = i + 1;
        }
    }
    return count;
}

int main(void) {
    /* Min Add to Make Valid */
    printf("=== Min Add to Make Valid ===\n");
    printf("%d\n", minAddToMakeValid("())"));       /* 1 */
    printf("%d\n", minAddToMakeValid("((("));       /* 3 */
    printf("%d\n", minAddToMakeValid("()"));        /* 0 */
    printf("%d\n", minAddToMakeValid("()))(("));    /* 4 */

    /* Min Remove to Make Valid */
    printf("\n=== Min Remove to Make Valid ===\n");
    char buf[64];
    minRemoveToMakeValid("lee(t(c)o)de)", buf);
    printf("%s\n", buf);                            /* lee(t(c)o)de */
    minRemoveToMakeValid("a)b(c)d", buf);
    printf("%s\n", buf);                            /* ab(c)d */
    minRemoveToMakeValid("))((", buf);
    printf("[%s]\n", buf);                          /* [] (empty) */

    /* Partition Labels */
    printf("\n=== Partition Labels ===\n");
    int sizes[64];
    int k = partitionLabels("ababcbacadefegdehijhklij", sizes);
    for (int i = 0; i < k; i++) {
        printf("%d ", sizes[i]);
    }
    printf("\n");                                   /* 9 7 8 */

    k = partitionLabels("eccbbbbdec", sizes);
    for (int i = 0; i < k; i++) {
        printf("%d ", sizes[i]);
    }
    printf("\n");                                   /* 10 */

    return 0;
}

/* Expected output:
 * === Min Add to Make Valid ===
 * 1
 * 3
 * 0
 * 4
 *
 * === Min Remove to Make Valid ===
 * lee(t(c)o)de
 * ab(c)d
 * []
 *
 * === Partition Labels ===
 * 9 7 8
 * 10
 */
```

## Explanation

### The Balance Counter Pattern

The balance counter is the single most useful tool for parenthesis problems. Think of it as a bank account: every `(` is a deposit, every `)` is a withdrawal. If the balance ever goes negative, you are overdrawn — something is wrong right now and must be fixed immediately.

```
String:  ( ( ) ) ) ( )
Balance: 1 2 1 0 -1
                   ^
         Overdrawn! This ')' is unmatched.
```

For LC 921 (Minimum Add), we count how many deposits and withdrawals we need to add. Each time the balance would go negative, we need one more `(` (an `openNeeded`). At the end, any remaining positive balance means we need that many `)` characters (the `closeNeeded` count).

### Minimum Remove (LC 1249)

Here we do not add characters — we remove them. The stack records the indices of every `(` we have seen. When a `)` arrives:

- If the stack is non-empty, we pop — this pair is matched.
- If the stack is empty, this `)` is unmatched; mark its index for removal.

After the scan, any `(` indices still on the stack are unmatched too. We remove all marked indices and build the result.

```
Input:  l e e ( t ( c ) o ) d e )
Index:  0 1 2 3 4 5 6 7 8 9 10 11 12

Stack trace:
  i=3  '(' → push 3        stack: [3]
  i=5  '(' → push 5        stack: [3, 5]
  i=7  ')' → pop 5         stack: [3]
  i=9  ')' → pop 3         stack: []
  i=12 ')' → stack empty!  mark 12 for removal

Result: "lee(t(c)o)de"   (index 12 removed)
```

### Partition Labels (LC 763)

This problem is not about parentheses, but it uses the same "commit when the window closes" greedy pattern we saw in Jump Game II.

First, record the last occurrence of every character. Then scan left to right, expanding `end` to the farthest last-occurrence of any character we have seen. When `i` catches up to `end`, every character inside the current partition has made its final appearance — so we can safely cut here.

```
String: a b a b c b a c a d e f e g d e h i j h k l i j
Index:  0 1 2 3 4 5 6 7 8 9 ...

last['a'] = 8, last['b'] = 5, last['c'] = 7 ...

i=0: end = max(0, last['a']=8) = 8
i=1: end = max(8, last['b']=5) = 8
...
i=8: end = 8, i = end → partition size = 8-0+1 = 9  ✓
i=9: new partition starts, end = last['d']=14
...
```

## Caution

**Do not confuse "add" vs "remove" problems.** LC 921 asks how many characters to insert. LC 1249 asks which characters to delete. The balance counter works for both, but the bookkeeping differs.

**Partition Labels assumes each character appears in exactly one partition.** If the problem allowed overlapping partitions, this greedy approach would not work. Always check that the problem guarantees non-overlapping output.

**Stack-based removal order matters.** In LC 1249, when you have multiple valid answers (e.g., removing different `(` characters), the stack-based approach removes the innermost unmatched ones. This gives a valid answer but not necessarily the only valid answer.

**Empty string edge case.** When the input is `"))((""`, the result of LC 1249 is an empty string. Make sure your code handles this without crashing — an empty buffer is still a valid C string (just a null terminator).

## Tips

- The balance counter pattern extends to any bracket system: `{}`, `[]`, `<>`. For mixed brackets, use a stack instead of a simple counter, because order matters (`([)]` is invalid even though the counts match).

- Partition Labels is structurally identical to the "merge intervals" pattern. You are merging character ranges `[firstOccurrence, lastOccurrence]` and cutting at the boundaries. If you see a problem that smells like interval merging, this greedy technique applies.

- These problems are O(n) time and O(1) or O(n) space. In interviews, the interviewer expects you to arrive at a linear solution quickly. If you find yourself reaching for O(n^2), step back and ask: "Can I track just one running quantity (a counter, a boundary) and make decisions on the fly?"

- You will see the balance counter again when we study expression parsing and compiler design. It is the simplest form of a pushdown automaton — a concept from formal language theory.

## Practice Exercises

1. **Valid Parenthesis String (LC 678).** The string contains `(`, `)`, and `*` where `*` can be `(`, `)`, or empty. Determine if the string can be valid. Use two balance counters — one tracking the minimum possible balance and one tracking the maximum. The string is valid if `minBalance` never exceeds `maxBalance` and `minBalance <= 0` at the end.

2. **Remove Invalid Parentheses (LC 301).** Remove the minimum number of parentheses to make the string valid, and return all possible results. This is harder than LC 1249 because you must find all valid strings with the minimum removals. Consider combining the balance counter (to find the minimum removals) with backtracking (to enumerate all valid results).

3. **Custom Partition.** Given a string where each character has a "weight" (provided as a map), partition the string using the Partition Labels approach, but with an additional constraint: no partition's total weight may exceed a given limit `W`. If a single character's last-occurrence window exceeds the weight limit, return an empty list. Think about how the greedy boundary expansion interacts with the weight constraint.
