import type { Priority } from "@/lib/tasks";

/** Mirrors --color-slip-* in globals.css; WebGL can't read CSS variables. */
const PAPER: Record<Priority, string> = {
  low: "#fdfefc",
  medium: "#ffdf5e",
  high: "#f7afbf",
};
const INK = "#1b2554";
const WIDTH = 384;
const HEIGHT = 512;

/** Draw the top face of a paper slip: a printed form with the task written in. */
export function drawSlip(title: string, priority: Priority): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext("2d");
  if (!context) return canvas;

  context.fillStyle = PAPER[priority];
  context.fillRect(0, 0, WIDTH, HEIGHT);

  context.fillStyle = INK;
  context.fillRect(28, 28, WIDTH - 56, 14);

  // The title sits below the middle, clear of where the spike goes through.
  context.font = "700 44px Archivo, Arial, sans-serif";
  wrap(context, title, WIDTH - 56, 3).forEach((line, index) => {
    context.fillText(line, 28, 356 + index * 50);
  });

  context.globalAlpha = 0.3;
  for (let y = 92; y < 280; y += 44) {
    context.fillRect(28, y, WIDTH - 56, 3);
  }
  return canvas;
}

function wrap(
  context: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const lines: string[] = [];
  let current = "";
  for (const word of text.split(/\s+/)) {
    const candidate = current ? `${current} ${word}` : word;
    if (current && context.measureText(candidate).width > maxWidth) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  lines.push(current);
  return lines.slice(0, maxLines);
}

/** A stable angle per slip, so the pile looks untidy but never reshuffles. */
export function slipAngle(id: string): number {
  let hash = 0;
  for (const character of id) {
    hash = (hash * 31 + character.charCodeAt(0)) | 0;
  }
  return ((hash % 1000) / 1000) * 0.75;
}
