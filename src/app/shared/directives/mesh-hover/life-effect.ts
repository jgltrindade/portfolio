import { BoldTileEffect } from './bold-tile-effect';
import { MeshFrame, Point } from './mesh-effect';
import { Tile, distanceTo, ease } from './tile-effect';

/** Duração de cada geração, em segundos. */
const GENERATION = 0.19;
/** Regra do Jogo da Vida para triângulos, que têm 12 vizinhos: com quantos se nasce e se sobrevive. */
const BIRTH = 4;
const SURVIVAL = { min: 4, max: 6 };
/** Gerações até morrer de velhice, para nenhuma figura ficar parada na tela. */
const MAX_AGE = 11;
const MAX_POPULATION = 260;
/** Semeadura pelo mouse e pelo clique: raio em px e chance de cada triângulo nascer. */
const TRAIL = { reach: 60, chance: 0.5 };
const BURST = { reach: 120, chance: 0.55 };
/** Distância, em px, que o mouse percorre entre duas semeaduras. */
const SPACING = 34;
const DEATH_DURATION = 0.52;

/** Vida: o Jogo da Vida de Conway na malha. O mouse semeia, e os triângulos nascem, envelhecem e morrem. */
export class LifeEffect extends BoldTileEffect {
  /** Triângulos vivos: gerações vividas e quanto do nascimento já foi animado. */
  private readonly alive = new Map<Tile, { age: number; growth: number }>();
  private dying: { tile: Tile; level: number }[] = [];
  private lastSeed: Point | null = null;
  private wait = 0;

  press(point: Point): void {
    this.seed(point, BURST);
  }

  protected override clear(): void {
    super.clear();
    this.alive.clear();
    this.dying = [];
    this.lastSeed = null;
  }

  protected update({ pointer, elapsed, reducedMotion }: MeshFrame): boolean {
    if (reducedMotion) {
      this.alive.clear();
      this.dying = [];
      return false;
    }
    if (pointer) {
      const { x, y } = this.lastSeed ?? { x: Infinity, y: Infinity };
      if (Math.hypot(pointer.x - x, pointer.y - y) > SPACING) {
        this.seed(pointer, TRAIL);
        this.lastSeed = pointer;
      }
    } else this.lastSeed = null;

    this.wait += elapsed;
    while (this.wait >= GENERATION) {
      this.wait -= GENERATION;
      this.advance(pointer !== null);
    }
    for (const cell of this.alive.values())
      cell.growth = Math.min(1, cell.growth + elapsed / GENERATION);
    this.dying = this.dying.filter((cell) => (cell.level -= elapsed / DEATH_DURATION) > 0);
    return this.alive.size + this.dying.length > 0;
  }

  protected paint(context: CanvasRenderingContext2D): void {
    for (const { tile, level } of this.dying)
      this.outlineTile(context, tile, 0.9 * level, level * 0.75);
    for (const [tile, { age, growth }] of this.alive) {
      const old = Math.min(1, age / 9);
      this.fillTile(context, tile, 0.88 * ease(growth), 1 - old, 0.92 - old * 0.42);
      if (!age) this.outlineTile(context, tile, 0.88 + 0.5 * (1 - growth), 0.55 * (1 - growth));
    }
  }

  private seed(point: Point, { reach, chance }: typeof TRAIL): void {
    for (const tile of this.tiles) {
      if (distanceTo(tile, point) < reach && Math.random() < chance) this.give(tile);
    }
  }

  private give(tile: Tile): void {
    if (!this.alive.has(tile) && this.alive.size < MAX_POPULATION)
      this.alive.set(tile, { age: 0, growth: 0 });
  }

  /** Uma geração. Sem o mouse na seção ninguém mais nasce, e a vida se apaga aos poucos. */
  private advance(canBeBorn: boolean): void {
    const neighbors = new Map<Tile, number>();
    for (const tile of this.alive.keys()) {
      for (const near of this.links.byVertex.get(tile)!)
        neighbors.set(near, (neighbors.get(near) ?? 0) + 1);
    }
    const born = [...neighbors].filter(([tile, count]) => count === BIRTH && !this.alive.has(tile));
    for (const [tile, cell] of this.alive) {
      const count = neighbors.get(tile) ?? 0;
      cell.age++;
      if (count >= SURVIVAL.min && count <= SURVIVAL.max && cell.age <= MAX_AGE) continue;
      this.alive.delete(tile);
      this.dying.push({ tile, level: 1 });
    }
    if (canBeBorn) for (const [tile] of born) this.give(tile);
  }
}
