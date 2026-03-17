---
id: bitwise-xor-finding-the-odd-one-out
phase: 28
phase_title: Binary Search and Stack Patterns
sequence: 4
title: Bitwise XOR — Finding the Odd One Out
hints:
  - XOR of a number with itself is 0, XOR of a number with 0 is itself
  - XOR all elements together — pairs cancel out, leaving the single/unique element
  - To find two unique numbers, XOR all then split by a set bit into two groups
---

## Description

You already know bitwise operations from earlier phases — AND, OR, shifts. Now we focus on one operator that has almost magical properties: **XOR** (exclusive or). XOR answers the question "are these two bits different?" If yes, the result is 1. If they are the same, the result is 0.

Here is the truth table:

```
 A | B | A XOR B
---+---+---------
 0 | 0 |    0
 0 | 1 |    1
 1 | 0 |    1
 1 | 1 |    0
```

Three properties make XOR extraordinarily useful for algorithm problems:

1. **Self-cancellation:** `a ^ a = 0`. Any number XORed with itself gives zero.
2. **Identity:** `a ^ 0 = a`. XOR with zero leaves a number unchanged.
3. **Commutativity and associativity:** You can XOR numbers in any order and the result is the same.

Put these together: if you XOR all elements of an array where every number appears twice except one, all the pairs cancel to zero, and you are left with the unique number. No hash set needed. O(n) time, O(1) space.

### Seeing It in Binary

Let's XOR the array `[2, 3, 2, 4, 3]` step by step:

```
 2 in binary: 010
 3 in binary: 011
 2 in binary: 010
 4 in binary: 100
 3 in binary: 011

Step by step:
  010  (start with 2)
^ 011  (XOR 3)
-----
  001

  001
^ 010  (XOR 2)
-----
  011

  011
^ 100  (XOR 4)
-----
  111

  111
^ 011  (XOR 3)
-----
  100  → that is 4 in decimal!

The pairs (2,2) and (3,3) cancelled out. Only 4 remains.
```

### What About Two Unique Numbers?

When two numbers appear once and all others appear twice, XORing everything gives you `a ^ b` — the XOR of the two unique numbers. That is not zero (since a and b differ), so at least one bit is set in the result.

Pick any set bit. It means `a` and `b` differ at that position — one has a 0 and the other has a 1. Split all the numbers into two groups based on that bit. Each group contains exactly one unique number plus pairs that cancel out. XOR each group separately to get `a` and `b`.

```
Array: [1, 2, 1, 3, 2, 5]

XOR all: 1^2^1^3^2^5 = 3^5 = 6  (binary: 110)

Rightmost set bit of 6: bit position 1 (value 2).

Group A (bit 1 is set):  2, 3, 2, 6  → XOR = 3   ← Wait, let's be careful.
Actually: numbers with bit 1 set: 2(10), 3(11), 2(10)  → XOR = 3
         numbers with bit 1 clear: 1(01), 1(01), 5(101) → XOR = 5

Result: the two unique numbers are 3 and 5.
```

### Missing Number via XOR

Given an array containing n distinct numbers from the range 0 to n, one number is missing. XOR all array elements with all numbers from 0 to n. The pairs cancel, leaving the missing number.

```
Array: [3, 0, 1]  (range 0 to 3, missing 2)

XOR array elements: 3 ^ 0 ^ 1 = 2... wait, let's trace:
  3 ^ 0 = 3
  3 ^ 1 = 2

XOR range 0..3:    0 ^ 1 ^ 2 ^ 3 = 0
  0 ^ 1 = 1
  1 ^ 2 = 3
  3 ^ 3 = 0

Combined: array_xor ^ range_xor = 2 ^ 0 = 2. Missing number is 2.
```

## Pseudocode

### Single Number (One Unique Element)

```
FUNCTION singleNumber(array)
    result ← 0
    FOR i ← 0 TO length(array) - 1
        result ← result XOR array[i]
    RETURN result
```

### Single Number III (Two Unique Elements)

```
FUNCTION singleNumberIII(array)
    xorAll ← 0
    FOR i ← 0 TO length(array) - 1
        xorAll ← xorAll XOR array[i]

    // Find the rightmost set bit (where a and b differ)
    rightmostBit ← xorAll AND (-xorAll)

    a ← 0
    b ← 0
    FOR i ← 0 TO length(array) - 1
        IF array[i] AND rightmostBit ≠ 0
            a ← a XOR array[i]
        ELSE
            b ← b XOR array[i]

    RETURN [a, b]
```

### Missing Number

```
FUNCTION missingNumber(array)
    n ← length(array)
    xorResult ← 0

    // XOR all indices 0..n and all array values
    FOR i ← 0 TO n - 1
        xorResult ← xorResult XOR i XOR array[i]
    xorResult ← xorResult XOR n

    RETURN xorResult
```

## JavaScript Implementation

```javascript
// --- Single Number (LC 136) ---
// Every element appears twice except one. Find the unique element.
function singleNumber(nums) {
    let result = 0;
    for (let i = 0; i < nums.length; i++) {
        result ^= nums[i]; // pairs cancel: a ^ a = 0
    }
    return result;
}

// --- Single Number III (LC 260) ---
// Exactly two elements appear once, all others appear twice.
// Find both unique elements.
function singleNumberIII(nums) {
    // Step 1: XOR everything to get a ^ b
    let xorAll = 0;
    for (let i = 0; i < nums.length; i++) {
        xorAll ^= nums[i];
    }

    // Step 2: Find rightmost set bit (a and b differ here)
    // The trick: x & (-x) isolates the lowest set bit
    const rightmostBit = xorAll & (-xorAll);

    // Step 3: Split into two groups and XOR each
    let a = 0;
    let b = 0;
    for (let i = 0; i < nums.length; i++) {
        if ((nums[i] & rightmostBit) !== 0) {
            a ^= nums[i];
        } else {
            b ^= nums[i];
        }
    }

    return [a, b];
}

// --- Missing Number (LC 268) ---
// Array of n numbers from range [0, n], one is missing.
function missingNumber(nums) {
    let xorResult = 0;

    // XOR all indices and all values together
    for (let i = 0; i < nums.length; i++) {
        xorResult ^= i ^ nums[i];
    }
    // XOR with n (the last index in the full range)
    xorResult ^= nums.length;

    return xorResult;
}

// --- Demo ---
console.log("=== Single Number ===");
const arr1 = [2, 3, 2, 4, 3];
console.log("Input: ", arr1);
console.log("Unique:", singleNumber(arr1));

console.log("\n=== Single Number III ===");
const arr2 = [1, 2, 1, 3, 2, 5];
console.log("Input: ", arr2);
const [numA, numB] = singleNumberIII(arr2);
console.log("Two unique numbers:", numA, numB);

console.log("\n=== Missing Number ===");
const arr3 = [3, 0, 1];
console.log("Input: ", arr3);
console.log("Missing:", missingNumber(arr3));

const arr4 = [9, 6, 4, 2, 3, 5, 7, 0, 1];
console.log("Input: ", arr4);
console.log("Missing:", missingNumber(arr4));

// Expected output:
// === Single Number ===
// Input:  [ 2, 3, 2, 4, 3 ]
// Unique: 4
//
// === Single Number III ===
// Input:  [ 1, 2, 1, 3, 2, 5 ]
// Two unique numbers: 3 5
//
// === Missing Number ===
// Input:  [ 3, 0, 1 ]
// Missing: 2
// Input:  [ 9, 6, 4, 2, 3, 5, 7, 0, 1 ]
// Missing: 8
```

## C99 Implementation

```c
#include <stdio.h>
#include <stdlib.h>

/* --- Single Number (LC 136) --- */
int singleNumber(const int *nums, int n) {
    int result = 0;
    for (int i = 0; i < n; i++) {
        result ^= nums[i];
    }
    return result;
}

/* --- Single Number III (LC 260) --- */
/* Writes the two unique numbers into out[0] and out[1] */
void singleNumberIII(const int *nums, int n, int *out) {
    /* Step 1: XOR all to get a ^ b */
    int xorAll = 0;
    for (int i = 0; i < n; i++) {
        xorAll ^= nums[i];
    }

    /* Step 2: Isolate rightmost set bit.
     * We use unsigned to avoid undefined behavior with INT_MIN. */
    unsigned int uxor = (unsigned int)xorAll;
    unsigned int rightmostBit = uxor & (~uxor + 1u);

    /* Step 3: Split and XOR each group */
    int a = 0, b = 0;
    for (int i = 0; i < n; i++) {
        if ((unsigned int)nums[i] & rightmostBit) {
            a ^= nums[i];
        } else {
            b ^= nums[i];
        }
    }

    out[0] = a;
    out[1] = b;
}

/* --- Missing Number (LC 268) --- */
int missingNumber(const int *nums, int n) {
    int xorResult = 0;
    for (int i = 0; i < n; i++) {
        xorResult ^= i ^ nums[i];
    }
    xorResult ^= n;
    return xorResult;
}

/* --- Helper: print an integer array --- */
void printArray(const int *arr, int n) {
    printf("[");
    for (int i = 0; i < n; i++) {
        printf("%d", arr[i]);
        if (i < n - 1) printf(", ");
    }
    printf("]");
}

int main(void) {
    /* Single Number */
    printf("=== Single Number ===\n");
    int arr1[] = {2, 3, 2, 4, 3};
    int n1 = sizeof(arr1) / sizeof(arr1[0]);
    printf("Input:  ");
    printArray(arr1, n1);
    printf("\nUnique: %d\n", singleNumber(arr1, n1));

    /* Single Number III */
    printf("\n=== Single Number III ===\n");
    int arr2[] = {1, 2, 1, 3, 2, 5};
    int n2 = sizeof(arr2) / sizeof(arr2[0]);
    int out[2];
    printf("Input:  ");
    printArray(arr2, n2);
    singleNumberIII(arr2, n2, out);
    printf("\nTwo unique numbers: %d %d\n", out[0], out[1]);

    /* Missing Number */
    printf("\n=== Missing Number ===\n");
    int arr3[] = {3, 0, 1};
    int n3 = sizeof(arr3) / sizeof(arr3[0]);
    printf("Input:  ");
    printArray(arr3, n3);
    printf("\nMissing: %d\n", missingNumber(arr3, n3));

    int arr4[] = {9, 6, 4, 2, 3, 5, 7, 0, 1};
    int n4 = sizeof(arr4) / sizeof(arr4[0]);
    printf("Input:  ");
    printArray(arr4, n4);
    printf("\nMissing: %d\n", missingNumber(arr4, n4));

    return 0;
}

/* Compile: gcc -std=c99 -Wall -o xor_tricks xor_tricks.c
 *
 * Expected output:
 * === Single Number ===
 * Input:  [2, 3, 2, 4, 3]
 * Unique: 4
 *
 * === Single Number III ===
 * Input:  [1, 2, 1, 3, 2, 5]
 * Two unique numbers: 3 5
 *
 * === Missing Number ===
 * Input:  [3, 0, 1]
 * Missing: 2
 * Input:  [9, 6, 4, 2, 3, 5, 7, 0, 1]
 * Missing: 8
 */
```

## Explanation

### Why Self-Cancellation Is So Powerful

The key insight is that XOR turns the "find the unique element" problem from a counting/hashing problem into a pure arithmetic one. With a hash set, you would need O(n) extra space to track which elements you have seen. With XOR, you just accumulate a running XOR and the pairs destroy themselves. Zero space, one pass.

This works because XOR is both commutative (`a ^ b = b ^ a`) and associative (`(a ^ b) ^ c = a ^ (b ^ c)`). The order does not matter. So `2 ^ 3 ^ 2` is the same as `2 ^ 2 ^ 3 = 0 ^ 3 = 3`. Every pair finds its partner and cancels, regardless of where the elements appear in the array.

### The Rightmost Set Bit Trick

In Single Number III, after XORing everything we get `a ^ b`. We need to separate `a` from `b`. The expression `x & (-x)` isolates the lowest set bit of `x`. Why? In two's complement, `-x` is `~x + 1`. Flipping all bits and adding 1 turns every bit below the lowest set bit back to 0, keeps the lowest set bit as 1, and flips everything above it. ANDing with the original keeps only that one bit.

```
Example: x = 6 (binary 110)
  x     = 0110
 -x     = 1010  (flip: 1001, add 1: 1010)
 x & -x = 0010  ← the rightmost set bit
```

This bit is where `a` and `b` differ, so splitting the array by this bit puts `a` in one group and `b` in the other. Paired numbers always land in the same group (they have identical bits), so they still cancel.

### Missing Number — A Clever XOR Application

Instead of summing 0 through n and subtracting (which can overflow for large n in languages with fixed-size integers), XOR provides an overflow-safe alternative. XOR every index 0 through n with every array element. The index-element pairs cancel for every number that is present, leaving only the missing number.

In the loop, `xorResult ^= i ^ nums[i]` handles indices 0 through n-1 and all array values. The final `xorResult ^= n` adds the last index of the full range. The result is the missing number.

## Caution

**XOR only works for pairs.** If a number appears three times, XOR will not cancel it out (`a ^ a ^ a = a`). The "single number" approach only works when duplicates come in even counts. For triples, you need a different bit-counting technique (like counting bits modulo 3).

**Negative numbers and two's complement.** XOR works correctly on negative integers in JavaScript and C because it operates on the binary representation directly. However, the `x & (-x)` trick for isolating the lowest set bit can cause undefined behavior in C if `x` is `INT_MIN` (because `-INT_MIN` overflows). The C99 implementation above uses unsigned types to avoid this.

**XOR does not preserve order.** The result of XOR tells you the unique value, but not its position in the array. If you need the index, you must do a second pass or track it separately.

**Do not confuse XOR (^) with exponentiation.** In JavaScript and C, `^` is XOR, not power. Use `Math.pow()` or `**` in JavaScript and `pow()` from `math.h` in C for exponentiation. This is a classic beginner trap.

**The two-unique-numbers split is not deterministic in output order.** The values in `out[0]` and `out[1]` depend on which group each number falls into based on the chosen bit. You may get `[3, 5]` or `[5, 3]`. If the problem requires sorted output, sort the two results.

## Tips

**When to reach for XOR.** If a problem says "every element appears exactly twice except one" or "find the missing number in a range," XOR should be your first thought. It is the optimal solution in both time and space.

**XOR as a hash-set replacement.** Any problem where you are using a hash set to find an unpaired element can potentially be replaced with XOR, saving O(n) space. However, this only works when the pairing structure is clean (exact duplicates, known ranges).

**Swap without a temporary variable.** XOR enables a neat party trick: swapping two variables without a temp.
```
a = a ^ b
b = a ^ b   // now b = original a
a = a ^ b   // now a = original b
```
This is elegant but rarely practical — modern compilers optimize regular swaps just as well, and the XOR version fails if `a` and `b` point to the same memory location.

**Building intuition with small examples.** When you encounter a new XOR problem, trace through it with 3-4 bit numbers on paper. Write out the binary, XOR bit by bit. The pattern becomes clear much faster visually than by thinking abstractly.

**Connection to error detection.** XOR is the foundation of parity checks and CRC (cyclic redundancy check) codes used in networking and storage. The self-cancellation property is what allows these systems to detect data corruption. Understanding XOR deeply here will pay off when you study systems programming or cryptography.

## Practice Exercises

**Exercise 1: Single Number with a Twist**
Given the array `[7, 3, 5, 7, 5, 9, 3]`, find the unique element using XOR. Trace through the computation by hand, showing the binary representation and running XOR at each step. Verify your answer by running the code.

**Exercise 2: Two Missing Numbers**
The array `[1, 3, 5, 6]` contains numbers from the range 1 to 6, but two are missing. Adapt the "two unique numbers" technique: XOR all array elements with all values 1 through 6. The result is `missing1 ^ missing2`. Use the rightmost set bit to split and find both missing numbers. Expected output: 2 and 4.

**Exercise 3: Single Number in a Sorted Context**
Given `[1, 1, 2, 3, 3, 4, 4]`, find the single number. You could use XOR in O(n), but since the array is sorted, can you do better? Think about how pairs affect indices (the first of a pair should be at an even index). Use binary search to achieve O(log n). Then compare: when is the XOR approach better, and when is binary search better?
