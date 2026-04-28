---
id: topological-sort-dependency-resolution
phase: 34
phase_title: Graph Problem Patterns
sequence: 3
title: "Topological Sort — Dependency Resolution"
hints:
  - Topological order means every node comes before all the nodes it points to — think of it as a valid task schedule
  - "Kahn's algorithm starts with nodes that have zero prerequisites (in-degree 0) and peels them off layer by layer"
  - If you process all nodes and the sorted list is shorter than the total node count, there must be a cycle
---

## Description

Imagine you are planning your school semester. Some courses have prerequisites: you must take Algebra before Calculus, and Programming 101 before Data Structures. You need to find an order to take all courses such that every prerequisite is satisfied before the course that requires it. This is exactly what **topological sort** does.

A **topological ordering** of a directed graph is a linear sequence of all its nodes where, for every edge A -> B, node A appears before node B. This only works on **DAGs** (Directed Acyclic Graphs) — if there is a cycle, no valid ordering exists because you would need A before B and B before A simultaneously.

You already encountered topological sort briefly in Phase 19. Now we will master it as a problem-solving pattern using **Kahn's algorithm**, which is BFS-based and intuitive.

### Kahn's Algorithm — The Idea

Think of it like peeling an onion:

```
Step 1: Find all nodes with in-degree 0 (no prerequisites)
        These are safe to take first. Add them to a queue.

Step 2: Remove one node from the queue, add it to the result.
        For each of its neighbors, decrease their in-degree by 1.
        If any neighbor's in-degree drops to 0, add it to the queue.

Step 3: Repeat until the queue is empty.

If result has all nodes → valid topological order.
If result is shorter     → cycle exists (impossible to complete).
```

Here is an ASCII art example:

```
Courses: 0=Intro, 1=Algebra, 2=Programming, 3=DataStructures, 4=Calculus

   0 ──→ 1 ──→ 4
   │           ↑
   └──→ 2 ──→ 3

In-degrees:  0:0  1:1  2:1  3:1  4:2

Round 1: queue=[0]     → take 0, reduce in-degree of 1,2
         in-degrees: 1:0  2:0  3:1  4:2
Round 2: queue=[1,2]   → take 1, reduce 4; take 2, reduce 3
         in-degrees: 3:0  4:1
Round 3: queue=[3]     → take 3, reduce 4
         in-degrees: 4:0
Round 4: queue=[4]     → take 4

Result: [0, 1, 2, 3, 4]  ✓ valid topological order
```

Three classic problems use this pattern:

1. **Course Schedule (LC 207)** — Can you finish all courses? (Is the graph a DAG?)
2. **Course Schedule II (LC 210)** — Return a valid course order. (Produce the topological sort.)
3. **Alien Dictionary (LC 269)** — Given sorted alien words, deduce the character ordering. (Build a graph from constraints, then topologically sort it.)

## Pseudocode

### Kahn's Algorithm (Course Schedule II)

```
FUNCTION findOrder(numCourses, prerequisites)
    adjList ← build adjacency list from prerequisites
    inDegree ← array of size numCourses, all 0

    FOR EACH (course, prereq) IN prerequisites
        ADD course to adjList[prereq]
        inDegree[course] ← inDegree[course] + 1

    queue ← empty queue
    FOR i ← 0 TO numCourses - 1
        IF inDegree[i] = 0
            ENQUEUE i

    order ← empty list

    WHILE queue is not empty
        node ← DEQUEUE
        APPEND node to order

        FOR EACH neighbor IN adjList[node]
            inDegree[neighbor] ← inDegree[neighbor] - 1
            IF inDegree[neighbor] = 0
                ENQUEUE neighbor

    IF length(order) = numCourses
        RETURN order
    ELSE
        RETURN []          // cycle detected — no valid order
```

### Alien Dictionary

```
FUNCTION alienOrder(words)
    // Step 1: build graph from adjacent word pairs
    graph ← empty adjacency list for each unique character
    inDegree ← map from each character to 0

    FOR i ← 0 TO length(words) - 2
        word1 ← words[i]
        word2 ← words[i + 1]
        minLen ← minimum of length(word1), length(word2)

        // Check for invalid input: "abc" before "ab" is impossible
        IF length(word1) > length(word2) AND word1 starts with word2
            RETURN ""

        FOR j ← 0 TO minLen - 1
            IF word1[j] != word2[j]
                ADD edge word1[j] → word2[j]
                inDegree[word2[j]] ← inDegree[word2[j]] + 1
                BREAK               // only first difference matters

    // Step 2: Kahn's algorithm on the character graph
    RETURN topologicalSort(graph, inDegree)
```

## JavaScript Implementation

```javascript
// === Course Schedule II (LC 210) — Kahn's Algorithm ===

function findOrder(numCourses, prerequisites) {
    const adj = Array.from({ length: numCourses }, () => []);
    const inDegree = new Array(numCourses).fill(0);

    for (const [course, prereq] of prerequisites) {
        adj[prereq].push(course);
        inDegree[course]++;
    }

    // Start with all zero-in-degree nodes
    const queue = [];
    for (let i = 0; i < numCourses; i++) {
        if (inDegree[i] === 0) queue.push(i);
    }

    const order = [];
    let head = 0;

    while (head < queue.length) {
        const node = queue[head++];
        order.push(node);

        for (const neighbor of adj[node]) {
            inDegree[neighbor]--;
            if (inDegree[neighbor] === 0) {
                queue.push(neighbor);
            }
        }
    }

    // If we did not process all nodes, there is a cycle
    return order.length === numCourses ? order : [];
}

// === Alien Dictionary (LC 269) ===

function alienOrder(words) {
    // Collect all unique characters
    const chars = new Set();
    for (const word of words) {
        for (const ch of word) chars.add(ch);
    }

    const adj = new Map();
    const inDegree = new Map();
    for (const ch of chars) {
        adj.set(ch, []);
        inDegree.set(ch, 0);
    }

    // Compare adjacent words to extract ordering constraints
    for (let i = 0; i < words.length - 1; i++) {
        const w1 = words[i];
        const w2 = words[i + 1];
        const minLen = Math.min(w1.length, w2.length);

        // Invalid case: "abc" comes before "ab"
        if (w1.length > w2.length && w1.startsWith(w2)) {
            return "";
        }

        for (let j = 0; j < minLen; j++) {
            if (w1[j] !== w2[j]) {
                adj.get(w1[j]).push(w2[j]);
                inDegree.set(w2[j], inDegree.get(w2[j]) + 1);
                break; // only the first difference gives us information
            }
        }
    }

    // Kahn's algorithm
    const queue = [];
    for (const [ch, deg] of inDegree) {
        if (deg === 0) queue.push(ch);
    }

    const result = [];
    let head = 0;

    while (head < queue.length) {
        const ch = queue[head++];
        result.push(ch);

        for (const neighbor of adj.get(ch)) {
            inDegree.set(neighbor, inDegree.get(neighbor) - 1);
            if (inDegree.get(neighbor) === 0) {
                queue.push(neighbor);
            }
        }
    }

    return result.length === chars.size ? result.join("") : "";
}

// --- Tests ---

console.log("Course order:", findOrder(4, [[1,0],[2,0],[3,1],[3,2]]));
console.log("Cycle case:", findOrder(2, [[0,1],[1,0]]));

const alienWords = ["wrt", "wrf", "er", "ett", "rftt"];
console.log("Alien order:", alienOrder(alienWords));

// Expected output:
// Course order: [ 0, 1, 2, 3 ]
// Cycle case: []
// Alien order: wertf
```

## C99 Implementation

```c
#include <stdio.h>
#include <stdbool.h>
#include <string.h>

#define MAXN 2000
#define MAXQ MAXN

/* ===== Course Schedule II — Kahn's Algorithm ===== */

int adj[MAXN][MAXN];
int adjSize[MAXN];
int inDegree[MAXN];

int findOrder(int numCourses, int prereqs[][2], int numPrereqs, int result[]) {
    memset(adjSize, 0, sizeof(adjSize));
    memset(inDegree, 0, sizeof(inDegree));

    for (int i = 0; i < numPrereqs; i++) {
        int course = prereqs[i][0];
        int prereq = prereqs[i][1];
        adj[prereq][adjSize[prereq]++] = course;
        inDegree[course]++;
    }

    int queue[MAXQ];
    int head = 0, tail = 0;

    for (int i = 0; i < numCourses; i++) {
        if (inDegree[i] == 0) {
            queue[tail++] = i;
        }
    }

    int count = 0;

    while (head < tail) {
        int node = queue[head++];
        result[count++] = node;

        for (int i = 0; i < adjSize[node]; i++) {
            int neighbor = adj[node][i];
            inDegree[neighbor]--;
            if (inDegree[neighbor] == 0) {
                queue[tail++] = neighbor;
            }
        }
    }

    return count == numCourses ? count : 0; /* 0 means cycle */
}

/* ===== Alien Dictionary ===== */

#define ALPHA 26

int charAdj[ALPHA][ALPHA];
int charAdjSize[ALPHA];
int charInDegree[ALPHA];
bool charExists[ALPHA];

int alienOrder(const char *words[], int numWords, char result[]) {
    memset(charAdjSize, 0, sizeof(charAdjSize));
    memset(charInDegree, 0, sizeof(charInDegree));
    memset(charExists, false, sizeof(charExists));

    /* Mark all characters that appear */
    int totalChars = 0;
    for (int i = 0; i < numWords; i++) {
        for (int j = 0; words[i][j] != '\0'; j++) {
            int c = words[i][j] - 'a';
            if (!charExists[c]) {
                charExists[c] = true;
                totalChars++;
            }
        }
    }

    /* Compare adjacent words */
    for (int i = 0; i < numWords - 1; i++) {
        const char *w1 = words[i];
        const char *w2 = words[i + 1];
        int len1 = (int)strlen(w1);
        int len2 = (int)strlen(w2);
        int minLen = len1 < len2 ? len1 : len2;

        /* Invalid: longer word is prefix of shorter */
        if (len1 > len2 && strncmp(w1, w2, len2) == 0) {
            result[0] = '\0';
            return 0;
        }

        for (int j = 0; j < minLen; j++) {
            if (w1[j] != w2[j]) {
                int from = w1[j] - 'a';
                int to = w2[j] - 'a';
                charAdj[from][charAdjSize[from]++] = to;
                charInDegree[to]++;
                break;
            }
        }
    }

    /* Kahn's algorithm on character graph */
    int queue[ALPHA];
    int head = 0, tail = 0;

    for (int i = 0; i < ALPHA; i++) {
        if (charExists[i] && charInDegree[i] == 0) {
            queue[tail++] = i;
        }
    }

    int count = 0;
    while (head < tail) {
        int ch = queue[head++];
        result[count++] = (char)('a' + ch);

        for (int i = 0; i < charAdjSize[ch]; i++) {
            int neighbor = charAdj[ch][i];
            charInDegree[neighbor]--;
            if (charInDegree[neighbor] == 0) {
                queue[tail++] = neighbor;
            }
        }
    }

    result[count] = '\0';
    return count == totalChars ? count : 0;
}

int main(void) {
    /* Test: Course Schedule II */
    int prereqs[][2] = {{1,0},{2,0},{3,1},{3,2}};
    int order[MAXN];
    int n = findOrder(4, prereqs, 4, order);

    printf("Course order: ");
    if (n > 0) {
        for (int i = 0; i < n; i++) printf("%d ", order[i]);
    } else {
        printf("(cycle)");
    }
    printf("\n");

    /* Test: Cycle case */
    int prereqs2[][2] = {{0,1},{1,0}};
    int n2 = findOrder(2, prereqs2, 2, order);
    printf("Cycle case: %s\n", n2 > 0 ? "has order" : "(cycle)");

    /* Test: Alien Dictionary */
    const char *alienWords[] = {"wrt", "wrf", "er", "ett", "rftt"};
    char alienResult[ALPHA + 1];
    int an = alienOrder(alienWords, 5, alienResult);
    printf("Alien order: %s\n", an > 0 ? alienResult : "(invalid)");

    return 0;
}

/* Expected output:
 * Course order: 0 1 2 3
 * Cycle case: (cycle)
 * Alien order: wertf
 */
```

## Explanation

### Kahn's Algorithm Step by Step

Let us trace through Course Schedule II with 4 courses and prerequisites `[[1,0],[2,0],[3,1],[3,2]]`:

```
Graph:  0 → 1 → 3
        0 → 2 → 3

In-degrees: 0:0, 1:1, 2:1, 3:2

Start: queue = [0]  (only node with in-degree 0)

Process 0: order = [0]
  Reduce in-degree of 1 → 0, enqueue 1
  Reduce in-degree of 2 → 0, enqueue 2
  queue = [1, 2]

Process 1: order = [0, 1]
  Reduce in-degree of 3 → 1
  queue = [2]

Process 2: order = [0, 1, 2]
  Reduce in-degree of 3 → 0, enqueue 3
  queue = [3]

Process 3: order = [0, 1, 2, 3]
  queue = []

All 4 nodes processed → valid order!
```

The beauty of Kahn's algorithm is that it naturally detects cycles. If there is a cycle, the nodes in the cycle never reach in-degree 0, so they are never enqueued. The result list ends up shorter than the total number of nodes.

### Alien Dictionary

This problem is about building a graph from clues. Each pair of adjacent words in the sorted list gives us one ordering constraint: compare them character by character until you find the first difference. That difference tells you which character comes first in the alien alphabet.

For `["wrt", "wrf"]`: compare `t` vs `f` at position 2 => `t` comes before `f`.
For `["wrf", "er"]`: compare `w` vs `e` at position 0 => `w` comes before `e`.

Once you have all edges, run Kahn's algorithm on the character graph.

### Time and Space Complexity

Kahn's algorithm runs in **O(V + E)** time — we visit every node once and process every edge once. Space is **O(V + E)** for the adjacency list and in-degree array. This is the same complexity as BFS, which makes sense because Kahn's algorithm is fundamentally a BFS.

## Caution

- **Duplicate edges in Alien Dictionary.** If two word pairs give you the same ordering constraint (e.g., `a` before `b` appears twice), you might add the edge twice, inflating the in-degree. Either use a set to track edges or check for duplicates before adding. The implementation above does not deduplicate for simplicity — in practice you should.

- **The prefix trap.** If `"abc"` appears before `"ab"` in the alien dictionary, this is invalid — a longer string cannot come before its own prefix in any ordering. You must check for this explicitly and return an empty result.

- **Multiple valid orderings.** Topological sort does not produce a unique answer. If two nodes both have in-degree 0 at the same time, either can come first. Do not assume your output will match a specific expected order — any valid topological order is correct.

- **Confusing edge direction.** In Course Schedule, the prerequisite `[1, 0]` means "to take course 1, you need course 0 first." The edge goes from 0 to 1 (prereq -> course), not the other way. Getting this backwards will produce wrong results.

## Tips

- **Kahn's vs DFS-based topological sort.** There are two approaches to topological sort. Kahn's (BFS with in-degrees) is usually easier to implement and reason about. The DFS approach (record nodes in reverse finish order) is elegant but trickier to get right. For interviews, Kahn's is the safer choice.

- **Topological sort = dependency resolution.** Anytime you see "order tasks respecting dependencies," "build order," "compilation order," or "prerequisite chain," think topological sort.

- **Cycle = impossible.** If the problem asks "is it possible to complete all tasks?" and you detect a cycle, the answer is no. This is the connection between Course Schedule (LC 207, just detect cycle) and Course Schedule II (LC 210, produce the order).

- **You can use topological sort to find the longest path in a DAG.** Process nodes in topological order, relaxing edges as you go. This is useful for problems like "longest increasing path in a matrix."

## Practice Exercises

1. **Parallel Courses (LC 1136):** Given n courses and prerequisites, find the minimum number of semesters to take all courses if you can take unlimited courses per semester (as long as prerequisites are met). Hint: this is the number of "layers" in Kahn's algorithm — count BFS levels.

2. **Build Order:** Given a list of projects and dependencies (pairs of projects where the second depends on the first), find a valid build order. If no valid order exists, print an error. Implement this from scratch without looking at the Course Schedule solution.

3. **Sequence Reconstruction (LC 444):** Given an original sequence and a list of subsequences, determine if the original sequence is the only shortest supersequence. Hint: build a graph from the subsequences and check if the topological sort produces a unique order (the queue never has more than one element at a time).
