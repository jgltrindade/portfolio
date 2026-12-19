import { TURN, clamp, ease, seededRandom } from '../section-backdrop/geometry';
import type { Painter, Vertex } from '../section-backdrop/painter';

/** Desenha a crista com o avanço da seção: 0 quando ela desponta na tela, 1 quando já tomou o lugar da anterior. */
export type PaintCrest = (painter: Painter, progress: number) => void;

export interface Crest {
  height: number;
  paint: PaintCrest;
}

const ROW_RATIO = Math.sqrt(3) / 2;
/** Espaço acima dos picos, em fileiras, para os estilhaços. */
const HEADROOM = 1.5;
/** Partes do avanço em que um triângulo cresce e, depois, esfria. */
const GROWTH = 0.2;
const COOLING = 0.3;
const COMPACT_WIDTH = 768;

interface Cell {
  x: number;
  y: number;
  points: readonly Vertex[];
  /** Momento do avanço em que começa a crescer. */
  start: number;
  /** Quanto da cor de destaque fica depois de esfriar, de 0 a 1. */
  ember: number;
  level: number;
  outlined: boolean;
}

interface Shard {
  x: number;
  y: number;
  start: number;
  size: number;
  rise: number;
  drift: number;
  turn: number;
  index: number;
}

/**
 * Crista da seção: uma serra de triângulos que cresce da linha de abertura e encobre o fim da seção anterior.
 * Os triângulos nascem na cor de destaque e esfriam até a cor do fundo; os picos soltam estilhaços.
 */
export function createCrest(width: number, seed: number, low = false): Crest {
  const random = seededRandom(211 + seed * 37);
  // Os picos cabem no espaço vazio do fim da seção (--space-section), sem cobrir o conteúdo. Com `low`
  // (a crista que desce para dentro da própria seção), ficam só duas fileiras, para não chegar ao título.
  const [side, rowCount] = width < COMPACT_WIDTH ? [24, 2] : [34, low ? 2 : 3];
  const rowHeight = side * ROW_RATIO;
  const height = Math.round(rowHeight * (rowCount + HEADROOM));
  const columns = Math.ceil(width / side) + rowCount + 2;

  // Relevo: ondas longas e curtas somadas, mais um pouco de acaso em cada coluna.
  const [longPhase, shortPhase] = [random() * TURN, random() * TURN];
  const peaks = Array.from({ length: columns }, (_, column) => {
    const along = (column * side) / Math.max(width, 700);
    const relief =
      0.5 + 0.34 * Math.sin(along * 9 + longPhase) + 0.2 * Math.sin(along * 23 + shortPhase);
    return rowCount * (relief + (random() - 0.5) * 0.5);
  });

  /** Fileiras de triângulos de pé; cada um se apoia em dois da fileira de baixo. */
  const rows: boolean[][] = [];
  for (let row = 0; row < rowCount; row++) {
    rows.push(
      peaks.map(
        (peak, column) =>
          peak > row + 0.4 && (!row || (rows[row - 1][column] && !!rows[row - 1][column + 1])),
      ),
    );
  }

  const fromLeft = seed % 2 === 1;
  const left = -side * 1.5;
  const cells: Cell[] = [];
  const shards: Shard[] = [];
  /** A serra cresce de baixo para cima e de um lado ao outro. */
  const startOf = (x: number, row: number) => {
    const across = clamp(x / width);
    return (row / rowCount) * 0.28 + (fromLeft ? across : 1 - across) * 0.22 + random() * 0.12;
  };
  const addCell = (x: number, row: number, upright: boolean, top: boolean) => {
    const base = height - row * rowHeight;
    const tip = base - rowHeight;
    const [flat, point] = upright ? [base, tip] : [tip, base];
    const start = startOf(x, row);
    const bright = random();
    cells.push({
      x,
      y: (2 * flat + point) / 3,
      points: [
        [x - side / 2, flat],
        [x + side / 2, flat],
        [x, point],
      ],
      start,
      ember: top ? 0.45 + bright * 0.5 : bright > 0.72 ? 0.12 + random() * 0.2 : 0,
      level: random(),
      outlined: random() < (top ? 0.3 : 0.12),
    });
    if (!top) return;
    for (let i = 0; i < 2; i++) {
      shards.push({
        x: x + (random() - 0.5) * side * 0.8,
        y: tip + rowHeight * 0.3,
        start: start + GROWTH * 0.7,
        size: side * (0.05 + random() ** 2 * 0.12),
        rise: rowHeight * (0.5 + random() * 1.3),
        drift: (random() - 0.5) * side * 1.4,
        turn: (random() - 0.5) * 9,
        index: Math.floor(random() * 12),
      });
    }
  };
  rows.forEach((columnsInRow, row) => {
    columnsInRow.forEach((exists, column) => {
      if (!exists) return;
      const x = left + (column + row / 2) * side;
      const covered = rows[row + 1]?.[column] || rows[row + 1]?.[column - 1];
      addCell(x, row, true, !covered);
      // De ponta-cabeça: completa o vão entre dois vizinhos quando há um apoiado em cima deles.
      if (rows[row + 1]?.[column]) addCell(x + side / 2, row, false, false);
    });
  });

  const scaled = ({ points, x, y }: Cell, scale: number) =>
    points.map(([px, py]): Vertex => [x + (px - x) * scale, y + (py - y) * scale]);

  const paint: PaintCrest = (painter, progress) => {
    for (const cell of cells) {
      const growth = ease(clamp((progress - cell.start) / GROWTH));
      if (growth <= 0) continue;
      // Um pouco maior que o lugar dele, para o fundo não deixar frestas.
      painter.ground(scaled(cell, growth * 1.04));
      const cooled = ease(clamp((progress - cell.start - GROWTH * 0.6) / COOLING));
      const heat = 1 + (cell.ember - 1) * cooled;
      if (heat < 0.02) continue;
      const shape = scaled(cell, growth * 0.9);
      if (cell.outlined) painter.line(shape, heat, 1.2, true);
      else painter.fill(shape, cell.level * 0.6 + (1 - cooled) * 0.4, heat);
    }
    for (const shard of shards) {
      const flight = clamp((progress - shard.start) / (1 - shard.start));
      if (flight <= 0) continue;
      painter.triangle(
        shard.x + shard.drift * flight,
        shard.y - shard.rise * ease(flight),
        shard.size * (1 - flight * 0.3),
        shard.turn * flight,
        shard.index,
        Math.min(1, flight * 5) * (0.95 - flight * 0.5),
      );
    }
  };
  return { height, paint };
}
