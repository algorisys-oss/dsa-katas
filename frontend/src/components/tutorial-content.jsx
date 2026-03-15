import { createResource, Show, createSignal } from "solid-js";
import { currentTutorialId } from "../state";
import { fetchTutorial } from "../lib/tutorials";
import { renderMarkdown } from "../lib/markdown";

export default function TutorialContent() {
  const [tutorial] = createResource(currentTutorialId, fetchTutorial);
  const [expanded, setExpanded] = createSignal(true);

  return (
    <div style={{
      flex: expanded() ? "1" : "0 0 40px",
      display: "flex",
      "flex-direction": "column",
      overflow: "hidden",
      "border-bottom": "1px solid var(--border)",
      transition: "flex 0.2s",
    }}>
      {/* Header */}
      <div class="panel-header" onClick={() => setExpanded(!expanded())} style={{ cursor: "pointer" }}>
        <div style={{ display: "flex", "align-items": "center", gap: "0.5rem" }}>
          <span class={`phase-chevron ${expanded() ? "phase-chevron--open" : ""}`} style={{ "font-size": "0.7rem" }}>&#9656;</span>
          <Show when={tutorial()} fallback="Loading...">
            <span>{tutorial().title}</span>
          </Show>
        </div>
      </div>

      {/* Content */}
      <Show when={expanded()}>
        <Show when={tutorial()} fallback={
          <div style={{ padding: "1rem", color: "var(--text-muted)" }}>Loading tutorial...</div>
        }>
          <div class="markdown-body" innerHTML={renderMarkdown(tutorial().content)} />
        </Show>
      </Show>
    </div>
  );
}
