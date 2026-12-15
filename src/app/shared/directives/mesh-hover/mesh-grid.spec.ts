import { MeshGrid } from './mesh-grid';
import { cellsAround } from './relief-effect';

describe('MeshGrid', () => {
  const grid = new MeshGrid(1425, 900);

  it('should cover the whole mesh', () => {
    const xs = grid.nodes.map(({ x }) => x);
    const ys = grid.nodes.map(({ y }) => y);
    expect(Math.min(...xs)).toBeLessThanOrEqual(0);
    expect(Math.max(...xs)).toBeGreaterThanOrEqual(1425);
    expect(Math.max(...ys)).toBeGreaterThanOrEqual(900);
  });

  it('should share the crossings of the mesh pattern', () => {
    const crossings = new Set(grid.nodes.map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`));
    for (const { vertices } of cellsAround({ x: 700, y: 400 }, 150, 1425)) {
      for (const { x, y } of vertices) expect(crossings).toContain(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
  });

  it('should link neighbors one side apart, both ways', () => {
    const node = grid.nearest({ x: 700, y: 400 });
    for (let direction = 0; direction < 6; direction++) {
      const neighbor = grid.neighbor(node, direction)!;
      expect(Math.hypot(neighbor.x - node.x, neighbor.y - node.y)).toBeCloseTo(40, 1);
      expect(grid.neighbor(neighbor, (direction + 3) % 6)).toBe(node);
    }
  });
});
