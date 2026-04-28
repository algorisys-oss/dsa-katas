# DSA Tutorial — Teaching Philosophy & Rules

## Purpose

A from-first-principles Data Structures and Algorithms curriculum for a 16-year-old learner, progressing from absolute beginner to mastery. Every concept is built on top of what came before — no skipping ahead.

## Target Audience

- Age 16, no prior computer science knowledge assumed
- Comfortable with basic math (arithmetic, simple algebra)
- Motivated but needs encouragement — early wins matter

## Languages

All tutorials (from Phase 01 onward) include parallel implementations in:
- **JavaScript** — interpreted, beginner-friendly, runs in browser/Node.js
- **C99** — compiled, teaches memory and pointers, builds deep understanding

## Mandatory Learning Sequence

Phases MUST be completed in order. Each phase builds on the previous.
Tutorials within a phase MUST be completed in sequence order.

**Do not skip phases. Do not reorder tutorials.**

## Tutorial Format

All tutorials live in `tutorials/phase-XX/NN-kebab-case-title.md`.

### YAML Frontmatter

```yaml
---
id: kebab-case-unique-id
phase: 0
phase_title: Phase Title
sequence: 1
title: Human Readable Title
hints:
  - Hint text for self-guided learners
  - Another hint
---
```

### Required Sections

Every tutorial MUST contain these sections in this order:

1. **## Description** — Plain-language explanation of the concept. Written for a 16-year-old. Use analogies from everyday life. No jargon without explanation.

2. **## Pseudocode** — Language-agnostic pseudocode showing the algorithm or data structure operation. This comes BEFORE any real code. The learner should understand the logic before seeing syntax.

3. **## JavaScript Implementation** — Complete, runnable JavaScript code. Include comments explaining non-obvious lines. Use `console.log` for output.

4. **## C99 Implementation** — Complete, compilable C99 code. Include `#include` directives, `main()` function, and `printf` for output. Explain memory management (malloc/free) when used.

5. **## Explanation** — Step-by-step walkthrough of how the code works and WHY each decision was made. Trace through with a small example.

6. **## Caution** — Common mistakes and misconceptions. What do beginners get wrong? Off-by-one errors, null pointer issues, etc.

7. **## Tips** — Practical advice, debugging strategies, and connections to future topics. "You'll use this again when we learn about..."

8. **## Practice Exercises** — 2-3 exercises of increasing difficulty. The learner should attempt these before moving on.

### Exceptions

- **Phase 00** (Thinking Like a Programmer): No JavaScript or C99 sections. Only Description, Pseudocode, Explanation, Caution, Tips, and Practice Exercises.

## Content Rules

### Writing Style
- Use "you" and "we" — speak directly to the learner
- Explain the WHY, not just the WHAT
- Every new term gets a one-sentence definition on first use
- Use real-world analogies: stacks of plates, queues at a shop, trees as family trees
- Keep paragraphs short — 2-4 sentences max
- Use diagrams in ASCII art when they help (arrays as boxes, trees as node diagrams)

### Code Rules
- All code must be complete and runnable — no snippets that won't compile/execute
- Variable names should be descriptive, not single letters (except loop counters `i`, `j`)
- JavaScript: use `const`/`let` (never `var`), modern syntax, no frameworks
- C99: use standard library only, compile with `gcc -std=c99 -Wall`
- Always show expected output in a comment at the end of the code block

### Pseudocode Rules
- Use plain English with consistent formatting
- Keywords in CAPS: `IF`, `ELSE`, `WHILE`, `FOR`, `RETURN`, `FUNCTION`
- Indent nested blocks
- Use `←` for assignment
- Use `=` for comparison
- Example:
  ```
  FUNCTION linearSearch(array, target)
      FOR i ← 0 TO length(array) - 1
          IF array[i] = target
              RETURN i
      RETURN -1
  ```

### Complexity Analysis
- Introduce Big-O in Phase 02, use it consistently from then on
- Always state time and space complexity for every algorithm
- Show the reasoning — don't just state "O(n)", explain why it's O(n)

## Platform Architecture

### Frontend — SolidJS
- Reuse layout patterns from `rust-katas` and `golang-katas` (sidebar, theme toggle, resizable panels)
- SolidJS + TailwindCSS + Vite
- Hash-based routing for tutorial navigation
- Collapsible sidebar with phase/sequence navigation

### Dynamic Visualizations — HTML5 Canvas
Every algorithm and data structure tutorial includes an interactive canvas visualization:
- **Step-through controls**: Play, Pause, Step Forward, Step Back, Speed slider
- **Visual elements**: Arrays as colored boxes, linked lists as node-arrow chains, trees as node diagrams, graphs as circles-and-edges
- **State highlighting**: Current element, compared elements, swapped elements, visited nodes — all color-coded
- **Annotations**: Show variable values, pointers, and counters alongside the visualization
- Visualizations are defined per-tutorial and rendered in a dedicated canvas panel below the code

### Code Execution — Fully Client-Side
- **JavaScript**: Runs natively in browser via sandboxed `eval` / Web Worker
- **C99**: Compiled and executed via WASM-based C compiler (TCC/emscripten) — no backend needed
- Code editor panel with syntax highlighting (CodeMirror 6)
- Output panel shows stdout, stderr, and return values
- Learner can edit and re-run code directly in the browser

### Layout
```
┌──────────┬────────────────────────────────┐
│ Sidebar  │  Tutorial Content (markdown)   │
│ (phases  │  ┌──────────────────────────┐  │
│  & titles│  │  Canvas Visualization    │  │
│  nav)    │  └──────────────────────────┘  │
│          │  ┌─────────────┬────────────┐  │
│          │  │ Code Editor │  Output    │  │
│          │  │ (JS / C99)  │  Panel     │  │
│          │  └─────────────┴────────────┘  │
└──────────┴────────────────────────────────┘
```

## Curriculum Structure

37 phases, 166 tutorials total. See `todo.md` for the complete checklist.

| Phases | Focus Area |
|--------|-----------|
| 00 | Thinking Like a Programmer |
| 01 | Your First Code |
| 02 | Arrays and Complexity |
| 03 | Strings Foundations |
| 04 | Searching |
| 05 | Bit Manipulation |
| 06 | Math for DSA |
| 07 | Basic Sorting |
| 08 | Recursion |
| 09-10 | Linked Lists, Stacks & Queues |
| 11-12 | Efficient Sorting, Hash Tables |
| 13-16 | Trees (Foundations, BST, Heaps, Balanced) |
| 17-19 | Graphs (Foundations, Shortest Paths, Advanced) |
| 20 | Backtracking |
| 21-22 | Dynamic Programming |
| 23 | Greedy Algorithms |
| 24-25 | Tries, String Algorithms, Advanced Structures |
| 26-27 | Paradigm Review, Capstone Projects |
| 28-36 | Pattern Library (Arrays, Linked Lists, Intervals, Search/Stack, Heaps, Trees, Graphs, DP, Greedy/Design) |
