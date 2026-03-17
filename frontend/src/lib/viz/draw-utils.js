/**
 * Shared drawing utilities for all canvas visualizers.
 *
 * Every function accounts for devicePixelRatio so renders stay crisp
 * on high-DPI screens. Callers should set up the canvas scaling once
 * (see `prepareCanvas`) and then use logical coordinates everywhere.
 */

/**
 * Prepare a canvas for high-DPI rendering.
 *
 * Call this whenever the canvas is resized. It sets the backing-store
 * resolution to match devicePixelRatio while keeping CSS size unchanged.
 *
 * @param {HTMLCanvasElement} canvas
 * @returns {{ ctx: CanvasRenderingContext2D, width: number, height: number }}
 *   width/height are the logical (CSS) dimensions to use for drawing.
 */
export function prepareCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const width = rect.width;
  const height = rect.height;

  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);

  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Expose logical dimensions on the canvas so renderers can use them
  // without needing to divide by dpr everywhere.
  canvas._logicalWidth = width;
  canvas._logicalHeight = height;

  return { ctx, width, height };
}

/**
 * Draw a rounded rectangle path (does NOT fill or stroke).
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} w  - width
 * @param {number} h  - height
 * @param {number} r  - corner radius
 */
export function roundRect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

/**
 * Draw a filled + stroked box with centered text (for array elements).
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} w
 * @param {number} h
 * @param {string} text
 * @param {string} fillColor
 * @param {string} strokeColor
 * @param {string} textColor
 */
export function drawBox(ctx, x, y, w, h, text, fillColor, strokeColor, textColor) {
  ctx.save();

  // Box
  ctx.fillStyle = fillColor;
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 5);
  ctx.fill();
  ctx.stroke();

  // Text
  ctx.fillStyle = textColor;
  ctx.font = `bold ${Math.min(16, w * 0.35)}px monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(text), x + w / 2, y + h / 2);

  ctx.restore();
}

/**
 * Draw a filled + stroked circle with centered text (for tree/graph nodes).
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} cx  - center x
 * @param {number} cy  - center y
 * @param {number} r   - radius
 * @param {string} text
 * @param {string} fillColor
 * @param {string} strokeColor
 * @param {string} textColor
 */
export function drawNode(ctx, cx, cy, r, text, fillColor, strokeColor, textColor) {
  ctx.save();

  // Circle
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = fillColor;
  ctx.fill();
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Text
  ctx.fillStyle = textColor;
  ctx.font = `bold ${Math.min(14, r * 0.9)}px monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(text), cx, cy);

  ctx.restore();
}

/**
 * Draw an arrow from (x1, y1) to (x2, y2).
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x1
 * @param {number} y1
 * @param {number} x2
 * @param {number} y2
 * @param {string} color
 * @param {number} [headSize=8]  - length of the arrowhead lines
 */
export function drawArrow(ctx, x1, y1, x2, y2, color, headSize = 8) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const arrowAngle = Math.PI / 7;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;

  // Shaft
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  // Arrowhead
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(
    x2 - headSize * Math.cos(angle - arrowAngle),
    y2 - headSize * Math.sin(angle - arrowAngle),
  );
  ctx.lineTo(
    x2 - headSize * Math.cos(angle + arrowAngle),
    y2 - headSize * Math.sin(angle + arrowAngle),
  );
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

/**
 * Draw text centered (or aligned) at (x, y).
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {string} text
 * @param {number} x
 * @param {number} y
 * @param {object} opts
 * @param {string} [opts.color="#000"]
 * @param {number} [opts.fontSize=14]
 * @param {"center"|"left"|"right"} [opts.align="center"]
 * @param {"middle"|"top"|"bottom"} [opts.baseline="middle"]
 * @param {string} [opts.fontFamily="monospace"]
 * @param {boolean} [opts.bold=false]
 */
export function drawText(ctx, text, x, y, opts = {}) {
  const {
    color = "#000",
    fontSize = 14,
    align = "center",
    baseline = "middle",
    fontFamily = "monospace",
    bold = false,
  } = opts;

  ctx.save();
  ctx.fillStyle = color;
  ctx.font = `${bold ? "bold " : ""}${fontSize}px ${fontFamily}`;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(String(text), x, y);
  ctx.restore();
}

/**
 * Draw a small label (e.g. index number, variable name) at a position.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {string} text
 * @param {number} x
 * @param {number} y
 * @param {string} color
 * @param {number} [fontSize=11]
 */
export function drawLabel(ctx, text, x, y, color, fontSize = 11) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.font = `bold ${fontSize}px sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillText(String(text), x, y);
  ctx.restore();
}
