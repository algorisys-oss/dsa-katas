# DSA Tutorial — Progress Tracker

## Platform

### Frontend Setup
- [x] Initialize SolidJS + Vite + TailwindCSS project
- [x] Sidebar navigation (collapsible, phase/tutorial tree)
- [x] Tutorial content renderer (markdown → HTML)
- [x] Theme toggle (light/dark) with persistence
- [x] Hash-based routing

### Code Execution
- [x] Code editor panel (CodeMirror 6, JS + C syntax highlighting)
- [x] JavaScript runner (sandboxed Web Worker)
- [ ] C99 runner (WASM-based TCC compiler)
- [x] Output panel (stdout, stderr)
- [x] Language tab switcher (JS / C99)

### Dynamic Visualizations
- [ ] Canvas visualization panel with step-through controls (play/pause/step/speed)
- [ ] Array visualizer (colored boxes, swap animations, index labels)
- [ ] Linked list visualizer (nodes + arrows)
- [ ] Tree visualizer (node diagrams, level-based layout)
- [ ] Graph visualizer (vertices + edges, adjacency highlighting)
- [ ] DP table visualizer (grid with fill animation)
- [ ] Generic state annotation overlay (variable values, pointers)

### Layout
- [x] Resizable panels (content / visualization / code+output)
- [ ] Responsive design for smaller screens

---

## Tutorials

## Phase 00 — Thinking Like a Programmer
- [x] 01 — What Is an Algorithm
- [x] 02 — Steps, Sequence, and Precision
- [x] 03 — Reading and Writing Pseudocode
- [x] 04 — Variables, Assignment, and State
- [x] 05 — Loops and Conditions in Pseudocode

## Phase 01 — Your First Code
- [x] 01 — Hello World in JavaScript and C99
- [x] 02 — Variables and Types Across Languages
- [x] 03 — Conditionals — If, Else, Switch
- [x] 04 — Loops — For, While, Do-While
- [x] 05 — Functions and Returning Values

## Phase 02 — Arrays and Complexity
- [x] 01 — What Is an Array
- [x] 02 — Traversing and Printing Arrays
- [x] 03 — Inserting and Deleting from Arrays
- [x] 04 — Counting Steps — Introduction to Big-O
- [x] 05 — O(1), O(n), and O(n²) by Example
- [x] 06 — Space Complexity — Memory Matters Too

## Phase 03 — Searching
- [x] 01 — Linear Search
- [x] 02 — Binary Search on Sorted Arrays
- [x] 03 — Binary Search Variants — First, Last, Closest
- [x] 04 — Two Pointer Technique

## Phase 04 — Basic Sorting
- [x] 01 — Why Sorting Matters
- [x] 02 — Bubble Sort
- [x] 03 — Selection Sort
- [x] 04 — Insertion Sort
- [x] 05 — Comparing Simple Sorts — When to Use Which

## Phase 05 — Recursion
- [x] 01 — What Is Recursion — The Call Stack
- [x] 02 — Factorial and Fibonacci
- [x] 03 — Recursion on Arrays — Sum, Max, Reverse
- [x] 04 — Recursion vs Iteration — Tradeoffs
- [x] 05 — Tail Recursion and Stack Overflow

## Phase 06 — Linked Lists
- [x] 01 — Nodes and Pointers — What Is a Linked List
- [x] 02 — Singly Linked List — Insert, Delete, Search
- [x] 03 — Doubly Linked List
- [x] 04 — Circular Linked List
- [x] 05 — Arrays vs Linked Lists — The Real Tradeoffs

## Phase 07 — Stacks and Queues
- [x] 01 — The Stack — LIFO Principle
- [x] 02 — Stack Implementation — Array and Linked List
- [x] 03 — The Queue — FIFO Principle
- [x] 04 — Queue Implementation — Array and Linked List
- [x] 05 — Applications — Balanced Parentheses, BFS Preview

## Phase 08 — Efficient Sorting
- [x] 01 — Divide and Conquer — The Idea
- [x] 02 — Merge Sort
- [x] 03 — Quicksort and Partition
- [x] 04 — Quicksort Pivot Strategies
- [x] 05 — Counting Sort and Radix Sort

## Phase 09 — Hash Tables
- [x] 01 — What Is Hashing — Keys to Indices
- [x] 02 — Hash Functions — Properties and Design
- [x] 03 — Collision Handling — Chaining
- [x] 04 — Collision Handling — Open Addressing
- [x] 05 — Hash Table — Full Implementation and Analysis

## Phase 10 — Trees Foundations
- [x] 01 — What Is a Tree — Terminology and Properties
- [x] 02 — Binary Tree — Node Structure and Construction
- [x] 03 — Tree Traversal — Inorder, Preorder, Postorder
- [x] 04 — Level-Order Traversal (BFS on Trees)
- [x] 05 — Tree Height, Depth, and Size

## Phase 11 — Binary Search Trees
- [x] 01 — The BST Property
- [x] 02 — BST Search and Insert
- [x] 03 — BST Delete — The Three Cases
- [x] 04 — BST Degeneracy — Why Balance Matters

## Phase 12 — Heaps and Priority Queues
- [x] 01 — What Is a Heap — Min-Heap and Max-Heap
- [x] 02 — Heap Operations — Insert and Extract
- [x] 03 — Heapify and Building a Heap in O(n)
- [x] 04 — Heap Sort

## Phase 13 — Balanced Trees
- [x] 01 — Why Balance — From O(n) to O(log n)
- [x] 02 — AVL Trees — Rotations Explained
- [x] 03 — AVL Insert and Rebalance
- [x] 04 — Red-Black Trees — Concepts and Tradeoffs
- [x] 05 — B-Trees — How Databases Stay Fast

## Phase 14 — Graphs Foundations
- [x] 01 — What Is a Graph — Vertices, Edges, Terminology
- [x] 02 — Graph Representation — Adjacency List vs Matrix
- [x] 03 — Breadth-First Search
- [x] 04 — Depth-First Search
- [x] 05 — Cycle Detection in Directed and Undirected Graphs

## Phase 15 — Graphs Shortest Paths
- [x] 01 — Weighted Graphs and the Shortest Path Problem
- [x] 02 — Dijkstra's Algorithm
- [x] 03 — Bellman-Ford Algorithm
- [x] 04 — Shortest Path in Unweighted Graphs — BFS Revisited

## Phase 16 — Graphs Advanced
- [x] 01 — Topological Sort — Kahn's and DFS-Based
- [x] 02 — Union-Find (Disjoint Set Union)
- [x] 03 — Minimum Spanning Tree — Kruskal's Algorithm
- [x] 04 — Minimum Spanning Tree — Prim's Algorithm

## Phase 17 — Backtracking
- [x] 01 — What Is Backtracking — Exhaustive Search with Pruning
- [x] 02 — Generating Permutations and Combinations
- [x] 03 — N-Queens Problem
- [x] 04 — Sudoku Solver

## Phase 18 — Dynamic Programming Introduction
- [x] 01 — Why Dynamic Programming — From Recursion to Memoization
- [x] 02 — Fibonacci — Top-Down vs Bottom-Up
- [x] 03 — Climbing Stairs and Coin Change
- [x] 04 — Longest Increasing Subsequence
- [x] 05 — 0/1 Knapsack Problem

## Phase 19 — Dynamic Programming Intermediate
- [x] 01 — Longest Common Subsequence
- [x] 02 — Edit Distance
- [x] 03 — Matrix Chain Multiplication
- [x] 04 — DP on Grids — Unique Paths and Min Cost Path

## Phase 20 — Greedy Algorithms
- [x] 01 — The Greedy Paradigm — When Local Optimum Equals Global
- [x] 02 — Activity Selection and Interval Scheduling
- [x] 03 — Huffman Coding
- [x] 04 — Fractional Knapsack — Greedy vs DP Knapsack

## Phase 21 — Tries and String Algorithms
- [x] 01 — The Trie — Prefix Tree Structure
- [x] 02 — Trie Insert, Search, and Autocomplete
- [x] 03 — String Matching — Brute Force and KMP
- [x] 04 — Rabin-Karp — Rolling Hash for Pattern Search

## Phase 22 — Advanced Data Structures
- [x] 01 — Segment Tree — Build, Query, Update
- [x] 02 — Lazy Propagation on Segment Trees
- [x] 03 — Fenwick Tree (Binary Indexed Tree)
- [x] 04 — Sparse Table for Range Minimum Queries

## Phase 23 — Algorithm Design Paradigms Review
- [x] 01 — Brute Force, Greedy, DP, Divide-and-Conquer — Choosing the Right Tool
- [x] 02 — Problem Decomposition — Reading a Problem and Picking a Strategy
- [x] 03 — Hybrid Problems — Combining Graph, DP, and Greedy

## Phase 24 — Mastery Capstone Projects
- [x] 01 — Capstone — LRU Cache (Hash Map + Doubly Linked List)
- [x] 02 — Capstone — Shortest Path in a Weighted Grid (Dijkstra + DP)
- [x] 03 — Capstone — Text Autocomplete Engine (Trie + Heap)
- [x] 04 — Capstone — Task Scheduler (Graph + Greedy + Priority Queue)

---

## DSA Patterns

## Phase 25 — Array Scanning Patterns
- [ ] 01 — Prefix Sum — Range Queries in O(1)
- [ ] 02 — Sliding Window — Fixed Size
- [ ] 03 — Sliding Window — Variable Size
- [ ] 04 — Two Pointers — Converging and Partitioning

## Phase 26 — Linked List Patterns
- [ ] 01 — Fast and Slow Pointers — Cycles and Midpoints
- [ ] 02 — In-Place Linked List Reversal
- [ ] 03 — Cyclic Sort — Numbers in Their Home Index

## Phase 27 — Interval and Matrix Patterns
- [ ] 01 — Overlapping Intervals — Merge, Insert, Schedule
- [ ] 02 — Matrix Traversal — Spiral, Rotate, Zeroes
- [ ] 03 — Matrix Search and Flood Fill

## Phase 28 — Binary Search and Stack Patterns
- [ ] 01 — Modified Binary Search — Rotated Arrays
- [ ] 02 — Binary Search on the Answer Space
- [ ] 03 — Monotonic Stack — Next Greater Element
- [ ] 04 — Bitwise XOR — Finding the Odd One Out

## Phase 29 — Heap Patterns
- [ ] 01 — Top K Elements — Heaps and Quickselect
- [ ] 02 — K-Way Merge — Merging Sorted Streams
- [ ] 03 — Two Heaps — Tracking the Running Median

## Phase 30 — Tree Problem Patterns
- [ ] 01 — Level-Order Variants — Zigzag, Right View, Depth
- [ ] 02 — Root-to-Leaf and Path Sum Problems
- [ ] 03 — Tree Construction from Traversals
- [ ] 04 — BST Patterns — Validate, Kth, LCA

## Phase 31 — Graph Problem Patterns
- [ ] 01 — BFS Patterns — Shortest Path and Multi-Source
- [ ] 02 — DFS Patterns — Components, Cycles, Paths
- [ ] 03 — Topological Sort — Dependency Resolution
- [ ] 04 — Union-Find — Dynamic Connectivity

## Phase 32 — Dynamic Programming Patterns
- [ ] 01 — Take or Not Take — 0/1 Choice DP
- [ ] 02 — Infinite Supply — Unbounded Knapsack
- [ ] 03 — Longest Increasing Subsequence and Variants
- [ ] 04 — DP on Strings — Edit Distance, LCS, Palindromes
- [ ] 05 — Stocks, Grids, and State Machine DP

## Phase 33 — Greedy and Data Structure Design
- [ ] 01 — Greedy Scheduling and Resource Allocation
- [ ] 02 — Greedy on Strings and Parentheses
- [ ] 03 — Design — LRU Cache
- [ ] 04 — Design — Combining Simple Structures
