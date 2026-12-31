import { BrandColors } from '../../../models/project-extras.model';
import { clamp, noise } from '../shared/circular';

const MAX_PIXEL_RATIO = 2;
/** Duração (s) da troca em cada triângulo, e quanto a onda leva para atravessar a faixa em cada direção. */
const CELL_S = 0.34;
const WAVE_X_S = 0.42;
const WAVE_Y_S = 0.16;

interface Cell {
  points: [number, number][];
  x: number;
  y: number;
  /** Fixos por célula: definem quais ficam um tom acima e quais só no contorno. */
  tone: number;
  line: number;
}

/** Malha de triângulos da faixa, na cor da marca. Ao trocar de projeto, a cor nova atravessa a malha em onda. */
export class BrandMesh {
  private readonly context: CanvasRenderingContext2D;
  private cells: Cell[] = [];
  private width = 0;
  private height = 0;
  private colors: BrandColors;
  /** Cores que estão chegando, durante a onda. */
  private next?: BrandColors;
  private direction = 1;
  private startedAt = 0;
  private frame = 0;

  constructor(
    private readonly window: Window,
    private readonly canvas: HTMLCanvasElement,
    colors: BrandColors,
  ) {
    this.context = canvas.getContext('2d')!;
    this.colors = colors;
  }

  resize(width: number, height: number, side: number): void {
    const ratio = Math.min(MAX_PIXEL_RATIO, this.window.devicePixelRatio);
    this.canvas.width = width * ratio;
    this.canvas.height = height * ratio;
    this.context.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.width = width;
    this.height = height;
    this.cells = createCells(width, height, side);
    this.paint(this.window.performance.now());
  }

  /** `direction`: 1 quando a onda vem da direita, -1 da esquerda; 0 troca direto. */
  show(colors: BrandColors, direction: number): void {
    this.window.cancelAnimationFrame(this.frame);
    if (this.next) this.colors = this.next;
    this.next = direction ? colors : undefined;
    if (!direction) this.colors = colors;
    this.direction = direction;
    this.startedAt = this.window.performance.now();
    this.paint(this.startedAt);
  }

  destroy(): void {
    this.window.cancelAnimationFrame(this.frame);
  }

  private readonly paint = (now: number): void => {
    const { context: g, next } = this;
    const time = (now - this.startedAt) / 1000;
    g.globalAlpha = 1;
    g.fillStyle = this.colors.background;
    g.fillRect(0, 0, this.width, this.height);

    let finished = true;
    for (const cell of this.cells) {
      let size = 1;
      if (next) {
        const along = this.direction > 0 ? this.width - cell.x : cell.x;
        const delay = (along / this.width) * WAVE_X_S + (cell.y / this.height) * WAVE_Y_S;
        const progress = clamp((time - delay) / CELL_S);
        if (progress < 1) finished = false;
        if (!progress) continue;
        size = progress * progress * (3 - 2 * progress);
        g.globalAlpha = 1;
        g.fillStyle = next.background;
        this.trace(cell, size * 1.02);
        g.fill();
      }
      const { ink } = next ?? this.colors;
      if (cell.tone > 0.62) {
        g.globalAlpha = (cell.tone - 0.6) * 0.16 * size;
        g.fillStyle = ink;
        this.trace(cell, size * 0.97);
        g.fill();
      } else if (cell.line > 0.86) {
        g.globalAlpha = 0.13 * size;
        g.strokeStyle = ink;
        g.lineWidth = 1;
        this.trace(cell, size * 0.9);
        g.stroke();
      }
    }

    if (!next) return;
    if (finished) {
      this.colors = next;
      this.next = undefined;
      this.paint(now);
    } else {
      this.frame = this.window.requestAnimationFrame(this.paint);
    }
  };

  private trace({ points, x, y }: Cell, scale: number): void {
    const { context: g } = this;
    g.beginPath();
    for (const [px, py] of points) g.lineTo(x + (px - x) * scale, y + (py - y) * scale);
    g.closePath();
  }
}

function createCells(width: number, height: number, side: number): Cell[] {
  const rise = side * 0.866;
  const cells: Cell[] = [];
  for (let row = 0; row * rise < height; row++) {
    for (let column = -1; (column * side) / 2 < width + side; column++) {
      const left = (column * side) / 2 - side / 2;
      const top = row * rise;
      const [base, tip] = (row + column) % 2 === 0 ? [top + rise, top] : [top, top + rise];
      cells.push({
        points: [
          [left, base],
          [left + side, base],
          [left + side / 2, tip],
        ],
        x: left + side / 2,
        y: top + rise / 2,
        tone: noise(row * 31 + column * 17),
        line: noise(row * 13 + column * 5 + 9),
      });
    }
  }
  return cells;
}
