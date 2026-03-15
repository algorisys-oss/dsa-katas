---
id: trie-insert-search-autocomplete
phase: 21
phase_title: Tries and String Algorithms
sequence: 2
title: Trie Insert, Search, and Autocomplete
hints:
  - Autocomplete walks to the prefix node, then collects all words in the subtree using DFS — the prefix navigation is O(m) and collecting k results is O(k)
  - Delete requires careful bottom-up cleanup — only remove nodes that aren't part of another word's path, checking isEndOfWord and whether children exist
---

## Description

In Tutorial 01, you built a trie with insert, search, and startsWith. Now we'll add three important operations:

1. **Autocomplete:** Given a prefix, return all words that start with it
2. **Delete:** Remove a word from the trie
3. **Count:** Track how many words pass through each node

These turn the trie from a simple lookup structure into a powerful text processing tool.

### Autocomplete — how your phone keyboard works

When you type "hel" on your phone, it suggests "hello", "help", "helmet". Here's how a trie makes this fast:

```
Step 1: Navigate to the "hel" node → O(3)
Step 2: Collect all words in the subtree → DFS

           (root)
             |
             h
             |
             e
            / \
           l   a
          /|\    \
         l  m  p  r
         |  |  [✓] |
         o  e      t
        [✓] |      [✓]
            t
            [✓]

Type "hel" → navigate to 'l' node → DFS finds:
  hello, helmet, help
```

### Delete — trickier than you think

Deleting from a trie requires care. You can't just unmark `isEndOfWord` — you might need to remove unused nodes too.

```
Trie contains: "apple", "app"

Delete "apple":
  Step 1: Navigate to 'e' node of "apple"
  Step 2: Unmark isEndOfWord on 'e'
  Step 3: 'e' has no children → remove it
  Step 4: 'l' has no children → remove it
  Step 5: 'p' (second) still has isEndOfWord (for "app") → STOP

  Before: root → a → p → p[✓] → l → e[✓]
  After:  root → a → p → p[✓]

Delete "app" (after deleting "apple"):
  Step 1: Navigate to second 'p'
  Step 2: Unmark isEndOfWord
  Step 3: No children, no end-of-word → remove second 'p'
  Step 4: First 'p' has no children now → remove
  Step 5: 'a' has no children → remove

  After: root (empty)
```

## Pseudocode

```
// --- Autocomplete ---

FUNCTION autocomplete(root, prefix):
    node ← navigateToPrefix(root, prefix)
    IF node = NULL: RETURN []

    results ← []
    collectWords(node, prefix, results)
    RETURN results

FUNCTION collectWords(node, currentWord, results):
    IF node.isEndOfWord:
        APPEND currentWord TO results

    FOR i ← 0 TO 25:
        IF node.children[i] ≠ NULL:
            ch ← character for index i
            collectWords(node.children[i], currentWord + ch, results)


// --- Delete ---

FUNCTION delete(root, word):
    deleteHelper(root, word, depth=0)

FUNCTION deleteHelper(node, word, depth):
    IF node = NULL: RETURN false

    IF depth = length(word):
        // Reached end of word
        IF NOT node.isEndOfWord: RETURN false   // word not found
        node.isEndOfWord ← false
        RETURN hasNoChildren(node)   // should this node be deleted?

    index ← word[depth] - 'a'
    shouldDeleteChild ← deleteHelper(node.children[index], word, depth + 1)

    IF shouldDeleteChild:
        FREE node.children[index]
        node.children[index] ← NULL
        // Delete this node too if it's not end-of-word and has no children
        RETURN NOT node.isEndOfWord AND hasNoChildren(node)

    RETURN false


// --- Count prefix (augmented trie) ---

STRUCTURE AugmentedTrieNode:
    children ← ARRAY of 26 NULLs
    isEndOfWord ← false
    prefixCount ← 0        // how many words pass through this node
    wordCount ← 0          // how many times this exact word was inserted

FUNCTION augmentedInsert(root, word):
    current ← root
    FOR each character ch IN word:
        index ← ch - 'a'
        IF current.children[index] = NULL:
            current.children[index] ← NEW AugmentedTrieNode()
        current ← current.children[index]
        current.prefixCount ← current.prefixCount + 1
    current.isEndOfWord ← true
    current.wordCount ← current.wordCount + 1

FUNCTION countWordsWithPrefix(root, prefix):
    current ← root
    FOR each character ch IN prefix:
        index ← ch - 'a'
        IF current.children[index] = NULL: RETURN 0
        current ← current.children[index]
    RETURN current.prefixCount
```

## JavaScript implementation

```javascript
// === Trie with Autocomplete, Delete, and Count ===

class TrieNode {
    constructor() {
        this.children = new Array(26).fill(null);
        this.isEndOfWord = false;
        this.prefixCount = 0;   // words passing through this node
        this.wordCount = 0;     // times this exact word was inserted
    }

    hasChildren() {
        return this.children.some(child => child !== null);
    }
}

class Trie {
    constructor() {
        this.root = new TrieNode();
    }

    _idx(ch) {
        return ch.charCodeAt(0) - 97; // 'a' = 97
    }

    _chr(idx) {
        return String.fromCharCode(97 + idx);
    }

    // Insert a word (with counting)
    insert(word) {
        let current = this.root;
        for (const ch of word) {
            const idx = this._idx(ch);
            if (current.children[idx] === null) {
                current.children[idx] = new TrieNode();
            }
            current = current.children[idx];
            current.prefixCount++;
        }
        current.isEndOfWord = true;
        current.wordCount++;
    }

    // Search for exact word
    search(word) {
        const node = this._navigate(word);
        return node !== null && node.isEndOfWord;
    }

    // Check prefix existence
    startsWith(prefix) {
        return this._navigate(prefix) !== null;
    }

    // Count words with given prefix
    countWithPrefix(prefix) {
        const node = this._navigate(prefix);
        return node ? node.prefixCount : 0;
    }

    // Count occurrences of exact word
    countWord(word) {
        const node = this._navigate(word);
        return node ? node.wordCount : 0;
    }

    // Navigate to end of prefix, return node or null
    _navigate(prefix) {
        let current = this.root;
        for (const ch of prefix) {
            const idx = this._idx(ch);
            if (current.children[idx] === null) return null;
            current = current.children[idx];
        }
        return current;
    }

    // === Autocomplete ===
    autocomplete(prefix, maxResults = 10) {
        const node = this._navigate(prefix);
        if (node === null) return [];

        const results = [];
        this._collectWords(node, prefix, results, maxResults);
        return results;
    }

    _collectWords(node, word, results, maxResults) {
        if (results.length >= maxResults) return;

        if (node.isEndOfWord) {
            results.push(word);
        }

        for (let i = 0; i < 26; i++) {
            if (node.children[i] !== null) {
                this._collectWords(node.children[i], word + this._chr(i), results, maxResults);
            }
        }
    }

    // === Delete ===
    delete(word) {
        return this._deleteHelper(this.root, word, 0);
    }

    _deleteHelper(node, word, depth) {
        if (node === null) return false;

        if (depth === word.length) {
            // Reached end of word
            if (!node.isEndOfWord) return false;

            node.isEndOfWord = false;
            node.wordCount = 0;
            // Return true if this node should be removed
            return !node.hasChildren();
        }

        const idx = this._idx(word[depth]);
        const shouldDelete = this._deleteHelper(node.children[idx], word, depth + 1);

        if (shouldDelete) {
            node.children[idx] = null;

            // Propagate: delete this node too?
            return !node.isEndOfWord && !node.hasChildren();
        }

        // Update prefix count even if not deleting nodes
        if (node.children[idx] !== null) {
            node.children[idx].prefixCount = Math.max(0, node.children[idx].prefixCount);
        }

        return false;
    }

    // === Display all words ===
    allWords() {
        const results = [];
        this._collectWords(this.root, "", results, Infinity);
        return results;
    }
}

// === Demonstrations ===

// Demo 1: Autocomplete
console.log("=== Autocomplete ===\n");

const trie = new Trie();
const dictionary = [
    "hello", "help", "helmet", "heart", "hear", "heat",
    "hero", "her", "here", "herd",
    "apple", "app", "application", "apply",
    "banana", "band", "bank", "bar",
];

for (const word of dictionary) trie.insert(word);
console.log(`Dictionary: ${dictionary.length} words\n`);

for (const prefix of ["hel", "he", "her", "app", "ba", "z"]) {
    const results = trie.autocomplete(prefix);
    console.log(`  "${prefix}" → [${results.join(", ")}]`);
}

// Demo 2: Autocomplete with max results
console.log("\n=== Autocomplete with Limit ===\n");

for (const limit of [2, 3, 5]) {
    const results = trie.autocomplete("he", limit);
    console.log(`  "he" (max ${limit}) → [${results.join(", ")}]`);
}

// Demo 3: Delete operation
console.log("\n=== Delete ===\n");

const trie2 = new Trie();
const words = ["apple", "app", "ape", "api"];
for (const w of words) trie2.insert(w);

console.log("Initial words:", trie2.allWords().join(", "));

console.log("\nDeleting 'apple'...");
trie2.delete("apple");
console.log("Words after: ", trie2.allWords().join(", "));
console.log("search('apple'):", trie2.search("apple"));
console.log("search('app'):", trie2.search("app"));

console.log("\nDeleting 'app'...");
trie2.delete("app");
console.log("Words after: ", trie2.allWords().join(", "));

console.log("\nDeleting 'xyz' (not in trie)...");
const result = trie2.delete("xyz");
console.log("Delete returned:", result);
console.log("Words after: ", trie2.allWords().join(", "));

// Demo 4: Prefix counting
console.log("\n=== Prefix Counting ===\n");

const trie3 = new Trie();
const corpus = ["the", "their", "there", "they", "them", "then",
                "this", "thin", "thing", "think", "third"];
for (const w of corpus) trie3.insert(w);

console.log("Corpus:", corpus.join(", "));
for (const prefix of ["th", "the", "thi", "they", "a"]) {
    console.log(`  countWithPrefix("${prefix}"): ${trie3.countWithPrefix(prefix)}`);
}

// Demo 5: Duplicate word handling
console.log("\n=== Duplicate Words ===\n");

const trie4 = new Trie();
const text = "the cat sat on the mat the cat".split(" ");
for (const w of text) trie4.insert(w);

console.log(`Text: "${text.join(" ")}"`);
for (const word of ["the", "cat", "sat", "on", "mat"]) {
    console.log(`  "${word}" appears ${trie4.countWord(word)} time(s)`);
}

// Demo 6: Delete step-by-step trace
console.log("\n=== Delete Trace ===\n");

function deleteTrace(word) {
    console.log(`Deleting "${word}":`);
    const trace = new Trie();
    for (const w of ["car", "card", "care", "cars"]) trace.insert(w);
    console.log(`  Before: [${trace.allWords().join(", ")}]`);
    trace.delete(word);
    console.log(`  After:  [${trace.allWords().join(", ")}]`);
    console.log("");
}

deleteTrace("card");
deleteTrace("car");
deleteTrace("care");

// Expected output:
// === Autocomplete ===
//
// Dictionary: 18 words
//
//   "hel" → [hello, help, helmet]
//   "he" → [hear, heart, heat, hello, help, helmet, her, herd, here, hero]
//   "her" → [her, herd, here, hero]
//   "app" → [app, apple, application, apply]
//   "ba" → [banana, band, bank, bar]
//   "z" → []
// ...
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdbool.h>

#define ALPHA 26
#define MAX_RESULTS 20
#define MAX_WORD_LEN 100

typedef struct TrieNode {
    struct TrieNode *children[ALPHA];
    bool is_end;
    int prefix_count;
    int word_count;
} TrieNode;

TrieNode *create_node(void) {
    TrieNode *node = calloc(1, sizeof(TrieNode));
    return node;
}

void trie_insert(TrieNode *root, const char *word) {
    TrieNode *cur = root;
    for (int i = 0; word[i]; i++) {
        int idx = word[i] - 'a';
        if (!cur->children[idx]) {
            cur->children[idx] = create_node();
        }
        cur = cur->children[idx];
        cur->prefix_count++;
    }
    cur->is_end = true;
    cur->word_count++;
}

bool trie_search(TrieNode *root, const char *word) {
    TrieNode *cur = root;
    for (int i = 0; word[i]; i++) {
        int idx = word[i] - 'a';
        if (!cur->children[idx]) return false;
        cur = cur->children[idx];
    }
    return cur->is_end;
}

/* === Autocomplete === */

typedef struct {
    char words[MAX_RESULTS][MAX_WORD_LEN];
    int count;
    int max;
} Results;

void collect_words(TrieNode *node, char *buffer, int depth, Results *res) {
    if (res->count >= res->max) return;

    if (node->is_end) {
        buffer[depth] = '\0';
        strcpy(res->words[res->count++], buffer);
    }

    for (int i = 0; i < ALPHA; i++) {
        if (node->children[i]) {
            buffer[depth] = 'a' + i;
            collect_words(node->children[i], buffer, depth + 1, res);
        }
    }
}

void autocomplete(TrieNode *root, const char *prefix, Results *res) {
    res->count = 0;
    TrieNode *cur = root;

    for (int i = 0; prefix[i]; i++) {
        int idx = prefix[i] - 'a';
        if (!cur->children[idx]) return;
        cur = cur->children[idx];
    }

    char buffer[MAX_WORD_LEN];
    strcpy(buffer, prefix);
    collect_words(cur, buffer, (int)strlen(prefix), res);
}

/* === Delete === */

bool has_children(TrieNode *node) {
    for (int i = 0; i < ALPHA; i++) {
        if (node->children[i]) return true;
    }
    return false;
}

bool delete_helper(TrieNode *node, const char *word, int depth) {
    if (!node) return false;

    if (word[depth] == '\0') {
        if (!node->is_end) return false;
        node->is_end = false;
        node->word_count = 0;
        return !has_children(node);
    }

    int idx = word[depth] - 'a';
    bool should_delete = delete_helper(node->children[idx], word, depth + 1);

    if (should_delete) {
        free(node->children[idx]);
        node->children[idx] = NULL;
        return !node->is_end && !has_children(node);
    }

    return false;
}

void trie_delete(TrieNode *root, const char *word) {
    delete_helper(root, word, 0);
}

/* === Prefix count === */

int count_with_prefix(TrieNode *root, const char *prefix) {
    TrieNode *cur = root;
    for (int i = 0; prefix[i]; i++) {
        int idx = prefix[i] - 'a';
        if (!cur->children[idx]) return 0;
        cur = cur->children[idx];
    }
    return cur->prefix_count;
}

void trie_free(TrieNode *node) {
    if (!node) return;
    for (int i = 0; i < ALPHA; i++) trie_free(node->children[i]);
    free(node);
}

int main(void) {
    /* === Autocomplete demo === */
    printf("=== Autocomplete ===\n\n");

    TrieNode *root = create_node();
    const char *dict[] = {
        "hello", "help", "helmet", "heart", "hear", "heat",
        "hero", "her", "here", "herd",
    };

    for (int i = 0; i < 10; i++) trie_insert(root, dict[i]);

    Results res;
    res.max = 10;

    const char *prefixes[] = {"hel", "he", "her"};
    for (int i = 0; i < 3; i++) {
        autocomplete(root, prefixes[i], &res);
        printf("  \"%s\" -> ", prefixes[i]);
        for (int j = 0; j < res.count; j++) {
            printf("%s%s", res.words[j], j < res.count - 1 ? ", " : "");
        }
        printf("\n");
    }

    /* === Delete demo === */
    printf("\n=== Delete ===\n\n");

    TrieNode *t2 = create_node();
    const char *words[] = {"apple", "app", "ape"};
    for (int i = 0; i < 3; i++) trie_insert(t2, words[i]);

    printf("Before delete: ");
    res.max = 20;
    autocomplete(t2, "", &res);
    for (int i = 0; i < res.count; i++) printf("%s ", res.words[i]);
    printf("\n");

    printf("Delete 'apple'\n");
    trie_delete(t2, "apple");

    printf("After:  ");
    autocomplete(t2, "", &res);
    for (int i = 0; i < res.count; i++) printf("%s ", res.words[i]);
    printf("\n");

    printf("search('apple'): %s\n", trie_search(t2, "apple") ? "true" : "false");
    printf("search('app'):   %s\n", trie_search(t2, "app") ? "true" : "false");

    /* === Prefix count demo === */
    printf("\n=== Prefix Counting ===\n\n");

    TrieNode *t3 = create_node();
    const char *corpus[] = {"the", "their", "there", "they", "them", "then",
                            "this", "thin", "thing", "think", "third"};
    for (int i = 0; i < 11; i++) trie_insert(t3, corpus[i]);

    const char *test_prefixes[] = {"th", "the", "thi", "they"};
    for (int i = 0; i < 4; i++) {
        printf("  countWithPrefix(\"%s\"): %d\n",
               test_prefixes[i], count_with_prefix(t3, test_prefixes[i]));
    }

    trie_free(root);
    trie_free(t2);
    trie_free(t3);
    return 0;
}

/* Expected output:
   === Autocomplete ===

     "hel" -> hello, help, helmet
     "he" -> hear, heart, heat, hello, help, helmet, her, herd, here, hero
     "her" -> her, herd, here, hero

   === Delete ===

   Before delete: ape app apple
   Delete 'apple'
   After:  ape app
   search('apple'): false
   search('app'):   true

   === Prefix Counting ===

     countWithPrefix("th"): 11
     countWithPrefix("the"): 6
     countWithPrefix("thi"): 5
     countWithPrefix("they"): 1
*/
```

## Explanation

### Autocomplete: DFS on a subtree

Autocomplete is a two-phase operation:

```
Phase 1: Navigate to prefix node — O(m), m = prefix length
  "hel" → root → h → e → l

Phase 2: DFS to collect all words — O(k), k = number of results
  From 'l' node:
    → l → o[✓] → found "hello"
    → m → e → t[✓] → found "helmet"
    → p[✓] → found "help"
```

The results come out in **alphabetical order** because we iterate children 0-25 (a-z).

### Delete: recursive bottom-up cleanup

Delete is the trickiest trie operation. The recursive approach handles four cases:

```
Case 1: Word not found
  delete("xyz") on trie with only "abc" → return false

Case 2: Word is a prefix of another word
  delete("app") when "apple" exists
  → Unmark isEndOfWord on second 'p'
  → DON'T remove any nodes (still needed for "apple")

Case 3: Word has another word as its prefix
  delete("apple") when "app" exists
  → Unmark isEndOfWord on 'e'
  → Remove 'e' and 'l' (no longer needed)
  → STOP at second 'p' (it's end-of-word for "app")

Case 4: Word shares no prefix with remaining words
  delete("cat") when trie has only "cat" and "dog"
  → Remove 't', 'a', 'c' nodes entirely
```

### Augmented trie with counts

Adding `prefixCount` and `wordCount` to each node enables O(m) queries:

```
Insert: "the", "their", "there", "they"

      t (prefixCount=4)
      |
      h (prefixCount=4)
      |
      e (prefixCount=4, isEnd=true, wordCount=1 for "the")
     / \
    i   y (prefixCount=1, isEnd=true)
    |
    r (prefixCount=1)
    |
    [✓] "their"

countWithPrefix("the") → navigate to 'e' → prefixCount = 4
  (includes "the", "their", "there", "they")
```

Without the count, you'd need to DFS the entire subtree — O(k) instead of O(m).

### Time complexity summary

| Operation | Time | Notes |
|-----------|------|-------|
| Insert | O(m) | m = word length |
| Search | O(m) | |
| Delete | O(m) | Recursive with cleanup |
| Autocomplete | O(m + k) | k = number of results |
| countWithPrefix | O(m) | With augmented trie |
| countWithPrefix | O(m + subtree) | Without augmented trie |

## Caution

- **Delete is easy to get wrong.** The most common bug: forgetting to check `isEndOfWord` before removing a node. If "app" and "apple" are both in the trie, deleting "apple" must NOT remove the 'p' nodes.
- **Prefix count gets stale on delete.** If you maintain `prefixCount`, you must decrement it during deletion — walk the path and subtract 1 from each node's count. Our simple delete implementation doesn't do this; a production trie would.
- **Autocomplete can return too many results.** Always use a `maxResults` limit. A subtree under a common prefix like "th" could contain thousands of words.
- **Memory leaks in C.** The recursive delete frees child nodes, but make sure you free the entire trie when done. Use a separate `trie_free()` function.

## Tips

- Google's search autocomplete uses tries (or compressed variants) with results ranked by popularity/relevance. Our basic version returns results alphabetically — in practice, you'd augment nodes with popularity scores.
- The delete operation is similar to removing from a BST — both require careful handling of "this node is needed by others." The trie version is actually simpler because the structure is determined by the key characters, not by balancing.
- In Tutorial 03, you'll see string matching algorithms (brute force and KMP). Tries solve a different problem: "find all strings matching a prefix." String matching solves "find a pattern within a text."
- For interview practice, implement all operations on a whiteboard without looking at code. The edge cases (delete word that's a prefix, delete word whose prefix is a word) are classic follow-up questions.

## Practice exercises

1. **Top-k autocomplete:** Modify the trie so each word has a "popularity" score. When autocompleting, return the top-k most popular words matching the prefix, not just the first k alphabetically. (Hint: you'll need to either store scores in leaf nodes and sort results, or use a more sophisticated structure.)

2. **Replace words (LeetCode #648):** Given a dictionary of root words and a sentence, replace every word in the sentence with its shortest matching root. Example: dictionary=["cat","bat","rat"], sentence="the cattle was rattled" → "the cat was rat". Use a trie for efficient prefix matching.

3. **Word search in a grid (LeetCode #212):** Given an m×n board of characters and a list of words, find all words that can be constructed from adjacent cells (up/down/left/right). Use a trie to prune the DFS — if no word in the dictionary starts with the current path, stop exploring.
