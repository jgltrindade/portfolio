import { Point } from './mesh-effect';
import { Tile, TileEffect, addPolygon } from './tile-effect';

/** Vizinhos de cada triângulo: os que dividem um lado e os que dividem ao menos um vértice. */
export interface TileLinks {
  bySide: Map<Tile, Tile[]>;
  byVertex: Map<Tile, Tile[]>;
}

export function linkTiles(tiles: Tile[]): TileLinks {
  // Os triângulos compartilham os mesmos cruzamentos: basta agrupar por vértice.
  const owners = new Map<Point, Tile[]>();
  for (const tile of tiles) {
    for (const vertex of tile.vertices) {
      const list = owners.get(vertex);
      if (list) list.push(tile);
      else owners.set(vertex, [tile]);
    }
  }
  const links: TileLinks = { bySide: new Map(), byVertex: new Map() };
  for (const tile of tiles) {
    const shared = new Map<Tile, number>();
    for (const vertex of tile.vertices) {
      for (const other of owners.get(vertex)!)
        if (other !== tile) shared.set(other, (shared.get(other) ?? 0) + 1);
    }
    const around = [...shared.keys()];
    links.byVertex.set(tile, around);
    links.bySide.set(
      tile,
      around.filter((other) => shared.get(other) === 2),
    );
  }
  return links;
}

/** Base da cobrinha e da vida: triângulos inteiros da malha que se acendem, com a cor do tema. */
export abstract class BoldTileEffect extends TileEffect {
  protected links: TileLinks = { bySide: new Map(), byVertex: new Map() };

  constructor(layer: HTMLElement) {
    super(layer);
    layer.classList.add('mesh-hover--bold');
  }

  protected override clear(): void {
    super.clear();
    this.links = linkTiles(this.tiles);
  }

  protected nearestTile(point: Point): Tile {
    const distance = ({ center }: Tile) => (center.x - point.x) ** 2 + (center.y - point.y) ** 2;
    return this.tiles.reduce((best, tile) => (distance(tile) < distance(best) ? tile : best));
  }

  /** Preenche o triângulo; `warmth` vai do tom mais fechado (0) à cor de destaque (1). */
  protected fillTile(
    context: CanvasRenderingContext2D,
    tile: Tile,
    scale: number,
    warmth: number,
    opacity: number,
  ): void {
    traceTile(context, tile, scale);
    context.globalAlpha = opacity;
    context.fillStyle = this.colors.fill;
    context.fill();
    context.globalAlpha = opacity * warmth;
    context.fillStyle = this.colors.accent;
    context.fill();
  }

  protected outlineTile(
    context: CanvasRenderingContext2D,
    tile: Tile,
    scale: number,
    opacity: number,
  ): void {
    traceTile(context, tile, scale);
    context.globalAlpha = opacity;
    context.strokeStyle = this.colors.accent;
    context.lineWidth = 1.3;
    context.stroke();
  }
}

function traceTile(
  context: CanvasRenderingContext2D,
  { center, vertices }: Tile,
  scale: number,
): void {
  context.beginPath();
  addPolygon(
    context,
    vertices.map(({ x, y }) => ({
      x: center.x + (x - center.x) * scale,
      y: center.y + (y - center.y) * scale,
    })),
  );
}
