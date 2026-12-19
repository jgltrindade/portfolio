import type { Paint } from './canvas-scenes';
import { Box, TURN, clamp, clearanceMap, ease, seededRandom } from './geometry';
import { Painter, Vertex } from './painter';
import { SceneContext, isCompact, seedFor } from './scene-context';

/*
 * Os outros dois fundos de Natal, além do pinheiro de `christmas-scene.ts`:
 * Q · Presente: a seção vira um embrulho, com fita, laço de origami e papel estampado.
 * R · Enfeites: bolas espelhadas penduradas no alto, girando e refletindo a luz.
 */

const { sin, cos, PI, sqrt, abs, min, max, exp } = Math;
/** Opacidade que sobra atrás do conteúdo. */
const BEHIND_CONTENT = 0.16;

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

/** Duração do laço surgindo, atraso e duração da fita se desenrolando, em milissegundos. */
const BOW_POP = 900;
const UNROLL_FROM = 450;
const UNROLL = 2600;
/** Intervalo entre dois brilhos que correm pela fita, do laço para as pontas. */
const SHEEN_EVERY = 5200;

interface RibbonCell {
  points: Vertex[];
  /** Distância do laço até a célula, ao longo da fita. */
  distance: number;
  level: number;
  x: number;
  y: number;
}

interface RibbonArm {
  cells: RibbonCell[];
  length: number;
}

/** Um braço da fita saindo do laço: duas faixas de triângulos, a de dentro mais clara, como uma dobra. */
function ribbonArm(knot: Vertex, direction: Vertex, length: number, width: number): RibbonArm {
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
      const [x, y] = at(u, (near + far) / 2);
      cells.push({
        points: [at(u - side / 2, base), at(u + side / 2, base), at(u, tip)],
        distance: u,
        level: k ? 0.82 : 0.42 + (i % 3) * 0.07,
        x,
        y,
      });
    }
  }
  return { cells, length };
}

/** Uma alça do laço: um leque de triângulos saindo do nó, como papel dobrado. */
function bowLoop(knot: Vertex, angle: number, length: number, girth: number): { points: Vertex[]; level: number }[] {
  const direction: Vertex = [cos(angle), sin(angle)];
  const normal: Vertex = [-direction[1], direction[0]];
  const center = along(knot, direction, length / 2);
  const point = (phi: number): Vertex =>
    along(along(center, direction, (length / 2) * cos(phi)), normal, (girth / 2) * sin(phi));
  const facets = 11;
  return Array.from({ length: facets - 2 }, (_, j) => {
    const from = point(PI + (TURN * (j + 1)) / facets);
    const to = point(PI + (TURN * (j + 2)) / facets);
    // Mais claras em cima, mais escuras embaixo, e alternadas para marcar as dobras.
    const lift = clamp(0.5 - ((from[1] + to[1]) / 2 - center[1]) / girth);
    return { points: [knot, from, to], level: 0.3 + 0.55 * lift + (j % 2) * 0.12 };
  });
}

/** Uma ponta solta do laço, com o corte em V no fim. */
function bowTail(knot: Vertex, angle: number, length: number, width: number): { points: Vertex[]; level: number }[] {
  const direction: Vertex = [cos(angle), sin(angle)];
  const normal: Vertex = [-direction[1], direction[0]];
  const end = along(knot, direction, length);
  const a = along(knot, normal, width / 2);
  const b = along(knot, normal, -width / 2);
  const c = along(end, normal, -width / 2);
  const d = along(end, normal, width / 2);
  const notch = along(end, direction, -width * 0.6);
  return [
    { points: [a, b, c], level: 0.45 },
    { points: [a, c, notch], level: 0.62 },
    { points: [a, notch, d], level: 0.5 },
  ];
}

export function gift(context: SceneContext): Paint {
  const { width, height, slot, content } = context;
  const boxes = content();
  const compact = isCompact(context);
  const free = clearanceMap(width, height, boxes);
  const shine = (x: number, y: number) => BEHIND_CONTENT + (1 - BEHIND_CONTENT) * free(x, y);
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
    ribbonArm(knot, [0, -1], knotY + band, band),
    ribbonArm(knot, [0, 1], height - knotY + band, band),
    ribbonArm(knot, [-outward, 0], (rightSide ? knotX : width - knotX) + band, band),
    ribbonArm(knot, [outward, 0], (rightSide ? width - knotX : knotX) + band, band),
  ];
  const longest = max(...arms.map((arm) => arm.length));

  // Papel de presente: triângulos miúdos em losango, só onde não há conteúdo.
  const spacing = compact ? 40 : 58;
  const paper: { x: number; y: number; angle: number; index: number; opacity: number }[] = [];
  for (let row = 0; row * spacing * 0.87 < height + spacing; row++) {
    for (let column = 0; column * spacing < width + spacing; column++) {
      const x = column * spacing + (row % 2 ? spacing / 2 : 0);
      const y = row * spacing * 0.87;
      const opacity = 0.26 * free(x, y);
      if (opacity < 0.03) continue;
      paper.push({ x, y, angle: (row + column) % 2 ? PI / 2 : -PI / 2, index: row * 7 + column, opacity });
    }
  }

  const loopLength = compact ? 38 : 72;
  const tailLength = loopLength * 1.15;
  const phase = random() * TURN;

  const fillAll = (painter: Painter, shapes: { points: Vertex[]; level: number }[], opacity: number) => {
    for (const { points, level } of shapes) painter.fill(points, level, opacity);
  };

  return (painter, time) => {
    const paperIn = ease(clamp(time / 1500));
    for (const dot of paper) {
      painter.triangle(dot.x, dot.y, compact ? 2.4 : 3.4, dot.angle, dot.index, dot.opacity * paperIn);
    }

    // A fita sai do laço e se desenrola até as bordas; depois, de tempos em tempos, um brilho corre por ela.
    const unrolled = ease(clamp((time - UNROLL_FROM) / UNROLL));
    const settled = time - UNROLL_FROM - UNROLL;
    const sheen = settled > 0 ? ((settled / SHEEN_EVERY) % 1) * (longest + 500) - 250 : -1e6;
    for (const arm of arms) {
      const shown = arm.length * unrolled;
      if (shown < 1) continue;
      for (const cell of arm.cells) {
        if (cell.distance > shown) continue;
        const glow = exp(-(((cell.distance - sheen) / 90) ** 2));
        painter.fill(cell.points, min(1, cell.level + 0.35 * glow), (0.78 + 0.22 * glow) * shine(cell.x, cell.y));
      }
    }

    // O laço surge com um pulo e depois respira; as pontas balançam de leve.
    const pop = overshoot(time / BOW_POP);
    if (pop <= 0.02) return;
    const breath = 1 + 0.04 * sin(time / 900 + phase);
    for (const turn of [-1, 1]) {
      const sway = 0.06 * sin(time / 800 + turn + phase);
      fillAll(painter, bowTail(knot, PI / 2 - turn * 0.5 + sway, tailLength * pop, band * 0.85), 0.95);
    }
    for (const turn of [-1, 1]) {
      const angle = turn > 0 ? -0.42 : PI + 0.42;
      fillAll(painter, bowLoop(knot, angle, loopLength * pop * breath, loopLength * 0.62 * pop * breath), 0.95);
    }
    painter.triangle(knot[0], knot[1], band * 0.5 * pop, PI / 2, 0, 1, 1.4);
    painter.triangle(knot[0], knot[1], band * 0.5 * pop, -PI / 2, 0, 1, 1.4);
  };
}

/* R · Enfeites */

/** Faixas de latitude e gomos de longitude de cada bola: cada quadradinho é um espelho. */
const BANDS = 6;
const SEGMENTS = 10;
/** Luz vindo de cima, da esquerda e da frente. */
const LIGHT = (() => {
  const [x, y, z] = [-0.45, -0.55, 0.7];
  const length = Math.hypot(x, y, z);
  return [x / length, y / length, z / length] as const;
})();
/** Tempo de queda de cada bola até o fim do fio, em milissegundos. */
const DROP = 1400;

interface Bauble {
  x: number;
  length: number;
  radius: number;
  /** Bolas em gota: a metade de baixo se alonga e afina. */
  drop: boolean;
  spin: number;
  swing: number;
  rate: number;
  phase: number;
  delay: number;
}

/** Até onde o fio pode descer em `x` sem a bola encostar no conteúdo. */
function reachAt(boxes: readonly Box[], x: number, radius: number, gap: number, limit: number): number {
  let reach = limit;
  for (const [left, top, right] of boxes) {
    if (x > left - radius - gap && x < right + radius + gap) reach = min(reach, top - radius * 1.6 - gap);
  }
  return reach;
}

/** Ponto da bola, em relação ao centro, para a latitude (de -π/2 em cima a π/2 embaixo) e a longitude dadas. */
function surface(lat: number, lon: number, radius: number, drop: boolean): Vertex {
  const lower = drop && lat > 0;
  const across = radius * cos(lat) * (lower ? 1 - 0.4 * sin(lat) : 1);
  return [across * sin(lon), radius * sin(lat) * (lower ? 1.6 : 1)];
}

export function baubles(context: SceneContext): Paint {
  const { width, height, slot, content } = context;
  const boxes = content();
  const compact = isCompact(context);
  const free = clearanceMap(width, height, boxes);
  const shine = (x: number, y: number) => BEHIND_CONTENT + (1 - BEHIND_CONTENT) * free(x, y);
  const random = seededRandom(seedFor(slot) + 33);

  // Pendura as bolas onde há espaço: nas margens, com fios longos, e acima do conteúdo, com fios curtos.
  const target = compact ? 6 : min(11, Math.round(width / 130));
  const limit = compact ? height * 0.55 : min(height - 60, max(380, height * 0.8));
  const gap = compact ? 8 : 22;
  const columns = Array.from({ length: Math.floor((width - 24) / 6) }, (_, i) => 12 + i * 6);
  for (let i = columns.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [columns[i], columns[j]] = [columns[j], columns[i]];
  }
  const hung: Bauble[] = [];
  const hang = (x: number, radius: number, length: number) =>
    hung.push({
      x,
      length,
      radius,
      drop: random() < 0.3,
      spin: (random() < 0.5 ? -1 : 1) * (0.18 + random() * 0.3),
      swing: 0.03 + random() * 0.04,
      rate: 1100 + random() * 900,
      phase: random() * TURN,
      delay: hung.length * 70 + random() * 500,
    });
  // Duas bolas só ficam na mesma coluna em alturas bem diferentes; os fios passam por trás das bolas.
  const crowded = (x: number, radius: number, length: number) =>
    hung.some(
      (other) =>
        abs(other.x - x) < radius + other.radius + gap &&
        abs(other.length - length) < (radius + other.radius) * 1.8 + gap,
    );
  // Primeiro as de fio longo, que descem pelas margens (mais numerosas nas seções altas); depois as curtas.
  const longFrom = compact ? 160 : 220;
  const passes = [
    { count: compact ? 1 : Math.round(limit / 260), long: true },
    { count: target, long: false },
  ];
  for (const pass of passes) {
    const goal = hung.length + pass.count;
    for (const x of columns) {
      if (hung.length >= goal) break;
      const radius = compact ? 10 + random() * 6 : 15 + random() * 14;
      const shortest = pass.long ? longFrom * 0.6 : radius + 14;
      const reach = reachAt(boxes, x, radius, gap, limit);
      if (reach < shortest || (pass.long && reach < longFrom)) continue;
      const length = shortest + (reach - shortest) * random() ** 0.8;
      if (crowded(x, radius, length)) continue;
      hang(x, radius, length);
    }
  }
  // No celular quase não há margem: duas bolas ficam na borda, meio para fora, e somem atrás do texto.
  if (compact && hung.length < 4) {
    for (const x of [6, width - 6]) {
      if (!hung.some((other) => abs(other.x - x) < 30)) hang(x, 12 + random() * 4, height * (0.18 + random() * 0.3));
    }
  }

  return (painter, time) => {
    // Primeiro todos os fios, para que passem por trás das bolas.
    const shown = hung.flatMap((bauble) => {
      const { radius } = bauble;
      const fallen = overshoot((time - bauble.delay) / DROP);
      const length = -radius * 2 + (bauble.length + radius * 2) * fallen;
      if (length < -radius * 1.5) return [];
      const tilt = bauble.swing * sin(time / bauble.rate + bauble.phase);
      const [x, y] = [bauble.x + length * sin(tilt), length * cos(tilt)];
      const rotate = ([dx, dy]: Vertex): Vertex => [
        x + dx * cos(tilt) - dy * sin(tilt),
        y + dx * sin(tilt) + dy * cos(tilt),
      ];
      // O fio é um triângulo finíssimo, com a ponta no gancho.
      const [tx, ty] = rotate([0, -radius * 1.3]);
      if (ty > 0) painter.fill([[bauble.x, 0], [tx - 0.8, ty], [tx + 0.8, ty]], 1, 0.45 * shine(bauble.x, ty / 2));
      return [{ bauble, rotate, seen: shine(x, y) }];
    });

    for (const { bauble, rotate, seen } of shown) {
      const { radius, drop } = bauble;
      // Tampinha.
      const cap = radius * 0.26;
      painter.fill([rotate([0, -radius * 1.3]), rotate([cap, -radius * 0.88]), rotate([-cap, -radius * 0.88])], 0.55, 0.9 * seen);

      // Espelhos: cada gomo, dividido em dois triângulos, reflete conforme está virado para a luz; o mais brilhante cintila.
      const turn = (time / 1000) * bauble.spin + bauble.phase;
      let glint: Vertex | null = null;
      let brightest = 0.93;
      for (let band = 0; band < BANDS; band++) {
        const lat0 = -PI / 2 + (PI * band) / BANDS;
        const lat1 = lat0 + PI / BANDS;
        const lat = (lat0 + lat1) / 2;
        for (let segment = 0; segment < SEGMENTS; segment++) {
          const lon0 = turn + (TURN * segment) / SEGMENTS;
          const lon1 = lon0 + TURN / SEGMENTS;
          const lon = (lon0 + lon1) / 2;
          const facing = cos(lat) * cos(lon);
          if (facing <= 0.02) continue;
          const normal = [cos(lat) * sin(lon), sin(lat), facing];
          const light = max(0, normal[0] * LIGHT[0] + normal[1] * LIGHT[1] + normal[2] * LIGHT[2]);
          const [a, b, c, d] = [
            surface(lat0, lon0, radius, drop),
            surface(lat0, lon1, radius, drop),
            surface(lat1, lon1, radius, drop),
            surface(lat1, lon0, radius, drop),
          ].map(rotate);
          const level = (0.08 + 0.92 * light ** 1.6) * ((band + segment) % 2 ? 0.84 : 1);
          const opacity = (0.5 + 0.45 * light) * seen;
          // Nos polos, o gomo já é um triângulo.
          if (band > 0) painter.fill([a, b, c], level, opacity);
          if (band < BANDS - 1) painter.fill([a, c, d], level * 0.88, opacity);
          if (light > brightest) {
            brightest = light;
            glint = rotate(surface(lat, lon, radius, drop));
          }
        }
      }
      if (glint) {
        const size = radius * 0.5 * (0.55 + 0.45 * sin(time / 260 + bauble.phase));
        const [gx, gy] = glint;
        for (const turn of [-PI / 2, PI / 2]) {
          const corners = [0, 1, 2].map((corner): Vertex => {
            const angle = turn + time / 1400 + (corner * TURN) / 3;
            return [gx + size * cos(angle), gy + size * sin(angle)];
          });
          painter.fill(corners, 1, seen);
        }
      }
    }
  };
}
