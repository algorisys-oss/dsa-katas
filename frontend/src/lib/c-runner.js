// Abstracted C code runner.
// All consuming code calls runC(code) and gets back { success, stdout, error }.
// Swap the backend by changing the provider below — no other files need to change.

/**
 * Provider interface: (code: string) => Promise<{ success, stdout, error }>
 *
 * Built-in providers:
 *   pistonProvider  — free public API, runs real GCC (default)
 *   customProvider  — point to your own backend
 */

// ── Piston API provider (tries multiple endpoints with fallback) ──
const PISTON_ENDPOINTS = [
  "http://localhost:2000/api/v2/execute",
  "https://emkc.org/api/v2/piston/execute",
];

function buildPistonBody(code) {
  return JSON.stringify({
    language: "c",
    version: "*",
    files: [{ name: "main.c", content: code }],
  });
}

function parsePistonResponse(data) {
  const compile = data.compile || {};
  const run = data.run || {};

  if (compile.message) {
    return { success: false, stdout: "", error: compile.message };
  }
  if (compile.stderr) {
    return { success: false, stdout: compile.stdout || "", error: compile.stderr };
  }
  if (run.signal || run.code !== 0) {
    return {
      success: false,
      stdout: run.stdout || "",
      error: run.stderr || `Process exited with code ${run.code}`,
    };
  }
  return { success: true, stdout: run.stdout || "", error: run.stderr || "" };
}

async function pistonProvider(code) {
  const body = buildPistonBody(code);
  const errors = [];

  for (const url of PISTON_ENDPOINTS) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      });
      if (!res.ok) {
        errors.push(`${url}: ${res.status} ${res.statusText}`);
        continue;
      }
      return parsePistonResponse(await res.json());
    } catch (e) {
      errors.push(`${url}: ${e.message}`);
    }
  }

  return { success: false, stdout: "", error: `All endpoints failed:\n${errors.join("\n")}` };
}

// ── Custom backend provider (template) ──
// Uncomment and set your endpoint to use your own backend.
// async function customProvider(code) {
//   const res = await fetch("http://localhost:8080/api/run-c", {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ code }),
//   });
//   const data = await res.json();
//   return { success: data.success, stdout: data.stdout || "", error: data.error || "" };
// }

// ── Active provider — change this one line to swap backends ──
const provider = pistonProvider;

/**
 * Compile and run C code.
 * @param {string} code - C source code
 * @returns {Promise<{ success: boolean, stdout: string, error: string }>}
 */
export async function runC(code) {
  try {
    return await provider(code);
  } catch (e) {
    return { success: false, stdout: "", error: e.message || String(e) };
  }
}
