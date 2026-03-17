import { getColors } from "./colors";
import { drawBox, drawNode, drawArrow, drawText, drawLabel, roundRect } from "./draw-utils";

/**
 * Renders a graph visualization on an HTML5 Canvas.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {HTMLCanvasElement} canvas
 * @param {object} step - describes what to draw at this animation step
 * @param {"light"|"dark"} theme
 */
export function renderGraph(ctx, canvas, step, theme) {
  const colors = getColors(theme);
  const {
    nodes = [],
    edges = [],
    highlights = {},
    edgeHighlights = {},
    labels = {},
    message,
    distances = {},
    components = {},
  } = step;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (nodes.length === 0) {
    drawText(ctx, "Empty graph", canvas.width / 2, canvas.height / 2, {
      color: colors.muted,
      fontSize: 14,
      align: "center",
    });
    return;
  }

  const radius = 22;

  // Compute node positions: use provided x,y or fall back to circular layout
  const nodePositions = {};
  const hasPositions = nodes.every((n) => n.x !== undefined && n.y !== undefined);

  if (hasPositions) {
    nodes.forEach((n) => {
      nodePositions[n.id] = { x: n.x, y: n.y };
    });
  } else {
    // Circular layout
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const layoutRadius = Math.min(canvas.width, canvas.height) / 2 - 50;

    nodes.forEach((n, i) => {
      const angle = (2 * Math.PI * i) / nodes.length - Math.PI / 2;
      nodePositions[n.id] = {
        x: cx + layoutRadius * Math.cos(angle),
        y: cy + layoutRadius * Math.sin(angle),
      };
    });
  }

  // Component color palette
  const componentColors = [
    colors.active,
    colors.compare,
    colors.swap || "#e67e22",
    colors.sorted,
    "#9b59b6",
    "#1abc9c",
    "#e74c3c",
    "#34495e",
  ];

  // Draw edges
  for (const edge of edges) {
    const from = nodePositions[edge.from];
    const to = nodePositions[edge.to];
    if (!from || !to) continue;

    const edgeKey = `${edge.from}-${edge.to}`;
    const isHighlighted = edgeHighlights[edgeKey];

    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist === 0) continue;

    const ux = dx / dist;
    const uy = dy / dist;

    const startX = from.x + ux * radius;
    const startY = from.y + uy * radius;
    const endX = to.x - ux * radius;
    const endY = to.y - uy * radius;

    ctx.save();

    if (isHighlighted === "active") {
      ctx.strokeStyle = colors.active;
      ctx.lineWidth = 3;
    } else if (isHighlighted === "visited") {
      ctx.strokeStyle = colors.visited || colors.sorted;
      ctx.lineWidth = 2.5;
    } else {
      ctx.strokeStyle = colors.edge || colors.muted;
      ctx.lineWidth = 1.5;
    }

    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // Arrowhead for directed edges
    if (edge.directed) {
      const arrowLen = 10;
      const arrowAngle = Math.PI / 7;
      const angle = Math.atan2(endY - startY, endX - startX);

      ctx.fillStyle = ctx.strokeStyle;
      ctx.beginPath();
      ctx.moveTo(endX, endY);
      ctx.lineTo(
        endX - arrowLen * Math.cos(angle - arrowAngle),
        endY - arrowLen * Math.sin(angle - arrowAngle)
      );
      ctx.lineTo(
        endX - arrowLen * Math.cos(angle + arrowAngle),
        endY - arrowLen * Math.sin(angle + arrowAngle)
      );
      ctx.closePath();
      ctx.fill();
    }

    // Weight label on the edge
    if (edge.weight !== undefined) {
      const midX = (startX + endX) / 2;
      const midY = (startY + endY) / 2;

      // Offset the label perpendicular to the edge
      const perpX = -uy * 12;
      const perpY = ux * 12;

      ctx.fillStyle = colors.weightText || colors.text;
      ctx.font = "bold 11px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      // Background for readability
      const weightStr = String(edge.weight);
      const metrics = ctx.measureText(weightStr);
      const bgPad = 3;
      ctx.fillStyle = colors.bg || (theme === "dark" ? "#1e1e2e" : "#ffffff");
      ctx.fillRect(
        midX + perpX - metrics.width / 2 - bgPad,
        midY + perpY - 7 - bgPad,
        metrics.width + bgPad * 2,
        14 + bgPad * 2
      );

      ctx.fillStyle = colors.weightText || colors.text;
      ctx.fillText(weightStr, midX + perpX, midY + perpY);
    }

    ctx.restore();
  }

  // Draw nodes
  for (const node of nodes) {
    const pos = nodePositions[node.id];
    if (!pos) continue;

    let bgColor = colors.boxBg;
    let borderColor = colors.boxBorder;
    let textColor = colors.text;

    // Component coloring
    if (components[node.id] !== undefined) {
      const compIdx = components[node.id] % componentColors.length;
      bgColor = componentColors[compIdx] + "33"; // add transparency
      borderColor = componentColors[compIdx];
    }

    // Highlights override component coloring
    if (highlights[node.id] === "active") {
      bgColor = colors.active;
      borderColor = colors.activeBorder;
      textColor = colors.activeText;
    } else if (highlights[node.id] === "visited") {
      bgColor = colors.visited || colors.sorted;
      borderColor = colors.visitedBorder || colors.sortedBorder;
      textColor = colors.visitedText || colors.text;
    } else if (highlights[node.id] === "compare") {
      bgColor = colors.compare;
      borderColor = colors.compareBorder;
      textColor = colors.compareText;
    } else if (highlights[node.id] === "queued") {
      bgColor = colors.queued || colors.window || "rgba(100, 149, 237, 0.3)";
      borderColor = colors.queuedBorder || colors.compareBorder;
    }

    // Circle
    ctx.save();
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
    ctx.fillStyle = bgColor;
    ctx.fill();
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Node label or value
    const displayText = node.label || String(node.id);
    ctx.save();
    ctx.fillStyle = textColor;
    ctx.font = "bold 14px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(displayText, pos.x, pos.y);
    ctx.restore();

    // Distance label below the node
    if (distances[node.id] !== undefined) {
      ctx.save();
      ctx.fillStyle = colors.distance || colors.active;
      ctx.font = "11px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      const distVal = distances[node.id] === Infinity ? "\u221e" : String(distances[node.id]);
      ctx.fillText(`d=${distVal}`, pos.x, pos.y + radius + 5);
      ctx.restore();
    }

    // Custom label above the node
    if (labels[node.id]) {
      ctx.save();
      ctx.fillStyle = colors.label || colors.active;
      ctx.font = "bold 10px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText(labels[node.id], pos.x, pos.y - radius - 6);
      ctx.restore();
    }
  }

  // Draw message text
  if (message) {
    ctx.save();
    ctx.fillStyle = colors.message || colors.text;
    ctx.font = "13px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText(message, canvas.width / 2, canvas.height - 12);
    ctx.restore();
  }
}
