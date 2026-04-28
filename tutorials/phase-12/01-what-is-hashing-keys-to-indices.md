---
id: what-is-hashing-keys-to-indices
phase: 12
phase_title: Hash Tables
sequence: 1
title: What Is Hashing — Keys to Indices
hints:
  - A hash function converts any key (string, number, object) into an array index — this gives O(1) average lookup instead of O(n)
  - The trick is mapping a huge key space (all possible strings) to a small index space (array of size m) — collisions are inevitable
---

## Description

Imagine you have a dictionary with 100,000 words. You want to check if the word "zebra" is in it. With an unsorted array, you'd scan all 100,000 entries — O(n). With a sorted array and binary search, you'd need ~17 comparisons — O(log n). But what if you could jump straight to the answer in one step — O(1)?

That's what hashing does.

### The core idea

A **hash function** takes a key (like the string "zebra") and converts it into an array index (like 42). You store "zebra" at position 42 in the array. Later, when someone asks "is zebra in the dictionary?", you compute the hash again, get 42, and check that position. One step.

```
key → hash function → index
"zebra" → h("zebra") → 42
"apple" → h("apple") → 17
"hello" → h("hello") → 91
```

### The data structure: hash table

A **hash table** (also called a hash map, dictionary, or associative array) is an array where the index is computed from the key. It stores **key-value pairs**: you look up a key, and get back a value.

```
┌─────┬─────────────────────┐
│  0  │                     │
│  1  │                     │
│ ... │                     │
│ 17  │ "apple" → "fruit"   │
│ ... │                     │
│ 42  │ "zebra" → "animal"  │
│ ... │                     │
│ 91  │ "hello" → "greeting"│
│ ... │                     │
│ 99  │                     │
└─────┴─────────────────────┘
```

### The problem: collisions

There are infinitely many possible strings but only a finite number of array slots. Two different keys will eventually hash to the same index. This is called a **collision**.

```
h("cat")  → 42
h("zebra") → 42    ← collision! Both want slot 42
```

Collisions are inevitable — we'll learn how to handle them in tutorials 03 and 04. For now, let's focus on the hashing concept itself.

### Why O(1)?

If the hash function distributes keys evenly across the array, each slot holds roughly one entry. Looking up a key means: compute hash (O(1)), check that slot (O(1)). Total: O(1) on average.

Compare this to other structures:

| Operation | Unsorted array | Sorted array | Hash table |
|-----------|---------------|-------------|------------|
| Search | O(n) | O(log n) | O(1) avg |
| Insert | O(1) | O(n) | O(1) avg |
| Delete | O(n) | O(n) | O(1) avg |

Hash tables are the fastest for search, insert, and delete — on average.

## Pseudocode

### Basic hash table operations

```
FUNCTION createHashTable(size)
    SET table ← new array of size, all empty
    RETURN table

FUNCTION hash(key, tableSize)
    SET hashValue ← 0
    FOR each character c IN key
        SET hashValue ← hashValue + ASCII(c)
    RETURN hashValue MOD tableSize

FUNCTION put(table, key, value)
    SET index ← hash(key, length(table))
    SET table[index] ← (key, value)

FUNCTION get(table, key)
    SET index ← hash(key, length(table))
    IF table[index] IS NOT empty AND table[index].key = key
        RETURN table[index].value
    RETURN NOT_FOUND

FUNCTION remove(table, key)
    SET index ← hash(key, length(table))
    IF table[index] IS NOT empty AND table[index].key = key
        SET table[index] ← empty
```

## JavaScript Implementation

```javascript
// hashing-intro.js

// === SIMPLEST POSSIBLE HASH TABLE ===
// No collision handling — just to show the concept

class SimpleHashTable {
    constructor(size) {
        this.table = new Array(size).fill(null);
        this.size = size;
    }

    // Sum-of-characters hash function
    hash(key) {
        let total = 0;
        for (let i = 0; i < key.length; i++) {
            total += key.charCodeAt(i);
        }
        return total % this.size;
    }

    put(key, value) {
        const index = this.hash(key);
        this.table[index] = { key, value };
        return index;
    }

    get(key) {
        const index = this.hash(key);
        if (this.table[index] !== null && this.table[index].key === key) {
            return this.table[index].value;
        }
        return undefined;
    }

    remove(key) {
        const index = this.hash(key);
        if (this.table[index] !== null && this.table[index].key === key) {
            this.table[index] = null;
        }
    }

    display() {
        for (let i = 0; i < this.size; i++) {
            if (this.table[i] !== null) {
                console.log(`  [${i}] "${this.table[i].key}" → "${this.table[i].value}"`);
            }
        }
    }
}

// === DEMO: BASIC USAGE ===

console.log("=== Simple Hash Table ===");
const ht = new SimpleHashTable(10);

console.log("Inserting entries:");
const entries = [
    ["cat", "animal"],
    ["dog", "animal"],
    ["sun", "star"],
    ["pen", "tool"],
];
for (const [key, value] of entries) {
    const idx = ht.put(key, value);
    console.log(`  "${key}" → hash = ${idx}`);
}

console.log("\nTable contents:");
ht.display();

console.log("\nLookups:");
console.log(`  get("cat") = "${ht.get("cat")}"`);
console.log(`  get("dog") = "${ht.get("dog")}"`);
console.log(`  get("fox") = "${ht.get("fox")}"`);  // not found

// === DEMO: SEEING HASH VALUES ===

console.log("\n=== Hash values for various keys (table size = 10) ===");
const words = ["apple", "banana", "cherry", "date", "elderberry",
               "fig", "grape", "honeydew", "kiwi", "lemon"];
for (const word of words) {
    let charSum = 0;
    for (let i = 0; i < word.length; i++) charSum += word.charCodeAt(i);
    console.log(`  "${word}" → char sum = ${charSum} → index = ${charSum % 10}`);
}

// === DEMO: COLLISION ===

console.log("\n=== Collision demonstration ===");
const ht2 = new SimpleHashTable(10);

// "abc" and "bac" have same character sum (97+98+99 = 294)
const hash1 = ht2.hash("abc");
const hash2 = ht2.hash("bac");
const hash3 = ht2.hash("cab");
console.log(`  hash("abc") = ${hash1}`);
console.log(`  hash("bac") = ${hash2}`);
console.log(`  hash("cab") = ${hash3}`);
console.log(`  All three hash to ${hash1} — collision!`);

console.log("\nInserting 'abc', then 'bac' overwrites it:");
ht2.put("abc", "first");
console.log(`  After put("abc"): get("abc") = "${ht2.get("abc")}"`);
ht2.put("bac", "second");
console.log(`  After put("bac"): get("abc") = "${ht2.get("abc")}"`);
console.log(`  "abc" was overwritten! This is why we need collision handling.`);

// === DEMO: HASH DISTRIBUTION ===

console.log("\n=== Hash distribution (1000 random words, table size 20) ===");
const distribution = new Array(20).fill(0);
for (let w = 0; w < 1000; w++) {
    let word = "";
    const len = 3 + Math.floor(Math.random() * 8);
    for (let i = 0; i < len; i++) {
        word += String.fromCharCode(97 + Math.floor(Math.random() * 26));
    }
    let h = 0;
    for (let i = 0; i < word.length; i++) h += word.charCodeAt(i);
    distribution[h % 20]++;
}
for (let i = 0; i < 20; i++) {
    const bar = "#".repeat(Math.round(distribution[i] / 5));
    console.log(`  [${String(i).padStart(2)}] ${String(distribution[i]).padStart(3)} ${bar}`);
}
console.log("  (A good hash function gives roughly equal bars)");

// === REAL-WORLD EXAMPLES ===

console.log("\n=== Real-world uses of hash tables ===");
console.log("JavaScript object/Map:  const user = { name: 'Alice', age: 16 }");
console.log("Python dictionary:      user = {'name': 'Alice', 'age': 16}");
console.log("Database index:         quick lookup by primary key");
console.log("Spell checker:          is this word in the dictionary?");
console.log("Cache:                  have we computed this result before?");
console.log("Counting:               count frequency of each word in a text");

// Expected output:
// === Simple Hash Table ===
// Inserting entries with hash indices
// Table contents with key-value pairs
// Lookups: cat and dog found, fox not found
// === Hash values showing character sums mod 10 ===
// === Collision: abc, bac, cab all hash to same index ===
// === Distribution: roughly even across 20 buckets ===
```

## C99 Implementation

```c
/* hashing-intro.c */
/* Compile: gcc -std=c99 -Wall hashing-intro.c -o hashing-intro */

#include <stdio.h>
#include <string.h>
#include <stdlib.h>

#define TABLE_SIZE 10
#define KEY_MAX 64
#define VAL_MAX 64

typedef struct {
    char key[KEY_MAX];
    char value[VAL_MAX];
    int occupied;     /* 0 = empty, 1 = has data */
} Entry;

typedef struct {
    Entry entries[TABLE_SIZE];
} SimpleHashTable;

/* Sum-of-characters hash */
int hash(const char *key, int tableSize) {
    int total = 0;
    for (int i = 0; key[i] != '\0'; i++) {
        total += (unsigned char)key[i];
    }
    return total % tableSize;
}

void initTable(SimpleHashTable *ht) {
    for (int i = 0; i < TABLE_SIZE; i++) {
        ht->entries[i].occupied = 0;
    }
}

int put(SimpleHashTable *ht, const char *key, const char *value) {
    int index = hash(key, TABLE_SIZE);
    strncpy(ht->entries[index].key, key, KEY_MAX - 1);
    ht->entries[index].key[KEY_MAX - 1] = '\0';
    strncpy(ht->entries[index].value, value, VAL_MAX - 1);
    ht->entries[index].value[VAL_MAX - 1] = '\0';
    ht->entries[index].occupied = 1;
    return index;
}

const char *get(SimpleHashTable *ht, const char *key) {
    int index = hash(key, TABLE_SIZE);
    if (ht->entries[index].occupied &&
        strcmp(ht->entries[index].key, key) == 0) {
        return ht->entries[index].value;
    }
    return NULL;
}

void removeKey(SimpleHashTable *ht, const char *key) {
    int index = hash(key, TABLE_SIZE);
    if (ht->entries[index].occupied &&
        strcmp(ht->entries[index].key, key) == 0) {
        ht->entries[index].occupied = 0;
    }
}

void display(SimpleHashTable *ht) {
    for (int i = 0; i < TABLE_SIZE; i++) {
        if (ht->entries[i].occupied) {
            printf("  [%d] \"%s\" -> \"%s\"\n",
                   i, ht->entries[i].key, ht->entries[i].value);
        }
    }
}

int main(void) {
    /* === Basic usage === */
    printf("=== Simple Hash Table ===\n");
    SimpleHashTable ht;
    initTable(&ht);

    printf("Inserting entries:\n");
    const char *keys[]   = {"cat", "dog", "sun", "pen"};
    const char *values[] = {"animal", "animal", "star", "tool"};
    for (int i = 0; i < 4; i++) {
        int idx = put(&ht, keys[i], values[i]);
        printf("  \"%s\" -> hash = %d\n", keys[i], idx);
    }

    printf("\nTable contents:\n");
    display(&ht);

    printf("\nLookups:\n");
    const char *result;
    result = get(&ht, "cat");
    printf("  get(\"cat\") = \"%s\"\n", result ? result : "NOT FOUND");
    result = get(&ht, "dog");
    printf("  get(\"dog\") = \"%s\"\n", result ? result : "NOT FOUND");
    result = get(&ht, "fox");
    printf("  get(\"fox\") = %s\n", result ? result : "NOT FOUND");

    /* === Hash values === */
    printf("\n=== Hash values (table size = 10) ===\n");
    const char *words[] = {"apple", "banana", "cherry", "date", "elderberry",
                           "fig", "grape", "honeydew", "kiwi", "lemon"};
    for (int w = 0; w < 10; w++) {
        int charSum = 0;
        for (int i = 0; words[w][i]; i++) charSum += (unsigned char)words[w][i];
        printf("  \"%s\" -> char sum = %d -> index = %d\n",
               words[w], charSum, charSum % 10);
    }

    /* === Collision demo === */
    printf("\n=== Collision demonstration ===\n");
    int h1 = hash("abc", TABLE_SIZE);
    int h2 = hash("bac", TABLE_SIZE);
    int h3 = hash("cab", TABLE_SIZE);
    printf("  hash(\"abc\") = %d\n", h1);
    printf("  hash(\"bac\") = %d\n", h2);
    printf("  hash(\"cab\") = %d\n", h3);
    printf("  All three hash to %d — collision!\n", h1);

    SimpleHashTable ht2;
    initTable(&ht2);
    put(&ht2, "abc", "first");
    result = get(&ht2, "abc");
    printf("\n  After put(\"abc\"): get(\"abc\") = \"%s\"\n", result);
    put(&ht2, "bac", "second");
    result = get(&ht2, "abc");
    printf("  After put(\"bac\"): get(\"abc\") = %s\n",
           result ? result : "NOT FOUND (overwritten!)");
    printf("  \"abc\" was lost! We need collision handling.\n");

    /* === Distribution === */
    printf("\n=== Hash distribution (1000 random words, table size 20) ===\n");
    srand(42);
    int dist[20] = {0};
    for (int w = 0; w < 1000; w++) {
        char word[12];
        int len = 3 + rand() % 8;
        for (int i = 0; i < len; i++) word[i] = 'a' + rand() % 26;
        word[len] = '\0';

        int h = 0;
        for (int i = 0; word[i]; i++) h += (unsigned char)word[i];
        dist[h % 20]++;
    }
    for (int i = 0; i < 20; i++) {
        printf("  [%2d] %3d ", i, dist[i]);
        for (int b = 0; b < dist[i] / 5; b++) printf("#");
        printf("\n");
    }

    /* === Summary === */
    printf("\n=== Summary ===\n");
    printf("Hash table = array + hash function\n");
    printf("Average O(1) for search, insert, delete\n");
    printf("Collisions are inevitable — we handle them next\n");
    printf("The hash function quality determines performance\n");

    return 0;
}

/* Expected output:
   === Simple Hash Table ===
   Inserting entries with hash indices
   Table contents, lookups
   === Hash values for 10 words ===
   === Collision: abc/bac/cab all hash to same slot ===
   === Distribution across 20 buckets ===
*/
```

## Explanation

### From key to index

The hash function is the bridge between the world of keys (strings, numbers, objects) and the world of array indices (integers 0 to m-1).

```
Key space (infinite)         Index space (finite)
━━━━━━━━━━━━━━━━━━━         ━━━━━━━━━━━━━━━━━━
"apple"  ────────────────→   3
"banana" ────────────────→   7
"cherry" ────────────────→   1
"date"   ────────────────→   3  ← collision with "apple"!
"fig"    ────────────────→   9
```

The MOD operation (`% tableSize`) is what squeezes the hash value into the valid index range. A character sum of 523 with table size 10 gives index 3 (`523 % 10 = 3`).

### Why sum-of-characters is a bad hash

Our simple hash adds up character ASCII values. This has two problems:

1. **Anagrams collide:** "abc", "bac", "cab" all have the same sum (97 + 98 + 99 = 294). Any rearrangement of the same letters produces the same hash.

2. **Clustering:** character sums tend to cluster in a narrow range. Short common English words produce sums between ~300-800, leaving parts of the index space underused.

We'll build better hash functions in the next tutorial. For now, understand the concept: **any function that maps keys to indices is a hash function**, even a bad one.

### Load factor

The **load factor** α (alpha) is:

```
α = n / m

n = number of entries stored
m = table size (number of slots)
```

- α = 0.0 → table is empty
- α = 0.5 → table is half full — good performance
- α = 1.0 → table is full — guaranteed collisions
- α > 1.0 → more entries than slots — many collisions

Most hash table implementations resize when α exceeds ~0.75.

## Caution

**"Hash tables are always O(1)."** On average, yes. In the worst case (all keys hash to the same slot), every operation is O(n). A good hash function makes this astronomically unlikely — but it's not impossible.

**"I can use any function as a hash function."** Technically yes, but a bad function (like always returning 0) turns your hash table into a linked list. The hash function must distribute keys uniformly.

**"Hash tables replace arrays and linked lists."** No. Hash tables don't maintain insertion order (by default), can't be traversed in sorted order, and use more memory. Use the right tool for the job.

**"Table size doesn't matter."** It matters a lot. Too small → too many collisions. Too large → wasted memory. Prime-number sizes distribute values more evenly (we'll see why next tutorial).

## Tips

- **JavaScript's `Map` and plain objects `{}` are hash tables underneath.** When you write `obj.name = "Alice"`, JavaScript hashes the string `"name"` to find where to store it.
- **Python's `dict` is a hash table.** So is Java's `HashMap`, C++'s `unordered_map`, and Go's `map`.
- **Hash tables are everywhere:** caches, databases, compilers (symbol tables), routers (IP lookup), deduplication, frequency counting.
- Next: we'll build hash functions that actually distribute keys well, avoiding the anagram problem and clustering.

## Practice Exercises

**Exercise 1 — Phone book**
Build a simple phone book hash table (size 20) that stores name → phone number. Insert 10 names, look up 5 (some present, some not). Print which index each name hashes to. Use the sum-of-characters hash. Implement in both languages.

**Exercise 2 — Find collisions**
Write a program that generates all 3-letter lowercase strings ("aaa" through "zzz" — 17,576 strings), hashes each with sum-of-characters mod 100, and counts how many strings map to each bucket. What's the most crowded bucket? What's the emptiest? This shows why sum-of-characters is a poor hash. Implement in both languages.

**Exercise 3 — Frequency counter**
Use a hash table to count the frequency of each word in the sentence: "the cat sat on the mat the cat wore a hat". Print each word and its count. Don't worry about collisions — use a table large enough that they're unlikely. Implement in both languages.
