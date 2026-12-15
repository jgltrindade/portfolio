import type { Paint } from './canvas-scenes';
import { TURN, clamp, clearanceMap, ease, seededRandom } from './geometry';
import { Painter, Vertex } from './painter';
import { SceneContext, isCompact } from './scene-context';

/* O · Águas-vivas: atravessam a seção pulsando; a cada pulso soltam um anel e acendem os tentáculos. */

const { sin, cos, PI } = Math;
/** Instante, em segundos, em que a maior está na parte livre da seção: é também o do quadro parado. */
const SHOWCASE = 20;
/** Duração do pulso da maior, em segundos; as menores pulsam mais depressa. */
const PULSE = 3.4;
/** Achatamento das voltas do sino, visto um pouco de baixo. */
const ROUNDNESS = 0.26;
/** Ângulo da borda do sino, contado a partir do topo: passa um pouco da metade da esfera. */
const RIM = 1.72;
const ARMS = [-1.5, -0.5, 0.5, 1.5];

interface Species {
  /** Raio do sino em relação ao da maior. */
  scale: number;
  tentacles: number;
  /** Gomos e faixas do sino. */
  segments: number;
  bands: number;
  /** Inclinação do nado: 0 é para cima, positivo é para a direita. */
  heading: number;
  /** Segundos por travessia e em que ponto dela (0 a 1) a água-viva está em `SHOWCASE`. */
  lap: number;
  position: number;
  /** Altura na seção, do começo ao fim da travessia. */
  from: number;
  to: number;
  pulse: number;
  opacity: number;
}

/** Da mais distante à mais próxima. */
const SPECIES: readonly Species[] = [
  {
    scale: 0.3,
    tentacles: 7,
    segments: 10,
    bands: 4,
    heading: -0.5,
    lap: 88,
    position: 0.35,
    from: 0.95,
    to: 0.12,
    pulse: 0.4,
    opacity: 0.5,
  },
  {
    scale: 0.38,
    tentacles: 8,
    segments: 10,
    bands: 4,
    heading: 0.62,
    lap: 74,
    position: 0.94,
    from: 0.5,
    to: 0.16,
    pulse: 0.7,
    opacity: 0.6,
  },
  {
    scale: 0.26,
    tentacles: 6,
    segments: 9,
    bands: 4,
    heading: 0.8,
    lap: 80,
    position: 0.28,
    from: 0.35,
    to: 0.08,
    pulse: 0.1,
    opacity: 0.5,
  },
  {
    scale: 0.56,
    tentacles: 11,
    segments: 13,
    bands: 5,
    heading: 0.95,
    lap: 60,
    position: 0.12,
    from: 0.94,
    to: 0.66,
    pulse: 0.55,
    opacity: 0.8,
  },
  {
    scale: 1,
    tentacles: 18,
    segments: 18,
    bands: 7,
    heading: 1.08,
    lap: 54,
    position: 0.55,
    from: 0.5,
    to: 0.36,
    pulse: 0,
    opacity: 1,
  },
];

const mix = (from: number, to: number, amount: number): number => from + (to - from) * amount;
const wrap = (value: number): number => ((value % 1) + 1) % 1;
/** Contração do sino ao longo do pulso: fecha depressa e abre devagar. */
const contraction = (beat: number): number =>
  beat < 0.32 ? ease(beat / 0.32) : 1 - ease((beat - 0.32) / 0.68);

export function jellyfish(context: SceneContext): Paint {
  const { width, height, slot, content } = context;
  const random = seededRandom(37 + slot);
  const compact = isCompact(context);
  const free = clearanceMap(width, height, content());
  const depth = Math.min(height, compact ? 620 : 640);
  const largest = compact ? 62 : Math.min(138, width * 0.098);

  const swarm = SPECIES.slice(compact ? 1 : 0).map((species) => {
    const radius = largest * species.scale;
    return {
      ...species,
      // No celular o texto ocupa a largura toda: a maior sobe para o espaço livre acima do título.
      ...(compact && species.scale === 1 ? { position: 0.5, to: -0.16 } : {}),
      radius,
      detailed: species.scale > 0.5,
      drift: random() * TURN,
      noise: Array.from({ length: species.segments * species.bands }, random),
      strands: Array.from({ length: species.tentacles }, (_, i) => ({
        angle: ((i + 0.5 * random()) / species.tentacles) * TURN,
        length: radius * (2.9 + random() * 2),
        phase: random() * TURN,
        twist: 0.8 + random() * 0.5,
      })),
    };
  });
  const floor = Math.min(height, 900);
  const plankton = Array.from({ length: compact ? 30 : 110 }, () => ({
    x: random() * width,
    y: random() * floor,
    speed: 3 + random() * 9,
    size: 1.4 + random() ** 2 * 4,
    index: Math.floor(random() * 12),
    phase: random() * TURN,
  }));

  const isOutside = (x: number, y: number) =>
    x < -30 || x > width + 30 || y < -30 || y > height + 30;

  const paintJellyfish = (painter: Painter, seconds: number, jelly: (typeof swarm)[number]) => {
    const { radius, bands, segments, drift, noise, detailed } = jelly;
    const beat = wrap(seconds / (PULSE * (0.7 + 0.3 * jelly.scale)) + jelly.pulse);
    const squeeze = contraction(beat);
    const spin = drift + seconds * 0.07;

    // Entra e sai por inteiro, com os tentáculos; cada contração dá um impulso para a frente.
    const progress = wrap((seconds - SHOWCASE) / jelly.lap + jelly.position);
    const path = radius * -1.82 + progress * (width + radius * 7.8);
    const thrust = squeeze * radius * 0.16;
    const centerX = (jelly.heading > 0 ? path : width - path) + sin(jelly.heading) * thrust;
    const centerY =
      depth * mix(jelly.from, jelly.to, progress) +
      sin(seconds * 0.3 + drift) * radius * 0.14 -
      cos(jelly.heading) * thrust;
    const tilt = jelly.heading + sin(seconds * 0.24 + drift) * 0.1;
    const [tiltCos, tiltSin] = [cos(tilt), sin(tilt)];
    /** Leva um ponto do corpo (`across` para o lado, `back` para trás) à seção. */
    const place = (across: number, back: number): Vertex => [
      centerX + across * tiltCos - back * tiltSin,
      centerY + across * tiltSin + back * tiltCos,
    ];

    const visibility = (x: number, y: number) => jelly.opacity * (0.07 + 0.93 * free(x, y));
    /** Triângulo do corpo: um pouco menor que o lugar dele, para deixar a fresta. */
    const piece = (points: readonly Vertex[], level: number, opacity: number, outlined = false) => {
      const x = (points[0][0] + points[1][0] + points[2][0]) / 3;
      const y = (points[0][1] + points[1][1] + points[2][1]) / 3;
      if (isOutside(x, y)) return;
      const shrunk = points.map(([px, py]): Vertex => [x + (px - x) * 0.93, y + (py - y) * 0.93]);
      if (outlined) painter.line(shrunk, visibility(x, y) * 0.8, 1, true);
      else painter.fill(shrunk, level, visibility(x, y) * opacity);
    };

    /** Superfície do sino, do topo (0) à borda (`RIM`), que é a parte que mais se contrai. */
    const bell = (slope: number, angle: number): Vertex => {
      const along = slope / RIM;
      const tuck = slope > 1.5 ? 1 - (slope - 1.5) * 0.35 : 1;
      const ring = radius * sin(Math.min(slope, 1.5)) * (1 - 0.3 * squeeze * along ** 2.2) * tuck;
      const back = radius * (0.1 * squeeze * along - (0.86 + 0.16 * squeeze) * cos(slope));
      return [ring * cos(angle), back + ring * sin(angle) * ROUNDNESS];
    };
    const onBell = (slope: number, angle: number) => place(...bell(slope, angle));
    const paintBell = (front: boolean) => {
      for (let segment = 0; segment < segments; segment++) {
        const start = spin + (segment / segments) * TURN;
        const end = start + TURN / segments;
        const middle = (start + end) / 2;
        if (sin(middle) > 0 !== front) continue;
        for (let band = 0; band < bands; band++) {
          const upper = (band / bands) * RIM;
          const lower = ((band + 1) / bands) * RIM;
          const [a, b, c, d] = [
            onBell(upper, start),
            onBell(upper, end),
            onBell(lower, start),
            onBell(lower, end),
          ];
          const index = segment * bands + band;
          const grain = noise[index];
          // Um brilho desce do topo à borda a cada pulso.
          const wave = Math.max(0, 1 - Math.abs((band + 0.5) / bands - beat * 1.7) * 3.2);
          const level =
            0.34 + 0.32 * cos(middle + 0.9) + (band / bands) * 0.12 + wave * 0.4 + grain * 0.28;
          const opacity = front
            ? 0.26 + (band / bands) * 0.3 + wave * 0.3 + grain * 0.1
            : 0.2 + wave * 0.14;
          const odd = (segment + band) % 2 === 1;
          if (band) piece([a, b, odd ? c : d], level, opacity, front && index % 7 === 3); // no topo, só um
          piece([odd ? b : a, c, d], level - 0.14, opacity);
        }
        const [frillX, frillY] = bell(RIM, middle);
        const frill = radius * (0.13 + 0.05 * (0.5 + 0.5 * sin(seconds * 2 + segment * 2)));
        const tip = place(frillX * (0.97 - 0.08 * squeeze), frillY + frill);
        piece([onBell(RIM, start), onBell(RIM, end), tip], 0.9, front ? 0.8 : 0.35);
      }
    };

    /** Brilho que percorre os fios, da borda (0) à ponta (1), a cada pulso. */
    const glow = (along: number) => Math.exp(-(((beat * 1.9 - 0.25 - along) * 4.5) ** 2));
    /** Ponto de um fio que sai de `origin`: ondula cada vez mais e cede um pouco para baixo. */
    const trail = (
      [across, back]: Vertex,
      distance: number,
      length: number,
      phase: number,
      sway: number,
    ): Vertex => {
      const along = distance / length;
      const ripple = sin(distance / (radius * 0.75) - seconds * 1.5 + phase) * along ** 0.8;
      const swing = sin(distance / (radius * 1.9) - seconds * 0.6 + phase * 0.4) * along * 1.5;
      const [x, y] = place(
        across * (1 - 0.35 * along) + (ripple + swing) * sway * radius,
        back + distance * (1 - 0.06 * squeeze),
      );
      return [x, y + distance ** 2 / (radius * 34)];
    };
    const paintTentacles = (front: boolean) => {
      const step = Math.max(5.5, radius * 0.115);
      jelly.strands.forEach(({ angle, length, phase, twist }, strand) => {
        if (sin(spin + angle) > 0 !== front) return;
        const origin = bell(1.68, spin + angle);
        for (let i = 1; i < Math.floor(length / step); i++) {
          const along = (i * step) / length;
          const [x, y] = trail(origin, i * step, length, phase, 0.2);
          if (isOutside(x, y)) continue;
          const [nextX, nextY] = trail(origin, i * step + 4, length, phase, 0.2);
          const light = glow(along);
          const loose = along > 0.6 ? sin(seconds * twist + i) * along : 0; // as pontas se soltam
          painter.triangle(
            x,
            y,
            Math.max(1.5, radius * 0.044) * (1 - along * 0.55) * (1 + light * 0.8),
            Math.atan2(nextY - y, nextX - x) + loose,
            i + strand,
            visibility(x, y) * (front ? 0.85 : 0.45) * clamp(1 - along * 0.6 + light * 0.6),
          );
        }
      });
    };

    /** Braços: fitas franzidas que saem do centro do sino. */
    const paintArms = () => {
      const steps = detailed ? 22 : 13;
      ARMS.forEach((offset, arm) => {
        const length = radius * (2.5 - Math.abs(offset) * 0.3);
        const origin: Vertex = [offset * radius * 0.15, radius * -0.12];
        const phase = arm * 1.7 + drift;
        let previous: readonly [Vertex, Vertex] | undefined;
        for (let i = 0; i <= steps; i++) {
          const along = i / steps;
          const half =
            radius * 0.17 * (1 - along) ** 0.8 * (0.75 + 0.25 * sin(i * 1.9 + seconds * 1.6 + arm));
          const [x, y] = trail(origin, along * length, length, phase, 0.16);
          const [nextX, nextY] = trail(origin, along * length + 3, length, phase, 0.16);
          const angle = Math.atan2(nextY - y, nextX - x) + PI / 2;
          const left: Vertex = [x + cos(angle) * half, y + sin(angle) * half];
          const right: Vertex = [x - cos(angle) * half, y - sin(angle) * half];
          if (previous) {
            const light = glow(along * 0.8);
            const odd = i % 2 === 1;
            piece(
              [...previous, odd ? left : right],
              0.4 - along * 0.2 + light * 0.6,
              0.62 + light * 0.3,
              i % 6 === 4,
            );
            piece([previous[odd ? 1 : 0], left, right], 0.5 + light * 0.5, 0.55 + light * 0.35);
          }
          previous = [left, right];
        }
      });
    };

    /** Anéis de água dos dois últimos pulsos. */
    const paintRings = () => {
      const count = detailed ? 26 : 14;
      for (const age of [beat, beat + 1]) {
        const life = (age - 0.3) / 1.5;
        if (life <= 0 || life >= 1) continue;
        const ring = radius * (0.72 + life * 0.75);
        for (let i = 0; i < count; i++) {
          const angle = (i / count) * TURN;
          const [x, y] = place(
            ring * cos(angle),
            radius * (0.35 + life * 1.7) + ring * sin(angle) * ROUNDNESS,
          );
          const opacity = visibility(x, y) * 0.6 * sin(life * PI);
          painter.triangle(x, y, radius * 0.045 * (1 - life * 0.5), angle + seconds, i, opacity);
        }
      }
    };

    /** Miolo: quatro arcos que brilham dentro do sino. */
    const paintCore = () => {
      for (let petal = 0; petal < 4; petal++) {
        for (let i = 0; i < 7; i++) {
          const angle = spin * 1.4 + (petal / 4) * TURN + (i / 6 - 0.5) * 1.15;
          const reach = radius * (0.36 + 0.1 * sin((i / 6) * PI));
          const [x, y] = place(reach * cos(angle), reach * sin(angle) * 0.42 - radius * 0.42);
          painter.triangle(
            x,
            y,
            radius * 0.07,
            angle,
            i % 3,
            visibility(x, y) * (0.6 + 0.35 * squeeze),
          );
        }
      }
    };

    // De trás para a frente: o sino é translúcido e deixa ver o que há dentro dele.
    paintRings();
    paintTentacles(false);
    paintBell(false);
    paintArms();
    paintCore();
    paintBell(true);
    paintTentacles(true);
  };

  return (painter, time) => {
    const seconds = time / 1000;
    for (const { x, y, speed, size, index, phase } of plankton) {
      const left = x + sin(seconds * 0.3 + phase) * 14;
      const top = wrap((y - seconds * speed) / floor) * floor;
      const light = 0.34 + 0.16 * sin(seconds * 1.1 + phase);
      painter.triangle(left, top, size, seconds * 0.4 + phase, index, light * free(left, top));
    }
    for (const jelly of swarm) paintJellyfish(painter, seconds, jelly);
  };
}
