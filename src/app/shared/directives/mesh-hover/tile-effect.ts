import { FieldEffect } from './field-effect';
import { Point } from './mesh-effect';

export interface Tile {
  center: Point;
  vertices: Point[];
  /** Intensidade do efeito no triângulo, de 0 a 1. */
  level: number;
  /** Sorteio fixo (0 a 1), para os triângulos não se moverem todos iguais. */
  seed: number;
}

/** Base dos efeitos que tratam cada triângulo da malha como uma peça (virada, fragmentos, detalhe e os de bold-tile-effect.ts). */
export abstract class TileEffect extends FieldEffect {
  protected tiles: Tile[] = [];

  /** Cada lado é desenhado por dois triângulos: metade da opacidade em cada um. */
  protected get tileLineOpacity(): number {
    return this.lineOpacity / 2;
  }

  protected clear(): void {
    this.tiles = this.grid.triangles.map((vertices) => ({
      center: {
        x: (vertices[0].x + vertices[1].x + vertices[2].x) / 3,
        y: (vertices[0].y + vertices[1].y + vertices[2].y) / 3,
      },
      vertices,
      level: 0,
      seed: Math.random(),
    }));
  }

  /** Aproxima o nível do alvo: entra rápido, volta devagar. Retorna `true` enquanto não chegar. */
  protected approach(tile: Tile, target: number, elapsed: number, reducedMotion: boolean): boolean {
    const gap = target - tile.level;
    if (reducedMotion || Math.abs(gap) < 0.004) {
      tile.level = target;
      return false;
    }
    tile.level += gap * (1 - Math.exp(-elapsed * (gap > 0 ? 7 : 2.5)));
    return true;
  }

  /** Triângulos em movimento, já sem a malha original por baixo. */
  protected liftTiles(context: CanvasRenderingContext2D): Tile[] {
    const active = this.tiles.filter(({ level }) => level > 0);
    context.globalAlpha = 1;
    context.fillStyle = this.colors.ground;
    context.beginPath();
    for (const { vertices } of active) addPolygon(context, vertices);
    context.fill();
    return active;
  }
}

export function addPolygon(context: CanvasRenderingContext2D, points: Point[]): void {
  points.forEach(({ x, y }, i) => (i ? context.lineTo(x, y) : context.moveTo(x, y)));
  context.closePath();
}

export function distanceTo({ center }: Tile, point: Point | null): number {
  return point ? Math.hypot(center.x - point.x, center.y - point.y) : Infinity;
}

/** Suaviza o começo e o fim de um valor de 0 a 1. */
export function ease(value: number): number {
  return value * value * (3 - 2 * value);
}
