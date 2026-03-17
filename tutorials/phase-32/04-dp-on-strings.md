---
id: dp-on-strings
phase: 32
phase_title: Dynamic Programming Patterns
sequence: 4
title: "DP on Strings — Edit Distance, LCS, Palindromes"
hints:
  - "Whenever two strings need comparing, draw a 2D grid with one string on each axis — each cell dp[i][j] answers the question for the first i characters of string A and the first j characters of string B"
  - "The Longest Palindromic Subsequence is just the LCS of the string with its reverse — reuse patterns you already know"
  - "For Distinct Subsequences, think about each character in t: at every position in s you either use that character to match or you skip it"
---

## Description

Back in Phase 19, you learned two of the most important DP problems: Longest Common Subsequence (LCS) and Edit Distance. Now it is time to step back and see the **pattern** that connects them — and a whole family of other string problems.

The pattern is this: whenever a problem gives you **two strings** (or one string compared against itself) and asks about subsequences, substrings, or transformations, you almost certainly need a **2D DP table**. One string labels the rows, the other labels the columns, and each cell `dp[i][j]` answers the problem's question restricted to the first `i` characters of one string and the first `j` characters of the other.

Here is the 2D grid for comparing the strings `"ACE"` and `"ABCDE"`:

```
        ""   A   B   C   D   E
    ┌────┬────┬────┬────┬────┬────┐
 "" │  0 │  0 │  0 │  0 │  0 │  0 │
    ├────┼────┼────┼────┼────┼────┤
 A  │  0 │  1 │  1 │  1 │  1 │  1 │
    ├────┼────┼────┼────┼────┼────┤
 C  │  0 │  1 │  1 │  2 │  2 │  2 │
    ├────┼────┼────┼────┼────┼────┤
 E  │  0 │  1 │  1 │  2 │  2 │  3 │
    └────┴────┴────┴────┴────┴────┘
                              ↑
                         LCS = 3 ("ACE")
```

Every cell depends on up to three neighbours: the cell above, the cell to the left, and the cell diagonally above-left. The diagonal path traced through matching characters gives you the answer.

This tutorial covers four classic problems that all follow this pattern:

1. **LCS** (LeetCode 1143) — length of the longest common subsequence.
2. **Edit Distance** (LeetCode 72) — minimum insertions, deletions, and replacements to turn one string into another.
3. **Longest Palindromic Subsequence** (LeetCode 516) — reduce to LCS of the string and its reverse.
4. **Distinct Subsequences** (LeetCode 115) — count the number of ways to form string `t` as a subsequence of string `s`.

Once you recognise the pattern, new string DP problems become variations on the same theme.

## Pseudocode

### LCS (review)

```
FUNCTION lcs(a, b)
    m ← length(a)
    n ← length(b)
    dp ← 2D array of size (m+1) x (n+1), all zeros

    FOR i ← 1 TO m
        FOR j ← 1 TO n
            IF a[i-1] = b[j-1]
                dp[i][j] ← dp[i-1][j-1] + 1
            ELSE
                dp[i][j] ← max(dp[i-1][j], dp[i][j-1])

    RETURN dp[m][n]
```

### Edit Distance (review)

```
FUNCTION editDistance(a, b)
    m ← length(a)
    n ← length(b)
    dp ← 2D array of size (m+1) x (n+1)

    FOR i ← 0 TO m
        dp[i][0] ← i          // delete all characters
    FOR j ← 0 TO n
        dp[0][j] ← j          // insert all characters

    FOR i ← 1 TO m
        FOR j ← 1 TO n
            IF a[i-1] = b[j-1]
                dp[i][j] ← dp[i-1][j-1]       // no operation needed
            ELSE
                dp[i][j] ← 1 + min(
                    dp[i-1][j],                 // delete from a
                    dp[i][j-1],                 // insert into a
                    dp[i-1][j-1]                // replace in a
                )

    RETURN dp[m][n]
```

### Longest Palindromic Subsequence

```
FUNCTION longestPalindromicSubseq(s)
    rev ← reverse(s)
    RETURN lcs(s, rev)
```

### Distinct Subsequences

```
FUNCTION distinctSubsequences(s, t)
    m ← length(s)
    n ← length(t)
    dp ← 2D array of size (m+1) x (n+1), all zeros

    // empty t can be formed from any prefix of s in exactly 1 way
    FOR i ← 0 TO m
        dp[i][0] ← 1

    FOR i ← 1 TO m
        FOR j ← 1 TO n
            dp[i][j] ← dp[i-1][j]             // skip s[i-1]
            IF s[i-1] = t[j-1]
                dp[i][j] ← dp[i][j] + dp[i-1][j-1]   // use s[i-1]

    RETURN dp[m][n]
```

## JavaScript Implementation

```javascript
// --- 1. Longest Common Subsequence (LC 1143) ---

const longestCommonSubsequence = (text1, text2) => {
    const m = text1.length;
    const n = text2.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

    for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
            if (text1[i - 1] === text2[j - 1]) {
                dp[i][j] = dp[i - 1][j - 1] + 1;
            } else {
                dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
            }
        }
    }
    return dp[m][n];
};

// --- 2. Edit Distance (LC 72) ---

const minDistance = (word1, word2) => {
    const m = word1.length;
    const n = word2.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;

    for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
            if (word1[i - 1] === word2[j - 1]) {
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
    return dp[m][n];
};

// --- 3. Longest Palindromic Subsequence (LC 516) ---

const longestPalindromeSubseq = (s) => {
    const rev = s.split("").reverse().join("");
    return longestCommonSubsequence(s, rev);
};

// --- 4. Distinct Subsequences (LC 115) ---

const numDistinct = (s, t) => {
    const m = s.length;
    const n = t.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

    // one way to form empty t: delete everything
    for (let i = 0; i <= m; i++) dp[i][0] = 1;

    for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
            dp[i][j] = dp[i - 1][j]; // skip s[i-1]
            if (s[i - 1] === t[j - 1]) {
                dp[i][j] += dp[i - 1][j - 1]; // use s[i-1] to match t[j-1]
            }
        }
    }
    return dp[m][n];
};

// --- Demo ---

console.log("=== LCS ===");
console.log(longestCommonSubsequence("abcde", "ace"));   // 3
console.log(longestCommonSubsequence("abc", "def"));     // 0

console.log("\n=== Edit Distance ===");
console.log(minDistance("horse", "ros"));                 // 3
console.log(minDistance("intention", "execution"));       // 5

console.log("\n=== Longest Palindromic Subsequence ===");
console.log(longestPalindromeSubseq("bbbab"));           // 4
console.log(longestPalindromeSubseq("cbbd"));            // 2

console.log("\n=== Distinct Subsequences ===");
console.log(numDistinct("rabbbit", "rabbit"));           // 3
console.log(numDistinct("babgbag", "bag"));              // 5

// Expected output:
// === LCS ===
// 3
// 0
//
// === Edit Distance ===
// 3
// 5
//
// === Longest Palindromic Subsequence ===
// 4
// 2
//
// === Distinct Subsequences ===
// 3
// 5
```

## C99 Implementation

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* Helper: allocate a 2D int array of size (rows x cols), zero-initialised */
int **alloc2d(int rows, int cols) {
    int **grid = malloc(rows * sizeof(int *));
    for (int i = 0; i < rows; i++) {
        grid[i] = calloc(cols, sizeof(int));
    }
    return grid;
}

void free2d(int **grid, int rows) {
    for (int i = 0; i < rows; i++) free(grid[i]);
    free(grid);
}

int max(int a, int b) { return a > b ? a : b; }

int min3(int a, int b, int c) {
    int m = a < b ? a : b;
    return m < c ? m : c;
}

/* --- 1. Longest Common Subsequence (LC 1143) --- */

int lcs(const char *a, const char *b) {
    int m = strlen(a);
    int n = strlen(b);
    int **dp = alloc2d(m + 1, n + 1);

    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (a[i - 1] == b[j - 1]) {
                dp[i][j] = dp[i - 1][j - 1] + 1;
            } else {
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]);
            }
        }
    }
    int result = dp[m][n];
    free2d(dp, m + 1);
    return result;
}

/* --- 2. Edit Distance (LC 72) --- */

int edit_distance(const char *a, const char *b) {
    int m = strlen(a);
    int n = strlen(b);
    int **dp = alloc2d(m + 1, n + 1);

    for (int i = 0; i <= m; i++) dp[i][0] = i;
    for (int j = 0; j <= n; j++) dp[0][j] = j;

    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (a[i - 1] == b[j - 1]) {
                dp[i][j] = dp[i - 1][j - 1];
            } else {
                dp[i][j] = 1 + min3(
                    dp[i - 1][j],       /* delete  */
                    dp[i][j - 1],       /* insert  */
                    dp[i - 1][j - 1]    /* replace */
                );
            }
        }
    }
    int result = dp[m][n];
    free2d(dp, m + 1);
    return result;
}

/* --- 3. Longest Palindromic Subsequence (LC 516) --- */

int longest_palindrome_subseq(const char *s) {
    int n = strlen(s);
    char *rev = malloc(n + 1);
    for (int i = 0; i < n; i++) {
        rev[i] = s[n - 1 - i];
    }
    rev[n] = '\0';

    int result = lcs(s, rev);
    free(rev);
    return result;
}

/* --- 4. Distinct Subsequences (LC 115) --- */

long long distinct_subsequences(const char *s, const char *t) {
    int m = strlen(s);
    int n = strlen(t);

    /* Use long long to avoid overflow with larger inputs */
    long long **dp = malloc((m + 1) * sizeof(long long *));
    for (int i = 0; i <= m; i++) {
        dp[i] = calloc(n + 1, sizeof(long long));
        dp[i][0] = 1; /* one way to form empty t */
    }

    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            dp[i][j] = dp[i - 1][j]; /* skip s[i-1] */
            if (s[i - 1] == t[j - 1]) {
                dp[i][j] += dp[i - 1][j - 1]; /* use s[i-1] */
            }
        }
    }

    long long result = dp[m][n];
    for (int i = 0; i <= m; i++) free(dp[i]);
    free(dp);
    return result;
}

/* --- Demo --- */

int main(void) {
    printf("=== LCS ===\n");
    printf("%d\n", lcs("abcde", "ace"));          /* 3 */
    printf("%d\n", lcs("abc", "def"));             /* 0 */

    printf("\n=== Edit Distance ===\n");
    printf("%d\n", edit_distance("horse", "ros")); /* 3 */
    printf("%d\n", edit_distance("intention", "execution")); /* 5 */

    printf("\n=== Longest Palindromic Subsequence ===\n");
    printf("%d\n", longest_palindrome_subseq("bbbab")); /* 4 */
    printf("%d\n", longest_palindrome_subseq("cbbd"));  /* 2 */

    printf("\n=== Distinct Subsequences ===\n");
    printf("%lld\n", distinct_subsequences("rabbbit", "rabbit")); /* 3 */
    printf("%lld\n", distinct_subsequences("babgbag", "bag"));    /* 5 */

    return 0;
}

/* Expected output:
 * === LCS ===
 * 3
 * 0
 *
 * === Edit Distance ===
 * 3
 * 5
 *
 * === Longest Palindromic Subsequence ===
 * 4
 * 2
 *
 * === Distinct Subsequences ===
 * 3
 * 5
 */
```

## Explanation

All four problems share the same skeleton. Let us trace through each one to see why.

### The shared 2D grid structure

Every problem creates a table `dp` with dimensions `(m+1) x (n+1)` where `m` and `n` are the lengths of the two strings (or the string and its reverse). Row 0 and column 0 represent the **empty prefix** — the base cases. Each cell `dp[i][j]` answers the problem's question using only the first `i` characters of one string and the first `j` characters of the other.

### LCS — tracing through "abcde" and "ace"

When we reach cell `(1,1)`, we compare `a[0]='a'` with `b[0]='a'`. They match, so `dp[1][1] = dp[0][0] + 1 = 1`. When characters do not match, we take the better answer from either dropping a character from `a` (cell above) or dropping one from `b` (cell to the left). The final answer lives in `dp[5][3] = 3`.

### Edit Distance — "horse" to "ros"

The base cases say: turning an empty string into a string of length `j` costs `j` insertions, and turning a string of length `i` into empty costs `i` deletions. At each cell, if characters match, the cost is the same as `dp[i-1][j-1]` (no operation needed). Otherwise we pick the cheapest of delete, insert, or replace and add 1.

### Longest Palindromic Subsequence — the clever reduction

A palindrome reads the same forwards and backwards. So the longest palindromic subsequence of `s` is the longest sequence of characters that appears in both `s` and `reverse(s)` — which is exactly LCS. For `"bbbab"`, its reverse is `"babbb"`, and `lcs("bbbab", "babbb") = 4` (the subsequence `"bbbb"`).

### Distinct Subsequences — counting paths

This one counts rather than optimises. `dp[i][j]` stores the number of ways to form `t[0..j-1]` as a subsequence of `s[0..i-1]`. At each cell we always carry forward `dp[i-1][j]` (skip `s[i-1]`). If `s[i-1]` matches `t[j-1]`, we can also use it, adding `dp[i-1][j-1]` more ways.

For `s="rabbbit"`, `t="rabbit"`: the three `b`'s offer three different ways to pick two `b`'s for `"rabbit"`, giving the answer 3.

### Backtracking through the grid

To reconstruct the actual LCS (not just its length), trace backwards from `dp[m][n]`:

```
Start at dp[m][n]
    ┌──────────────────────────────────────┐
    │ IF a[i-1] = b[j-1]:                 │
    │     include this char, move ↖        │
    │ ELSE IF dp[i-1][j] >= dp[i][j-1]:   │
    │     move ↑                           │
    │ ELSE:                                │
    │     move ←                           │
    └──────────────────────────────────────┘
```

The diagonal moves correspond to matched characters. This backtracking works similarly for Edit Distance (diagonal = match/replace, up = delete, left = insert).

## Caution

**Confusing subsequence with substring.** A subsequence does not need to be contiguous — "ace" is a subsequence of "abcde" but not a substring. If a problem asks for substrings, you need a different recurrence (often resetting to 0 when characters do not match).

**Off-by-one on indices.** The DP table has dimensions `(m+1) x (n+1)` because row 0 and column 0 represent empty prefixes. When accessing the actual string, use `s[i-1]`, not `s[i]`. This is the single most common bug in string DP.

**Forgetting base cases.** Each problem has different base cases. In LCS, the zero row and column are all 0. In Edit Distance, they count up from 0. In Distinct Subsequences, the zero column (empty `t`) is all 1 but the zero row (empty `s`, non-empty `t`) is all 0. Getting these wrong silently produces wrong answers.

**Memory for large inputs.** A full 2D table for two strings of length 1000 uses 1,000,000 cells. If you only need the final answer (not the backtracking path), you can optimise to O(n) space by keeping only two rows at a time. But do this only after the O(m*n) solution is correct.

**Integer overflow in Distinct Subsequences.** The count can grow very fast. In C99, use `long long`. In JavaScript, numbers are safe up to 2^53, which is usually enough for competitive programming constraints, but be aware of the limit.

## Tips

**Recognising the pattern.** When you see a problem with two strings and words like "subsequence", "transform", "edit", or "match", reach for the 2D DP grid. Even if the problem looks unfamiliar, try defining `dp[i][j]` as the answer restricted to the first `i` and `j` characters — the recurrence often writes itself.

**The palindrome trick generalises.** Any problem about palindromic subsequences can be reduced to LCS with the reversed string. This saves you from inventing a new recurrence from scratch.

**Space optimisation.** Since each row only depends on the previous row, you can reduce space from O(m*n) to O(n) by using two 1D arrays and alternating between them. This is worth doing in competitive programming but keep the 2D version for learning and debugging.

**Practice on variations.** Once you are comfortable with these four problems, try Longest Common Substring (reset to 0 on mismatch), Shortest Common Supersequence (LC 1092), and Interleaving String (LC 97). They all follow the same 2D grid pattern with small changes to the recurrence.

**Connection to future topics.** In Phase 33, we will look at interval DP, which also uses a 2D table — but instead of two strings on the axes, you will have the start and end indices of a single string or array. The mental model of "fill a 2D grid based on smaller subproblems" stays the same.

## Practice Exercises

**Exercise 1: Longest Common Substring (not subsequence)**
Given two strings, find the length of their longest common **substring** (contiguous). Modify the LCS recurrence so that `dp[i][j] = 0` when characters do not match, and track the global maximum. Test with `"abcdef"` and `"zbcdf"` (answer: 3, the substring `"bcd"`).

**Exercise 2: Minimum ASCII Delete Sum (LC 712)**
Given two strings, find the minimum sum of ASCII values of characters you must delete from both strings to make them equal. This is a variation of LCS where instead of counting characters, you sum ASCII values. Define `dp[i][j]` as the minimum delete cost for `s[0..i-1]` and `t[0..j-1]`. Test with `s = "sea"`, `t = "eat"` (answer: 231).

**Exercise 3: Shortest Common Supersequence (LC 1092)**
Given two strings, find the shortest string that has both as subsequences. First compute the LCS, then reconstruct the supersequence by interleaving characters from both strings while including the LCS only once. The length is `m + n - lcs_length`. Test with `"abac"` and `"cab"` (answer: `"cabac"`, length 5). This exercise forces you to practice backtracking through the DP grid.
