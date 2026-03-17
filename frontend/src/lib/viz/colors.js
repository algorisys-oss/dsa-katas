/**
 * Theme-aware color palette for all canvas visualizers.
 *
 * Each renderer calls `getColors(theme)` once per frame to get the
 * correct set of colors for the current light/dark mode.
 *
 * @param {"light"|"dark"} theme
 * @returns {object} named color values
 */
export function getColors(theme) {
  const dark = theme === "dark";
  return {
    // ── General ──
    bg: dark ? "#1e293b" : "#f8fafc",
    text: dark ? "#f1f5f9" : "#0f172a",
    muted: dark ? "#94a3b8" : "#64748b",
    message: dark ? "#cbd5e1" : "#334155",
    accent: "#3b82f6",
    success: dark ? "#4ade80" : "#22c55e",
    error: dark ? "#f87171" : "#ef4444",
    warning: "#f59e0b",
    highlight: dark ? "#fbbf24" : "#f59e0b",

    // ── Array boxes ──
    boxBg: dark ? "#334155" : "#e2e8f0",
    boxBorder: dark ? "#64748b" : "#94a3b8",

    // Active (current element being inspected)
    active: "#3b82f6",
    activeBorder: "#2563eb",
    activeText: "#ffffff",

    // Compare (two elements being compared)
    compare: "#f59e0b",
    compareBorder: "#d97706",
    compareText: "#ffffff",

    // Swap (elements being swapped)
    swap: "#ef4444",
    swapBorder: "#dc2626",
    swapText: "#ffffff",

    // Sorted / finalized
    sorted: dark ? "#166534" : "#bbf7d0",
    sortedBorder: dark ? "#22c55e" : "#16a34a",

    // Labels & pointers
    label: "#3b82f6",
    pointer: "#8b5cf6",

    // Sliding window
    window: dark ? "rgba(100, 149, 237, 0.15)" : "rgba(59, 130, 246, 0.1)",
    windowBorder: dark ? "rgba(100, 149, 237, 0.5)" : "rgba(59, 130, 246, 0.4)",

    // ── Node / Edge (linked list, tree, graph) ──
    edge: dark ? "#64748b" : "#94a3b8",
    edgeActive: "#3b82f6",

    // Visited nodes
    visited: dark ? "#166534" : "#bbf7d0",
    visitedBorder: dark ? "#22c55e" : "#16a34a",
    visitedText: dark ? "#f1f5f9" : "#0f172a",

    // Path highlighting (tree traversal paths)
    pathEdge: "#3b82f6",
    pathNode: dark ? "#1e3a5f" : "#dbeafe",
    pathNodeBorder: dark ? "#3b82f6" : "#60a5fa",

    // Reversed pointer (linked list reversal)
    reversed: "#f59e0b",

    // Cycle detection
    cycle: "#ef4444",

    // Graph: queued nodes (BFS)
    queued: dark ? "rgba(100, 149, 237, 0.3)" : "rgba(59, 130, 246, 0.15)",
    queuedBorder: "#60a5fa",

    // Graph: weighted edge labels
    weightText: dark ? "#f1f5f9" : "#0f172a",

    // Graph: distance labels
    distance: "#3b82f6",

    // BST: valid range annotation
    rangeBg: "rgba(100, 149, 237, 0.15)",
    rangeBorder: "#f59e0b",
    rangeText: "#f59e0b",

    // ── DP table ──
    computed: dark ? "#1e3a5f" : "#dbeafe",
    computedBorder: dark ? "#3b82f6" : "#60a5fa",
    computedText: dark ? "#f1f5f9" : "#0f172a",

    source: dark ? "rgba(100, 149, 237, 0.2)" : "rgba(59, 130, 246, 0.1)",
    sourceBorder: "#60a5fa",

    arrow: "#3b82f6",
  };
}
