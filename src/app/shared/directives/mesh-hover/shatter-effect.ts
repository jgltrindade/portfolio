import { MeshFrame, Point } from './mesh-effect';
import { Tile, TileEffect, addPolygon, distanceTo, ease } from './tile-effect';

/** Distância do mouse, em px, até onde a malha se solta. */
const REACH = 150;
/** Afastamento (px), giro (radianos) e redução máximos de cada triângulo. */
const PUSH = 15;
const SPIN = 0.55;
const SHRINK = 0.34;
/** Opacidade dos triângulos preenchidos, nos temas escuro e claro. */
const FILL_OPACITY = { dark: 0.2, light: 0.1 };

/** Fragmentos: a malha se solta em pedaços perto do mouse e depois se encaixa de novo. */
export class ShatterEffect extends TileEffect {
  /** Direção em que cada triângulo foi empurrado. */
  private readonly directions = new Map<Tile, Point>();

  protected override clear(): void {
    super.clear();
    this.directions.clear();
  }

  protected update({ pointer, elapsed, reducedMotion }: MeshFrame): boolean {
    let moving = false;
    for (const tile of this.tiles) {
      const distance = distanceTo(tile, pointer);
      if (pointer && distance < REACH) {
        const away = {
          x: (tile.center.x - pointer.x) / (distance || 1),
          y: (tile.center.y - pointer.y) / (distance || 1),
        };
        const from = this.directions.get(tile) ?? away;
        const turn = reducedMotion ? 1 : 1 - Math.exp(-elapsed * 5);
        this.directions.set(tile, { x: from.x + (away.x - from.x) * turn, y: from.y + (away.y - from.y) * turn });
      }
      const target = distance < REACH ? ease(1 - distance / REACH) : 0;
      if (this.approach(tile, target, elapsed, reducedMotion)) moving = true;
      if (!tile.level) this.directions.delete(tile);
    }
    return moving;
  }

  protected paint(context: CanvasRenderingContext2D): void {
    const fillOpacity = this.dark ? FILL_OPACITY.dark : FILL_OPACITY.light;
    for (const tile of this.liftTiles(context)) {
      const { level, seed } = tile;
      context.beginPath();
      addPolygon(context, this.looseVertices(tile));
      if (seed > 0.55) {
        context.globalAlpha = level * fillOpacity;
        context.fillStyle = this.colors.fill;
        context.fill();
      }
      context.globalAlpha = this.tileLineOpacity * (1 - level);
      context.strokeStyle = this.colors.line;
      context.stroke();
      context.globalAlpha = Math.min(1, level * 2) * 0.26;
      context.strokeStyle = this.colors.accent;
      context.stroke();
    }
  }

  private looseVertices(tile: Tile): Point[] {
    const { center, vertices, level, seed } = tile;
    const push = this.directions.get(tile) ?? { x: 0, y: 0 };
    const angle = (seed * 2 - 1) * SPIN * level;
    const scale = 1 - level * SHRINK;
    const cos = Math.cos(angle) * scale;
    const sin = Math.sin(angle) * scale;
    return vertices.map((vertex) => {
      const x = vertex.x - center.x;
      const y = vertex.y - center.y;
      return {
        x: center.x + push.x * level * PUSH + x * cos - y * sin,
        y: center.y + push.y * level * PUSH + x * sin + y * cos,
      };
    });
  }
}
