---
id: collision-handling-chaining
phase: 12
phase_title: Hash Tables
sequence: 3
title: Collision Handling — Chaining
hints:
  - Chaining stores a linked list at each bucket — when two keys hash to the same index, both go into that bucket's list
  - With a good hash function and load factor ≤ 1.0, each chain averages 1 element — keeping operations close to O(1)
---

## Description

Collisions are inevitable. When two keys hash to the same index, we need a plan. The simplest and most widely used approach is **chaining** (also called **separate chaining**).

### The idea

Instead of storing one entry per bucket, each bucket holds a **linked list** of entries. When a collision occurs, the new entry is added to the list at that bucket.

```
Index   Bucket (linked list)
  0  →  ∅
  1  →  ("apple", "fruit") → ∅
  2  →  ("cat", "animal") → ("car", "vehicle") → ∅
  3  →  ∅
  4  →  ("dog", "animal") → ∅
  5  →  ("fig", "fruit") → ("fox", "animal") → ("fan", "device") → ∅
  6  →  ∅
```

Here, "cat" and "car" both hash to index 2. They share that bucket's chain. "fig", "fox", and "fan" all hash to index 5.

### Operations with chaining

- **Insert:** Hash the key, walk the chain at that bucket. If the key exists, update its value. If not, add a new node.
- **Search:** Hash the key, walk the chain looking for a matching key.
- **Delete:** Hash the key, walk the chain, remove the node with the matching key.

### Performance

If n keys are distributed across m buckets:
- **Average chain length** = n/m = α (load factor)
- **Search/Insert/Delete** = O(1 + α) on average

With α ≤ 1 (number of entries ≤ table size), each chain averages ≤ 1 element. Operations stay near O(1).

Worst case: all keys hash to the same bucket → one chain of length n → O(n). A good hash function makes this astronomically unlikely.

## Pseudocode

```
// Each bucket is a linked list of (key, value) nodes

FUNCTION put(table, key, value)
    SET index ← hash(key, tableSize)
    SET node ← table[index].head
    WHILE node IS NOT null
        IF node.key = key
            SET node.value ← value    // update existing key
            RETURN
        SET node ← node.next
    // Key not found — insert at head of chain
    SET newNode ← create node with (key, value)
    SET newNode.next ← table[index].head
    SET table[index].head ← newNode

FUNCTION get(table, key)
    SET index ← hash(key, tableSize)
    SET node ← table[index].head
    WHILE node IS NOT null
        IF node.key = key
            RETURN node.value
        SET node ← node.next
    RETURN NOT_FOUND

FUNCTION remove(table, key)
    SET index ← hash(key, tableSize)
    SET prev ← null
    SET node ← table[index].head
    WHILE node IS NOT null
        IF node.key = key
            IF prev IS null
                SET table[index].head ← node.next
            ELSE
                SET prev.next ← node.next
            RETURN true
        SET prev ← node
        SET node ← node.next
    RETURN false
```

## JavaScript Implementation

```javascript
// chaining-hash-table.js

class ChainNode {
    constructor(key, value) {
        this.key = key;
        this.value = value;
        this.next = null;
    }
}

class ChainingHashTable {
    constructor(size = 11) {
        this.size = size;
        this.buckets = new Array(size).fill(null);  // each bucket is a linked list head
        this.count = 0;
    }

    hash(key) {
        // DJB2 hash
        let h = 5381;
        for (let i = 0; i < key.length; i++) {
            h = (h * 33 + key.charCodeAt(i)) % this.size;
        }
        return h;
    }

    put(key, value) {
        const index = this.hash(key);

        // Walk the chain — update if key exists
        let node = this.buckets[index];
        while (node !== null) {
            if (node.key === key) {
                node.value = value;  // update existing
                return;
            }
            node = node.next;
        }

        // Key not found — insert at head of chain
        const newNode = new ChainNode(key, value);
        newNode.next = this.buckets[index];
        this.buckets[index] = newNode;
        this.count++;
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
                this.count--;
                return true;
            }
            prev = node;
            node = node.next;
        }
        return false;
    }

    loadFactor() {
        return this.count / this.size;
    }

    display() {
        for (let i = 0; i < this.size; i++) {
            let chain = `  [${i}]`;
            let node = this.buckets[i];
            if (node === null) {
                chain += " → ∅";
            } else {
                while (node !== null) {
                    chain += ` → ("${node.key}": "${node.value}")`;
                    node = node.next;
                }
            }
            console.log(chain);
        }
    }

    chainLengths() {
        const lengths = [];
        for (let i = 0; i < this.size; i++) {
            let len = 0;
            let node = this.buckets[i];
            while (node !== null) { len++; node = node.next; }
            lengths.push(len);
        }
        return lengths;
    }
}

// === BASIC OPERATIONS ===

console.log("=== Chaining Hash Table — Basic Operations ===");
const ht = new ChainingHashTable(7);

const items = [
    ["apple", "fruit"],
    ["banana", "fruit"],
    ["cat", "animal"],
    ["dog", "animal"],
    ["elephant", "animal"],
    ["fig", "fruit"],
    ["grape", "fruit"],
    ["hat", "clothing"],
];

for (const [key, value] of items) {
    const idx = ht.hash(key);
    ht.put(key, value);
    console.log(`  put("${key}", "${value}") → bucket ${idx}`);
}

console.log(`\nTable (size=${ht.size}, entries=${ht.count}, load factor=${ht.loadFactor().toFixed(2)}):`);
ht.display();

// === SEARCH ===

console.log("\n=== Search ===");
for (const key of ["cat", "grape", "zebra", "apple"]) {
    const result = ht.get(key);
    console.log(`  get("${key}") = ${result !== undefined ? `"${result}"` : "NOT FOUND"}`);
}

// === UPDATE ===

console.log("\n=== Update existing key ===");
console.log(`  Before: get("cat") = "${ht.get("cat")}"`);
ht.put("cat", "pet");
console.log(`  After put("cat", "pet"): get("cat") = "${ht.get("cat")}"`);
console.log(`  Count unchanged: ${ht.count}`);

// === DELETE ===

console.log("\n=== Delete ===");
console.log(`  Before delete: get("dog") = "${ht.get("dog")}"`);
ht.remove("dog");
console.log(`  After remove("dog"): get("dog") = ${ht.get("dog")}`);
console.log(`  remove("zebra") = ${ht.remove("zebra")} (not found)`);
console.log(`  Count: ${ht.count}`);

console.log("\nTable after operations:");
ht.display();

// === CHAIN LENGTH ANALYSIS ===

console.log("\n=== Chain Length Analysis ===");
const bigHt = new ChainingHashTable(13);
const manyWords = [
    "alpha", "bravo", "charlie", "delta", "echo", "foxtrot",
    "golf", "hotel", "india", "juliet", "kilo", "lima",
    "mike", "november", "oscar", "papa", "quebec", "romeo",
    "sierra", "tango", "uniform", "victor", "whiskey", "xray",
    "yankee", "zulu"
];

for (const word of manyWords) {
    bigHt.put(word, word.toUpperCase());
}

const lengths = bigHt.chainLengths();
console.log(`  Table size: ${bigHt.size}, entries: ${bigHt.count}`);
console.log(`  Load factor: ${bigHt.loadFactor().toFixed(2)}`);
console.log(`  Chain lengths: [${lengths}]`);
console.log(`  Max chain: ${Math.max(...lengths)}`);
console.log(`  Empty buckets: ${lengths.filter(l => l === 0).length}`);

// === PERFORMANCE TEST ===

console.log("\n=== Performance: chaining vs array scan ===");

function arraySearch(arr, key) {
    for (const [k, v] of arr) {
        if (k === key) return v;
    }
    return undefined;
}

for (const n of [100, 1000, 10000]) {
    // Build hash table and array with n entries
    const perfHt = new ChainingHashTable(Math.ceil(n * 1.3));  // load factor ~0.75
    const arr = [];

    for (let i = 0; i < n; i++) {
        const key = `key${i}`;
        perfHt.put(key, i);
        arr.push([key, i]);
    }

    // Time 10000 random lookups
    const lookupKeys = [];
    for (let i = 0; i < 10000; i++) {
        lookupKeys.push(`key${Math.floor(Math.random() * n)}`);
    }

    let start = performance.now();
    for (const k of lookupKeys) perfHt.get(k);
    const htTime = (performance.now() - start).toFixed(2);

    start = performance.now();
    for (const k of lookupKeys) arraySearch(arr, k);
    const arrTime = (performance.now() - start).toFixed(2);

    console.log(`  n=${String(n).padStart(5)}: hash table=${htTime}ms, array scan=${arrTime}ms`);
}

// Expected output:
// === Chaining Hash Table — Basic Operations ===
// Entries inserted with bucket indices
// Table showing chains at each bucket
// === Search: found/not found ===
// === Update: value changed, count unchanged ===
// === Delete: entry removed ===
// === Chain lengths showing distribution ===
// === Performance: hash table much faster than array scan ===
```

## C99 Implementation

```c
/* chaining-hash-table.c */
/* Compile: gcc -std=c99 -Wall chaining-hash-table.c -o chaining-hash-table */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

#define KEY_MAX 64
#define VAL_MAX 64

/* === NODE AND TABLE STRUCTURES === */

typedef struct ChainNode {
    char key[KEY_MAX];
    char value[VAL_MAX];
    struct ChainNode *next;
} ChainNode;

typedef struct {
    ChainNode **buckets;    /* array of linked list heads */
    int size;
    int count;
} ChainingHashTable;

/* DJB2 hash */
int hashDJB2(const char *key, int size) {
    unsigned long h = 5381;
    for (int i = 0; key[i]; i++) {
        h = h * 33 + (unsigned char)key[i];
    }
    return (int)(h % size);
}

/* === CREATE / DESTROY === */

ChainingHashTable *createTable(int size) {
    ChainingHashTable *ht = malloc(sizeof(ChainingHashTable));
    ht->size = size;
    ht->count = 0;
    ht->buckets = calloc(size, sizeof(ChainNode *));  /* all NULL */
    return ht;
}

void destroyTable(ChainingHashTable *ht) {
    for (int i = 0; i < ht->size; i++) {
        ChainNode *node = ht->buckets[i];
        while (node) {
            ChainNode *next = node->next;
            free(node);
            node = next;
        }
    }
    free(ht->buckets);
    free(ht);
}

/* === PUT === */

void put(ChainingHashTable *ht, const char *key, const char *value) {
    int index = hashDJB2(key, ht->size);

    /* Search chain for existing key */
    ChainNode *node = ht->buckets[index];
    while (node) {
        if (strcmp(node->key, key) == 0) {
            strncpy(node->value, value, VAL_MAX - 1);
            node->value[VAL_MAX - 1] = '\0';
            return;  /* updated existing */
        }
        node = node->next;
    }

    /* Not found — insert at head */
    ChainNode *newNode = malloc(sizeof(ChainNode));
    strncpy(newNode->key, key, KEY_MAX - 1);
    newNode->key[KEY_MAX - 1] = '\0';
    strncpy(newNode->value, value, VAL_MAX - 1);
    newNode->value[VAL_MAX - 1] = '\0';
    newNode->next = ht->buckets[index];
    ht->buckets[index] = newNode;
    ht->count++;
}

/* === GET === */

const char *get(ChainingHashTable *ht, const char *key) {
    int index = hashDJB2(key, ht->size);
    ChainNode *node = ht->buckets[index];
    while (node) {
        if (strcmp(node->key, key) == 0) return node->value;
        node = node->next;
    }
    return NULL;
}

/* === REMOVE === */

int removeKey(ChainingHashTable *ht, const char *key) {
    int index = hashDJB2(key, ht->size);
    ChainNode *prev = NULL;
    ChainNode *node = ht->buckets[index];

    while (node) {
        if (strcmp(node->key, key) == 0) {
            if (prev == NULL) {
                ht->buckets[index] = node->next;
            } else {
                prev->next = node->next;
            }
            free(node);
            ht->count--;
            return 1;
        }
        prev = node;
        node = node->next;
    }
    return 0;
}

/* === DISPLAY === */

void display(ChainingHashTable *ht) {
    for (int i = 0; i < ht->size; i++) {
        printf("  [%d]", i);
        ChainNode *node = ht->buckets[i];
        if (!node) {
            printf(" -> (empty)");
        } else {
            while (node) {
                printf(" -> (\"%s\": \"%s\")", node->key, node->value);
                node = node->next;
            }
        }
        printf("\n");
    }
}

double loadFactor(ChainingHashTable *ht) {
    return (double)ht->count / ht->size;
}

double timeMs(clock_t start) {
    return (double)(clock() - start) / CLOCKS_PER_SEC * 1000;
}

int main(void) {
    srand(42);

    /* === Basic operations === */
    printf("=== Chaining Hash Table — Basic Operations ===\n");
    ChainingHashTable *ht = createTable(7);

    const char *keys[] = {"apple","banana","cat","dog","elephant","fig","grape","hat"};
    const char *vals[] = {"fruit","fruit","animal","animal","animal","fruit","fruit","clothing"};

    printf("Inserting entries:\n");
    for (int i = 0; i < 8; i++) {
        int idx = hashDJB2(keys[i], 7);
        put(ht, keys[i], vals[i]);
        printf("  put(\"%s\", \"%s\") -> bucket %d\n", keys[i], vals[i], idx);
    }

    printf("\nTable (size=%d, entries=%d, load=%.2f):\n",
           ht->size, ht->count, loadFactor(ht));
    display(ht);

    /* === Search === */
    printf("\n=== Search ===\n");
    const char *searchKeys[] = {"cat", "grape", "zebra", "apple"};
    for (int i = 0; i < 4; i++) {
        const char *result = get(ht, searchKeys[i]);
        printf("  get(\"%s\") = %s\n", searchKeys[i],
               result ? result : "NOT FOUND");
    }

    /* === Update === */
    printf("\n=== Update ===\n");
    printf("  Before: get(\"cat\") = \"%s\"\n", get(ht, "cat"));
    put(ht, "cat", "pet");
    printf("  After:  get(\"cat\") = \"%s\"\n", get(ht, "cat"));
    printf("  Count unchanged: %d\n", ht->count);

    /* === Delete === */
    printf("\n=== Delete ===\n");
    printf("  Before: get(\"dog\") = \"%s\"\n", get(ht, "dog"));
    removeKey(ht, "dog");
    const char *r = get(ht, "dog");
    printf("  After:  get(\"dog\") = %s\n", r ? r : "NOT FOUND");
    printf("  remove(\"zebra\") = %d (not found)\n", removeKey(ht, "zebra"));
    printf("  Count: %d\n", ht->count);

    printf("\nTable after operations:\n");
    display(ht);
    destroyTable(ht);

    /* === Chain length analysis === */
    printf("\n=== Chain Length Analysis ===\n");
    ChainingHashTable *bigHt = createTable(13);
    const char *nato[] = {"alpha","bravo","charlie","delta","echo","foxtrot",
                          "golf","hotel","india","juliet","kilo","lima",
                          "mike","november","oscar","papa","quebec","romeo",
                          "sierra","tango","uniform","victor","whiskey","xray",
                          "yankee","zulu"};

    for (int i = 0; i < 26; i++) put(bigHt, nato[i], nato[i]);

    printf("  Table size: %d, entries: %d\n", bigHt->size, bigHt->count);
    printf("  Load factor: %.2f\n", loadFactor(bigHt));
    printf("  Chain lengths: [");
    int maxChain = 0, emptyBuckets = 0;
    for (int i = 0; i < bigHt->size; i++) {
        int len = 0;
        ChainNode *n = bigHt->buckets[i];
        while (n) { len++; n = n->next; }
        if (len > maxChain) maxChain = len;
        if (len == 0) emptyBuckets++;
        printf("%d%s", len, i < bigHt->size - 1 ? ", " : "");
    }
    printf("]\n");
    printf("  Max chain: %d, empty buckets: %d\n", maxChain, emptyBuckets);
    destroyTable(bigHt);

    /* === Performance test === */
    printf("\n=== Performance: hash table vs array scan ===\n");
    int sizes[] = {100, 1000, 10000};

    for (int s = 0; s < 3; s++) {
        int n = sizes[s];
        ChainingHashTable *perfHt = createTable((int)(n * 1.3));

        char key[32];
        for (int i = 0; i < n; i++) {
            snprintf(key, sizeof(key), "key%d", i);
            put(perfHt, key, "val");
        }

        /* Time 10000 lookups */
        clock_t start = clock();
        for (int i = 0; i < 10000; i++) {
            snprintf(key, sizeof(key), "key%d", rand() % n);
            get(perfHt, key);
        }
        double htMs = timeMs(start);

        printf("  n=%5d: hash table lookup (10000 queries) = %.2fms\n", n, htMs);
        destroyTable(perfHt);
    }

    printf("\n=== Summary ===\n");
    printf("Chaining: each bucket holds a linked list\n");
    printf("Insert/Search/Delete: O(1 + alpha) average\n");
    printf("Load factor alpha = n/m controls performance\n");
    printf("Simple, robust, handles any load factor\n");

    return 0;
}

/* Expected output:
   Basic operations: insert, search, update, delete all working
   Chain lengths showing distribution across buckets
   Performance: hash table much faster than linear scan
*/
```

## Explanation

### Tracing an insertion

Let's insert entries into a table of size 7:

```
put("cat", "animal")   → hash("cat") = 3  → bucket 3: ("cat","animal")
put("car", "vehicle")  → hash("car") = 3  → bucket 3: ("car","vehicle") → ("cat","animal")
put("dog", "animal")   → hash("dog") = 5  → bucket 5: ("dog","animal")
```

When "car" collides with "cat" at bucket 3, we add "car" to the head of bucket 3's chain. Both entries coexist.

### Searching with chains

To find "cat" in the table:

```
1. hash("cat") = 3
2. Go to bucket 3
3. Check first node: key="car" → not a match
4. Check next node:  key="cat" → match! Return "animal"
```

The search walks the chain until it finds a match or reaches the end (null).

### Why insert at the head?

Inserting at the head of the chain is O(1) — no traversal needed. Some implementations insert at the tail, but head insertion is simpler and equally correct.

Note: we still traverse the chain first to check for duplicate keys (to update rather than insert a second copy).

### Load factor and resizing

| Load factor α | Average chain length | Performance |
|--------------|---------------------|-------------|
| 0.25 | 0.25 | Excellent (wastes space) |
| 0.50 | 0.50 | Very good |
| 0.75 | 0.75 | Good (common threshold) |
| 1.00 | 1.00 | Acceptable |
| 2.00 | 2.00 | Degrading |
| 10.0 | 10.0 | Bad |

When the load factor exceeds a threshold (typically 0.75), the table **resizes**: allocate a new array (usually 2x the size), rehash every entry, and insert into the new table. This keeps the load factor low and performance fast.

We'll implement resizing in tutorial 05.

## Caution

**"Chaining wastes memory on pointers."** Each node stores a next pointer (8 bytes on 64-bit systems). For small values, the pointer overhead can exceed the data itself. Open addressing (next tutorial) avoids this overhead.

**"Long chains mean the hash function is broken."** Not necessarily. With α = 2.0, average chain length is 2 — that's a design choice (smaller table, more collisions), not a broken hash. But if one chain has 100 entries and others have 0, the hash function is distributing unevenly.

**"Deleting from a chain is O(1)."** It's O(1 + chain length). You must find the node first (walk the chain), then relink pointers. Average case: O(1) when α is small.

## Tips

- **Chaining is the default collision strategy in most languages.** Java's `HashMap` (before Java 8) and Python's `dict` (internally) use chaining. Java 8 converts long chains to balanced trees for O(log n) worst case.
- **You can use any list structure for chains** — singly linked list (simplest), doubly linked list (fast delete by reference), or even a self-balancing BST (O(log n) worst case per bucket).
- **For the canvas visualization:** show buckets as vertical slots, with chains extending horizontally from each bucket. Highlight the chain being traversed during search. Show the pointer rewiring during delete.
- Next: open addressing — storing everything inside the table itself, with no linked lists.

## Practice Exercises

**Exercise 1 — Word frequency counter**
Build a chaining hash table that counts word frequencies. Insert each word from `"to be or not to be that is the question"`. For each word, if it exists increment the count, otherwise insert with count 1. Print all words and their counts. Table size = 11. Implement in both languages.

**Exercise 2 — Resize trigger**
Start with a table of size 5. Insert 20 key-value pairs and track the load factor after each insertion. Print the load factor and max chain length after every 5 insertions. At what point does performance clearly degrade (max chain length > 3)? Implement in both languages.

**Exercise 3 — Two-sum with hash table**
Given an array of integers and a target sum, find two numbers that add up to the target. Use a chaining hash table: for each number x, check if (target - x) is in the table; if not, insert x. Solve for array `[2, 7, 11, 15, 3, 6]` with target 9 (answer: 2 + 7 or 3 + 6). Implement in both languages.
