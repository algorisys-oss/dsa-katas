import { createSignal, createEffect, onMount, onCleanup, Show } from "solid-js";
import { renderArray } from "../lib/viz/array-viz";
import { renderLinkedList } from "../lib/viz/linkedlist-viz";
import { renderTree } from "../lib/viz/tree-viz";
import { renderGraph } from "../lib/viz/graph-viz";
import { renderDPTable } from "../lib/viz/dp-viz";
import { prepareCanvas } from "../lib/viz/draw-utils";

const RENDERERS = {
  array: renderArray,
  "linked-list": renderLinkedList,
  tree: renderTree,
  graph: renderGraph,
  "dp-table": renderDPTable,
};

export default function VizPanel(props) {
  // props.vizData: { type, steps, ... }
  // props.theme: "light" | "dark"

  const [currentStep, setCurrentStep] = createSignal(0);
  const [isPlaying, setIsPlaying] = createSignal(false);
  const [speed, setSpeed] = createSignal(1); // 0.5x to 3x
  let canvasRef;
  let intervalId = null;
  let resizeObserver = null;

  // ── Derived helpers ──

  const steps = () => (props.vizData && props.vizData.steps) || [];
  const totalSteps = () => steps().length;
  const vizType = () => props.vizData && props.vizData.type;

  // ── Drawing ──

  function draw() {
    if (!canvasRef || totalSteps() === 0) return;

    const renderer = RENDERERS[vizType()];
    if (!renderer) return;

    const { ctx, width, height } = prepareCanvas(canvasRef);

    // Pass logical dimensions through the canvas object so renderers
    // can read canvas.width / canvas.height as logical pixels.
    const logicalCanvas = {
      width,
      height,
      _real: canvasRef,
    };

    const step = steps()[currentStep()] || {};
    renderer(ctx, logicalCanvas, step, props.theme || "light");
  }

  // Redraw whenever step, vizData, or theme changes
  createEffect(() => {
    // Touch reactive dependencies
    currentStep();
    props.vizData;
    props.theme;
    draw();
  });

  // ── Playback ──

  function startPlaying() {
    stopPlaying();
    if (currentStep() >= totalSteps() - 1) {
      setCurrentStep(0);
    }
    setIsPlaying(true);
    intervalId = setInterval(() => {
      setCurrentStep((s) => {
        if (s >= totalSteps() - 1) {
          stopPlaying();
          return s;
        }
        return s + 1;
      });
    }, 1000 / speed());
  }

  function stopPlaying() {
    setIsPlaying(false);
    if (intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }
  }

  function togglePlay() {
    if (isPlaying()) {
      stopPlaying();
    } else {
      startPlaying();
    }
  }

  function stepForward() {
    stopPlaying();
    setCurrentStep((s) => Math.min(s + 1, totalSteps() - 1));
  }

  function stepBack() {
    stopPlaying();
    setCurrentStep((s) => Math.max(s - 1, 0));
  }

  function reset() {
    stopPlaying();
    setCurrentStep(0);
  }

  // Restart interval when speed changes during playback
  createEffect(() => {
    const s = speed();
    if (isPlaying()) {
      startPlaying();
    }
  });

  // Reset step index when vizData changes
  createEffect(() => {
    const _data = props.vizData;
    setCurrentStep(0);
    stopPlaying();
  });

  // ── Lifecycle ──

  onMount(() => {
    // Resize observer keeps canvas sized to its container
    if (canvasRef && typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => draw());
      resizeObserver.observe(canvasRef);
    }
  });

  onCleanup(() => {
    stopPlaying();
    if (resizeObserver) {
      resizeObserver.disconnect();
      resizeObserver = null;
    }
  });

  // ── Keyboard shortcuts ──

  function handleKeyDown(e) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      stepForward();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepBack();
    } else if (e.key === " ") {
      e.preventDefault();
      togglePlay();
    }
  }

  // ── Inline SVG icons ──

  const PlayIcon = () => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
      <polygon points="4,2 14,8 4,14" />
    </svg>
  );

  const PauseIcon = () => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
      <rect x="3" y="2" width="4" height="12" />
      <rect x="9" y="2" width="4" height="12" />
    </svg>
  );

  const StepForwardIcon = () => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
      <polygon points="3,2 11,8 3,14" />
      <rect x="12" y="2" width="2.5" height="12" />
    </svg>
  );

  const StepBackIcon = () => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
      <rect x="1.5" y="2" width="2.5" height="12" />
      <polygon points="13,2 5,8 13,14" />
    </svg>
  );

  const ResetIcon = () => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
      <path d="M2 8a6 6 0 0 1 10.3-4.2" />
      <path d="M14 8a6 6 0 0 1-10.3 4.2" />
      <polyline points="2,3 2,7 6,7" fill="none" />
      <polyline points="14,13 14,9 10,9" fill="none" />
    </svg>
  );

  // ── Styles ──

  const btnStyle = {
    display: "inline-flex",
    "align-items": "center",
    "justify-content": "center",
    width: "30px",
    height: "30px",
    border: "1px solid var(--border)",
    "border-radius": "4px",
    background: "var(--bg-tertiary)",
    color: "var(--text-primary)",
    cursor: "pointer",
    padding: "0",
    "font-size": "14px",
    "line-height": "1",
    transition: "background 0.15s",
  };

  const btnDisabledStyle = {
    ...btnStyle,
    opacity: "0.4",
    cursor: "default",
  };

  return (
    <Show when={props.vizData && totalSteps() > 0}>
      <div
        style={{
          display: "flex",
          "flex-direction": "column",
          background: "var(--bg-secondary)",
          "border-top": "1px solid var(--border)",
          "border-bottom": "1px solid var(--border)",
        }}
        onKeyDown={handleKeyDown}
        tabIndex="0"
      >
        {/* Controls */}
        <div class="viz-controls">
          {/* Step Back */}
          <button
            style={currentStep() <= 0 ? btnDisabledStyle : btnStyle}
            disabled={currentStep() <= 0}
            onClick={stepBack}
            title="Step Back"
            aria-label="Step Back"
          >
            <StepBackIcon />
          </button>

          {/* Play / Pause */}
          <button
            style={totalSteps() <= 1 ? btnDisabledStyle : btnStyle}
            disabled={totalSteps() <= 1}
            onClick={togglePlay}
            title={isPlaying() ? "Pause" : "Play"}
            aria-label={isPlaying() ? "Pause" : "Play"}
          >
            <Show when={isPlaying()} fallback={<PlayIcon />}>
              <PauseIcon />
            </Show>
          </button>

          {/* Step Forward */}
          <button
            style={currentStep() >= totalSteps() - 1 ? btnDisabledStyle : btnStyle}
            disabled={currentStep() >= totalSteps() - 1}
            onClick={stepForward}
            title="Step Forward"
            aria-label="Step Forward"
          >
            <StepForwardIcon />
          </button>

          {/* Reset */}
          <button
            style={currentStep() === 0 && !isPlaying() ? btnDisabledStyle : btnStyle}
            disabled={currentStep() === 0 && !isPlaying()}
            onClick={reset}
            title="Reset"
            aria-label="Reset"
          >
            <ResetIcon />
          </button>

          {/* Separator */}
          <div
            style={{
              width: "1px",
              height: "20px",
              background: "var(--border)",
              margin: "0 4px",
            }}
          />

          {/* Step counter */}
          <span
            style={{
              "font-size": "12px",
              color: "var(--text-secondary)",
              "font-family": "monospace",
              "min-width": "80px",
              "text-align": "center",
              "user-select": "none",
            }}
          >
            Step {currentStep() + 1} / {totalSteps()}
          </span>

          {/* Separator */}
          <div
            style={{
              width: "1px",
              height: "20px",
              background: "var(--border)",
              margin: "0 4px",
            }}
          />

          {/* Speed slider */}
          <label
            style={{
              display: "flex",
              "align-items": "center",
              gap: "6px",
              "font-size": "11px",
              color: "var(--text-muted)",
              "user-select": "none",
            }}
          >
            Speed
            <input
              type="range"
              min="0.5"
              max="3"
              step="0.25"
              value={speed()}
              onInput={(e) => setSpeed(parseFloat(e.target.value))}
              style={{ width: "70px", cursor: "pointer" }}
            />
            <span
              style={{
                "font-family": "monospace",
                "min-width": "30px",
                "font-size": "11px",
                color: "var(--text-secondary)",
              }}
            >
              {speed().toFixed(speed() % 1 === 0 ? 0 : 1)}x
            </span>
          </label>
        </div>

        {/* Canvas */}
        <canvas
          ref={canvasRef}
          class="viz-canvas"
          style={{ width: "100%", height: "250px", display: "block" }}
        />
      </div>
    </Show>
  );
}
