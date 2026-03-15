---
id: edit-distance
phase: 19
phase_title: Dynamic Programming Intermediate
sequence: 2
title: Edit Distance
hints:
  - Edit distance (Levenshtein distance) counts the minimum number of single-character operations (insert, delete, replace) to transform one string into another
  - dp[i][j] represents the edit distance between the first i characters of string A and the first j characters of string B — if characters match, dp[i][j] = dp[i-1][j-1]; otherwise take the minimum of insert, delete, and replace plus 1
---

## Description

Given two strings, find the minimum number of operations to transform one string into the other. The allowed operations are:

1. **Insert** a character
2. **Delete** a character
3. **Replace** a character with another

This is called the **Levenshtein distance**, named after Vladimir Levenshtein who defined it in 1965.

```
Transform "kitten" → "sitting":

kitten → sitten   (replace k with s)
sitten → sittin   (replace e with i)
sittin → sitting  (insert g at end)

Edit distance = 3
```

### Real-world uses

- **Spell checkers:** Suggest words with small edit distance from the misspelled word
- **DNA alignment:** Compare genetic sequences allowing for mutations (substitutions), insertions, and deletions
- **Fuzzy search:** Match approximate strings in databases
- **Auto-correct:** Rank correction candidates by edit distance

### The recurrence

Let `dp[i][j]` = edit distance between `A[0..i-1]` and `B[0..j-1]`.

```
If A[i-1] = B[j-1]:
    dp[i][j] = dp[i-1][j-1]               // Characters match, no operation needed

Else:
    dp[i][j] = 1 + min(
        dp[i-1][j],       // Delete from A (or insert into B)
        dp[i][j-1],       // Insert into A (or delete from B)
        dp[i-1][j-1]      // Replace in A
    )

Base cases:
    dp[i][0] = i     // Delete all i characters from A
    dp[0][j] = j     // Insert all j characters of B
```

## Pseudocode

```
FUNCTION editDistance(A, B):
    m ← length of A
    n ← length of B
    dp ← 2D ARRAY of size (m+1) × (n+1)

    // Base cases
    FOR i ← 0 TO m: dp[i][0] ← i
    FOR j ← 0 TO n: dp[0][j] ← j

    FOR i ← 1 TO m:
        FOR j ← 1 TO n:
            IF A[i-1] = B[j-1]:
                dp[i][j] ← dp[i-1][j-1]
            ELSE:
                dp[i][j] ← 1 + min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1])

    RETURN dp[m][n]
```

## JavaScript implementation

```javascript
// === Edit Distance (Levenshtein) ===

function editDistance(a, b) {
    const m = a.length, n = b.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

    // Base cases
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;

    for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
            if (a[i - 1] === b[j - 1]) {
                dp[i][j] = dp[i - 1][j - 1];
            } else {
                dp[i][j] = 1 + Math.min(
                    dp[i - 1][j],       // delete
                    dp[i][j - 1],       // insert
                    dp[i - 1][j - 1]    // replace
                );
            }
        }
    }

    return { distance: dp[m][n], table: dp };
}

// === Reconstruct operations ===

function editOperations(a, b) {
    const { distance, table: dp } = editDistance(a, b);
    const ops = [];
    let i = a.length, j = b.length;

    while (i > 0 || j > 0) {
        if (i > 0 && j > 0 && a[i - 1] === b[j - 1]) {
            ops.push({ op: "keep", char: a[i - 1] });
            i--; j--;
        } else if (i > 0 && j > 0 && dp[i][j] === dp[i - 1][j - 1] + 1) {
            ops.push({ op: "replace", from: a[i - 1], to: b[j - 1] });
            i--; j--;
        } else if (j > 0 && dp[i][j] === dp[i][j - 1] + 1) {
            ops.push({ op: "insert", char: b[j - 1] });
            j--;
        } else {
            ops.push({ op: "delete", char: a[i - 1] });
            i--;
        }
    }

    return { distance, operations: ops.reverse() };
}

// === Space-optimized ===

function editDistanceOptimized(a, b) {
    const m = a.length, n = b.length;
    let prev = new Array(n + 1);
    let curr = new Array(n + 1);

    for (let j = 0; j <= n; j++) prev[j] = j;

    for (let i = 1; i <= m; i++) {
        curr[0] = i;
        for (let j = 1; j <= n; j++) {
            if (a[i - 1] === b[j - 1]) {
                curr[j] = prev[j - 1];
            } else {
                curr[j] = 1 + Math.min(prev[j], curr[j - 1], prev[j - 1]);
            }
        }
        [prev, curr] = [curr, prev];
    }

    return prev[n];
}

// === Demonstrations ===

// Demo 1: Basic examples
console.log("=== Edit Distance ===\n");

const examples = [
    ["kitten", "sitting"],
    ["sunday", "saturday"],
    ["horse", "ros"],
    ["intention", "execution"],
    ["", "abc"],
    ["abc", "abc"],
];

for (const [a, b] of examples) {
    const { distance } = editDistance(a, b);
    console.log(`  "${a}" → "${b}": ${distance} operations`);
}

// Demo 2: Operation trace
console.log("\n=== Operation Trace ===\n");

for (const [a, b] of [["kitten", "sitting"], ["horse", "ros"]]) {
    const { distance, operations } = editOperations(a, b);
    console.log(`  "${a}" → "${b}" (${distance} ops):`);
    let current = a;
    let offset = 0;
    for (const op of operations) {
        if (op.op === "keep") {
            // nothing
        } else if (op.op === "replace") {
            console.log(`    replace '${op.from}' → '${op.to}'`);
        } else if (op.op === "insert") {
            console.log(`    insert '${op.char}'`);
        } else {
            console.log(`    delete '${op.char}'`);
        }
    }
    console.log();
}

// Demo 3: DP table visualization
console.log("=== DP Table: \"horse\" → \"ros\" ===\n");

function editDistanceTrace(a, b) {
    const m = a.length, n = b.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;

    // Header
    let header = "        ε  ";
    for (const ch of b) header += `${ch}  `;
    console.log(header);
    console.log("  " + "-".repeat(header.length));

    let row0 = "  ε  ";
    for (let j = 0; j <= n; j++) row0 += `${dp[0][j]}  `;
    console.log(row0);

    for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
            if (a[i - 1] === b[j - 1]) {
                dp[i][j] = dp[i - 1][j - 1];
            } else {
                dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
            }
        }

        let row = `  ${a[i - 1]}  `;
        for (let j = 0; j <= n; j++) {
            const match = (j > 0 && a[i - 1] === b[j - 1]);
            row += match ? `${dp[i][j]}= ` : `${dp[i][j]}  `;
        }
        console.log(row);
    }

    console.log("\n  (= means characters matched, no cost)\n");
    return dp[m][n];
}

editDistanceTrace("horse", "ros");

// Demo 4: Spell checker simulation
console.log("=== Simple Spell Checker ===\n");

function spellCheck(word, dictionary) {
    const suggestions = dictionary
        .map(w => ({ word: w, dist: editDistanceOptimized(word, w) }))
        .sort((a, b) => a.dist - b.dist);

    return suggestions.slice(0, 5);
}

const dictionary = [
    "apple", "apply", "maple", "ample", "angle",
    "orange", "banana", "grape", "mango", "apricot",
    "application", "appliance", "appeal", "appear", "appreciate"
];

for (const typo of ["aple", "oragne", "banan", "grpe"]) {
    const suggestions = spellCheck(typo, dictionary);
    console.log(`  "${typo}" → suggestions:`);
    for (const s of suggestions) {
        console.log(`    "${s.word}" (distance ${s.dist})`);
    }
    console.log();
}

// Demo 5: Space optimization verification
console.log("=== Space Optimization ===\n");

for (const [a, b] of examples) {
    const full = editDistance(a, b).distance;
    const opt = editDistanceOptimized(a, b);
    console.log(`  "${a}" → "${b}": full=${full}, opt=${opt} ${full === opt ? "✓" : "✗"}`);
}
```

## C99 implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int min3(int a, int b, int c) {
    int m = a < b ? a : b;
    return m < c ? m : c;
}

/* === Edit Distance === */

int edit_distance(const char *a, const char *b, int **dp_out) {
    int m = strlen(a), n = strlen(b);
    int *dp = malloc((m + 1) * (n + 1) * sizeof(int));

    for (int i = 0; i <= m; i++) dp[i * (n + 1)] = i;
    for (int j = 0; j <= n; j++) dp[j] = j;

    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (a[i - 1] == b[j - 1]) {
                dp[i * (n + 1) + j] = dp[(i - 1) * (n + 1) + (j - 1)];
            } else {
                dp[i * (n + 1) + j] = 1 + min3(
                    dp[(i - 1) * (n + 1) + j],       /* delete */
                    dp[i * (n + 1) + (j - 1)],       /* insert */
                    dp[(i - 1) * (n + 1) + (j - 1)]  /* replace */
                );
            }
        }
    }

    int result = dp[m * (n + 1) + n];
    if (dp_out) *dp_out = dp;
    else free(dp);
    return result;
}

/* === Space-optimized === */

int edit_distance_opt(const char *a, const char *b) {
    int m = strlen(a), n = strlen(b);
    int *prev = malloc((n + 1) * sizeof(int));
    int *curr = malloc((n + 1) * sizeof(int));

    for (int j = 0; j <= n; j++) prev[j] = j;

    for (int i = 1; i <= m; i++) {
        curr[0] = i;
        for (int j = 1; j <= n; j++) {
            if (a[i - 1] == b[j - 1]) {
                curr[j] = prev[j - 1];
            } else {
                curr[j] = 1 + min3(prev[j], curr[j - 1], prev[j - 1]);
            }
        }
        int *tmp = prev; prev = curr; curr = tmp;
    }

    int result = prev[n];
    free(prev);
    free(curr);
    return result;
}

int main(void) {
    printf("=== Edit Distance ===\n\n");

    const char *pairs[][2] = {
        {"kitten", "sitting"},
        {"sunday", "saturday"},
        {"horse", "ros"},
        {"intention", "execution"},
        {"", "abc"},
        {"abc", "abc"},
    };

    for (int p = 0; p < 6; p++) {
        int dist = edit_distance(pairs[p][0], pairs[p][1], NULL);
        printf("  \"%s\" -> \"%s\": %d operations\n",
               pairs[p][0], pairs[p][1], dist);
    }

    /* DP table trace for "horse" -> "ros" */
    printf("\n=== DP Table: \"horse\" -> \"ros\" ===\n\n");
    {
        const char *a = "horse", *b = "ros";
        int m = 5, n = 3;
        int dp[6][4];

        for (int i = 0; i <= m; i++) dp[i][0] = i;
        for (int j = 0; j <= n; j++) dp[0][j] = j;

        printf("        e  ");
        for (int j = 0; j < n; j++) printf("%c  ", b[j]);
        printf("\n  ---------------\n");

        printf("  e  ");
        for (int j = 0; j <= n; j++) printf("%d  ", dp[0][j]);
        printf("\n");

        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                if (a[i - 1] == b[j - 1])
                    dp[i][j] = dp[i - 1][j - 1];
                else
                    dp[i][j] = 1 + min3(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
            }

            printf("  %c  ", a[i - 1]);
            for (int j = 0; j <= n; j++) {
                int match = (j > 0 && a[i - 1] == b[j - 1]);
                printf("%d%c ", dp[i][j], match ? '=' : ' ');
            }
            printf("\n");
        }
        printf("\n  Answer: %d\n", dp[m][n]);
    }

    /* Space optimization check */
    printf("\n=== Space Optimization ===\n\n");
    for (int p = 0; p < 6; p++) {
        int full = edit_distance(pairs[p][0], pairs[p][1], NULL);
        int opt = edit_distance_opt(pairs[p][0], pairs[p][1]);
        printf("  \"%s\" -> \"%s\": full=%d, opt=%d %s\n",
               pairs[p][0], pairs[p][1], full, opt,
               full == opt ? "ok" : "MISMATCH");
    }

    return 0;
}
```

## Explanation

### Tracing "horse" → "ros"

```
          ε   r   o   s
    ε     0   1   2   3
    h     1   1   2   3
    o     2   2   1=  2
    r     3   2=  2   2
    s     4   3   3   2=
    e     5   4   4   3

= means characters matched (free, no operation)
```

Reading the path from dp[5][3]=3 backward:
- (5,3): e≠s → replace e→s (cost 1), go to (4,2)
- (4,2): s≠o → came from dp[3][1]=2 via delete, go to (3,1)...

Actually, let's trace more carefully:
- dp[5][3]=3 came from dp[4][2]+1=3 (replace e→s)
- dp[4][2]=3 came from dp[3][2]+1=3 (delete s) — wait, dp[3][1]=2, dp[4][1]=3, dp[3][2]=2, min is dp[3][2]=2 (replace)
- Actually dp[4][2]=3: delete s gives dp[3][2]+1=3, or insert o gives dp[4][1]+1=4. Delete wins.
- dp[3][2]: r≠o, dp[2][1]=2 (replace), dp[2][2]=1 (delete), dp[3][1]=2 (insert). Min is dp[2][2]=1+1=2 (delete r)
- dp[2][2]: o=o match! Go to dp[1][1]
- dp[1][1]: h≠r, replace h→r

Operations: replace h→r, keep o, delete r, delete s, replace e→s → 3 operations.

### Three operations as three directions

Each cell in the table can be reached from three directions:

```
dp[i-1][j-1]  dp[i-1][j]
     ↘            ↓
dp[i][j-1] → dp[i][j]
```

- **Diagonal (↘):** Characters match (free) or replace (cost 1)
- **From above (↓):** Delete a character from A (cost 1)
- **From left (→):** Insert a character into A (cost 1)

### Relationship to LCS

Edit distance and LCS are closely related:

```
editDistance(A, B) = len(A) + len(B) - 2 × LCS(A, B)
```

This is true when only insertions and deletions are allowed (no replacements). With replacements, edit distance can be smaller.

### Complexity

- **Time:** O(m × n)
- **Space:** O(m × n) full, O(min(m, n)) space-optimized
- Same as LCS — both fill an (m+1) × (n+1) table

## Caution

- **Base cases are not all zero.** Unlike LCS where dp[i][0]=0, edit distance has dp[i][0]=i and dp[0][j]=j. Transforming "abc" to "" requires 3 deletions; transforming "" to "xyz" requires 3 insertions.
- **Replace is diagonal movement, not delete+insert.** Replace costs 1, not 2. Some formulations allow different costs for each operation — be clear about which version you're implementing.
- **Edit distance is symmetric:** `editDistance(A, B) = editDistance(B, A)`. The operations change (delete becomes insert and vice versa), but the count is the same.
- **Don't confuse with Hamming distance.** Hamming distance only counts substitutions and requires strings of equal length. Edit distance handles different lengths through insertions and deletions.

## Tips

- Edit distance is also known as Levenshtein distance. Some variations assign different costs to insert, delete, and replace (weighted edit distance).
- In Phase 19 Tutorial 03 (Matrix Chain Multiplication), you'll see another problem where the table is filled diagonally rather than row by row — a different DP table-filling pattern.
- For spell checking in practice, algorithms like BK-trees or symmetric delete use edit distance efficiently over large dictionaries, avoiding O(m × n) per word comparison.

## Practice exercises

1. **Weighted edit distance:** Modify the algorithm so insert costs 1, delete costs 1, and replace costs 2. How does this change the result for "kitten" → "sitting"?

2. **Edit distance with only insert and delete (no replace):** Implement this variant. Verify that `editDistance(A, B) = len(A) + len(B) - 2 × LCS(A, B)`.

3. **One edit distance:** Given two strings, determine if they are exactly one edit apart (one insert, delete, or replace). Can you do this in O(n) time without building the full DP table?
