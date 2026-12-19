import { MESH_HOVERS } from '../../models/mesh-hover.model';
import { CHRISTMAS_BACKDROPS, GIANT_BACKDROPS, SECTION_BACKDROPS, isChristmasBackdrop } from '../../models/section-backdrop.model';
import { drawBackdrops, drawChristmas, drawMeshHover, shuffledBackdrops } from './style-draw';

const DRAWS = 3000;
/** Datas dentro e fora de dezembro. */
const DECEMBER = new Date(2026, 11, 18);
const NOVEMBER = new Date(2026, 10, 30);
const JANUARY = new Date(2027, 0, 1);
/** Sorteio comum, sem o Natal. */
const christmasCount = (drawn: readonly string[]) => drawn.filter((id) => isChristmasBackdrop(id as never)).length;
const drawOutOfSeason = (fixed?: Parameters<typeof drawBackdrops>[0]) => drawBackdrops(fixed, shuffledBackdrops(), null);
const withoutNone = (options: readonly { id: string }[]) =>
  options
    .map(({ id }) => id)
    .filter((id) => id !== 'none')
    .sort();

describe('style draw', () => {
  it('should give each section its own backdrop, with at most one giant on the page', () => {
    for (let i = 0; i < DRAWS; i++) {
      const drawn = drawBackdrops(undefined, shuffledBackdrops(), drawChristmas(DECEMBER));
      expect(new Set(drawn).size).toBe(3);
      expect(drawn.filter((id) => GIANT_BACKDROPS.includes(id)).length).toBeLessThanOrEqual(1);
    }
  });

  it('should be able to draw every backdrop in every section, except the empty one', () => {
    const draws = Array.from({ length: DRAWS }, () => drawBackdrops(undefined, shuffledBackdrops(), drawChristmas(DECEMBER)));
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

  it('should always put one Christmas backdrop, drawn among the three, in December, and none in other months', () => {
    const drawnInDecember = new Set<string>();
    for (let i = 0; i < DRAWS; i++) {
      const december = drawBackdrops(undefined, shuffledBackdrops(), drawChristmas(DECEMBER));
      expect(christmasCount(december)).toBe(1);
      december.filter((id) => isChristmasBackdrop(id)).forEach((id) => drawnInDecember.add(id));
      for (const month of [NOVEMBER, JANUARY]) {
        expect(christmasCount(drawBackdrops(undefined, shuffledBackdrops(), drawChristmas(month)))).toBe(0);
      }
    }
    expect([...drawnInDecember].sort()).toEqual([...CHRISTMAS_BACKDROPS].sort());
  });

  it('should fit Christmas around the fixed sections, and show it out of season only when chosen', () => {
    const gift = { slot: 0, variant: 'gift' } as const;
    expect(drawBackdrops(['arc', null, 'sparks'], shuffledBackdrops(), gift)[1]).toBe('gift');
    expect(christmasCount(drawBackdrops(['arc', 'tide', 'sparks'], shuffledBackdrops(), gift))).toBe(0);
    expect(drawBackdrops([null, 'baubles', null], shuffledBackdrops(), gift)).toEqual([
      expect.not.stringMatching(/^(christmas|gift|baubles)$/),
      'baubles',
      expect.not.stringMatching(/^(christmas|gift|baubles)$/),
    ]);
    expect(drawOutOfSeason(['christmas', null, null])[0]).toBe('christmas');
    expect(christmasCount(drawOutOfSeason(['gift', null, null]))).toBe(1);
  });

  it('should be able to draw every mesh effect, except the empty one', () => {
    const drawn = new Set(Array.from({ length: DRAWS }, drawMeshHover));
    expect([...drawn].sort()).toEqual(withoutNone(MESH_HOVERS));
  });
});
