import { MESH_HOVERS } from '../../models/mesh-hover.model';
import { GIANT_BACKDROPS, SECTION_BACKDROPS } from '../../models/section-backdrop.model';
import { drawBackdrops, drawMeshHover, shuffledBackdrops } from './style-draw';

const DRAWS = 3000;
const withoutNone = (options: readonly { id: string }[]) =>
  options
    .map(({ id }) => id)
    .filter((id) => id !== 'none')
    .sort();

describe('style draw', () => {
  it('should give each section its own backdrop, with at most one giant on the page', () => {
    for (let i = 0; i < DRAWS; i++) {
      const drawn = drawBackdrops();
      expect(new Set(drawn).size).toBe(3);
      expect(drawn.filter((id) => GIANT_BACKDROPS.includes(id)).length).toBeLessThanOrEqual(1);
    }
  });

  it('should be able to draw every backdrop in every section, except the empty one', () => {
    const draws = Array.from({ length: DRAWS }, () => drawBackdrops());
    for (const slot of [0, 1, 2] as const) {
      expect([...new Set(draws.map((drawn) => drawn[slot]))].sort()).toEqual(
        withoutNone(SECTION_BACKDROPS),
      );
    }
  });

  it('should keep the fixed sections and fill the others without repeats or a second giant', () => {
    for (let i = 0; i < DRAWS; i++) {
      const drawn = drawBackdrops(['whale', null, 'sparks']);
      expect([drawn[0], drawn[2]]).toEqual(['whale', 'sparks']);
      expect(['whale', 'sparks', ...GIANT_BACKDROPS, 'none']).not.toContain(drawn[1]);
    }
  });

  it('should change a random section only when a fixed one takes its backdrop', () => {
    const order = shuffledBackdrops();
    const before = drawBackdrops([null, null, null], order);
    expect(drawBackdrops([before[0], null, 'arc'], order)[1]).toBe(before[1] === 'arc' ? before[2] : before[1]);
  });

  it('should be able to draw every mesh effect, except the empty one', () => {
    const drawn = new Set(Array.from({ length: DRAWS }, drawMeshHover));
    expect([...drawn].sort()).toEqual(withoutNone(MESH_HOVERS));
  });
});
