// Abstracted C code runner — currently backed by picoc-js (PicoC WASM interpreter).
// Swap the implementation here to upgrade to a full compiler (e.g. @wasmer/sdk + clang)
// without changing any consuming code.

const PICOC_CDN = "https://unpkg.com/picoc-js@1.0.12/dist/bundle.umd.js";

let loadPromise = null;

function loadPicoc() {
  if (loadPromise) return loadPromise;
  if (window.picocjs) return Promise.resolve();

  loadPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = PICOC_CDN;
    script.onload = resolve;
    script.onerror = () => reject(new Error("Failed to load C runtime"));
    document.head.appendChild(script);
  });

  return loadPromise;
}

/**
 * Compile and run C code, returning captured stdout/stderr.
 * @param {string} code - C source code
 * @returns {Promise<{ success: boolean, stdout: string, error: string }>}
 */
export async function runC(code) {
  try {
    await loadPicoc();
  } catch (e) {
    return { success: false, stdout: "", error: e.message };
  }

  return new Promise((resolve) => {
    const lines = [];
    const timeout = setTimeout(() => {
      resolve({ success: false, stdout: lines.join("\n"), error: "Execution timed out (5s limit)" });
    }, 5000);

    try {
      window.picocjs.runC(code, (output) => {
        lines.push(output);
      });
      clearTimeout(timeout);
      resolve({ success: true, stdout: lines.join("\n"), error: "" });
    } catch (e) {
      clearTimeout(timeout);
      resolve({ success: false, stdout: lines.join("\n"), error: e.message || String(e) });
    }
  });
}
