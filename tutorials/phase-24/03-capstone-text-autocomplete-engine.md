---
id: capstone-autocomplete
phase: 24
phase_title: Mastery Capstone Projects
sequence: 3
title: Capstone — Text Autocomplete Engine (Trie + Heap)
hints:
  - Use a trie for fast prefix matching and a min-heap to efficiently return the top-k most popular completions — the trie navigates to the prefix node in O(m), then the heap selects the best k results
  - Store word frequency at each leaf node and propagate popularity information to enable ranking without traversing the entire subtree
---

## Description

Every search engine, code editor, and phone keyboard has autocomplete. You type a few characters, and it suggests the most likely completions. In this capstone, you'll build one from scratch.

The autocomplete engine combines:
- **Trie** (Phase 21) — for fast prefix lookup
- **Heap / Priority Queue** (Phase 11) — for finding top-k results by popularity
- **Hash Map** — for tracking word frequencies

```
User types: "pro"
Results (by frequency):
  1. "programming" (freq: 150)
  2. "project"     (freq: 120)
  3. "problem"     (freq: 95)
  4. "process"     (freq: 80)
  5. "product"     (freq: 75)
```

### Architecture

```
┌─────────────────────────────────┐
│         Autocomplete Engine     │
│                                 │
│  ┌──────────┐    ┌──────────┐  │
│  │   Trie   │    │  Freq    │  │
│  │ (prefix  │←──→│  Map     │  │
│  │  lookup) │    │ (counts) │  │
│  └──────────┘    └──────────┘  │
│       ↓                        │
│  ┌──────────┐                  │
│  │ Min-Heap │                  │
│  │ (top-k   │                  │
│  │ results) │                  │
│  └──────────┘                  │
└─────────────────────────────────┘

1. User types prefix → navigate trie to prefix node
2. DFS to collect all completions with frequencies
3. Use a min-heap of size k to find top-k results
4. Return results sorted by frequency (descending)
```

## Pseudocode

```
STRUCTURE AutocompleteEngine:
    root ← NEW TrieNode()

STRUCTURE TrieNode:
    children ← ARRAY of 26 NULLs
    isEndOfWord ← false
    frequency ← 0        // how many times this word was searched

// --- Record a search (insert or increment frequency) ---

FUNCTION recordSearch(word):
    current ← root
    FOR each character ch IN word:
        index ← ch - 'a'
        IF current.children[index] = NULL:
            current.children[index] ← NEW TrieNode()
        current ← current.children[index]
    current.isEndOfWord ← true
    current.frequency ← current.frequency + 1

// --- Get top-k completions for a prefix ---

FUNCTION autocomplete(prefix, k):
    node ← navigateToPrefix(prefix)
    IF node = NULL: RETURN []

    // Use a min-heap of size k to find top-k
    minHeap ← MIN_HEAP (by frequency, max size k)
    collectCompletions(node, prefix, minHeap, k)

    // Extract results in descending order
    results ← []
    WHILE minHeap not empty:
        PREPEND EXTRACT_MIN(minHeap) TO results
    RETURN results

FUNCTION collectCompletions(node, currentWord, heap, k):
    IF node.isEndOfWord:
        IF size(heap) < k:
            INSERT (frequency, currentWord) INTO heap
        ELSE IF node.frequency > heap.peekMin().frequency:
            REPLACE_MIN(heap, (node.frequency, currentWord))

    FOR i ← 0 TO 25:
        IF node.children[i] ≠ NULL:
            ch ← character for index i
            collectCompletions(node.children[i], currentWord + ch, heap, k)
```

## JavaScript implementation

```javascript
// === Trie Node with Frequency ===

class TrieNode {
    constructor() {
        this.children = new Array(26).fill(null);
        this.isEnd = false;
        this.frequency = 0;
    }
}

// === Min-Heap for Top-K ===

class TopKHeap {
    constructor(k) {
        this.k = k;
        this.data = []; // [frequency, word]
    }

    get size() { return this.data.length; }

    peekMin() { return this.data[0]; }

    push(freq, word) {
        if (this.data.length < this.k) {
            this.data.push([freq, word]);
            this._bubbleUp(this.data.length - 1);
        } else if (freq > this.data[0][0]) {
            this.data[0] = [freq, word];
            this._sinkDown(0);
        }
    }

    extractAll() {
        const result = [];
        while (this.data.length > 0) {
            result.unshift(this._extractMin());
        }
        return result;
    }

    _extractMin() {
        const min = this.data[0];
        const last = this.data.pop();
        if (this.data.length > 0) {
            this.data[0] = last;
            this._sinkDown(0);
        }
        return min;
    }

    _bubbleUp(i) {
        while (i > 0) {
            const p = (i - 1) >> 1;
            if (this.data[p][0] <= this.data[i][0]) break;
            [this.data[p], this.data[i]] = [this.data[i], this.data[p]];
            i = p;
        }
    }

    _sinkDown(i) {
        while (true) {
            let s = i, l = 2*i+1, r = 2*i+2;
            if (l < this.data.length && this.data[l][0] < this.data[s][0]) s = l;
            if (r < this.data.length && this.data[r][0] < this.data[s][0]) s = r;
            if (s === i) break;
            [this.data[s], this.data[i]] = [this.data[i], this.data[s]];
            i = s;
        }
    }
}

// === Autocomplete Engine ===

class AutocompleteEngine {
    constructor() {
        this.root = new TrieNode();
        this.totalSearches = 0;
    }

    _idx(ch) { return ch.charCodeAt(0) - 97; }
    _chr(i) { return String.fromCharCode(97 + i); }

    // Record a search query
    recordSearch(word) {
        let current = this.root;
        for (const ch of word) {
            const idx = this._idx(ch);
            if (current.children[idx] === null) {
                current.children[idx] = new TrieNode();
            }
            current = current.children[idx];
        }
        current.isEnd = true;
        current.frequency++;
        this.totalSearches++;
    }

    // Bulk load from frequency map
    loadFromFrequencies(wordFreqs) {
        for (const [word, freq] of Object.entries(wordFreqs)) {
            let current = this.root;
            for (const ch of word) {
                const idx = this._idx(ch);
                if (current.children[idx] === null) {
                    current.children[idx] = new TrieNode();
                }
                current = current.children[idx];
            }
            current.isEnd = true;
            current.frequency = freq;
            this.totalSearches += freq;
        }
    }

    // Navigate to the node at the end of prefix
    _findNode(prefix) {
        let current = this.root;
        for (const ch of prefix) {
            const idx = this._idx(ch);
            if (current.children[idx] === null) return null;
            current = current.children[idx];
        }
        return current;
    }

    // Get top-k completions
    autocomplete(prefix, k = 5) {
        const node = this._findNode(prefix);
        if (node === null) return [];

        const heap = new TopKHeap(k);
        this._collect(node, prefix, heap);
        return heap.extractAll().map(([freq, word]) => ({ word, frequency: freq }));
    }

    // DFS to collect completions into the heap
    _collect(node, word, heap) {
        if (node.isEnd) {
            heap.push(node.frequency, word);
        }
        for (let i = 0; i < 26; i++) {
            if (node.children[i] !== null) {
                this._collect(node.children[i], word + this._chr(i), heap);
            }
        }
    }

    // Get all completions (no limit)
    allCompletions(prefix) {
        const node = this._findNode(prefix);
        if (node === null) return [];
        const results = [];
        this._collectAll(node, prefix, results);
        return results.sort((a, b) => b.frequency - a.frequency);
    }

    _collectAll(node, word, results) {
        if (node.isEnd) {
            results.push({ word, frequency: node.frequency });
        }
        for (let i = 0; i < 26; i++) {
            if (node.children[i] !== null) {
                this._collectAll(node.children[i], word + this._chr(i), results);
            }
        }
    }
}

// === Demonstrations ===

// Demo 1: Build engine and autocomplete
console.log("=== Autocomplete Engine ===\n");

const engine = new AutocompleteEngine();

engine.loadFromFrequencies({
    "programming": 150, "project": 120, "problem": 95,
    "process": 80, "product": 75, "promise": 40,
    "profile": 35, "progress": 30, "program": 110,
    "python": 200, "performance": 60, "practice": 55,
    "pattern": 45, "parallel": 25, "parse": 20,
    "data": 180, "database": 140, "design": 130,
    "debug": 90, "deploy": 70, "develop": 160,
});

console.log("Dictionary loaded: 21 words\n");

const prefixes = ["pro", "pr", "p", "da", "de", "z"];
for (const prefix of prefixes) {
    const results = engine.autocomplete(prefix, 3);
    console.log(`"${prefix}" → top 3:`);
    for (const { word, frequency } of results) {
        console.log(`    ${word} (freq: ${frequency})`);
    }
    console.log("");
}

// Demo 2: Real-time search simulation
console.log("=== Real-Time Search Simulation ===\n");

const searchEngine = new AutocompleteEngine();

const searches = [
    "the", "the", "the", "there", "their", "them",
    "they", "the", "then", "these", "the", "there",
    "this", "think", "thing", "the", "the", "there",
];

console.log("Simulating search queries...");
for (const query of searches) {
    searchEngine.recordSearch(query);
}

console.log(`Total searches: ${searchEngine.totalSearches}\n`);

console.log(`Autocomplete for "th":`);
const thResults = searchEngine.autocomplete("th", 5);
for (const { word, frequency } of thResults) {
    console.log(`  ${word}: ${frequency} searches`);
}

console.log(`\nAutocomplete for "the":`);
const theResults = searchEngine.autocomplete("the", 5);
for (const { word, frequency } of theResults) {
    console.log(`  ${word}: ${frequency} searches`);
}

// Demo 3: Progressive typing
console.log("\n=== Progressive Typing ===\n");

const typed = "prog";
for (let i = 1; i <= typed.length; i++) {
    const prefix = typed.substring(0, i);
    const results = engine.autocomplete(prefix, 3);
    const display = results.map(r => r.word).join(", ");
    console.log(`  "${prefix}" → ${display || "(no results)"}`);
}

// Demo 4: Engine stats
console.log("\n=== Engine Architecture ===\n");
console.log("Component      | Purpose               | Complexity");
console.log("───────────────+───────────────────────+────────────");
console.log("Trie           | Prefix navigation      | O(m)");
console.log("DFS            | Collect completions    | O(total words in subtree)");
console.log("Min-Heap (k)   | Select top-k results   | O(n log k)");
console.log("Total          | autocomplete(prefix,k) | O(m + n log k)");
console.log("");
console.log("m = prefix length, n = words in subtree, k = results to return");

// Expected output:
// === Autocomplete Engine ===
//
// Dictionary loaded: 21 words
//
// "pro" → top 3:
//     programming (freq: 150)
//     project (freq: 120)
//     program (freq: 110)
// ...
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdbool.h>

#define ALPHA 26
#define MAX_WORD 100
#define MAX_RESULTS 10

typedef struct TrieNode {
    struct TrieNode *children[ALPHA];
    bool is_end;
    int frequency;
} TrieNode;

typedef struct {
    int frequency;
    char word[MAX_WORD];
} Result;

/* Trie operations */
TrieNode *create_node(void) {
    return calloc(1, sizeof(TrieNode));
}

void insert_with_freq(TrieNode *root, const char *word, int freq) {
    TrieNode *cur = root;
    for (int i = 0; word[i]; i++) {
        int idx = word[i] - 'a';
        if (!cur->children[idx]) cur->children[idx] = create_node();
        cur = cur->children[idx];
    }
    cur->is_end = true;
    cur->frequency = freq;
}

TrieNode *find_prefix(TrieNode *root, const char *prefix) {
    TrieNode *cur = root;
    for (int i = 0; prefix[i]; i++) {
        int idx = prefix[i] - 'a';
        if (!cur->children[idx]) return NULL;
        cur = cur->children[idx];
    }
    return cur;
}

/* Min-heap for top-k results */
typedef struct {
    Result data[MAX_RESULTS];
    int size;
    int k;
} TopKHeap;

void heap_swap(Result *a, Result *b) {
    Result t = *a; *a = *b; *b = t;
}

void heap_push(TopKHeap *h, int freq, const char *word) {
    if (h->size < h->k) {
        h->data[h->size] = (Result){freq, ""};
        strcpy(h->data[h->size].word, word);
        /* Bubble up */
        int i = h->size++;
        while (i > 0) {
            int p = (i-1)/2;
            if (h->data[p].frequency <= h->data[i].frequency) break;
            heap_swap(&h->data[p], &h->data[i]);
            i = p;
        }
    } else if (freq > h->data[0].frequency) {
        h->data[0] = (Result){freq, ""};
        strcpy(h->data[0].word, word);
        /* Sink down */
        int i = 0;
        while (1) {
            int s = i, l = 2*i+1, r = 2*i+2;
            if (l < h->size && h->data[l].frequency < h->data[s].frequency) s = l;
            if (r < h->size && h->data[r].frequency < h->data[s].frequency) s = r;
            if (s == i) break;
            heap_swap(&h->data[s], &h->data[i]);
            i = s;
        }
    }
}

/* Collect completions via DFS */
void collect(TrieNode *node, char *buffer, int depth, TopKHeap *heap) {
    if (node->is_end) {
        buffer[depth] = '\0';
        heap_push(heap, node->frequency, buffer);
    }
    for (int i = 0; i < ALPHA; i++) {
        if (node->children[i]) {
            buffer[depth] = 'a' + i;
            collect(node->children[i], buffer, depth + 1, heap);
        }
    }
}

/* Autocomplete */
void autocomplete(TrieNode *root, const char *prefix, int k) {
    TrieNode *node = find_prefix(root, prefix);
    if (!node) {
        printf("  \"%s\" -> (no results)\n", prefix);
        return;
    }

    TopKHeap heap = {.size = 0, .k = k};
    char buffer[MAX_WORD];
    strcpy(buffer, prefix);
    collect(node, buffer, (int)strlen(prefix), &heap);

    /* Sort results by frequency descending */
    for (int i = 0; i < heap.size - 1; i++) {
        for (int j = i + 1; j < heap.size; j++) {
            if (heap.data[j].frequency > heap.data[i].frequency) {
                heap_swap(&heap.data[i], &heap.data[j]);
            }
        }
    }

    printf("  \"%s\" -> top %d:\n", prefix, k);
    for (int i = 0; i < heap.size; i++) {
        printf("    %s (freq: %d)\n", heap.data[i].word, heap.data[i].frequency);
    }
}

void trie_free(TrieNode *node) {
    if (!node) return;
    for (int i = 0; i < ALPHA; i++) trie_free(node->children[i]);
    free(node);
}

int main(void) {
    printf("=== Autocomplete Engine ===\n\n");

    TrieNode *root = create_node();

    insert_with_freq(root, "programming", 150);
    insert_with_freq(root, "project", 120);
    insert_with_freq(root, "program", 110);
    insert_with_freq(root, "problem", 95);
    insert_with_freq(root, "process", 80);
    insert_with_freq(root, "product", 75);
    insert_with_freq(root, "python", 200);
    insert_with_freq(root, "data", 180);
    insert_with_freq(root, "database", 140);
    insert_with_freq(root, "design", 130);
    insert_with_freq(root, "develop", 160);

    autocomplete(root, "pro", 3);
    printf("\n");
    autocomplete(root, "p", 3);
    printf("\n");
    autocomplete(root, "da", 3);
    printf("\n");
    autocomplete(root, "z", 3);

    trie_free(root);
    return 0;
}

/* Expected output:
   === Autocomplete Engine ===

     "pro" -> top 3:
       programming (freq: 150)
       project (freq: 120)
       program (freq: 110)

     "p" -> top 3:
       python (freq: 200)
       programming (freq: 150)
       project (freq: 120)
   ...
*/
```

## Explanation

### How the components work together

```
autocomplete("pro", k=3):

1. TRIE: Navigate root → p → r → o         O(3)
2. DFS:  From 'o' node, find all completions:
         programming(150), project(120), program(110),
         problem(95), process(80), product(75)    O(subtree size)
3. HEAP: Maintain min-heap of size 3:
         Insert programming(150) → [150]
         Insert project(120) → [120, 150]
         Insert program(110) → [110, 120, 150]
         See problem(95) → 95 < 110 (heap min) → skip
         See process(80) → skip
         See product(75) → skip                   O(n log k)
4. RESULT: Extract heap → [programming, project, program]
```

### Complexity

| Operation | Time | Breakdown |
|-----------|------|-----------|
| recordSearch | O(m) | Trie insert, m = word length |
| autocomplete | O(m + n log k) | m = prefix, n = subtree words, k = results |
| Space | O(total characters) | Trie storage |

### Optimization: store top-k at each node

For production systems, traversing the entire subtree is too slow. Instead, store the top-k results at each internal node:

```
Node for "pro":
  topK = [("programming", 150), ("project", 120), ("program", 110)]

autocomplete("pro", 3) → just return node.topK!  O(m) only!
```

This makes queries O(m) but increases insert cost and memory.

## Caution

- **Frequency updates need heap maintenance.** If a word's frequency changes, the heap at internal nodes becomes stale. Real systems handle this with periodic rebuilds or lazy updates.
- **Memory grows with vocabulary.** A trie with millions of words uses significant memory. Consider compressed tries (radix trees) for production.
- **Case sensitivity.** Our engine only handles lowercase. Normalize input before inserting and querying.

## Tips

- This capstone combines Phase 11 (heaps) and Phase 21 (tries) into a practical system. Google's autocomplete uses similar principles at massive scale.
- In interviews, "design an autocomplete system" is a classic system design question. The trie + heap answer shows algorithmic depth.

## Practice exercises

1. **Fuzzy matching:** Modify the engine to handle typos. If "progam" is typed, suggest "program". (Hint: allow one character substitution/insertion/deletion during trie traversal — similar to edit distance.)

2. **Recent searches:** Add recency bias — more recent searches rank higher. Use a combination of frequency and timestamp.

3. **Phrase autocomplete:** Extend to multi-word phrases. "how to" should suggest "how to cook", "how to code". How does the trie structure change?
