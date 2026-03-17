import { getColors } from "./colors";
import { drawBox, drawNode, drawArrow, drawText, drawLabel, roundRect } from "./draw-utils";

/**
 * Renders a dynamic programming table visualization on an HTML5 Canvas.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {HTMLCanvasElement} canvas
 * @param {object} step - describes what to draw at this animation step
 * @param {"light"|"dark"} theme
 */
export function renderDPTable(ctx, canvas, step, theme) {
  const colors = getColors(theme);
  const {
    rows = 0,
    cols = 0,
    values = [],
    rowLabels = [],
    colLabels = [],
    highlights = {},
    arrows = [],
    message,
  } = step;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (rows === 0 || cols === 0) {
    drawText(ctx, "Empty table", canvas.width / 2, canvas.height / 2, {
      color: colors.muted,
      fontSize: 14,
      align: "center",
    });
    return;
  }

  // Scale cell sizes for large tables
  const maxCellW = 45;
  const maxCellH = 35;
  const labelMarginX = 30; // space for row labels
  const labelMarginY = 24; // space for column labels

  const availableW = canvas.width - 40 - labelMarginX; // 20px padding each side
  const availableH = canvas.height - 60 - labelMarginY; // padding + message area

  let cellW = Math.min(maxCellW, Math.floor(availableW / cols));
  let cellH = Math.min(maxCellH, Math.floor(availableH / rows));
  cellW = Math.max(24, cellW);
  cellH = Math.max(20, cellH);

  const tableWidth = cols * cellW;
  const tableHeight = rows * cellH;
  const startX = (canvas.width - tableWidth - labelMarginX) / 2 + labelMarginX;
  const startY = (canvas.height - tableHeight - labelMarginY - 20) / 2 + labelMarginY;

  // Draw column labels
  ctx.save();
  ctx.fillStyle = colors.muted;
  ctx.font = `bold ${Math.min(12, cellW * 0.3)}px monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "bottom";
  for (let c = 0; c < cols; c++) {
    const label = colLabels[c] !== undefined ? String(colLabels[c]) : String(c);
    ctx.fillText(label, startX + c * cellW + cellW / 2, startY - 4);
  }
  ctx.restore();

  // Draw row labels
  ctx.save();
  ctx.fillStyle = colors.muted;
  ctx.font = `bold ${Math.min(12, cellH * 0.4)}px monospace`;
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  for (let r = 0; r < rows; r++) {
    const label = rowLabels[r] !== undefined ? String(rowLabels[r]) : String(r);
    ctx.fillText(label, startX - 8, startY + r * cellH + cellH / 2);
  }
  ctx.restore();

  // Compute cell centers for arrow drawing
  const cellCenter = (r, c) => ({
    x: startX + c * cellW + cellW / 2,
    y: startY + r * cellH + cellH / 2,
  });

  // Parse "row-col" keys into [row, col]
  const parseKey = (key) => {
    const parts = key.split("-");
    return [parseInt(parts[0], 10), parseInt(parts[1], 10)];
  };

  // Draw dependency arrows first (behind cells)
  if (arrows.length > 0) {
    ctx.save();
    ctx.strokeStyle = colors.arrow || colors.active;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 3]);

    for (const [targetKey, sourceKey] of arrows) {
      const [tr, tc] = parseKey(targetKey);
      const [sr, sc] = parseKey(sourceKey);
      const target = cellCenter(tr, tc);
      const source = cellCenter(sr, sc);

      ctx.beginPath();
      ctx.moveTo(source.x, source.y);
      ctx.lineTo(target.x, target.y);
      ctx.stroke();

      // Small arrowhead at target
      ctx.setLineDash([]);
      const dx = target.x - source.x;
      const dy = target.y - source.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 0) {
        const ux = dx / dist;
        const uy = dy / dist;
        const arrowLen = 6;
        const arrowAngle = Math.PI / 6;
        const angle = Math.atan2(dy, dx);

        ctx.fillStyle = colors.arrow || colors.active;
        ctx.beginPath();
        ctx.moveTo(target.x, target.y);
        ctx.lineTo(
          target.x - arrowLen * Math.cos(angle - arrowAngle),
          target.y - arrowLen * Math.sin(angle - arrowAngle)
        );
        ctx.lineTo(
          target.x - arrowLen * Math.cos(angle + arrowAngle),
          target.y - arrowLen * Math.sin(angle + arrowAngle)
        );
        ctx.closePath();
        ctx.fill();
      }
      ctx.setLineDash([3, 3]);
    }

    ctx.restore();
  }

  // Draw cells
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = startX + c * cellW;
      const y = startY + r * cellH;
      const key = `${r}-${c}`;

      let bgColor = colors.boxBg;
      let borderColor = colors.boxBorder;
      let textColor = colors.text;

      if (highlights[key] === "active") {
        bgColor = colors.active;
        borderColor = colors.activeBorder;
        textColor = colors.activeText;
      } else if (highlights[key] === "computed") {
        bgColor = colors.computed || colors.sorted;
        borderColor = colors.computedBorder || colors.sortedBorder;
        textColor = colors.computedText || colors.text;
      } else if (highlights[key] === "compare") {
        bgColor = colors.compare;
        borderColor = colors.compareBorder;
        textColor = colors.compareText;
      } else if (highlights[key] === "source") {
        bgColor = colors.source || colors.window || "rgba(100, 149, 237, 0.2)";
        borderColor = colors.sourceBorder || colors.compareBorder;
      }

      // Cell rectangle
      ctx.save();
      ctx.fillStyle = bgColor;
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 1;
      ctx.fillRect(x, y, cellW, cellH);
      ctx.strokeRect(x, y, cellW, cellH);
      ctx.restore();

      // Value in cell
      const val = values[r] && values[r][c] !== undefined ? values[r][c] : "";
      ctx.save();
      ctx.fillStyle = textColor;
      ctx.font = `${Math.min(13, cellW * 0.3, cellH * 0.45)}px monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(val), x + cellW / 2, y + cellH / 2);
      ctx.restore();
    }
  }

  // Draw message text below the table
  if (message) {
    ctx.save();
    ctx.fillStyle = colors.message || colors.text;
    ctx.font = "13px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText(message, canvas.width / 2, canvas.height - 10);
    ctx.restore();
  }
}
