import type { Paint } from './canvas-scenes';
import { TURN, clearanceMap, seededRandom } from './geometry';
import { Vertex } from './painter';
import { SceneContext, isCompact } from './scene-context';

/*
 * Desenhos que giram em volta de um centro: o Arco e o Caleidoscópio. Ficam meio para fora da seção e,
 * nas seções altas, aparecem duas vezes, em cantos opostos. Atrás do conteúdo, quase somem.
 */

const { sin, cos, PI } = Math;
/** Opacidade que sobra atrás do conteúdo: o desenho continua lá, como uma textura. */
const BEHIND_CONTENT = 0.14;
/** A partir desta altura, a seção ganha um segundo desenho no canto oposto. */
const TALL_SECTION = 1000;

/** Centro, raio e sentido de giro de cada desenho na seção. */
interface Spot {
  x: number;
  y: number;
  radius: number;
  turn: 1 | -1;
}

/** Onde ficam os desenhos: na borda direita (à esquerda em Projetos) e, nas seções altas, também no canto oposto. */
function spotsFor(context: SceneContext, desktopRadius: number): Spot[] {
  const { width, height, slot } = context;
  const compact = isCompact(context);
  const radius = compact ? Math.min(width * 0.5, 210) : desktopRadius;
  const turn = slot === 1 ? -1 : 1;
  const spots: Spot[] = [];

  if (compact) {
    // No celular o conteúdo ocupa a largura toda: o desenho entra pela borda, na altura do meio da seção.
    const firstY = slot === 1 ? radius * 0.85 : height * (slot === 0 ? 0.46 : 0.55);
    spots.push({ x: width + radius * 0.28, y: firstY, radius, turn });
  } else {
    switch (slot) {
      case 0:
        spots.push({ x: width + radius * 0.34, y: height * 0.5, radius, turn });
        break;
      case 1:
        spots.push({ x: width - radius * 0.35, y: Math.min(radius * 0.62, 190), radius, turn });
        break;
      case 2:
        spots.push({ x: width - radius * 0.5, y: radius * 0.18, radius: radius * 0.8, turn });
        break;
    }
  }
  if (height > TALL_SECTION) {
    const second = radius * (compact ? 0.92 : 0.82);
    spots.push({ x: -second * 0.3, y: height - second * 0.75, radius: second, turn: (-turn) as 1 | -1 });
  }
  return spots;
}

/** Leva um ponto do desenho (centro em 0, 0) para a seção, girado por `angle`. */
const place = (spot: Spot, x: number, y: number, angle: number): Vertex => [
  spot.x + x * cos(angle) - y * sin(angle),
  spot.y + x * sin(angle) + y * cos(angle),
];

/* A · Arco: a moldura da foto, ampliada; anéis de triângulos que giram em sentidos opostos e satélites pelo anel. */

/** Uma faixa de triângulos em volta do anel: distâncias além do raio, quantidade a cada 180 px de raio, tamanhos e velocidade. */
const ARC_BANDS = [
  { near: 0.1, far: 0.2, density: 46, sizes: [8, 15], speed: 1 },
  { near: 0.23, far: 0.37, density: 36, sizes: [5, 10], speed: -0.66 },
  { near: 0.41, far: 0.58, density: 28, sizes: [2.5, 5.5], speed: 0.45 },
  { near: -0.2, far: -0.09, density: 22, sizes: [3, 6], speed: -1.4 },
] as const;
/** Satélites por anel e triângulos no rastro de cada um. */
const SATELLITES = 3;
const TRAIL = 6;

export function arc(context: SceneContext): Paint {
  const { width, height, content } = context;
  const free = clearanceMap(width, height, content());
  const spots = spotsFor(context, Math.min(300, width * 0.21));
  const shine = (x: number, y: number) => BEHIND_CONTENT + (1 - BEHIND_CONTENT) * free(x, y);

  const rings = spots.map((spot, s) => {
    const random = seededRandom(77 + s * 31);
    const scale = spot.radius / 180;
    const shards = ARC_BANDS.flatMap((band, b) => {
      const count = Math.round(band.density * scale);
      return Array.from({ length: count }, (_, i) => {
        const spread = random();
        return {
          angle: ((i + random() * 0.7) / count) * TURN,
          distance: spot.radius * (1 + band.near + spread * (band.far - band.near)),
          size: (band.sizes[0] + random() * (band.sizes[1] - band.sizes[0])) * Math.max(0.75, Math.min(1.25, scale)),
          tilt: random() * TURN,
          speed: band.speed,
          phase: random() * TURN,
          index: i + b * 3,
          opacity: 0.92 - spread * 0.4 - b * 0.08,
        };
      });
    });
    return { spot, shards };
  });

  return (painter, time) => {
    for (const { spot, shards } of rings) {
      const spin = (time / 200_000) * TURN * spot.turn;

      // O anel: arcos com frestas que giram devagar, desenhados em pedaços para sumir atrás do conteúdo.
      for (const [ring, gaps, speed, lineWidth] of [
        [1, 3, 0.6, 2],
        [0.86, 7, -1.1, 1],
      ] as const) {
        const radius = spot.radius * ring;
        const steps = Math.max(48, Math.round(radius / 4));
        for (let k = 0; k < steps; k++) {
          const along = k / steps;
          if ((along * gaps) % 1 > 0.86) continue; // fresta
          const from = place(spot, radius, 0, along * TURN + spin * speed);
          const to = place(spot, radius, 0, (along + 1 / steps) * TURN + spin * speed);
          const opacity = (ring === 1 ? 0.55 : 0.32) * shine((from[0] + to[0]) / 2, (from[1] + to[1]) / 2);
          painter.line([from, to], opacity, lineWidth, false);
        }
      }

      for (const shard of shards) {
        const angle = shard.angle + spin * shard.speed;
        const [x, y] = place(spot, shard.distance, 0, angle);
        if (x < -30 || x > width + 30 || y < -30 || y > height + 30) continue;
        const breathe = 0.82 + 0.3 * sin(time / 1700 + shard.phase);
        painter.triangle(
          x,
          y,
          shard.size * breathe,
          shard.tilt + (time / 9000) * (shard.index % 2 ? 1 : -1),
          shard.index,
          shard.opacity * (0.7 + 0.3 * sin(time / 2300 + shard.phase * 2)) * shine(x, y),
        );
      }

      // Satélites: correm pelo anel apontando para a frente, com um rastro que se apaga.
      for (let n = 0; n < SATELLITES; n++) {
        const head = (n / SATELLITES) * TURN + (time / 26_000) * TURN * spot.turn;
        for (let k = TRAIL; k >= 0; k--) {
          const angle = head - k * 0.045 * spot.turn;
          const [x, y] = place(spot, spot.radius, 0, angle);
          if (x < -30 || x > width + 30 || y < -30 || y > height + 30) continue;
          const fade = 1 - k / (TRAIL + 1);
          painter.triangle(
            x,
            y,
            (k ? 5.5 : 9) * fade + 1.5,
            angle + (PI / 2) * spot.turn,
            k ? n + k : n * 3,
            (k ? 0.75 * fade : 1) * shine(x, y),
          );
        }
      }
    }
  };
}

/* K · Caleidoscópio: triângulos soltos espelhados em 12 fatias. */

const SLICE = PI / 6;
/** Uma fatia: raio e tamanho em relação ao desenho, posição entre os dois espelhos (0 e 1) e tom. */
const SLICE_SHARDS: readonly (readonly [radius: number, position: number, size: number, index: number])[] = [
  [0.13, 0, 0.062, 0],
  [0.25, 1, 0.07, 1],
  [0.36, 0, 0.085, 2],
  [0.39, 0.62, 0.04, 3],
  [0.5, 1, 0.095, 0],
  [0.53, 0.36, 0.05, 1],
  [0.64, 0, 0.1, 3],
  [0.66, 0.6, 0.06, 2],
  [0.79, 1, 0.085, 4],
  [0.8, 0.3, 0.062, 5],
  [0.81, 0.66, 0.035, 0],
  [0.93, 0, 0.066, 8],
  [0.95, 0.52, 0.045, 7],
  [0.99, 0.82, 0.026, 6],
  [1.07, 0.25, 0.024, 4],
  [1.09, 1, 0.034, 1],
];

export function kaleidoscope(context: SceneContext): Paint {
  const { width, height, content } = context;
  const free = clearanceMap(width, height, content());
  const spots = spotsFor(context, Math.min(290, width * 0.2));

  return (painter, time) => {
    spots.forEach((spot, s) => {
      const reach = spot.radius;
      // Cada desenho respira em um ritmo: as peças se afastam do centro e voltam.
      const bloom = 1 + 0.06 * sin(time / 4100 + s * 2);
      const shards = SLICE_SHARDS.map(([radius, position, size, index], k) => {
        const onMirror = position === 0 || position === 1;
        const glow = 0.5 + 0.5 * sin(time / 1500 - radius * 5 + k + s);
        const between = Math.min(0.86, Math.max(0.14, position + 0.2 * sin(time / 2300 + k * 2.1 + s)));
        const angle = SLICE * (onMirror ? position : between);
        const distance = reach * radius * bloom * (1 + 0.075 * sin(time / 1900 + k * 1.3));
        return {
          onMirror,
          x: distance * cos(angle),
          y: distance * sin(angle),
          size: reach * size * (0.78 + 0.4 * glow),
          // Sobre o espelho, só aponta para dentro ou para fora; entre os dois, gira livre.
          tilt: onMirror ? angle + (k === 0 || k % 2 ? PI : 0) : time / (1700 + k * 120) + k,
          index,
          opacity: (0.95 - radius * 0.35) * (0.6 + 0.4 * glow),
        };
      });

      const spin = (time / 38_000) * spot.turn;
      for (let slice = 0; slice < 12; slice++) {
        const mirrored = slice % 2 === 1;
        const turn = spin + Math.ceil(slice / 2) * 2 * SLICE;
        for (const shard of shards) {
          // Os que ficam sobre o espelho pertencem a duas fatias: basta desenhar em uma.
          if (shard.onMirror && mirrored) continue;
          const y = mirrored ? -shard.y : shard.y;
          const [x, sy] = place(spot, shard.x, y, turn);
          if (x < -40 || x > width + 40 || sy < -40 || sy > height + 40) continue;
          // Um triângulo equilátero refletido é o mesmo triângulo com o ângulo invertido.
          const tilt = (mirrored ? -shard.tilt : shard.tilt) + turn;
          const shine = BEHIND_CONTENT + (1 - BEHIND_CONTENT) * free(x, sy);
          painter.triangle(x, sy, shard.size, tilt, shard.index, shard.opacity * shine);
        }
      }
    });
  };
}
