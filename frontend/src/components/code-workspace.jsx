import { createSignal, createResource, Show, createEffect } from "solid-js";
import { currentTutorialId, activeLanguage, setActiveLanguage } from "../state";
import { fetchTutorial } from "../lib/tutorials";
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

  function handleRun(code) {
    if (activeLanguage() === "javascript") {
      runJavaScript(code);
    } else {
      setOutput({ success: false, stdout: "", error: "C99 execution requires WASM compiler (coming soon)" });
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
      {/* Language tabs */}
      <div class="tab-bar">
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
