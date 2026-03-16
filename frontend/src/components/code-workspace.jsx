import { createSignal, createResource, Show } from "solid-js";
import { currentTutorialId, activeLanguage, setActiveLanguage, theme, toggleTheme, codeMaximized, setCodeMaximized } from "../state";
import { fetchTutorial } from "../lib/tutorials";
import { runC } from "../lib/c-runner";
import CodePanel from "./code-panel";
import OutputPanel from "./output-panel";

export default function CodeWorkspace() {
  const [tutorial] = createResource(currentTutorialId, fetchTutorial);
  const [splitRatio, setSplitRatio] = createSignal(0.55);
  const [output, setOutput] = createSignal(null);
  const [running, setRunning] = createSignal(false);

  // Extract code blocks from tutorial content
  function extractCode(lang) {
    const t = tutorial();
    if (!t) return "";
    const content = t.content;
    const regex = lang === "javascript"
      ? /```javascript\n([\s\S]*?)```/
      : /```c\n([\s\S]*?)```/;
    const match = content.match(regex);
    return match ? match[1].trim() : `// No ${lang} code in this tutorial`;
  }

  // Run JavaScript in a sandboxed Web Worker
  function runJavaScript(code) {
    setRunning(true);
    setOutput(null);

    const workerCode = `
      const logs = [];
      const origLog = console.log;
      console.log = (...args) => logs.push(args.map(a => typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a)).join(' '));
      console.error = (...args) => logs.push('[stderr] ' + args.join(' '));
      try {
        ${code}
        self.postMessage({ success: true, stdout: logs.join('\\n') });
      } catch (e) {
        self.postMessage({ success: false, stdout: logs.join('\\n'), error: e.message });
      }
    `;

    const blob = new Blob([workerCode], { type: "application/javascript" });
    const worker = new Worker(URL.createObjectURL(blob));
    const timeout = setTimeout(() => {
      worker.terminate();
      setOutput({ success: false, stdout: "", error: "Execution timed out (5s limit)" });
      setRunning(false);
    }, 5000);

    worker.onmessage = (e) => {
      clearTimeout(timeout);
      setOutput(e.data);
      setRunning(false);
      worker.terminate();
    };

    worker.onerror = (e) => {
      clearTimeout(timeout);
      setOutput({ success: false, stdout: "", error: e.message });
      setRunning(false);
      worker.terminate();
    };
  }

  async function handleRun(code) {
    if (activeLanguage() === "javascript") {
      runJavaScript(code);
    } else {
      setRunning(true);
      setOutput(null);
      const result = await runC(code);
      setOutput(result);
      setRunning(false);
    }
  }

  // Resize handling
  let containerRef;

  function onMouseDown(e) {
    e.preventDefault();
    function onMouseMove(e) {
      if (!containerRef) return;
      const rect = containerRef.getBoundingClientRect();
      const ratio = (e.clientX - rect.left) / rect.width;
      setSplitRatio(Math.max(0.2, Math.min(0.8, ratio)));
    }
    function onMouseUp() {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
    }
    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
  }

  return (
    <div style={{ display: "flex", "flex-direction": "column", flex: "1", "min-height": "0" }}>
      {/* Language tabs + toolbar */}
      <div class="tab-bar" style={{ "justify-content": "space-between" }}>
        <div style={{ display: "flex" }}>
          <button
            class={`tab ${activeLanguage() === "javascript" ? "tab--active" : ""}`}
            onClick={() => setActiveLanguage("javascript")}
          >
            JavaScript
          </button>
          <button
            class={`tab ${activeLanguage() === "c" ? "tab--active" : ""}`}
            onClick={() => setActiveLanguage("c")}
          >
            C99
          </button>
        </div>
        <div style={{ display: "flex", "align-items": "center", gap: "0.25rem", "padding-right": "0.5rem" }}>
          {/* Theme toggle */}
          <button
            class="maximize-btn"
            onClick={toggleTheme}
            title="Toggle theme"
            style={{ "font-size": "0.875rem" }}
          >
            {theme() === "dark" ? "\u2600" : "\u263E"}
          </button>
          {/* Maximize / Minimize toggle */}
          <button
            class="maximize-btn"
            onClick={() => setCodeMaximized(!codeMaximized())}
            title={codeMaximized() ? "Restore" : "Maximize"}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5">
              {codeMaximized() ? (
                <>
                  <rect x="4" y="1" width="9" height="9" rx="1" />
                  <path d="M4 4H2a1 1 0 00-1 1v7a1 1 0 001 1h7a1 1 0 001-1v-2" />
                </>
              ) : (
                <rect x="1" y="1" width="12" height="12" rx="1" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Code + Output panels */}
      <div class="workspace" ref={containerRef}>
        <div class="panel" style={{ "flex-basis": `${splitRatio() * 100}%` }}>
          <Show when={tutorial()}>
            <CodePanel
              code={extractCode(activeLanguage())}
              language={activeLanguage()}
              onRun={handleRun}
              running={running()}
            />
          </Show>
        </div>

        <div class="resize-handle" onMouseDown={onMouseDown} />

        <div class="panel" style={{ "flex-basis": `${(1 - splitRatio()) * 100}%` }}>
          <OutputPanel output={output()} running={running()} />
        </div>
      </div>
    </div>
  );
}
