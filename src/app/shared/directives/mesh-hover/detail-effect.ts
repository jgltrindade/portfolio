import { MeshFrame, Point } from './mesh-effect';
import { TileEffect, distanceTo, ease } from './tile-effect';

/** Distância do mouse, em px, até onde os triângulos se dividem. */
const REACH = 170;
/** Opacidade das linhas da primeira e da segunda divisão. */
const FIRST_OPACITY = 0.27;
const SECOND_OPACITY = 0.17;

/** Detalhe: perto do mouse, cada triângulo se divide em triângulos menores. */
export class DetailEffect extends TileEffect {
  protected update({ pointer, elapsed, reducedMotion }: MeshFrame): boolean {
    let moving = false;
    for (const tile of this.tiles) {
      const target = Math.min(1, Math.max(0, 1 - distanceTo(tile, pointer) / REACH) * 1.5);
      if (this.approach(tile, target, elapsed, reducedMotion)) moving = true;
    }
    return moving;
  }

  protected paint(context: CanvasRenderingContext2D): void {
    context.strokeStyle = this.colors.accent;
    for (const { vertices, level } of this.tiles) {
      if (!level) continue;
      const first = ease(Math.min(1, level * 1.8));
      const second = ease(Math.min(1, Math.max(0, (level - 0.5) * 2.4)));
      const parts = divide(context, vertices, first, FIRST_OPACITY);
      if (second) for (const part of parts) divide(context, part, second, SECOND_OPACITY);
    }
  }
}

/** Desenha a divisão de um triângulo, com as linhas crescendo do meio para as pontas. */
function divide(context: CanvasRenderingContext2D, [a, b, c]: Point[], progress: number, opacity: number): Point[][] {
  const middles = [middle(a, b), middle(b, c), middle(c, a)];
  context.globalAlpha = opacity * Math.min(1, progress * 1.5);
  context.beginPath();
  middles.forEach((from, i) => {
    const to = middles[(i + 1) % 3];
    const center = middle(from, to);
    const reach = { x: (to.x - center.x) * progress, y: (to.y - center.y) * progress };
    context.moveTo(center.x - reach.x, center.y - reach.y);
    context.lineTo(center.x + reach.x, center.y + reach.y);
  });
  context.stroke();
  const [ab, bc, ca] = middles;
  return [[a, ab, ca], [ab, b, bc], [ca, bc, c], middles];
}

function middle(a: Point, b: Point): Point {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}
