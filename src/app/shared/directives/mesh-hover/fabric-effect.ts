import { FieldEffect } from './field-effect';
import { MeshFrame } from './mesh-effect';

/** Distância do mouse, em px, até onde as linhas são puxadas, e o quanto. */
const REACH = 190;
const PULL = 21;
/** Elasticidade: rigidez e amortecimento (quanto menor o segundo, mais balanço). */
const STIFFNESS = 95;
const DAMPING = 7;
const HEAT = 0.16;

/** Tecido: as linhas são puxadas para perto do mouse e voltam com um leve balanço. */
export class FabricEffect extends FieldEffect {
  protected clear(): void {
    // O estado fica nos cruzamentos, recriados junto com a malha.
  }

  protected update({ pointer, elapsed, reducedMotion }: MeshFrame): boolean {
    let moving = false;
    for (const node of this.grid.nodes) {
      let targetX = 0;
      let targetY = 0;
      if (pointer) {
        const x = pointer.x - node.x;
        const y = pointer.y - node.y;
        const distance = Math.hypot(x, y);
        const ratio = distance / REACH;
        if (ratio < 1 && distance > 0.01) {
          const pull = 6.75 * ratio * (1 - ratio) ** 2 * PULL; // máximo a um terço do alcance
          targetX = (x / distance) * pull;
          targetY = (y / distance) * pull;
        }
      }

      if (!reducedMotion) {
        const step = elapsed / 2; // dois passos por quadro, para a mola não ficar instável
        for (let i = 0; i < 2; i++) {
          node.vx += ((targetX - node.dx) * STIFFNESS - node.vx * DAMPING) * step;
          node.vy += ((targetY - node.dy) * STIFFNESS - node.vy * DAMPING) * step;
          node.dx += node.vx * step;
          node.dy += node.vy * step;
        }
      }
      const gap = Math.abs(targetX - node.dx) + Math.abs(targetY - node.dy);
      if (reducedMotion || gap + (Math.abs(node.vx) + Math.abs(node.vy)) / 10 < 0.04) {
        node.dx = targetX;
        node.dy = targetY;
        node.vx = node.vy = 0;
      } else moving = true;
      node.heat = Math.min(0.2, (Math.hypot(node.dx, node.dy) / PULL) * HEAT);
    }
    return moving;
  }

  protected paint(context: CanvasRenderingContext2D): void {
    this.paintDeformed(context);
  }
}
