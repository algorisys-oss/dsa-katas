---
id: capstone-task-scheduler
phase: 24
phase_title: Mastery Capstone Projects
sequence: 4
title: Capstone — Task Scheduler (Graph + Greedy + Priority Queue)
hints:
  - Model tasks as a DAG where edges represent dependencies, use topological sort to find a valid execution order, then use a priority queue to greedily schedule the highest-priority ready task first
  - The critical path (longest path in the DAG) determines the minimum completion time with unlimited parallelism — no schedule can do better than the critical path length
---

## Description

You're building a task scheduler for a build system (like `make` or `npm scripts`). Tasks have:
- A **duration** (how long they take)
- **Dependencies** (which tasks must complete first)
- A **priority** (higher priority runs first when multiple tasks are ready)

The scheduler must:
1. Respect dependencies (never start a task before its dependencies finish)
2. Maximize parallelism (run independent tasks simultaneously)
3. Prioritize high-priority tasks when choosing among ready tasks

```
Tasks:
  A (2s, no deps)         D (3s, depends on A, B)
  B (3s, no deps)         E (2s, depends on C)
  C (1s, depends on A)    F (1s, depends on D, E)

Dependency graph:
  A(2) → C(1) → E(2) ─┐
  A(2) → D(3) ─────────→ F(1)
  B(3) → D(3) ─────────┘

Critical path: B→D→F = 3+3+1 = 7 seconds minimum
```

This capstone combines:
- **Graphs** (Phase 14-16) — DAG for dependencies
- **Topological Sort** (Phase 16) — valid execution order
- **Greedy** (Phase 20) — schedule highest-priority ready task
- **Priority Queue / Heap** (Phase 11) — efficiently find next task to run
- **Critical Path Analysis** — longest path in DAG (DP on DAG)

### Real-world applications

- **Build systems:** Make, Gradle, Bazel
- **CI/CD pipelines:** GitHub Actions, Jenkins
- **Project management:** Critical path method (CPM)
- **CPU instruction scheduling:** Out-of-order execution
- **Data pipeline orchestration:** Apache Airflow, dbt

## Pseudocode

```
// --- Task Scheduler ---

STRUCTURE Task:
    id, name, duration, priority
    dependencies ← []       // task IDs that must complete first
    dependents ← []         // task IDs that depend on this task

// --- Topological sort (Kahn's algorithm) ---

FUNCTION topologicalSort(tasks):
    inDegree ← count incoming edges for each task
    queue ← all tasks with inDegree = 0
    order ← []

    WHILE queue not empty:
        task ← DEQUEUE from queue
        APPEND task TO order
        FOR each dependent OF task:
            inDegree[dependent] ← inDegree[dependent] - 1
            IF inDegree[dependent] = 0:
                ENQUEUE dependent

    IF length(order) ≠ length(tasks):
        ERROR "cycle detected!"
    RETURN order


// --- Critical path (longest path in DAG) ---

FUNCTION criticalPath(tasks):
    order ← topologicalSort(tasks)
    earliest ← MAP of task → earliest start time

    FOR each task IN order:
        earliest[task] ← 0
        FOR each dependency OF task:
            earliest[task] ← max(earliest[task],
                                earliest[dependency] + dependency.duration)

    // Critical path length = max(earliest[t] + t.duration) for all t
    RETURN max(earliest[t] + t.duration for all t)


// --- Parallel scheduler simulation ---

FUNCTION schedule(tasks, numWorkers):
    inDegree ← count for each task
    readyQueue ← MAX_HEAP (by priority) of tasks with inDegree = 0
    time ← 0
    completed ← 0
    workers ← [] of size numWorkers   // (finishTime, taskId)
    timeline ← []

    WHILE completed < length(tasks):
        // Free up finished workers
        FOR each worker:
            IF worker.finishTime ≤ time:
                completedTask ← worker.task
                FOR each dependent OF completedTask:
                    inDegree[dependent] -= 1
                    IF inDegree[dependent] = 0:
                        INSERT dependent INTO readyQueue
                FREE worker
                completed++

        // Assign ready tasks to free workers
        WHILE free workers exist AND readyQueue not empty:
            task ← EXTRACT_MAX(readyQueue)
            ASSIGN task to free worker
            worker.finishTime ← time + task.duration
            LOG "time {time}: start {task.name}"

        // Advance time to next completion
        time ← min finishTime among active workers

    RETURN timeline
```

## JavaScript implementation

```javascript
// === Task Scheduler ===

class Task {
    constructor(id, name, duration, priority = 0) {
        this.id = id;
        this.name = name;
        this.duration = duration;
        this.priority = priority;
        this.dependencies = []; // IDs of tasks this depends on
        this.dependents = [];   // IDs of tasks that depend on this
    }
}

// Max-heap by priority (for ready queue)
class MaxPriorityQueue {
    constructor() { this.data = []; }

    push(task) {
        this.data.push(task);
        let i = this.data.length - 1;
        while (i > 0) {
            const p = (i - 1) >> 1;
            if (this.data[p].priority >= this.data[i].priority) break;
            [this.data[p], this.data[i]] = [this.data[i], this.data[p]];
            i = p;
        }
    }

    pop() {
        const top = this.data[0];
        const last = this.data.pop();
        if (this.data.length > 0) {
            this.data[0] = last;
            let i = 0;
            while (true) {
                let s = i, l = 2*i+1, r = 2*i+2;
                if (l < this.data.length && this.data[l].priority > this.data[s].priority) s = l;
                if (r < this.data.length && this.data[r].priority > this.data[s].priority) s = r;
                if (s === i) break;
                [this.data[s], this.data[i]] = [this.data[i], this.data[s]];
                i = s;
            }
        }
        return top;
    }

    get size() { return this.data.length; }
    get isEmpty() { return this.data.length === 0; }
}

class TaskScheduler {
    constructor() {
        this.tasks = new Map(); // id → Task
    }

    addTask(id, name, duration, priority = 0) {
        this.tasks.set(id, new Task(id, name, duration, priority));
    }

    addDependency(taskId, dependsOnId) {
        this.tasks.get(taskId).dependencies.push(dependsOnId);
        this.tasks.get(dependsOnId).dependents.push(taskId);
    }

    // Topological sort (Kahn's algorithm)
    topologicalSort() {
        const inDegree = new Map();
        for (const [id, task] of this.tasks) {
            inDegree.set(id, task.dependencies.length);
        }

        const queue = [];
        for (const [id, deg] of inDegree) {
            if (deg === 0) queue.push(id);
        }

        const order = [];
        while (queue.length > 0) {
            const id = queue.shift();
            order.push(id);
            for (const depId of this.tasks.get(id).dependents) {
                inDegree.set(depId, inDegree.get(depId) - 1);
                if (inDegree.get(depId) === 0) queue.push(depId);
            }
        }

        if (order.length !== this.tasks.size) {
            throw new Error("Cycle detected in task dependencies!");
        }

        return order;
    }

    // Critical path analysis (longest path in DAG)
    criticalPath() {
        const order = this.topologicalSort();
        const earliest = new Map(); // earliest start time

        for (const id of order) {
            const task = this.tasks.get(id);
            let maxPredEnd = 0;
            for (const depId of task.dependencies) {
                const depTask = this.tasks.get(depId);
                maxPredEnd = Math.max(maxPredEnd, earliest.get(depId) + depTask.duration);
            }
            earliest.set(id, maxPredEnd);
        }

        // Find the task that finishes latest
        let criticalLength = 0;
        let criticalEnd = null;
        for (const [id, start] of earliest) {
            const end = start + this.tasks.get(id).duration;
            if (end > criticalLength) {
                criticalLength = end;
                criticalEnd = id;
            }
        }

        // Trace back to find the critical path
        const path = [];
        let current = criticalEnd;
        while (current !== null) {
            path.unshift(current);
            const task = this.tasks.get(current);
            let criticalPred = null;
            let maxEnd = 0;
            for (const depId of task.dependencies) {
                const end = earliest.get(depId) + this.tasks.get(depId).duration;
                if (end > maxEnd) {
                    maxEnd = end;
                    criticalPred = depId;
                }
            }
            current = criticalPred;
        }

        return { length: criticalLength, path, earliest };
    }

    // Simulate parallel execution
    simulate(numWorkers) {
        const inDegree = new Map();
        for (const [id, task] of this.tasks) {
            inDegree.set(id, task.dependencies.length);
        }

        const readyQueue = new MaxPriorityQueue();
        for (const [id, deg] of inDegree) {
            if (deg === 0) readyQueue.push(this.tasks.get(id));
        }

        // Workers: array of { task, finishTime }
        const workers = new Array(numWorkers).fill(null);
        const timeline = []; // { taskId, start, end, worker }
        let time = 0;
        let completed = 0;
        const total = this.tasks.size;

        while (completed < total) {
            // Assign ready tasks to free workers
            for (let w = 0; w < numWorkers; w++) {
                if (workers[w] === null && !readyQueue.isEmpty) {
                    const task = readyQueue.pop();
                    workers[w] = { task, finishTime: time + task.duration };
                    timeline.push({
                        taskId: task.id,
                        name: task.name,
                        start: time,
                        end: time + task.duration,
                        worker: w,
                    });
                }
            }

            // Find earliest finish time
            let nextFinish = Infinity;
            for (const w of workers) {
                if (w !== null && w.finishTime < nextFinish) {
                    nextFinish = w.finishTime;
                }
            }

            // Advance time and complete finished tasks
            time = nextFinish;
            for (let w = 0; w < numWorkers; w++) {
                if (workers[w] !== null && workers[w].finishTime === time) {
                    const doneTask = workers[w].task;
                    workers[w] = null;
                    completed++;

                    // Unlock dependents
                    for (const depId of doneTask.dependents) {
                        inDegree.set(depId, inDegree.get(depId) - 1);
                        if (inDegree.get(depId) === 0) {
                            readyQueue.push(this.tasks.get(depId));
                        }
                    }
                }
            }
        }

        return { timeline, totalTime: time };
    }
}

// === Demonstrations ===

// Demo 1: Build system simulation
console.log("=== Task Scheduler — Build System ===\n");

const scheduler = new TaskScheduler();

scheduler.addTask("A", "Compile Core", 2, 5);
scheduler.addTask("B", "Compile Utils", 3, 3);
scheduler.addTask("C", "Compile UI", 1, 4);
scheduler.addTask("D", "Link Libraries", 3, 5);
scheduler.addTask("E", "Build Assets", 2, 2);
scheduler.addTask("F", "Package", 1, 1);

scheduler.addDependency("C", "A");
scheduler.addDependency("D", "A");
scheduler.addDependency("D", "B");
scheduler.addDependency("E", "C");
scheduler.addDependency("F", "D");
scheduler.addDependency("F", "E");

console.log("Tasks:");
for (const [id, task] of scheduler.tasks) {
    const deps = task.dependencies.length > 0 ? ` (depends on: ${task.dependencies.join(", ")})` : " (no deps)";
    console.log(`  ${id}: ${task.name} (${task.duration}s, priority=${task.priority})${deps}`);
}

// Topological sort
const order = scheduler.topologicalSort();
console.log(`\nTopological order: ${order.join(" → ")}`);

// Critical path
const critical = scheduler.criticalPath();
console.log(`\nCritical path: ${critical.path.join(" → ")}`);
console.log(`Critical path length: ${critical.length}s (minimum possible time)`);

console.log("\nEarliest start times:");
for (const [id, start] of critical.earliest) {
    const task = scheduler.tasks.get(id);
    console.log(`  ${id}: start=${start}s, end=${start + task.duration}s`);
}

// Demo 2: Simulate with different worker counts
console.log("\n=== Parallel Execution ===\n");

for (const numWorkers of [1, 2, 3]) {
    const result = scheduler.simulate(numWorkers);
    console.log(`--- ${numWorkers} worker(s): total time = ${result.totalTime}s ---`);
    for (const entry of result.timeline) {
        console.log(`  [${entry.start}s-${entry.end}s] Worker ${entry.worker}: ${entry.name} (${entry.taskId})`);
    }
    console.log("");
}

// Demo 3: Gantt chart
console.log("=== Gantt Chart (2 workers) ===\n");

const gantt = scheduler.simulate(2);
const maxTime = gantt.totalTime;

console.log("Worker 0: ", end="");
console.log("Worker 1: ");

// Simple text Gantt
for (let w = 0; w < 2; w++) {
    const workerTasks = gantt.timeline.filter(t => t.worker === w);
    let chart = `  W${w}: `;
    let t = 0;
    for (const task of workerTasks) {
        chart += ".".repeat(task.start - t);
        chart += task.taskId.repeat(task.end - task.start);
        t = task.end;
    }
    chart += ".".repeat(maxTime - t);
    console.log(chart + ` (${maxTime}s)`);
}

console.log("       " + Array.from({ length: maxTime }, (_, i) => i).join(""));

// Demo 4: Cycle detection
console.log("\n=== Cycle Detection ===\n");

const badScheduler = new TaskScheduler();
badScheduler.addTask("X", "Task X", 1);
badScheduler.addTask("Y", "Task Y", 1);
badScheduler.addTask("Z", "Task Z", 1);
badScheduler.addDependency("X", "Y");
badScheduler.addDependency("Y", "Z");
badScheduler.addDependency("Z", "X"); // cycle!

try {
    badScheduler.topologicalSort();
    console.log("  No cycle (unexpected!)");
} catch (e) {
    console.log(`  ${e.message}`);
    console.log("  X → Y → Z → X (circular dependency!)");
}

// Demo 5: Architecture summary
console.log("\n=== Architecture Summary ===\n");

console.log("Component        | Data Structure    | Purpose");
console.log("─────────────────+───────────────────+──────────────────────");
console.log("Task graph       | Adjacency list    | Model dependencies");
console.log("Topo sort        | BFS (Kahn's)      | Find valid order");
console.log("Critical path    | DP on DAG         | Min completion time");
console.log("Ready queue      | Max-heap          | Pick highest priority");
console.log("Worker pool      | Array             | Track busy workers");
console.log("Timeline         | List of events    | Record execution");

// Expected output:
// === Task Scheduler — Build System ===
//
// Tasks:
//   A: Compile Core (2s, priority=5) (no deps)
//   B: Compile Utils (3s, priority=3) (no deps)
//   ...
//
// Topological order: A → B → C → D → E → F
// Critical path: B → D → F
// Critical path length: 7s (minimum possible time)
// ...
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdbool.h>

#define MAX_TASKS 20
#define MAX_DEPS 10

typedef struct {
    char id;
    char name[30];
    int duration;
    int priority;
    int deps[MAX_DEPS];
    int num_deps;
    int dependents[MAX_DEPS];
    int num_dependents;
} Task;

typedef struct {
    Task tasks[MAX_TASKS];
    int num_tasks;
} Scheduler;

int find_task(Scheduler *s, char id) {
    for (int i = 0; i < s->num_tasks; i++) {
        if (s->tasks[i].id == id) return i;
    }
    return -1;
}

void add_task(Scheduler *s, char id, const char *name, int dur, int pri) {
    int i = s->num_tasks++;
    s->tasks[i].id = id;
    strcpy(s->tasks[i].name, name);
    s->tasks[i].duration = dur;
    s->tasks[i].priority = pri;
    s->tasks[i].num_deps = 0;
    s->tasks[i].num_dependents = 0;
}

void add_dep(Scheduler *s, char task_id, char dep_id) {
    int ti = find_task(s, task_id);
    int di = find_task(s, dep_id);
    s->tasks[ti].deps[s->tasks[ti].num_deps++] = di;
    s->tasks[di].dependents[s->tasks[di].num_dependents++] = ti;
}

/* Topological sort */
bool topo_sort(Scheduler *s, int order[], int *count) {
    int in_degree[MAX_TASKS] = {0};
    for (int i = 0; i < s->num_tasks; i++) {
        in_degree[i] = s->tasks[i].num_deps;
    }

    int queue[MAX_TASKS], front = 0, back = 0;
    for (int i = 0; i < s->num_tasks; i++) {
        if (in_degree[i] == 0) queue[back++] = i;
    }

    *count = 0;
    while (front < back) {
        int idx = queue[front++];
        order[(*count)++] = idx;
        for (int j = 0; j < s->tasks[idx].num_dependents; j++) {
            int dep = s->tasks[idx].dependents[j];
            if (--in_degree[dep] == 0) queue[back++] = dep;
        }
    }

    return *count == s->num_tasks;
}

/* Critical path */
int critical_path(Scheduler *s, int order[], int count) {
    int earliest[MAX_TASKS] = {0};

    for (int i = 0; i < count; i++) {
        int idx = order[i];
        for (int j = 0; j < s->tasks[idx].num_deps; j++) {
            int dep = s->tasks[idx].deps[j];
            int end = earliest[dep] + s->tasks[dep].duration;
            if (end > earliest[idx]) earliest[idx] = end;
        }
    }

    int max_end = 0;
    for (int i = 0; i < s->num_tasks; i++) {
        int end = earliest[i] + s->tasks[i].duration;
        if (end > max_end) max_end = end;
    }

    printf("Earliest start times:\n");
    for (int i = 0; i < count; i++) {
        int idx = order[i];
        printf("  %c: start=%ds, end=%ds\n", s->tasks[idx].id,
               earliest[idx], earliest[idx] + s->tasks[idx].duration);
    }

    return max_end;
}

int main(void) {
    printf("=== Task Scheduler ===\n\n");

    Scheduler s = {.num_tasks = 0};
    add_task(&s, 'A', "Compile Core", 2, 5);
    add_task(&s, 'B', "Compile Utils", 3, 3);
    add_task(&s, 'C', "Compile UI", 1, 4);
    add_task(&s, 'D', "Link Libraries", 3, 5);
    add_task(&s, 'E', "Build Assets", 2, 2);
    add_task(&s, 'F', "Package", 1, 1);

    add_dep(&s, 'C', 'A');
    add_dep(&s, 'D', 'A');
    add_dep(&s, 'D', 'B');
    add_dep(&s, 'E', 'C');
    add_dep(&s, 'F', 'D');
    add_dep(&s, 'F', 'E');

    printf("Tasks:\n");
    for (int i = 0; i < s.num_tasks; i++) {
        printf("  %c: %s (%ds, pri=%d)\n", s.tasks[i].id,
               s.tasks[i].name, s.tasks[i].duration, s.tasks[i].priority);
    }

    /* Topological sort */
    int order[MAX_TASKS], count;
    if (topo_sort(&s, order, &count)) {
        printf("\nTopological order: ");
        for (int i = 0; i < count; i++) {
            printf("%c%s", s.tasks[order[i]].id, i < count-1 ? " -> " : "\n");
        }

        /* Critical path */
        printf("\n");
        int cp = critical_path(&s, order, count);
        printf("\nCritical path length: %ds\n", cp);
    } else {
        printf("\nCycle detected!\n");
    }

    return 0;
}

/* Expected output:
   === Task Scheduler ===

   Tasks:
     A: Compile Core (2s, pri=5)
     B: Compile Utils (3s, pri=3)
     C: Compile UI (1s, pri=4)
     D: Link Libraries (3s, pri=5)
     E: Build Assets (2s, pri=2)
     F: Package (1s, pri=1)

   Topological order: A -> B -> C -> D -> E -> F

   Earliest start times:
     A: start=0s, end=2s
     B: start=0s, end=3s
     C: start=2s, end=3s
     D: start=3s, end=6s
     E: start=3s, end=5s
     F: start=6s, end=7s

   Critical path length: 7s
*/
```

## Explanation

### How the components combine

```
                    ┌─────────────┐
                    │ Task Graph  │  (Adjacency list)
                    │   (DAG)     │
                    └──────┬──────┘
                           │
              ┌────────────┼────────────┐
              ▼            ▼            ▼
        ┌──────────┐ ┌──────────┐ ┌──────────┐
        │ Topo Sort│ │ Critical │ │ Parallel │
        │ (Kahn's) │ │   Path   │ │Scheduler │
        │          │ │ (DP/DAG) │ │          │
        └──────────┘ └──────────┘ └──────────┘
                                        │
                                  ┌─────┴─────┐
                                  ▼           ▼
                            ┌──────────┐ ┌──────────┐
                            │  Ready   │ │  Worker  │
                            │  Queue   │ │   Pool   │
                            │(Max-Heap)│ │ (Array)  │
                            └──────────┘ └──────────┘
```

### Critical path analysis

The critical path is the **longest path** through the dependency DAG. It determines the minimum total time, even with unlimited workers.

```
Task timelines (unlimited parallelism):

Time:  0  1  2  3  4  5  6  7
A:     ████
B:     ██████
C:           ██
D:              █████████
E:              ██████
F:                       ██

Critical path: B(3) → D(3) → F(1) = 7s
Even with 100 workers, you can't finish faster than 7s.
```

### Effect of worker count

```
1 worker:  A→B→C→D→E→F = 2+3+1+3+2+1 = 12s (sequential)
2 workers: A|B → C|idle → D|E → F = 7s (matches critical path!)
3 workers: Same as 2 — critical path is the bottleneck
```

Adding workers beyond the width of the dependency graph doesn't help.

### Complexity

| Operation | Time | Data Structure |
|-----------|------|---------------|
| Topological sort | O(V + E) | Queue + adjacency list |
| Critical path | O(V + E) | DP on topological order |
| Simulation | O(V log V) | Priority queue for ready tasks |

## Caution

- **Cycle detection is essential.** A cyclic dependency (A needs B, B needs A) makes the schedule impossible. Kahn's algorithm detects this when not all nodes are processed.
- **Priority doesn't affect correctness.** Any topological order produces a valid schedule. Priority only affects which valid schedule you get — it's a heuristic for better performance, not a correctness requirement.
- **Critical path assumes unlimited parallelism.** With limited workers, the actual completion time may exceed the critical path length.

## Tips

- This capstone is the culmination of your DSA journey. It combines graphs (Phase 14-16), topological sort (Phase 16), greedy scheduling (Phase 20), priority queues (Phase 11), and DP on DAGs (Phase 19).
- The critical path method is used in project management (CPM/PERT) to identify which tasks determine the project deadline. Delays on critical path tasks delay the entire project.
- Congratulations — you've completed all 115 tutorials! You now have a solid foundation in data structures and algorithms, from basic arrays to advanced graph algorithms and system design.

## Practice exercises

1. **Slack calculation:** For each task, compute the **slack** (how much it can be delayed without affecting the total time). Tasks with zero slack are on the critical path. Implement this using latest-start-time analysis.

2. **Resource constraints:** Modify the scheduler so each task requires a specific resource type (e.g., CPU, GPU, network). Workers are typed — a CPU task can only run on a CPU worker. How does this change the scheduling?

3. **Dynamic priority:** Tasks that have been waiting longer get priority boosts (aging). Implement a scheduler where priority increases by 1 for every time unit a ready task waits. How does this prevent starvation?
