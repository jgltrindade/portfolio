import { MeshEffect, MeshFrame, Point, placePatch } from './mesh-effect';
import { ROW, SIDE } from './mesh-grid';

/** Lado do canvas, em px: cobre o alcance do mouse e os triângulos que ainda estão voltando ao lugar. */
const SIZE = 640;
/** Distância do mouse, em px, até onde os triângulos se movem. */
const REACH = 140;
/** Altura e profundidade máximas, em px. */
const LIFT_HEIGHT = 19;
const SINK_DEPTH = 34;
/** Elevar: intensidade das laterais vermelhas e das faces. Quanto menor, mais sutil. */
const SIDE_OPACITY = 0.055;
const FACE_OPACITY = 0.45;
/** Afundar: sombra no fundo, vermelho das paredes e linhas da malha. */
const SHADE_OPACITY = 0.9;
const WALL_OPACITY = 0.11;
const LINE_OPACITY = 0.07;
/** Velocidade para se mover e para voltar ao lugar (fração por quadro): vai rápido, volta devagar. */
const MOVE = 0.16;
const RETURN = 0.06;

export interface MeshCell {
  key: string;
  center: Point;
  vertices: [Point, Point, Point];
  /** Lados voltados para quem olha (índices dos vértices) e o triângulo vizinho de cada um. */
  walls: { from: number; to: number; neighbor: string }[];
}

/** Triângulos da malha com o centro a até `reach` do ponto, de cima para baixo. */
export function cellsAround(point: Point, reach: number, meshWidth: number): MeshCell[] {
  const originX = (meshWidth - SIDE) / 2; // a malha é centralizada na horizontal
  const half = SIDE / 2;
  const cells: MeshCell[] = [];
  for (let row = Math.floor((point.y - reach) / ROW); row * ROW <= point.y + reach; row++) {
    const top = row * ROW;
    const bottom = top + ROW;
    const first = Math.floor((point.x - reach - originX) / half);
    const last = Math.ceil((point.x + reach - originX) / half);
    for (let column = first; column <= last; column++) {
      const x = originX + column * half;
      const pointsUp = ((column + row) & 1) === 0;
      const center = { x, y: top + ROW * (pointsUp ? 2 / 3 : 1 / 3) };
      if (Math.hypot(center.x - point.x, center.y - point.y) > reach) continue;
      const [apex, base] = pointsUp ? [top, bottom] : [bottom, top];
      cells.push({
        key: `${row}:${column}`,
        center,
        vertices: [
          { x, y: apex },
          { x: x + half, y: base },
          { x: x - half, y: base },
        ],
        walls: pointsUp
          ? [{ from: 1, to: 2, neighbor: `${row + 1}:${column}` }]
          : [
              { from: 0, to: 1, neighbor: `${row}:${column + 1}` },
              { from: 0, to: 2, neighbor: `${row}:${column - 1}` },
            ],
      });
    }
  }
  return cells;
}

/** Elevar e afundar: os triângulos perto do mouse sobem como blocos, ou cedem como uma depressão, e voltam aos poucos. */
export class ReliefEffect implements MeshEffect {
  private readonly canvas: HTMLCanvasElement;
  private readonly context: CanvasRenderingContext2D | null;
  private readonly moved = new Map<string, { cell: MeshCell; level: number }>();
  private colors = { ground: '', top: '', pit: '', side: '', edge: '', line: '' };
  private center: Point = { x: 0, y: 0 };
  private meshWidth = 0;

  constructor(
    private readonly layer: HTMLElement,
    private readonly direction: 'lift' | 'sink',
  ) {
    layer.style.setProperty('--patch-size', `${SIZE}px`);
    this.canvas = layer.ownerDocument.createElement('canvas');
    this.context = this.canvas.getContext('2d');
    layer.append(this.canvas);
  }

  enter(): void {
    this.readTheme();
  }

  readTheme(): void {
    const styles = getComputedStyle(this.layer);
    const color = (name: string) => styles.getPropertyValue(name).trim();
    this.colors = {
      ground: color('--color-bg'),
      top: color('--color-surface-alt'),
      pit: color('--color-mesh-pit'),
      side: color('--color-accent-fill'),
      edge: color('--color-accent'),
      line: color('--color-text'),
    };
  }

  draw(frame: MeshFrame): boolean {
    const context = this.context;
    if (!context) return false;
    if (this.meshWidth !== frame.width) this.moved.clear(); // a malha mudou de lugar
    this.meshWidth = frame.width;
    if (frame.pointer) this.center = frame.pointer;

    const moving = this.updateLevels(frame);
    const origin = placePatch(this.layer, SIZE, this.center, frame);
    this.prepareCanvas(context, origin);
    const ordered = [...this.moved.values()].sort((a, b) => a.cell.center.y - b.cell.center.y);
    for (const { cell, level } of ordered) {
      if (this.direction === 'lift') this.drawBlock(context, cell, level);
      else this.drawSunken(context, cell, level);
    }
    return moving;
  }

  private updateLevels({ pointer, width, reducedMotion }: MeshFrame): boolean {
    const targets = new Map<string, number>();
    for (const cell of pointer ? cellsAround(pointer, REACH, width) : []) {
      const distance = Math.hypot(cell.center.x - pointer!.x, cell.center.y - pointer!.y) / REACH;
      targets.set(cell.key, (Math.cos(distance * Math.PI) + 1) / 2);
      if (!this.moved.has(cell.key)) this.moved.set(cell.key, { cell, level: 0 });
    }

    let moving = false;
    for (const [key, item] of this.moved) {
      const target = targets.get(key) ?? 0;
      const gap = target - item.level;
      if (reducedMotion || Math.abs(gap) < 0.004) item.level = target;
      else {
        item.level += gap * (gap > 0 ? MOVE : RETURN);
        moving = true;
      }
      if (!item.level && !target) this.moved.delete(key);
    }
    return moving;
  }

  private prepareCanvas(context: CanvasRenderingContext2D, origin: Point): void {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const pixels = Math.round(SIZE * ratio);
    if (this.canvas.width !== pixels) this.canvas.width = this.canvas.height = pixels;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, SIZE, SIZE);
    context.translate(-origin.x, -origin.y);
    context.lineJoin = 'round';
  }

  /** Elevado: um bloco, com a base no lugar e o topo mais alto. */
  private drawBlock(context: CanvasRenderingContext2D, { center, vertices }: MeshCell, level: number): void {
    const base = scaleAround(center, vertices, 1 - level * 0.07); // abre uma fresta entre os blocos
    const top = shiftDown(base, -level * LIFT_HEIGHT);
    const visibility = Math.min(1, level * 2.5);

    context.globalAlpha = visibility * SIDE_OPACITY;
    context.fillStyle = this.colors.side;
    base.forEach((from, i) => {
      const next = (i + 1) % base.length;
      fillPath(context, [from, base[next], top[next], top[i]]);
    });

    context.globalAlpha = visibility * FACE_OPACITY;
    context.fillStyle = this.colors.top;
    fillPath(context, top);
    this.strokeEdge(context, level);
  }

  /**
   * Afundado: a malha cede como um todo. Cada triângulo desce inteiro, coberto pelos da frente, e
   * mostra uma parede só onde o vizinho está mais fundo. A profundidade vem da sombra, não de luz.
   */
  private drawSunken(context: CanvasRenderingContext2D, { vertices, walls }: MeshCell, level: number): void {
    const face = shiftDown(vertices, level * SINK_DEPTH);
    const visibility = Math.min(1, level * 6);

    context.globalAlpha = visibility;
    context.fillStyle = this.colors.ground; // esconde a malha original, que desceu
    fillPath(context, face);
    context.globalAlpha = visibility * level * SHADE_OPACITY;
    context.fillStyle = this.colors.pit;
    context.fill();
    context.globalAlpha = visibility * LINE_OPACITY;
    context.strokeStyle = this.colors.line;
    context.stroke();

    for (const { from, to, neighbor } of walls) {
      const drop = ((this.moved.get(neighbor)?.level ?? 0) - level) * SINK_DEPTH;
      if (drop <= 0) continue;
      const edge = shiftDown([vertices[from], vertices[to]], level * SINK_DEPTH);
      const [lowFrom, lowTo] = shiftDown(edge, drop);
      context.globalAlpha = visibility;
      context.fillStyle = this.colors.pit;
      fillPath(context, [edge[0], edge[1], lowTo, lowFrom]);
      context.globalAlpha = visibility * WALL_OPACITY;
      context.fillStyle = this.colors.side;
      context.fill();
    }
  }

  private strokeEdge(context: CanvasRenderingContext2D, level: number): void {
    context.globalAlpha = Math.min(1, level * 2.5) * (0.035 + level * 0.045);
    context.strokeStyle = this.colors.edge;
    context.stroke();
  }
}

function scaleAround(center: Point, points: Point[], scale: number): Point[] {
  return points.map(({ x, y }) => ({ x: center.x + (x - center.x) * scale, y: center.y + (y - center.y) * scale }));
}

function shiftDown(points: Point[], distance: number): Point[] {
  return points.map(({ x, y }) => ({ x, y: y + distance }));
}

function tracePath(context: CanvasRenderingContext2D, points: Point[]): void {
  context.beginPath();
  points.forEach(({ x, y }, i) => (i ? context.lineTo(x, y) : context.moveTo(x, y)));
  context.closePath();
}

function fillPath(context: CanvasRenderingContext2D, points: Point[]): void {
  tracePath(context, points);
  context.fill();
}
