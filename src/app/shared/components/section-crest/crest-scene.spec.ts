import type { Painter, Vertex } from '../section-backdrop/painter';
import { createCrest } from './crest-scene';

/** Pincel de mentira que conta os triângulos do fundo e guarda as opacidades da cor de destaque. */
function fakePainter() {
  const ground: (readonly Vertex[])[] = [];
  const opacities: number[] = [];
  const points: Vertex[] = [];
  const painter = {
    ground: (shape: readonly Vertex[]) => ground.push(shape),
    fill: (shape: readonly Vertex[], _level: number, opacity: number) => {
      points.push(...shape);
      opacities.push(opacity);
    },
    line: (shape: readonly Vertex[], opacity: number) => {
      points.push(...shape);
      opacities.push(opacity);
    },
    triangle: (
      x: number,
      y: number,
      _radius: number,
      _angle: number,
      _index: number,
      opacity: number,
    ) => {
      points.push([x, y]);
      opacities.push(opacity);
    },
  };
  return { painter: painter as unknown as Painter, ground, opacities, points };
}

const paintAt = (width: number, seed: number, progress: number) => {
  const crest = createCrest(width, seed);
  const fake = fakePainter();
  crest.paint(fake.painter, progress);
  return { ...fake, height: crest.height };
};

describe('section crest', () => {
  it('should start flat and grow with the scroll', () => {
    for (let seed = 1; seed <= 6; seed++) {
      for (const width of [1425, 375]) {
        const [none, early, full] = [0, 0.2, 1].map(
          (progress) => paintAt(width, seed, progress).ground.length,
        );
        expect(none).toBe(0);
        expect(early).toBeGreaterThan(0);
        expect(full).toBeGreaterThan(early);
      }
    }
  });

  it('should stay within the canvas height with valid values', () => {
    for (let seed = 1; seed <= 6; seed++) {
      const { points, opacities, height } = paintAt(1425, seed, 1);
      expect(points.flat().every(Number.isFinite)).toBe(true);
      expect(points.every(([, y]) => y >= 0 && y <= height)).toBe(true);
      expect(opacities.every((opacity) => opacity > 0 && opacity <= 1)).toBe(true);
    }
  });

  it('should cool down once complete, keeping only some triangles lit', () => {
    const { ground, opacities } = paintAt(1425, 1, 1);
    expect(opacities.filter((opacity) => opacity > 0.9).length).toBeLessThan(ground.length / 4);
  });

  it('should be lower when it grows into its own section, so it stays above the title', () => {
    for (let seed = 1; seed <= 6; seed++) {
      expect(createCrest(1425, seed, true).height).toBeLessThan(createCrest(1425, seed).height);
      expect(createCrest(375, seed, true).height).toBe(createCrest(375, seed).height);
    }
  });
});
