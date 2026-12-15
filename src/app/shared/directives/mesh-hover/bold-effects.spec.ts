import { linkTiles } from './bold-tile-effect';
import { CityEffect } from './city-effect';
import { LifeEffect } from './life-effect';
import { MeshEffect, MeshFrame, Point } from './mesh-effect';
import { MeshGrid } from './mesh-grid';
import { SnakeEffect } from './snake-effect';
import { Tile } from './tile-effect';

const EFFECTS: [string, new (layer: HTMLElement) => MeshEffect][] = [
  ['snake', SnakeEffect],
  ['life', LifeEffect],
  ['city', CityEffect],
];

describe('bold mesh effects', () => {
  let fills: number;

  beforeEach(() => {
    fills = 0;
    const context = new Proxy({} as Record<string, unknown>, {
      get: (target, name: string) => target[name] ?? (() => name === 'fill' && fills++),
    });
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as never);
  });

  afterEach(() => vi.restoreAllMocks());

  const frame = (pointer: Point | null, reducedMotion = false): MeshFrame => ({
    pointer,
    width: 1200,
    height: 700,
    view: { top: 0, height: 700 },
    elapsed: 1 / 30,
    reducedMotion,
  });
  /** Passa o mouse pela seção por `seconds`. */
  const sweep = (effect: MeshEffect, seconds: number) => {
    let moving = false;
    for (let i = 0; i < seconds * 30; i++) moving = effect.draw(frame({ x: 300 + i * 4, y: 300 }));
    return moving;
  };

  for (const [name, Effect] of EFFECTS) {
    it(`should draw ${name} under the mouse and rest after it leaves`, () => {
      const effect = new Effect(document.createElement('div'));
      effect.enter();
      expect(sweep(effect, 2)).toBe(true);
      effect.press?.({ x: 500, y: 300 });
      effect.draw(frame({ x: 540, y: 300 }));
      expect(fills).toBeGreaterThan(0);

      let frames = 0;
      while (effect.draw(frame(null)) && frames < 400) frames++;
      expect(frames).toBeLessThan(300); // 10 s
      fills = 0;
      effect.draw(frame(null));
      expect(fills).toBe(0);
    });

    it(`should not animate ${name} with reduced motion`, () => {
      const effect = new Effect(document.createElement('div'));
      effect.enter();
      expect(effect.draw(frame({ x: 600, y: 300 }, true))).toBe(false);
    });
  }

  it('should link each inner triangle to 3 neighbors by side and 12 by vertex', () => {
    const tiles = new MeshGrid(400, 300).triangles.map((vertices): Tile => ({
      center: {
        x: (vertices[0].x + vertices[1].x + vertices[2].x) / 3,
        y: (vertices[0].y + vertices[1].y + vertices[2].y) / 3,
      },
      vertices,
      level: 0,
      seed: 0,
    }));
    const { bySide, byVertex } = linkTiles(tiles);
    const inner = tiles.filter(({ center: { x, y } }) => x > 60 && x < 340 && y > 60 && y < 240);
    expect(inner.length).toBeGreaterThan(20);
    for (const tile of inner) {
      expect(bySide.get(tile)).toHaveLength(3);
      expect(byVertex.get(tile)).toHaveLength(12);
    }
  });
});
