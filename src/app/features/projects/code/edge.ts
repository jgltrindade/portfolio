import { noise } from '../shared/circular';

/** Lado do triângulo, em pixels, e a altura dele. */
const SIDE = 24;
const HEIGHT = 21;
/** Triângulos por fileira: cobrem a beira deitada em telas de até 1024 px e a beira em pé, de 560 px. */
const HORIZONTAL_COLUMNS = 44;
const VERTICAL_COLUMNS = 25;
/** Uma fileira cheia e duas cada vez mais ralas e transparentes. */
const ROWS = [
  { skip: 0, opacity: 1 },
  { skip: 0.42, opacity: 0.8 },
  { skip: 0.72, opacity: 0.45 },
];

export interface EdgeTriangle {
  path: string;
  tone: 'surface' | 'light' | 'mid' | 'outline';
  opacity: number;
  /** Quanto o triângulo se afasta da beira quando ela se move. */
  reach: number;
}

/**
 * Triângulos em que a beira do painel de código se desfaz. Deitada (`horizontal`), a beira fica em cima do
 * painel e os triângulos sobem; em pé, fica do lado esquerdo.
 */
export function edgeTriangles(horizontal: boolean): EdgeTriangle[] {
  const triangles: EdgeTriangle[] = [];
  const columns = horizontal ? HORIZONTAL_COLUMNS : VERTICAL_COLUMNS;
  ROWS.forEach(({ skip, opacity }, row) => {
    for (let column = -1; column < columns; column++) {
      for (const up of [0, 1]) {
        const seed = noise(row * 97 + column * 7 + up * 3);
        if (seed < skip) continue;
        const x = column * SIDE + ((row % 2) * SIDE) / 2 + (up * SIDE) / 2;
        const [base, tip] = up ? [-(row + 1) * HEIGHT, -row * HEIGHT] : [-row * HEIGHT, -(row + 1) * HEIGHT];
        const points = [
          [x, base],
          [x + SIDE, base],
          [x + SIDE / 2, tip],
        ].map(([along, out]) => (horizontal ? `${along} ${out}` : `${out} ${along}`));
        const color = noise(seed * 991);
        triangles.push({
          path: `M${points.join('L')}Z`,
          tone: row && seed > 0.9 ? 'outline' : color > 0.74 ? 'mid' : color > 0.5 ? 'light' : 'surface',
          opacity,
          reach: Math.round((row * 0.5 + seed * 0.8) * 100) / 100,
        });
      }
    }
  });
  return triangles;
}
