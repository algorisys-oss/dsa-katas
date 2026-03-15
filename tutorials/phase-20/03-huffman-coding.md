---
id: huffman-coding
phase: 20
phase_title: Greedy Algorithms
sequence: 3
title: Huffman Coding
hints:
  - Build a tree bottom-up by always merging the two nodes with the lowest frequency — this greedy choice produces the optimal prefix-free binary code
  - Huffman codes are prefix-free because every character is a leaf — no codeword is a prefix of another, so decoding is unambiguous
---

## Description

Imagine you're texting a friend and every character costs money to send. Common letters like 'e' and 't' appear constantly, while rare letters like 'z' and 'q' barely show up. Wouldn't it be smart to use shorter codes for frequent letters and longer codes for rare ones?

That's exactly what **Huffman coding** does. It's a greedy algorithm that creates an optimal **variable-length binary encoding** — frequent characters get short codes, rare characters get long codes, and the total number of bits used is minimized.

### Fixed-length vs variable-length

In standard ASCII, every character uses 8 bits. If you have a message with only 4 distinct characters, you could use 2 bits each (fixed-length):

```
Characters: A, B, C, D
Fixed-length: A=00, B=01, C=10, D=11

Message: AAABBC → 00 00 00 01 01 10 = 12 bits
```

But if A appears much more often than D, why give them equal-length codes?

```
Frequencies: A=70%, B=15%, C=10%, D=5%
Huffman:     A=0, B=10, C=110, D=111

Message: AAABBC → 0 0 0 10 10 110 = 11 bits
```

For longer messages, the savings are dramatic.

### The prefix-free property

There's a crucial constraint: no code can be a **prefix** of another code. Why?

```
Bad encoding: A=0, B=01, C=1
Message bits: 001...
Is this "A A 1..." or "A B..." or "0 C..." ?  Ambiguous!

Good (prefix-free): A=0, B=10, C=11
Message bits: 01011...
Must be: A(0) B(10) C(11) — unambiguous!
```

Huffman coding automatically produces prefix-free codes because every character is a **leaf** in a binary tree — no character's path is a prefix of another's.

### The greedy idea

Build a binary tree bottom-up:

```
1. Start with each character as a single node, weighted by frequency
2. Repeatedly merge the TWO nodes with the LOWEST frequencies
3. The merged node's frequency = sum of its children
4. Repeat until one tree remains

      (100)
      /   \
    (40)  (60)
    / \   / \
  (15)(25)(25)(35)
   D   C   B   A

Left edge = 0, right edge = 1
A = 11 (2 bits)    freq 35
B = 10 (2 bits)    freq 25
C = 01 (2 bits)    freq 25
D = 00 (2 bits)    freq 15
```

The greedy choice — always merge the two smallest — is optimal. This is proven by the exchange argument: if you merged two larger nodes first, swapping them with the smaller ones would reduce total bits.

## Pseudocode

```
FUNCTION buildHuffmanTree(characters, frequencies):
    // Create a min-heap (priority queue) of leaf nodes
    heap ← MIN_HEAP
    FOR i ← 0 TO length(characters) - 1:
        node ← NEW Node(char=characters[i], freq=frequencies[i])
        INSERT node INTO heap

    // Repeatedly merge two smallest
    WHILE size(heap) > 1:
        left ← EXTRACT_MIN(heap)
        right ← EXTRACT_MIN(heap)

        merged ← NEW Node(char=null, freq=left.freq + right.freq)
        merged.left ← left
        merged.right ← right

        INSERT merged INTO heap

    RETURN EXTRACT_MIN(heap)   // root of Huffman tree


FUNCTION generateCodes(node, currentCode, codeMap):
    IF node IS leaf:
        codeMap[node.char] ← currentCode
        RETURN

    generateCodes(node.left,  currentCode + "0", codeMap)
    generateCodes(node.right, currentCode + "1", codeMap)


FUNCTION encode(message, codeMap):
    result ← ""
    FOR each char IN message:
        result ← result + codeMap[char]
    RETURN result


FUNCTION decode(bits, root):
    result ← ""
    current ← root
    FOR each bit IN bits:
        IF bit = "0":
            current ← current.left
        ELSE:
            current ← current.right

        IF current IS leaf:
            result ← result + current.char
            current ← root   // restart from root

    RETURN result
```

## JavaScript implementation

```javascript
// === Huffman Coding ===

class HuffmanNode {
    constructor(char, freq) {
        this.char = char;    // null for internal nodes
        this.freq = freq;
        this.left = null;
        this.right = null;
    }

    isLeaf() {
        return this.left === null && this.right === null;
    }
}

// Simple min-heap (priority queue) for Huffman nodes
class MinHeap {
    constructor() {
        this.heap = [];
    }

    size() { return this.heap.length; }

    insert(node) {
        this.heap.push(node);
        this._bubbleUp(this.heap.length - 1);
    }

    extractMin() {
        const min = this.heap[0];
        const last = this.heap.pop();
        if (this.heap.length > 0) {
            this.heap[0] = last;
            this._sinkDown(0);
        }
        return min;
    }

    _bubbleUp(i) {
        while (i > 0) {
            const parent = (i - 1) >> 1;
            if (this.heap[parent].freq <= this.heap[i].freq) break;
            [this.heap[parent], this.heap[i]] = [this.heap[i], this.heap[parent]];
            i = parent;
        }
    }

    _sinkDown(i) {
        const n = this.heap.length;
        while (true) {
            let smallest = i;
            const left = 2 * i + 1;
            const right = 2 * i + 2;
            if (left < n && this.heap[left].freq < this.heap[smallest].freq) smallest = left;
            if (right < n && this.heap[right].freq < this.heap[smallest].freq) smallest = right;
            if (smallest === i) break;
            [this.heap[smallest], this.heap[i]] = [this.heap[i], this.heap[smallest]];
            i = smallest;
        }
    }
}

// Build the Huffman tree
function buildHuffmanTree(chars, freqs) {
    const heap = new MinHeap();

    for (let i = 0; i < chars.length; i++) {
        heap.insert(new HuffmanNode(chars[i], freqs[i]));
    }

    while (heap.size() > 1) {
        const left = heap.extractMin();
        const right = heap.extractMin();

        const merged = new HuffmanNode(null, left.freq + right.freq);
        merged.left = left;
        merged.right = right;

        heap.insert(merged);
    }

    return heap.extractMin();
}

// Generate codes by traversing the tree
function generateCodes(node, prefix = "", codes = {}) {
    if (node === null) return codes;

    if (node.isLeaf()) {
        // Edge case: single character — assign code "0"
        codes[node.char] = prefix || "0";
        return codes;
    }

    generateCodes(node.left, prefix + "0", codes);
    generateCodes(node.right, prefix + "1", codes);
    return codes;
}

// Encode a message
function huffmanEncode(message, codes) {
    return message.split("").map(ch => codes[ch]).join("");
}

// Decode a bit string
function huffmanDecode(bits, root) {
    // Edge case: single character tree
    if (root.isLeaf()) {
        return root.char.repeat(bits.length);
    }

    let result = "";
    let current = root;

    for (const bit of bits) {
        current = bit === "0" ? current.left : current.right;

        if (current.isLeaf()) {
            result += current.char;
            current = root;
        }
    }

    return result;
}

// Calculate total bits
function totalBits(codes, freqs, chars) {
    let bits = 0;
    for (let i = 0; i < chars.length; i++) {
        bits += codes[chars[i]].length * freqs[i];
    }
    return bits;
}

// === Demonstrations ===

// Demo 1: Build Huffman tree and generate codes
console.log("=== Huffman Coding ===\n");

const chars = ["A", "B", "C", "D", "E", "F"];
const freqs = [45, 13, 12, 16, 9, 5];

console.log("Character frequencies:");
for (let i = 0; i < chars.length; i++) {
    console.log(`  ${chars[i]}: ${freqs[i]}`);
}

const root = buildHuffmanTree(chars, freqs);
const codes = generateCodes(root);

console.log("\nHuffman codes:");
for (let i = 0; i < chars.length; i++) {
    console.log(`  ${chars[i]} (freq=${freqs[i]}): ${codes[chars[i]]}  (${codes[chars[i]].length} bits)`);
}

const totalFixed = Math.ceil(Math.log2(chars.length));
const fixedBits = freqs.reduce((sum, f) => sum + f, 0) * totalFixed;
const huffBits = totalBits(codes, freqs, chars);

console.log(`\nFixed-length (${totalFixed} bits each): ${fixedBits} bits total`);
console.log(`Huffman (variable):          ${huffBits} bits total`);
console.log(`Savings: ${((1 - huffBits / fixedBits) * 100).toFixed(1)}%`);

// Demo 2: Encode and decode a message
console.log("\n=== Encode and Decode ===\n");

const message = "ABRACADABRA";
const msgChars = [...new Set(message.split(""))];
const msgFreqs = msgChars.map(ch => message.split("").filter(c => c === ch).length);

console.log(`Message: "${message}"`);
console.log("Frequencies:");
for (let i = 0; i < msgChars.length; i++) {
    console.log(`  ${msgChars[i]}: ${msgFreqs[i]}`);
}

const msgRoot = buildHuffmanTree(msgChars, msgFreqs);
const msgCodes = generateCodes(msgRoot);

console.log("\nCodes:");
for (const ch of msgChars) {
    console.log(`  ${ch}: ${msgCodes[ch]}`);
}

const encoded = huffmanEncode(message, msgCodes);
const decoded = huffmanDecode(encoded, msgRoot);

console.log(`\nEncoded: ${encoded} (${encoded.length} bits)`);
console.log(`Fixed:   ${message.length * 8} bits (ASCII), ${message.length * 2} bits (2-bit fixed)`);
console.log(`Decoded: "${decoded}"`);
console.log(`Match: ${decoded === message ? "Yes" : "MISMATCH!"}`);

// Demo 3: Step-by-step tree building
console.log("\n=== Step-by-Step Tree Building ===\n");

function buildHuffmanTreeVerbose(chars, freqs) {
    const heap = new MinHeap();
    for (let i = 0; i < chars.length; i++) {
        heap.insert(new HuffmanNode(chars[i], freqs[i]));
    }

    let step = 1;
    while (heap.size() > 1) {
        const left = heap.extractMin();
        const right = heap.extractMin();

        const leftLabel = left.char || `(${left.freq})`;
        const rightLabel = right.char || `(${right.freq})`;

        console.log(`Step ${step}: Merge ${leftLabel}:${left.freq} + ${rightLabel}:${right.freq} → ${left.freq + right.freq}`);

        const merged = new HuffmanNode(null, left.freq + right.freq);
        merged.left = left;
        merged.right = right;
        heap.insert(merged);
        step++;
    }

    return heap.extractMin();
}

const exChars = ["F", "E", "C", "B", "D", "A"];
const exFreqs = [5, 9, 12, 13, 16, 45];
console.log("Characters (sorted by frequency):");
for (let i = 0; i < exChars.length; i++) {
    console.log(`  ${exChars[i]}: ${exFreqs[i]}`);
}
console.log("");
buildHuffmanTreeVerbose(exChars, exFreqs);

// Demo 4: Comparing compression ratios
console.log("\n=== Compression Comparison ===\n");

const texts = [
    { name: "Uniform", text: "ABCDABCDABCDABCD" },
    { name: "Skewed",  text: "AAAAAAAAAAAABBCD" },
    { name: "Single",  text: "AAAAAAAAAAAA" },
];

for (const { name, text } of texts) {
    const cs = [...new Set(text.split(""))];
    const fs = cs.map(ch => text.split("").filter(c => c === ch).length);
    const r = buildHuffmanTree(cs, fs);
    const co = generateCodes(r);
    const enc = huffmanEncode(text, co);
    const fixedLen = cs.length === 1 ? 1 : Math.ceil(Math.log2(cs.length));

    console.log(`${name}: "${text}"`);
    console.log(`  Fixed: ${text.length * fixedLen} bits, Huffman: ${enc.length} bits, Ratio: ${(enc.length / (text.length * fixedLen) * 100).toFixed(0)}%`);
}

// Expected output:
// === Huffman Coding ===
//
// Character frequencies:
//   A: 45
//   B: 13
//   C: 12
//   D: 16
//   E: 9
//   F: 5
//
// Huffman codes:
//   A (freq=45): 0  (1 bits)
//   B (freq=13): 101  (3 bits)
//   C (freq=12): 100  (3 bits)
//   D (freq=16): 111  (3 bits)
//   E (freq=9): 1101  (4 bits)
//   F (freq=5): 1100  (4 bits)
//
// Fixed-length (3 bits each): 300 bits total
// Huffman (variable):          224 bits total
// Savings: 25.3%
// ...
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAX_CHARS 256

typedef struct HuffNode {
    char ch;                /* '\0' for internal nodes */
    int freq;
    struct HuffNode *left;
    struct HuffNode *right;
} HuffNode;

/* --- Min-heap for HuffNode pointers --- */

typedef struct {
    HuffNode **data;
    int size;
    int capacity;
} MinHeap;

MinHeap *create_heap(int capacity) {
    MinHeap *h = malloc(sizeof(MinHeap));
    h->data = malloc(capacity * sizeof(HuffNode *));
    h->size = 0;
    h->capacity = capacity;
    return h;
}

void swap_nodes(HuffNode **a, HuffNode **b) {
    HuffNode *t = *a; *a = *b; *b = t;
}

void heap_insert(MinHeap *h, HuffNode *node) {
    int i = h->size++;
    h->data[i] = node;

    while (i > 0) {
        int parent = (i - 1) / 2;
        if (h->data[parent]->freq <= h->data[i]->freq) break;
        swap_nodes(&h->data[parent], &h->data[i]);
        i = parent;
    }
}

HuffNode *heap_extract(MinHeap *h) {
    HuffNode *min = h->data[0];
    h->data[0] = h->data[--h->size];

    int i = 0;
    while (1) {
        int smallest = i;
        int left = 2 * i + 1, right = 2 * i + 2;
        if (left < h->size && h->data[left]->freq < h->data[smallest]->freq)
            smallest = left;
        if (right < h->size && h->data[right]->freq < h->data[smallest]->freq)
            smallest = right;
        if (smallest == i) break;
        swap_nodes(&h->data[i], &h->data[smallest]);
        i = smallest;
    }

    return min;
}

/* --- Huffman tree --- */

HuffNode *create_leaf(char ch, int freq) {
    HuffNode *node = malloc(sizeof(HuffNode));
    node->ch = ch;
    node->freq = freq;
    node->left = node->right = NULL;
    return node;
}

HuffNode *build_huffman_tree(char chars[], int freqs[], int n) {
    MinHeap *heap = create_heap(n);

    for (int i = 0; i < n; i++) {
        heap_insert(heap, create_leaf(chars[i], freqs[i]));
    }

    while (heap->size > 1) {
        HuffNode *left = heap_extract(heap);
        HuffNode *right = heap_extract(heap);

        HuffNode *merged = malloc(sizeof(HuffNode));
        merged->ch = '\0';
        merged->freq = left->freq + right->freq;
        merged->left = left;
        merged->right = right;

        heap_insert(heap, merged);
    }

    HuffNode *root = heap_extract(heap);
    free(heap->data);
    free(heap);
    return root;
}

/* --- Generate codes --- */

void generate_codes(HuffNode *node, char *code, int depth,
                    char codes[][MAX_CHARS]) {
    if (!node) return;

    if (!node->left && !node->right) {
        code[depth] = '\0';
        /* Handle single-character case */
        if (depth == 0) {
            code[0] = '0';
            code[1] = '\0';
        }
        strcpy(codes[(unsigned char)node->ch], code);
        return;
    }

    code[depth] = '0';
    generate_codes(node->left, code, depth + 1, codes);

    code[depth] = '1';
    generate_codes(node->right, code, depth + 1, codes);
}

/* --- Free tree --- */

void free_tree(HuffNode *node) {
    if (!node) return;
    free_tree(node->left);
    free_tree(node->right);
    free(node);
}

/* --- Main --- */

int main(void) {
    printf("=== Huffman Coding ===\n\n");

    char chars[] = {'A', 'B', 'C', 'D', 'E', 'F'};
    int freqs[]  = {45,  13,  12,  16,  9,   5};
    int n = 6;

    printf("Character frequencies:\n");
    for (int i = 0; i < n; i++) {
        printf("  %c: %d\n", chars[i], freqs[i]);
    }

    HuffNode *root = build_huffman_tree(chars, freqs, n);

    char codes[MAX_CHARS][MAX_CHARS];
    memset(codes, 0, sizeof(codes));
    char buffer[MAX_CHARS];
    generate_codes(root, buffer, 0, codes);

    printf("\nHuffman codes:\n");
    int total_huff = 0;
    int total_freq = 0;
    for (int i = 0; i < n; i++) {
        int len = (int)strlen(codes[(unsigned char)chars[i]]);
        printf("  %c (freq=%d): %s  (%d bits)\n",
               chars[i], freqs[i], codes[(unsigned char)chars[i]], len);
        total_huff += len * freqs[i];
        total_freq += freqs[i];
    }

    int fixed_bits_per_char = 1;
    while ((1 << fixed_bits_per_char) < n) fixed_bits_per_char++;
    int total_fixed = total_freq * fixed_bits_per_char;

    printf("\nFixed-length (%d bits each): %d bits total\n",
           fixed_bits_per_char, total_fixed);
    printf("Huffman (variable):          %d bits total\n", total_huff);
    printf("Savings: %.1f%%\n",
           (1.0 - (double)total_huff / total_fixed) * 100);

    /* Encode a message */
    printf("\n=== Encode / Decode ===\n\n");

    const char *message = "ABACABAD";
    printf("Message: \"%s\"\n", message);

    printf("Encoded: ");
    int encoded_len = 0;
    for (int i = 0; message[i]; i++) {
        printf("%s", codes[(unsigned char)message[i]]);
        encoded_len += (int)strlen(codes[(unsigned char)message[i]]);
    }
    printf(" (%d bits)\n", encoded_len);
    printf("ASCII:   %d bits\n", (int)strlen(message) * 8);

    /* Step-by-step tree building */
    printf("\n=== Step-by-Step Tree Building ===\n\n");

    MinHeap *heap = create_heap(n);
    for (int i = 0; i < n; i++) {
        heap_insert(heap, create_leaf(chars[i], freqs[i]));
    }

    int step = 1;
    while (heap->size > 1) {
        HuffNode *left = heap_extract(heap);
        HuffNode *right = heap_extract(heap);

        char left_label[20], right_label[20];
        if (left->ch) sprintf(left_label, "%c", left->ch);
        else sprintf(left_label, "(%d)", left->freq);
        if (right->ch) sprintf(right_label, "%c", right->ch);
        else sprintf(right_label, "(%d)", right->freq);

        printf("Step %d: Merge %s:%d + %s:%d -> %d\n",
               step++, left_label, left->freq,
               right_label, right->freq,
               left->freq + right->freq);

        HuffNode *merged = malloc(sizeof(HuffNode));
        merged->ch = '\0';
        merged->freq = left->freq + right->freq;
        merged->left = left;
        merged->right = right;
        heap_insert(heap, merged);
    }

    HuffNode *demo_root = heap_extract(heap);
    free(heap->data);
    free(heap);

    free_tree(root);
    free_tree(demo_root);

    return 0;
}

/* Expected output:
   === Huffman Coding ===

   Character frequencies:
     A: 45
     B: 13
     C: 12
     D: 16
     E: 9
     F: 5

   Huffman codes:
     A (freq=45): 0  (1 bits)
     B (freq=13): 101  (3 bits)
     C (freq=12): 100  (3 bits)
     D (freq=16): 111  (3 bits)
     E (freq=9): 1101  (4 bits)
     F (freq=5): 1100  (4 bits)

   Fixed-length (3 bits each): 300 bits total
   Huffman (variable):          224 bits total
   Savings: 25.3%

   === Encode / Decode ===

   Message: "ABACABAD"
   Encoded: 0101010001010111 (16 bits)
   ASCII:   64 bits
   ...
*/
```

## Explanation

### Step-by-step trace

Let's trace Huffman tree construction for characters with frequencies: F=5, E=9, C=12, B=13, D=16, A=45.

```
Initial heap: [F:5, E:9, C:12, B:13, D:16, A:45]

Step 1: Extract F:5 and E:9 → merge into (14)
  Heap: [C:12, B:13, (14), D:16, A:45]

Step 2: Extract C:12 and B:13 → merge into (25)
  Heap: [(14), D:16, (25), A:45]

Step 3: Extract (14) and D:16 → merge into (30)
  Heap: [(25), (30), A:45]

Step 4: Extract (25) and (30) → merge into (55)
  Heap: [A:45, (55)]

Step 5: Extract A:45 and (55) → merge into (100)
  Heap: [(100)]  ← root!
```

The final tree:

```
           (100)
          /     \
        A:45   (55)
              /    \
           (25)   (30)
           / \    /  \
         C:12 B:13 (14) D:16
                   / \
                 F:5 E:9

Codes (left=0, right=1):
  A = 0          (1 bit)   ← most frequent, shortest code!
  C = 100        (3 bits)
  B = 101        (3 bits)
  F = 1100       (4 bits)
  E = 1101       (4 bits)  ← least frequent, longest code
  D = 111        (3 bits)
```

### Why the greedy choice is optimal

**Exchange argument for Huffman coding:**

1. The two lowest-frequency characters must be at the deepest level of any optimal tree (if not, swap them with deeper nodes — this can only reduce total bits since lower-frequency characters move deeper)

2. They can share a parent without loss of optimality (since both are at the same depth, making them siblings doesn't change any path length)

3. After merging them, we have a smaller problem with n−1 characters — by induction, greedy on this smaller problem is also optimal

### Complexity analysis

- **Time: O(n log n)** — each heap operation (insert/extract) is O(log n), and we do O(n) operations
- **Space: O(n)** — the tree has 2n−1 nodes (n leaves + n−1 internal nodes)

### Huffman vs other encodings

| Encoding | Type | Optimal? | Use case |
|----------|------|----------|----------|
| ASCII | Fixed 8-bit | No | Universal text |
| Huffman | Variable, static | Yes (for known frequencies) | File compression (ZIP, GZIP) |
| Arithmetic coding | Variable, streaming | Yes (even better) | Modern compression (JPEG, H.264) |
| Shannon-Fano | Variable, top-down | Not always | Historical (replaced by Huffman) |

Huffman is used in DEFLATE (the algorithm behind ZIP and GZIP), JPEG image compression, and MP3 audio compression.

## Caution

- **Huffman only optimizes for known frequencies.** If you estimate frequencies poorly, the compression ratio suffers. Real compressors often use adaptive Huffman or two-pass approaches.
- **Don't confuse Huffman with general data compression.** Huffman assigns optimal codes to individual symbols, but it can't exploit patterns like "the" appearing often as a group. LZ77/LZ78 algorithms handle repeated subsequences.
- **The tree must be transmitted with the data.** The decoder needs the same tree to decode. This overhead matters for small messages — Huffman is most effective on large files.
- **Single-character edge case.** If the input has only one distinct character, the tree is a single leaf. You need to handle this specially (assign code "0").
- **Ties in frequency.** When two nodes have equal frequency, the choice of which to merge is arbitrary. Different tie-breaking produces different (but equally optimal) trees.

## Tips

- Huffman coding connects beautifully to information theory. The **entropy** of a source (Shannon's formula: H = −Σ pᵢ log₂ pᵢ) gives the theoretical minimum average bits per symbol. Huffman gets within 1 bit of this optimum.
- You built a min-heap back in Phase 11 — this is a perfect application. The priority queue is the engine that makes Huffman coding efficient.
- In interviews, Huffman coding questions often focus on the tree construction, not full encode/decode. Practice drawing the tree by hand for small inputs.
- This is the first algorithm you've seen that builds a tree **bottom-up** (from leaves to root). Most tree algorithms you've studied work top-down. Keep this technique in mind.

## Practice exercises

1. **Hand trace:** Build a Huffman tree for the string "MISSISSIPPI". What are the codes for each character? How many bits does the encoded message take? Compare to fixed-length encoding.

2. **Decode a message:** Given codes A=0, B=100, C=101, D=11, decode the bit string "010011101000". Verify by re-encoding the decoded message.

3. **Optimal merge cost:** You have n ropes with different lengths. The cost to merge two ropes equals the sum of their lengths. Find the minimum total cost to merge all ropes into one. (This is Huffman in disguise — why?)
