import { MeshEffect, MeshFrame, Point, placePatch } from './mesh-effect';

/** Diâmetro da luz, em px. */
const SIZE = 480;
/** Fração da distância até o mouse percorrida a cada quadro: quanto menor, mais suave. */
const FOLLOW = 0.14;

/** Luz: acende suavemente as linhas da malha atrás do mouse. O desenho é feito por CSS (styles.scss). */
export class GlowEffect implements MeshEffect {
  private position?: Point;

  constructor(private readonly layer: HTMLElement) {
    layer.classList.add('mesh-hover--glow');
    layer.style.setProperty('--patch-size', `${SIZE}px`);
  }

  enter(): void {
    this.position = undefined; // surge já sob o mouse, sem atravessar a seção
  }

  draw(frame: MeshFrame): boolean {
    const target = frame.pointer;
    this.layer.classList.toggle('is-on', !!target);
    if (!target) return false;

    const from = this.position ?? target;
    const arrived = frame.reducedMotion || Math.hypot(target.x - from.x, target.y - from.y) < 0.5;
    this.position = arrived
      ? target
      : { x: from.x + (target.x - from.x) * FOLLOW, y: from.y + (target.y - from.y) * FOLLOW };
    placePatch(this.layer, SIZE, this.position, frame);
    return !arrived;
  }
}
