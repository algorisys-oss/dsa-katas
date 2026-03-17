// Extracts or generates visualization data from tutorial metadata.
// Tutorials can embed viz data as a JSON comment: <!-- VIZ: {...} -->
// Or we auto-generate demo visualizations based on the tutorial's phase/id.

/**
 * Extract viz data from tutorial content.
 * Looks for <!-- VIZ: { ... } --> blocks in the markdown.
 * Falls back to auto-generated demo data based on tutorial id.
 * @param {object} tutorial - { id, phase, content, ... }
 * @returns {object|null} - { type, steps } or null if no viz available
 */
export function extractVizData(tutorial) {
  if (!tutorial || !tutorial.content) return null;

  // Try embedded VIZ block first
  const match = tutorial.content.match(/<!--\s*VIZ:\s*([\s\S]*?)-->/);
  if (match) {
    try {
      return JSON.parse(match[1].trim());
    } catch (e) {
      console.warn("Failed to parse VIZ data:", e);
    }
  }

  // Auto-generate demo based on tutorial id
  return generateDemoViz(tutorial);
}

function generateDemoViz(tutorial) {
  const id = tutorial.id || "";

  // Array-based tutorials
  if (id.includes("prefix-sum")) return prefixSumDemo();
  if (id.includes("sliding-window-fixed")) return fixedWindowDemo();
  if (id.includes("sliding-window-variable")) return variableWindowDemo();
  if (id.includes("two-pointer")) return twoPointerDemo();
  if (id.includes("bubble-sort")) return bubbleSortDemo();
  if (id.includes("selection-sort")) return selectionSortDemo();
  if (id.includes("insertion-sort")) return insertionSortDemo();
  if (id.includes("binary-search")) return binarySearchDemo();
  if (id.includes("linear-search")) return linearSearchDemo();
  if (id.includes("cyclic-sort")) return cyclicSortDemo();
  if (id.includes("monotonic-stack")) return monotonicStackDemo();

  // Linked list tutorials
  if (id.includes("fast-and-slow") || id.includes("linked-list-cycle")) return fastSlowDemo();
  if (id.includes("reversal") || id.includes("reverse-linked")) return linkedListReversalDemo();
  if (id.includes("singly-linked") || id.includes("nodes-and-pointers")) return linkedListDemo();

  // Tree tutorials
  if (id.includes("level-order") || id.includes("bfs-on-trees")) return treeBFSDemo();
  if (id.includes("inorder") || id.includes("preorder") || id.includes("traversal")) return treeTraversalDemo();
  if (id.includes("bst")) return bstDemo();
  if (id.includes("root-to-leaf") || id.includes("path-sum")) return treePathDemo();
  if (id.includes("tree-construction")) return treeConstructionDemo();
  if (id.includes("heap") || id.includes("min-heap") || id.includes("max-heap")) return heapDemo();
  if (id.includes("top-k")) return heapDemo();
  if (id.includes("two-heaps")) return twoHeapsDemo();

  // Graph tutorials
  if (id.includes("breadth-first") || id.includes("bfs-pattern")) return graphBFSDemo();
  if (id.includes("depth-first") || id.includes("dfs-pattern")) return graphDFSDemo();
  if (id.includes("topological")) return topoSortDemo();
  if (id.includes("union-find") || id.includes("disjoint")) return unionFindDemo();
  if (id.includes("dijkstra")) return dijkstraDemo();
  if (id.includes("graph") && id.includes("represent")) return graphDemo();

  // DP tutorials
  if (id.includes("fibonacci")) return dpFibDemo();
  if (id.includes("knapsack") || id.includes("take-or-not")) return dpKnapsackDemo();
  if (id.includes("longest-common") || id.includes("dp-on-strings")) return dpLCSDemo();
  if (id.includes("coin-change") || id.includes("infinite-supply")) return dpCoinDemo();
  if (id.includes("longest-increasing") || id.includes("lis")) return dpLISDemo();
  if (id.includes("grid") || id.includes("unique-path") || id.includes("stocks")) return dpGridDemo();

  // Interval tutorials
  if (id.includes("interval") || id.includes("overlapping")) return intervalDemo();

  // Matrix tutorials
  if (id.includes("matrix") || id.includes("spiral") || id.includes("flood")) return matrixDemo();

  // XOR tutorials
  if (id.includes("xor") || id.includes("bitwise")) return xorDemo();

  // What-is-an-array, traversing arrays, etc.
  if (id.includes("array") || id.includes("traversing")) return arrayBasicDemo();

  return null;
}

// ── Demo data generators ──

function arrayBasicDemo() {
  return {
    type: "array",
    steps: [
      { array: [5, 3, 8, 1, 4, 9, 2], message: "An array of 7 elements" },
      { array: [5, 3, 8, 1, 4, 9, 2], highlights: { 0: "active" }, labels: { 0: "i=0" }, message: "Start traversal at index 0" },
      { array: [5, 3, 8, 1, 4, 9, 2], highlights: { 1: "active" }, labels: { 1: "i=1" }, message: "Move to index 1" },
      { array: [5, 3, 8, 1, 4, 9, 2], highlights: { 2: "active" }, labels: { 2: "i=2" }, message: "Move to index 2" },
      { array: [5, 3, 8, 1, 4, 9, 2], highlights: { 3: "active" }, labels: { 3: "i=3" }, message: "Move to index 3" },
      { array: [5, 3, 8, 1, 4, 9, 2], highlights: { 4: "active" }, labels: { 4: "i=4" }, message: "Move to index 4" },
      { array: [5, 3, 8, 1, 4, 9, 2], highlights: { 5: "active" }, labels: { 5: "i=5" }, message: "Move to index 5" },
      { array: [5, 3, 8, 1, 4, 9, 2], highlights: { 6: "active" }, labels: { 6: "i=6" }, message: "Traversal complete!" },
    ],
  };
}

function prefixSumDemo() {
  return {
    type: "array",
    steps: [
      { array: [2, 4, 1, 3, 5], message: "Original array" },
      { array: [2, 4, 1, 3, 5], highlights: { 0: "active" }, message: "prefix[0] = 2" },
      { array: [2, 6, 1, 3, 5], highlights: { 1: "active" }, message: "prefix[1] = 2 + 4 = 6" },
      { array: [2, 6, 7, 3, 5], highlights: { 2: "active" }, message: "prefix[2] = 6 + 1 = 7" },
      { array: [2, 6, 7, 10, 5], highlights: { 3: "active" }, message: "prefix[3] = 7 + 3 = 10" },
      { array: [2, 6, 7, 10, 15], highlights: { 4: "active" }, message: "prefix[4] = 10 + 5 = 15" },
      { array: [2, 6, 7, 10, 15], highlights: { 1: "compare", 3: "compare" }, window: [1, 3], message: "Range sum [1..3] = prefix[3] - prefix[0] = 10 - 2 = 8" },
    ],
  };
}

function fixedWindowDemo() {
  return {
    type: "array",
    steps: [
      { array: [2, 1, 5, 1, 3, 2], message: "Find max sum subarray of size k=3" },
      { array: [2, 1, 5, 1, 3, 2], window: [0, 2], message: "Window [0..2]: sum = 2+1+5 = 8" },
      { array: [2, 1, 5, 1, 3, 2], window: [1, 3], message: "Slide: remove 2, add 1 → sum = 7" },
      { array: [2, 1, 5, 1, 3, 2], window: [2, 4], highlights: { 2: "active", 3: "active", 4: "active" }, message: "Slide: remove 1, add 3 → sum = 9 ★ max!" },
      { array: [2, 1, 5, 1, 3, 2], window: [3, 5], message: "Slide: remove 5, add 2 → sum = 6" },
      { array: [2, 1, 5, 1, 3, 2], window: [2, 4], highlights: { 2: "sorted", 3: "sorted", 4: "sorted" }, message: "Maximum sum = 9 at window [2..4]" },
    ],
  };
}

function variableWindowDemo() {
  const str = ["a", "b", "c", "a", "b", "c", "b", "b"];
  return {
    type: "array",
    steps: [
      { array: str, message: "Longest substring without repeating chars" },
      { array: str, window: [0, 0], pointers: { L: 0, R: 0 }, message: "Window: 'a', length=1" },
      { array: str, window: [0, 1], pointers: { L: 0, R: 1 }, message: "Window: 'ab', length=2" },
      { array: str, window: [0, 2], pointers: { L: 0, R: 2 }, message: "Window: 'abc', length=3" },
      { array: str, window: [0, 3], highlights: { 0: "swap", 3: "swap" }, pointers: { L: 0, R: 3 }, message: "'a' repeats! Shrink left" },
      { array: str, window: [1, 3], pointers: { L: 1, R: 3 }, message: "Window: 'bca', length=3" },
      { array: str, window: [1, 4], highlights: { 1: "swap", 4: "swap" }, pointers: { L: 1, R: 4 }, message: "'b' repeats! Shrink left" },
      { array: str, window: [2, 4], pointers: { L: 2, R: 4 }, message: "Window: 'cab', length=3" },
      { array: str, window: [0, 2], highlights: { 0: "sorted", 1: "sorted", 2: "sorted" }, message: "Max length = 3" },
    ],
  };
}

function twoPointerDemo() {
  return {
    type: "array",
    steps: [
      { array: [1, 3, 5, 7, 9, 11], message: "Two Sum: find pair summing to 10" },
      { array: [1, 3, 5, 7, 9, 11], pointers: { left: 0, right: 5 }, highlights: { 0: "active", 5: "active" }, message: "1 + 11 = 12 > 10, move right←" },
      { array: [1, 3, 5, 7, 9, 11], pointers: { left: 0, right: 4 }, highlights: { 0: "active", 4: "active" }, message: "1 + 9 = 10 = target! Found!" },
      { array: [1, 3, 5, 7, 9, 11], highlights: { 0: "sorted", 4: "sorted" }, message: "Answer: indices [0, 4] → values 1 + 9 = 10" },
    ],
  };
}

function linearSearchDemo() {
  return {
    type: "array",
    steps: [
      { array: [4, 2, 7, 1, 9, 3], message: "Linear search: find 9" },
      { array: [4, 2, 7, 1, 9, 3], highlights: { 0: "compare" }, labels: { 0: "i" }, message: "4 ≠ 9" },
      { array: [4, 2, 7, 1, 9, 3], highlights: { 1: "compare" }, labels: { 1: "i" }, message: "2 ≠ 9" },
      { array: [4, 2, 7, 1, 9, 3], highlights: { 2: "compare" }, labels: { 2: "i" }, message: "7 ≠ 9" },
      { array: [4, 2, 7, 1, 9, 3], highlights: { 3: "compare" }, labels: { 3: "i" }, message: "1 ≠ 9" },
      { array: [4, 2, 7, 1, 9, 3], highlights: { 4: "active" }, labels: { 4: "i" }, message: "9 = 9 → Found at index 4!" },
    ],
  };
}

function binarySearchDemo() {
  return {
    type: "array",
    steps: [
      { array: [2, 5, 8, 12, 16, 23, 38, 56], message: "Binary search: find 23" },
      { array: [2, 5, 8, 12, 16, 23, 38, 56], pointers: { lo: 0, hi: 7, mid: 3 }, highlights: { 3: "compare" }, message: "mid=3: 12 < 23, search right" },
      { array: [2, 5, 8, 12, 16, 23, 38, 56], pointers: { lo: 4, hi: 7, mid: 5 }, highlights: { 5: "active" }, message: "mid=5: 23 = 23 → Found!" },
    ],
  };
}

function bubbleSortDemo() {
  return {
    type: "array",
    steps: [
      { array: [5, 3, 8, 1, 4], message: "Bubble sort: pass 1" },
      { array: [5, 3, 8, 1, 4], highlights: { 0: "compare", 1: "compare" }, message: "Compare 5 and 3" },
      { array: [3, 5, 8, 1, 4], swapping: [0, 1], message: "Swap! 5 > 3" },
      { array: [3, 5, 8, 1, 4], highlights: { 1: "compare", 2: "compare" }, message: "Compare 5 and 8 — no swap" },
      { array: [3, 5, 8, 1, 4], highlights: { 2: "compare", 3: "compare" }, message: "Compare 8 and 1" },
      { array: [3, 5, 1, 8, 4], swapping: [2, 3], message: "Swap! 8 > 1" },
      { array: [3, 5, 1, 8, 4], highlights: { 3: "compare", 4: "compare" }, message: "Compare 8 and 4" },
      { array: [3, 5, 1, 4, 8], swapping: [3, 4], message: "Swap! 8 > 4" },
      { array: [3, 5, 1, 4, 8], sorted: [4], message: "8 is in final position" },
    ],
  };
}

function selectionSortDemo() {
  return {
    type: "array",
    steps: [
      { array: [29, 10, 14, 37, 13], message: "Selection sort" },
      { array: [29, 10, 14, 37, 13], highlights: { 0: "active", 1: "compare", 2: "compare", 3: "compare", 4: "compare" }, message: "Find minimum: 10 at index 1" },
      { array: [10, 29, 14, 37, 13], swapping: [0, 1], sorted: [0], message: "Swap 29 ↔ 10" },
      { array: [10, 29, 14, 37, 13], highlights: { 1: "active", 2: "compare", 3: "compare", 4: "compare" }, sorted: [0], message: "Find minimum: 13 at index 4" },
      { array: [10, 13, 14, 37, 29], swapping: [1, 4], sorted: [0, 1], message: "Swap 29 ↔ 13" },
      { array: [10, 13, 14, 37, 29], sorted: [0, 1, 2], message: "14 already in place" },
      { array: [10, 13, 14, 29, 37], swapping: [3, 4], sorted: [0, 1, 2, 3, 4], message: "Swap 37 ↔ 29. Sorted!" },
    ],
  };
}

function insertionSortDemo() {
  return {
    type: "array",
    steps: [
      { array: [5, 2, 4, 6, 1], message: "Insertion sort" },
      { array: [5, 2, 4, 6, 1], highlights: { 1: "active" }, sorted: [0], message: "Insert 2 into sorted portion" },
      { array: [2, 5, 4, 6, 1], sorted: [0, 1], message: "2 < 5, shift right, insert 2 at [0]" },
      { array: [2, 5, 4, 6, 1], highlights: { 2: "active" }, sorted: [0, 1], message: "Insert 4 into sorted portion" },
      { array: [2, 4, 5, 6, 1], sorted: [0, 1, 2], message: "4 < 5, shift, insert at [1]" },
      { array: [2, 4, 5, 6, 1], highlights: { 3: "active" }, sorted: [0, 1, 2, 3], message: "6 ≥ 5, stays in place" },
      { array: [2, 4, 5, 6, 1], highlights: { 4: "active" }, sorted: [0, 1, 2, 3], message: "Insert 1 into sorted portion" },
      { array: [1, 2, 4, 5, 6], sorted: [0, 1, 2, 3, 4], message: "1 < all, insert at [0]. Sorted!" },
    ],
  };
}

function cyclicSortDemo() {
  return {
    type: "array",
    steps: [
      { array: [3, 1, 5, 4, 2], message: "Cyclic sort: place each number at its home index" },
      { array: [3, 1, 5, 4, 2], highlights: { 0: "active", 2: "compare" }, message: "arr[0]=3, home=2. Swap arr[0]↔arr[2]" },
      { array: [5, 1, 3, 4, 2], swapping: [0, 2], message: "After swap: 5 at [0], 3 at home [2] ✓" },
      { array: [5, 1, 3, 4, 2], highlights: { 0: "active", 4: "compare" }, message: "arr[0]=5, home=4. Swap arr[0]↔arr[4]" },
      { array: [2, 1, 3, 4, 5], swapping: [0, 4], sorted: [2, 3, 4], message: "5 at home [4] ✓, 3 ✓, 4 ✓" },
      { array: [2, 1, 3, 4, 5], highlights: { 0: "active", 1: "compare" }, message: "arr[0]=2, home=1. Swap arr[0]↔arr[1]" },
      { array: [1, 2, 3, 4, 5], sorted: [0, 1, 2, 3, 4], message: "All in place! Sorted in O(n)" },
    ],
  };
}

function monotonicStackDemo() {
  return {
    type: "array",
    steps: [
      { array: [2, 1, 2, 4, 3], message: "Next Greater Element using monotonic stack" },
      { array: [2, 1, 2, 4, 3], highlights: { 0: "active" }, labels: { 0: "→" }, message: "Push 2. Stack: [2]" },
      { array: [2, 1, 2, 4, 3], highlights: { 1: "active" }, labels: { 1: "→" }, message: "1 < 2, push. Stack: [2, 1]" },
      { array: [2, 1, 2, 4, 3], highlights: { 2: "active", 1: "swap" }, message: "2 > 1, pop 1 (NGE=2). Stack: [2, 2]" },
      { array: [2, 1, 2, 4, 3], highlights: { 3: "active", 2: "swap", 0: "swap" }, message: "4 > 2, pop 2 (NGE=4), pop 2 (NGE=4). Stack: [4]" },
      { array: [2, 1, 2, 4, 3], highlights: { 4: "active" }, message: "3 < 4, push. Stack: [4, 3]" },
      { array: [2, 1, 2, 4, 3], highlights: { 3: "sorted", 4: "sorted" }, message: "Done! 4→-1, 3→-1. Result: [4, 2, 4, -1, -1]" },
    ],
  };
}

function linkedListDemo() {
  return {
    type: "linked-list",
    steps: [
      { nodes: [{ value: 1, id: 0 }, { value: 2, id: 1 }, { value: 3, id: 2 }], edges: [[0, 1], [1, 2]], message: "A singly linked list: 1 → 2 → 3 → NULL" },
      { nodes: [{ value: 1, id: 0 }, { value: 2, id: 1 }, { value: 3, id: 2 }], edges: [[0, 1], [1, 2]], highlights: { 0: "active" }, labels: { 0: "head" }, message: "Head points to node 1" },
      { nodes: [{ value: 1, id: 0 }, { value: 2, id: 1 }, { value: 3, id: 2 }], edges: [[0, 1], [1, 2]], highlights: { 1: "active" }, message: "Traverse: move to node 2" },
      { nodes: [{ value: 1, id: 0 }, { value: 2, id: 1 }, { value: 3, id: 2 }], edges: [[0, 1], [1, 2]], highlights: { 2: "active" }, message: "Traverse: move to node 3" },
    ],
  };
}

function fastSlowDemo() {
  return {
    type: "linked-list",
    steps: [
      { nodes: [{ value: 1, id: 0 }, { value: 2, id: 1 }, { value: 3, id: 2 }, { value: 4, id: 3 }, { value: 5, id: 4 }], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 2]], cycle: [4, 2], message: "Linked list with a cycle: 5 → 3" },
      { nodes: [{ value: 1, id: 0 }, { value: 2, id: 1 }, { value: 3, id: 2 }, { value: 4, id: 3 }, { value: 5, id: 4 }], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 2]], cycle: [4, 2], highlights: { 0: "active", 0: "compare" }, labels: { 0: "S,F" }, message: "Both start at head" },
      { nodes: [{ value: 1, id: 0 }, { value: 2, id: 1 }, { value: 3, id: 2 }, { value: 4, id: 3 }, { value: 5, id: 4 }], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 2]], cycle: [4, 2], highlights: { 1: "active", 2: "compare" }, labels: { 1: "slow", 2: "fast" }, message: "Slow→2, Fast→3" },
      { nodes: [{ value: 1, id: 0 }, { value: 2, id: 1 }, { value: 3, id: 2 }, { value: 4, id: 3 }, { value: 5, id: 4 }], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 2]], cycle: [4, 2], highlights: { 2: "active", 4: "compare" }, labels: { 2: "slow", 4: "fast" }, message: "Slow→3, Fast→5" },
      { nodes: [{ value: 1, id: 0 }, { value: 2, id: 1 }, { value: 3, id: 2 }, { value: 4, id: 3 }, { value: 5, id: 4 }], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 2]], cycle: [4, 2], highlights: { 3: "active", 3: "compare" }, labels: { 3: "S=F" }, message: "They meet at node 4! Cycle detected!" },
    ],
  };
}

function linkedListReversalDemo() {
  return {
    type: "linked-list",
    steps: [
      { nodes: [{ value: 1, id: 0 }, { value: 2, id: 1 }, { value: 3, id: 2 }], edges: [[0, 1], [1, 2]], message: "Reverse: 1 → 2 → 3 → NULL" },
      { nodes: [{ value: 1, id: 0 }, { value: 2, id: 1 }, { value: 3, id: 2 }], edges: [[0, 1], [1, 2]], highlights: { 0: "active" }, labels: { 0: "curr" }, message: "prev=NULL, curr=1, next=2" },
      { nodes: [{ value: 1, id: 0 }, { value: 2, id: 1 }, { value: 3, id: 2 }], edges: [[1, 2]], reversed: [1, 0], highlights: { 1: "active" }, labels: { 0: "prev", 1: "curr" }, message: "Flip: 1→NULL. Move forward." },
      { nodes: [{ value: 1, id: 0 }, { value: 2, id: 1 }, { value: 3, id: 2 }], edges: [], reversed: [1, 0, 2, 1], highlights: { 2: "active" }, labels: { 1: "prev", 2: "curr" }, message: "Flip: 2→1. Move forward." },
      { nodes: [{ value: 3, id: 2 }, { value: 2, id: 1 }, { value: 1, id: 0 }], edges: [[2, 1], [1, 0]], highlights: { 2: "active" }, labels: { 2: "head" }, message: "Done! Reversed: 3 → 2 → 1 → NULL" },
    ],
  };
}

function treeBFSDemo() {
  return {
    type: "tree",
    steps: [
      { nodes: [{ value: 1, id: 0 }, { value: 2, id: 1 }, { value: 3, id: 2 }, { value: 4, id: 3 }, { value: 5, id: 4 }, null, { value: 6, id: 5 }], message: "Level-order traversal (BFS)" },
      { nodes: [{ value: 1, id: 0 }, { value: 2, id: 1 }, { value: 3, id: 2 }, { value: 4, id: 3 }, { value: 5, id: 4 }, null, { value: 6, id: 5 }], highlights: { 0: "active" }, message: "Level 0: [1]" },
      { nodes: [{ value: 1, id: 0 }, { value: 2, id: 1 }, { value: 3, id: 2 }, { value: 4, id: 3 }, { value: 5, id: 4 }, null, { value: 6, id: 5 }], highlights: { 0: "visited", 1: "active", 2: "active" }, message: "Level 1: [2, 3]" },
      { nodes: [{ value: 1, id: 0 }, { value: 2, id: 1 }, { value: 3, id: 2 }, { value: 4, id: 3 }, { value: 5, id: 4 }, null, { value: 6, id: 5 }], highlights: { 0: "visited", 1: "visited", 2: "visited", 3: "active", 4: "active", 5: "active" }, message: "Level 2: [4, 5, 6]" },
      { nodes: [{ value: 1, id: 0 }, { value: 2, id: 1 }, { value: 3, id: 2 }, { value: 4, id: 3 }, { value: 5, id: 4 }, null, { value: 6, id: 5 }], highlights: { 0: "visited", 1: "visited", 2: "visited", 3: "visited", 4: "visited", 5: "visited" }, message: "Traversal complete: [1, 2, 3, 4, 5, 6]" },
    ],
  };
}

function treeTraversalDemo() {
  return {
    type: "tree",
    steps: [
      { nodes: [{ value: 4, id: 0 }, { value: 2, id: 1 }, { value: 6, id: 2 }, { value: 1, id: 3 }, { value: 3, id: 4 }, { value: 5, id: 5 }, { value: 7, id: 6 }], message: "Inorder traversal: left → root → right" },
      { nodes: [{ value: 4, id: 0 }, { value: 2, id: 1 }, { value: 6, id: 2 }, { value: 1, id: 3 }, { value: 3, id: 4 }, { value: 5, id: 5 }, { value: 7, id: 6 }], path: [0, 1, 3], highlights: { 3: "active" }, message: "Visit 1 (leftmost)" },
      { nodes: [{ value: 4, id: 0 }, { value: 2, id: 1 }, { value: 6, id: 2 }, { value: 1, id: 3 }, { value: 3, id: 4 }, { value: 5, id: 5 }, { value: 7, id: 6 }], highlights: { 3: "visited", 1: "active" }, message: "Visit 2 (parent)" },
      { nodes: [{ value: 4, id: 0 }, { value: 2, id: 1 }, { value: 6, id: 2 }, { value: 1, id: 3 }, { value: 3, id: 4 }, { value: 5, id: 5 }, { value: 7, id: 6 }], highlights: { 3: "visited", 1: "visited", 4: "active" }, message: "Visit 3 (right child)" },
      { nodes: [{ value: 4, id: 0 }, { value: 2, id: 1 }, { value: 6, id: 2 }, { value: 1, id: 3 }, { value: 3, id: 4 }, { value: 5, id: 5 }, { value: 7, id: 6 }], highlights: { 3: "visited", 1: "visited", 4: "visited", 0: "active" }, message: "Visit 4 (root)" },
      { nodes: [{ value: 4, id: 0 }, { value: 2, id: 1 }, { value: 6, id: 2 }, { value: 1, id: 3 }, { value: 3, id: 4 }, { value: 5, id: 5 }, { value: 7, id: 6 }], highlights: { 3: "visited", 1: "visited", 4: "visited", 0: "visited", 5: "active" }, message: "Visit 5" },
      { nodes: [{ value: 4, id: 0 }, { value: 2, id: 1 }, { value: 6, id: 2 }, { value: 1, id: 3 }, { value: 3, id: 4 }, { value: 5, id: 5 }, { value: 7, id: 6 }], highlights: { 3: "visited", 1: "visited", 4: "visited", 0: "visited", 5: "visited", 2: "active" }, message: "Visit 6" },
      { nodes: [{ value: 4, id: 0 }, { value: 2, id: 1 }, { value: 6, id: 2 }, { value: 1, id: 3 }, { value: 3, id: 4 }, { value: 5, id: 5 }, { value: 7, id: 6 }], highlights: { 0: "visited", 1: "visited", 2: "visited", 3: "visited", 4: "visited", 5: "visited", 6: "active" }, message: "Visit 7. Inorder: [1,2,3,4,5,6,7]" },
    ],
  };
}

function bstDemo() {
  return {
    type: "tree",
    steps: [
      { nodes: [{ value: 8, id: 0 }, { value: 3, id: 1 }, { value: 10, id: 2 }, { value: 1, id: 3 }, { value: 6, id: 4 }, null, { value: 14, id: 5 }], message: "BST Search: find 6" },
      { nodes: [{ value: 8, id: 0 }, { value: 3, id: 1 }, { value: 10, id: 2 }, { value: 1, id: 3 }, { value: 6, id: 4 }, null, { value: 14, id: 5 }], highlights: { 0: "active" }, validRange: { nodeId: 0, min: "-∞", max: "+∞" }, message: "6 < 8, go left" },
      { nodes: [{ value: 8, id: 0 }, { value: 3, id: 1 }, { value: 10, id: 2 }, { value: 1, id: 3 }, { value: 6, id: 4 }, null, { value: 14, id: 5 }], highlights: { 0: "visited", 1: "active" }, path: [0, 1], message: "6 > 3, go right" },
      { nodes: [{ value: 8, id: 0 }, { value: 3, id: 1 }, { value: 10, id: 2 }, { value: 1, id: 3 }, { value: 6, id: 4 }, null, { value: 14, id: 5 }], highlights: { 0: "visited", 1: "visited", 4: "active" }, path: [0, 1, 4], message: "6 = 6, found!" },
    ],
  };
}

function treePathDemo() {
  return {
    type: "tree",
    steps: [
      { nodes: [{ value: 5, id: 0 }, { value: 4, id: 1 }, { value: 8, id: 2 }, { value: 11, id: 3 }, null, { value: 13, id: 4 }, { value: 4, id: 5 }], message: "Path Sum: target = 22" },
      { nodes: [{ value: 5, id: 0 }, { value: 4, id: 1 }, { value: 8, id: 2 }, { value: 11, id: 3 }, null, { value: 13, id: 4 }, { value: 4, id: 5 }], highlights: { 0: "active" }, path: [0], message: "sum = 5" },
      { nodes: [{ value: 5, id: 0 }, { value: 4, id: 1 }, { value: 8, id: 2 }, { value: 11, id: 3 }, null, { value: 13, id: 4 }, { value: 4, id: 5 }], highlights: { 0: "visited", 1: "active" }, path: [0, 1], message: "sum = 5 + 4 = 9" },
      { nodes: [{ value: 5, id: 0 }, { value: 4, id: 1 }, { value: 8, id: 2 }, { value: 11, id: 3 }, null, { value: 13, id: 4 }, { value: 4, id: 5 }], highlights: { 0: "visited", 1: "visited", 3: "active" }, path: [0, 1, 3], message: "sum = 9 + 11 = 20 ≠ 22. Backtrack." },
      { nodes: [{ value: 5, id: 0 }, { value: 4, id: 1 }, { value: 8, id: 2 }, { value: 11, id: 3 }, null, { value: 13, id: 4 }, { value: 4, id: 5 }], highlights: { 0: "visited", 2: "active" }, path: [0, 2], message: "Try right: sum = 5 + 8 = 13" },
      { nodes: [{ value: 5, id: 0 }, { value: 4, id: 1 }, { value: 8, id: 2 }, { value: 11, id: 3 }, null, { value: 13, id: 4 }, { value: 4, id: 5 }], highlights: { 0: "visited", 2: "visited", 5: "active" }, path: [0, 2, 5], message: "sum = 13 + 4 = 17 ≠ 22" },
      { nodes: [{ value: 5, id: 0 }, { value: 4, id: 1 }, { value: 8, id: 2 }, { value: 11, id: 3 }, null, { value: 13, id: 4 }, { value: 4, id: 5 }], highlights: { 0: "visited", 2: "visited", 4: "active" }, path: [0, 2, 4], message: "sum = 13 + 13 = 26 ≠ 22. No path found." },
    ],
  };
}

function treeConstructionDemo() {
  return treeBFSDemo(); // Reuse BFS demo as fallback
}

function heapDemo() {
  return {
    type: "tree",
    steps: [
      { nodes: [{ value: 1, id: 0 }, { value: 3, id: 1 }, { value: 2, id: 2 }, { value: 7, id: 3 }, { value: 5, id: 4 }, { value: 4, id: 5 }, { value: 6, id: 6 }], message: "Min-heap: parent ≤ children" },
      { nodes: [{ value: 1, id: 0 }, { value: 3, id: 1 }, { value: 2, id: 2 }, { value: 7, id: 3 }, { value: 5, id: 4 }, { value: 4, id: 5 }, { value: 6, id: 6 }], highlights: { 0: "active" }, message: "Extract min: remove root (1)" },
      { nodes: [{ value: 6, id: 6 }, { value: 3, id: 1 }, { value: 2, id: 2 }, { value: 7, id: 3 }, { value: 5, id: 4 }, { value: 4, id: 5 }], highlights: { 0: "swap" }, message: "Move last element (6) to root" },
      { nodes: [{ value: 2, id: 2 }, { value: 3, id: 1 }, { value: 6, id: 6 }, { value: 7, id: 3 }, { value: 5, id: 4 }, { value: 4, id: 5 }], highlights: { 0: "active", 2: "compare" }, message: "Heapify down: 6 > 2, swap with right child" },
      { nodes: [{ value: 2, id: 2 }, { value: 3, id: 1 }, { value: 4, id: 5 }, { value: 7, id: 3 }, { value: 5, id: 4 }, { value: 6, id: 6 }], highlights: { 0: "visited", 1: "visited", 2: "visited" }, message: "Heap property restored!" },
    ],
  };
}

function twoHeapsDemo() {
  return heapDemo(); // Reuse heap demo as fallback
}

function graphDemo() {
  return {
    type: "graph",
    steps: [
      { nodes: [{ id: 0, label: "A" }, { id: 1, label: "B" }, { id: 2, label: "C" }, { id: 3, label: "D" }, { id: 4, label: "E" }], edges: [{ from: 0, to: 1 }, { from: 0, to: 2 }, { from: 1, to: 3 }, { from: 2, to: 3 }, { from: 3, to: 4 }], message: "An undirected graph with 5 vertices" },
    ],
  };
}

function graphBFSDemo() {
  return {
    type: "graph",
    steps: [
      { nodes: [{ id: 0, label: "0" }, { id: 1, label: "1" }, { id: 2, label: "2" }, { id: 3, label: "3" }, { id: 4, label: "4" }], edges: [{ from: 0, to: 1 }, { from: 0, to: 2 }, { from: 1, to: 3 }, { from: 2, to: 3 }, { from: 3, to: 4 }], message: "BFS from node 0" },
      { nodes: [{ id: 0, label: "0" }, { id: 1, label: "1" }, { id: 2, label: "2" }, { id: 3, label: "3" }, { id: 4, label: "4" }], edges: [{ from: 0, to: 1 }, { from: 0, to: 2 }, { from: 1, to: 3 }, { from: 2, to: 3 }, { from: 3, to: 4 }], highlights: { 0: "active" }, distances: { 0: 0 }, message: "Start: distance[0] = 0" },
      { nodes: [{ id: 0, label: "0" }, { id: 1, label: "1" }, { id: 2, label: "2" }, { id: 3, label: "3" }, { id: 4, label: "4" }], edges: [{ from: 0, to: 1 }, { from: 0, to: 2 }, { from: 1, to: 3 }, { from: 2, to: 3 }, { from: 3, to: 4 }], highlights: { 0: "visited", 1: "active", 2: "active" }, edgeHighlights: { "0-1": "active", "0-2": "active" }, distances: { 0: 0, 1: 1, 2: 1 }, message: "Level 1: nodes 1, 2" },
      { nodes: [{ id: 0, label: "0" }, { id: 1, label: "1" }, { id: 2, label: "2" }, { id: 3, label: "3" }, { id: 4, label: "4" }], edges: [{ from: 0, to: 1 }, { from: 0, to: 2 }, { from: 1, to: 3 }, { from: 2, to: 3 }, { from: 3, to: 4 }], highlights: { 0: "visited", 1: "visited", 2: "visited", 3: "active" }, edgeHighlights: { "0-1": "active", "0-2": "active", "1-3": "active" }, distances: { 0: 0, 1: 1, 2: 1, 3: 2 }, message: "Level 2: node 3" },
      { nodes: [{ id: 0, label: "0" }, { id: 1, label: "1" }, { id: 2, label: "2" }, { id: 3, label: "3" }, { id: 4, label: "4" }], edges: [{ from: 0, to: 1 }, { from: 0, to: 2 }, { from: 1, to: 3 }, { from: 2, to: 3 }, { from: 3, to: 4 }], highlights: { 0: "visited", 1: "visited", 2: "visited", 3: "visited", 4: "active" }, distances: { 0: 0, 1: 1, 2: 1, 3: 2, 4: 3 }, message: "Level 3: node 4. BFS complete!" },
    ],
  };
}

function graphDFSDemo() {
  return {
    type: "graph",
    steps: [
      { nodes: [{ id: 0, label: "0" }, { id: 1, label: "1" }, { id: 2, label: "2" }, { id: 3, label: "3" }, { id: 4, label: "4" }], edges: [{ from: 0, to: 1 }, { from: 0, to: 2 }, { from: 1, to: 3 }, { from: 2, to: 4 }], message: "DFS from node 0" },
      { nodes: [{ id: 0, label: "0" }, { id: 1, label: "1" }, { id: 2, label: "2" }, { id: 3, label: "3" }, { id: 4, label: "4" }], edges: [{ from: 0, to: 1 }, { from: 0, to: 2 }, { from: 1, to: 3 }, { from: 2, to: 4 }], highlights: { 0: "active" }, message: "Visit 0, push to stack" },
      { nodes: [{ id: 0, label: "0" }, { id: 1, label: "1" }, { id: 2, label: "2" }, { id: 3, label: "3" }, { id: 4, label: "4" }], edges: [{ from: 0, to: 1 }, { from: 0, to: 2 }, { from: 1, to: 3 }, { from: 2, to: 4 }], highlights: { 0: "visited", 1: "active" }, edgeHighlights: { "0-1": "active" }, message: "Go deep: visit 1" },
      { nodes: [{ id: 0, label: "0" }, { id: 1, label: "1" }, { id: 2, label: "2" }, { id: 3, label: "3" }, { id: 4, label: "4" }], edges: [{ from: 0, to: 1 }, { from: 0, to: 2 }, { from: 1, to: 3 }, { from: 2, to: 4 }], highlights: { 0: "visited", 1: "visited", 3: "active" }, edgeHighlights: { "0-1": "active", "1-3": "active" }, message: "Go deeper: visit 3 (leaf)" },
      { nodes: [{ id: 0, label: "0" }, { id: 1, label: "1" }, { id: 2, label: "2" }, { id: 3, label: "3" }, { id: 4, label: "4" }], edges: [{ from: 0, to: 1 }, { from: 0, to: 2 }, { from: 1, to: 3 }, { from: 2, to: 4 }], highlights: { 0: "visited", 1: "visited", 3: "visited", 2: "active" }, edgeHighlights: { "0-2": "active" }, message: "Backtrack to 0, visit 2" },
      { nodes: [{ id: 0, label: "0" }, { id: 1, label: "1" }, { id: 2, label: "2" }, { id: 3, label: "3" }, { id: 4, label: "4" }], edges: [{ from: 0, to: 1 }, { from: 0, to: 2 }, { from: 1, to: 3 }, { from: 2, to: 4 }], highlights: { 0: "visited", 1: "visited", 2: "visited", 3: "visited", 4: "active" }, edgeHighlights: { "0-2": "active", "2-4": "active" }, message: "Visit 4. DFS: [0,1,3,2,4]" },
    ],
  };
}

function topoSortDemo() {
  return {
    type: "graph",
    steps: [
      { nodes: [{ id: 0, label: "A" }, { id: 1, label: "B" }, { id: 2, label: "C" }, { id: 3, label: "D" }], edges: [{ from: 0, to: 1, directed: true }, { from: 0, to: 2, directed: true }, { from: 1, to: 3, directed: true }, { from: 2, to: 3, directed: true }], message: "Topological sort (Kahn's): find build order" },
      { nodes: [{ id: 0, label: "A" }, { id: 1, label: "B" }, { id: 2, label: "C" }, { id: 3, label: "D" }], edges: [{ from: 0, to: 1, directed: true }, { from: 0, to: 2, directed: true }, { from: 1, to: 3, directed: true }, { from: 2, to: 3, directed: true }], highlights: { 0: "active" }, distances: { 0: 0, 1: 1, 2: 1, 3: 2 }, message: "In-degrees: A=0, B=1, C=1, D=2. Start with A" },
      { nodes: [{ id: 0, label: "A" }, { id: 1, label: "B" }, { id: 2, label: "C" }, { id: 3, label: "D" }], edges: [{ from: 0, to: 1, directed: true }, { from: 0, to: 2, directed: true }, { from: 1, to: 3, directed: true }, { from: 2, to: 3, directed: true }], highlights: { 0: "visited", 1: "active", 2: "active" }, distances: { 1: 0, 2: 0, 3: 2 }, message: "Remove A. B,C now in-degree 0" },
      { nodes: [{ id: 0, label: "A" }, { id: 1, label: "B" }, { id: 2, label: "C" }, { id: 3, label: "D" }], edges: [{ from: 0, to: 1, directed: true }, { from: 0, to: 2, directed: true }, { from: 1, to: 3, directed: true }, { from: 2, to: 3, directed: true }], highlights: { 0: "visited", 1: "visited", 2: "visited", 3: "active" }, distances: { 3: 0 }, message: "Remove B,C. D now in-degree 0" },
      { nodes: [{ id: 0, label: "A" }, { id: 1, label: "B" }, { id: 2, label: "C" }, { id: 3, label: "D" }], edges: [{ from: 0, to: 1, directed: true }, { from: 0, to: 2, directed: true }, { from: 1, to: 3, directed: true }, { from: 2, to: 3, directed: true }], highlights: { 0: "visited", 1: "visited", 2: "visited", 3: "visited" }, message: "Order: A → B → C → D" },
    ],
  };
}

function unionFindDemo() {
  return {
    type: "graph",
    steps: [
      { nodes: [{ id: 0, label: "0" }, { id: 1, label: "1" }, { id: 2, label: "2" }, { id: 3, label: "3" }, { id: 4, label: "4" }], edges: [], components: { 0: 0, 1: 1, 2: 2, 3: 3, 4: 4 }, message: "Union-Find: 5 separate components" },
      { nodes: [{ id: 0, label: "0" }, { id: 1, label: "1" }, { id: 2, label: "2" }, { id: 3, label: "3" }, { id: 4, label: "4" }], edges: [{ from: 0, to: 1 }], components: { 0: 0, 1: 0, 2: 2, 3: 3, 4: 4 }, message: "Union(0, 1): 4 components" },
      { nodes: [{ id: 0, label: "0" }, { id: 1, label: "1" }, { id: 2, label: "2" }, { id: 3, label: "3" }, { id: 4, label: "4" }], edges: [{ from: 0, to: 1 }, { from: 2, to: 3 }], components: { 0: 0, 1: 0, 2: 2, 3: 2, 4: 4 }, message: "Union(2, 3): 3 components" },
      { nodes: [{ id: 0, label: "0" }, { id: 1, label: "1" }, { id: 2, label: "2" }, { id: 3, label: "3" }, { id: 4, label: "4" }], edges: [{ from: 0, to: 1 }, { from: 2, to: 3 }, { from: 1, to: 3 }], components: { 0: 0, 1: 0, 2: 0, 3: 0, 4: 4 }, message: "Union(1, 3): merges two groups! 2 components" },
      { nodes: [{ id: 0, label: "0" }, { id: 1, label: "1" }, { id: 2, label: "2" }, { id: 3, label: "3" }, { id: 4, label: "4" }], edges: [{ from: 0, to: 1 }, { from: 2, to: 3 }, { from: 1, to: 3 }, { from: 3, to: 4 }], components: { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0 }, message: "Union(3, 4): all connected! 1 component" },
    ],
  };
}

function dijkstraDemo() {
  return {
    type: "graph",
    steps: [
      { nodes: [{ id: 0, label: "S" }, { id: 1, label: "A" }, { id: 2, label: "B" }, { id: 3, label: "C" }, { id: 4, label: "D" }], edges: [{ from: 0, to: 1, weight: 4 }, { from: 0, to: 2, weight: 1 }, { from: 2, to: 1, weight: 2 }, { from: 1, to: 3, weight: 1 }, { from: 2, to: 4, weight: 5 }, { from: 3, to: 4, weight: 3 }], message: "Dijkstra: shortest paths from S" },
      { nodes: [{ id: 0, label: "S" }, { id: 1, label: "A" }, { id: 2, label: "B" }, { id: 3, label: "C" }, { id: 4, label: "D" }], edges: [{ from: 0, to: 1, weight: 4 }, { from: 0, to: 2, weight: 1 }, { from: 2, to: 1, weight: 2 }, { from: 1, to: 3, weight: 1 }, { from: 2, to: 4, weight: 5 }, { from: 3, to: 4, weight: 3 }], highlights: { 0: "active" }, distances: { 0: 0, 1: "∞", 2: "∞", 3: "∞", 4: "∞" }, message: "Initialize: dist[S]=0, all others ∞" },
      { nodes: [{ id: 0, label: "S" }, { id: 1, label: "A" }, { id: 2, label: "B" }, { id: 3, label: "C" }, { id: 4, label: "D" }], edges: [{ from: 0, to: 1, weight: 4 }, { from: 0, to: 2, weight: 1 }, { from: 2, to: 1, weight: 2 }, { from: 1, to: 3, weight: 1 }, { from: 2, to: 4, weight: 5 }, { from: 3, to: 4, weight: 3 }], highlights: { 0: "visited", 2: "active" }, edgeHighlights: { "0-2": "active" }, distances: { 0: 0, 1: 4, 2: 1, 3: "∞", 4: "∞" }, message: "Process S: dist[A]=4, dist[B]=1. Pick B (min)" },
      { nodes: [{ id: 0, label: "S" }, { id: 1, label: "A" }, { id: 2, label: "B" }, { id: 3, label: "C" }, { id: 4, label: "D" }], edges: [{ from: 0, to: 1, weight: 4 }, { from: 0, to: 2, weight: 1 }, { from: 2, to: 1, weight: 2 }, { from: 1, to: 3, weight: 1 }, { from: 2, to: 4, weight: 5 }, { from: 3, to: 4, weight: 3 }], highlights: { 0: "visited", 2: "visited", 1: "active" }, distances: { 0: 0, 1: 3, 2: 1, 3: "∞", 4: 6 }, message: "Process B: dist[A]=min(4,1+2)=3, dist[D]=6. Pick A" },
      { nodes: [{ id: 0, label: "S" }, { id: 1, label: "A" }, { id: 2, label: "B" }, { id: 3, label: "C" }, { id: 4, label: "D" }], edges: [{ from: 0, to: 1, weight: 4 }, { from: 0, to: 2, weight: 1 }, { from: 2, to: 1, weight: 2 }, { from: 1, to: 3, weight: 1 }, { from: 2, to: 4, weight: 5 }, { from: 3, to: 4, weight: 3 }], highlights: { 0: "visited", 1: "visited", 2: "visited", 3: "active" }, distances: { 0: 0, 1: 3, 2: 1, 3: 4, 4: 6 }, message: "Process A: dist[C]=3+1=4. Pick C" },
      { nodes: [{ id: 0, label: "S" }, { id: 1, label: "A" }, { id: 2, label: "B" }, { id: 3, label: "C" }, { id: 4, label: "D" }], edges: [{ from: 0, to: 1, weight: 4 }, { from: 0, to: 2, weight: 1 }, { from: 2, to: 1, weight: 2 }, { from: 1, to: 3, weight: 1 }, { from: 2, to: 4, weight: 5 }, { from: 3, to: 4, weight: 3 }], highlights: { 0: "visited", 1: "visited", 2: "visited", 3: "visited", 4: "visited" }, distances: { 0: 0, 1: 3, 2: 1, 3: 4, 4: 6 }, message: "Done! Shortest: S=0, A=3, B=1, C=4, D=6" },
    ],
  };
}

function dpFibDemo() {
  return {
    type: "dp-table",
    steps: [
      { rows: 1, cols: 8, values: [["", "", "", "", "", "", "", ""]], colLabels: ["0", "1", "2", "3", "4", "5", "6", "7"], rowLabels: ["fib"], message: "Fibonacci DP table" },
      { rows: 1, cols: 8, values: [[0, "", "", "", "", "", "", ""]], colLabels: ["0", "1", "2", "3", "4", "5", "6", "7"], rowLabels: ["fib"], highlights: { "0-0": "active" }, message: "fib(0) = 0" },
      { rows: 1, cols: 8, values: [[0, 1, "", "", "", "", "", ""]], colLabels: ["0", "1", "2", "3", "4", "5", "6", "7"], rowLabels: ["fib"], highlights: { "0-1": "active" }, message: "fib(1) = 1" },
      { rows: 1, cols: 8, values: [[0, 1, 1, "", "", "", "", ""]], colLabels: ["0", "1", "2", "3", "4", "5", "6", "7"], rowLabels: ["fib"], highlights: { "0-2": "active" }, arrows: [["0-2", "0-0"], ["0-2", "0-1"]], message: "fib(2) = fib(0) + fib(1) = 1" },
      { rows: 1, cols: 8, values: [[0, 1, 1, 2, "", "", "", ""]], colLabels: ["0", "1", "2", "3", "4", "5", "6", "7"], rowLabels: ["fib"], highlights: { "0-3": "active" }, arrows: [["0-3", "0-1"], ["0-3", "0-2"]], message: "fib(3) = fib(1) + fib(2) = 2" },
      { rows: 1, cols: 8, values: [[0, 1, 1, 2, 3, "", "", ""]], colLabels: ["0", "1", "2", "3", "4", "5", "6", "7"], rowLabels: ["fib"], highlights: { "0-4": "active" }, arrows: [["0-4", "0-2"], ["0-4", "0-3"]], message: "fib(4) = fib(2) + fib(3) = 3" },
      { rows: 1, cols: 8, values: [[0, 1, 1, 2, 3, 5, 8, 13]], colLabels: ["0", "1", "2", "3", "4", "5", "6", "7"], rowLabels: ["fib"], highlights: { "0-7": "active" }, message: "fib(7) = 13" },
    ],
  };
}

function dpKnapsackDemo() {
  return {
    type: "dp-table",
    steps: [
      { rows: 4, cols: 5, values: [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]], rowLabels: ["∅", "w=1,v=1", "w=2,v=6", "w=3,v=10"], colLabels: ["0", "1", "2", "3", "4"], message: "0/1 Knapsack: capacity=4" },
      { rows: 4, cols: 5, values: [[0, 0, 0, 0, 0], [0, 1, 1, 1, 1], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]], rowLabels: ["∅", "w=1,v=1", "w=2,v=6", "w=3,v=10"], colLabels: ["0", "1", "2", "3", "4"], highlights: { "1-1": "active", "1-2": "computed", "1-3": "computed", "1-4": "computed" }, message: "Item 1 (w=1, v=1): take it for capacity ≥ 1" },
      { rows: 4, cols: 5, values: [[0, 0, 0, 0, 0], [0, 1, 1, 1, 1], [0, 1, 6, 7, 7], [0, 0, 0, 0, 0]], rowLabels: ["∅", "w=1,v=1", "w=2,v=6", "w=3,v=10"], colLabels: ["0", "1", "2", "3", "4"], highlights: { "2-2": "active", "2-3": "computed", "2-4": "computed" }, message: "Item 2 (w=2, v=6): dp[2][3] = max(1, 6+1) = 7" },
      { rows: 4, cols: 5, values: [[0, 0, 0, 0, 0], [0, 1, 1, 1, 1], [0, 1, 6, 7, 7], [0, 1, 6, 10, 11]], rowLabels: ["∅", "w=1,v=1", "w=2,v=6", "w=3,v=10"], colLabels: ["0", "1", "2", "3", "4"], highlights: { "3-4": "active" }, arrows: [["3-4", "2-1"]], message: "Item 3 (w=3, v=10): dp[3][4] = max(7, 10+1) = 11" },
    ],
  };
}

function dpLCSDemo() {
  return {
    type: "dp-table",
    steps: [
      { rows: 4, cols: 5, values: [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]], rowLabels: ["", "A", "C", "E"], colLabels: ["", "A", "B", "C", "E"], message: "LCS of 'ACE' and 'ABCE'" },
      { rows: 4, cols: 5, values: [[0, 0, 0, 0, 0], [0, 1, 1, 1, 1], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]], rowLabels: ["", "A", "C", "E"], colLabels: ["", "A", "B", "C", "E"], highlights: { "1-1": "active" }, message: "A=A match! dp[1][1] = 1" },
      { rows: 4, cols: 5, values: [[0, 0, 0, 0, 0], [0, 1, 1, 1, 1], [0, 1, 1, 2, 2], [0, 0, 0, 0, 0]], rowLabels: ["", "A", "C", "E"], colLabels: ["", "A", "B", "C", "E"], highlights: { "2-3": "active" }, message: "C=C match! dp[2][3] = dp[1][2] + 1 = 2" },
      { rows: 4, cols: 5, values: [[0, 0, 0, 0, 0], [0, 1, 1, 1, 1], [0, 1, 1, 2, 2], [0, 1, 1, 2, 3]], rowLabels: ["", "A", "C", "E"], colLabels: ["", "A", "B", "C", "E"], highlights: { "3-4": "active" }, message: "E=E match! dp[3][4] = dp[2][3] + 1 = 3. LCS = 'ACE'" },
    ],
  };
}

function dpCoinDemo() {
  return {
    type: "dp-table",
    steps: [
      { rows: 1, cols: 6, values: [[0, "∞", "∞", "∞", "∞", "∞"]], rowLabels: ["min"], colLabels: ["0", "1", "2", "3", "4", "5"], message: "Coin Change: coins=[1,2,5], target=5" },
      { rows: 1, cols: 6, values: [[0, 1, "∞", "∞", "∞", "∞"]], rowLabels: ["min"], colLabels: ["0", "1", "2", "3", "4", "5"], highlights: { "0-1": "active" }, message: "dp[1] = dp[0]+1 = 1 (use coin 1)" },
      { rows: 1, cols: 6, values: [[0, 1, 1, "∞", "∞", "∞"]], rowLabels: ["min"], colLabels: ["0", "1", "2", "3", "4", "5"], highlights: { "0-2": "active" }, message: "dp[2] = min(dp[1]+1, dp[0]+1) = 1 (use coin 2)" },
      { rows: 1, cols: 6, values: [[0, 1, 1, 2, 2, "∞"]], rowLabels: ["min"], colLabels: ["0", "1", "2", "3", "4", "5"], highlights: { "0-3": "computed", "0-4": "computed" }, message: "dp[3]=2, dp[4]=2" },
      { rows: 1, cols: 6, values: [[0, 1, 1, 2, 2, 1]], rowLabels: ["min"], colLabels: ["0", "1", "2", "3", "4", "5"], highlights: { "0-5": "active" }, message: "dp[5] = dp[0]+1 = 1 (use coin 5!) Answer: 1 coin" },
    ],
  };
}

function dpLISDemo() {
  return {
    type: "array",
    steps: [
      { array: [10, 9, 2, 5, 3, 7, 101, 18], message: "LIS: find longest increasing subsequence" },
      { array: [10, 9, 2, 5, 3, 7, 101, 18], highlights: { 2: "active" }, labels: { 2: "start" }, message: "Tails: [2]. LIS length = 1" },
      { array: [10, 9, 2, 5, 3, 7, 101, 18], highlights: { 2: "sorted", 3: "active" }, message: "5 > 2, append. Tails: [2, 5]. Length = 2" },
      { array: [10, 9, 2, 5, 3, 7, 101, 18], highlights: { 2: "sorted", 4: "active" }, message: "3 replaces 5. Tails: [2, 3]. Length = 2" },
      { array: [10, 9, 2, 5, 3, 7, 101, 18], highlights: { 2: "sorted", 4: "sorted", 5: "active" }, message: "7 > 3, append. Tails: [2, 3, 7]. Length = 3" },
      { array: [10, 9, 2, 5, 3, 7, 101, 18], highlights: { 2: "sorted", 4: "sorted", 5: "sorted", 6: "active" }, message: "101 > 7, append. Tails: [2, 3, 7, 101]. Length = 4" },
      { array: [10, 9, 2, 5, 3, 7, 101, 18], highlights: { 2: "sorted", 4: "sorted", 5: "sorted", 7: "active" }, message: "18 replaces 101. Tails: [2, 3, 7, 18]. LIS length = 4" },
    ],
  };
}

function dpGridDemo() {
  return {
    type: "dp-table",
    steps: [
      { rows: 3, cols: 3, values: [[1, 3, 1], [1, 5, 1], [4, 2, 1]], rowLabels: ["0", "1", "2"], colLabels: ["0", "1", "2"], message: "Min Path Sum: top-left to bottom-right" },
      { rows: 3, cols: 3, values: [[1, 4, 5], [2, 7, 6], [6, 8, 7]], rowLabels: ["0", "1", "2"], colLabels: ["0", "1", "2"], highlights: { "0-0": "computed", "0-1": "computed", "0-2": "computed", "1-0": "computed" }, message: "Fill first row and column cumulatively" },
      { rows: 3, cols: 3, values: [[1, 4, 5], [2, 7, 6], [6, 8, 7]], rowLabels: ["0", "1", "2"], colLabels: ["0", "1", "2"], highlights: { "2-2": "active" }, arrows: [["2-2", "1-2"], ["2-2", "2-1"]], message: "dp[2][2] = min(6,8) + 1 = 7. Min path sum = 7" },
    ],
  };
}

function intervalDemo() {
  return {
    type: "array",
    steps: [
      { array: ["[1,3]", "[2,6]", "[8,10]", "[15,18]"], message: "Merge overlapping intervals" },
      { array: ["[1,3]", "[2,6]", "[8,10]", "[15,18]"], highlights: { 0: "active", 1: "compare" }, message: "[1,3] and [2,6] overlap (3 ≥ 2)" },
      { array: ["[1,6]", "[8,10]", "[15,18]"], highlights: { 0: "sorted" }, message: "Merged → [1,6]" },
      { array: ["[1,6]", "[8,10]", "[15,18]"], highlights: { 0: "sorted", 1: "active" }, message: "[1,6] and [8,10] don't overlap (6 < 8)" },
      { array: ["[1,6]", "[8,10]", "[15,18]"], highlights: { 0: "sorted", 1: "sorted", 2: "active" }, message: "[8,10] and [15,18] don't overlap" },
      { array: ["[1,6]", "[8,10]", "[15,18]"], highlights: { 0: "sorted", 1: "sorted", 2: "sorted" }, message: "Result: [[1,6], [8,10], [15,18]]" },
    ],
  };
}

function matrixDemo() {
  return {
    type: "dp-table",
    steps: [
      { rows: 3, cols: 3, values: [[1, 2, 3], [4, 5, 6], [7, 8, 9]], rowLabels: ["0", "1", "2"], colLabels: ["0", "1", "2"], message: "Spiral order traversal" },
      { rows: 3, cols: 3, values: [[1, 2, 3], [4, 5, 6], [7, 8, 9]], rowLabels: ["0", "1", "2"], colLabels: ["0", "1", "2"], highlights: { "0-0": "active", "0-1": "active", "0-2": "active" }, message: "→ Top row: 1, 2, 3" },
      { rows: 3, cols: 3, values: [[1, 2, 3], [4, 5, 6], [7, 8, 9]], rowLabels: ["0", "1", "2"], colLabels: ["0", "1", "2"], highlights: { "0-0": "computed", "0-1": "computed", "0-2": "computed", "1-2": "active", "2-2": "active" }, message: "↓ Right column: 6, 9" },
      { rows: 3, cols: 3, values: [[1, 2, 3], [4, 5, 6], [7, 8, 9]], rowLabels: ["0", "1", "2"], colLabels: ["0", "1", "2"], highlights: { "0-0": "computed", "0-1": "computed", "0-2": "computed", "1-2": "computed", "2-2": "computed", "2-1": "active", "2-0": "active" }, message: "← Bottom row: 8, 7" },
      { rows: 3, cols: 3, values: [[1, 2, 3], [4, 5, 6], [7, 8, 9]], rowLabels: ["0", "1", "2"], colLabels: ["0", "1", "2"], highlights: { "0-0": "computed", "0-1": "computed", "0-2": "computed", "1-2": "computed", "2-2": "computed", "2-1": "computed", "2-0": "computed", "1-0": "active" }, message: "↑ Left column: 4" },
      { rows: 3, cols: 3, values: [[1, 2, 3], [4, 5, 6], [7, 8, 9]], rowLabels: ["0", "1", "2"], colLabels: ["0", "1", "2"], highlights: { "1-1": "active" }, message: "Center: 5. Spiral: [1,2,3,6,9,8,7,4,5]" },
    ],
  };
}

function xorDemo() {
  return {
    type: "array",
    steps: [
      { array: [4, 1, 2, 1, 2], message: "Single Number: find the element that appears once" },
      { array: [4, 1, 2, 1, 2], highlights: { 0: "active" }, labels: { 0: "XOR" }, message: "XOR = 0 ^ 4 = 4 (binary: 100)" },
      { array: [4, 1, 2, 1, 2], highlights: { 1: "active" }, message: "XOR = 4 ^ 1 = 5 (binary: 101)" },
      { array: [4, 1, 2, 1, 2], highlights: { 2: "active" }, message: "XOR = 5 ^ 2 = 7 (binary: 111)" },
      { array: [4, 1, 2, 1, 2], highlights: { 3: "active" }, message: "XOR = 7 ^ 1 = 6 (binary: 110) — 1 cancels!" },
      { array: [4, 1, 2, 1, 2], highlights: { 4: "active" }, message: "XOR = 6 ^ 2 = 4 (binary: 100) — 2 cancels!" },
      { array: [4, 1, 2, 1, 2], highlights: { 0: "sorted" }, message: "Answer: 4. Pairs cancel, unique remains!" },
    ],
  };
}
