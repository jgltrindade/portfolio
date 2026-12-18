import { MESH_HOVERS } from '../../models/mesh-hover.model';
import { GIANT_BACKDROPS, SECTION_BACKDROPS } from '../../models/section-backdrop.model';
import { christmasSlot, drawBackdrops, drawMeshHover, shuffledBackdrops } from './style-draw';

const DRAWS = 3000;
/** Datas dentro e fora de dezembro. */
const DECEMBER = new Date(2026, 11, 18);
const NOVEMBER = new Date(2026, 10, 30);
const JANUARY = new Date(2027, 0, 1);
/** Sorteio comum, sem o Natal. */
const drawOutOfSeason = (fixed?: Parameters<typeof drawBackdrops>[0]) => drawBackdrops(fixed, shuffledBackdrops(), null);
const withoutNone = (options: readonly { id: string }[]) =>
  options
    .map(({ id }) => id)
    .filter((id) => id !== 'none')
    .sort();

describe('style draw', () => {
  it('should give each section its own backdrop, with at most one giant on the page', () => {
    for (let i = 0; i < DRAWS; i++) {
      const drawn = drawBackdrops(undefined, shuffledBackdrops(), christmasSlot(DECEMBER));
      expect(new Set(drawn).size).toBe(3);
      expect(drawn.filter((id) => GIANT_BACKDROPS.includes(id)).length).toBeLessThanOrEqual(1);
    }
  });

  it('should be able to draw every backdrop in every section, except the empty one', () => {
    const draws = Array.from({ length: DRAWS }, () => drawBackdrops(undefined, shuffledBackdrops(), christmasSlot(DECEMBER)));
    for (const slot of [0, 1, 2] as const) {
      expect([...new Set(draws.map((drawn) => drawn[slot]))].sort()).toEqual(
        withoutNone(SECTION_BACKDROPS),
      );
    }
  });

  it('should keep the fixed sections and fill the others without repeats or a second giant', () => {
    for (let i = 0; i < DRAWS; i++) {
      const drawn = drawOutOfSeason(['whale', null, 'sparks']);
      expect([drawn[0], drawn[2]]).toEqual(['whale', 'sparks']);
      expect(['whale', 'sparks', ...GIANT_BACKDROPS, 'none']).not.toContain(drawn[1]);
    }
  });

  it('should change a random section only when a fixed one takes its backdrop', () => {
    const order = shuffledBackdrops();
    const before = drawBackdrops([null, null, null], order, null);
    expect(drawBackdrops([before[0], null, 'arc'], order, null)[1]).toBe(before[1] === 'arc' ? before[2] : before[1]);
  });

  it('should always put Christmas in one section in December, and never draw it in other months', () => {
    for (let i = 0; i < DRAWS; i++) {
      const december = drawBackdrops(undefined, shuffledBackdrops(), christmasSlot(DECEMBER));
      expect(december.filter((id) => id === 'christmas').length).toBe(1);
      for (const month of [NOVEMBER, JANUARY]) {
        expect(drawBackdrops(undefined, shuffledBackdrops(), christmasSlot(month))).not.toContain('christmas');
      }
    }
  });

  it('should fit Christmas around the fixed sections, and show it out of season only when chosen', () => {
    expect(drawBackdrops(['arc', null, 'sparks'], shuffledBackdrops(), 0)[1]).toBe('christmas');
    expect(drawBackdrops(['arc', 'tide', 'sparks'], shuffledBackdrops(), 1)).not.toContain('christmas');
    expect(drawBackdrops([null, 'christmas', null], shuffledBackdrops(), 0).filter((id) => id === 'christmas').length).toBe(1);
    expect(drawOutOfSeason(['christmas', null, null])[0]).toBe('christmas');
  });

  it('should be able to draw every mesh effect, except the empty one', () => {
    const drawn = new Set(Array.from({ length: DRAWS }, drawMeshHover));
    expect([...drawn].sort()).toEqual(withoutNone(MESH_HOVERS));
  });
});
