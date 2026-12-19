import type { Paint } from './canvas-scenes';
import { TURN, clamp, clearanceMap, ease, seededRandom } from './geometry';
import { Painter, Vertex } from './painter';
import { SceneContext, isCompact, seedFor } from './scene-context';

/*
 * Os outros dois fundos de Natal, além do pinheiro de `christmas-scene.ts`. Como na baleia e nas
 * águas-vivas, cada figura é uma malha de triângulos com uma fresta entre eles, tons que variam um
 * pouco e alguns triângulos vazados.
 * Q · Presente: a seção vira um embrulho, com fita, laço e presentinhos caindo no chão.
 * R · Trenó: as renas puxam o trenó do Papai Noel pela seção, deixando um rastro de pó de estrela.
 */

const { sin, cos, PI, sqrt, atan, hypot, min, max, exp, floor } = Math;
/** O que sobra das figuras atrás do conteúdo. */
const BEHIND_CONTENT = 0.12;

type Triangle = readonly [Vertex, Vertex, Vertex];

interface Piece {
  points: Triangle;
  level: number;
  index: number;
}

/** Desenha uma peça um pouco menor que o lugar dela, deixando a fresta; uma em cada 13 é vazada. */
function drawPiece(
  painter: Painter,
  seen: (x: number, y: number) => number,
  points: readonly Vertex[],
  level: number,
  opacity: number,
  index: number,
): void {
  const x = (points[0][0] + points[1][0] + points[2][0]) / 3;
  const y = (points[0][1] + points[1][1] + points[2][1]) / 3;
  const visibility = seen(x, y) * opacity;
  if (visibility < 0.02) return;
  const shrink = (scale: number) => points.map(([px, py]): Vertex => [x + (px - x) * scale, y + (py - y) * scale]);
  if (index % 13 === 7) painter.line(shrink(0.8), visibility * 0.9, 1, true);
  else painter.fill(shrink(0.9), level, visibility);
}

/** Divide um quadrilátero em dois triângulos, alternando a diagonal. */
const halves = (a: Vertex, b: Vertex, c: Vertex, d: Vertex, odd: boolean): Triangle[] =>
  odd
    ? [
        [a, b, c],
        [a, c, d],
      ]
    : [
        [a, b, d],
        [b, c, d],
      ];

/** Faixa de triângulos ao longo de um caminho, com `lanes` faixas na largura. */
function strip(path: readonly Vertex[], width: number, lanes = 1): { points: Triangle; along: number; lane: number }[] {
  const normals = path.map((_, i) => {
    const [ax, ay] = path[max(0, i - 1)];
    const [bx, by] = path[min(path.length - 1, i + 1)];
    const length = hypot(bx - ax, by - ay) || 1;
    return [-(by - ay) / length, (bx - ax) / length] as const;
  });
  const at = (i: number, v: number): Vertex => [
    path[i][0] + normals[i][0] * v * width,
    path[i][1] + normals[i][1] * v * width,
  ];
  const result: { points: Triangle; along: number; lane: number }[] = [];
  for (let i = 0; i < path.length - 1; i++) {
    for (let lane = 0; lane < lanes; lane++) {
      const near = -0.5 + lane / lanes;
      const far = near + 1 / lanes;
      for (const points of halves(at(i, near), at(i + 1, near), at(i + 1, far), at(i, far), (i + lane) % 2 === 1)) {
        result.push({ points, along: (i + 0.5) / (path.length - 1), lane });
      }
    }
  }
  return result;
}

/** Malha entre duas bordas, de `from` a `to` no eixo x: colunas ao longo e fileiras na altura. */
function mesh(
  from: number,
  to: number,
  top: (x: number) => number,
  bottom: (x: number) => number,
  columns: number,
  rows: number,
): { points: Triangle; row: number; column: number }[] {
  const at = (column: number, row: number): Vertex => {
    const x = from + ((to - from) * column) / columns;
    return [x, top(x) + ((bottom(x) - top(x)) * row) / rows];
  };
  const result: { points: Triangle; row: number; column: number }[] = [];
  for (let column = 0; column < columns; column++) {
    for (let row = 0; row < rows; row++) {
      const corners = halves(
        at(column, row),
        at(column + 1, row),
        at(column + 1, row + 1),
        at(column, row + 1),
        (column + row) % 2 === 1,
      );
      for (const points of corners) result.push({ points, row, column });
    }
  }
  return result;
}

/** Oval de semieixos `rx` e `ry`; as pontas não chegam a zero, para não virar fiapo. */
function oval(cx: number, cy: number, rx: number, ry: number, columns: number, rows: number) {
  const half = (x: number) => ry * max(0.3, sqrt(max(0, 1 - ((x - cx) / rx) ** 2)));
  return mesh(cx - rx, cx + rx, (x) => cy - half(x), (x) => cy + half(x), columns, rows);
}

/** Vai de 0 a 1 passando um pouco do ponto e voltando, como uma mola. */
function overshoot(value: number): number {
  const back = 1.7;
  const t = clamp(value) - 1;
  return 1 + (back + 1) * t ** 3 + back * t ** 2;
}

const along = (from: Vertex, direction: Vertex, distance: number): Vertex => [
  from[0] + direction[0] * distance,
  from[1] + direction[1] * distance,
];

/* Q · Presente */

/** Laço surgindo, fita se desenrolando e brilho correndo pela fita, em milissegundos. */
const BOW_POP = 900;
const UNROLL_FROM = 450;
const UNROLL = 2600;
const SHEEN_EVERY = 5200;
/** Presentinhos: quando começa a chuva deles, intervalo entre um e outro, queda e altura de onde caem. */
const GIFTS_FROM = 1300;
const GIFT_GAP = 170;
const FALL = 620;
const FALL_FROM = 240;
/**
 * De tempos em tempos, a tampa de um presentinho pula e solta triângulos. Começando aos 4 s, o quadro
 * parado (20 s) cai entre duas tampas, com todas fechadas.
 */
const POP_FROM = 4000;
const POP_EVERY = 3600;
const POP_LENGTH = 1400;

interface RibbonCell {
  points: Triangle;
  /** Distância do laço até a célula, ao longo da fita. */
  distance: number;
  level: number;
  index: number;
}

/** Um braço da fita saindo do laço: duas faixas de triângulos equiláteros, a de dentro mais clara. */
function ribbonArm(
  knot: Vertex,
  direction: Vertex,
  length: number,
  width: number,
  random: () => number,
  first: number,
): RibbonCell[] {
  const normal: Vertex = [-direction[1], direction[0]];
  const lane = width / 2;
  const side = (lane * 2) / sqrt(3);
  const at = (u: number, v: number): Vertex => [
    knot[0] + direction[0] * u + normal[0] * v,
    knot[1] + direction[1] * u + normal[1] * v,
  ];
  const cells: RibbonCell[] = [];
  for (const k of [0, 1]) {
    const near = -lane + k * lane;
    const far = near + lane;
    for (let i = 0; (i * side) / 2 < length + side; i++) {
      const u = (i * side) / 2;
      const [base, tip] = (i + k) % 2 === 0 ? [near, far] : [far, near];
      cells.push({
        points: [at(u - side / 2, base), at(u + side / 2, base), at(u, tip)],
        distance: u,
        level: (k ? 0.78 : 0.45) + (random() - 0.5) * 0.24,
        index: first + cells.length,
      });
    }
  }
  return cells;
}

/** Uma alça do laço: uma fita dobrada em volta de um oval, saindo do nó e voltando a ele. */
function bowLoop(knot: Vertex, angle: number, length: number, girth: number, band: number) {
  const direction: Vertex = [cos(angle), sin(angle)];
  const normal: Vertex = [-direction[1], direction[0]];
  const center = along(knot, direction, length / 2);
  const path = Array.from({ length: 15 }, (_, i): Vertex => {
    const phi = PI + (TURN * i) / 14;
    return along(along(center, direction, (length / 2) * cos(phi)), normal, (girth / 2) * sin(phi));
  });
  return strip(path, band, 2);
}

/** Uma ponta solta do laço, levemente curva, com o corte em V no fim. */
function bowTail(knot: Vertex, angle: number, length: number, width: number, curl: number): Triangle[] {
  const path = Array.from({ length: 5 }, (_, i): Vertex => {
    const turn = angle + curl * (i / 4) ** 2;
    return along(knot, [cos(turn), sin(turn)], (length * i) / 4);
  });
  const body = strip(path.slice(0, 4), width).map(({ points }) => points);
  const [px, py] = path[3];
  const [ex, ey] = path[4];
  const step = hypot(ex - px, ey - py) || 1;
  const direction: Vertex = [(ex - px) / step, (ey - py) / step];
  const normal: Vertex = [-direction[1], direction[0]];
  const [pl, pr, el, er] = [
    along(path[3], normal, width / 2),
    along(path[3], normal, -width / 2),
    along(path[4], normal, width / 2),
    along(path[4], normal, -width / 2),
  ];
  const notch = along(path[4], direction, -width * 0.55);
  return [...body, [pl, el, notch], [pl, notch, pr], [pr, notch, er]];
}

interface Present {
  /** Centro da base e chão em que ela pousa. */
  x: number;
  bottom: number;
  width: number;
  tilt: number;
  drop: number;
  /** Peças em coordenadas do presente: origem no centro da base, y para cima negativo. */
  body: Piece[];
  lid: Piece[];
  /** Altura da caixa, sem a tampa e o laço. */
  height: number;
  covered: boolean;
}

/** Um presentinho: caixa em malha, tampa um pouco mais larga, fita em cruz e um laço de triângulos. */
function wrapGift(
  width: number,
  height: number,
  cell: number,
  paper: number,
  ribbon: number,
  random: () => number,
  first: number,
): Pick<Present, 'body' | 'lid'> & { lidHeight: number; bowHeight: number } {
  const columns = Math.round(width / cell) | 1; // ímpar: a fita fica na coluna do meio
  const rows = max(2, Math.round(height / cell));
  const middle = (columns - 1) / 2;
  const across = floor(rows / 2);
  let index = first;
  const tone = (onRibbon: boolean, lift = 0) =>
    onRibbon ? ribbon + (random() - 0.5) * 0.14 : paper + lift + (random() - 0.5) * 0.2;

  const body = mesh(-width / 2, width / 2, () => -height, () => 0, columns, rows).map(({ points, row, column }) => ({
    points,
    level: tone(column === middle || row === across),
    index: index++,
  }));

  const lidHeight = cell * 0.9;
  const overhang = cell * 0.35;
  const lid = mesh(-width / 2 - overhang, width / 2 + overhang, () => -height - lidHeight, () => -height, columns, 1).map(
    ({ points, column }) => ({ points, level: tone(column === middle, 0.1), index: index++ }),
  );

  // Laço: duas alças (cada uma em dois triângulos), um nó e duas pontas caindo sobre a tampa.
  const top = -height - lidHeight;
  const reach = min(width * 0.34, cell * 2.6);
  const rise = reach * 0.72;
  const knot: Vertex = [0, top - rise * 0.25];
  for (const side of [-1, 1]) {
    const outer: Vertex = [side * reach, top - rise];
    const lower: Vertex = [side * reach * 0.92, top - rise * 0.08];
    const bend: Vertex = [(outer[0] + lower[0]) / 2 + side * reach * 0.12, (outer[1] + lower[1]) / 2];
    lid.push({ points: [knot, outer, bend], level: ribbon, index: index++ });
    lid.push({ points: [knot, bend, lower], level: ribbon - 0.18, index: index++ });
    lid.push({
      points: [knot, [side * reach * 0.55, top + lidHeight * 0.95], [side * reach * 0.2, top + lidHeight * 0.95]],
      level: ribbon - 0.08,
      index: index++,
    });
  }
  lid.push({
    points: [
      [-cell * 0.45, knot[1] - cell * 0.35],
      [cell * 0.45, knot[1] - cell * 0.35],
      [0, knot[1] + cell * 0.4],
    ],
    level: min(1, ribbon + 0.15),
    index: 1,
  });
  return { body, lid, lidHeight, bowHeight: rise };
}

export function gift(context: SceneContext): Paint {
  const { width, height, slot, content } = context;
  const boxes = content();
  const compact = isCompact(context);
  const free = clearanceMap(width, height, boxes);
  const seen = (x: number, y: number) => BEHIND_CONTENT + (1 - BEHIND_CONTENT) * free(x, y);
  const random = seededRandom(seedFor(slot) + 21);

  // A fita vertical corre pela margem; a horizontal passa acima do primeiro conteúdo. O laço fica no cruzamento.
  const band = compact ? 16 : 30;
  const rightSide = slot !== 1;
  const contentLeft = min(width, ...boxes.map((box) => box[0]));
  const contentRight = max(0, ...boxes.map((box) => box[2]));
  const margin = rightSide ? width - contentRight : contentLeft;
  // No celular, a fita fica rente à borda, no respiro da página, para não passar por cima do texto.
  const inset = compact ? band / 2 + 2 : max(band * 2, min(margin * 0.5, 150));
  const knotX = rightSide ? width - inset : inset;
  const firstTop = min(height, ...boxes.map((box) => box[1]));
  const knotY = compact ? max(36, min(64, firstTop * 0.5)) : max(48, min(110, firstTop * 0.5));
  const knot: Vertex = [knotX, knotY];
  const outward = rightSide ? 1 : -1;
  const arms = [
    { direction: [0, -1] as Vertex, length: knotY + band },
    { direction: [0, 1] as Vertex, length: height - knotY + band },
    { direction: [-outward, 0] as Vertex, length: (rightSide ? knotX : width - knotX) + band },
    { direction: [outward, 0] as Vertex, length: (rightSide ? width - knotX : knotX) + band },
  ].map(({ direction, length }, i) => ({ length, cells: ribbonArm(knot, direction, length, band, random, i * 1000) }));
  const longest = max(...arms.map((arm) => arm.length));
  const loopLength = compact ? 40 : 76;
  const phase = random() * TURN;

  // Presentinhos: uma pilha no canto oposto ao laço e alguns soltos pelo chão. Cada um pousa no que já
  // está embaixo dele, como numa pilha de verdade.
  const cell = compact ? 5 : 8;
  const step = 4;
  const skyline = new Float32Array(floor(width / step) + 2).fill(height);
  const span = (left: number, w: number) => ({
    from: max(0, floor(left / step)),
    to: min(skyline.length - 1, Math.ceil((left + w) / step)),
  });
  const restOn = (left: number, w: number) => {
    const { from, to } = span(left, w);
    let y = height;
    for (let i = from; i <= to; i++) y = min(y, skyline[i]);
    return y;
  };
  const presents: Present[] = [];
  const paperTones = [0.12, 0.38, 0.62, 0.86];
  const place = (left: number, w: number, h: number, tilt: number, drop: number) => {
    const paper = paperTones[floor(random() * paperTones.length)];
    const ribbon = paper < 0.5 ? 0.95 : 0.08;
    const bottom = restOn(left, w);
    const wrapped = wrapGift(w, h, cell, paper, ribbon, random, presents.length * 97);
    const { from, to } = span(left, w);
    const top = bottom - h - wrapped.lidHeight - wrapped.bowHeight * 0.45;
    for (let i = from; i <= to; i++) skyline[i] = min(skyline[i], top);
    presents.push({ x: left + w / 2, bottom, width: w, tilt, drop, ...wrapped, height: h, covered: false });
  };

  const pileWidth = compact ? 150 : 310;
  const pileLeft = rightSide ? 8 : width - 8 - pileWidth;
  const pileCount = compact ? 5 : 8;
  // A pilha não sobe além disto, para não invadir o texto.
  const pileHeight = compact ? 64 : 150;
  for (let k = 0; k < pileCount; k++) {
    const shrink = 1 - (0.4 * k) / pileCount;
    const w = cell * (compact ? 6 + random() * 4 : 6 + random() * 5) * shrink;
    const h = w * (0.55 + random() * 0.5);
    // Entre alguns lugares possíveis, fica com o mais baixo: a pilha cresce em pirâmide, não em torre.
    let left = pileLeft;
    let lowest = -Infinity;
    for (let tries = 0; tries < 14; tries++) {
      const option = pileLeft + random() * (pileWidth - w);
      const rest = restOn(option, w) + random() * cell; // um pouco de acaso desempata
      if (rest > lowest) {
        lowest = rest;
        left = option;
      }
    }
    if (lowest - h < height - pileHeight) continue;
    place(left, w, h, (random() - 0.5) * 0.12, GIFTS_FROM + k * GIFT_GAP);
  }
  const loose = compact ? 2 : max(2, Math.round(width / 380));
  for (let k = 0, attempt = 0; k < loose && attempt < 60; attempt++) {
    const w = cell * (compact ? 4 + random() * 3 : 4 + random() * 4);
    const left = random() * (width - w - 16) + 8;
    const clearOfPile = left + w < pileLeft - 24 || left > pileLeft + pileWidth + 24;
    const clearOfRibbon = left > knotX + band || left + w < knotX - band;
    const clearOfOthers = presents.every((other) => Math.abs(other.x - (left + w / 2)) > (other.width + w) / 2 + 30);
    if (!clearOfPile || !clearOfRibbon || !clearOfOthers) continue;
    place(left, w, w * (0.6 + random() * 0.4), (random() - 0.5) * 0.08, GIFTS_FROM + (pileCount + k) * GIFT_GAP + 80);
    k++;
  }
  // Só os de cima abrem a tampa: nos de baixo, ela ficaria escondida.
  for (const [i, present] of presents.entries()) {
    present.covered = presents.some(
      (other, j) =>
        j > i &&
        Math.abs(other.x - present.x) < (other.width + present.width) * 0.4 &&
        other.bottom <= present.bottom - present.height + 2,
    );
  }
  const openers = presents.filter((present) => !present.covered);
  for (let i = openers.length - 1; i > 0; i--) {
    const j = floor(random() * (i + 1));
    [openers[i], openers[j]] = [openers[j], openers[i]];
  }
  const burst = Array.from({ length: compact ? 7 : 10 }, () => ({
    spread: (random() - 0.5) * 2,
    rise: 1.4 + random() * 1.2,
    size: (compact ? 1.8 : 2.6) + random() * (compact ? 1.6 : 2.6),
    spin: (random() - 0.5) * 10,
  }));

  const paintPresent = (painter: Painter, present: Present, time: number, open: number) => {
    const t = (time - present.drop) / FALL;
    if (t < 0) return;
    const fall = t < 1 ? -FALL_FROM * (1 - t * t) : t < 1.45 ? -6 * sin((PI * (t - 1)) / 0.45) : 0;
    const fade = clamp(t * 4);
    const [c, s] = [cos(present.tilt), sin(present.tilt)];
    const toScreen = ([lx, ly]: Vertex): Vertex => [present.x + lx * c - ly * s, present.bottom + fall + lx * s + ly * c];
    for (const piece of present.body) {
      drawPiece(painter, seen, piece.points.map(toScreen), piece.level, 0.9 * fade, piece.index);
    }
    // A tampa pula, girando um pouco, e volta.
    const lift = present.height * 0.55 * sin(PI * open);
    const lidTurn = 0.22 * sin(PI * open) * (present.x > width / 2 ? -1 : 1);
    const pivot = -present.height;
    const [lc, ls] = [cos(lidTurn), sin(lidTurn)];
    const lidPoint = ([lx, ly]: Vertex): Vertex => {
      const dy = ly - pivot;
      return toScreen([lx * lc - dy * ls, pivot - lift + lx * ls + dy * lc]);
    };
    for (const piece of present.lid) {
      drawPiece(painter, seen, piece.points.map(lidPoint), piece.level, 0.95 * fade, piece.index);
    }
    if (open > 0) {
      const [ox, oy] = toScreen([0, -present.height]);
      const reach = compact ? 40 : 70;
      burst.forEach((bit, j) => {
        const x = ox + bit.spread * reach * open;
        const y = oy - (bit.rise * open - 1.6 * open * open) * reach;
        painter.triangle(x, y, bit.size, bit.spin * open + j, j, (1 - open) ** 0.6 * seen(x, y));
      });
    }
  };

  return (painter, time) => {
    // A fita sai do laço e se desenrola até as bordas; depois, de tempos em tempos, um brilho corre por ela.
    const unrolled = ease(clamp((time - UNROLL_FROM) / UNROLL));
    const settled = time - UNROLL_FROM - UNROLL;
    const sheen = settled > 0 ? ((settled / SHEEN_EVERY) % 1) * (longest + 500) - 250 : -1e6;
    for (const arm of arms) {
      const shown = arm.length * unrolled;
      for (const cell of arm.cells) {
        if (cell.distance > shown) continue;
        const glow = exp(-(((cell.distance - sheen) / 90) ** 2));
        drawPiece(painter, seen, cell.points, min(1, cell.level + 0.35 * glow), 0.8 + 0.2 * glow, cell.index);
      }
    }

    // O laço surge com um pulo e depois respira; as pontas balançam de leve.
    const pop = overshoot(time / BOW_POP);
    if (pop > 0.02) {
      const breath = 1 + 0.04 * sin(time / 900 + phase);
      const size = loopLength * pop * breath;
      let index = 5000;
      for (const turn of [-1, 1]) {
        const sway = 0.06 * sin(time / 800 + turn + phase);
        for (const points of bowTail(knot, PI / 2 - turn * 0.5 + sway, size * 1.1, band * 0.75, turn * 0.25)) {
          drawPiece(painter, seen, points, 0.55 + (index % 3) * 0.08, 0.95, index++);
        }
      }
      for (const turn of [-1, 1]) {
        const angle = turn > 0 ? -0.42 : PI + 0.42;
        for (const { points, lane } of bowLoop(knot, angle, size, size * 0.62, band * 0.6)) {
          drawPiece(painter, seen, points, lane ? 0.82 : 0.5, 0.95, index++);
        }
      }
      const knotSize = band * 0.42 * pop;
      for (let corner = 0; corner < 4; corner++) {
        const from = (corner * TURN) / 4 + PI / 4;
        const to = from + TURN / 4;
        drawPiece(
          painter,
          seen,
          [knot, along(knot, [cos(from), sin(from)], knotSize), along(knot, [cos(to), sin(to)], knotSize)],
          0.9 - corner * 0.1,
          1,
          corner,
        );
      }
    }

    // Presentinhos caindo no chão; depois, um de cada vez abre a tampa e solta triângulos.
    const popping = time - POP_FROM;
    const turn = popping > 0 && openers.length ? openers[floor(popping / POP_EVERY) % openers.length] : null;
    const open = turn ? (popping % POP_EVERY) / POP_LENGTH : 1;
    for (const present of presents) paintPresent(painter, present, time, present === turn && open < 1 ? open : 0);
  };
}

/* R · Trenó */

/** Velocidade do trenó, em pixels por segundo. */
const SLEIGH_SPEED = 120;
const SLEIGH_SPEED_COMPACT = 70;
/** A partir desta altura, a seção é alta e o trenó cresce mais. */
const TALL_SECTION = 1000;
/** Momento do quadro parado (movimento reduzido): o trenó está no meio da seção. */
const STILL = 20_000;

/** Uma rena voltada para a direita, em pixels a partir do centro do corpo; `shade` escurece as de trás. */
function reindeer(size: number, time: number, phase: number, shade: number, noise: readonly number[], first: number) {
  const pieces: Piece[] = [];
  const p = (x: number, y: number): Vertex => [x * size, y * size];
  let index = first;
  const add = (points: Triangle, level: number) =>
    pieces.push({ points, level: level - shade + (noise[index % noise.length] - 0.5) * 0.18, index: index++ });

  // Pernas: duas peças cada, as da frente dobradas e as de trás esticadas, como num galope no ar.
  const gallop = time / 170 + phase;
  const leg = (hipX: number, upper: number, lower: number) => {
    const hip = p(hipX, 0.1);
    const knee = along(hip, [cos(upper), sin(upper)], size * 0.24);
    const hoof = along(knee, [cos(lower), sin(lower)], size * 0.22);
    const across: Vertex = [-sin(upper) * size * 0.05, cos(upper) * size * 0.05];
    add([along(hip, across, 1), along(hip, across, -1), knee], 0.34);
    const thin: Vertex = [-sin(lower) * size * 0.03, cos(lower) * size * 0.03];
    add([along(knee, thin, 1), along(knee, thin, -1), hoof], 0.22);
  };
  for (const [hipX, delay] of [
    [0.3, 0],
    [0.22, 0.7],
  ]) {
    const upper = PI / 2 - 0.6 + 0.35 * sin(gallop + delay);
    leg(hipX, upper, upper + 1.5 + 0.3 * sin(gallop + delay + 0.8));
  }
  for (const [hipX, delay] of [
    [-0.3, 0.3],
    [-0.38, 1],
  ]) {
    const upper = PI / 2 + 0.75 + 0.3 * sin(gallop + delay + PI);
    leg(hipX, upper, upper + 0.25);
  }

  // Corpo: um oval em duas fileiras, a barriga mais clara, e o rabo.
  for (const { points, row } of oval(-0.03 * size, 0, 0.46 * size, 0.16 * size, 5, 2)) add(points, row ? 0.55 : 0.32);
  add([p(-0.46, -0.06), p(-0.6, -0.18), p(-0.5, 0.04)], 0.62);

  // Pescoço, cabeça e orelha.
  const [n1, n2, n3, n4] = [p(0.28, -0.12), p(0.42, 0.02), p(0.6, -0.32), p(0.5, -0.4)];
  add([n1, n2, n3], 0.4);
  add([n1, n3, n4], 0.3);
  const [h1, h2, h3, h4] = [p(0.48, -0.48), p(0.52, -0.3), p(0.8, -0.4), p(0.78, -0.31)];
  add([h1, h3, h2], 0.46);
  add([h2, h3, h4], 0.62);
  add([p(0.5, -0.45), p(0.36, -0.55), p(0.5, -0.4)], 0.28);

  // Galhada: duas hastes finas, cada uma com duas pontas.
  for (const [dx, level] of [
    [-0.05, 0.6],
    [0.03, 0.78],
  ]) {
    const base = p(0.53 + dx, -0.47);
    const tip = p(0.4 + dx, -0.9);
    const beam: Vertex = [size * 0.03, 0];
    add([along(base, beam, -1), along(base, beam, 1), tip], level);
    for (const [at, reach] of [
      [0.4, [0.12, -0.12]],
      [0.7, [0.1, -0.1]],
    ] as const) {
      const root: Vertex = [base[0] + (tip[0] - base[0]) * at, base[1] + (tip[1] - base[1]) * at];
      add(
        [
          [root[0], root[1] - size * 0.025],
          [root[0], root[1] + size * 0.025],
          [root[0] + reach[0] * size, root[1] + reach[1] * size],
        ],
        level,
      );
    }
  }
  return { pieces, nose: p(0.82, -0.37), neck: p(0.38, -0.12) };
}

/** O trenó com o Papai Noel e o saco de presentes, voltado para a direita, em pixels a partir do centro. */
function sleighPieces(size: number, time: number, noise: readonly number[]) {
  const pieces: Piece[] = [];
  let index = 300;
  const p = (x: number, y: number): Vertex => [x * size, y * size];
  const add = (points: Triangle, level: number) =>
    pieces.push({ points, level: level + (noise[index % noise.length] - 0.5) * 0.16, index: index++ });

  // Saco de presentes, atrás do Papai Noel.
  for (const { points } of oval(-0.42 * size, -0.42 * size, 0.17 * size, 0.2 * size, 3, 2)) add(points, 0.18);
  add([p(-0.47, -0.62), p(-0.37, -0.62), p(-0.42, -0.7)], 0.5);

  // Papai Noel: casaco, rosto, barba (vazada), gorro balançando com o pompom e o braço segurando as rédeas.
  for (const { points } of oval(-0.16 * size, -0.3 * size, 0.15 * size, 0.19 * size, 3, 2)) add(points, 0.95);
  add([p(-0.23, -0.6), p(-0.07, -0.6), p(-0.15, -0.5)], 0.6);
  pieces.push({ points: [p(-0.25, -0.53), p(-0.05, -0.53), p(-0.14, -0.36)], level: 1, index: 7 });
  const sway = 0.08 * sin(time / 450);
  const hatTip = p(-0.34 + sway, -0.86);
  add([p(-0.25, -0.62), p(-0.05, -0.62), hatTip], 0.95);
  add([p(-0.26, -0.6), p(-0.04, -0.6), p(-0.15, -0.66)], 0.3);
  const [c0, c1, c2] = [0, 1, 2].map((corner): Vertex => {
    const angle = time / 300 + (corner * TURN) / 3;
    return [hatTip[0] + size * 0.04 * cos(angle), hatTip[1] + size * 0.04 * sin(angle)];
  });
  add([c0, c1, c2], 0.2);
  const hand = p(0.14, -0.32);
  for (const { points } of strip([p(-0.08, -0.4), p(0.03, -0.35), hand], size * 0.07)) add(points, 0.88);

  // Caixa do trenó: alta atrás, baixa no meio, com a ponta da frente erguida; a borda de cima mais clara.
  const top = (x: number) => {
    const u = x / size + 0.58;
    return size * (u < 0.75 ? -0.44 + 0.42 * ease(u / 0.75) : -0.02 - 0.2 * ease((u - 0.75) / 0.25));
  };
  for (const { points, row } of mesh(-0.58 * size, 0.42 * size, top, () => 0.15 * size, 8, 3)) {
    add(points, row === 0 ? 1 : row === 1 ? 0.82 : 0.66);
  }

  // Esqui com a ponta curvada e os dois apoios.
  const runner = [p(-0.62, 0.3), p(-0.2, 0.3), p(0.2, 0.3), p(0.48, 0.3), p(0.6, 0.26), p(0.67, 0.17), p(0.64, 0.08), p(0.56, 0.06)];
  for (const { points } of strip(runner, size * 0.045)) add(points, 0.74);
  for (const x of [-0.36, 0.18]) add([p(x - 0.025, 0.29), p(x + 0.025, 0.29), p(x, 0.14)], 0.55);
  return { pieces, hand };
}

interface TeamMember {
  /** Distância à frente do trenó, ao longo da rota. */
  ahead: number;
  /** As de trás de cada par ficam um pouco acima, menores e mais escuras. */
  far: boolean;
  /** Posição na fila, do trenó para a frente. */
  rank: number;
  lead: boolean;
}

export function sleigh(context: SceneContext): Paint {
  const { width, height, slot, content } = context;
  const boxes = content();
  const compact = isCompact(context);
  const free = clearanceMap(width, height, boxes);
  const seen = (x: number, y: number) => BEHIND_CONTENT + (1 - BEHIND_CONTENT) * free(x, y);
  const random = seededRandom(seedFor(slot) + 45);
  const leftward = slot === 1;
  const noise = Array.from({ length: 97 }, random);

  // Cresce com a largura da tela e nas seções altas, sem passar de 40% da altura da seção.
  const grow = min(
    min(1.6, max(1, width / 1100)) * (height > TALL_SECTION ? 1.35 : 1),
    height / (compact ? 260 : 420),
  );
  const deer = (compact ? 30 : 52) * grow;
  const size = (compact ? 50 : 88) * grow;
  const pairs = compact ? 1 : 2;
  const gap = deer * 1.3;

  // A rota passa pela faixa mais livre da seção: a que tem menos conteúdo atrás do trenó e das renas,
  // do gorro ao esqui. Em caso de empate, fica com a mais alta.
  const amplitude = (compact ? 12 : 22) * grow;
  const columns = Array.from({ length: 24 }, (_, i) => ((i + 0.5) / 24) * width);
  const heights = [-0.95, -0.7, -0.45, -0.2, 0.05, 0.35].map((share) => share * size);
  const highest = size * 0.95 + amplitude;
  const lowest = height - size * 0.35 - amplitude;
  let route = 0.4 * min(height, 600);
  let best = -1;
  for (let y = highest; y <= max(highest, lowest); y += 10) {
    let score = 0;
    for (const x of columns) for (const dy of heights) score += free(x, y + dy);
    if (score > best + 1) {
      best = score;
      route = y;
    }
  }
  const wavelength = (compact ? 150 : 260) * grow;
  const pathY = (u: number) => route + amplitude * sin(u / wavelength);
  const slope = (u: number) => (amplitude / wavelength) * cos(u / wavelength);

  // A fila: os pares de renas e, na ponta, a do nariz que brilha.
  const firstDeer = size * 0.75 + deer * 0.5;
  const team: TeamMember[] = [
    ...Array.from({ length: pairs }, (_, rank) => [
      { ahead: firstDeer + rank * gap, far: true, rank, lead: false },
      { ahead: firstDeer + rank * gap, far: false, rank, lead: false },
    ]).flat(),
    { ahead: firstDeer + pairs * gap, far: false, rank: pairs, lead: true },
  ];
  const frontExtent = firstDeer + pairs * gap + deer;
  const backExtent = size * 0.7 + (compact ? 140 : 260) * grow;
  const pad = 40;
  const lap = width + frontExtent + backExtent + pad * 2;
  const speed = (compact ? SLEIGH_SPEED_COMPACT : SLEIGH_SPEED) * grow;
  const startAt = (width * 0.42 + frontExtent + pad) / lap;

  const stars = Array.from({ length: compact ? 16 : 40 }, (_, index) => ({
    x: random() * width,
    y: random() * height,
    size: 1.2 + random() * (compact ? 2 : 2.8),
    phase: random() * TURN,
    rate: 500 + random() * 900,
    index,
  }));
  const spacing = (compact ? 11 : 16) * grow;
  /** Por quanto tempo o pó de estrela fica no ar, em segundos. */
  const dustLife = 2.2;

  /** Leva um ponto de uma figura ancorada em `u` ao longo da rota para a tela, já virado na direção do voo. */
  const anchor = (u: number, lift = 0) => {
    const tilt = atan(slope(u));
    const [c, s] = [cos(tilt), sin(tilt)];
    const y = pathY(u) + lift;
    return ([lx, ly]: Vertex): Vertex => {
      const x = u + lx * c - ly * s;
      return [leftward ? width - x : x, y + lx * s + ly * c];
    };
  };

  /** Rédeas: uma fileira de triângulos miúdos, caindo um pouco no meio. */
  const reins = (painter: Painter, from: Vertex, to: Vertex) => {
    const length = hypot(to[0] - from[0], to[1] - from[1]);
    const dots = max(2, floor(length / ((compact ? 5 : 7) * grow)));
    const angle = Math.atan2(to[1] - from[1], to[0] - from[0]);
    for (let i = 1; i < dots; i++) {
      const t = i / dots;
      const x = from[0] + (to[0] - from[0]) * t;
      const y = from[1] + (to[1] - from[1]) * t + sin(PI * t) * (compact ? 4 : 7) * grow;
      painter.triangle(x, y, (compact ? 1.1 : 1.6) * grow, angle, 0, 0.7 * seen(x, y));
    }
  };

  return (painter, time) => {
    for (const star of stars) {
      const twinkle = 0.5 + 0.5 * sin(time / star.rate + star.phase);
      painter.triangle(star.x, star.y, star.size, star.phase, star.index, (0.15 + 0.45 * twinkle) * free(star.x, star.y));
    }

    const progress = (((((time - STILL) / 1000) * speed) / lap + startAt) % 1 + 1) % 1;
    const u = -frontExtent - pad + progress * lap;

    // Pó de estrela: fica parado no ar por onde o trenó passou, cai devagar e se apaga.
    const tail = u - size * 0.6;
    const last = floor(tail / spacing);
    for (let j = 0; j * spacing < dustLife * speed; j++) {
      const mark = last - j;
      const age = (tail - mark * spacing) / speed;
      const fade = 1 - age / dustLife;
      if (fade <= 0) continue;
      const jitter = noise[((mark % 97) + 97) % 97] - 0.5;
      const [x, y] = anchor(mark * spacing, size * 0.2 + jitter * size * 0.5 + age * 14 * grow)([0, 0]);
      const twinkle = 0.6 + 0.4 * sin(time / 140 + mark);
      painter.triangle(
        x,
        y,
        ((compact ? 1.4 : 2.2) + fade * (compact ? 1.6 : 2.6)) * grow,
        age * 3 + mark,
        mark & 0xff,
        fade * twinkle * 0.85 * seen(x, y),
      );
    }

    // As renas sobem e descem em onda, da ponta para trás.
    const placed = team.map((member) => {
      const bob = sin(time / 260 - member.rank * 0.9) * deer * 0.07;
      const toScreen = anchor(u + member.ahead + (member.far ? deer * 0.12 : 0), bob + (member.far ? -deer * 0.16 : 0));
      const shape = reindeer(
        member.far ? deer * 0.92 : deer,
        time,
        member.rank * 0.9 + (member.far ? 0.6 : 0),
        member.far ? 0.14 : 0,
        noise,
        member.rank * 40 + (member.far ? 20 : 0),
      );
      return { member, toScreen, shape };
    });
    const paintDeer = ({ toScreen, shape }: (typeof placed)[number]) => {
      for (const piece of shape.pieces) drawPiece(painter, seen, piece.points.map(toScreen), piece.level, 0.92, piece.index);
    };
    for (const deerBehind of placed.filter(({ member }) => member.far)) paintDeer(deerBehind);

    const ride = anchor(u, sin(time / 260 + 1.4) * size * 0.03);
    const sled = sleighPieces(size, time, noise);
    for (const piece of sled.pieces) drawPiece(painter, seen, piece.points.map(ride), piece.level, 0.95, piece.index);

    // Rédeas das mãos do Papai Noel ao pescoço de cada rena da frente.
    const hand = ride(sled.hand);
    for (const { toScreen, shape, member } of placed) if (!member.far) reins(painter, hand, toScreen(shape.neck));

    for (const deerInFront of placed.filter(({ member }) => !member.far)) paintDeer(deerInFront);

    // O nariz da rena da ponta brilha: dois triângulos cruzados, pulsando.
    const lead = placed.find(({ member }) => member.lead)!;
    const [nx, ny] = lead.toScreen(lead.shape.nose);
    const glow = 0.5 + 0.5 * sin(time / 220);
    for (const turn of [0, PI]) {
      painter.triangle(nx, ny, deer * (0.06 + 0.03 * glow), time / 600 + turn, 0, (0.75 + 0.25 * glow) * seen(nx, ny));
    }
  };
}
