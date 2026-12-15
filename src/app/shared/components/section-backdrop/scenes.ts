import { SectionBackdropVariant } from '../../../models/section-backdrop.model';
import { Paint, bunting, comets, flock, helix, kaleidoscope, tide, tumble } from './canvas-scenes';
import { TURN, animatedGroup, isFree, seededRandom, triangle } from './geometry';
import { jellyfish } from './jellyfish-scene';
import { blackHole, whale } from './large-scenes';
import { SceneContext, isCompact, seedFor } from './scene-context';

/** Atualiza o desenho para o instante dado, em milissegundos. */
export type Frame = (time: number) => void;

/** Desenho em SVG: poucas formas, em geral animadas pelo CSS. */
export interface SvgScene {
  /** Conteúdo do SVG. Contém apenas formas geradas aqui, nunca texto do site. */
  markup: string;
  /** Só para os desenhos que não são animados por CSS. */
  createFrame?: (svg: SVGSVGElement) => Frame;
}

/** Desenho em canvas: muitas formas que mudam a cada quadro (canvas-scenes.ts, large-scenes.ts e jellyfish-scene.ts). */
export interface CanvasScene {
  paint: Paint;
}

export type Scene = SvgScene | CanvasScene;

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

function arc(context: SceneContext): SvgScene {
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

function scatter({ width, height, slot, content }: SceneContext): SvgScene {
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

function stream({ width, height, slot }: SceneContext): SvgScene {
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

/* D · Faíscas: soltam-se das linhas que abrem e fecham a seção e somem antes do conteúdo. */

/** Faíscas de uma das bordas; `inward` é o sentido do conteúdo: 1 desce do topo, -1 sobe da base. */
function sparksAt(edge: number, inward: 1 | -1, reach: number, width: number, random: () => number): string {
  let pile = '';
  const pileCount = Math.round(width / 15);
  for (let i = 0; i < pileCount; i++) {
    const size = (5 + random() ** 1.8 * 19) * 0.58;
    const x = ((i + random()) / pileCount) * width;
    const y = edge + inward * random() ** 2.4 * reach * 0.3;
    pile += triangle(x, y, size, random() * TURN, i, 0.6 + random() * 0.4);
  }

  let loose = '';
  const perWave = Math.max(3, Math.round(width / 130));
  for (let wave = 0; wave < 9; wave++) {
    let shards = '';
    for (let i = 0; i < perWave; i++) {
      const x = ((i + random()) / perWave) * width;
      const y = edge + inward * (random() * 14 - 4);
      shards += triangle(x, y, (3 + random() * 10) * 0.58, random() * TURN, i + wave, 0.9);
    }
    loose += animatedGroup('sb-spark', 9 + wave * 0.7, -wave * 1.9, shards, `--y:${(inward * (reach - 16)).toFixed(0)}px`);
  }
  return pile + loose;
}

function sparks({ width, height, slot, content }: SceneContext): SvgScene {
  const random = seededRandom(seedFor(slot));
  const boxes = content();
  const contentTop = Math.min(height, ...boxes.map((box) => box[1]));
  const contentBottom = Math.max(0, ...boxes.map((box) => box[3]));
  const reachFor = (space: number) => Math.max(40, Math.min(150, space - 26));
  return {
    markup:
      sparksAt(height, -1, reachFor(height - contentBottom), width, random) +
      sparksAt(0, 1, reachFor(contentTop), width, random),
  };
}

/* G · Constelação: triângulos ligados por linhas finas que se movem juntos. */

function constellation(context: SceneContext): SvgScene {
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
      return (time) => {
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

const onCanvas =
  (createPaint: (context: SceneContext) => Paint) =>
  (context: SceneContext): CanvasScene => ({ paint: createPaint(context) });

export const SCENES = {
  arc,
  scatter,
  stream,
  sparks,
  constellation,
  tide: onCanvas(tide),
  flock: onCanvas(flock),
  bunting: onCanvas(bunting),
  comets: onCanvas(comets),
  helix: onCanvas(helix),
  kaleidoscope: onCanvas(kaleidoscope),
  tumble: onCanvas(tumble),
  whale: onCanvas(whale),
  'black-hole': onCanvas(blackHole),
  jellyfish: onCanvas(jellyfish),
} satisfies Record<Exclude<SectionBackdropVariant, 'none'>, (context: SceneContext) => Scene>;
