import { createResource, Show } from "solid-js";
import { currentTutorialId } from "../state";
import { fetchTutorial } from "../lib/tutorials";
import { renderMarkdown } from "../lib/markdown";

export default function TutorialContent() {
  const [tutorial] = createResource(currentTutorialId, fetchTutorial);

  return (
    <div style={{
      flex: "1",
      display: "flex",
      "flex-direction": "column",
      overflow: "hidden",
    }}>
      {/* Header */}
      <div class="panel-header">
        <Show when={tutorial()} fallback="Loading...">
          <span>{tutorial().title}</span>
        </Show>
      </div>

      {/* Content */}
      <Show when={tutorial()} fallback={
        <div style={{ padding: "1rem", color: "var(--text-muted)" }}>Loading tutorial...</div>
      }>
        <div class="markdown-body" innerHTML={renderMarkdown(tutorial().content)} />
      </Show>
    </div>
  );
}
