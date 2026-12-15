import { FieldEffect } from './field-effect';
import { MeshFrame, Point } from './mesh-effect';

/** Distância percorrida pelo mouse entre duas ondas, em px. */
const SPACING = 140;
/** Velocidade (px/s) e largura (px) do anel. */
const SPEED = 135;
const WIDTH = 46;
/** Deslocamento máximo das linhas, em px, e intensidade da cor. */
const PUSH = 11;
const HEAT = 0.55;
const MAX_WAVES = 8;

interface Wave extends Point {
  age: number;
  /** Duração, em segundos. */
  life: number;
  force: number;
}

/** Onda: o mouse solta anéis que empurram a malha e somem. Um clique solta uma onda maior. */
export class WaveEffect extends FieldEffect {
  private waves: Wave[] = [];
  private last: Point | null = null;

  press(point: Point): void {
    this.waves.push({ ...point, age: 0, life: 2.4, force: 1.9 });
  }

  protected clear(): void {
    this.waves = [];
    this.last = null;
  }

  protected update({ pointer, elapsed, reducedMotion }: MeshFrame): boolean {
    if (reducedMotion) this.waves = [];
    else if (pointer && (!this.last || Math.hypot(pointer.x - this.last.x, pointer.y - this.last.y) > SPACING)) {
      this.waves.push({ ...pointer, age: 0, life: 1.9, force: 1 });
      this.last = pointer;
    }
    for (const wave of this.waves) wave.age += elapsed;
    this.waves = this.waves.filter(({ age, life }) => age < life).slice(-MAX_WAVES);

    for (const node of this.grid.nodes) {
      node.dx = node.dy = node.heat = 0;
      for (const wave of this.waves) {
        const x = node.x - wave.x;
        const y = node.y - wave.y;
        const distance = Math.hypot(x, y) || 1;
        const offset = (distance - wave.age * SPEED) / WIDTH;
        if (Math.abs(offset) > 1) continue;
        const fade = (1 - wave.age / wave.life) ** 1.3 * Math.min(1, wave.age * 5);
        const level = ((Math.cos(offset * Math.PI) + 1) / 2) * fade * wave.force;
        node.dx += (x / distance) * level * PUSH;
        node.dy += (y / distance) * level * PUSH;
        node.heat = Math.min(0.5, node.heat + level * HEAT);
      }
    }
    return this.waves.length > 0;
  }

  protected paint(context: CanvasRenderingContext2D): void {
    this.paintDeformed(context);
  }
}
