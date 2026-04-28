---
id: capstone-lru-cache
phase: 27
phase_title: Mastery Capstone Projects
sequence: 1
title: Capstone — LRU Cache (Hash Map + Doubly Linked List)
hints:
  - The hash map gives O(1) key lookup, while the doubly linked list maintains access order — together they provide O(1) get and put operations
  - On every access, move the node to the front of the list — when evicting, remove from the tail — the tail is always the least recently used item
---

## Description

An **LRU (Least Recently Used) Cache** is a data structure that stores a fixed number of items and automatically removes the least recently accessed item when full. It's used everywhere:

- **CPU caches:** Keep recently accessed memory nearby
- **Web browsers:** Cache recently visited pages
- **Database query caches:** Store recent query results
- **CDNs:** Cache popular content near users

### The challenge

An LRU cache must support two operations, both in **O(1)** time:
- `get(key)` — Return the value for a key (or -1 if not found). Mark as recently used.
- `put(key, value)` — Insert or update a key-value pair. If the cache is full, evict the least recently used item first.

```
Cache capacity: 3

put(1, "A")  → cache: [1:A]
put(2, "B")  → cache: [2:B, 1:A]
put(3, "C")  → cache: [3:C, 2:B, 1:A]
get(1)       → "A", cache: [1:A, 3:C, 2:B]   (1 moved to front)
put(4, "D")  → evict 2 (least recent), cache: [4:D, 1:A, 3:C]
get(2)       → -1 (evicted!)
```

### The data structure combination

No single data structure gives O(1) for both operations:

| Structure | get | put | evict LRU | Problem |
|-----------|-----|-----|-----------|---------|
| Array | O(n) | O(1) | O(n) | Search is slow |
| Hash Map | O(1) | O(1) | O(n) | Can't find LRU |
| Linked List | O(n) | O(1) | O(1) | Search is slow |
| **Hash Map + DLL** | **O(1)** | **O(1)** | **O(1)** | **Perfect!** |

The hash map maps keys to linked list nodes. The doubly linked list maintains access order (most recent at head, least recent at tail).

```
Hash Map:               Doubly Linked List:
┌─────┬──────────┐
│ key │ node ptr │     HEAD ←→ [3:C] ←→ [1:A] ←→ [2:B] ←→ TAIL
├─────┼──────────┤              ↑                              ↑
│  1  │    ──────────→          │                              │
│  2  │    ──────────→          most recent           least recent
│  3  │    ──────────→
└─────┴──────────┘
```

## Pseudocode

```
STRUCTURE Node:
    key, value
    prev, next

STRUCTURE LRUCache:
    capacity
    map ← HASH MAP (key → Node)
    head ← DUMMY NODE   // sentinel before first real node
    tail ← DUMMY NODE   // sentinel after last real node
    head.next ← tail
    tail.prev ← head

// --- Add node right after head (most recent position) ---
FUNCTION addToFront(node):
    node.next ← head.next
    node.prev ← head
    head.next.prev ← node
    head.next ← node

// --- Remove a node from wherever it is ---
FUNCTION removeNode(node):
    node.prev.next ← node.next
    node.next.prev ← node.prev

// --- Move existing node to front ---
FUNCTION moveToFront(node):
    removeNode(node)
    addToFront(node)

// --- Get ---
FUNCTION get(key):
    IF key NOT IN map: RETURN -1
    node ← map[key]
    moveToFront(node)
    RETURN node.value

// --- Put ---
FUNCTION put(key, value):
    IF key IN map:
        node ← map[key]
        node.value ← value
        moveToFront(node)
    ELSE:
        IF size(map) = capacity:
            // Evict LRU (node before tail)
            lru ← tail.prev
            removeNode(lru)
            DELETE map[lru.key]

        newNode ← NEW Node(key, value)
        addToFront(newNode)
        map[key] ← newNode
```

## JavaScript implementation

```javascript
// === LRU Cache ===

class DLLNode {
    constructor(key, value) {
        this.key = key;
        this.value = value;
        this.prev = null;
        this.next = null;
    }
}

class LRUCache {
    constructor(capacity) {
        this.capacity = capacity;
        this.map = new Map();

        // Sentinel nodes (simplify edge cases)
        this.head = new DLLNode(0, 0); // dummy head
        this.tail = new DLLNode(0, 0); // dummy tail
        this.head.next = this.tail;
        this.tail.prev = this.head;
    }

    // Add node right after head (most recent position)
    _addToFront(node) {
        node.next = this.head.next;
        node.prev = this.head;
        this.head.next.prev = node;
        this.head.next = node;
    }

    // Remove node from its current position
    _removeNode(node) {
        node.prev.next = node.next;
        node.next.prev = node.prev;
    }

    // Move existing node to front (most recently used)
    _moveToFront(node) {
        this._removeNode(node);
        this._addToFront(node);
    }

    get(key) {
        if (!this.map.has(key)) return -1;

        const node = this.map.get(key);
        this._moveToFront(node); // mark as recently used
        return node.value;
    }

    put(key, value) {
        if (this.map.has(key)) {
            // Update existing
            const node = this.map.get(key);
            node.value = value;
            this._moveToFront(node);
        } else {
            // Check capacity
            if (this.map.size === this.capacity) {
                // Evict LRU (node before tail)
                const lru = this.tail.prev;
                this._removeNode(lru);
                this.map.delete(lru.key);
            }

            // Insert new
            const newNode = new DLLNode(key, value);
            this._addToFront(newNode);
            this.map.set(key, newNode);
        }
    }

    // Display cache contents (most recent first)
    display() {
        const items = [];
        let node = this.head.next;
        while (node !== this.tail) {
            items.push(`${node.key}:${node.value}`);
            node = node.next;
        }
        return `[${items.join(" → ")}] (size ${this.map.size}/${this.capacity})`;
    }
}

// === Demonstrations ===

// Demo 1: Basic operations
console.log("=== LRU Cache — Basic Operations ===\n");

const cache = new LRUCache(3);

const ops = [
    () => { cache.put(1, "A"); return `put(1, "A")`; },
    () => { cache.put(2, "B"); return `put(2, "B")`; },
    () => { cache.put(3, "C"); return `put(3, "C")`; },
    () => { const v = cache.get(1); return `get(1) → "${v}"`; },
    () => { cache.put(4, "D"); return `put(4, "D") → evicts key 2`; },
    () => { const v = cache.get(2); return `get(2) → ${v} (evicted!)`; },
    () => { const v = cache.get(3); return `get(3) → "${v}"`; },
    () => { cache.put(5, "E"); return `put(5, "E") → evicts key 4`; },
    () => { const v = cache.get(4); return `get(4) → ${v} (evicted!)`; },
];

for (const op of ops) {
    const desc = op();
    console.log(`  ${desc.padEnd(35)} cache: ${cache.display()}`);
}

// Demo 2: Update existing key
console.log("\n=== Update Existing Key ===\n");

const cache2 = new LRUCache(2);
cache2.put(1, "old");
console.log(`  put(1, "old")    cache: ${cache2.display()}`);
cache2.put(2, "two");
console.log(`  put(2, "two")    cache: ${cache2.display()}`);
cache2.put(1, "NEW");
console.log(`  put(1, "NEW")    cache: ${cache2.display()}`);
console.log(`  get(1) → "${cache2.get(1)}" (updated value)`);

// Demo 3: Eviction order
console.log("\n=== Eviction Order ===\n");

const cache3 = new LRUCache(3);
cache3.put(1, "A");
cache3.put(2, "B");
cache3.put(3, "C");
console.log(`  After 3 inserts:  ${cache3.display()}`);
console.log("  (3 is most recent, 1 is least recent)\n");

cache3.get(1); // 1 moves to front
console.log(`  After get(1):     ${cache3.display()}`);
console.log("  (1 is now most recent, 2 is least recent)\n");

cache3.put(4, "D"); // 2 gets evicted (least recent)
console.log(`  After put(4, D):  ${cache3.display()}`);
console.log("  (2 was evicted — it was least recent)");

// Demo 4: Sentinel nodes explained
console.log("\n=== Why Sentinel Nodes? ===\n");
console.log("Without sentinels, every add/remove needs null checks:");
console.log("  if (node.prev !== null) node.prev.next = node.next;");
console.log("  else head = node.next;  // was the head!");
console.log("");
console.log("With sentinels, the code is uniform:");
console.log("  node.prev.next = node.next;  // always works!");
console.log("  node.next.prev = node.prev;  // always works!");
console.log("");
console.log("Sentinels eliminate ALL edge cases for free.");

// Demo 5: O(1) verification
console.log("\n=== Operations Are All O(1) ===\n");
console.log("get(key):");
console.log("  1. map.get(key)      → O(1) hash map lookup");
console.log("  2. moveToFront(node) → O(1) pointer manipulation");
console.log("");
console.log("put(key, value):");
console.log("  1. map.has(key)      → O(1) hash map check");
console.log("  2. If full: remove tail.prev → O(1)");
console.log("     map.delete(lru.key) → O(1)");
console.log("  3. addToFront(new)   → O(1)");
console.log("     map.set(key, node) → O(1)");
console.log("");
console.log("No loops. No scanning. Every operation is O(1).");

// Expected output:
// === LRU Cache — Basic Operations ===
//
//   put(1, "A")                         cache: [1:A] (size 1/3)
//   put(2, "B")                         cache: [2:B → 1:A] (size 2/3)
//   put(3, "C")                         cache: [3:C → 2:B → 1:A] (size 3/3)
//   get(1) → "A"                        cache: [1:A → 3:C → 2:B] (size 3/3)
//   put(4, "D") → evicts key 2          cache: [4:D → 1:A → 3:C] (size 3/3)
//   get(2) → -1 (evicted!)             cache: [4:D → 1:A → 3:C] (size 3/3)
// ...
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define HASH_SIZE 1024

typedef struct DLLNode {
    int key;
    char value[20];
    struct DLLNode *prev;
    struct DLLNode *next;
} DLLNode;

/* Simple hash map: array of linked lists */
typedef struct HashEntry {
    int key;
    DLLNode *node;
    struct HashEntry *next;
} HashEntry;

typedef struct {
    int capacity;
    int size;
    DLLNode head;    /* sentinel */
    DLLNode tail;    /* sentinel */
    HashEntry *buckets[HASH_SIZE];
} LRUCache;

/* Hash function */
int hash(int key) {
    return ((key % HASH_SIZE) + HASH_SIZE) % HASH_SIZE;
}

/* Create cache */
LRUCache *lru_create(int capacity) {
    LRUCache *cache = calloc(1, sizeof(LRUCache));
    cache->capacity = capacity;
    cache->size = 0;
    cache->head.next = &cache->tail;
    cache->tail.prev = &cache->head;
    return cache;
}

/* DLL operations */
void add_to_front(LRUCache *cache, DLLNode *node) {
    node->next = cache->head.next;
    node->prev = &cache->head;
    cache->head.next->prev = node;
    cache->head.next = node;
}

void remove_node(DLLNode *node) {
    node->prev->next = node->next;
    node->next->prev = node->prev;
}

void move_to_front(LRUCache *cache, DLLNode *node) {
    remove_node(node);
    add_to_front(cache, node);
}

/* Hash map operations */
void map_put(LRUCache *cache, int key, DLLNode *node) {
    int h = hash(key);
    HashEntry *entry = malloc(sizeof(HashEntry));
    entry->key = key;
    entry->node = node;
    entry->next = cache->buckets[h];
    cache->buckets[h] = entry;
}

DLLNode *map_get(LRUCache *cache, int key) {
    int h = hash(key);
    HashEntry *e = cache->buckets[h];
    while (e) {
        if (e->key == key) return e->node;
        e = e->next;
    }
    return NULL;
}

void map_delete(LRUCache *cache, int key) {
    int h = hash(key);
    HashEntry **pp = &cache->buckets[h];
    while (*pp) {
        if ((*pp)->key == key) {
            HashEntry *del = *pp;
            *pp = del->next;
            free(del);
            return;
        }
        pp = &(*pp)->next;
    }
}

/* LRU operations */
const char *lru_get(LRUCache *cache, int key) {
    DLLNode *node = map_get(cache, key);
    if (!node) return NULL;
    move_to_front(cache, node);
    return node->value;
}

void lru_put(LRUCache *cache, int key, const char *value) {
    DLLNode *node = map_get(cache, key);

    if (node) {
        strcpy(node->value, value);
        move_to_front(cache, node);
    } else {
        if (cache->size == cache->capacity) {
            /* Evict LRU */
            DLLNode *lru = cache->tail.prev;
            remove_node(lru);
            map_delete(cache, lru->key);
            free(lru);
            cache->size--;
        }

        DLLNode *new_node = malloc(sizeof(DLLNode));
        new_node->key = key;
        strcpy(new_node->value, value);
        add_to_front(cache, new_node);
        map_put(cache, key, new_node);
        cache->size++;
    }
}

void lru_display(LRUCache *cache) {
    printf("[");
    DLLNode *n = cache->head.next;
    int first = 1;
    while (n != &cache->tail) {
        if (!first) printf(" -> ");
        printf("%d:%s", n->key, n->value);
        first = 0;
        n = n->next;
    }
    printf("] (%d/%d)\n", cache->size, cache->capacity);
}

void lru_free(LRUCache *cache) {
    DLLNode *n = cache->head.next;
    while (n != &cache->tail) {
        DLLNode *next = n->next;
        free(n);
        n = next;
    }
    for (int i = 0; i < HASH_SIZE; i++) {
        HashEntry *e = cache->buckets[i];
        while (e) {
            HashEntry *next = e->next;
            free(e);
            e = next;
        }
    }
    free(cache);
}

int main(void) {
    printf("=== LRU Cache ===\n\n");

    LRUCache *cache = lru_create(3);

    printf("put(1, A): "); lru_put(cache, 1, "A"); lru_display(cache);
    printf("put(2, B): "); lru_put(cache, 2, "B"); lru_display(cache);
    printf("put(3, C): "); lru_put(cache, 3, "C"); lru_display(cache);

    const char *val = lru_get(cache, 1);
    printf("get(1)=%s:  ", val ? val : "miss"); lru_display(cache);

    printf("put(4, D): "); lru_put(cache, 4, "D"); lru_display(cache);
    printf("  (key 2 evicted)\n");

    val = lru_get(cache, 2);
    printf("get(2)=%s: ", val ? val : "miss"); lru_display(cache);

    lru_free(cache);
    return 0;
}

/* Expected output:
   === LRU Cache ===

   put(1, A): [1:A] (1/3)
   put(2, B): [2:B -> 1:A] (2/3)
   put(3, C): [3:C -> 2:B -> 1:A] (3/3)
   get(1)=A:  [1:A -> 3:C -> 2:B] (3/3)
   put(4, D): [4:D -> 1:A -> 3:C] (3/3)
     (key 2 evicted)
   get(2)=miss: [4:D -> 1:A -> 3:C] (3/3)
*/
```

## Explanation

### Why this combination works

The hash map and doubly linked list each handle what the other can't:

```
Hash Map handles:              DLL handles:
  ✓ Find node by key (O(1))     ✓ Track access order
  ✗ Track access order          ✓ Remove from middle (O(1))
  ✗ Find least recent           ✓ Add to front (O(1))
                                ✓ Find least recent (tail)
                                ✗ Find node by key (O(n))
```

Together, every operation is O(1).

### Sentinel nodes eliminate edge cases

Without sentinels, adding to an empty list requires special code:

```c
// Without sentinels (error-prone):
if (head == NULL) {
    head = node;
    tail = node;
} else {
    node->next = head;
    head->prev = node;
    head = node;
}

// With sentinels (always works):
node->next = head.next;
node->prev = &head;
head.next->prev = node;
head.next = node;
```

The sentinel pattern is used throughout systems programming — it's worth memorizing.

### Complexity analysis

| Operation | Time | Space |
|-----------|------|-------|
| get | O(1) | — |
| put | O(1) | — |
| Total space | — | O(capacity) |

## Caution

- **Don't forget to delete the map entry on eviction.** A common bug is removing the node from the DLL but leaving its entry in the hash map — this creates ghost entries.
- **Update, don't insert, for existing keys.** If `put` is called with an existing key, update the value and move to front. Don't create a duplicate node.
- **Thread safety.** This implementation is NOT thread-safe. A production LRU cache needs locks or a concurrent data structure.

## Tips

- LRU Cache is LeetCode problem #146 and one of the most frequently asked interview questions. Practice until you can implement it from memory.
- Variations: LFU (Least Frequently Used) cache uses a hash map + frequency map + DLL per frequency. TTL (Time-To-Live) cache adds expiration timestamps.
- This is your first capstone — it combines hash maps (Phase 12) and doubly linked lists (Phase 09) into something greater than the sum of its parts.

## Practice exercises

1. **Add TTL:** Modify the LRU cache so each entry has an expiration time. `get` should return -1 for expired entries and remove them. How does this affect the implementation?

2. **LFU Cache:** Implement a Least Frequently Used cache. When evicting, remove the item with the lowest access count. On ties, evict the least recently used among them.

3. **Thread-safe LRU:** Design (pseudocode is fine) a thread-safe version. Where do you place locks? Can you use a reader-writer lock for better concurrency?
