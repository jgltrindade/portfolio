import type { Paint } from './canvas-scenes';
import { Box, TURN, clamp, clearanceMap, ease, seededRandom } from './geometry';
import { Painter, Vertex } from './painter';
import { SceneContext, isCompact, seedFor } from './scene-context';

/*
 * P · Natal: um pinheiro de triângulos na margem, com pisca-pisca em espiral e estrela no topo. A neve cai
 * pela seção e se acumula aos poucos em cima dos títulos, dos textos e dos cards, e num monte no chão. Na seção
 * de projetos, só o título e a introdução juntam neve: em cima dos projetos, ela atrapalhava.
 */

const { sin, PI, sqrt } = Math;
/** Opacidade que sobra atrás do conteúdo. */
const BEHIND_CONTENT = 0.18;
/** A partir desta altura, a seção ganha um segundo pinheiro, menor, no canto oposto. */
const TALL_SECTION = 1000;
const PROJECTS_SLOT = 1;
/** Tempo até a neve acumulada chegar à altura máxima, em milissegundos. */
const SNOWFALL = 40_000;

interface Cell {
  points: Vertex[];
  x: number;
  y: number;
  level: number;
  hollow: boolean;
  /** Posição ao longo do pisca-pisca; `null` fora dele. */
  garland: number | null;
  /** Fase e ritmo das luzes que piscam sozinhas; `null` nas demais. */
  twinkle: { phase: number; rate: number } | null;
}

interface Tree {
  cells: Cell[];
  star: { x: number; y: number; radius: number };
}

/** Pinheiro em camadas, recortado de uma malha de triângulos com lado `side`, apoiado em `baseY`. */
function pine(cx: number, baseY: number, height: number, side: number, seed: number): Tree {
  const random = seededRandom(seed);
  const rowHeight = (side * sqrt(3)) / 2;
  const width = height * 0.56;
  const trunk = rowHeight * 2;
  const top = baseY - height;
  const body = height - trunk;
  const tiers = height < 300 ? 3 : 4;

  /** Meia largura da copa na altura `y`: cada camada começa estreita e abre até a base dela. */
  const halfWidth = (y: number) => {
    let widest = 0;
    for (let tier = 0; tier < tiers; tier++) {
      const from = top + (body * tier) / (tiers + 0.6);
      const to = top + (body * (tier + 1.6)) / (tiers + 0.6);
      if (y < from || y > to) continue;
      const bottom = (width / 2) * (0.42 + (0.58 * (tier + 1)) / tiers);
      const start = tier === 0 ? 0 : bottom * 0.3;
      widest = Math.max(widest, start + (bottom - start) * ((y - from) / (to - from)));
    }
    return widest;
  };

  const cells: Cell[] = [];
  const rows = Math.ceil(height / rowHeight);
  const reach = Math.ceil(width / side) + 1;
  for (let row = 0; row < rows; row++) {
    const y0 = top + row * rowHeight;
    const y = y0 + rowHeight / 2;
    const inTrunk = y > baseY - trunk;
    for (let k = -reach; k <= reach; k++) {
      const x = cx + (k * side) / 2;
      const up = (k + row) % 2 === 0;
      if (inTrunk ? Math.abs(k) > 1 : Math.abs(x - cx) + side * 0.25 > halfWidth(y)) continue;
      const points: Vertex[] = up
        ? [
            [x, y0],
            [x + side / 2, y0 + rowHeight],
            [x - side / 2, y0 + rowHeight],
          ]
        : [
            [x - side / 2, y0],
            [x + side / 2, y0],
            [x, y0 + rowHeight],
          ];
      // O pisca-pisca dá voltas na árvore: faixas inclinadas que descem da esquerda para a direita.
      const band = (y - top - (x - cx) * 0.45) / (side * 3.6);
      const onGarland = !inTrunk && Math.abs(band - Math.round(band)) < 0.17;
      const twinkles = !inTrunk && !onGarland && random() < 0.1;
      cells.push({
        points,
        x,
        y,
        level: inTrunk ? 0 : random() * 0.3,
        hollow: !inTrunk && !onGarland && !twinkles && random() < 0.09,
        garland: onGarland ? x * 0.4 + y : null,
        twinkle: twinkles ? { phase: random() * TURN, rate: 380 + random() * 700 } : null,
      });
    }
  }
  return { cells, star: { x: cx, y: top - side * 0.35, radius: side * 0.95 } };
}

interface Ledge {
  x: number;
  top: number;
  room: number;
}

/**
 * Trechos expostos da borda de cima de `resting`: sem outra área (`boxes`) logo acima. Cada um vira um montinho
 * de neve.
 */
function ledges(resting: readonly Box[], boxes: readonly Box[], minLength: number, step: number): Ledge[][] {
  const runs: Ledge[][] = [];
  for (const [left, top, right] of resting) {
    if (right - left < minLength || top < 24) continue;
    let run: Ledge[] = [];
    for (let x = left + step / 2; x <= right - step / 2; x += step) {
      const covered = boxes.some(
        (other) => other[0] <= x && other[2] >= x && other[1] < top - 2 && other[3] > top - 14,
      );
      if (!covered) {
        // Espaço livre acima: a neve não cresce por cima do que está logo acima.
        const above = boxes.filter((other) => other[0] <= x && other[2] >= x && other[3] <= top - 2);
        run.push({ x, top, room: top - Math.max(0, ...above.map((other) => other[3])) });
      }
      if ((covered || x + step > right - step / 2) && run.length) {
        if (run.length * step >= minLength) runs.push(run);
        run = [];
      }
    }
  }
  return runs;
}

export function christmas(context: SceneContext): Paint {
  const { width, height, slot, content } = context;
  const boxes = content();
  const resting = slot === PROJECTS_SLOT ? content('app-section-heading') : boxes;
  const compact = isCompact(context);
  const free = clearanceMap(width, height, boxes);
  const shine = (x: number, y: number) => BEHIND_CONTENT + (1 - BEHIND_CONTENT) * free(x, y);
  const random = seededRandom(seedFor(slot) + 9);

  // Chão de neve: a árvore fica em cima dele.
  const bank = compact ? 14 : 24;
  const treeHeight = compact ? Math.min(240, height * 0.32) : Math.min(620, height * 0.78);
  const side = compact ? 12 : 20;
  const rightSide = slot !== 1;
  const inset = treeHeight * 0.28 + (compact ? 6 : 14);
  const trees = [pine(rightSide ? width - inset : inset, height - bank * 0.6, treeHeight, side, seedFor(slot))];
  if (height > TALL_SECTION) {
    const small = treeHeight * 0.62;
    const smallInset = small * 0.28 + (compact ? 6 : 14);
    trees.push(pine(rightSide ? smallInset : width - smallInset, height - bank * 0.6, small, side * 0.85, seedFor(slot) + 3));
  }

  // Flocos: caem balançando e girando; atrás do conteúdo quase somem.
  const fall = height + 40;
  const flakes = Array.from(
    { length: Math.min(compact ? 70 : 200, Math.round((width * height) / (compact ? 6500 : 9500))) },
    (_, index) => ({
      x: random() * width,
      start: random() * fall,
      speed: (compact ? 14 : 18) + random() * 26,
      sway: 6 + random() * 18,
      swayRate: 1400 + random() * 2200,
      spin: (random() < 0.5 ? -1 : 1) * (0.4 + random()),
      size: (compact ? 2.2 : 3) + random() * (compact ? 2.6 : 4),
      phase: random() * TURN,
      index,
    }),
  );

  // Neve acumulada: montinhos nas bordas de cima do conteúdo e um monte no chão.
  const step = compact ? 4 : 5;
  const crumb = compact ? 2.3 : 3;
  const piles = ledges(resting, boxes, compact ? 90 : 120, step).map((run) => {
    const peak = Math.min(compact ? 14 : 22, 5 + run.length * step * 0.04);
    const phase = random() * TURN;
    return run.map(({ x, top, room }, i) => {
      const along = (i + 0.5) / run.length;
      // Pontas arredondadas, ondulações largas e um topo irregular, como neve de verdade.
      const drift = 0.55 + 0.25 * sin(x / 37 + phase) + 0.2 * sin(x / 13 + phase * 2);
      const height = peak * sin(PI * along) ** 0.45 * drift * (0.85 + random() * 0.3);
      return { x, top, height: Math.min(height, room * 0.7) };
    });
  });
  const floor = Array.from({ length: Math.ceil(width / step) + 1 }, (_, i) => {
    const x = i * step;
    return { x, top: height, height: bank * (0.7 + 0.18 * sin(x / 53) + 0.12 * sin(x / 19 + 1)) };
  });

  const paintPile = (
    painter: Painter,
    pile: readonly { x: number; top: number; height: number }[],
    grown: number,
    opacity: number,
  ) => {
    pile.forEach(({ x, top, height: full }, column) => {
      const depth = full * grown;
      for (let row = 0; row * crumb * 1.3 < depth; row++) {
        const y = top - 1 - row * crumb * 1.3 - crumb * 0.5;
        const index = column * 3 + row * 5;
        painter.triangle(x + (row % 2 ? step / 2 : 0), y, crumb, index % 2 ? PI / 2 : -PI / 2, index % 2 ? 0 : 1, opacity);
      }
    });
  };

  return (painter, time) => {
    const grown = 0.35 + 0.65 * ease(clamp(time / SNOWFALL));

    for (const { cells, star } of trees) {
      for (const cell of cells) {
        const seen = shine(cell.x, cell.y);
        if (cell.garland !== null) {
          const glow = 0.5 + 0.5 * sin(time / 240 - cell.garland / 26);
          painter.fill(cell.points, 0.7 + 0.3 * glow, (0.5 + 0.5 * glow) * seen);
        } else if (cell.twinkle && sin(time / cell.twinkle.rate + cell.twinkle.phase) > 0.5) {
          painter.fill(cell.points, 1, seen);
        } else if (cell.hollow) {
          painter.line(cell.points, 0.55 * seen, 1, true);
        } else {
          painter.fill(cell.points, cell.level, 0.72 * seen);
        }
      }
      // Estrela: dois triângulos sobrepostos girando devagar.
      const pulse = 1 + 0.1 * sin(time / 700);
      const spin = time / 5000;
      for (const turn of [0, PI]) {
        const points = [0, 1, 2].map((corner): Vertex => {
          const angle = -PI / 2 + turn + spin + (corner * TURN) / 3;
          return [star.x + star.radius * pulse * Math.cos(angle), star.y + star.radius * pulse * Math.sin(angle)];
        });
        painter.fill(points, 1, 0.95 * shine(star.x, star.y));
      }
    }

    for (const flake of flakes) {
      const y = ((flake.start + (time / 1000) * flake.speed) % fall) - 20;
      const x = flake.x + sin(time / flake.swayRate + flake.phase) * flake.sway;
      painter.triangle(
        x,
        y,
        flake.size,
        (time / 1000) * flake.spin + flake.phase,
        flake.index,
        0.85 * shine(x, y),
        0.55 + 0.45 * Math.abs(sin(time / 900 + flake.phase)),
      );
    }

    for (const pile of piles) paintPile(painter, pile, grown, 0.85);
    paintPile(painter, floor, grown, 0.9);
  };
}
