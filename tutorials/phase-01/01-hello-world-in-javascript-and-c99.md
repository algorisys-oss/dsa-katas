---
id: hello-world-js-c99
phase: 1
phase_title: Your First Code
sequence: 1
title: Hello World in JavaScript and C99
hints:
  - Every language has a way to print text — find it and you've written your first program
  - C99 needs more setup than JavaScript, but the extra steps teach you what's happening under the hood
---

## Description

For five tutorials, we thought in pseudocode. We designed algorithms, traced them by hand, and built a mental toolkit. Now it's time to make the computer do the work.

We're going to learn two languages at the same time. This might sound harder, but it's actually an advantage — by seeing the same idea in two different languages, you'll understand the *concept* better than someone who only knows one language.

### Why JavaScript?

JavaScript runs everywhere. Open your browser's developer console, type a line of code, and it runs immediately. No installation, no compiling. It's the fastest way from "I have an idea" to "it's running." JavaScript is **interpreted** — the computer reads your code line by line and executes it on the spot.

### Why C99?

C is one of the oldest and most influential languages. Operating systems, databases, and game engines are built in C. It's **compiled** — you write code, then a program called a **compiler** translates it into machine instructions, and *then* you run those instructions. This extra step gives you more control and teaches you what's really happening inside the machine. C99 is a specific version of C from 1999 — clean, well-defined, and widely supported.

### Interpreted vs Compiled

```
JavaScript (interpreted):
  [your code] → interpreter reads and runs it → output

C99 (compiled):
  [your code] → compiler translates to machine code → you run the machine code → output
```

The compiled approach is an extra step, but the result runs faster. For learning DSA, the speed difference doesn't matter — what matters is understanding both models.

## Pseudocode

```
ALGORITHM helloWorld

STEPS:
  1. PRINT "Hello, World!"
  2. PRINT "I am learning data structures and algorithms."
  3. PRINT "This is my first program."
```

The simplest possible algorithm — no input, no variables, no loops. Just output. Let's see it in two real languages.

## JavaScript Implementation

```javascript
// hello.js — your first JavaScript program
// Run with: node hello.js (or paste into browser console)

console.log("Hello, World!");
console.log("I am learning data structures and algorithms.");
console.log("This is my first program.");

// Expected output:
// Hello, World!
// I am learning data structures and algorithms.
// This is my first program.
```

That's it. Three lines. `console.log()` is JavaScript's way of printing text to the screen. The text goes inside quotes (either `"double"` or `'single'` — both work).

**How to run it:**
1. **Browser console:** Press F12 in any browser, click "Console", paste the code, press Enter.
2. **Node.js:** Save as `hello.js`, then run `node hello.js` in a terminal.

## C99 Implementation

```c
/* hello.c — your first C99 program */
/* Compile with: gcc -std=c99 -Wall hello.c -o hello */
/* Run with: ./hello */

#include <stdio.h>

int main(void) {
    printf("Hello, World!\n");
    printf("I am learning data structures and algorithms.\n");
    printf("This is my first program.\n");
    return 0;
}

/* Expected output:
Hello, World!
I am learning data structures and algorithms.
This is my first program.
*/
```

More code for the same result. Let's break down every piece:

| Line | What it does |
|------|-------------|
| `#include <stdio.h>` | Load the standard input/output library. Without this, `printf` doesn't exist. |
| `int main(void)` | The starting point of every C program. The computer looks for `main` and begins there. |
| `{` and `}` | Curly braces mark the beginning and end of a block of code. |
| `printf("...\n")` | Print text. `\n` means "new line" — without it, the next print continues on the same line. |
| `return 0;` | Tell the operating system "I finished successfully." 0 means no errors. |
| `;` | Every statement in C ends with a semicolon. Forget one and the compiler will complain. |

**How to run it:**
1. Save as `hello.c`
2. Compile: `gcc -std=c99 -Wall hello.c -o hello`
3. Run: `./hello`

The `-std=c99` flag tells the compiler to use C99 rules. `-Wall` turns on all warnings — this helps you catch mistakes early. `-o hello` names the output file `hello`.

## Explanation

### Comparing the two

| Aspect | JavaScript | C99 |
|--------|-----------|-----|
| Print function | `console.log()` | `printf()` |
| New line | Automatic after each `console.log` | Manual — you must add `\n` |
| Semicolons | Optional (but recommended) | Required — forgetting one is an error |
| Entry point | Runs from top of file | Must have a `main` function |
| Running | `node file.js` (one step) | Compile then run (two steps) |
| Strings | `"double"` or `'single'` quotes | `"double"` quotes only |

### What's happening under the hood

**JavaScript:** The Node.js interpreter (or browser) reads your file from top to bottom. When it hits `console.log(...)`, it evaluates the string and sends it to the terminal.

**C99:** The compiler (`gcc`) reads your entire file, checks for errors, and converts it into a binary file (`hello`). This binary contains machine instructions that your CPU understands directly. When you run `./hello`, the operating system loads those instructions and the CPU executes them.

### Why `main`?

In C, a program can have many functions (we'll write our own soon). The `main` function is special — it's where execution begins. Think of it as the front door of your program. JavaScript doesn't need this because it simply runs from the first line to the last.

### Why `return 0`?

When your C program finishes, it returns a number to the operating system. By convention, `0` means "everything went fine." A non-zero number means something went wrong. You'll occasionally see `return 1` to signal an error.

## Caution

**"I forgot `#include <stdio.h>` in C."** The compiler will say something like `implicit declaration of function 'printf'`. This means you used a function the compiler doesn't know about. The `#include` line is how you tell C what functions are available.

**"I forgot the semicolons in C."** The error message might point to the line *after* the missing semicolon, which is confusing. If you see a strange error, check the line above it for a missing `;`.

**"My C program compiled but prints everything on one line."** You forgot `\n` at the end of your `printf` strings. Unlike `console.log`, `printf` doesn't add a new line automatically.

**"JavaScript seems way easier. Why learn C?"** For printing "hello," yes, JS is simpler. But C teaches you concepts — memory, types, pointers — that most languages hide from you. Understanding these makes you a stronger programmer in *any* language. When we get to linked lists and trees, C will show you exactly how data is stored in memory.

## Tips

- **Set up both environments now.** Make sure you can run a JavaScript file with Node.js and compile/run a C file with `gcc`. Struggling with setup later when algorithms are complex is frustrating.
- **Type the code yourself.** Don't copy-paste. Typing builds muscle memory and forces you to notice every character — the semicolons, the `\n`, the braces.
- **Try breaking the code intentionally.** Remove a semicolon in C and see the error. Remove `\n` and see the output change. Remove `#include <stdio.h>` and see what happens. Understanding errors is as important as writing correct code.
- Next: we'll look at variables and types — how JavaScript and C99 store numbers, text, and true/false values differently.

## Practice Exercises

**Exercise 1 — Personalize it**
Modify both programs to print your name, your age, and your favorite hobby. Run both and verify the output matches.

**Exercise 2 — ASCII art**
Write a program (in both JS and C99) that prints a simple shape using text characters:
```
  *
 ***
*****
 ***
  *
```
How many `printf` / `console.log` calls do you need?

**Exercise 3 — Escape characters**
In C99, `\n` is a new line. Research what `\t` does (tab). Write a C99 program that prints a simple table:
```
Name	Age	City
Alex	16	London
Sam	17	Tokyo
```
Then do the same in JavaScript. Does JS also support `\t` inside strings?
