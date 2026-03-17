---
id: design-lru-cache
phase: 33
phase_title: Greedy and Data Structure Design
sequence: 3
title: "Design — LRU Cache"
hints:
  - The hash map gives you O(1) lookup by key, while the doubly linked list maintains the usage order — together they cover both requirements
  - Use sentinel (dummy) head and tail nodes in the linked list to avoid null-pointer edge cases when adding or removing nodes
  - When a key is accessed (get or put), move it to the front of the list — the tail always holds the least recently used item, ready for eviction
---

## Description

An **LRU Cache** (Least Recently Used Cache) is a data structure that stores a limited number of key-value pairs. When the cache is full and you need to insert a new pair, you evict the one that was used least recently. "Used" means either read (get) or written (put).

This is not a toy exercise — LRU caches power real systems. Your web browser uses one to decide which images to keep in memory. Your CPU uses one (in hardware!) to manage cache lines. Database query planners use them to keep hot pages in RAM.

The design challenge is achieving O(1) time for both `get` and `put`. A hash map alone gives O(1) lookup but cannot track usage order. A linked list alone tracks order but gives O(n) lookup. The elegant solution is to combine both: a **hash map** whose values point to **nodes in a doubly linked list**. This is the fundamental design pattern: when you need O(1) access AND O(1) order tracking, pair a hash map with a linked list.

If you worked through the Phase 24 capstone, you have seen this structure before. Here we dissect it as a reusable design pattern and handle every edge case.

## Pseudocode

```
CLASS Node
    key, value
    prev, next

CLASS LRUCache
    capacity
    map ← empty hash map
    head ← new sentinel Node
    tail ← new sentinel Node
    head.next ← tail
    tail.prev ← head

    FUNCTION get(key)
        IF key not in map
            RETURN -1
        node ← map[key]
        removeNode(node)
        addToFront(node)
        RETURN node.value

    FUNCTION put(key, value)
        IF key in map
            node ← map[key]
            node.value ← value
            removeNode(node)
            addToFront(node)
        ELSE
            IF size(map) = capacity
                lru ← tail.prev
                removeNode(lru)
                delete map[lru.key]
            node ← new Node(key, value)
            map[key] ← node
            addToFront(node)

    FUNCTION addToFront(node)
        node.next ← head.next
        node.prev ← head
        head.next.prev ← node
        head.next ← node

    FUNCTION removeNode(node)
        node.prev.next ← node.next
        node.next.prev ← node.prev
```

## JavaScript Implementation

```javascript
class Node {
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

    // Sentinel nodes — no null checks needed
    this.head = new Node(0, 0);
    this.tail = new Node(0, 0);
    this.head.next = this.tail;
    this.tail.prev = this.head;
  }

  // Remove a node from wherever it sits in the list
  _removeNode(node) {
    node.prev.next = node.next;
    node.next.prev = node.prev;
  }

  // Insert a node right after the head sentinel (= most recent)
  _addToFront(node) {
    node.next = this.head.next;
    node.prev = this.head;
    this.head.next.prev = node;
    this.head.next = node;
  }

  get(key) {
    if (!this.map.has(key)) return -1;

    const node = this.map.get(key);
    this._removeNode(node);
    this._addToFront(node);
    return node.value;
  }

  put(key, value) {
    if (this.map.has(key)) {
      const node = this.map.get(key);
      node.value = value;
      this._removeNode(node);
      this._addToFront(node);
    } else {
      if (this.map.size === this.capacity) {
        // Evict the least recently used (node just before tail sentinel)
        const lru = this.tail.prev;
        this._removeNode(lru);
        this.map.delete(lru.key);
      }
      const newNode = new Node(key, value);
      this.map.set(key, newNode);
      this._addToFront(newNode);
    }
  }
}

// --- Demo ---
const cache = new LRUCache(2);

cache.put(1, 1);
cache.put(2, 2);
console.log(cache.get(1));     // 1
cache.put(3, 3);               // evicts key 2
console.log(cache.get(2));     // -1
cache.put(4, 4);               // evicts key 1
console.log(cache.get(1));     // -1
console.log(cache.get(3));     // 3
console.log(cache.get(4));     // 4

console.log("\n--- Update existing key ---");
const cache2 = new LRUCache(2);
cache2.put(1, 10);
cache2.put(2, 20);
cache2.put(1, 100);            // update key 1 — moves to front
cache2.put(3, 30);             // evicts key 2 (not 1, because 1 was just used)
console.log(cache2.get(2));    // -1
console.log(cache2.get(1));    // 100

// Expected output:
// 1
// -1
// -1
// 3
// 4
//
// --- Update existing key ---
// -1
// 100
```

## C99 Implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* --- Doubly linked list node --- */
typedef struct Node {
    int key;
    int value;
    struct Node *prev;
    struct Node *next;
} Node;

/* --- Simple hash map using open addressing --- */
#define MAP_SIZE 1024

typedef struct {
    int key;
    Node *node;
    int occupied;
} MapEntry;

typedef struct {
    int capacity;
    int size;
    Node head;   /* sentinel */
    Node tail;   /* sentinel */
    MapEntry map[MAP_SIZE];
} LRUCache;

static unsigned int hashKey(int key) {
    unsigned int h = (unsigned int)key;
    h = ((h >> 16) ^ h) * 0x45d9f3b;
    h = ((h >> 16) ^ h) * 0x45d9f3b;
    h = (h >> 16) ^ h;
    return h % MAP_SIZE;
}

static Node *mapGet(LRUCache *cache, int key) {
    unsigned int idx = hashKey(key);
    for (unsigned int i = 0; i < MAP_SIZE; i++) {
        unsigned int pos = (idx + i) % MAP_SIZE;
        if (!cache->map[pos].occupied) return NULL;
        if (cache->map[pos].key == key) return cache->map[pos].node;
    }
    return NULL;
}

static void mapPut(LRUCache *cache, int key, Node *node) {
    unsigned int idx = hashKey(key);
    for (unsigned int i = 0; i < MAP_SIZE; i++) {
        unsigned int pos = (idx + i) % MAP_SIZE;
        if (!cache->map[pos].occupied || cache->map[pos].key == key) {
            cache->map[pos].key = key;
            cache->map[pos].node = node;
            cache->map[pos].occupied = 1;
            return;
        }
    }
}

static void mapDelete(LRUCache *cache, int key) {
    unsigned int idx = hashKey(key);
    for (unsigned int i = 0; i < MAP_SIZE; i++) {
        unsigned int pos = (idx + i) % MAP_SIZE;
        if (!cache->map[pos].occupied) return;
        if (cache->map[pos].key == key) {
            cache->map[pos].occupied = 0;
            /* Rehash subsequent entries to fill the gap */
            unsigned int j = 1;
            while (1) {
                unsigned int next = (pos + j) % MAP_SIZE;
                if (!cache->map[next].occupied) break;
                unsigned int natural = hashKey(cache->map[next].key);
                /* Check if 'next' is in the range (pos, natural] cyclically */
                if ((pos < next && (natural <= pos || natural > next)) ||
                    (pos > next && (natural <= pos && natural > next))) {
                    cache->map[pos] = cache->map[next];
                    cache->map[next].occupied = 0;
                    pos = next;
                }
                j++;
            }
            return;
        }
    }
}

static void removeNode(Node *node) {
    node->prev->next = node->next;
    node->next->prev = node->prev;
}

static void addToFront(LRUCache *cache, Node *node) {
    node->next = cache->head.next;
    node->prev = &cache->head;
    cache->head.next->prev = node;
    cache->head.next = node;
}

LRUCache *lruCreate(int capacity) {
    LRUCache *cache = calloc(1, sizeof(LRUCache));
    cache->capacity = capacity;
    cache->size = 0;
    cache->head.next = &cache->tail;
    cache->tail.prev = &cache->head;
    return cache;
}

int lruGet(LRUCache *cache, int key) {
    Node *node = mapGet(cache, key);
    if (node == NULL) return -1;

    removeNode(node);
    addToFront(cache, node);
    return node->value;
}

void lruPut(LRUCache *cache, int key, int value) {
    Node *node = mapGet(cache, key);

    if (node != NULL) {
        node->value = value;
        removeNode(node);
        addToFront(cache, node);
    } else {
        if (cache->size == cache->capacity) {
            Node *lru = cache->tail.prev;
            removeNode(lru);
            mapDelete(cache, lru->key);
            free(lru);
            cache->size--;
        }
        Node *newNode = malloc(sizeof(Node));
        newNode->key = key;
        newNode->value = value;
        mapPut(cache, key, newNode);
        addToFront(cache, newNode);
        cache->size++;
    }
}

void lruFree(LRUCache *cache) {
    Node *cur = cache->head.next;
    while (cur != &cache->tail) {
        Node *next = cur->next;
        free(cur);
        cur = next;
    }
    free(cache);
}

int main(void) {
    LRUCache *cache = lruCreate(2);

    lruPut(cache, 1, 1);
    lruPut(cache, 2, 2);
    printf("%d\n", lruGet(cache, 1));     /* 1 */
    lruPut(cache, 3, 3);                  /* evicts key 2 */
    printf("%d\n", lruGet(cache, 2));     /* -1 */
    lruPut(cache, 4, 4);                  /* evicts key 1 */
    printf("%d\n", lruGet(cache, 1));     /* -1 */
    printf("%d\n", lruGet(cache, 3));     /* 3 */
    printf("%d\n", lruGet(cache, 4));     /* 4 */

    lruFree(cache);

    printf("\n--- Update existing key ---\n");
    LRUCache *cache2 = lruCreate(2);
    lruPut(cache2, 1, 10);
    lruPut(cache2, 2, 20);
    lruPut(cache2, 1, 100);              /* update key 1 */
    lruPut(cache2, 3, 30);              /* evicts key 2 */
    printf("%d\n", lruGet(cache2, 2));   /* -1 */
    printf("%d\n", lruGet(cache2, 1));   /* 100 */

    lruFree(cache2);
    return 0;
}

/* Expected output:
 * 1
 * -1
 * -1
 * 3
 * 4
 *
 * --- Update existing key ---
 * -1
 * 100
 */
```

## Explanation

### The Core Insight: Two Structures, One Job Each

Neither a hash map nor a linked list can do the job alone:

| Operation | Hash Map | Linked List | Hash Map + DLL |
|-----------|----------|-------------|----------------|
| Lookup by key | O(1) | O(n) | O(1) |
| Move to front | O(1) delete + insert, but no order | O(1) if you have the node pointer | O(1) |
| Find LRU item | must scan all | O(1) — it is the tail | O(1) |
| Evict LRU | O(1) after finding it | O(1) | O(1) |

The hash map maps each key to its node in the doubly linked list. The list maintains usage order: most recent at the head, least recent at the tail.

### Sentinel Nodes Eliminate Edge Cases

Without sentinels, every list operation must check "is the node the head?" and "is the node the tail?" This leads to 4+ branches in `removeNode` alone. Sentinels are dummy nodes that are always present:

```
Sentinel     Real       Real       Sentinel
 HEAD    <-> Node A <-> Node B <->  TAIL
   ^                                  ^
   |         most                least|
   |        recent              recent|
   +---- never removed ---------------+

When the cache is empty:
  HEAD <-> TAIL       (sentinels point to each other)
```

With sentinels, `removeNode` and `addToFront` are always the same four pointer swaps. No special cases.

### Walkthrough

```
Cache capacity = 2

put(1, 1):  HEAD <-> [1:1] <-> TAIL          map: {1 -> node1}
put(2, 2):  HEAD <-> [2:2] <-> [1:1] <-> TAIL    map: {1, 2}

get(1):     Move [1:1] to front
            HEAD <-> [1:1] <-> [2:2] <-> TAIL     returns 1

put(3, 3):  Cache full! Evict tail.prev = [2:2]
            Remove [2:2], delete key 2 from map
            Add [3:3] to front
            HEAD <-> [3:3] <-> [1:1] <-> TAIL     map: {1, 3}

get(2):     Key 2 not in map → return -1
```

### Time and Space Complexity

- **get**: O(1) — hash map lookup + two pointer operations.
- **put**: O(1) — hash map insert/delete + pointer operations.
- **Space**: O(capacity) — one node and one map entry per cached item, plus two sentinel nodes.

### LFU Cache Extension

An **LFU Cache** (Least Frequently Used, LC 460) evicts the item used the fewest times. If there is a tie, it evicts the least recently used among the tied items. This requires a more complex structure: a hash map of keys to nodes, plus a hash map of frequencies to doubly-linked lists, plus a `minFrequency` counter. The same "hash map + linked list" pattern applies, but at two levels.

## Caution

**Forgetting to update the map on eviction.** When you remove the LRU node from the list, you must also delete its key from the hash map. If you forget, the map retains a pointer to freed memory — a dangling pointer bug.

**Updating an existing key without moving it to front.** When `put` is called with an existing key, you must move the node to the front. Simply updating the value is not enough — the access should refresh the node's recency.

**Pointer order in list operations.** When inserting a node, update the pointers in the right sequence. A common mistake is overwriting `head.next` before saving the old `head.next`, which severs the list. Follow the exact four-step sequence shown in the pseudocode.

**C99 memory management.** Every `malloc`'d node must be `free`'d — either during eviction or in the cleanup function. Use Valgrind to verify zero leaks.

## Tips

- The sentinel node trick works for any linked list problem. It turns messy edge-case code into clean, uniform pointer manipulation. Use it by default in interviews.

- In real systems, LRU caches often use a **slab allocator** — pre-allocating a pool of nodes to avoid repeated `malloc`/`free` overhead. If you want a follow-up project, try implementing your LRU cache with a fixed-size node pool.

- This "hash map + ordered structure" pattern recurs everywhere: ordered maps (hash map + BST), LFU caches (hash map + frequency lists), indexed priority queues (hash map + heap). Whenever you need O(1) access by key and O(1) access by some ordering, think about combining structures.

- In a language with built-in ordered maps (like Java's `LinkedHashMap` or Python's `OrderedDict`), you can implement LRU in a few lines. But understanding the underlying doubly linked list is essential — interviewers expect you to build it from scratch.

## Practice Exercises

1. **LRU Cache with TTL.** Extend the LRU cache so each entry has a time-to-live (TTL) in seconds. On `get`, if the entry has expired, remove it and return -1. On `put`, accept a TTL parameter. Think about whether you need a background cleanup thread or if lazy eviction on access is sufficient.

2. **LFU Cache (LC 460).** Implement a Least Frequently Used cache with O(1) `get` and `put`. You will need a map from frequency to a doubly linked list (so you can find the LRU item among those with the lowest frequency), a map from key to node, and a `minFreq` tracker. The core pattern is the same as LRU but with an extra level of indirection.

3. **Thread-Safe LRU Cache.** Describe (in pseudocode) how you would make the LRU cache safe for concurrent access from multiple threads. What are the trade-offs between a single global lock, a read-write lock, and lock-free approaches? Under what workload does each approach shine?
