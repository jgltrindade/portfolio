import type { Paint } from './canvas-scenes';
import { TURN, clamp, clearanceMap, ease, seededRandom } from './geometry';
import { Painter, Vertex } from './painter';
import { SceneContext, isCompact } from './scene-context';

/** Fundos que ocupam a seção inteira. Passam por trás do texto, onde os triângulos quase somem. */

const { sin, cos, hypot, PI } = Math;

/* M · Baleia: atravessa a seção com o filhote, no meio do plâncton. */

/** Contorno do corpo, do focinho (0) à cauda (1): distância até a coluna, em relação ao comprimento. */
type Outline = readonly (readonly [along: number, distance: number])[];
const BACK: Outline = [
  [0, 0.004],
  [0.05, 0.052],
  [0.2, 0.092],
  [0.38, 0.108],
  [0.6, 0.082],
  [0.64, 0.094], // nadadeira dorsal
  [0.68, 0.066],
  [0.85, 0.03],
  [1, 0.012],
];
const BELLY: Outline = [
  [0, 0.012],
  [0.06, 0.06],
  [0.2, 0.112],
  [0.36, 0.118],
  [0.55, 0.078],
  [0.78, 0.034],
  [1, 0.012],
];
/** Faixas do corpo ao longo e na altura; cada quadro vira dois triângulos. */
const BODY_COLUMNS = 25;
const BODY_ROWS = 6;
const FIN_SEGMENTS = 5;
/** Lobo da cauda: [distância da ponta do corpo, ângulo]. */
const FLUKE = [
  [0, 0],
  [0.07, 0.35],
  [0.1, 1.02],
  [0.165, 0.8],
  [0.115, 0.42],
] as const;

interface Whale {
  x: number;
  y: number;
  length: number;
  tilt: number;
  phase: number;
}

function outlineAt(outline: Outline, along: number): number {
  const next = outline.findIndex(([position], i) => i > 0 && position >= along);
  const [to, from] =
    next < 0 ? [outline.at(-1)!, outline.at(-2)!] : [outline[next], outline[next - 1]];
  return from[1] + (to[1] - from[1]) * ease(clamp((along - from[0]) / (to[0] - from[0])));
}

export function whale(context: SceneContext): Paint {
  const { width, height, slot, content } = context;
  const random = seededRandom(17 + slot);
  const compact = isCompact(context);
  const free = clearanceMap(width, height, content());
  const depth = Math.min(height, compact ? 560 : 640);
  const length = compact ? 330 : Math.min(860, width * 0.58);
  const lap = compact ? 26 : 46; // segundos por travessia
  const noise = Array.from({ length: BODY_COLUMNS * BODY_ROWS * 2 }, random);
  const plankton = Array.from({ length: compact ? 34 : 110 }, () => ({
    x: random() * width,
    y: random() * Math.min(height, 900),
    speed: 5 + random() * 13,
    size: 1.6 + random() ** 2 * 5,
    index: Math.floor(random() * 12),
    phase: random() * TURN,
  }));
  const bubbles = Array.from({ length: compact ? 9 : 20 }, (_, index) => ({
    start: random(),
    size: 2 + random() * 5,
    index,
  }));

  /** Triângulo do corpo: um pouco menor que o lugar dele, para deixar a fresta; alguns são vazados. */
  const piece = (
    painter: Painter,
    points: readonly Vertex[],
    level: number,
    opacity: number,
    index = 0,
  ) => {
    const x = (points[0][0] + points[1][0] + points[2][0]) / 3;
    const y = (points[0][1] + points[1][1] + points[2][1]) / 3;
    const visibility = 0.1 + 0.9 * free(x, y);
    const shrink = (scale: number) =>
      points.map(([px, py]): Vertex => [x + (px - x) * scale, y + (py - y) * scale]);
    if (index % 13 === 7) painter.line(shrink(0.82), visibility * 0.9, 1.1, true);
    else painter.fill(shrink(0.93), level, visibility * opacity);
  };

  /** Desenha uma baleia e devolve a posição do espiráculo, de onde saem as bolhas. */
  const paintWhale = (
    painter: Painter,
    time: number,
    { x, y, length: size, tilt, phase }: Whale,
  ): Vertex => {
    // A coluna ondula cada vez mais em direção à cauda.
    const spine = (along: number): Vertex => {
      const forward = (0.5 - along) * size;
      const wave = sin(time / 1050 + phase - along * 3.1) * 0.062 * along ** 1.7 * size;
      return [
        x + forward * cos(tilt) - wave * sin(tilt),
        y + forward * sin(tilt) + wave * cos(tilt),
      ];
    };
    /** Ponto do corpo: `side` vai das costas (-1) à barriga (1). */
    const skin = (along: number, side: number): Vertex => {
      const [fromX, fromY] = spine(along);
      const [toX, toY] = spine(along + 0.01);
      const step = hypot(toX - fromX, toY - fromY) || 1;
      const offset = outlineAt(side < 0 ? BACK : BELLY, along) * size * side;
      return [fromX + ((toY - fromY) / step) * offset, fromY - ((toX - fromX) / step) * offset];
    };
    const fin = (level: number, delay: number) => {
      const beat = sin(time / 1300 + phase + delay) * 0.35;
      const [frontX, frontY] = skin(0.27, 0.62);
      const [rearX, rearY] = skin(0.37, 0.66);
      const at = (along: number, edge: number): Vertex => {
        const angle = tilt + PI * 0.64 + beat * (0.8 + along * 0.5) + along * 0.25;
        const reach = along * size * 0.23;
        const breadth = size * 0.05 * (1 - along) ** 0.7 * edge;
        return [
          (frontX + rearX) / 2 + cos(angle) * reach - sin(angle) * breadth,
          (frontY + rearY) / 2 + sin(angle) * reach + cos(angle) * breadth,
        ];
      };
      for (let i = 0; i < FIN_SEGMENTS; i++) {
        const from = i / FIN_SEGMENTS;
        const to = (i + 1) / FIN_SEGMENTS;
        piece(painter, [at(from, -1), at(from, 1), at(to, -1)], level, 0.85);
        if (to < 1) piece(painter, [at(from, 1), at(to, 1), at(to, -1)], level + 0.2, 0.85);
      }
    };

    fin(0.05, 1.2); // a de trás
    for (let column = 0; column < BODY_COLUMNS; column++) {
      const from = column / BODY_COLUMNS;
      const to = (column + 1) / BODY_COLUMNS;
      for (let row = 0; row < BODY_ROWS; row++) {
        const upper = -1 + (2 * row) / BODY_ROWS;
        const lower = upper + 2 / BODY_ROWS;
        const [a, b, c, d] = [
          skin(from, upper),
          skin(to, upper),
          skin(to, lower),
          skin(from, lower),
        ];
        const halves =
          (column + row) % 2
            ? [
                [a, b, c],
                [a, c, d],
              ]
            : [
                [a, b, d],
                [b, c, d],
              ];
        const glint = 0.5 + 0.5 * sin(time / 1500 + from * 9 - row * 0.8);
        const tone = row >= 4 && from < 0.55 ? 0.82 : 0.08 + (row / BODY_ROWS) * 0.34; // papo claro
        halves.forEach((half, i) => {
          const index = (column * BODY_ROWS + row) * 2 + i;
          piece(
            painter,
            half,
            tone + (noise[index] - 0.5) * 0.3 + glint * 0.16,
            0.62 + noise[index] * 0.22 + glint * 0.1,
            index,
          );
        });
      }
    }

    const [tailX, tailY] = spine(0.985);
    const beat = sin(time / 1050 + phase - 3.5);
    for (const side of [-1, 1]) {
      const lobe = FLUKE.map(([reach, angle]): Vertex => {
        const direction = tilt + PI - beat * 0.5 + side * angle;
        const flatten = 0.75 + 0.25 * beat * side;
        return [
          tailX + cos(direction) * reach * size,
          tailY + sin(direction) * reach * size * flatten,
        ];
      });
      piece(painter, [lobe[0], lobe[2], lobe[1]], 0.2, 0.9);
      piece(painter, [lobe[1], lobe[2], lobe[4]], 0.5, 0.9);
      piece(painter, [lobe[4], lobe[2], lobe[3]], 0.35, 0.9);
    }
    fin(0.35, 0);

    const [eyeX, eyeY] = skin(0.115, 0.2);
    painter.erase(eyeX, eyeY, size * 0.0085);
    painter.triangle(
      eyeX + size * 0.002,
      eyeY - size * 0.002,
      size * 0.004,
      0,
      0,
      0.1 + 0.9 * free(eyeX, eyeY),
    );
    return skin(0.17, -1);
  };

  return (painter, time) => {
    const seconds = time / 1000;
    for (const { x, y, speed, size, index, phase } of plankton) {
      const left = width - ((x + seconds * speed) % (width + 20));
      const top = y + sin(seconds * 0.5 + phase) * 12;
      const glow = 0.2 + 0.35 * (0.5 + 0.5 * sin(seconds * 1.2 + phase));
      painter.triangle(left, top, size, seconds * 0.4 + phase, index, glow * free(left, top));
    }

    // Entra pela esquerda quando a página abre; aos 20 s (o quadro parado) está no meio da seção.
    const progress = ((((seconds - 20) / lap + 0.447) % 1) + 1) % 1;
    const bend = progress * TURN * 1.2 + 0.6;
    const x = -length * 0.6 + progress * (width + length * 1.9);
    const y = depth * (0.5 + 0.1 * sin(bend));
    const tilt = 0.12 * cos(bend);
    paintWhale(painter, time * 1.35, {
      x: x - length * 0.62,
      y: y + length * 0.2 + sin(seconds * 0.6) * 10,
      length: length * 0.36,
      tilt: tilt * 1.3 - 0.05,
      phase: 1.4,
    });
    const [spoutX, spoutY] = paintWhale(painter, time, { x, y, length, tilt, phase: 0 });

    for (const { start, size, index } of bubbles) {
      const rise = (seconds * 0.22 + start) % 1;
      const left = spoutX - length * (0.02 + rise * 0.16) + sin(rise * 9 + index) * 9 * rise;
      const top = spoutY - rise * length * 0.26;
      const opacity = 0.75 * sin(rise * PI) * (0.1 + 0.9 * free(left, top));
      painter.triangle(left, top, size * (0.5 + rise * 0.8), index + rise * 4, index, opacity);
    }
  };
}

/* N · Buraco negro: um disco de triângulos gira em volta dele, e a imagem dos que passam por trás se curva. */

/** Achatamento do disco, visto quase de lado. */
const DISC_TILT = 0.17;

interface Orbiter {
  distance: number;
  /** Altura em relação ao plano do disco. */
  lift: number;
  size: number;
  index: number;
  spin: number;
  turn: number;
}

export function blackHole(context: SceneContext): Paint {
  const { width, height, slot, content } = context;
  const random = seededRandom(91 + slot);
  const compact = isCompact(context);
  const free = clearanceMap(width, height, content());
  const place = (): [x: number, y: number, radius: number] => {
    if (compact) return [width * 0.83, 62, 25];
    switch (slot) {
      case 0:
        return [width * 0.83, height * 0.48, 74];
      case 1:
        return [width * 0.79, 205, 74];
      case 2:
        return [width * 0.82, 170, 62];
    }
  };
  const [centerX, centerY, radius] = place();
  const reach = width * (compact ? 1.05 : 0.85);
  const slant = slot === 1 ? 0.2 : -0.24;
  const inner = radius * 1.55;

  const disc = Array.from({ length: compact ? 620 : 2100 }, () => {
    const distance = inner + (reach - inner) * random() ** 3.1; // a maioria perto da borda
    const grown = (compact ? 3 : 6.5) * (0.5 + 0.5 * Math.min(1, distance / (radius * 4)));
    return {
      distance,
      start: random() * TURN,
      speed: 0.42 * ((radius * 2) / distance) ** 1.15, // quanto mais perto, mais rápido
      lift: (random() - 0.5) * 0.05,
      size: (compact ? 1.3 : 2.1) + random() ** 2 * grown,
      index: Math.floor(random() * 12),
      spin: random() - 0.5,
      turn: random() * TURN,
    };
  });
  const ringCount = compact ? 44 : 92;
  const ring = Array.from({ length: ringCount }, (_, i) => ({
    angle: (i / ringCount) * TURN,
    size: compact ? 1.6 + random() * 1.4 : 3 + random() * 3,
    index: Math.floor(random() * 12),
  }));
  const falling = Array.from({ length: compact ? 8 : 26 }, () => ({
    start: random(),
    angle: random() * TURN,
    index: Math.floor(random() * 12),
    size: (4 + random() * 7) * (compact ? 0.5 : 1),
    speed: 0.05 + random() * 0.05,
  }));

  /** Posição na seção de um ponto do disco, já com o desvio da luz de quem passa por trás. */
  const project = (distance: number, angle: number, lift: number): Vertex => {
    const nearness = sin(angle); // negativo atrás do buraco
    let x = distance * cos(angle);
    let y = distance * (nearness * DISC_TILT + lift);
    if (nearness < 0) {
      const apparent = hypot(x, y) || 1;
      // Equação da lente gravitacional: afasta a imagem até o anel de Einstein.
      const strength = 9 * radius * radius * -nearness * clamp(2.2 - apparent / (radius * 6));
      const bent = (apparent + Math.sqrt(apparent * apparent + strength)) / 2;
      const raised = y + radius * 0.2 * nearness;
      const length = hypot(x, raised) || 1;
      x = (x / length) * bent;
      y = (raised / length) * bent;
    }
    return [centerX + x * cos(slant) - y * sin(slant), centerY + x * sin(slant) + y * cos(slant)];
  };
  const paintOrbiter = (
    painter: Painter,
    seconds: number,
    angle: number,
    orbiter: Orbiter,
    opacity: number,
  ) => {
    const { distance, lift, size, index, spin, turn } = orbiter;
    const [x, y] = project(distance, angle, lift);
    if (x < -20 || x > width + 20 || y < -20 || y > height + 20) return;
    const closeness = 0.25 + 0.75 * clamp(1.5 - distance / (reach * 0.75));
    const approach = 0.72 + 0.28 * cos(angle + 0.6); // brilha mais o lado que vem em nossa direção
    painter.triangle(
      x,
      y,
      size * (1 + sin(angle) * 0.18),
      angle * 2 + turn + seconds * spin,
      index,
      opacity * closeness * approach * (0.06 + 0.94 * free(x, y)),
      0.75,
    );
  };

  return (painter, time) => {
    const seconds = time / 1000;
    const inFront: [angle: number, orbiter: Orbiter][] = [];
    for (const orbiter of disc) {
      const angle = orbiter.start + seconds * orbiter.speed;
      if (sin(angle) > 0) inFront.push([angle, orbiter]);
      else paintOrbiter(painter, seconds, angle, orbiter, 0.92);
    }

    painter.erase(centerX, centerY, radius * 1.25, 0.56);
    for (const { angle: start, size, index } of ring) {
      const angle = start + seconds * 0.5;
      const x = centerX + cos(angle) * radius * 1.16;
      const y = centerY + sin(angle) * radius * 1.16;
      const glow = 0.65 + 0.35 * sin(angle * 3 + seconds * 2);
      painter.triangle(x, y, size, angle + PI / 2, index, glow * (0.1 + 0.9 * free(x, y)));
    }
    for (const [angle, orbiter] of inFront) paintOrbiter(painter, seconds, angle, orbiter, 0.95);

    // De vez em quando, um triângulo maior é engolido em espiral.
    for (const { start, angle, index, size, speed } of falling) {
      const fall = (start + seconds * speed) % 1;
      const distance = radius * 1.1 + reach * 0.6 * (1 - fall) ** 1.6;
      const orbiter = {
        distance,
        lift: 0,
        size: size * (1 - fall * 0.75),
        index,
        spin: 1.4,
        turn: angle,
      };
      paintOrbiter(painter, seconds, angle + 9 * fall ** 2.2, orbiter, Math.sqrt(sin(fall * PI)));
    }
  };
}
