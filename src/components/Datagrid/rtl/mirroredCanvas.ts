/**
 * Right-to-left tables. Glide can only lay a grid out from left to right, so in right-to-left
 * languages the whole grid is flipped with CSS (see mirroredGrid.module.css). Columns, checkboxes,
 * pinned columns, borders and scrolling are then in the right place, but text and pictures would
 * read backwards. The functions here flip those back while they are drawn.
 */
const LTR_MARK = "‎";
const FIRST_LETTER_IS_RTL = /^[^\p{L}]*[֐-ࣿיִ-﷿ﹰ-ﻼ]/u;

const isRtlText = (text: string): boolean => FIRST_LETTER_IS_RTL.test(text);

/**
 * Glide moves Persian and Arabic text to the right side of its cell. In a flipped grid every text
 * already starts there, so this hides the text's direction from Glide.
 */
export const hideTextDirection = (text: string): string =>
  isRtlText(text) ? `${LTR_MARK}${text}` : text;

const OPPOSITE_ALIGN: Record<CanvasTextAlign, CanvasTextAlign> = {
  left: "right",
  start: "right",
  right: "left",
  end: "left",
  center: "center",
};

/** The line width Glide draws check marks with. Browsers round it, so compare with a margin. */
const CHECK_MARK_WIDTH = 1.9;

interface Cell {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Contexts that are already patched, with the cell that is being drawn on them. */
const patchedContexts = new WeakMap<CanvasRenderingContext2D, { cell: Cell }>();

/** Makes everything drawn on a flipped canvas readable. Safe to call before every draw. */
export const keepCanvasReadable = (ctx: CanvasRenderingContext2D, cell: Cell): void => {
  const patched = patchedContexts.get(ctx);

  if (patched) {
    patched.cell = cell;

    return;
  }

  const current = { cell };

  patchedContexts.set(ctx, current);

  const fillText = ctx.fillText.bind(ctx);
  const drawImage = ctx.drawImage.bind(ctx) as (...args: unknown[]) => void;
  const beginPath = ctx.beginPath.bind(ctx);
  const moveTo = ctx.moveTo.bind(ctx);
  const lineTo = ctx.lineTo.bind(ctx);
  const stroke = ctx.stroke.bind(ctx) as (path?: Path2D) => void;
  let points: Array<[number, number]> = [];

  /** Where the cell ends, if left-to-right text starting at `x` does not fit in it. */
  const getOverflowEdge = (text: string, x: number, y: number): number | null => {
    const { cell } = current;
    const end = cell.x + cell.width;
    const isInCell = x >= cell.x && x < end && y >= cell.y && y <= cell.y + cell.height;

    if (!isInCell || OPPOSITE_ALIGN[ctx.textAlign] !== "right" || isRtlText(text)) {
      return null;
    }

    return x + ctx.measureText(text).width > end ? end : null;
  };

  ctx.fillText = (text: string, x: number, y: number, maxWidth?: number): void => {
    const visibleText = text.startsWith(LTR_MARK) ? text.slice(1) : text;
    const overflowEdge = getOverflowEdge(visibleText, x, y);

    ctx.save();

    if (overflowEdge !== null) {
      // Cut off the end of a long English text, not its beginning.
      const { cell } = current;
      const clip = new Path2D();

      clip.rect(x, cell.y, overflowEdge - x, cell.height);
      ctx.clip(clip);
      ctx.textAlign = "right";
    }

    ctx.translate(overflowEdge ?? x, 0);
    ctx.scale(-1, 1);
    ctx.textAlign = OPPOSITE_ALIGN[ctx.textAlign];
    ctx.direction = isRtlText(visibleText) ? "rtl" : "ltr";

    if (maxWidth === undefined) {
      fillText(visibleText, 0, y);
    } else {
      fillText(visibleText, 0, y, maxWidth);
    }

    ctx.restore();
  };

  ctx.drawImage = (...args: unknown[]): void => {
    const [source] = args;

    // Glide copies whole frames between its canvases of the same size. Those are already flipped.
    if (source instanceof HTMLCanvasElement && source.width === ctx.canvas.width) {
      drawImage(...args);

      return;
    }

    // drawImage(image, x, y, width, height) or (image, sx, sy, sw, sh, x, y, width, height)
    const xIndex = args.length === 9 ? 5 : 1;
    const x = Number(args[xIndex]);
    const width = Number(args[xIndex + 2] ?? (source as { width?: number }).width ?? 0);

    ctx.save();
    ctx.translate(2 * x + width, 0);
    ctx.scale(-1, 1);
    drawImage(...args);
    ctx.restore();
  };

  // Check marks are drawn as a line through three points.
  ctx.beginPath = (): void => {
    points = [];
    beginPath();
  };
  ctx.moveTo = (x: number, y: number): void => {
    points.push([x, y]);
    moveTo(x, y);
  };
  ctx.lineTo = (x: number, y: number): void => {
    points.push([x, y]);
    lineTo(x, y);
  };
  ctx.stroke = (path?: Path2D): void => {
    if (path) {
      stroke(path);

      return;
    }

    if (points.length === 3 && Math.abs(ctx.lineWidth - CHECK_MARK_WIDTH) < 0.01) {
      const xs = points.map(([x]) => x);
      const edges = Math.min(...xs) + Math.max(...xs);

      beginPath();
      points.forEach(([x, y], index) => (index === 0 ? moveTo : lineTo)(edges - x, y));
    }

    stroke();
  };
};
