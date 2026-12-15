import { SECTION_BACKDROPS } from '../../../models/section-backdrop.model';
import { Box } from './geometry';
import { SCENES } from './scenes';

const CONTENT: Box[] = [[100, 120, 700, 420]];

describe('section backdrop scenes', () => {
  for (const { id } of SECTION_BACKDROPS) {
    if (id === 'none') continue;

    it(`should draw "${id}" in every section, on desktop and mobile`, () => {
      for (const slot of [0, 1, 2] as const) {
        for (const width of [1425, 375]) {
          const { markup } = SCENES[id]({ width, height: 600, slot, content: () => CONTENT });
          expect(markup).toContain('<path');
          expect(markup).not.toMatch(/NaN|undefined|Infinity/);
        }
      }
    });
  }

  it('should keep the scattered triangles away from the content', () => {
    const { markup } = SCENES.scatter({ width: 1425, height: 600, slot: 0, content: () => CONTENT });
    const points = [...markup.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map(([, x, y]) => [Number(x), Number(y)]);
    expect(points.length).toBeGreaterThan(0);
    expect(points.some(([x, y]) => x > 100 && x < 700 && y > 120 && y < 420)).toBe(false);
  });
});
