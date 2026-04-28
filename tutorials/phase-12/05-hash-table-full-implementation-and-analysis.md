---
id: hash-table-full-implementation
phase: 12
phase_title: Hash Tables
sequence: 5
title: Hash Table — Full Implementation and Analysis
hints:
  - A production hash table needs dynamic resizing — when load factor exceeds ~0.75, double the table size and rehash all entries
  - This tutorial ties everything together — hash function, collision handling, resizing, and amortized O(1) analysis
---

## Description

We've learned the pieces: hash functions, chaining, and open addressing. Now let's build a complete, practical hash table that handles everything — dynamic resizing, proper memory management, and real-world edge cases.

### Dynamic resizing

A fixed-size table is useless in practice. As entries grow, the load factor increases, and performance degrades. The solution: **double the table size** when the load factor exceeds a threshold (typically 0.75), and **rehash** every entry into the new table.

```
Before resize (α = 0.8, size = 5, entries = 4):
[0] "cat" → [1] "dog" → [2] empty → [3] "fox" → [4] "ant"

After resize (α = 0.4, size = 11, entries = 4):
[0] empty → [1] "ant" → [2] empty → ... → [5] "cat" → ... → [8] "dog" → ... → [10] "fox"
```

All entries get new positions because the hash depends on table size (`hash % newSize`).

### Amortized O(1)

Resizing takes O(n) — you rehash every entry. But it happens rarely. After doubling, you can insert n more entries before the next resize. Spread the O(n) resize cost over those n insertions, and each insertion costs O(1) **amortized**.

This is the same idea as dynamic arrays (like `ArrayList` or JavaScript's `Array.push`) — occasional expensive operations, but cheap on average.

### Shrinking

When many entries are deleted, the table wastes memory. Some implementations **shrink** the table (halve the size) when the load factor drops below ~0.25. This keeps memory usage proportional to the number of entries.

## Pseudocode

```
FUNCTION createHashMap(initialCapacity)
    SET table ← new array of initialCapacity linked lists
    SET size ← 0
    SET capacity ← initialCapacity
    SET loadThreshold ← 0.75

FUNCTION put(map, key, value)
    IF size / capacity ≥ loadThreshold
        CALL resize(map, capacity * 2)
    SET index ← hash(key) MOD capacity
    // Search chain for existing key
    SET node ← table[index].head
    WHILE node IS NOT null
        IF node.key = key
            SET node.value ← value
            RETURN
        SET node ← node.next
    // Insert new
    INSERT (key, value) at head of table[index]
    SET size ← size + 1

FUNCTION resize(map, newCapacity)
    SET oldTable ← table
    SET oldCapacity ← capacity
    SET table ← new array of newCapacity linked lists
    SET capacity ← newCapacity
    SET size ← 0
    // Rehash all entries
    FOR i ← 0 TO oldCapacity - 1
        SET node ← oldTable[i].head
        WHILE node IS NOT null
            CALL put(map, node.key, node.value)
            SET node ← node.next

FUNCTION get(map, key)
    SET index ← hash(key) MOD capacity
    SET node ← table[index].head
    WHILE node IS NOT null
        IF node.key = key
            RETURN node.value
        SET node ← node.next
    RETURN NOT_FOUND

FUNCTION remove(map, key)
    SET index ← hash(key) MOD capacity
    // Remove node from chain at table[index]
    // SET size ← size - 1
    IF size / capacity < 0.25 AND capacity > initialCapacity
        CALL resize(map, capacity / 2)

FUNCTION keys(map)
    SET result ← empty list
    FOR each bucket in table
        FOR each node in bucket
            APPEND node.key to result
    RETURN result
```

## JavaScript Implementation

```javascript
// hash-map.js — Full HashMap with dynamic resizing

class HashMapNode {
    constructor(key, value) {
        this.key = key;
        this.value = value;
        this.next = null;
    }
}

class HashMap {
    constructor(initialCapacity = 11) {
        this.capacity = initialCapacity;
        this.size = 0;
        this.buckets = new Array(initialCapacity).fill(null);
        this.loadThreshold = 0.75;
        this.shrinkThreshold = 0.25;
        this.minCapacity = initialCapacity;
        this.resizeCount = 0;
    }

    hash(key) {
        let h = 5381;
        const str = String(key);
        for (let i = 0; i < str.length; i++) {
            h = ((h * 33) + str.charCodeAt(i)) & 0x7FFFFFFF;  // keep positive
        }
        return h % this.capacity;
    }

    put(key, value) {
        // Resize if load factor exceeded
        if (this.size / this.capacity >= this.loadThreshold) {
            this.resize(this.capacity * 2);
        }

        const index = this.hash(key);
        let node = this.buckets[index];

        // Update existing key
        while (node !== null) {
            if (node.key === key) {
                node.value = value;
                return;
            }
            node = node.next;
        }

        // Insert at head
        const newNode = new HashMapNode(key, value);
        newNode.next = this.buckets[index];
        this.buckets[index] = newNode;
        this.size++;
    }

    get(key) {
        const index = this.hash(key);
        let node = this.buckets[index];
        while (node !== null) {
            if (node.key === key) return node.value;
            node = node.next;
        }
        return undefined;
    }

    has(key) {
        return this.get(key) !== undefined;
    }

    remove(key) {
        const index = this.hash(key);
        let prev = null;
        let node = this.buckets[index];

        while (node !== null) {
            if (node.key === key) {
                if (prev === null) {
                    this.buckets[index] = node.next;
                } else {
                    prev.next = node.next;
                }
                this.size--;

                // Shrink if too sparse
                if (this.size / this.capacity < this.shrinkThreshold &&
                    this.capacity > this.minCapacity) {
                    this.resize(Math.max(this.minCapacity, Math.floor(this.capacity / 2)));
                }
                return true;
            }
            prev = node;
            node = node.next;
        }
        return false;
    }

    resize(newCapacity) {
        const oldBuckets = this.buckets;
        this.capacity = newCapacity;
        this.buckets = new Array(newCapacity).fill(null);
        this.size = 0;
        this.resizeCount++;

        // Rehash all entries
        for (const head of oldBuckets) {
            let node = head;
            while (node !== null) {
                this.put(node.key, node.value);
                node = node.next;
            }
        }
    }

    keys() {
        const result = [];
        for (const head of this.buckets) {
            let node = head;
            while (node !== null) {
                result.push(node.key);
                node = node.next;
            }
        }
        return result;
    }

    values() {
        const result = [];
        for (const head of this.buckets) {
            let node = head;
            while (node !== null) {
                result.push(node.value);
                node = node.next;
            }
        }
        return result;
    }

    entries() {
        const result = [];
        for (const head of this.buckets) {
            let node = head;
            while (node !== null) {
                result.push([node.key, node.value]);
                node = node.next;
            }
        }
        return result;
    }

    stats() {
        let maxChain = 0;
        let emptyBuckets = 0;
        const chainLengths = [];
        for (let i = 0; i < this.capacity; i++) {
            let len = 0;
            let node = this.buckets[i];
            while (node !== null) { len++; node = node.next; }
            chainLengths.push(len);
            if (len > maxChain) maxChain = len;
            if (len === 0) emptyBuckets++;
        }
        return {
            size: this.size,
            capacity: this.capacity,
            loadFactor: (this.size / this.capacity).toFixed(3),
            maxChain,
            emptyBuckets,
            resizes: this.resizeCount,
        };
    }
}

// === BASIC OPERATIONS ===

console.log("=== HashMap — Full Implementation ===");
const map = new HashMap(4);  // start small to trigger resizes

console.log("Inserting entries (starting capacity = 4):");
const words = ["alpha", "bravo", "charlie", "delta", "echo",
               "foxtrot", "golf", "hotel", "india", "juliet"];

for (const word of words) {
    const oldCap = map.capacity;
    map.put(word, word.length);
    if (map.capacity !== oldCap) {
        console.log(`  put("${word}") → RESIZE! capacity ${oldCap} → ${map.capacity}`);
    } else {
        console.log(`  put("${word}") → size=${map.size}, load=${(map.size/map.capacity).toFixed(2)}`);
    }
}

console.log("\nStats:", map.stats());

// === SEARCH, UPDATE, DELETE ===

console.log("\n=== Operations ===");
console.log(`get("echo") = ${map.get("echo")}`);
console.log(`has("zebra") = ${map.has("zebra")}`);

map.put("echo", 99);
console.log(`After update: get("echo") = ${map.get("echo")}`);

map.remove("alpha");
map.remove("bravo");
console.log(`After removing alpha, bravo: size=${map.size}`);
console.log(`get("alpha") = ${map.get("alpha")}`);

// === ITERATION ===

console.log("\n=== Iteration ===");
console.log("Keys:", map.keys().join(", "));
console.log("Entries:");
for (const [k, v] of map.entries()) {
    console.log(`  "${k}" → ${v}`);
}

// === RESIZE TRACKING ===

console.log("\n=== Resize behavior (inserting 100 entries, start capacity 4) ===");
const tracker = new HashMap(4);
const resizeLog = [];
for (let i = 0; i < 100; i++) {
    const oldCap = tracker.capacity;
    tracker.put(`key${i}`, i);
    if (tracker.capacity !== oldCap) {
        resizeLog.push({ at: i + 1, from: oldCap, to: tracker.capacity });
    }
}
console.log("Resize events:");
for (const r of resizeLog) {
    console.log(`  At ${r.at} entries: capacity ${r.from} → ${r.to}`);
}
console.log(`Final: ${tracker.size} entries, capacity ${tracker.capacity}`);
console.log(`Total resizes: ${tracker.resizeCount}`);
console.log(`Final load factor: ${(tracker.size / tracker.capacity).toFixed(3)}`);

// === WORD FREQUENCY COUNTER ===

console.log("\n=== Practical example: word frequency counter ===");
const text = "to be or not to be that is the question to be is to exist";
const freq = new HashMap();

for (const word of text.split(" ")) {
    const count = freq.get(word);
    freq.put(word, count === undefined ? 1 : count + 1);
}

console.log("Word frequencies:");
for (const [word, count] of freq.entries()) {
    console.log(`  "${word}": ${count}`);
}

// === PERFORMANCE COMPARISON VS ARRAY ===

console.log("\n=== Performance: HashMap vs sorted array (binary search) ===");

function binarySearch(sortedArr, key) {
    let lo = 0, hi = sortedArr.length - 1;
    while (lo <= hi) {
        const mid = (lo + hi) >> 1;
        if (sortedArr[mid][0] === key) return sortedArr[mid][1];
        if (sortedArr[mid][0] < key) lo = mid + 1;
        else hi = mid - 1;
    }
    return undefined;
}

for (const n of [1000, 10000, 100000]) {
    const hm = new HashMap();
    const arr = [];

    for (let i = 0; i < n; i++) {
        hm.put(`key${i}`, i);
        arr.push([`key${i}`, i]);
    }
    arr.sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);

    const lookups = [];
    for (let i = 0; i < 10000; i++) {
        lookups.push(`key${Math.floor(Math.random() * n)}`);
    }

    let start = performance.now();
    for (const k of lookups) hm.get(k);
    const hmMs = (performance.now() - start).toFixed(2);

    start = performance.now();
    for (const k of lookups) binarySearch(arr, k);
    const arrMs = (performance.now() - start).toFixed(2);

    console.log(`  n=${String(n).padStart(6)}: HashMap=${hmMs}ms, binary search=${arrMs}ms`);
}

console.log("\nFinal stats:", tracker.stats());

// Expected output:
// Insertions with resize events at load factor 0.75
// Resize log showing exponential growth: 4→8→16→32→64→128
// Word frequency counter output
// HashMap faster than binary search for lookups
```

## C99 Implementation

```c
/* hash-map.c — Full HashMap with dynamic resizing */
/* Compile: gcc -std=c99 -Wall hash-map.c -o hash-map */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

#define KEY_MAX 64

/* === STRUCTURES === */

typedef struct HMNode {
    char key[KEY_MAX];
    int value;
    struct HMNode *next;
} HMNode;

typedef struct {
    HMNode **buckets;
    int capacity;
    int size;
    int resizeCount;
    int minCapacity;
} HashMap;

/* DJB2 hash */
unsigned int hashKey(const char *key, int capacity) {
    unsigned long h = 5381;
    for (int i = 0; key[i]; i++) {
        h = h * 33 + (unsigned char)key[i];
    }
    return (unsigned int)(h % capacity);
}

/* === CREATE / DESTROY === */

HashMap *createHashMap(int initialCapacity) {
    HashMap *hm = malloc(sizeof(HashMap));
    hm->capacity = initialCapacity;
    hm->size = 0;
    hm->resizeCount = 0;
    hm->minCapacity = initialCapacity;
    hm->buckets = calloc(initialCapacity, sizeof(HMNode *));
    return hm;
}

void destroyHashMap(HashMap *hm) {
    for (int i = 0; i < hm->capacity; i++) {
        HMNode *node = hm->buckets[i];
        while (node) {
            HMNode *next = node->next;
            free(node);
            node = next;
        }
    }
    free(hm->buckets);
    free(hm);
}

/* Forward declaration */
void hmPut(HashMap *hm, const char *key, int value);

/* === RESIZE === */

void hmResize(HashMap *hm, int newCapacity) {
    HMNode **oldBuckets = hm->buckets;
    int oldCapacity = hm->capacity;

    hm->buckets = calloc(newCapacity, sizeof(HMNode *));
    hm->capacity = newCapacity;
    hm->size = 0;
    hm->resizeCount++;

    /* Rehash all entries */
    for (int i = 0; i < oldCapacity; i++) {
        HMNode *node = oldBuckets[i];
        while (node) {
            HMNode *next = node->next;
            hmPut(hm, node->key, node->value);
            free(node);
            node = next;
        }
    }
    free(oldBuckets);
}

/* === PUT === */

void hmPut(HashMap *hm, const char *key, int value) {
    /* Check load factor */
    if ((double)hm->size / hm->capacity >= 0.75) {
        hmResize(hm, hm->capacity * 2);
    }

    unsigned int index = hashKey(key, hm->capacity);

    /* Search for existing key */
    HMNode *node = hm->buckets[index];
    while (node) {
        if (strcmp(node->key, key) == 0) {
            node->value = value;  /* update */
            return;
        }
        node = node->next;
    }

    /* Insert at head */
    HMNode *newNode = malloc(sizeof(HMNode));
    strncpy(newNode->key, key, KEY_MAX - 1);
    newNode->key[KEY_MAX - 1] = '\0';
    newNode->value = value;
    newNode->next = hm->buckets[index];
    hm->buckets[index] = newNode;
    hm->size++;
}

/* === GET === */

int hmGet(HashMap *hm, const char *key, int *found) {
    unsigned int index = hashKey(key, hm->capacity);
    HMNode *node = hm->buckets[index];
    while (node) {
        if (strcmp(node->key, key) == 0) {
            if (found) *found = 1;
            return node->value;
        }
        node = node->next;
    }
    if (found) *found = 0;
    return 0;
}

/* === HAS === */

int hmHas(HashMap *hm, const char *key) {
    int found;
    hmGet(hm, key, &found);
    return found;
}

/* === REMOVE === */

int hmRemove(HashMap *hm, const char *key) {
    unsigned int index = hashKey(key, hm->capacity);
    HMNode *prev = NULL;
    HMNode *node = hm->buckets[index];

    while (node) {
        if (strcmp(node->key, key) == 0) {
            if (prev == NULL) {
                hm->buckets[index] = node->next;
            } else {
                prev->next = node->next;
            }
            free(node);
            hm->size--;

            /* Shrink if too sparse */
            if (hm->capacity > hm->minCapacity &&
                (double)hm->size / hm->capacity < 0.25) {
                int newCap = hm->capacity / 2;
                if (newCap < hm->minCapacity) newCap = hm->minCapacity;
                hmResize(hm, newCap);
            }
            return 1;
        }
        prev = node;
        node = node->next;
    }
    return 0;
}

/* === STATS === */

void hmStats(HashMap *hm) {
    int maxChain = 0, emptyBuckets = 0;
    for (int i = 0; i < hm->capacity; i++) {
        int len = 0;
        HMNode *n = hm->buckets[i];
        while (n) { len++; n = n->next; }
        if (len > maxChain) maxChain = len;
        if (len == 0) emptyBuckets++;
    }
    printf("  size=%d, capacity=%d, load=%.3f, maxChain=%d, empty=%d, resizes=%d\n",
           hm->size, hm->capacity, (double)hm->size / hm->capacity,
           maxChain, emptyBuckets, hm->resizeCount);
}

double timeMs(clock_t start) {
    return (double)(clock() - start) / CLOCKS_PER_SEC * 1000;
}

int main(void) {
    srand(42);

    /* === Basic operations === */
    printf("=== HashMap — Full Implementation ===\n");
    HashMap *hm = createHashMap(4);

    const char *words[] = {"alpha","bravo","charlie","delta","echo",
                           "foxtrot","golf","hotel","india","juliet"};

    printf("Inserting entries (starting capacity = 4):\n");
    for (int i = 0; i < 10; i++) {
        int oldCap = hm->capacity;
        hmPut(hm, words[i], (int)strlen(words[i]));
        if (hm->capacity != oldCap) {
            printf("  put(\"%s\") -> RESIZE! capacity %d -> %d\n",
                   words[i], oldCap, hm->capacity);
        } else {
            printf("  put(\"%s\") -> size=%d, load=%.2f\n",
                   words[i], hm->size, (double)hm->size / hm->capacity);
        }
    }

    printf("\nStats: ");
    hmStats(hm);

    /* === Search, update, delete === */
    printf("\n=== Operations ===\n");
    int found;
    int val = hmGet(hm, "echo", &found);
    printf("get(\"echo\") = %d (found=%d)\n", val, found);
    printf("has(\"zebra\") = %d\n", hmHas(hm, "zebra"));

    hmPut(hm, "echo", 99);
    val = hmGet(hm, "echo", &found);
    printf("After update: get(\"echo\") = %d\n", val);

    hmRemove(hm, "alpha");
    hmRemove(hm, "bravo");
    printf("After removing alpha, bravo: size=%d\n", hm->size);
    val = hmGet(hm, "alpha", &found);
    printf("get(\"alpha\") found=%d\n", found);

    /* === Iteration === */
    printf("\n=== All entries ===\n");
    for (int i = 0; i < hm->capacity; i++) {
        HMNode *node = hm->buckets[i];
        while (node) {
            printf("  \"%s\" -> %d\n", node->key, node->value);
            node = node->next;
        }
    }
    destroyHashMap(hm);

    /* === Resize tracking === */
    printf("\n=== Resize behavior (100 entries, start capacity 4) ===\n");
    HashMap *tracker = createHashMap(4);
    for (int i = 0; i < 100; i++) {
        int oldCap = tracker->capacity;
        char key[32];
        snprintf(key, sizeof(key), "key%d", i);
        hmPut(tracker, key, i);
        if (tracker->capacity != oldCap) {
            printf("  At %d entries: capacity %d -> %d\n",
                   i + 1, oldCap, tracker->capacity);
        }
    }
    printf("Final: %d entries, capacity %d\n", tracker->size, tracker->capacity);
    printf("Total resizes: %d\n", tracker->resizeCount);
    printf("Final load: %.3f\n", (double)tracker->size / tracker->capacity);
    destroyHashMap(tracker);

    /* === Word frequency counter === */
    printf("\n=== Word frequency counter ===\n");
    HashMap *freq = createHashMap(11);
    const char *text[] = {"to","be","or","not","to","be","that","is",
                          "the","question","to","be","is","to","exist"};
    int textLen = 15;

    for (int i = 0; i < textLen; i++) {
        int f;
        int count = hmGet(freq, text[i], &f);
        hmPut(freq, text[i], f ? count + 1 : 1);
    }

    printf("Word frequencies:\n");
    for (int i = 0; i < freq->capacity; i++) {
        HMNode *node = freq->buckets[i];
        while (node) {
            printf("  \"%s\": %d\n", node->key, node->value);
            node = node->next;
        }
    }
    destroyHashMap(freq);

    /* === Performance === */
    printf("\n=== Performance: HashMap lookups ===\n");
    int sizes[] = {1000, 10000, 100000};
    for (int s = 0; s < 3; s++) {
        int n = sizes[s];
        HashMap *perfHm = createHashMap(16);

        char key[32];
        for (int i = 0; i < n; i++) {
            snprintf(key, sizeof(key), "key%d", i);
            hmPut(perfHm, key, i);
        }

        /* Time 10000 lookups */
        clock_t start = clock();
        for (int i = 0; i < 10000; i++) {
            snprintf(key, sizeof(key), "key%d", rand() % n);
            int f;
            hmGet(perfHm, key, &f);
        }
        double ms = timeMs(start);

        printf("  n=%6d: 10000 lookups in %.2fms", n, ms);
        printf("  (capacity=%d, load=%.3f, resizes=%d)\n",
               perfHm->capacity, (double)perfHm->size / perfHm->capacity,
               perfHm->resizeCount);
        destroyHashMap(perfHm);
    }

    /* === Summary === */
    printf("\n=== Summary ===\n");
    printf("HashMap = hash function + chaining + dynamic resizing\n");
    printf("O(1) amortized for put, get, remove\n");
    printf("Resize doubles capacity when load > 0.75\n");
    printf("Shrink halves capacity when load < 0.25\n");
    printf("Memory: O(n) — proportional to entries stored\n");
    printf("Not sorted — use a BST if you need ordered iteration\n");

    return 0;
}

/* Expected output:
   Insertions showing resize events at load factor 0.75
   Capacity grows: 4 → 8 → 16 → 32 → 64 → 128
   Word frequency counter
   Performance: near-constant lookup time regardless of n
*/
```

## Explanation

### Resize in action

Starting with capacity 4, inserting entries:

```
Insert 1: size=1, load=0.25, capacity=4
Insert 2: size=2, load=0.50, capacity=4
Insert 3: size=3, load=0.75 → RESIZE to 8!
           rehash all 3 entries
Insert 4: size=4, load=0.50, capacity=8
Insert 5: size=5, load=0.63, capacity=8
Insert 6: size=6, load=0.75 → RESIZE to 16!
           rehash all 6 entries
...
```

The capacity doubles each time: 4 → 8 → 16 → 32 → 64 → 128. After inserting 100 entries, only ~7 resizes occurred. Each resize rehashes all existing entries, but the exponential growth means resizes happen less and less frequently.

### Amortized analysis

Let's count the total work for n insertions, starting from capacity 1:

```
Resizes happen at sizes: 1, 2, 4, 8, 16, ..., n
Rehash work:             1 + 2 + 4 + 8 + ... + n = 2n - 1

Total work = n (regular inserts) + 2n - 1 (rehashing) ≈ 3n
Average work per insert = 3n / n = 3 = O(1)
```

Even though individual resizes are O(n), the **amortized** cost per operation is still O(1).

### When hash tables are the wrong choice

Hash tables aren't always the answer:

| Need | Hash table | Better choice |
|------|-----------|--------------|
| Ordered iteration | O(n log n) to sort keys | BST — O(n) in-order traversal |
| Range queries ("all keys 5-10") | O(n) scan | BST — O(log n + k) |
| Min/max element | O(n) scan | Heap — O(1) peek, O(log n) extract |
| Memory-constrained | O(n) with overhead | Sorted array — no pointer overhead |
| Worst-case guarantees | O(n) worst case | Balanced BST — O(log n) guaranteed |

### JavaScript `Map` vs plain object `{}`

JavaScript gives you two hash table options:

```javascript
// Plain object — keys must be strings or symbols
const obj = {};
obj["name"] = "Alice";    // key is coerced to string
obj[42] = "number";       // key becomes "42"

// Map — keys can be any type
const map = new Map();
map.set("name", "Alice");
map.set(42, "number");    // key is actually the number 42
map.set([1,2], "array");  // key is an array reference
```

`Map` is the proper hash table. Use it when you need non-string keys, guaranteed insertion order, or frequent additions/deletions (it's optimized for this).

## Caution

**"Hash tables have O(1) worst case."** No — O(1) **amortized average** case. Worst case is O(n) for a single operation (if all keys hash to the same bucket) or O(n) for a resize. The amortized analysis smooths this out.

**"Resizing is expensive, so avoid it."** Resizing is the reason hash tables work. Without it, the load factor grows unboundedly and performance degrades to O(n). The amortized cost of resizing is only O(1) per operation — don't fight it.

**"I should pre-allocate a huge table to avoid resizing."** If you know the approximate number of entries, pre-allocating at `n / 0.75` is smart. But vastly over-allocating wastes memory. For unknown sizes, start small and let resizing handle it.

**"Hash tables preserve insertion order."** Not in general. Python's `dict` (since 3.7) and JavaScript's `Map` do, but this is an implementation choice, not a property of hash tables. Our implementation does not guarantee order.

**"Free only the table, not the nodes."** Memory leak! In C, every `malloc` needs a `free`. Destroying a hash table means freeing every node in every chain, then the bucket array, then the table struct.

## Tips

- **Pre-size when possible.** If you know you'll insert 1000 items, create the table with capacity ~1400 (`1000 / 0.75`) to avoid resizes entirely.
- **JavaScript developers:** use `Map` for hash table needs, not plain objects. `Map` has proper `.size`, `.has()`, `.delete()`, and iterates in insertion order.
- **The two-sum problem** (Phase 12 Exercise 3) is a classic interview question that's trivially solved with a hash table. Many "find a pair" problems have hash table solutions.
- **For the canvas visualization:** show the table growing — animate the resize by showing entries flowing from the old table into the new, larger table. Highlight the rehashing process.
- Next phase: trees — hierarchical data structures that enable ordered operations and O(log n) everything.

## Practice Exercises

**Exercise 1 — Set implementation**
Build a `HashSet` class using your `HashMap` (store keys with a dummy value). Implement `add(key)`, `has(key)`, `remove(key)`, `union(otherSet)`, `intersection(otherSet)`. Test with two sets: {1, 2, 3, 4, 5} and {3, 4, 5, 6, 7}. Union should be {1..7}, intersection should be {3, 4, 5}. Implement in both languages.

**Exercise 2 — First non-repeating character**
Given the string `"swiss"`, find the first character that appears exactly once (answer: 'w'). Use a hash table to count character frequencies in one pass, then scan the string again to find the first with count 1. This runs in O(n) time and O(1) space (at most 26 entries for lowercase letters). Implement in both languages.

**Exercise 3 — Group anagrams**
Given the list `["eat", "tea", "tan", "ate", "nat", "bat"]`, group the anagrams together. Result: `[["eat","tea","ate"], ["tan","nat"], ["bat"]]`. Hint: sort each word's characters to create a canonical key (e.g., "eat" → "aet"), and use a hash table mapping canonical keys to lists of words. Implement in both languages.
