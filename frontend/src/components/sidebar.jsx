import { createSignal, createResource, createEffect, For, Show } from "solid-js";
import { sidebarExpanded, setSidebarExpanded, currentTutorialId, setCurrentTutorialId } from "../state";
import { fetchTutorialIndex } from "../lib/tutorials";

export default function Sidebar() {
  const [index] = createResource(fetchTutorialIndex);
  const [openPhases, setOpenPhases] = createSignal(new Set([0]));

  // Auto-expand phase containing current tutorial
  createEffect(() => {
    const data = index();
    const id = currentTutorialId();
    if (!data || !id) return;
    for (const phase of data.phases) {
      if (phase.tutorials.some((t) => t.id === id)) {
        setOpenPhases((prev) => {
          if (prev.has(phase.phase)) return prev;
          const next = new Set(prev);
          next.add(phase.phase);
          return next;
        });
        break;
      }
    }
  });

  function togglePhase(phase) {
    setOpenPhases((prev) => {
      const next = new Set(prev);
      if (next.has(phase)) next.delete(phase);
      else next.add(phase);
      return next;
    });
  }

  function selectTutorial(id) {
    setCurrentTutorialId(id);
    window.location.hash = `#/tutorial/${id}`;
  }

  return (
    <aside class={`sidebar ${sidebarExpanded() ? "" : "sidebar--collapsed"}`}>
      <div class="sidebar-header">
        <button
          class="burger-btn"
          onClick={() => setSidebarExpanded(!sidebarExpanded())}
          title={sidebarExpanded() ? "Collapse sidebar" : "Expand sidebar"}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M2 4h14M2 9h14M2 14h14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
          </svg>
        </button>
        <Show when={sidebarExpanded()}>
          <span style={{ "font-size": "0.85rem", "font-weight": "600" }}>Curriculum</span>
        </Show>
      </div>

      <Show when={sidebarExpanded()}>
        <div style={{ flex: "1", "overflow-y": "auto" }}>
          <Show
            when={index()}
            fallback={<div style={{ padding: "1rem", color: "var(--text-muted)", "font-size": "0.8rem" }}>Loading...</div>}
          >
            <For each={index().phases}>
              {(phase) => (
                <div class="phase-group">
                  <div class="phase-header" onClick={() => togglePhase(phase.phase)}>
                    <span class={`phase-chevron ${openPhases().has(phase.phase) ? "phase-chevron--open" : ""}`}>
                      &#9656;
                    </span>
                    <span style={{ flex: "1", "min-width": "0" }}>
                      {String(phase.phase).padStart(2, "0")} &mdash; {phase.phase_title}
                    </span>
                  </div>
                  <Show when={openPhases().has(phase.phase)}>
                    <For each={phase.tutorials}>
                      {(tut) => (
                        <div
                          class={`tutorial-link ${currentTutorialId() === tut.id ? "tutorial-link--active" : ""}`}
                          onClick={() => selectTutorial(tut.id)}
                        >
                          {tut.sequence}. {tut.title}
                        </div>
                      )}
                    </For>
                  </Show>
                </div>
              )}
            </For>
          </Show>
        </div>
      </Show>
    </aside>
  );
}
