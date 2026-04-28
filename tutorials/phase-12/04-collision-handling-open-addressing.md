---
id: collision-handling-open-addressing
phase: 12
phase_title: Hash Tables
sequence: 4
title: Collision Handling — Open Addressing
hints:
  - Open addressing stores everything in the table itself — when a collision occurs, you probe other slots until you find an empty one
  - Linear probing is simplest but causes clustering; quadratic probing and double hashing spread entries more evenly
---

## Description

Chaining handles collisions by building linked lists outside the table. **Open addressing** takes the opposite approach: everything lives inside the table array itself. No pointers, no extra memory — just slots.

When a collision occurs, you **probe** — check other slots in a predictable sequence until you find an empty one.

### Linear probing

The simplest probing strategy: if slot `h` is occupied, try `h+1`, then `h+2`, then `h+3`, and so on (wrapping around).

```
Insert "cat" → h("cat") = 3 → slot 3 empty → place at 3
Insert "car" → h("car") = 3 → slot 3 occupied → try 4 → empty → place at 4
Insert "cab" → h("cab") = 3 → slot 3 occupied → try 4 → occupied → try 5 → empty → place at 5
```

```
[0]          [1]          [2]          [3]          [4]          [5]
                                       "cat"        "car"        "cab"
                                       ↑ original   ↑ probe+1    ↑ probe+2
```

### The clustering problem

Linear probing has a flaw: **primary clustering**. Occupied slots clump together, forming long runs. Each new collision makes the cluster longer, which makes future collisions more likely. It's a snowball effect.

```
Before:  [_] [_] [X] [X] [X] [_] [_] [X] [X] [_]
                  ↑ cluster of 3         ↑ cluster of 2

Insert at 2: must probe through entire cluster
After:   [_] [_] [X] [X] [X] [X] [_] [X] [X] [_]
                  ↑ cluster grew to 4!
```

### Quadratic probing

Instead of stepping by 1, 2, 3..., step by 1², 2², 3²... (i.e., 1, 4, 9, 16...). This jumps farther with each probe, breaking up clusters.

```
h("key") = 3, collision:
  Probe 1: (3 + 1²) % size = 4
  Probe 2: (3 + 2²) % size = 7
  Probe 3: (3 + 3²) % size = 12 % size
```

### Double hashing

Use a second hash function to compute the step size. Different keys that collide at the same primary hash will probe in different patterns.

```
h1("key") = 3          (primary hash)
h2("key") = 5          (step size)
Probes: 3, 8, 13, 18... (step by 5 each time)

h1("other") = 3        (same primary hash)
h2("other") = 2        (different step size!)
Probes: 3, 5, 7, 9...  (step by 2 each time)
```

Double hashing gives the best distribution but is slightly more complex.

## Pseudocode

### Linear probing

```
FUNCTION put(table, key, value)
    SET index ← hash(key, tableSize)
    WHILE table[index] IS occupied AND table[index].key ≠ key
        SET index ← (index + 1) MOD tableSize
    SET table[index] ← (key, value, occupied=true)

FUNCTION get(table, key)
    SET index ← hash(key, tableSize)
    WHILE table[index] IS NOT empty
        IF table[index] IS occupied AND table[index].key = key
            RETURN table[index].value
        SET index ← (index + 1) MOD tableSize
    RETURN NOT_FOUND

FUNCTION remove(table, key)
    SET index ← hash(key, tableSize)
    WHILE table[index] IS NOT empty
        IF table[index] IS occupied AND table[index].key = key
            SET table[index].occupied ← false    // mark as DELETED (tombstone)
            RETURN true
        SET index ← (index + 1) MOD tableSize
    RETURN false
```

### The tombstone problem

When you delete an entry from an open-addressing table, you can't just clear the slot. That would break the probe chain for entries that were inserted after the deleted one.

```
Insert "cat" at 3, "car" at 4 (probed from 3)
Delete "cat" → clear slot 3
Search "car" → hash = 3 → slot 3 is empty → "car not found"!  WRONG!
```

Solution: mark deleted slots as **tombstones** (deleted but not empty). Search keeps probing past tombstones. Insert can reuse tombstone slots.

## JavaScript Implementation

```javascript
// open-addressing.js

// Slot states
const EMPTY = 0;
const OCCUPIED = 1;
const DELETED = 2;  // tombstone

class OpenAddressTable {
    constructor(size = 11) {
        this.size = size;
        this.keys = new Array(size).fill(null);
        this.values = new Array(size).fill(null);
        this.states = new Array(size).fill(EMPTY);
        this.count = 0;
    }

    hash(key) {
        let h = 5381;
        for (let i = 0; i < key.length; i++) {
            h = (h * 33 + key.charCodeAt(i)) % this.size;
        }
        return h;
    }

    // Override in subclasses for different probing
    probe(hash, attempt) {
        return (hash + attempt) % this.size;  // linear probing
    }

    put(key, value) {
        if (this.count >= this.size * 0.7) {
            console.log(`  WARNING: load factor ${(this.count / this.size).toFixed(2)} — should resize!`);
        }

        const h = this.hash(key);
        let firstTombstone = -1;

        for (let attempt = 0; attempt < this.size; attempt++) {
            const idx = this.probe(h, attempt);

            if (this.states[idx] === EMPTY) {
                // Use tombstone slot if we found one earlier
                const insertIdx = firstTombstone !== -1 ? firstTombstone : idx;
                this.keys[insertIdx] = key;
                this.values[insertIdx] = value;
                this.states[insertIdx] = OCCUPIED;
                this.count++;
                return insertIdx;
            }

            if (this.states[idx] === DELETED && firstTombstone === -1) {
                firstTombstone = idx;  // remember for possible reuse
            }

            if (this.states[idx] === OCCUPIED && this.keys[idx] === key) {
                this.values[idx] = value;  // update existing
                return idx;
            }
        }
        return -1;  // table full
    }

    get(key) {
        const h = this.hash(key);
        for (let attempt = 0; attempt < this.size; attempt++) {
            const idx = this.probe(h, attempt);
            if (this.states[idx] === EMPTY) return undefined;  // not found
            if (this.states[idx] === OCCUPIED && this.keys[idx] === key) {
                return this.values[idx];
            }
            // DELETED: keep probing
        }
        return undefined;
    }

    remove(key) {
        const h = this.hash(key);
        for (let attempt = 0; attempt < this.size; attempt++) {
            const idx = this.probe(h, attempt);
            if (this.states[idx] === EMPTY) return false;
            if (this.states[idx] === OCCUPIED && this.keys[idx] === key) {
                this.states[idx] = DELETED;  // tombstone
                this.count--;
                return true;
            }
        }
        return false;
    }

    display() {
        for (let i = 0; i < this.size; i++) {
            const state = this.states[i] === EMPTY ? "empty" :
                          this.states[i] === DELETED ? "DELETED" :
                          `"${this.keys[i]}": "${this.values[i]}"`;
            console.log(`  [${i}] ${state}`);
        }
    }
}

// === QUADRATIC PROBING ===

class QuadraticTable extends OpenAddressTable {
    probe(hash, attempt) {
        return (hash + attempt * attempt) % this.size;
    }
}

// === DOUBLE HASHING ===

class DoubleHashTable extends OpenAddressTable {
    hash2(key) {
        // Second hash — must never return 0
        let h = 0;
        for (let i = 0; i < key.length; i++) {
            h = (h * 37 + key.charCodeAt(i));
        }
        return 1 + (h % (this.size - 1));  // 1 to size-1
    }

    probe(hash, attempt) {
        return (hash + attempt * this.hash2(this.currentKey)) % this.size;
    }

    put(key, value) {
        this.currentKey = key;
        return super.put(key, value);
    }

    get(key) {
        this.currentKey = key;
        return super.get(key);
    }

    remove(key) {
        this.currentKey = key;
        return super.remove(key);
    }
}

// === DEMO: LINEAR PROBING ===

console.log("=== Linear Probing ===");
const linear = new OpenAddressTable(11);

const items = [
    ["apple", "fruit"], ["banana", "fruit"], ["cat", "animal"],
    ["dog", "animal"], ["elephant", "animal"], ["fig", "fruit"],
    ["grape", "fruit"],
];

for (const [key, value] of items) {
    const h = linear.hash(key);
    const actual = linear.put(key, value);
    if (h !== actual) {
        console.log(`  put("${key}") → hash=${h}, probed to slot ${actual}`);
    } else {
        console.log(`  put("${key}") → slot ${actual}`);
    }
}

console.log("\nTable:");
linear.display();

// === TOMBSTONE DEMO ===

console.log("\n=== Tombstone demonstration ===");
const tomb = new OpenAddressTable(7);

tomb.put("cat", "animal");    // hash=3
tomb.put("car", "vehicle");   // hash=3, probes to 4
tomb.put("cab", "taxi");      // hash=3, probes to 5

console.log("After inserting cat, car, cab (all hash to same bucket):");
tomb.display();

console.log(`\nget("cab") = "${tomb.get("cab")}"`);

console.log("\nDelete 'car' (middle of probe chain):");
tomb.remove("car");
tomb.display();

console.log(`\nget("cab") still works: "${tomb.get("cab")}"`);
console.log("(Search probes past the DELETED tombstone at slot 4)");

// === PROBING PATTERN COMPARISON ===

console.log("\n=== Probing patterns for hash=3, table size=11 ===");

const linProbe = new OpenAddressTable(11);
const quadProbe = new QuadraticTable(11);

console.log("Linear:    ", Array.from({length: 8}, (_, i) => linProbe.probe(3, i)).join(", "));
console.log("Quadratic: ", Array.from({length: 8}, (_, i) => quadProbe.probe(3, i)).join(", "));

// === CLUSTERING VISUALIZATION ===

console.log("\n=== Clustering: linear vs quadratic (50 entries, table size 67) ===");

function insertAndMeasure(TableClass, size, keys) {
    const ht = new TableClass(size);
    let totalProbes = 0;

    for (const key of keys) {
        const h = ht.hash(key);
        let probes = 0;
        for (let attempt = 0; attempt < size; attempt++) {
            probes++;
            const idx = ht.probe(h, attempt);
            if (ht.states[idx] === EMPTY) break;
        }
        ht.put(key, "v");
        totalProbes += probes;
    }
    return totalProbes;
}

const testKeys = [];
for (let i = 0; i < 50; i++) testKeys.push(`word${i}`);

const linearProbes = insertAndMeasure(OpenAddressTable, 67, testKeys);
const quadProbes = insertAndMeasure(QuadraticTable, 67, testKeys);

console.log(`  Linear probing:    ${linearProbes} total probes for 50 insertions (avg ${(linearProbes/50).toFixed(1)})`);
console.log(`  Quadratic probing: ${quadProbes} total probes for 50 insertions (avg ${(quadProbes/50).toFixed(1)})`);

// === PERFORMANCE COMPARISON ===

console.log("\n=== Performance: linear vs quadratic vs chaining ===");

for (const n of [100, 500, 1000]) {
    const size = Math.ceil(n * 1.5);  // load factor ~0.67

    const linHt = new OpenAddressTable(size);
    const quadHt = new QuadraticTable(size);

    for (let i = 0; i < n; i++) {
        const key = `k${i}`;
        linHt.put(key, i);
        quadHt.put(key, i);
    }

    // Time lookups
    const lookups = [];
    for (let i = 0; i < 10000; i++) lookups.push(`k${Math.floor(Math.random() * n)}`);

    let start = performance.now();
    for (const k of lookups) linHt.get(k);
    const linMs = (performance.now() - start).toFixed(2);

    start = performance.now();
    for (const k of lookups) quadHt.get(k);
    const quadMs = (performance.now() - start).toFixed(2);

    console.log(`  n=${String(n).padStart(4)}: linear=${linMs}ms, quadratic=${quadMs}ms`);
}

// === COMPARISON TABLE ===

console.log("\n=== Open addressing vs Chaining ===");
console.log("Chaining:        extra memory (pointers), handles α > 1, simpler delete");
console.log("Linear probing:  cache-friendly, clustering problem, fast when α < 0.7");
console.log("Quadratic:       less clustering than linear, may not visit all slots");
console.log("Double hashing:  best distribution, two hash computations per probe");

// Expected output:
// Linear probing with probe trails shown
// Tombstone demo showing search past deleted slots
// Probing patterns showing linear vs quadratic sequences
// Clustering comparison showing quadratic uses fewer probes
```

## C99 Implementation

```c
/* open-addressing.c */
/* Compile: gcc -std=c99 -Wall open-addressing.c -o open-addressing */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define KEY_MAX 64
#define VAL_MAX 64

typedef enum { EMPTY, OCCUPIED, DELETED } SlotState;

typedef struct {
    char key[KEY_MAX];
    char value[VAL_MAX];
    SlotState state;
} Slot;

typedef struct {
    Slot *slots;
    int size;
    int count;
} OpenAddressTable;

/* DJB2 hash */
int hash1(const char *key, int size) {
    unsigned long h = 5381;
    for (int i = 0; key[i]; i++) h = h * 33 + (unsigned char)key[i];
    return (int)(h % size);
}

/* Second hash for double hashing — must never return 0 */
int hash2(const char *key, int size) {
    unsigned long h = 0;
    for (int i = 0; key[i]; i++) h = h * 37 + (unsigned char)key[i];
    return 1 + (int)(h % (size - 1));
}

/* Probe functions */
int probeLinear(int h, int attempt, int size) {
    return (h + attempt) % size;
}

int probeQuadratic(int h, int attempt, int size) {
    return (h + attempt * attempt) % size;
}

/* === CREATE / DESTROY === */

OpenAddressTable *createTable(int size) {
    OpenAddressTable *ht = malloc(sizeof(OpenAddressTable));
    ht->size = size;
    ht->count = 0;
    ht->slots = calloc(size, sizeof(Slot));  /* all EMPTY (0) */
    return ht;
}

void destroyTable(OpenAddressTable *ht) {
    free(ht->slots);
    free(ht);
}

/* === PUT (linear probing) === */

int put(OpenAddressTable *ht, const char *key, const char *value) {
    int h = hash1(key, ht->size);
    int firstTombstone = -1;

    for (int attempt = 0; attempt < ht->size; attempt++) {
        int idx = probeLinear(h, attempt, ht->size);

        if (ht->slots[idx].state == EMPTY) {
            int insertIdx = (firstTombstone != -1) ? firstTombstone : idx;
            strncpy(ht->slots[insertIdx].key, key, KEY_MAX - 1);
            ht->slots[insertIdx].key[KEY_MAX - 1] = '\0';
            strncpy(ht->slots[insertIdx].value, value, VAL_MAX - 1);
            ht->slots[insertIdx].value[VAL_MAX - 1] = '\0';
            ht->slots[insertIdx].state = OCCUPIED;
            ht->count++;
            return insertIdx;
        }

        if (ht->slots[idx].state == DELETED && firstTombstone == -1) {
            firstTombstone = idx;
        }

        if (ht->slots[idx].state == OCCUPIED &&
            strcmp(ht->slots[idx].key, key) == 0) {
            strncpy(ht->slots[idx].value, value, VAL_MAX - 1);
            ht->slots[idx].value[VAL_MAX - 1] = '\0';
            return idx;  /* updated */
        }
    }
    return -1;  /* table full */
}

/* === GET === */

const char *get(OpenAddressTable *ht, const char *key) {
    int h = hash1(key, ht->size);

    for (int attempt = 0; attempt < ht->size; attempt++) {
        int idx = probeLinear(h, attempt, ht->size);

        if (ht->slots[idx].state == EMPTY) return NULL;

        if (ht->slots[idx].state == OCCUPIED &&
            strcmp(ht->slots[idx].key, key) == 0) {
            return ht->slots[idx].value;
        }
    }
    return NULL;
}

/* === REMOVE (tombstone) === */

int removeKey(OpenAddressTable *ht, const char *key) {
    int h = hash1(key, ht->size);

    for (int attempt = 0; attempt < ht->size; attempt++) {
        int idx = probeLinear(h, attempt, ht->size);

        if (ht->slots[idx].state == EMPTY) return 0;

        if (ht->slots[idx].state == OCCUPIED &&
            strcmp(ht->slots[idx].key, key) == 0) {
            ht->slots[idx].state = DELETED;
            ht->count--;
            return 1;
        }
    }
    return 0;
}

void display(OpenAddressTable *ht) {
    for (int i = 0; i < ht->size; i++) {
        printf("  [%d] ", i);
        switch (ht->slots[i].state) {
            case EMPTY:    printf("empty\n"); break;
            case DELETED:  printf("DELETED\n"); break;
            case OCCUPIED: printf("\"%s\": \"%s\"\n",
                                  ht->slots[i].key, ht->slots[i].value); break;
        }
    }
}

int main(void) {
    /* === Linear probing demo === */
    printf("=== Linear Probing ===\n");
    OpenAddressTable *ht = createTable(11);

    const char *keys[] = {"apple","banana","cat","dog","elephant","fig","grape"};
    const char *vals[] = {"fruit","fruit","animal","animal","animal","fruit","fruit"};

    for (int i = 0; i < 7; i++) {
        int h = hash1(keys[i], 11);
        int actual = put(ht, keys[i], vals[i]);
        if (h != actual) {
            printf("  put(\"%s\") -> hash=%d, probed to slot %d\n", keys[i], h, actual);
        } else {
            printf("  put(\"%s\") -> slot %d\n", keys[i], actual);
        }
    }

    printf("\nTable:\n");
    display(ht);
    destroyTable(ht);

    /* === Tombstone demo === */
    printf("\n=== Tombstone demonstration ===\n");
    OpenAddressTable *tomb = createTable(7);

    put(tomb, "cat", "animal");
    put(tomb, "car", "vehicle");
    put(tomb, "cab", "taxi");

    printf("After inserting cat, car, cab:\n");
    display(tomb);

    const char *r = get(tomb, "cab");
    printf("\nget(\"cab\") = \"%s\"\n", r ? r : "NOT FOUND");

    printf("\nDelete 'car':\n");
    removeKey(tomb, "car");
    display(tomb);

    r = get(tomb, "cab");
    printf("\nget(\"cab\") still works: \"%s\"\n", r ? r : "NOT FOUND");
    printf("(Search probes past the DELETED tombstone)\n");
    destroyTable(tomb);

    /* === Probing patterns === */
    printf("\n=== Probing patterns for hash=3, table size=11 ===\n");
    printf("Linear:    ");
    for (int i = 0; i < 8; i++) printf("%d ", probeLinear(3, i, 11));
    printf("\nQuadratic: ");
    for (int i = 0; i < 8; i++) printf("%d ", probeQuadratic(3, i, 11));
    printf("\n");

    /* === Clustering comparison === */
    printf("\n=== Clustering: linear vs quadratic (50 entries, table size 67) ===\n");
    int tableSize = 67;
    int nKeys = 50;

    /* Linear probing probe count */
    OpenAddressTable *linHt = createTable(tableSize);
    int linProbes = 0;
    for (int i = 0; i < nKeys; i++) {
        char key[32];
        snprintf(key, sizeof(key), "word%d", i);
        int h = hash1(key, tableSize);
        int probes = 0;
        for (int a = 0; a < tableSize; a++) {
            probes++;
            int idx = probeLinear(h, a, tableSize);
            if (linHt->slots[idx].state == EMPTY) break;
        }
        put(linHt, key, "v");
        linProbes += probes;
    }
    destroyTable(linHt);

    /* Quadratic probing probe count */
    OpenAddressTable *quadHt = createTable(tableSize);
    int quadProbes = 0;
    for (int i = 0; i < nKeys; i++) {
        char key[32];
        snprintf(key, sizeof(key), "word%d", i);
        int h = hash1(key, tableSize);
        int probes = 0;
        for (int a = 0; a < tableSize; a++) {
            probes++;
            int idx = probeQuadratic(h, a, tableSize);
            if (quadHt->slots[idx].state == EMPTY) break;
        }
        /* Manual insert with quadratic */
        int h2 = hash1(key, tableSize);
        for (int a = 0; a < tableSize; a++) {
            int idx = probeQuadratic(h2, a, tableSize);
            if (quadHt->slots[idx].state == EMPTY) {
                strncpy(quadHt->slots[idx].key, key, KEY_MAX - 1);
                quadHt->slots[idx].key[KEY_MAX - 1] = '\0';
                strncpy(quadHt->slots[idx].value, "v", VAL_MAX - 1);
                quadHt->slots[idx].state = OCCUPIED;
                quadHt->count++;
                break;
            }
        }
        quadProbes += probes;
    }
    destroyTable(quadHt);

    printf("  Linear:    %d total probes (avg %.1f)\n",
           linProbes, (double)linProbes / nKeys);
    printf("  Quadratic: %d total probes (avg %.1f)\n",
           quadProbes, (double)quadProbes / nKeys);

    /* === Summary === */
    printf("\n=== Summary ===\n");
    printf("Open addressing: no extra memory, everything in the table\n");
    printf("Linear probing: simple, cache-friendly, but clusters\n");
    printf("Quadratic probing: less clustering, may skip slots\n");
    printf("Double hashing: best distribution, two hash computations\n");
    printf("Tombstones needed for correct deletion\n");
    printf("Keep load factor < 0.7 for good performance\n");

    return 0;
}

/* Expected output:
   Linear probing insertions with probe trails
   Tombstone demo: delete middle, search still finds later entries
   Probing patterns: linear=3,4,5,6... quadratic=3,4,7,1...
   Clustering: quadratic uses fewer probes than linear
*/
```

## Explanation

### Linear probing step by step

Table of size 7, inserting keys that all hash to index 2:

```
put("alpha"):  hash=2, slot 2 empty     → [_][_][α][_][_][_][_]
put("beta"):   hash=2, slot 2 full
               try 3, empty              → [_][_][α][β][_][_][_]
put("gamma"):  hash=2, slot 2 full
               try 3, full; try 4, empty → [_][_][α][β][γ][_][_]
put("delta"):  hash=2, full; 3 full;
               4 full; try 5, empty      → [_][_][α][β][γ][δ][_]
```

Each insertion takes more probes: 1, 2, 3, 4. The cluster at slots 2-5 keeps growing. This is primary clustering.

### Why tombstones are necessary

```
State: [_][_]["cat"]["car"]["cab"][_][_]
                 2      3      4

Delete "car" (slot 3):
Without tombstone:  [_][_]["cat"][_]["cab"][_][_]
  get("cab") → hash=2 → slot 2 "cat" (no) → slot 3 EMPTY → stop → "NOT FOUND"!
  WRONG! "cab" is at slot 4 but we stopped too early.

With tombstone:     [_][_]["cat"][DEL]["cab"][_][_]
  get("cab") → hash=2 → slot 2 "cat" (no) → slot 3 DELETED (skip) → slot 4 "cab" → found!
```

The tombstone says: "Someone used to live here — keep looking." Without it, the probe chain is broken.

### Comparing probing strategies

| Strategy | Probe sequence for h=3 | Clustering | Cache | Guaranteed to visit all slots? |
|----------|----------------------|-----------|-------|-------------------------------|
| Linear | 3, 4, 5, 6, 7, 0, 1, 2 | Primary clustering | Excellent | Yes |
| Quadratic | 3, 4, 7, 1, 8, 6, 7... | Secondary clustering | Good | Only if size is prime |
| Double hash | 3, 3+s, 3+2s, 3+3s... | No clustering | Variable | If s and size are coprime |

**Cache performance** matters a lot in practice. Linear probing accesses consecutive memory addresses, which modern CPUs love (cache lines load ~64 bytes at a time). Quadratic and double hashing jump around, causing more cache misses.

This is why linear probing, despite clustering, is often the fastest strategy in practice — at low load factors.

### Load factor is critical

| Load factor | Avg probes (linear) | Avg probes (double hash) |
|------------|--------------------|-----------------------|
| 0.25 | 1.17 | 1.15 |
| 0.50 | 1.50 | 1.39 |
| 0.75 | 2.50 | 1.85 |
| 0.90 | 5.50 | 2.56 |
| 0.95 | 10.5 | 3.15 |

At α = 0.5, everything is fast. At α = 0.9, linear probing needs 5-6 probes on average. At α = 0.95, it's unusable. This is why open-addressing tables **must** resize well before becoming full.

## Caution

**"Just clear the slot to delete."** This breaks probe chains. Always use tombstones (or rehash the cluster after deletion, which is more complex but avoids tombstone buildup).

**"Quadratic probing visits all slots."** Not always. With table size 12 and starting hash 0, quadratic probing visits: 0, 1, 4, 9, 4, 1, 0... — it cycles without visiting all slots. Use a **prime table size** to guarantee coverage (when the load factor is under 0.5).

**"Open addressing is always better than chaining."** Open addressing wins at low load factors (better cache performance) but degrades sharply above α = 0.7. Chaining handles α > 1 gracefully. Python's `dict` uses open addressing; Java's `HashMap` uses chaining. Both are excellent.

**"Too many tombstones degrade performance."** Correct. If half your table is tombstones, searches must probe past all of them. Periodically rebuild the table (insert all occupied entries into a fresh table) to clear tombstones.

## Tips

- **Python's `dict` uses open addressing** with a custom probing scheme (perturbed linear probing). It maintains α < 2/3 and rebuilds on delete-heavy workloads.
- **Robin Hood hashing** is a modern variant of linear probing where entries "steal" from richer neighbors. It keeps probe lengths more uniform and is cache-friendly. Many modern hash tables use it.
- **For the canvas visualization:** show the probing sequence with arrows bouncing through the array. Color slots as empty (white), occupied (green), tombstone (red). Animate the probe trail during search.
- Next: putting it all together — a complete hash table with dynamic resizing and real-world analysis.

## Practice Exercises

**Exercise 1 — Linear probing trace**
Create a table of size 11. Insert keys `["ant", "bat", "cat", "dog", "eel", "fly", "gnu"]` using linear probing. For each insertion, print the hash value and the number of probes needed. Display the final table. Then delete "cat" and search for "dog" — trace the probe sequence including the tombstone. Implement in both languages.

**Exercise 2 — Quadratic probing implementation**
Implement a hash table with quadratic probing (probe sequence: h, h+1, h+4, h+9, h+16, ...). Use table size 17 (prime). Insert 10 entries that create collisions. Compare the total number of probes against linear probing for the same data. Implement in both languages.

**Exercise 3 — Double hashing**
Implement double hashing with `h1(key) = djb2(key) % size` and `h2(key) = 1 + (fnv1a(key) % (size - 1))`. Insert 30 entries into a table of size 43. Count total probes and compare against linear and quadratic probing. Which gives the fewest probes? Implement in both languages.
