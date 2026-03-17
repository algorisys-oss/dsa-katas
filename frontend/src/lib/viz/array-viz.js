import { getColors } from "./colors";
import { drawBox, drawNode, drawArrow, drawText, drawLabel, roundRect } from "./draw-utils";

/**
 * Renders an array visualization on an HTML5 Canvas.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {HTMLCanvasElement} canvas
 * @param {object} step - describes what to draw at this animation step
 * @param {"light"|"dark"} theme
 */
export function renderArray(ctx, canvas, step, theme) {
  const colors = getColors(theme);
  const { array = [], highlights = {}, labels = {}, swapping, sorted = [], message, pointers = {}, window: windowRange } = step;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (array.length === 0) {
    drawText(ctx, "Empty array", canvas.width / 2, canvas.height / 2, {
      color: colors.muted,
      fontSize: 14,
      align: "center",
    });
    return;
  }

  // Scale box size for large arrays
  const maxBoxWidth = 50;
  const maxGap = 8;
  const totalAvailable = canvas.width - 40; // 20px padding each side
  let boxWidth = maxBoxWidth;
  let gap = maxGap;

  if ((boxWidth + gap) * array.length - gap > totalAvailable) {
    boxWidth = Math.max(28, Math.floor((totalAvailable + gap) / array.length - gap));
    gap = Math.max(3, Math.min(maxGap, Math.floor(boxWidth * 0.15)));
  }

  const boxHeight = Math.min(40, boxWidth * 0.8);
  const totalWidth = (boxWidth + gap) * array.length - gap;
  const startX = (canvas.width - totalWidth) / 2;
  const startY = canvas.height / 2 - boxHeight / 2;

  // Draw sliding window background
  if (windowRange && windowRange.length === 2) {
    const [wStart, wEnd] = windowRange;
    const wxStart = startX + wStart * (boxWidth + gap) - 4;
    const wxEnd = startX + wEnd * (boxWidth + gap) + boxWidth + 4;
    const wy = startY - 6;
    const ww = wxEnd - wxStart;
    const wh = boxHeight + 12;

    ctx.save();
    ctx.fillStyle = colors.window || "rgba(100, 149, 237, 0.15)";
    ctx.strokeStyle = colors.windowBorder || "rgba(100, 149, 237, 0.5)";
    ctx.lineWidth = 2;
    roundRect(ctx, wxStart, wy, ww, wh, 6);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Draw named pointers above the boxes
  const pointerEntries = Object.entries(pointers);
  for (const [name, index] of pointerEntries) {
    if (index < 0 || index >= array.length) continue;
    const px = startX + index * (boxWidth + gap) + boxWidth / 2;
    const py = startY - 30;

    // Pointer label
    ctx.save();
    ctx.fillStyle = colors.pointer || colors.active;
    ctx.font = "bold 11px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText(name, px, py - 2);

    // Downward arrow
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px, startY - 6);
    ctx.strokeStyle = colors.pointer || colors.active;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Arrowhead
    ctx.beginPath();
    ctx.moveTo(px - 4, startY - 12);
    ctx.lineTo(px, startY - 4);
    ctx.lineTo(px + 4, startY - 12);
    ctx.fillStyle = colors.pointer || colors.active;
    ctx.fill();
    ctx.restore();
  }

  // Draw array boxes
  for (let i = 0; i < array.length; i++) {
    const x = startX + i * (boxWidth + gap);
    const y = startY;

    // Determine box color
    let bgColor = colors.boxBg;
    let borderColor = colors.boxBorder;
    let textColor = colors.text;

    if (sorted.includes(i)) {
      bgColor = colors.sorted;
      borderColor = colors.sortedBorder;
    }

    if (highlights[i] === "active") {
      bgColor = colors.active;
      borderColor = colors.activeBorder;
      textColor = colors.activeText;
    } else if (highlights[i] === "compare") {
      bgColor = colors.compare;
      borderColor = colors.compareBorder;
      textColor = colors.compareText;
    } else if (highlights[i] === "swap") {
      bgColor = colors.swap;
      borderColor = colors.swapBorder;
      textColor = colors.swapText || colors.activeText;
    }

    // Draw the rounded rectangle
    ctx.save();
    ctx.fillStyle = bgColor;
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 2;
    roundRect(ctx, x, y, boxWidth, boxHeight, 5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Draw value inside the box
    ctx.save();
    ctx.fillStyle = textColor;
    ctx.font = `bold ${Math.min(16, boxWidth * 0.35)}px monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(array[i]), x + boxWidth / 2, y + boxHeight / 2);
    ctx.restore();

    // Draw index label below the box
    ctx.save();
    ctx.fillStyle = colors.muted;
    ctx.font = `${Math.min(11, boxWidth * 0.22)}px monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText(String(i), x + boxWidth / 2, y + boxHeight + 4);
    ctx.restore();

    // Draw custom label below the index
    if (labels[i]) {
      ctx.save();
      ctx.fillStyle = colors.label || colors.active;
      ctx.font = `bold ${Math.min(11, boxWidth * 0.22)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(labels[i], x + boxWidth / 2, y + boxHeight + 18);
      ctx.restore();
    }
  }

  // Draw swap curved arrows
  if (swapping && swapping.length === 2) {
    const [a, b] = swapping;
    if (a >= 0 && a < array.length && b >= 0 && b < array.length) {
      const ax = startX + a * (boxWidth + gap) + boxWidth / 2;
      const bx = startX + b * (boxWidth + gap) + boxWidth / 2;
      const ay = startY + boxHeight + 30;

      const midX = (ax + bx) / 2;
      const curveOffset = 25 + Math.abs(b - a) * 5;

      ctx.save();
      ctx.strokeStyle = colors.swap || colors.active;
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);

      // Curved arrow from a to b
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.quadraticCurveTo(midX, ay + curveOffset, bx, ay);
      ctx.stroke();

      // Arrowhead at b
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(bx - 5, ay + 5);
      ctx.lineTo(bx, ay);
      ctx.lineTo(bx - 5, ay - 5);
      ctx.stroke();

      // Arrowhead at a (bidirectional swap)
      ctx.beginPath();
      ctx.moveTo(ax + 5, ay + 5);
      ctx.lineTo(ax, ay);
      ctx.lineTo(ax + 5, ay - 5);
      ctx.stroke();

      ctx.restore();
    }
  }

  // Draw message text below the array
  if (message) {
    ctx.save();
    ctx.fillStyle = colors.message || colors.text;
    ctx.font = "13px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    const messageY = swapping
      ? startY + boxHeight + 65
      : startY + boxHeight + 38;

    ctx.fillText(message, canvas.width / 2, messageY);
    ctx.restore();
  }
}
