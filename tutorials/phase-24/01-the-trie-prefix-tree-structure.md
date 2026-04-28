---
id: trie-prefix-tree
phase: 24
phase_title: Tries and String Algorithms
sequence: 1
title: The Trie — Prefix Tree Structure
hints:
  - A trie stores strings character by character along tree edges — shared prefixes share the same path, making prefix lookups O(m) where m is the word length, regardless of how many words are stored
  - Each node has up to 26 children (for lowercase English), and a boolean flag marks whether the path from root to that node forms a complete word
---

## Description

Imagine a phone's contact list with thousands of names. When you type "Al", it instantly shows "Alice", "Albert", "Alex". Type "Ale", and it narrows to "Alex". How does it search so fast?

The answer is a **trie** (pronounced "try", from re**trie**val). A trie is a tree-like data structure where each node represents a **single character**, and paths from root to nodes spell out strings. Words that share a prefix share the same path.

### The dictionary analogy

Think of a physical dictionary. To find "cat", you:
1. Open to the "C" section
2. Within C, find "CA"
3. Within CA, find "CAT"

A trie works exactly like this — each level narrows the search by one character.

```
              (root)
            /   |   \
           a    c    d
          /     |     \
         p     a      o
        / \    |       \
       p   e  t        g
       |       |
       l      [s]
       e
      [✓]     [✓]      [✓]

Words stored: "apple", "ape", "cat", "cats", "dog"
[✓] marks end-of-word nodes
```

### Why not just use a hash table?

Hash tables can check if a word exists in O(1) average time. But they can't efficiently answer:
- "What words start with 'pre'?" — a trie walks to the "pre" node and collects all descendants
- "What's the longest common prefix of these words?" — a trie makes this trivial
- "Is any prefix of this word in the dictionary?" — one traversal checks all prefixes

```
Operation              | Hash Table  | Trie       | Sorted Array
-----------------------+-------------+------------+------------------
Exact lookup           | O(1) avg    | O(m)       | O(m log n)
Prefix search          | O(n) scan!  | O(m + k)   | O(m log n + k)
Autocomplete (top k)   | O(n) scan!  | O(m + k)   | O(m log n + k)
Insert                 | O(m) avg    | O(m)       | O(n) shift!

m = word length, n = number of words, k = number of results
```

Tries win decisively for prefix-based operations.

### Structure of a trie node

Each trie node has:
1. **Children:** An array (or map) of up to 26 child pointers (for lowercase English letters)
2. **End-of-word flag:** A boolean that marks "a complete word ends here"
3. **(Optional) Value:** Data associated with the word (like a dictionary definition)

```
TrieNode {
    children: array of 26 TrieNode pointers (one per letter a-z)
    isEndOfWord: boolean
}

Root node → children[0] = 'a' node
                          → children[15] = 'p' node
                                           → children[15] = 'p' node
                                                            → ...
```

The root node is empty — it represents the "start" before any character.

## Pseudocode

```
// --- Trie node structure ---

STRUCTURE TrieNode:
    children ← ARRAY of 26 NULLs   // one slot per letter a-z
    isEndOfWord ← false

// --- Create a new trie ---

FUNCTION createTrie():
    RETURN NEW TrieNode()   // root node

// --- Insert a word ---

FUNCTION insert(root, word):
    current ← root
    FOR each character ch IN word:
        index ← ch - 'a'
        IF current.children[index] = NULL:
            current.children[index] ← NEW TrieNode()
        current ← current.children[index]
    current.isEndOfWord ← true

// --- Search for exact word ---

FUNCTION search(root, word):
    current ← root
    FOR each character ch IN word:
        index ← ch - 'a'
        IF current.children[index] = NULL:
            RETURN false
        current ← current.children[index]
    RETURN current.isEndOfWord

// --- Check if any word starts with prefix ---

FUNCTION startsWith(root, prefix):
    current ← root
    FOR each character ch IN prefix:
        index ← ch - 'a'
        IF current.children[index] = NULL:
            RETURN false
        current ← current.children[index]
    RETURN true

// --- Count words with given prefix ---

FUNCTION countWordsWithPrefix(node):
    count ← 0
    IF node.isEndOfWord: count ← 1
    FOR each child IN node.children:
        IF child ≠ NULL:
            count ← count + countWordsWithPrefix(child)
    RETURN count
```

## JavaScript implementation

```javascript
// === Trie Data Structure ===

class TrieNode {
    constructor() {
        this.children = new Array(26).fill(null);
        this.isEndOfWord = false;
    }
}

class Trie {
    constructor() {
        this.root = new TrieNode();
    }

    // Convert character to index (0-25)
    _charIndex(ch) {
        return ch.charCodeAt(0) - "a".charCodeAt(0);
    }

    // Insert a word into the trie
    insert(word) {
        let current = this.root;
        for (const ch of word) {
            const idx = this._charIndex(ch);
            if (current.children[idx] === null) {
                current.children[idx] = new TrieNode();
            }
            current = current.children[idx];
        }
        current.isEndOfWord = true;
    }

    // Search for an exact word
    search(word) {
        const node = this._findNode(word);
        return node !== null && node.isEndOfWord;
    }

    // Check if any word starts with the given prefix
    startsWith(prefix) {
        return this._findNode(prefix) !== null;
    }

    // Navigate to the node at the end of a prefix
    _findNode(prefix) {
        let current = this.root;
        for (const ch of prefix) {
            const idx = this._charIndex(ch);
            if (current.children[idx] === null) return null;
            current = current.children[idx];
        }
        return current;
    }

    // Collect all words under a given node
    _collectWords(node, prefix, results) {
        if (node.isEndOfWord) {
            results.push(prefix);
        }
        for (let i = 0; i < 26; i++) {
            if (node.children[i] !== null) {
                const ch = String.fromCharCode("a".charCodeAt(0) + i);
                this._collectWords(node.children[i], prefix + ch, results);
            }
        }
    }

    // Get all words with a given prefix
    getWordsWithPrefix(prefix) {
        const node = this._findNode(prefix);
        if (node === null) return [];
        const results = [];
        this._collectWords(node, prefix, results);
        return results;
    }

    // Count total words in trie
    countWords(node = this.root) {
        let count = node.isEndOfWord ? 1 : 0;
        for (const child of node.children) {
            if (child !== null) count += this.countWords(child);
        }
        return count;
    }

    // Visualize the trie structure
    display(node = this.root, prefix = "", indent = "") {
        if (node.isEndOfWord) {
            console.log(`${indent}[${prefix}] ✓`);
        }
        for (let i = 0; i < 26; i++) {
            if (node.children[i] !== null) {
                const ch = String.fromCharCode("a".charCodeAt(0) + i);
                console.log(`${indent}${ch}:`);
                this.display(node.children[i], prefix + ch, indent + "  ");
            }
        }
    }
}

// === Demonstrations ===

// Demo 1: Basic operations
console.log("=== Trie — Basic Operations ===\n");

const trie = new Trie();
const words = ["apple", "ape", "api", "bat", "ball", "band", "ban"];

console.log("Inserting words:", words.join(", "));
for (const word of words) {
    trie.insert(word);
}

console.log("\nSearch results:");
for (const word of ["apple", "app", "ape", "bat", "ban", "band", "bang", "cat"]) {
    console.log(`  search("${word}"): ${trie.search(word)}`);
}

console.log("\nPrefix checks:");
for (const prefix of ["ap", "app", "ba", "ban", "cat"]) {
    console.log(`  startsWith("${prefix}"): ${trie.startsWith(prefix)}`);
}

// Demo 2: Prefix retrieval
console.log("\n=== Words With Prefix ===\n");

for (const prefix of ["ap", "ba", "ban", "c"]) {
    const matches = trie.getWordsWithPrefix(prefix);
    console.log(`  "${prefix}" → [${matches.join(", ")}]`);
}

// Demo 3: Trie structure visualization
console.log("\n=== Trie Structure ===\n");
trie.display();

// Demo 4: Step-by-step insert trace
console.log("\n=== Insert Trace ===\n");

function insertTrace(trie, word) {
    let current = trie.root;
    const steps = [];

    for (let i = 0; i < word.length; i++) {
        const ch = word[i];
        const idx = ch.charCodeAt(0) - "a".charCodeAt(0);
        const existed = current.children[idx] !== null;

        if (!existed) {
            current.children[idx] = new TrieNode();
        }
        current = current.children[idx];
        steps.push(`${ch} ${existed ? "(existed)" : "(created)"}`);
    }
    current.isEndOfWord = true;

    console.log(`  insert("${word}"): ${steps.join(" → ")} → mark end`);
}

const trie2 = new Trie();
for (const word of ["cat", "car", "card", "care", "dog"]) {
    insertTrace(trie2, word);
}

// Demo 5: Shared prefixes save space
console.log("\n=== Space Efficiency ===\n");

const words2 = ["prefix", "preface", "prepare", "present", "press", "pretty"];
const trie3 = new Trie();
for (const w of words2) trie3.insert(w);

function countNodes(node) {
    let count = 1;
    for (const child of node.children) {
        if (child !== null) count += countNodes(child);
    }
    return count;
}

const totalChars = words2.reduce((sum, w) => sum + w.length, 0);
const nodes = countNodes(trie3.root);
console.log(`Words: ${words2.join(", ")}`);
console.log(`Total characters: ${totalChars}`);
console.log(`Trie nodes: ${nodes} (shared prefixes save ${totalChars - nodes + 1} nodes)`);

// Expected output:
// === Trie — Basic Operations ===
//
// Inserting words: apple, ape, api, bat, ball, band, ban
//
// Search results:
//   search("apple"): true
//   search("app"): false
//   search("ape"): true
//   search("bat"): true
//   search("ban"): true
//   search("band"): true
//   search("bang"): false
//   search("cat"): false
//
// Prefix checks:
//   startsWith("ap"): true
//   startsWith("app"): true
//   startsWith("ba"): true
//   startsWith("ban"): true
//   startsWith("cat"): false
// ...
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdbool.h>

#define ALPHABET_SIZE 26

typedef struct TrieNode {
    struct TrieNode *children[ALPHABET_SIZE];
    bool is_end_of_word;
} TrieNode;

/* Create a new trie node */
TrieNode *create_node(void) {
    TrieNode *node = malloc(sizeof(TrieNode));
    node->is_end_of_word = false;
    for (int i = 0; i < ALPHABET_SIZE; i++) {
        node->children[i] = NULL;
    }
    return node;
}

/* Insert a word */
void trie_insert(TrieNode *root, const char *word) {
    TrieNode *current = root;

    for (int i = 0; word[i] != '\0'; i++) {
        int idx = word[i] - 'a';
        if (current->children[idx] == NULL) {
            current->children[idx] = create_node();
        }
        current = current->children[idx];
    }
    current->is_end_of_word = true;
}

/* Search for an exact word */
bool trie_search(TrieNode *root, const char *word) {
    TrieNode *current = root;

    for (int i = 0; word[i] != '\0'; i++) {
        int idx = word[i] - 'a';
        if (current->children[idx] == NULL) {
            return false;
        }
        current = current->children[idx];
    }
    return current->is_end_of_word;
}

/* Check if any word starts with prefix */
bool trie_starts_with(TrieNode *root, const char *prefix) {
    TrieNode *current = root;

    for (int i = 0; prefix[i] != '\0'; i++) {
        int idx = prefix[i] - 'a';
        if (current->children[idx] == NULL) {
            return false;
        }
        current = current->children[idx];
    }
    return true;
}

/* Count all words in the trie */
int trie_count(TrieNode *node) {
    if (node == NULL) return 0;

    int count = node->is_end_of_word ? 1 : 0;
    for (int i = 0; i < ALPHABET_SIZE; i++) {
        count += trie_count(node->children[i]);
    }
    return count;
}

/* Count nodes in the trie */
int count_nodes(TrieNode *node) {
    if (node == NULL) return 0;

    int count = 1;
    for (int i = 0; i < ALPHABET_SIZE; i++) {
        count += count_nodes(node->children[i]);
    }
    return count;
}

/* Display words with given prefix */
void collect_words(TrieNode *node, char *buffer, int depth) {
    if (node == NULL) return;

    if (node->is_end_of_word) {
        buffer[depth] = '\0';
        printf("    %s\n", buffer);
    }

    for (int i = 0; i < ALPHABET_SIZE; i++) {
        if (node->children[i] != NULL) {
            buffer[depth] = 'a' + i;
            collect_words(node->children[i], buffer, depth + 1);
        }
    }
}

void words_with_prefix(TrieNode *root, const char *prefix) {
    TrieNode *current = root;

    for (int i = 0; prefix[i] != '\0'; i++) {
        int idx = prefix[i] - 'a';
        if (current->children[idx] == NULL) {
            printf("  \"%s\" → (none)\n", prefix);
            return;
        }
        current = current->children[idx];
    }

    printf("  \"%s\" →\n", prefix);
    char buffer[100];
    strcpy(buffer, prefix);
    collect_words(current, buffer, (int)strlen(prefix));
}

/* Free the trie */
void trie_free(TrieNode *node) {
    if (node == NULL) return;
    for (int i = 0; i < ALPHABET_SIZE; i++) {
        trie_free(node->children[i]);
    }
    free(node);
}

int main(void) {
    printf("=== Trie — Basic Operations ===\n\n");

    TrieNode *root = create_node();

    const char *words[] = {"apple", "ape", "api", "bat", "ball", "band", "ban"};
    int n = 7;

    printf("Inserting: ");
    for (int i = 0; i < n; i++) {
        trie_insert(root, words[i]);
        printf("%s%s", words[i], i < n-1 ? ", " : "\n");
    }

    /* Search tests */
    printf("\nSearch results:\n");
    const char *searches[] = {"apple", "app", "ape", "bat", "ban", "band", "bang", "cat"};
    for (int i = 0; i < 8; i++) {
        printf("  search(\"%s\"): %s\n", searches[i],
               trie_search(root, searches[i]) ? "true" : "false");
    }

    /* Prefix tests */
    printf("\nPrefix checks:\n");
    const char *prefixes[] = {"ap", "app", "ba", "ban", "cat"};
    for (int i = 0; i < 5; i++) {
        printf("  startsWith(\"%s\"): %s\n", prefixes[i],
               trie_starts_with(root, prefixes[i]) ? "true" : "false");
    }

    /* Words with prefix */
    printf("\nWords with prefix:\n");
    words_with_prefix(root, "ap");
    words_with_prefix(root, "ba");
    words_with_prefix(root, "c");

    /* Stats */
    printf("\nStats:\n");
    printf("  Total words: %d\n", trie_count(root));
    printf("  Total nodes: %d\n", count_nodes(root));

    trie_free(root);
    return 0;
}

/* Expected output:
   === Trie — Basic Operations ===

   Inserting: apple, ape, api, bat, ball, band, ban

   Search results:
     search("apple"): true
     search("app"): false
     search("ape"): true
     search("bat"): true
     search("ban"): true
     search("band"): true
     search("bang"): false
     search("cat"): false

   Prefix checks:
     startsWith("ap"): true
     startsWith("app"): true
     startsWith("ba"): true
     startsWith("ban"): true
     startsWith("cat"): false
   ...
*/
```

## Explanation

### How insert works

Inserting "cat" into an empty trie:

```
Step 1: At root, look for children['c'-'a'] = children[2]
        → NULL, so create new node
        Move to the new 'c' node

Step 2: At 'c' node, look for children['a'-'a'] = children[0]
        → NULL, so create new node
        Move to the new 'a' node

Step 3: At 'a' node, look for children['t'-'a'] = children[19]
        → NULL, so create new node
        Move to the new 't' node

Step 4: Mark 't' node as end-of-word

Result:  root → c → a → t[✓]
```

Now inserting "car":

```
Step 1: At root, children[2] ('c') → exists! Follow it.
Step 2: At 'c', children[0] ('a') → exists! Follow it.
Step 3: At 'a', children[17] ('r') → NULL, create new node.
Step 4: Mark 'r' node as end-of-word.

Result:  root → c → a → t[✓]
                         → r[✓]     ← "ca" prefix shared!
```

### How search works

Searching for "car":
```
root → children['c'] exists → children['a'] exists → children['r'] exists
→ isEndOfWord? true → FOUND!
```

Searching for "ca":
```
root → children['c'] exists → children['a'] exists
→ isEndOfWord? false → NOT FOUND (it's a prefix, not a stored word)
```

Searching for "cup":
```
root → children['c'] exists → children['u'] = NULL → NOT FOUND
```

### Complexity analysis

| Operation | Time | Space |
|-----------|------|-------|
| Insert | O(m) | O(m) worst case (all new nodes) |
| Search | O(m) | O(1) |
| startsWith | O(m) | O(1) |
| Prefix retrieval | O(m + k) | O(k) for results |

Where m = word length, k = number of matching words.

**Space complexity of the entire trie:** O(ALPHABET_SIZE × N) where N is the total number of nodes. Each node has 26 pointers. For English words with lots of shared prefixes, this is efficient. For random strings, it can be wasteful.

### Array vs hash map children

Our implementation uses an array of 26 pointers per node:
- **Pro:** O(1) child lookup, simple code
- **Con:** 26 pointers per node even if most are NULL

Alternative: use a hash map for children:
- **Pro:** Only stores existing children, saves memory
- **Con:** Hash map overhead, slightly slower lookup

For lowercase English text, the 26-pointer array is standard. For Unicode or large alphabets, use a hash map.

## Caution

- **Tries are memory-hungry.** Each node has 26 pointers (208 bytes on a 64-bit system). A trie with 100,000 words might use more memory than a hash table with the same words. Consider compressed tries (Tutorial 22) for production use.
- **"search" vs "startsWith" — don't confuse them.** `search("app")` returns false if only "apple" is stored. `startsWith("app")` returns true. The difference is the `isEndOfWord` check.
- **Case sensitivity.** Our trie only handles lowercase a-z. To handle uppercase, digits, or special characters, expand the children array or switch to a hash map.
- **Empty string.** Inserting "" makes the root node's `isEndOfWord` true. This is technically valid but can cause subtle bugs. Consider rejecting empty insertions.

## Tips

- Tutorial 02 builds on this foundation with autocomplete, delete, and word counting. Make sure you understand insert and search thoroughly before moving on.
- Tries are used in real systems: spell checkers, autocomplete (Google search suggestions), IP routing tables (longest prefix match), and T9 predictive text on old phones.
- You built binary trees (Phase 13), BSTs (Phase 14), and heaps (Phase 14). A trie is a different kind of tree — it's not binary (up to 26 children), and it doesn't store values at nodes the way a BST does. Instead, the **path** from root to a node encodes the key.
- In interviews, "implement a trie" is a classic question (LeetCode #208). Practice writing the three core methods: insert, search, startsWith.

## Practice exercises

1. **Implement and test:** Build a trie from scratch and insert the words: "the", "their", "there", "they", "them", "then". Test search and startsWith for: "the", "th", "they", "them", "there", "thesis".

2. **Longest common prefix:** Given an array of strings, find the longest common prefix. Use a trie: insert all strings, then follow the path from root as long as each node has exactly one child and is not an end-of-word. What's the time complexity?

3. **Word count by prefix:** Modify the trie to store a `prefixCount` at each node — incremented during insertion to track how many words pass through that node. Use this to answer "how many words start with 'pre'?" in O(m) time without traversing the subtree.
