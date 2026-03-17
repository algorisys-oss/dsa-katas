import { getColors } from "./colors";
import { drawBox, drawNode, drawArrow, drawText, drawLabel, roundRect } from "./draw-utils";

/**
 * Renders a linked list visualization on an HTML5 Canvas.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {HTMLCanvasElement} canvas
 * @param {object} step - describes what to draw at this animation step
 * @param {"light"|"dark"} theme
 */
export function renderLinkedList(ctx, canvas, step, theme) {
  const colors = getColors(theme);
  const { nodes = [], edges = [], cycle, highlights = {}, labels = {}, message, reversed } = step;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (nodes.length === 0) {
    drawText(ctx, "Empty list", canvas.width / 2, canvas.height / 2, {
      color: colors.muted,
      fontSize: 14,
      align: "center",
    });
    return;
  }

  const radius = 22;
  const gap = 70;
  const totalWidth = nodes.length * (radius * 2 + gap) - gap + 50; // +50 for NULL
  const startX = Math.max(radius + 10, (canvas.width - totalWidth) / 2 + radius);
  const centerY = canvas.height / 2;

  // Compute node positions
  const nodePositions = {};
  nodes.forEach((node, i) => {
    nodePositions[node.id] = {
      x: startX + i * (radius * 2 + gap),
      y: centerY,
    };
  });

  // Draw edges (arrows between nodes)
  for (const [fromId, toId] of edges) {
    const from = nodePositions[fromId];
    const to = nodePositions[toId];
    if (!from || !to) continue;

    const isReversed = reversed && reversed[0] === fromId && reversed[1] === toId;

    ctx.save();

    if (isReversed) {
      ctx.strokeStyle = colors.reversed || colors.compare;
      ctx.setLineDash([6, 4]);
      ctx.lineWidth = 2;
    } else {
      ctx.strokeStyle = colors.edge || colors.muted;
      ctx.lineWidth = 2;
    }

    // Line from edge of source circle to edge of target circle
    const fromX = from.x + radius;
    const toX = to.x - radius;

    ctx.beginPath();
    ctx.moveTo(fromX, from.y);
    ctx.lineTo(toX, to.y);
    ctx.stroke();

    // Arrowhead
    ctx.setLineDash([]);
    ctx.fillStyle = isReversed ? (colors.reversed || colors.compare) : (colors.edge || colors.muted);
    ctx.beginPath();
    ctx.moveTo(toX, to.y);
    ctx.lineTo(toX - 8, to.y - 5);
    ctx.lineTo(toX - 8, to.y + 5);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  // Draw reversed edge if specified (and not already covered by normal edges)
  if (reversed && reversed.length === 2) {
    const [fromId, toId] = reversed;
    const from = nodePositions[fromId];
    const to = nodePositions[toId];

    if (from && to) {
      // Check if this reversed edge is NOT in the normal edges list
      const isInEdges = edges.some(([a, b]) => a === fromId && b === toId);
      if (!isInEdges) {
        ctx.save();
        ctx.strokeStyle = colors.reversed || colors.compare;
        ctx.setLineDash([6, 4]);
        ctx.lineWidth = 2;

        const fromX = from.x - radius;
        const toX = to.x + radius;

        ctx.beginPath();
        ctx.moveTo(fromX, from.y - 8);
        ctx.lineTo(toX, to.y - 8);
        ctx.stroke();

        // Arrowhead pointing toward 'to'
        ctx.setLineDash([]);
        ctx.fillStyle = colors.reversed || colors.compare;
        const dir = toX < fromX ? -1 : 1;
        ctx.beginPath();
        ctx.moveTo(toX, to.y - 8);
        ctx.lineTo(toX - dir * 8, to.y - 8 - 5);
        ctx.lineTo(toX - dir * 8, to.y - 8 + 5);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
      }
    }
  }

  // Draw cycle edge as a curved arrow below the list
  if (cycle && cycle.length === 2) {
    const [fromId, toId] = cycle;
    const from = nodePositions[fromId];
    const to = nodePositions[toId];

    if (from && to) {
      ctx.save();
      ctx.strokeStyle = colors.cycle || colors.swap || "#e74c3c";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 3]);

      const fromX = from.x;
      const toX = to.x;
      const belowY = centerY + radius + 15;
      const curveDepth = 35 + Math.abs(fromId - toId) * 8;

      ctx.beginPath();
      ctx.moveTo(fromX, centerY + radius);
      ctx.quadraticCurveTo(
        (fromX + toX) / 2,
        belowY + curveDepth,
        toX,
        centerY + radius
      );
      ctx.stroke();

      // Arrowhead at the target
      ctx.setLineDash([]);
      ctx.fillStyle = colors.cycle || colors.swap || "#e74c3c";
      ctx.beginPath();
      ctx.moveTo(toX - 5, centerY + radius + 6);
      ctx.lineTo(toX, centerY + radius);
      ctx.lineTo(toX + 5, centerY + radius + 6);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }
  }

  // Draw nodes
  nodes.forEach((node) => {
    const pos = nodePositions[node.id];
    if (!pos) return;

    let bgColor = colors.boxBg;
    let borderColor = colors.boxBorder;
    let textColor = colors.text;

    if (highlights[node.id] === "active") {
      bgColor = colors.active;
      borderColor = colors.activeBorder;
      textColor = colors.activeText;
    } else if (highlights[node.id] === "compare") {
      bgColor = colors.compare;
      borderColor = colors.compareBorder;
      textColor = colors.compareText;
    } else if (highlights[node.id] === "visited") {
      bgColor = colors.visited || colors.sorted;
      borderColor = colors.visitedBorder || colors.sortedBorder;
      textColor = colors.visitedText || colors.text;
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

    // Value text
    ctx.save();
    ctx.fillStyle = textColor;
    ctx.font = "bold 14px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(node.value), pos.x, pos.y);
    ctx.restore();

    // Label above the node
    if (labels[node.id]) {
      ctx.save();
      ctx.fillStyle = colors.label || colors.active;
      ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText(labels[node.id], pos.x, pos.y - radius - 8);
      ctx.restore();
    }
  });

  // Draw NULL terminator at the end
  const lastNode = nodes[nodes.length - 1];
  const lastPos = nodePositions[lastNode.id];
  if (lastPos) {
    const nullX = lastPos.x + radius * 2 + gap;
    const nullSize = 14;

    // Check if there is an outgoing edge from the last node (if so, skip NULL)
    const hasOutgoing = edges.some(([fromId]) => fromId === lastNode.id);
    const hasCycleFrom = cycle && cycle[0] === lastNode.id;

    if (!hasOutgoing || hasCycleFrom) {
      // Arrow to NULL
      if (!hasCycleFrom) {
        ctx.save();
        ctx.strokeStyle = colors.edge || colors.muted;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(lastPos.x + radius, lastPos.y);
        ctx.lineTo(nullX - nullSize / 2 - 2, lastPos.y);
        ctx.stroke();

        ctx.fillStyle = colors.edge || colors.muted;
        ctx.beginPath();
        ctx.moveTo(nullX - nullSize / 2 - 2, lastPos.y);
        ctx.lineTo(nullX - nullSize / 2 - 10, lastPos.y - 5);
        ctx.lineTo(nullX - nullSize / 2 - 10, lastPos.y + 5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // NULL box
      ctx.save();
      ctx.fillStyle = colors.muted;
      ctx.strokeStyle = colors.muted;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(
        nullX - nullSize / 2,
        lastPos.y - nullSize / 2,
        nullSize,
        nullSize
      );

      // Diagonal line through the box (standard NULL symbol)
      ctx.beginPath();
      ctx.moveTo(nullX - nullSize / 2, nullX > 0 ? lastPos.y + nullSize / 2 : lastPos.y - nullSize / 2);
      ctx.lineTo(nullX + nullSize / 2, lastPos.y - nullSize / 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Draw message text below
  if (message) {
    ctx.save();
    ctx.fillStyle = colors.message || colors.text;
    ctx.font = "13px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText(message, canvas.width / 2, centerY + radius + 50);
    ctx.restore();
  }
}
