import { cellsAround } from './relief-effect';

describe('cellsAround', () => {
  const point = { x: 700, y: 300 };
  const cells = cellsAround(point, 150, 1425);

  it('should return each nearby mesh triangle once', () => {
    expect(cells.length).toBeGreaterThan(80);
    expect(new Set(cells.map(({ key }) => key)).size).toBe(cells.length);
    expect(cells.every(({ center }) => Math.hypot(center.x - point.x, center.y - point.y) <= 150)).toBe(true);
  });

  it('should link each wall to the triangle that shares that side', () => {
    const byKey = new Map(cells.map((cell) => [cell.key, cell]));
    const round = ({ x, y }: { x: number; y: number }) => `${Math.round(x)},${Math.round(y)}`;
    for (const { vertices, walls } of cells) {
      for (const { from, to, neighbor } of walls) {
        const shared = byKey.get(neighbor)?.vertices.map(round);
        if (shared) expect(shared).toEqual(expect.arrayContaining([round(vertices[from]), round(vertices[to])]));
      }
    }
  });

  it('should match the mesh pattern, centered horizontally', () => {
    for (const { vertices } of cells) {
      for (const { x, y } of vertices) {
        const row = Math.round(y / 34.64);
        const column = (x - (1425 - 40) / 2) / 20;
        expect(y).toBeCloseTo(row * 34.64);
        expect(Math.abs(column + row) % 2).toBe(0);
      }
    }
  });
});
