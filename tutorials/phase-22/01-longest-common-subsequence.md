---
id: longest-common-subsequence
phase: 22
phase_title: Dynamic Programming Intermediate
sequence: 1
title: Longest Common Subsequence
hints:
  - If the last characters of both strings match, they must be part of the LCS — so LCS(i,j) = 1 + LCS(i-1,j-1); if they don't match, try skipping one character from either string and take the better result
  - Build a 2D table where dp[i][j] = LCS length of the first i characters of string A and the first j characters of string B
---

## Description

Given two strings, find the length of their **longest common subsequence (LCS)** — the longest sequence of characters that appears in both strings in the same order, but not necessarily contiguously.

```
String A: "ABCBDAB"
String B: "BDCAB"

Some common subsequences:
  "B"       length 1
  "AB"      length 2
  "BCB"     length 3
  "BCAB"    length 4  ← longest

Answer: 4
```

LCS has real-world applications everywhere:

- **`diff` tools** use LCS to find what's the same between two files, then show only the differences
- **DNA analysis** compares genetic sequences to find shared segments
- **Version control** (like `git diff`) uses LCS variants to merge changes
- **Spell checkers** use the related edit distance (Tutorial 02) to suggest corrections

### Why is this DP?

**Optimal substructure:** If the last characters of both strings match, they're part of the LCS, and we recurse on the rest. If they don't match, we try dropping a character from either string and take the better result.

**Overlapping subproblems:** The same (i, j) pair gets solved multiple times in the naive recursive approach.

### The recurrence

Let `dp[i][j]` = LCS length of `A[0..i-1]` and `B[0..j-1]`.

```
If A[i-1] = B[j-1]:
    dp[i][j] = dp[i-1][j-1] + 1       // Characters match, extend LCS
Else:
    dp[i][j] = max(dp[i-1][j], dp[i][j-1])  // Skip one character from A or B

Base case: dp[0][j] = dp[i][0] = 0    // Empty string has LCS 0 with anything
```

## Pseudocode

```
FUNCTION lcs(A, B):
    m ← length of A
    n ← length of B
    dp ← 2D ARRAY of size (m+1) × (n+1), filled with 0

    FOR i ← 1 TO m:
        FOR j ← 1 TO n:
            IF A[i-1] = B[j-1]:
                dp[i][j] ← dp[i-1][j-1] + 1
            ELSE:
                dp[i][j] ← max(dp[i-1][j], dp[i][j-1])

    RETURN dp[m][n]

// --- Reconstruct the actual LCS ---

FUNCTION reconstructLCS(dp, A, B):
    result ← EMPTY STRING
    i ← length of A
    j ← length of B
    WHILE i > 0 AND j > 0:
        IF A[i-1] = B[j-1]:
            PREPEND A[i-1] TO result
            i ← i - 1
            j ← j - 1
        ELSE IF dp[i-1][j] > dp[i][j-1]:
            i ← i - 1
        ELSE:
            j ← j - 1
    RETURN result
```

## JavaScript implementation

```javascript
// === LCS with 2D DP ===

function lcs(a, b) {
    const m = a.length, n = b.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

    for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
            if (a[i - 1] === b[j - 1]) {
                dp[i][j] = dp[i - 1][j - 1] + 1;
            } else {
                dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
            }
        }
    }

    return { length: dp[m][n], table: dp };
}

// === Reconstruct the actual LCS ===

function reconstructLCS(dp, a, b) {
    const chars = [];
    let i = a.length, j = b.length;

    while (i > 0 && j > 0) {
        if (a[i - 1] === b[j - 1]) {
            chars.push(a[i - 1]);
            i--;
            j--;
        } else if (dp[i - 1][j] > dp[i][j - 1]) {
            i--;
        } else {
            j--;
        }
    }

    return chars.reverse().join("");
}

// === Space-optimized (two rows) ===

function lcsOptimized(a, b) {
    const m = a.length, n = b.length;
    let prev = new Array(n + 1).fill(0);
    let curr = new Array(n + 1).fill(0);

    for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
            if (a[i - 1] === b[j - 1]) {
                curr[j] = prev[j - 1] + 1;
            } else {
                curr[j] = Math.max(prev[j], curr[j - 1]);
            }
        }
        [prev, curr] = [curr, prev];
        curr.fill(0);
    }

    return prev[n];
}

// === Demonstrations ===

// Demo 1: Basic examples
console.log("=== Longest Common Subsequence ===\n");

const examples = [
    ["ABCBDAB", "BDCAB"],
    ["AGGTAB", "GXTXAYB"],
    ["ABCDEF", "FBDAMN"],
    ["ABC", "ABC"],
    ["ABC", "DEF"],
];

for (const [a, b] of examples) {
    const { length, table } = lcs(a, b);
    const subsequence = reconstructLCS(table, a, b);
    console.log(`  "${a}" vs "${b}"`);
    console.log(`  LCS: "${subsequence}" (length ${length})\n`);
}

// Demo 2: DP table trace
console.log("=== DP Table for \"ABCB\" vs \"BDCAB\" ===\n");

function lcsTrace(a, b) {
    const m = a.length, n = b.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

    // Header
    let header = "        ε  ";
    for (let j = 0; j < n; j++) header += `${b[j]}  `;
    console.log(header);
    console.log("  " + "-".repeat(header.length));

    // Row 0
    let row0 = "  ε  ";
    for (let j = 0; j <= n; j++) row0 += "0  ";
    console.log(row0);

    for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
            if (a[i - 1] === b[j - 1]) {
                dp[i][j] = dp[i - 1][j - 1] + 1;
            } else {
                dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
            }
        }

        let row = `  ${a[i - 1]}  `;
        for (let j = 0; j <= n; j++) {
            const val = dp[i][j];
            const fromDiag = (j > 0 && a[i - 1] === b[j - 1]);
            row += fromDiag ? `${val}* ` : `${val}  `;
        }
        console.log(row);
    }

    console.log("\n  (* = character matched, came from diagonal)\n");

    // Show backtracking path
    const result = reconstructLCS(dp, a, b);
    console.log(`  Backtrack path gives LCS: "${result}"`);
}

lcsTrace("ABCB", "BDCAB");

// Demo 3: Diff-like output
console.log("\n=== Diff-like output ===\n");

function showDiff(a, b) {
    const { table } = lcs(a, b);
    const lcsStr = reconstructLCS(table, a, b);

    console.log(`  String A: "${a}"`);
    console.log(`  String B: "${b}"`);
    console.log(`  LCS:      "${lcsStr}"\n`);

    // Show which characters are in the LCS
    let lcsIdx = 0;
    let lineA = "  A: ";
    for (const ch of a) {
        if (lcsIdx < lcsStr.length && ch === lcsStr[lcsIdx]) {
            lineA += ch;
            lcsIdx++;
        } else {
            lineA += `[${ch}]`;  // deleted from A
        }
    }

    lcsIdx = 0;
    let lineB = "  B: ";
    for (const ch of b) {
        if (lcsIdx < lcsStr.length && ch === lcsStr[lcsIdx]) {
            lineB += ch;
            lcsIdx++;
        } else {
            lineB += `(${ch})`;  // inserted in B
        }
    }

    console.log(lineA + "  ← [ ] = only in A");
    console.log(lineB + "  ← ( ) = only in B");
}

showDiff("ABCBDAB", "BDCAB");

// Demo 4: Space optimization comparison
console.log("\n=== Space Optimization ===\n");

for (const [a, b] of examples) {
    const full = lcs(a, b).length;
    const opt = lcsOptimized(a, b);
    console.log(`  "${a}" vs "${b}": full=${full}, optimized=${opt}, match=${full === opt ? "✓" : "✗"}`);
}

// Demo 5: Performance scaling
console.log("\n=== Performance Scaling ===\n");

function randomString(len) {
    const chars = "ABCDEFGHIJ";
    let s = "";
    for (let i = 0; i < len; i++) {
        s += chars[Math.floor(Math.random() * chars.length)];
    }
    return s;
}

for (const len of [100, 500, 1000, 2000]) {
    const a = randomString(len);
    const b = randomString(len);

    const start = performance.now();
    const length = lcsOptimized(a, b);
    const time = performance.now() - start;

    console.log(`  len=${String(len).padStart(4)}: LCS=${length}, time=${time.toFixed(1)}ms`);
}
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

/* === LCS with 2D DP === */

int lcs(const char *a, const char *b, int **dp_out) {
    int m = strlen(a), n = strlen(b);
    int *flat = calloc((m + 1) * (n + 1), sizeof(int));

    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (a[i - 1] == b[j - 1]) {
                flat[i * (n + 1) + j] = flat[(i - 1) * (n + 1) + (j - 1)] + 1;
            } else {
                int up = flat[(i - 1) * (n + 1) + j];
                int left = flat[i * (n + 1) + (j - 1)];
                flat[i * (n + 1) + j] = up > left ? up : left;
            }
        }
    }

    if (dp_out) *dp_out = flat;
    else { int r = flat[m * (n + 1) + n]; free(flat); return r; }
    return flat[m * (n + 1) + n];
}

/* === Reconstruct LCS === */

void reconstruct_lcs(int *dp, const char *a, const char *b, char *result) {
    int m = strlen(a), n = strlen(b);
    int len = dp[m * (n + 1) + n];
    result[len] = '\0';

    int i = m, j = n, k = len - 1;
    while (i > 0 && j > 0) {
        if (a[i - 1] == b[j - 1]) {
            result[k--] = a[i - 1];
            i--; j--;
        } else if (dp[(i - 1) * (n + 1) + j] > dp[i * (n + 1) + (j - 1)]) {
            i--;
        } else {
            j--;
        }
    }
}

/* === Space-optimized (two rows) === */

int lcs_optimized(const char *a, const char *b) {
    int m = strlen(a), n = strlen(b);
    int *prev = calloc(n + 1, sizeof(int));
    int *curr = calloc(n + 1, sizeof(int));

    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (a[i - 1] == b[j - 1]) {
                curr[j] = prev[j - 1] + 1;
            } else {
                curr[j] = prev[j] > curr[j - 1] ? prev[j] : curr[j - 1];
            }
        }
        int *tmp = prev; prev = curr; curr = tmp;
        memset(curr, 0, (n + 1) * sizeof(int));
    }

    int result = prev[n];
    free(prev);
    free(curr);
    return result;
}

int main(void) {
    printf("=== Longest Common Subsequence ===\n\n");

    const char *pairs[][2] = {
        {"ABCBDAB", "BDCAB"},
        {"AGGTAB", "GXTXAYB"},
        {"ABCDEF", "FBDAMN"},
        {"ABC", "ABC"},
        {"ABC", "DEF"},
    };

    for (int p = 0; p < 5; p++) {
        const char *a = pairs[p][0];
        const char *b = pairs[p][1];
        int *dp;
        int len = lcs(a, b, &dp);

        char result[100];
        reconstruct_lcs(dp, a, b, result);

        printf("  \"%s\" vs \"%s\"\n", a, b);
        printf("  LCS: \"%s\" (length %d)\n\n", result, len);
        free(dp);
    }

    /* DP table trace */
    printf("=== DP Table for \"ABCB\" vs \"BDCAB\" ===\n\n");
    {
        const char *a = "ABCB", *b = "BDCAB";
        int m = 4, n = 5;
        int dp[5][6];
        memset(dp, 0, sizeof(dp));

        printf("        e  ");
        for (int j = 0; j < n; j++) printf("%c  ", b[j]);
        printf("\n  -------------------------\n");

        printf("  e  ");
        for (int j = 0; j <= n; j++) printf("0  ");
        printf("\n");

        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                if (a[i - 1] == b[j - 1])
                    dp[i][j] = dp[i - 1][j - 1] + 1;
                else
                    dp[i][j] = dp[i - 1][j] > dp[i][j - 1] ? dp[i - 1][j] : dp[i][j - 1];
            }

            printf("  %c  ", a[i - 1]);
            for (int j = 0; j <= n; j++) {
                int from_diag = (j > 0 && a[i - 1] == b[j - 1]);
                printf("%d%c ", dp[i][j], from_diag ? '*' : ' ');
            }
            printf("\n");
        }
        printf("\n  (* = character matched)\n");
    }

    /* Space optimization comparison */
    printf("\n=== Space Optimization ===\n\n");
    for (int p = 0; p < 5; p++) {
        int full = lcs(pairs[p][0], pairs[p][1], NULL);
        int opt = lcs_optimized(pairs[p][0], pairs[p][1]);
        printf("  \"%s\" vs \"%s\": full=%d, opt=%d %s\n",
               pairs[p][0], pairs[p][1], full, opt,
               full == opt ? "ok" : "MISMATCH");
    }

    return 0;
}
```

## Explanation

### Tracing the table for "ABCB" vs "BDCAB"

```
          ε   B   D   C   A   B
    ε     0   0   0   0   0   0
    A     0   0   0   0   1*  1
    B     0   1*  1   1   1   2*
    C     0   1   1   2*  2   2
    B     0   1*  1   2   2   3*
```

Reading the `*` entries (where characters matched) backward from dp[4][5]=3:
- dp[4][5]: B=B → match, add 'B', go to dp[3][4]
- dp[3][4]: C≠A → go to dp[3][3] (left, since dp[3][3]=2 ≥ dp[2][4]=1)
- dp[3][3]: C=C → match, add 'C', go to dp[2][2]
- dp[2][2]: B≠D → go to dp[1][2] (up, since dp[1][2]=0 = dp[2][1]=1... actually dp[2][1]=1 > dp[1][2]=0)
- dp[2][1]: B=B → match, add 'B', go to dp[1][0]
- dp[1][0]: i=1, j=0 → stop

LCS = "BCB" (length 3).

### The two choices when characters don't match

When `A[i-1] ≠ B[j-1]`, we can't extend the LCS with this pair. We have two options:

1. **Skip a character from A:** Look at `dp[i-1][j]` — the best LCS using one fewer character from A
2. **Skip a character from B:** Look at `dp[i][j-1]` — the best LCS using one fewer character from B

We take the maximum. This is why the recurrence explores both options and keeps the better one.

### Connection to diff

The `diff` command works by finding the LCS of two files (treating each line as a "character"). Lines in the LCS are unchanged; lines only in file A are marked as deletions; lines only in file B are marked as insertions. The LCS gives the maximum number of lines that stay the same.

### Complexity

- **Time:** O(m × n) where m and n are the string lengths
- **Space:** O(m × n) for the full table, O(min(m, n)) with the two-row optimization
- The space-optimized version can't reconstruct the actual LCS — it only gives the length

## Caution

- **LCS is not the same as longest common substring.** A substring must be contiguous; a subsequence can skip characters. "ACE" is a subsequence of "ABCDE" but not a substring. Longest common substring uses a different recurrence (reset to 0 on mismatch).
- **Reconstruction requires the full table.** The two-row space optimization gives the correct length but loses the backtracking path. If you need the actual LCS, keep the full table or use a more complex reconstruction algorithm.
- **Multiple LCS may exist.** "ABCBDAB" and "BDCAB" have multiple LCS of length 4 (e.g., "BCAB", "BDAB"). The backtracking path gives one, not all.
- **Don't forget the ε (empty) row and column.** The table has dimensions (m+1) × (n+1), not m × n. The extra row and column represent the empty prefix.

## Tips

- LCS is the foundation for understanding edit distance (Tutorial 02) — edit distance adds costs for insertions, deletions, and substitutions.
- In Phase 21 you saw LIS (longest increasing subsequence). LIS of a sequence can actually be computed as the LCS of the sequence and its sorted version — though the O(n log n) LIS algorithm is faster.
- When implementing in C, use a flat 1D array for the 2D table (`dp[i * (n+1) + j]`) to avoid allocating an array of pointers.

## Practice exercises

1. **Print all LCS:** Modify the algorithm to find ALL longest common subsequences, not just one. For "ABCBDAB" and "BDCAB", find all LCS of length 4.

2. **Shortest common supersequence:** Given two strings A and B, find the shortest string that has both A and B as subsequences. (Hint: the length is `len(A) + len(B) - LCS(A, B)`.) Reconstruct the actual supersequence.

3. **Longest common subsequence of three strings:** Extend the algorithm to find the LCS of three strings A, B, C. What is the time and space complexity? (Hint: use a 3D table.)
