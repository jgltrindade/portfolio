import { Point } from './mesh-effect';

/** Geometria de --mesh-pattern (styles.scss): lado dos triângulos e altura de cada fileira. */
export const SIDE = 40;
export const ROW = 34.64;

export interface MeshNode extends Point {
  row: number;
  column: number;
  /** Deslocamento em relação ao lugar de origem, em px. */
  dx: number;
  dy: number;
  /** Velocidade do deslocamento (só em efeitos elásticos). */
  vx: number;
  vy: number;
  /** Intensidade da cor de destaque nas linhas próximas, de 0 a 1. */
  heat: number;
}

/** Deslocamentos [fileira, coluna] dos 6 vizinhos, em sentido horário a partir da direita. */
const neighborSteps = (odd: number): [number, number][] => [
  [0, 1],
  [1, odd],
  [1, odd - 1],
  [0, -1],
  [-1, odd - 1],
  [-1, odd],
];

/** Os cruzamentos da malha de uma seção, alinhados com o desenho do CSS. */
export class MeshGrid {
  readonly nodes: MeshNode[] = [];
  readonly triangles: [MeshNode, MeshNode, MeshNode][] = [];
  private readonly columns: number;
  private readonly rows: number;

  constructor(
    readonly width: number,
    readonly height: number,
  ) {
    const center = (width - SIDE) / 2; // a malha é centralizada na horizontal
    const left = center - Math.ceil(center / SIDE + 1) * SIDE;
    this.columns = Math.ceil((width - left) / SIDE) + 2;
    this.rows = Math.ceil(height / ROW) + 2;

    for (let row = 0; row < this.rows; row++) {
      for (let column = 0; column < this.columns; column++) {
        const x = left + column * SIDE + (row % 2) * (SIDE / 2);
        this.nodes.push({ row, column, x, y: row * ROW, dx: 0, dy: 0, vx: 0, vy: 0, heat: 0 });
      }
    }
    for (const node of this.nodes) {
      const [right, downRight, downLeft] = [0, 1, 2].map((direction) => this.neighbor(node, direction));
      if (right && downRight) this.triangles.push([node, right, downRight]);
      if (downRight && downLeft) this.triangles.push([node, downRight, downLeft]);
    }
  }

  /** Cruzamento vizinho em uma das 6 direções (0 = direita, em sentido horário). */
  neighbor({ row, column }: MeshNode, direction: number): MeshNode | undefined {
    const [rows, columns] = neighborSteps(row % 2)[direction];
    const nextRow = row + rows;
    const nextColumn = column + columns;
    if (nextRow < 0 || nextColumn < 0 || nextRow >= this.rows || nextColumn >= this.columns) return undefined;
    return this.nodes[nextRow * this.columns + nextColumn];
  }

  nearest({ x, y }: Point): MeshNode {
    const distance = (node: MeshNode) => (node.x - x) ** 2 + (node.y - y) ** 2;
    return this.nodes.reduce((best, node) => (distance(node) < distance(best) ? node : best));
  }
}
