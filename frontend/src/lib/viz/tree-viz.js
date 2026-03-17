import { getColors } from "./colors";
import { drawBox, drawNode, drawArrow, drawText, drawLabel, roundRect } from "./draw-utils";

/**
 * Renders a binary tree visualization on an HTML5 Canvas.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {HTMLCanvasElement} canvas
 * @param {object} step - describes what to draw at this animation step
 * @param {"light"|"dark"} theme
 */
export function renderTree(ctx, canvas, step, theme) {
  const colors = getColors(theme);
  const { nodes = [], highlights = {}, labels = {}, path = [], message, validRange } = step;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (nodes.length === 0 || nodes[0] === null) {
    drawText(ctx, "Empty tree", canvas.width / 2, canvas.height / 2, {
      color: colors.muted,
      fontSize: 14,
      align: "center",
    });
    return;
  }

  const radius = 20;
  const levelSpacing = 60;
  const topPadding = 40;

  // Compute the depth of the tree
  const depth = Math.floor(Math.log2(nodes.length)) + 1;

  // Compute positions for each node in level-order
  const positions = {};

  for (let i = 0; i < nodes.length; i++) {
    if (nodes[i] === null) continue;

    const level = Math.floor(Math.log2(i + 1));
    const indexInLevel = i - (Math.pow(2, level) - 1);
    const nodesInLevel = Math.pow(2, level);

    // Horizontal spacing: divide canvas width evenly for each level
    const segmentWidth = canvas.width / nodesInLevel;
    const x = segmentWidth * (indexInLevel + 0.5);
    const y = topPadding + level * levelSpacing;

    positions[i] = { x, y, node: nodes[i] };
  }

  // Build a set of path edges for highlighting
  const pathEdges = new Set();
  if (path.length > 1) {
    for (let i = 0; i < path.length - 1; i++) {
      pathEdges.add(`${path[i]}-${path[i + 1]}`);
    }
  }

  // Draw edges from parent to children
  for (let i = 0; i < nodes.length; i++) {
    if (nodes[i] === null || !positions[i]) continue;

    const leftChild = 2 * i + 1;
    const rightChild = 2 * i + 2;

    for (const childIdx of [leftChild, rightChild]) {
      if (childIdx < nodes.length && nodes[childIdx] !== null && positions[childIdx]) {
        const parent = positions[i];
        const child = positions[childIdx];

        // Compute the angle and offset from circle edges
        const dx = child.x - parent.x;
        const dy = child.y - parent.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const offsetX = (dx / dist) * radius;
        const offsetY = (dy / dist) * radius;

        const edgeKey = `${i}-${childIdx}`;
        const isPathEdge = pathEdges.has(edgeKey);

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(parent.x + offsetX, parent.y + offsetY);
        ctx.lineTo(child.x - offsetX, child.y - offsetY);

        if (isPathEdge) {
          ctx.strokeStyle = colors.pathEdge || colors.active;
          ctx.lineWidth = 3;
        } else {
          ctx.strokeStyle = colors.edge || colors.muted;
          ctx.lineWidth = 1.5;
        }

        ctx.stroke();
        ctx.restore();
      }
    }
  }

  // Draw nodes
  for (let i = 0; i < nodes.length; i++) {
    if (nodes[i] === null || !positions[i]) continue;

    const pos = positions[i];
    const node = nodes[i];

    let bgColor = colors.boxBg;
    let borderColor = colors.boxBorder;
    let textColor = colors.text;

    // Path nodes get a subtle highlight
    if (path.includes(i)) {
      bgColor = colors.pathNode || colors.sorted;
      borderColor = colors.pathNodeBorder || colors.sortedBorder;
    }

    // Explicit highlights override path
    if (highlights[node.id] === "active" || highlights[i] === "active") {
      bgColor = colors.active;
      borderColor = colors.activeBorder;
      textColor = colors.activeText;
    } else if (highlights[node.id] === "visited" || highlights[i] === "visited") {
      bgColor = colors.visited || colors.sorted;
      borderColor = colors.visitedBorder || colors.sortedBorder;
      textColor = colors.visitedText || colors.text;
    } else if (highlights[node.id] === "compare" || highlights[i] === "compare") {
      bgColor = colors.compare;
      borderColor = colors.compareBorder;
      textColor = colors.compareText;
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

    // Value
    ctx.save();
    ctx.fillStyle = textColor;
    ctx.font = "bold 13px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(node.value), pos.x, pos.y);
    ctx.restore();

    // Labels above the node
    const labelKey = node.id !== undefined ? node.id : i;
    if (labels[labelKey]) {
      ctx.save();
      ctx.fillStyle = colors.label || colors.active;
      ctx.font = "bold 10px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText(labels[labelKey], pos.x, pos.y - radius - 5);
      ctx.restore();
    }

    // BST valid range annotation
    if (validRange && validRange.nodeId === node.id) {
      ctx.save();
      ctx.fillStyle = colors.rangeBg || "rgba(100, 149, 237, 0.15)";
      ctx.strokeStyle = colors.rangeBorder || colors.compare;

      const rangeText = `(${validRange.min}, ${validRange.max})`;
      ctx.font = "11px monospace";
      const metrics = ctx.measureText(rangeText);
      const rw = metrics.width + 10;
      const rh = 18;
      const rx = pos.x + radius + 8;
      const ry = pos.y - rh / 2;

      roundRect(ctx, rx, ry, rw, rh, 4);
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = colors.rangeText || colors.compare;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(rangeText, rx + 5, pos.y);
      ctx.restore();
    }
  }

  // Draw message text below the tree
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
