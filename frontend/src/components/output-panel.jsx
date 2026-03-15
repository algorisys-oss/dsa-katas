import { Show } from "solid-js";

export default function OutputPanel(props) {
  return (
    <>
      <div class="panel-header">
        <span>Output</span>
      </div>
      <div class="output-area">
        <Show when={props.running}>
          <span style={{ color: "var(--text-muted)" }}>Running...</span>
        </Show>
        <Show when={!props.running && !props.output}>
          <span style={{ color: "var(--text-muted)" }}>Click "Run" or press Ctrl+Enter to execute code</span>
        </Show>
        <Show when={!props.running && props.output}>
          <Show when={props.output.stdout}>
            <div class="output-stdout">{props.output.stdout}</div>
          </Show>
          <Show when={props.output.error}>
            <div class="output-stderr">{props.output.error}</div>
          </Show>
          <div class="output-meta">
            {props.output.success ? "Completed successfully" : "Execution failed"}
          </div>
        </Show>
      </div>
    </>
  );
}
