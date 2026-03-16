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

25 phases, 115 tutorials.

| Phase | Topic | Tutorials |
|-------|-------|-----------|
| 00 | Thinking Like a Programmer | 5 |
| 01 | Your First Code (JS + C99) | 5 |
| 02 | Arrays and Complexity | 6 |
| 03 | Searching | 4 |
| 04 | Basic Sorting | 5 |
| 05 | Recursion | 5 |
| 06 | Linked Lists | 5 |
| 07 | Stacks and Queues | 5 |
| 08 | Efficient Sorting | 5 |
| 09 | Hash Tables | 5 |
| 10 | Trees Foundations | 5 |
| 11 | Binary Search Trees | 4 |
| 12 | Heaps and Priority Queues | 4 |
| 13 | Balanced Trees (AVL, Red-Black, B-Trees) | 5 |
| 14 | Graphs Foundations | 5 |
| 15 | Graphs — Shortest Paths | 4 |
| 16 | Graphs — Advanced | 4 |
| 17 | Backtracking | 4 |
| 18 | Dynamic Programming — Introduction | 5 |
| 19 | Dynamic Programming — Intermediate | 4 |
| 20 | Greedy Algorithms | 4 |
| 21 | Tries and String Algorithms | 4 |
| 22 | Advanced Data Structures | 4 |
| 23 | Algorithm Design Paradigms Review | 3 |
| 24 | Mastery Capstone Projects | 4 |

## Project structure

```
dsa/
├── README.md
├── CLAUDE.md              # Teaching philosophy & content rules
├── docker-compose.yml     # Piston C99 execution engine
├── todo.md                # Progress tracker (checklist)
├── tutorials/
│   ├── phase-00/          # Thinking Like a Programmer
│   ├── phase-01/          # Your First Code
│   ├── ...
│   └── phase-24/          # Mastery Capstone Projects
└── frontend/
    └── src/
        ├── components/    # SolidJS UI components
        ├── pages/         # Landing + tutorial browser
        ├── lib/
        │   ├── tutorials.js   # Tutorial fetch & cache
        │   ├── markdown.js    # Custom markdown renderer
        │   └── c-runner.js    # C99 execution (provider-based)
        └── state.js           # Global signals (theme, nav, language)
```

## Running the web app

```bash
cd frontend
npm install
npm run dev
```

This starts the SolidJS dev server at `http://localhost:5173`. The app includes a sidebar for navigating phases/tutorials, a markdown renderer, code editor, and output panel.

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

## Progress

Track completion in [todo.md](todo.md).
