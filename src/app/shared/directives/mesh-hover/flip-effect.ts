import { MeshFrame } from './mesh-effect';
import { Tile, TileEffect, addPolygon, distanceTo, ease } from './tile-effect';

/** Distância do mouse, em px, até onde os triângulos viram. */
const REACH = 105;
/** Voltas por segundo: 1 = meia volta em um segundo. */
const SPEED = 1.5;
/** Opacidade do verso, nos temas escuro e claro. */
const BACK_OPACITY = { dark: 0.17, light: 0.09 };

/** Virada: os triângulos giram, mostram o verso em vinho e desviram um a um. */
export class FlipEffect extends TileEffect {
  /** Segundos que cada triângulo ainda passa virado. */
  private readonly holds = new Map<Tile, number>();

  protected override clear(): void {
    super.clear();
    this.holds.clear();
  }

  protected update({ pointer, elapsed, reducedMotion }: MeshFrame): boolean {
    let moving = false;
    for (const tile of this.tiles) {
      const near = distanceTo(tile, pointer) < REACH * (0.75 + tile.seed * 0.35);
      const hold = near ? 0.25 + tile.seed * 0.9 : Math.max(0, (this.holds.get(tile) ?? 0) - elapsed);
      if (hold) this.holds.set(tile, hold);
      else this.holds.delete(tile);

      const step = reducedMotion ? 1 : elapsed * SPEED;
      tile.level = hold ? Math.min(1, tile.level + step) : Math.max(0, tile.level - step);
      if (near ? tile.level < 1 : hold || tile.level) moving = true;
    }
    return moving;
  }

  protected paint(context: CanvasRenderingContext2D): void {
    const backOpacity = this.dark ? BACK_OPACITY.dark : BACK_OPACITY.light;
    for (const { center, vertices, level, seed } of this.liftTiles(context)) {
      const turn = Math.cos(ease(level) * Math.PI); // 1 = frente, 0 = de perfil, -1 = verso
      context.beginPath();
      addPolygon(
        context,
        vertices.map(({ x, y }) => ({ x: center.x + (x - center.x) * turn, y })),
      );
      if (turn < 0) {
        context.globalAlpha = backOpacity * (0.55 + seed * 0.45) * -turn;
        context.fillStyle = this.colors.fill;
        context.fill();
      }
      context.globalAlpha = turn < 0 ? 0.13 : this.tileLineOpacity;
      context.strokeStyle = turn < 0 ? this.colors.accent : this.colors.line;
      context.stroke();
    }
  }
}
