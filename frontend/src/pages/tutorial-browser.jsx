import ThemeToggle from "../components/theme-toggle";
import Sidebar from "../components/sidebar";
import TutorialContent from "../components/tutorial-content";
import CodeWorkspace from "../components/code-workspace";
import { currentTutorialId, codeMaximized } from "../state";
import { Show } from "solid-js";

export default function TutorialBrowser() {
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
          <div style={{ display: "flex", "flex-direction": "column", flex: "1", overflow: "hidden" }}>
            <Show when={!codeMaximized()}>
              <TutorialContent />
            </Show>
            <CodeWorkspace />
          </div>
        </Show>
      </div>
    </div>
  );
}
