# Data Structures & Algorithms — From First Principles

A comprehensive, from-scratch curriculum that takes you from zero programming knowledge to mastery of data structures and algorithms. Every concept builds on the previous one — no skipping, no hand-waving.

## Who is this for?

A motivated beginner (designed for a 16-year-old) with no prior computer science knowledge. You should be comfortable with basic math (arithmetic, simple algebra).

## How it works

Each tutorial follows a consistent structure:

1. **Description** — Plain-language explanation with real-world analogies
2. **Pseudocode** — Language-agnostic logic before any real code
3. **JavaScript implementation** — Complete, runnable code
4. **C99 implementation** — Complete, compilable code teaching memory management
5. **Explanation** — Step-by-step walkthrough with traced examples
6. **Caution** — Common mistakes and misconceptions
7. **Tips** — Connections to future topics and practical advice
8. **Practice exercises** — 2-3 problems of increasing difficulty

## Curriculum

37 phases, 166 tutorials.

### Foundations (Phases 00–27)

| Phase | Topic | Tutorials |
|-------|-------|-----------|
| 00 | Thinking Like a Programmer | 5 |
| 01 | Your First Code (JS + C99) | 6 |
| 02 | Arrays and Complexity | 6 |
| 03 | Strings Foundations | 4 |
| 04 | Searching | 4 |
| 05 | Bit Manipulation | 4 |
| 06 | Math for DSA | 4 |
| 07 | Basic Sorting | 5 |
| 08 | Recursion | 5 |
| 09 | Linked Lists | 5 |
| 10 | Stacks and Queues | 5 |
| 11 | Efficient Sorting | 5 |
| 12 | Hash Tables | 5 |
| 13 | Trees Foundations | 5 |
| 14 | Binary Search Trees | 4 |
| 15 | Heaps and Priority Queues | 4 |
| 16 | Balanced Trees (AVL, Red-Black, B-Trees) | 5 |
| 17 | Graphs Foundations | 5 |
| 18 | Graphs — Shortest Paths (incl. Floyd-Warshall) | 5 |
| 19 | Graphs — Advanced (incl. Bridges, SCC) | 6 |
| 20 | Backtracking | 4 |
| 21 | Dynamic Programming — Introduction | 5 |
| 22 | Dynamic Programming — Intermediate | 4 |
| 23 | Greedy Algorithms | 4 |
| 24 | Tries and String Algorithms | 4 |
| 25 | Advanced Data Structures | 4 |
| 26 | Algorithm Design Paradigms Review | 3 |
| 27 | Mastery Capstone Projects | 4 |

### DSA Patterns (Phases 28–36)

Pattern-focused tutorials for interview preparation, building on the foundations.

| Phase | Topic | Tutorials |
|-------|-------|-----------|
| 28 | Array Scanning Patterns (Prefix Sum, Sliding Window, Two Pointers) | 4 |
| 29 | Linked List Patterns (Fast/Slow, Reversal, Cyclic Sort) | 3 |
| 30 | Interval and Matrix Patterns | 3 |
| 31 | Binary Search and Stack Patterns (Monotonic Stack, XOR) | 4 |
| 32 | Heap Patterns (Top K, K-Way Merge, Two Heaps) | 3 |
| 33 | Tree Problem Patterns (incl. LCA, Diameter, Morris) | 6 |
| 34 | Graph Problem Patterns (BFS, DFS, Topo Sort, Union-Find) | 4 |
| 35 | Dynamic Programming Patterns (incl. Bitmask DP) | 6 |
| 36 | Greedy and Data Structure Design (LRU Cache, Min Stack) | 4 |

## Interactive Visualizations

Every tutorial includes an interactive canvas visualization with step-through controls:

- **Play / Pause / Step Forward / Step Back / Reset** — Walk through algorithms at your own pace
- **Speed slider** — 0.5x to 3x playback speed
- **5 visualizer types:**
  - **Array** — Colored boxes, swap arrows, sliding windows, pointer labels
  - **Linked List** — Nodes with arrows, cycle detection, reversal animation
  - **Tree** — Level-based layout, path highlighting, BST validation ranges
  - **Graph** — Vertices and edges, BFS/DFS wavefronts, component coloring
  - **DP Table** — Grid cells with dependency arrows and fill animation

## Project structure

```
dsa/
├── README.md
├── LICENSE                # GNU AGPL v3
├── docker-compose.yml     # Piston C99 execution engine
├── todo.md                # Progress tracker (checklist)
├── tutorials/
│   ├── phase-00/          # Thinking Like a Programmer
│   ├── phase-01/          # Your First Code
│   ├── ...
│   └── phase-36/          # Greedy and Data Structure Design
├── scripts/
│   └── build-index.js     # Generate tutorial-index.json
└── frontend/
    └── src/
        ├── components/
        │   ├── viz-panel.jsx      # Visualization canvas + controls
        │   ├── code-panel.jsx     # CodeMirror 6 editor
        │   ├── code-workspace.jsx # Language tabs + runner
        │   ├── output-panel.jsx   # stdout/stderr display
        │   ├── sidebar.jsx        # Phase/tutorial navigation
        │   └── tutorial-content.jsx
        ├── pages/
        │   ├── landing.jsx        # Home page
        │   └── tutorial-browser.jsx # Main layout
        ├── lib/
        │   ├── tutorials.js       # Tutorial fetch & cache
        │   ├── markdown.js        # Custom markdown renderer
        │   ├── c-runner.js        # C99 execution (provider-based)
        │   └── viz/               # Visualization renderers
        │       ├── array-viz.js
        │       ├── linkedlist-viz.js
        │       ├── tree-viz.js
        │       ├── graph-viz.js
        │       ├── dp-viz.js
        │       ├── colors.js      # Theme-aware color palette
        │       ├── draw-utils.js  # Shared drawing primitives
        │       └── viz-data.js    # Auto-generated demo data
        └── state.js               # Global signals (theme, nav, language)
```

## Running the web app

```bash
cd frontend
npm install
npm run dev
```

This starts the SolidJS dev server at `http://localhost:5174`. The app includes a sidebar for navigating phases/tutorials, a markdown renderer, code editor with syntax highlighting, output panel, and interactive visualizations.

To build for production:
```bash
npm run build
npm run preview
```

## Code execution

**JavaScript** runs client-side in a sandboxed Web Worker with a 5-second timeout.

**C99** compiles and runs via [Piston](https://github.com/engineer-man/piston) — a sandboxed code execution engine running real GCC.

### Setting up Piston (Docker)

```bash
# Start Piston + CORS proxy
docker compose up -d

# Install GCC via the Piston API (through the proxy)
curl -X POST http://localhost:2000/api/v2/packages \
  -H 'Content-Type: application/json' \
  -d '{"language":"gcc","version":"10.2.0"}'

# Verify GCC is installed
curl -s http://localhost:2000/api/v2/runtimes
```

This starts two containers:
- **piston** — the code execution engine (internal, no exposed port)
- **piston-proxy** — nginx reverse proxy on port 2000 that adds CORS headers so the browser can reach Piston

The frontend connects to `http://localhost:2000` automatically.

### C99 provider architecture

The runner in `frontend/src/lib/c-runner.js` uses a pluggable provider pattern with endpoint fallback:

```js
const PISTON_ENDPOINTS = [
  "http://localhost:2000/api/v2/execute",   // local Docker (preferred)
  "https://emkc.org/api/v2/piston/execute", // public fallback
];
```

To use your own backend instead, swap the provider:

```js
const provider = customProvider;  // template included in the file
```

## Running code standalone

**JavaScript:**
```bash
# Copy the JavaScript code block into Node.js / browser console
```

**C99:**
```bash
gcc -std=c99 -Wall -o program program.c && ./program
```

## Design principles

- **No skipping.** Phases and tutorials must be completed in order.
- **Pseudocode first.** Understand the logic before touching syntax.
- **Two languages.** JavaScript for accessibility, C99 for depth (pointers, memory, manual management).
- **Why, not just what.** Every algorithm includes the reasoning behind design decisions.
- **Real-world connections.** Hospital ERs for priority queues, libraries for binary search, social networks for graphs.
- **Visual learning.** Every algorithm has an interactive step-through visualization.

## Progress

Track completion in [todo.md](todo.md).

## License

This project is licensed under the [GNU Affero General Public License v3.0](LICENSE) (AGPL-3.0).
