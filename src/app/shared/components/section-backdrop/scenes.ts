import { BackdropSlot, SectionBackdropVariant } from '../../../models/section-backdrop.model';
import {
  Box,
  TURN,
  animatedGroup,
  isFree,
  seededRandom,
  toneClass,
  triangle,
  trianglePath,
} from './geometry';

export interface SceneContext {
  width: number;
  height: number;
  slot: BackdropSlot;
  /** Áreas com conteúdo; chamada só pelos desenhos que desviam dele. */
  content: () => Box[];
}

export interface FrameContext {
  time: number;
  rect: DOMRect;
  viewportHeight: number;
  /** Posição do mouse na janela; `null` sem mouse. */
  pointer: { x: number; y: number } | null;
  reducedMotion: boolean;
}

export type Frame = (context: FrameContext) => void;

export interface Scene {
  /** Conteúdo do SVG. Contém apenas formas geradas aqui, nunca texto do site. */
  markup: string;
  /** Só para os desenhos que não são animados por CSS. */
  createFrame?: (svg: SVGSVGElement) => Frame;
}

const COMPACT_WIDTH = 768;
const isCompact = (context: SceneContext): boolean => context.width < COMPACT_WIDTH;
const seedFor = (slot: BackdropSlot): number => 77 + slot * 14;
const emptyGroups = (count: number): string[] => Array<string>(count).fill('');

/* A · Arco: a moldura da foto, ampliada, saindo da borda da seção. */

function arcAt(x: number, y: number, radius: number, reverse: boolean, seed: number, scale = 1): string {
  const random = seededRandom(seed);
  const groupCount = 6;
  const rings = [emptyGroups(groupCount), emptyGroups(groupCount)];
  const ratio = radius / 180;

  const addBand = (ring: number, density: number, near: number, far: number, minSize: number, maxSize: number) => {
    const count = Math.round(density * ratio);
    for (let i = 0; i < count; i++) {
      const angle = ((i + random() * 0.7) / count) * TURN;
      const spread = random();
      const distance = radius + near + spread * (far - near);
      const size = (minSize + random() * (maxSize - minSize)) * 0.58;
      const group = (i * 5 + Math.floor(i / groupCount)) % groupCount;
      rings[ring][group] += triangle(
        distance * Math.cos(angle),
        distance * Math.sin(angle),
        size,
        random() * TURN,
        i,
        1 - spread * 0.45,
      );
    }
  };
  addBand(0, 46, 20, 34, 14, 26);
  addBand(1, 34, 42, 66, 8, 17);
  addBand(1, 24, 74, 104, 4, 9);

  const spin = `sb-spin${reverse ? ' sb-reverse' : ''}`;
  const [inner, outer] = rings.map((groups) =>
    groups.map((shards, j) => animatedGroup('sb-breathe', 3.6 + j * 0.37, -j * 1.3, shards)).join(''),
  );
  return (
    `<g transform="translate(${x} ${y}) scale(${scale})" opacity=".8"><circle class="sb-ring" r="${radius}"/>` +
    `<g class="${spin}" style="--d:200s">${inner}</g><g class="${spin}" style="--d:300s">${outer}</g></g>`
  );
}

function arc(context: SceneContext): Scene {
  const { width, height, slot } = context;
  if (isCompact(context)) return { markup: arcAt(width - 4, -18, 120, slot === 1, seedFor(slot), 0.55) };

  const radius = Math.min(300, width * 0.21);
  switch (slot) {
    case 0:
      return { markup: arcAt(width + radius * 0.34, height * 0.5, radius, false, 77) };
    case 1:
      return { markup: arcAt(width - radius * 0.35, 90, radius, true, 31) };
    case 2:
      return { markup: arcAt(width - radius * 0.5, -30, radius * 0.72, true, 91) };
  }
}

/* B · Soltos: triângulos espalhados apenas onde não há conteúdo. */

function scatter({ width, height, slot, content }: SceneContext): Scene {
  const random = seededRandom(seedFor(slot));
  const boxes = content();
  const groups = emptyGroups(6);
  const placed: [x: number, y: number, size: number][] = [];
  const target = Math.min(90, Math.round((width * height) / 13000));

  for (let attempt = 0; attempt < 6000 && placed.length < target; attempt++) {
    const x = random() * width;
    const y = 20 + random() * (height - 40);
    const edge = Math.abs(x / width - 0.5) * 2; // 0 no centro, 1 nas bordas
    const size = (5 + random() ** 2 * 20) * 0.58 * (0.6 + edge * 0.6);
    if (random() > 0.12 + edge * edge) continue;
    if (!isFree(boxes, x, y, size + 18)) continue;
    if (placed.some(([px, py, other]) => Math.hypot(px - x, py - y) < size + other + 12)) continue;

    const i = placed.push([x, y, size]) - 1;
    groups[i % groups.length] += triangle(x, y, size, random() * TURN, i, 0.45 + edge * 0.5, {
      className: i % 2 ? 'sb-tumble sb-reverse' : 'sb-tumble',
      style: `--d:${(50 + random() * 70).toFixed(0)}s`,
    });
  }
  return { markup: groups.map((shards, j) => animatedGroup('sb-float', 3.8 + j * 0.45, -j * 1.4, shards)).join('') };
}

/* C · Corrente: faixa diagonal que atravessa a seção por trás do conteúdo. */

function stream({ width, height, slot }: SceneContext): Scene {
  const random = seededRandom(seedFor(slot));
  const direction = slot === 1 ? -1 : 1;
  const rise = Math.max(height, 700) * 0.8;
  const length = Math.hypot(width, rise);
  const angle = (Math.atan2(rise, width) * direction * 180) / Math.PI;
  const period = 900; // a faixa se repete a cada período, então o laço não tem emenda
  const halfWidth = Math.min(150, width * 0.16);
  const overflow = halfWidth + 20;

  const shards = Array.from({ length: 95 }, () => {
    const offset = (random() + random() + random() - 1.5) / 1.5;
    return {
      x: random() * period,
      y: offset * halfWidth,
      size: (4 + random() ** 1.6 * 20) * 0.58 * (1 - Math.abs(offset) * 0.5),
      tilt: random() * TURN,
      opacity: 1 - Math.abs(offset) * 0.6,
    };
  });

  let markup = '';
  for (let start = -2 * period; start < length + overflow; start += period) {
    shards.forEach((shard, i) => {
      const x = start + shard.x;
      // Só o que chega a aparecer durante um período.
      if (x < -period - overflow || x > length + overflow) return;
      markup += triangle(x, shard.y, shard.size, shard.tilt, i, shard.opacity);
    });
  }
  const top = (height - direction * rise) / 2;
  return {
    markup:
      `<g transform="translate(0 ${top}) rotate(${angle})" opacity=".42">` +
      `<g class="sb-flow" style="--x:${period}px">${markup}</g></g>`,
  };
}

/* D · Faíscas: soltam-se da linha que fecha a seção e somem antes do conteúdo. */

function sparks({ width, height, slot, content }: SceneContext): Scene {
  const random = seededRandom(seedFor(slot));
  const contentBottom = content().reduce((bottom, box) => Math.max(bottom, box[3]), 0);
  const reach = Math.max(40, Math.min(150, height - contentBottom - 26));

  let pile = '';
  const pileCount = Math.round(width / 15);
  for (let i = 0; i < pileCount; i++) {
    const size = (5 + random() ** 1.8 * 19) * 0.58;
    const x = ((i + random()) / pileCount) * width;
    const y = height - random() ** 2.4 * reach * 0.3;
    pile += triangle(x, y, size, random() * TURN, i, 0.6 + random() * 0.4);
  }

  let rising = '';
  const perWave = Math.max(3, Math.round(width / 130));
  for (let wave = 0; wave < 9; wave++) {
    let shards = '';
    for (let i = 0; i < perWave; i++) {
      const x = ((i + random()) / perWave) * width;
      const y = height + 4 - random() * 14;
      shards += triangle(x, y, (3 + random() * 10) * 0.58, random() * TURN, i + wave, 0.9);
    }
    rising += animatedGroup('sb-rise', 9 + wave * 0.7, -wave * 1.9, shards, `--y:${(16 - reach).toFixed(0)}px`);
  }
  return { markup: pile + rising };
}

/* E · Mosaico: a malha se preenche no canto e se desfaz em triângulos soltos. */

function mosaic(context: SceneContext): Scene {
  const { width, height, slot, content } = context;
  const random = seededRandom(seedFor(slot));
  const boxes = content();
  const fromBottom = slot === 2;
  const side = isCompact(context) ? 26 : 40;
  const rowHeight = side * 0.866;
  const reachX = Math.min(width * 0.46, 640);
  const reachY = Math.min(height * 0.95, 520);
  const fixed = emptyGroups(5);
  const loose = emptyGroups(5);
  let index = 0;

  for (let row = 0; row * rowHeight < reachY + rowHeight; row++) {
    for (let column = -1; (column * side) / 2 < reachX + side; column++) {
      const pointsUp = (row + column) % 2 === 0;
      const cellX = width - (column * side) / 2;
      const depth = rowHeight * (row + (pointsUp ? 2 / 3 : 1 / 3));
      const cellY = fromBottom ? height - depth : depth;
      const distance = Math.hypot((width - cellX) / reachX, depth / reachY);
      const chance = random();
      const variation = random();
      if (distance > 1 || chance < distance * 1.05 - 0.02) continue;

      const isLoose = distance > 0.42 + variation * 0.2;
      const jitter = () => (isLoose ? (random() - 0.5) * side * 0.8 : 0);
      const x = cellX + jitter();
      const y = cellY + jitter();
      const size = (side / 1.732) * (isLoose ? 0.75 - distance * 0.45 : 0.95);
      if (!isFree(boxes, x, y, size + 14)) continue;

      const tilt = ((pointsUp !== fromBottom ? -1 : 1) * Math.PI) / 2;
      const turn = isLoose ? (random() - 0.5) * TURN * distance : 0;
      const opacity = (isLoose ? 0.9 : 0.35 + variation * 0.6) * (1 - distance * 0.3);
      const groups = isLoose ? loose : fixed;
      groups[index % groups.length] += triangle(x, y, size, tilt + turn, index, opacity);
      index++;
    }
  }
  return {
    markup:
      fixed.map((cells, j) => animatedGroup('sb-glow', 4 + j * 0.8, -j * 1.7, cells)).join('') +
      loose.map((cells, j) => animatedGroup('sb-float', 3.8 + j * 0.45, -j * 1.4, cells)).join(''),
  };
}

/* F · Bússola: campo de triângulos que apontam para o mouse; sem mouse, ondulam sozinhos. */

function compass(context: SceneContext): Scene {
  const { width, height, content } = context;
  const boxes = content();
  const gap = isCompact(context) ? 34 : 46;
  const rowGap = gap * 0.866;
  let markup = '';
  let index = 0;
  for (let row = 0; (row + 0.5) * rowGap < height; row++) {
    for (let column = 0; column * gap < width + gap; column++) {
      const x = column * gap + (row % 2 ? gap / 2 : 0);
      const y = (row + 0.6) * rowGap;
      index++;
      if (!isFree(boxes, x, y, 20)) continue;
      markup +=
        `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">` +
        `<path class="sb-needle ${toneClass(index)}" data-x="${x.toFixed(1)}" data-y="${y.toFixed(1)}" d="M8 0L-5 5L-5 -5Z"/></g>`;
    }
  }

  return {
    markup,
    createFrame: (svg) => {
      const needles = [...svg.querySelectorAll<SVGPathElement>('.sb-needle')].map((element) => ({
        element,
        x: Number(element.dataset['x']),
        y: Number(element.dataset['y']),
        angle: 0,
      }));
      let last = -Infinity;
      return ({ time, rect, viewportHeight, pointer, reducedMotion }) => {
        // Poucas atualizações por segundo bastam: a transição do CSS suaviza o resto.
        if (time - last < 70) return;
        last = time;
        for (const needle of needles) {
          const screenY = needle.y + rect.top;
          if (!reducedMotion && (screenY < -40 || screenY > viewportHeight + 40)) continue;
          let angle = -Math.PI / 2 + Math.sin(needle.x / 260 + needle.y / 190 + (reducedMotion ? 0 : time / 2600)) * 1.3;
          let nearness = 0;
          if (pointer && !reducedMotion) {
            const dx = pointer.x - rect.left - needle.x;
            const dy = pointer.y - screenY;
            angle = Math.atan2(dy, dx);
            nearness = Math.max(0, 1 - Math.hypot(dx, dy) / 320);
          }
          // Gira sempre pelo caminho mais curto.
          const delta = angle - needle.angle;
          needle.angle += Math.atan2(Math.sin(delta), Math.cos(delta));
          needle.element.style.transform = `rotate(${needle.angle.toFixed(3)}rad) scale(${(0.75 + nearness * 0.9).toFixed(2)})`;
          needle.element.style.opacity = (0.28 + nearness * 0.72).toFixed(2);
        }
      };
    },
  };
}

/* G · Constelação: triângulos ligados por linhas finas que se movem juntos. */

function constellation(context: SceneContext): Scene {
  const { width, height, slot, content } = context;
  const random = seededRandom(seedFor(slot));
  const boxes = content();
  const target = Math.min(85, Math.round((width * height) / 11000));
  const reach = isCompact(context) ? 85 : 150;
  const nodes: { x: number; y: number; size: number; tilt: number }[] = [];

  for (let attempt = 0; attempt < 8000 && nodes.length < target; attempt++) {
    const x = random() * width;
    const y = random() * height;
    if (random() > 0.15 + Math.abs(x / width - 0.5) * 2) continue;
    if (!isFree(boxes, x, y, 24) || nodes.some((node) => Math.hypot(node.x - x, node.y - y) < reach * 0.42)) continue;
    nodes.push({ x, y, size: (5 + random() ** 2 * 15) * 0.58, tilt: random() * TURN });
  }

  const links: { from: number; to: number }[] = [];
  let lines = '';
  nodes.forEach((a, from) => {
    for (let to = from + 1; to < nodes.length; to++) {
      const b = nodes[to];
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      if (distance > reach) continue;
      const crossesContent = [1, 2, 3, 4, 5, 6, 7].some(
        (step) => !isFree(boxes, a.x + ((b.x - a.x) * step) / 8, a.y + ((b.y - a.y) * step) / 8, 12),
      );
      if (crossesContent) continue;
      links.push({ from, to });
      lines +=
        `<line class="sb-link" x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}"` +
        ` opacity="${(0.7 - (distance / reach) * 0.5).toFixed(2)}"/>`;
    }
  });
  const shards = nodes
    .map(
      (node, i) =>
        `<g class="sb-node" transform="translate(${node.x.toFixed(1)} ${node.y.toFixed(1)})">${triangle(0, 0, node.size, node.tilt, i, 0.95)}</g>`,
    )
    .join('');

  return {
    markup: lines + shards,
    createFrame: (svg) => {
      const nodeElements = [...svg.querySelectorAll('.sb-node')];
      const linkElements = [...svg.querySelectorAll('.sb-link')];
      return ({ time, reducedMotion }) => {
        if (reducedMotion) return;
        const positions = nodes.map((node, i) => ({
          x: (node.x + Math.sin(time / 2600 + i * 1.7) * 7).toFixed(1),
          y: (node.y + Math.cos(time / 3100 + i * 2.3) * 7).toFixed(1),
        }));
        nodeElements.forEach((element, i) => {
          const turn = ((time / 110) * (i % 2 ? 1 : -1)) % 360;
          element.setAttribute('transform', `translate(${positions[i].x} ${positions[i].y}) rotate(${turn.toFixed(1)})`);
        });
        linkElements.forEach((element, i) => {
          const from = positions[links[i].from];
          const to = positions[links[i].to];
          element.setAttribute('x1', from.x);
          element.setAttribute('y1', from.y);
          element.setAttribute('x2', to.x);
          element.setAttribute('y2', to.y);
        });
      };
    },
  };
}

/* H · Eco: um triângulo dentro do outro, torcendo em ritmos diferentes. */

function echoAt(x: number, y: number, radius: number, reverse: boolean): string {
  const count = 13;
  let layers = '';
  for (let i = 0; i < count; i++) {
    const className = i === count - 1 ? 'sb-accent' : i % 4 === 3 ? 'sb-outline sb-tinted' : 'sb-outline';
    layers +=
      `<g class="sb-twist" style="--a:${-i * 5}deg;--b:${i * 9}deg">` +
      `<path d="${trianglePath(0, 0, radius * (1 - i / count), 0)}" class="${className}" opacity="${(0.35 + (i / count) * 0.6).toFixed(2)}"/></g>`;
  }
  const spin = `sb-spin${reverse ? ' sb-reverse' : ''}`;
  return `<g transform="translate(${x} ${y})"><g class="${spin}" style="--d:180s">${layers}</g></g>`;
}

function echo(context: SceneContext): Scene {
  const { width, height, slot } = context;
  if (isCompact(context)) return { markup: echoAt(width - 6, -8, 100, slot === 1) };
  switch (slot) {
    case 0:
      return { markup: echoAt(width * 0.965, height / 2, Math.min(240, width * 0.165), false) };
    case 1:
      return { markup: echoAt(width * 0.91, 80, Math.min(300, width * 0.21), true) };
    case 2:
      return { markup: echoAt(width * 0.91, -20, Math.min(230, width * 0.16), false) };
  }
}

/* I · Montagem: os pedaços se juntam em um triângulo grande conforme a página rola. */

function assemblyAt(centerX: number, centerY: number, side: number, seed: number): Scene {
  const random = seededRandom(seed);
  const rows = 6;
  const cell = side / rows;
  const rowHeight = cell * 0.866;
  const pieces: { x: number; y: number; awayX: number; awayY: number; turn: number }[] = [];
  let markup = '';

  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < 2 * row + 1; column++) {
      const pointsUp = column % 2 === 0;
      const x = ((column - row) * cell) / 2;
      const y = (row - (rows * 2) / 3 + (pointsUp ? 2 / 3 : 1 / 3)) * rowHeight;
      const angle = Math.atan2(y, x) + (random() - 0.5) * 1.2;
      const distance = side * (0.35 + random() * 0.75);
      const turn = (random() - 0.5) * 300;
      const tilt = ((pointsUp ? -1 : 1) * Math.PI) / 2;
      const shape = triangle(0, 0, (cell / 1.732) * 0.92, tilt, pieces.length, 0.55 + random() * 0.45);
      markup += `<g class="sb-piece" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${shape}</g>`;
      pieces.push({ x, y, awayX: Math.cos(angle) * distance, awayY: Math.sin(angle) * distance, turn });
    }
  }

  return {
    markup: `<g transform="translate(${centerX} ${centerY})">${markup}</g>`,
    createFrame: (svg) => {
      const elements = [...svg.querySelectorAll('.sb-piece')];
      let progress: number | undefined;
      return ({ time, rect, viewportHeight, reducedMotion }) => {
        if (reducedMotion) return; // já nasce montado
        // Monta ao entrar pela parte de baixo da tela e se solta ao sair pelo topo.
        const position = (rect.top + centerY) / viewportHeight;
        const target = Math.min(1, Math.max(0, position > 0.62 ? 1 - (position - 0.62) / 0.4 : 1 - (0.1 - position) / 0.2));
        progress = progress === undefined ? target : progress + (target - progress) * 0.09;
        const apart = 1 - progress * progress * (3 - 2 * progress);
        elements.forEach((element, i) => {
          const piece = pieces[i];
          const sway = Math.sin(time / 1500 + i * 0.9) * 1.2;
          const x = (piece.x + piece.awayX * apart).toFixed(1);
          const y = (piece.y + piece.awayY * apart + sway).toFixed(1);
          element.setAttribute('transform', `translate(${x} ${y}) rotate(${(piece.turn * apart).toFixed(1)})`);
          element.setAttribute('opacity', (1 - apart * 0.75).toFixed(2));
        });
      };
    },
  };
}

function assembly(context: SceneContext): Scene {
  const { width, height, slot } = context;
  if (isCompact(context)) return assemblyAt(width - 52, 62, 76, seedFor(slot));
  switch (slot) {
    case 0:
      return assemblyAt(width * 0.895, height / 2 + 30, Math.min(230, width * 0.16), 77);
    case 1:
      return assemblyAt(width * 0.8, 210, Math.min(270, width * 0.19), 91);
    case 2:
      return assemblyAt(width * 0.85, 150, Math.min(170, width * 0.12), 105);
  }
}

export const SCENES: Record<Exclude<SectionBackdropVariant, 'none'>, (context: SceneContext) => Scene> = {
  arc,
  scatter,
  stream,
  sparks,
  mosaic,
  compass,
  constellation,
  echo,
  assembly,
};
