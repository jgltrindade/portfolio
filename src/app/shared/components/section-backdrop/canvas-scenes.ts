import { TURN, clamp, clearance, clearanceMap, seededRandom } from './geometry';
import { Painter, Vertex } from './painter';
import { SceneContext, isCompact, seedFor } from './scene-context';

/** Desenha o instante dado, em milissegundos. O canvas já chega limpo. */
export type Paint = (painter: Painter, time: number) => void;

const { sin, cos, PI } = Math;
/** Largura do conteúdo do site (--container), para saber o tamanho das margens. */
const CONTAINER_WIDTH = 1152;

/* E · Maré: fileiras de triângulos que sobem e descem como ondas a partir da base. A maré cresce com a
   seção e sobe mais nas laterais, onde não há conteúdo; nas seções altas, também desce do topo. */

/** A partir desta altura, a maré também desce do topo. */
const TALL_TIDE = 900;

export function tide(context: SceneContext): Paint {
  const { width, height, content } = context;
  const boxes = content();
  const compact = isCompact(context);
  const gap = compact ? 17 : 27;
  const rowHeight = gap * 0.8;
  const columnCount = Math.ceil(width / gap) + 3;
  const reachMax = compact
    ? Math.min(190, Math.max(84, height * 0.15))
    : Math.min(520, Math.max(235, height * 0.22));

  /** Altura livre a partir da borda em cada coluna, suavizada para a onda não formar degraus. */
  const limitsFrom = (edge: 'bottom' | 'top', cap: number) => {
    const free = Array.from({ length: columnCount }, (_, column) => {
      const x = Math.min(width, Math.max(0, (column - 1) * gap));
      const reach = gap * 2.2;
      const near = boxes.filter((box) => box[0] < x + reach && box[2] > x - reach);
      const room =
        edge === 'bottom'
          ? height - near.reduce((bottom, box) => Math.max(bottom, box[3]), 0)
          : near.reduce((top, box) => Math.min(top, box[1]), height);
      return Math.max(0, Math.min(cap, room - 16));
    });
    return free.map((limit, column) => {
      const around = free.slice(Math.max(0, column - 4), column + 5).map((value) => Math.min(value, limit + 10));
      return Math.min(limit, around.reduce((sum, value) => sum + value, 0) / around.length);
    });
  };
  const tides = [{ down: false, limits: limitsFrom('bottom', reachMax), opacity: 1 }];
  if (height > TALL_TIDE) tides.push({ down: true, limits: limitsFrom('top', reachMax * 0.6), opacity: 0.8 });

  return (painter, time) => {
    for (const { down, limits, opacity } of tides) {
      const flip = down ? -1 : 1;
      const shift = down ? PI : 0; // as duas marés não sobem juntas
      limits.forEach((limit, column) => {
        const x = (column - 1) * gap;
        const swell = x / 170 - time / 1500 + shift;
        const level = limit * (0.22 + 0.78 * (0.5 + 0.32 * sin(swell) + 0.18 * sin(x / 71 + time / 1900 + shift)));
        for (let row = 0; row * rowHeight < limit; row++) {
          const depth = level - row * rowHeight;
          const size = clamp(depth / (rowHeight * 1.6));
          const crest = clamp(1 - depth / (rowHeight * 3));
          painter.triangle(
            x + (row % 2 ? gap / 2 : 0) + sin(time / 1500 + row) * 2,
            down ? 5 + row * rowHeight : height - 5 - row * rowHeight,
            gap * 0.5 * size * (1 - ((row * rowHeight) / limit) * 0.35),
            (-PI / 2 + cos(swell) * 0.35 * (0.3 + row * 0.12)) * flip,
            column * 2 + row * 3 + (row >> 1),
            (0.42 + 0.5 * crest) * opacity,
          );
        }
      });
    }
  };
}

/* F · Revoada: bandos em V; cada pássaro é um triângulo que bate as asas. */

export function flock(context: SceneContext): Paint {
  const { width, height, slot, content } = context;
  const random = seededRandom(31 + slot * 14);
  const boxes = content();
  const compact = isCompact(context);
  const scale = compact ? 0.55 : 1;
  const lap = width + 900;
  const leftward = slot === 1;

  // Três bandos por faixa de altura: [posição na volta, altura na seção, pássaros].
  const bands = Math.max(1, Math.round(height / 620));
  const flocks = Array.from({ length: bands }, (_, band) => [
    [0.02 + band * 0.31, (band + 0.14) / bands, compact ? 9 : 15],
    [0.4 + band * 0.23, (band + 0.84) / bands, compact ? 7 : 13],
    [0.72 + band * 0.17, (band + 0.1) / bands, compact ? 5 : 9],
  ]).flat();

  const birds = flocks.flatMap(([start, level, count], flockIndex) =>
    Array.from({ length: count }, (_, i) => {
      const rank = Math.ceil(i / 2); // 0 é o líder, na ponta do V
      return {
        start: start * lap - rank * 37 * scale - random() * 8,
        route: level * height,
        side: (i % 2 ? 1 : -1) * rank * 20 * scale + (random() - 0.5) * 8,
        rank,
        size: ((i ? 12 : 18) + random() * 6) * scale,
        phase: random() * TURN,
        index: i + flockIndex,
      };
    }),
  );
  const sway = (route: number, travel: number) => route + sin(travel / 210 + route) * (compact ? 9 : 24);

  return (painter, time) => {
    for (const bird of birds) {
      const travel = ((bird.start + width * 0.62 + time * (compact ? 0.036 : 0.056)) % lap + lap) % lap - 450;
      const x = leftward ? width - travel : travel;
      const y = sway(bird.route, travel) + bird.side + sin(time / 800 + bird.phase) * 3;
      const heading = Math.atan2(sway(bird.route, travel + 8) - sway(bird.route, travel), 8);
      const wings = 0.7 + 0.36 * sin(time / 190 + bird.phase * 0.4 - bird.rank * 0.55);
      const opacity = 0.1 + 0.85 * clearance(boxes, x, y, 34);
      painter.triangle(x, y, bird.size, leftward ? PI - heading : heading, bird.index, opacity, wings);
    }
  };
}

/* H · Bandeirinhas: varais presos no alto da seção (nas altas, também perto da base), balançando com
   rajadas que correm pelo varal, e confetes de triângulos caindo pela seção inteira. */

interface Rope {
  from: Vertex;
  to: Vertex;
  sag: number;
  opacity: number;
}

export function bunting(context: SceneContext): Paint {
  const { width, height, slot, content } = context;
  const compact = isCompact(context);
  const free = clearanceMap(width, height, content());
  const shine = (x: number, y: number) => 0.18 + 0.82 * free(x, y);
  const random = seededRandom(seedFor(slot) + 5);
  const gap = compact ? 17 : 34;
  const length = compact ? 14 : 27;
  const ropes: Rope[] = compact
    ? [
        { from: [-10, 4], to: [width * 0.62, -4], sag: 17, opacity: 0.8 },
        { from: [width * 0.4, -4], to: [width + 14, 30], sag: 26, opacity: 0.8 },
      ]
    : [
        { from: [width * 0.5, -10], to: [width + 20, 170], sag: 46, opacity: 0.4 },
        { from: [-20, 54], to: [width * 0.46, -12], sag: 42, opacity: 0.8 },
        { from: [width * 0.34, -12], to: [width + 20, 74], sag: 48, opacity: 0.8 },
      ];
  if (height > TALL_TIDE) {
    // Mais dois varais perto da base, cruzados como os do topo.
    const base = height - (compact ? 64 : 104);
    ropes.push(
      compact
        ? { from: [-10, base + 8], to: [width * 0.6, base - 16], sag: 20, opacity: 0.75 }
        : { from: [-20, base - 36], to: [width * 0.56, base + 12], sag: 46, opacity: 0.8 },
      compact
        ? { from: [width * 0.38, base - 20], to: [width + 14, base + 6], sag: 24, opacity: 0.75 }
        : { from: [width * 0.44, base + 22], to: [width + 20, base - 48], sag: 50, opacity: 0.8 },
    );
  }

  // Confetes: caem do alto, balançam de um lado para o outro e viram como papel.
  const fall = height + 60;
  const confetti = Array.from(
    { length: Math.min(compact ? 46 : 110, Math.round((width * height) / (compact ? 15000 : 24000))) },
    (_, index) => ({
      x: random() * width,
      start: random() * fall,
      speed: (compact ? 16 : 22) + random() * 22,
      sway: 8 + random() * 22,
      swayRate: 1600 + random() * 1800,
      spin: (random() < 0.5 ? -1 : 1) * (0.6 + random() * 1.4),
      size: (compact ? 2.8 : 4.4) + random() * (compact ? 3 : 4.6),
      phase: random() * TURN,
      index,
    }),
  );

  return (painter, time) => {
    for (const piece of confetti) {
      const y = ((piece.start + (time / 1000) * piece.speed) % fall) - 30;
      const x = piece.x + sin(time / piece.swayRate + piece.phase) * piece.sway;
      const flutter = 0.25 + 0.75 * Math.abs(cos((time / 700) * piece.spin + piece.phase));
      const appear = clamp((y + 30) / 90);
      painter.triangle(
        x,
        y,
        piece.size,
        (time / 1000) * piece.spin + piece.phase,
        piece.index,
        0.8 * appear * shine(x, y),
        flutter,
      );
    }

    ropes.forEach(({ from, to, sag, opacity }, k) => {
      const count = Math.max(1, Math.round(Math.hypot(to[0] - from[0], to[1] - from[1]) / gap));
      const wind = 0.6 + 0.4 * sin(time / 3700 + k * 2);
      // Uma rajada percorre o varal de ponta a ponta e sacode mais as bandeirinhas por onde passa.
      const gustAt = ((time / 5200 + k * 0.37) % 1.6) - 0.3;
      const at = (u: number): Vertex => [
        from[0] + (to[0] - from[0]) * u,
        from[1] + (to[1] - from[1]) * u + sag * 4 * u * (1 - u) + sin(u * 7 - time / 800 + k) * 3.2 * wind,
      ];
      const rope = Array.from({ length: count + 1 }, (_, i) => at(i / count));
      painter.line(rope, opacity * 0.75 * shine(...at(0.5)), 1.1, false);

      for (let i = 0; i < count; i++) {
        const u = (i + 0.5) / count;
        const gust = Math.exp(-((u - gustAt) ** 2) / 0.012);
        const left = at((i + 0.1) / count);
        const right = at((i + 0.9) / count);
        const middle: Vertex = [(left[0] + right[0]) / 2, (left[1] + right[1]) / 2];
        const swing = sin(time / 560 - i * 0.55 + k * 2) * 0.34 * wind * (1 + 1.3 * gust);
        const tip: Vertex = [middle[0] + sin(swing) * length, middle[1] + cos(swing) * length * (1 - 0.18 * gust)];
        const kind = (i + k) % 4;
        const seen = opacity * shine(middle[0], middle[1] + length / 2);
        if (kind === 3) {
          painter.line([left, right, tip], seen, 1.3, true);
        } else {
          // Duas metades com tons próximos: a dobra clareia ou escurece com o balanço.
          painter.fill([left, middle, tip], [1, 0.5, 0.08][kind] + swing * 0.5, seen);
          painter.fill([middle, right, tip], [0.78, 0.3, 0][kind] - swing * 0.5, seen);
        }
      }
    });
  };
}

/* I · Cometas: riscam a seção na diagonal e deixam um rastro de triângulos menores. */

export function comets(context: SceneContext): Paint {
  const { width, height, slot, content } = context;
  const random = seededRandom(53 + slot * 14);
  const boxes = content();
  const compact = isCompact(context);
  const direction = slot === 1 ? 1 : -1;
  const trail = compact ? 12 : 17;
  const lap = height + 900; // o rastro inteiro sai da seção antes de o cometa voltar ao topo
  const count = Math.max(4, Math.round((width * height) / (compact ? 46000 : 72000)));
  const all = Array.from({ length: count }, (_, index) => ({
    column: ((index + random() * 0.8) / count) * 1.5 - 0.25,
    start: random(),
    duration: 11500 + random() * 8000,
    size: (compact ? 8 : 15) + random() * (compact ? 5 : 11),
    phase: random() * TURN,
    slope: Math.tan(0.77 + random() * 0.16),
    index,
  }));

  return (painter, time) => {
    for (const comet of all) {
      const head = ((time / comet.duration + comet.start) % 1) * lap - 200;
      const turn = comet.index % 2 ? 1 : -1;
      for (let k = trail; k >= 0; k--) {
        const fade = k ? 1 - k / (trail + 1) : 1;
        const along = head - (k ? (k * 1.05 + 0.5) * comet.size : 0);
        const drift = sin(k * 1.9 + comet.phase) * k * comet.size * 0.05;
        const x = comet.column * width + (direction * (along - height / 2)) / comet.slope + drift;
        const y = along + drift * 0.6;
        if (x < -40 || x > width + 40 || y < -40 || y > height + 40) continue;
        painter.triangle(
          x,
          y,
          comet.size * (k ? 0.8 * fade : 1),
          (time / (k ? 900 : 1500)) * turn + k * 0.7 + comet.phase,
          k ? comet.index + k : comet.index * 4, // a ponta é sempre cheia
          (k ? 0.85 * fade : 1) * (0.1 + 0.9 * clearance(boxes, x, y, 36)),
        );
      }
    }
  };
}

/* J · Hélice: duas fileiras que se enrolam como um DNA na margem, um pouco inclinadas; deitada no topo, no celular. */

/** Inclinação da hélice no computador, em radianos (cerca de 9°). */
const HELIX_LEAN = 0.16;

export function helix(context: SceneContext): Paint {
  const { width, height, slot, content } = context;
  const boxes = content();
  const compact = isCompact(context);
  const margin = (width - CONTAINER_WIDTH) / 2;
  const amplitude = compact ? 19 : Math.min(66, Math.max(26, margin * 0.44));
  const inset = Math.max(amplitude + 8, margin * 0.5);
  const axis = compact ? 34 : slot === 1 ? inset : width - inset;
  const gap = compact ? 11 : 17;
  const wavelength = compact ? 46 : 92;
  const size = compact ? 5.2 : 9.5;
  // O topo pende para dentro da seção e a base para a borda. Nas seções altas inclina menos, para não sair pela borda.
  const tilt = Math.min(HELIX_LEAN, Math.atan((Math.max(margin, 120) * 0.9) / height));
  const lean = compact ? 0 : slot === 1 ? tilt : -tilt;
  const length = (compact ? width : height / cos(lean)) + (compact ? 0 : 240);
  const count = Math.ceil(length / gap) + 2;
  const middle = compact ? 0 : height / 2;

  return (painter, time) => {
    const shards: { along: number; across: number; depth: number; size: number; index: number }[] = [];
    for (let i = 0; i < count; i++) {
      const along = compact ? (i - 0.5) * gap : (i - count / 2) * gap;
      const angle = along / wavelength + time / 1900;
      for (const side of [0, 1]) {
        const depth = cos(angle + side * PI);
        const across = sin(angle + side * PI) * amplitude;
        shards.push({ along, across, depth, size: size * (1 + depth * 0.42), index: i * 2 + side });
      }
      if (i % 4) continue;
      // Degraus entre as duas fileiras.
      for (let step = -2; step <= 2; step++) {
        const reach = step * 0.27;
        const across = sin(angle) * amplitude * reach;
        shards.push({ along, across, depth: cos(angle) * reach, size: compact ? 2 : 3.6, index: i + step + 2 });
      }
    }
    shards.sort((a, b) => a.depth - b.depth);
    for (const shard of shards) {
      const x = compact ? shard.along : axis + shard.across * cos(lean) - shard.along * sin(lean);
      const y = compact ? axis + shard.across : middle + shard.across * sin(lean) + shard.along * cos(lean);
      if (y < -30 || y > height + 30 || x < -30 || x > width + 30) continue;
      painter.triangle(
        x,
        y,
        shard.size,
        shard.index * 1.1 + (time / 2600) * (shard.index % 2 ? 1 : -1) + lean,
        shard.index,
        (0.5 + shard.depth * 0.42) * (0.25 + 0.75 * clearance(boxes, x, y, 24)),
        0.75 + 0.25 * shard.depth,
      );
    }
  };
}

/* L · Cambalhota: triângulos rolam de ponta em ponta pelas linhas que abrem e fecham a seção. */

export function tumble(context: SceneContext): Paint {
  const { width, height, slot } = context;
  const random = seededRandom(seedFor(slot));
  const compact = isCompact(context);
  const lap = width + 200;

  const rollers = [
    { edge: 1, count: compact ? 6 : 13 }, // linha de baixo
    { edge: -1, count: compact ? 4 : 9 }, // linha de cima
  ]
    .flatMap(({ edge, count }) =>
      Array.from({ length: count }, (_, i) => {
        const side = (i % 3 === 0 ? 50 + random() * 22 : 16 + random() * 24) * (compact ? 0.55 : 1);
        return {
          edge,
          side,
          start: ((i + random() * 0.6) / count) * lap,
          duration: 620 + side * 17 + random() * 260,
          phase: random(),
          index: edge > 0 ? i : i + 1,
        };
      }),
    )
    .sort((a, b) => b.side - a.side);

  return (painter, time) => {
    for (const { edge, side, start, duration, phase, index } of rollers) {
      const progress = time / duration + phase;
      const step = Math.floor(progress);
      const t = progress - step;
      // Cada passo é um giro de 120° em torno do vértice da frente, que fica apoiado na linha.
      const turn = (t * t * (3 - 2 * t) * TURN) / 3;
      const pivot = ((start + (step + 1) * side) % lap) - 100;
      const forward = edge > 0 === (slot !== 1);
      const points = [[-side, 0], [-side / 2, -side * 0.866], [0, 0]].map(([x, y]): Vertex => {
        const along = pivot + x * cos(turn) - y * sin(turn);
        const rise = x * sin(turn) + y * cos(turn);
        return [forward ? along : width - along, edge > 0 ? height + rise - 1 : 1 - rise];
      });
      painter.shape(points, index, 0.82, 1.4);
    }
  };
}
