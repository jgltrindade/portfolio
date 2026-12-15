import { FieldEffect } from './field-effect';
import { MeshFrame, Point } from './mesh-effect';
import { MeshNode } from './mesh-grid';

/** Velocidade, comprimento do rastro e do percurso, em lados de triângulo. */
const SPEED = 4.6;
const TAIL = 1.5;
const LENGTH = 6;
/** Chance de mudar de direção em cada cruzamento. */
const TURN_CHANCE = 0.4;
/** Intervalo mínimo entre partidas, em segundos, e sinais em cada uma. */
const INTERVAL = 0.23;
const SIGNALS = 2;
const MAX_SIGNALS = 36;
const TAIL_STEPS = 12;

interface Signal {
  path: MeshNode[];
  head: number;
}

/** Pulso: sinais partem do cruzamento mais próximo do mouse e correm pelas linhas da malha. */
export class PulseEffect extends FieldEffect {
  private signals: Signal[] = [];
  private origin?: MeshNode;
  private wait = 0;
  private direction = 0;

  press(point: Point): void {
    this.emit(this.grid.nearest(point), 6);
  }

  protected clear(): void {
    this.signals = [];
    this.origin = undefined;
  }

  protected update({ pointer, elapsed, reducedMotion }: MeshFrame): boolean {
    if (reducedMotion) {
      this.signals = [];
      return false;
    }
    this.wait -= elapsed;
    if (pointer && this.wait <= 0) {
      const nearest = this.grid.nearest(pointer);
      if (nearest !== this.origin) {
        this.origin = nearest;
        this.wait = INTERVAL;
        this.emit(nearest, SIGNALS);
      }
    }
    for (const signal of this.signals) signal.head += elapsed * SPEED;
    this.signals = this.signals.filter(({ path, head }) => head - TAIL < path.length - 1).slice(-MAX_SIGNALS);
    return this.signals.length > 0;
  }

  protected paint(context: CanvasRenderingContext2D): void {
    context.strokeStyle = context.fillStyle = this.colors.accent;
    context.lineCap = 'round';
    for (const { path, head } of this.signals) {
      const end = path.length - 1;
      const fade = 1 - Math.min(1, head / (end + TAIL)) ** 2;
      context.lineWidth = 1.3;
      for (let i = 0; i < TAIL_STEPS; i++) {
        const from = head - TAIL + (TAIL * i) / TAIL_STEPS;
        const to = from + TAIL / TAIL_STEPS;
        if (to <= 0 || from >= end) continue;
        const start = pointAlong(path, Math.max(0, from));
        const stop = pointAlong(path, Math.min(end, to));
        context.globalAlpha = ((i + 1) / TAIL_STEPS) * fade * 0.55;
        context.beginPath();
        context.moveTo(start.x, start.y);
        context.lineTo(stop.x, stop.y);
        context.stroke();
      }
      if (head >= end) continue;
      const tip = pointAlong(path, head);
      context.globalAlpha = fade * 0.75;
      context.beginPath();
      context.arc(tip.x, tip.y, 1.7, 0, Math.PI * 2);
      context.fill();
    }
  }

  private emit(node: MeshNode, count: number): void {
    for (let i = 0; i < count; i++) {
      const path = this.route(node, this.direction + Math.round((i * 6) / count));
      if (path.length > 1) this.signals.push({ path, head: 0 });
    }
    this.direction++; // a próxima partida sai em outra direção
  }

  private route(start: MeshNode, direction: number): MeshNode[] {
    const path = [start];
    while (path.length <= LENGTH) {
      if (path.length > 1 && Math.random() < TURN_CHANCE) direction += Math.random() < 0.5 ? 1 : 5;
      const next = this.grid.neighbor(path[path.length - 1], direction % 6);
      if (!next) break;
      path.push(next);
    }
    return path;
  }
}

function pointAlong(path: MeshNode[], position: number): Point {
  const index = Math.min(path.length - 2, Math.floor(position));
  const part = position - index;
  const [from, to] = [path[index], path[index + 1]];
  return { x: from.x + (to.x - from.x) * part, y: from.y + (to.y - from.y) * part };
}
