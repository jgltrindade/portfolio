import { SECTION_BACKDROPS } from '../../../models/section-backdrop.model';
import { Box } from './geometry';
import { Painter } from './painter';
import { SCENES, Scene } from './scenes';

const CONTENT: Box[] = [[100, 120, 700, 420]];

/** Canvas de mentira que guarda os pontos traçados e as opacidades usadas. */
function fakeCanvas() {
  const points: [number, number][] = [];
  /** Quantos pontos tem cada forma traçada. */
  const paths: number[] = [];
  const opacities: number[] = [];
  const noop = () => undefined;
  const context = {
    canvas: document.createElement('canvas'),
    fillStyle: '#000000',
    lineTo: (x: number, y: number) => {
      points.push([x, y]);
      paths[paths.length - 1]++;
    },
    beginPath: () => paths.push(0),
    set globalAlpha(value: number) {
      opacities.push(value);
    },
    ...{ closePath: noop, fill: noop, stroke: noop },
    createRadialGradient: () => ({ addColorStop: noop }),
    arc: noop,
    ...{ save: noop, restore: noop, translate: noop, rotate: noop, scale: noop },
  };
  return { painter: new Painter(context as unknown as CanvasRenderingContext2D), points, paths, opacities };
}

describe('section backdrop scenes', () => {
  for (const { id } of SECTION_BACKDROPS) {
    if (id === 'none') continue;

    it(`should draw "${id}" in every section, on desktop and mobile`, () => {
      for (const slot of [0, 1, 2] as const) {
        for (const width of [1425, 375]) {
          const scene: Scene = SCENES[id]({ width, height: 600, slot, content: () => CONTENT });
          if ('paint' in scene) {
            const { painter, points, opacities } = fakeCanvas();
            for (const time of [0, 20_000, 3_600_000]) scene.paint(painter, time);
            expect(points.length).toBeGreaterThan(0);
            expect(points.flat().every(Number.isFinite)).toBe(true);
            expect(opacities.every((opacity) => opacity > 0 && opacity <= 1)).toBe(true);
          } else {
            expect(scene.markup).toContain('<path');
            expect(scene.markup).not.toMatch(/NaN|undefined|Infinity/);
          }
        }
      }
    });
  }

  it('should send sparks from both the top and the bottom of the section', () => {
    const { markup } = SCENES.sparks({ width: 1425, height: 600, slot: 0, content: () => CONTENT });
    const travel = [...markup.matchAll(/--y:(-?\d+)px/g)].map(([, y]) => Number(y));
    expect(travel.filter((y) => y > 0).length).toBe(9);
    expect(travel.filter((y) => y < 0).length).toBe(9);
    // Param antes do conteúdo, que vai de 120 a 420.
    expect(Math.max(...travel)).toBeLessThan(120);
    expect(600 + Math.min(...travel)).toBeGreaterThan(420);
  });

  it('should keep the tide below the content', () => {
    const { painter, points } = fakeCanvas();
    const { paint } = SCENES.tide({ width: 1425, height: 600, slot: 0, content: () => CONTENT });
    for (let time = 0; time < 12_000; time += 500) paint(painter, time);
    expect(points.some(([x, y]) => x > 100 && x < 700 && y < 420)).toBe(false);
    expect(points.some(([x, y]) => x > 900 && y < 420)).toBe(true);
  });

  it('should keep the tumbling triangles on the section lines', () => {
    const { painter, points } = fakeCanvas();
    const { paint } = SCENES.tumble({ width: 1425, height: 600, slot: 0, content: () => CONTENT });
    for (let time = 0; time < 12_000; time += 100) paint(painter, time);
    expect(points.every(([, y]) => (y > -1 && y < 80) || (y > 520 && y < 601))).toBe(true);
  });

  it('should bring the whale in when the page opens and show it whole in the still frame', () => {
    const { paint } = SCENES.whale({ width: 1425, height: 600, slot: 0, content: () => [] });
    const visible = (time: number) => {
      const { painter, points } = fakeCanvas();
      paint(painter, time);
      return points.filter(([x, y]) => x > 0 && x < 1425 && y > 0 && y < 600).length / points.length;
    };
    expect(visible(0)).toBeLessThan(0.7);
    expect(visible(20_000)).toBeGreaterThan(0.95);
  });

  it('should bend the image of the triangles behind the black hole around it', () => {
    const { painter, points } = fakeCanvas();
    SCENES['black-hole']({ width: 1425, height: 600, slot: 0, content: () => [] }).paint(painter, 20_000);
    const [x, y] = [1425 * 0.83, 600 * 0.48];
    // Acima do centro só há a imagem curvada: nada dentro do anel.
    expect(points.some(([px, py]) => Math.hypot(px - x, py - y) < 60 && py < y - 30)).toBe(false);
    expect(points.some(([px, py]) => Math.abs(px - x) < 40 && py < y - 90)).toBe(true);
  });

  it('should nearly hide the jellyfish behind the content', () => {
    const opacity = (content: Box[]) => {
      const { painter, opacities } = fakeCanvas();
      SCENES.jellyfish({ width: 1425, height: 600, slot: 0, content: () => content }).paint(painter, 20_000);
      return Math.max(...opacities);
    };
    expect(opacity([])).toBeGreaterThan(0.8);
    expect(opacity([[-100, -100, 1600, 800]])).toBeLessThan(0.1);
  });

  it('should pile the snow up on top of the content as time goes by', () => {
    const pile = (time: number) => {
      const { painter, points } = fakeCanvas();
      SCENES.christmas({ width: 1425, height: 600, slot: 0, content: () => CONTENT }).paint(painter, time);
      // Logo acima da borda de cima do conteúdo, que vai de 100 a 700.
      return points.filter(([x, y]) => x > 120 && x < 680 && y > 100 && y < 120).length;
    };
    expect(pile(0)).toBeGreaterThan(0);
    expect(pile(60_000)).toBeGreaterThan(pile(0) * 1.5);
  });

  it('should keep the snow off the projects, but not off the heading of their section', () => {
    // Entre os pinheiros, que ficam nas margens.
    const heading: Box = [400, 100, 1000, 160];
    const project: Box = [400, 300, 1000, 560];
    const pileOn = (slot: 0 | 1, [left, top, right]: Box) => {
      const { painter, points } = fakeCanvas();
      const content = (within?: string) => (within ? [heading] : [heading, project]);
      SCENES.christmas({ width: 1425, height: 600, slot, content }).paint(painter, 60_000);
      return points.filter(([x, y]) => x > left + 20 && x < right - 20 && y > top - 20 && y < top).length;
    };
    expect(pileOn(0, project)).toBeGreaterThan(300);
    expect(pileOn(1, project)).toBeLessThan(30); // só um ou outro floco que passa caindo
    expect(pileOn(1, heading)).toBeGreaterThan(300);
  });

  it('should draw the Christmas backdrops only with triangles', () => {
    for (const id of ['christmas', 'gift', 'sleigh'] as const) {
      for (const width of [1425, 375]) {
        const { painter, paths } = fakeCanvas();
        SCENES[id]({ width, height: 1200, slot: 1, content: () => CONTENT }).paint(painter, 20_000);
        expect(paths.length).toBeGreaterThan(0);
        expect(paths.every((count) => count === 3)).toBe(true);
      }
    }
  });

  it('should drop the little gifts on the floor of the gift backdrop', () => {
    const onFloor = (time: number) => {
      const { painter, points } = fakeCanvas();
      SCENES.gift({ width: 1425, height: 600, slot: 0, content: () => CONTENT }).paint(painter, time);
      return points.filter(([, y]) => y > 480).length;
    };
    expect(onFloor(300)).toBe(0);
    expect(onFloor(20_000)).toBeGreaterThan(200);
  });

  it('should fly the sleigh across the section, in the middle of it on the still frame', () => {
    const middle = (time: number) => {
      const { painter, points } = fakeCanvas();
      SCENES.sleigh({ width: 1425, height: 600, slot: 0, content: () => CONTENT }).paint(painter, time);
      return points.filter(([x]) => x > 450 && x < 750).length;
    };
    expect(middle(20_000)).toBeGreaterThan(middle(26_000) + 200);
  });

  it('should keep the scattered triangles away from the content', () => {
    const { markup } = SCENES.scatter({ width: 1425, height: 600, slot: 0, content: () => CONTENT });
    const points = [...markup.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map(([, x, y]) => [Number(x), Number(y)]);
    expect(points.length).toBeGreaterThan(0);
    expect(points.some(([x, y]) => x > 100 && x < 700 && y > 120 && y < 420)).toBe(false);
  });
});
