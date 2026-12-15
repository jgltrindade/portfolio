import { BoldTileEffect } from './bold-tile-effect';
import { MeshFrame, Point } from './mesh-effect';
import { Tile, distanceTo, ease } from './tile-effect';

/** Tamanho inicial, quanto cresce a cada triângulo comido e tamanho máximo. */
const LENGTH = 10;
const GROWTH = 3;
const MAX_LENGTH = 34;
/** Tempo de cada passo, em segundos: mais curto quando o mouse está longe. */
const STEP = 0.092;
const FAST_STEP = 0.05;
const FAR = 260;
/** Distância do mouse, em px, em que ela o dá por alcançado e vai comer. */
const REACHED = 46;
/** Comida: quantidade, distância máxima do mouse e tempo que o mouse parado leva para deixar de interessar. */
const SNACKS = 3;
const SNACK_REACH = 260;
const IDLE = 0.5;
/** Tempo, em segundos, que ela ainda passeia depois que o mouse sai. */
const LINGER = 2;
const FLASH_DURATION = 0.65;

/** Cobrinha: o jogo da cobrinha na malha. Persegue o mouse, come triângulos e cresce; o clique serve comida. */
export class SnakeEffect extends BoldTileEffect {
  /** Da cabeça para a cauda. */
  private body: Tile[] = [];
  private food: Tile[] = [];
  private flashes: { tile: Tile; level: number }[] = [];
  private length = LENGTH;
  private progress = 0;
  private time = 0;
  private lastPointer: Point | null = null;
  private idle = 0;
  private away = 0;

  press(point: Point): void {
    if (this.tiles.length) this.food.unshift(this.nearestTile(point));
  }

  protected override clear(): void {
    super.clear();
    this.restart();
  }

  protected update(frame: MeshFrame): boolean {
    const { pointer, elapsed, reducedMotion } = frame;
    if (reducedMotion) {
      this.restart();
      return false;
    }
    this.time += elapsed;
    this.away = pointer ? 0 : this.away + elapsed;
    if (pointer) {
      const moved =
        !this.lastPointer ||
        Math.hypot(pointer.x - this.lastPointer.x, pointer.y - this.lastPointer.y) > 2;
      this.idle = moved ? 0 : this.idle + elapsed;
      this.lastPointer = pointer;
      if (!this.body.length) this.body = [this.nearestTile(pointer)];
      this.sproutFood(frame);
    }
    this.flashes = this.flashes.filter((flash) => (flash.level -= elapsed / FLASH_DURATION) > 0);
    if (!this.body.length) return this.flashes.length > 0;

    const leaving = this.away > LINGER;
    this.progress +=
      elapsed / (distanceTo(this.body[0], this.lastPointer) > FAR ? FAST_STEP : STEP);
    while (this.progress >= 1 && this.body.length) {
      this.progress--;
      if (leaving) this.body.pop();
      else this.step();
    }
    if (!this.body.length) this.restart();
    return true;
  }

  protected paint(context: CanvasRenderingContext2D): void {
    this.food.forEach((tile, i) => {
      const beat = 0.5 + 0.5 * Math.sin(this.time * 3.3 + i * 2);
      this.fillTile(context, tile, 0.42 + 0.16 * beat, 1, 0.9);
      this.outlineTile(context, tile, 0.85, 0.35 + 0.3 * beat);
    });
    const last = Math.max(1, this.body.length - 1);
    for (let i = this.body.length - 1; i >= 0; i--) {
      const age = i / last;
      const scale = i ? 0.86 - age * 0.26 : 0.95 * ease(0.25 + Math.min(1, this.progress) * 0.75);
      if (i % 5 === 4) this.outlineTile(context, this.body[i], scale, 0.85 - age * 0.4);
      else this.fillTile(context, this.body[i], scale, 1 - age, 0.95 - age * 0.45);
    }
    this.paintEyes(context);
    for (const { tile, level } of this.flashes) {
      for (const near of this.links.byVertex.get(tile) ?? [])
        this.outlineTile(context, near, 0.9 * level, level);
    }
  }

  private paintEyes(context: CanvasRenderingContext2D): void {
    const [head, neck] = this.body;
    if (!head) return;
    const angle = neck
      ? Math.atan2(head.center.y - neck.center.y, head.center.x - neck.center.x)
      : 0;
    context.globalAlpha = 1;
    context.fillStyle = this.colors.ground;
    for (const side of [-0.65, 0.65]) {
      context.beginPath();
      context.arc(
        head.center.x + Math.cos(angle + side) * 5,
        head.center.y + Math.sin(angle + side) * 5,
        1.9,
        0,
        Math.PI * 2,
      );
      context.fill();
    }
  }

  private step(): void {
    const [head] = this.body;
    const isFree = (tile: Tile) => !this.body.includes(tile);
    const options = this.links.bySide.get(head)!;
    const free = options.filter(isFree);
    const target = this.target(head);
    // Olha um triângulo à frente, para não travar no zigue-zague da malha nem entrar em um beco.
    const cost = (tile: Tile) => {
      const next = this.links.bySide.get(tile)!.filter(isFree);
      const ahead = next.map((other) => distanceTo(other, target) + 4);
      return Math.min(distanceTo(tile, target), ...ahead) + (next.length ? 0 : 300);
    };
    const next = (free.length ? free : options).reduce((best, tile) =>
      cost(tile) < cost(best) ? tile : best,
    );
    this.body.unshift(next);
    if (this.food.includes(next)) {
      this.food = this.food.filter((tile) => tile !== next);
      this.length = Math.min(MAX_LENGTH, this.length + GROWTH);
      this.flashes.push({ tile: next, level: 1 });
    }
    this.body.length = Math.min(this.body.length, this.length);
  }

  /** O mouse, enquanto se move ou está longe; senão, a comida mais próxima. */
  private target(head: Tile): Point {
    const pointer = this.lastPointer!;
    const distance = distanceTo(head, pointer);
    if (
      !this.food.length ||
      distance > FAR ||
      (this.idle < IDLE && !this.away && distance > REACHED)
    )
      return pointer;
    const toHead = (tile: Tile) => distanceTo(tile, head.center);
    return this.food.reduce((best, tile) => (toHead(tile) < toHead(best) ? tile : best)).center;
  }

  /** Mantém comida por perto do mouse, na parte visível da malha. */
  private sproutFood({ pointer, width, view }: MeshFrame): void {
    const isVisible = ({ x, y }: Point) =>
      x > 12 && x < width - 12 && y > view.top + 12 && y < view.top + view.height - 12;
    this.food = this.food.filter(
      (tile) => isVisible(tile.center) && distanceTo(tile, pointer) < SNACK_REACH * 2,
    );
    if (this.food.length >= SNACKS) return;
    const spots = this.tiles.filter(
      (tile) =>
        isVisible(tile.center) &&
        distanceTo(tile, pointer) < SNACK_REACH &&
        distanceTo(tile, pointer) > SNACK_REACH / 3 &&
        !this.body.includes(tile) &&
        !this.food.includes(tile),
    );
    if (spots.length) this.food.push(spots[Math.floor(Math.random() * spots.length)]);
  }

  private restart(): void {
    this.body = [];
    this.food = [];
    this.flashes = [];
    this.length = LENGTH;
    this.progress = 0;
  }
}
