import { createSignal, createResource } from "solid-js";
import ThemeToggle from "../components/theme-toggle";
import Sidebar from "../components/sidebar";
import TutorialContent from "../components/tutorial-content";
import CodeWorkspace from "../components/code-workspace";
import VizPanel from "../components/viz-panel";
import { currentTutorialId, codeMaximized, theme } from "../state";
import { fetchTutorial } from "../lib/tutorials";
import { extractVizData } from "../lib/viz/viz-data";
import { Show } from "solid-js";

export default function TutorialBrowser() {
  const [splitRatio, setSplitRatio] = createSignal(0.5);
  const [tutorial] = createResource(currentTutorialId, fetchTutorial);
  const vizData = () => extractVizData(tutorial());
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
    <div style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      <Sidebar />
      <div style={{ display: "flex", "flex-direction": "column", flex: "1", "min-width": "0" }}>
        {/* Top bar */}
        <div style={{
          display: "flex",
          "align-items": "center",
          "justify-content": "space-between",
          padding: "0.5rem 1rem",
          "border-bottom": "1px solid var(--border)",
          background: "var(--bg-secondary)",
          "flex-shrink": "0",
        }}>
          <a href="#/" style={{
            "text-decoration": "none",
            color: "var(--text-primary)",
            "font-weight": "600",
            "font-size": "0.9rem",
          }}>
            DSA Tutorial
          </a>
          <ThemeToggle />
        </div>

        {/* Main content area */}
        <Show
          when={currentTutorialId()}
          fallback={
            <div style={{
              flex: "1",
              display: "flex",
              "align-items": "center",
              "justify-content": "center",
              color: "var(--text-muted)",
            }}>
              Select a tutorial from the sidebar
            </div>
          }
        >
          <div ref={containerRef} style={{ display: "flex", flex: "1", overflow: "hidden" }}>
            <Show when={!codeMaximized()}>
              <div style={{ "flex-basis": `${splitRatio() * 100}%`, "min-width": "0", overflow: "hidden", display: "flex", "flex-direction": "column" }}>
                <TutorialContent />
                <Show when={vizData()}>
                  <VizPanel vizData={vizData()} theme={theme()} />
                </Show>
              </div>
              <div class="resize-handle" onMouseDown={onMouseDown} />
            </Show>
            <div style={{ "flex-basis": codeMaximized() ? "100%" : `${(1 - splitRatio()) * 100}%`, "min-width": "0", overflow: "hidden", display: "flex", "flex-direction": "column" }}>
              <CodeWorkspace />
            </div>
          </div>
        </Show>
      </div>
    </div>
  );
}
