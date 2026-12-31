export const TURN = 2 * Math.PI;
const TONES = ['accent', 'mid', 'fill'] as const;

/** Retângulo ocupado por conteúdo, em coordenadas da seção: [esquerda, topo, direita, base]. */
export type Box = readonly [left: number, top: number, right: number, bottom: number];

/** Sorteio com semente fixa: o desenho é o mesmo a cada visita. */
export function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

export const clamp = (value: number): number => Math.min(1, Math.max(0, value));
/** Suaviza o começo e o fim de um valor de 0 a 1. */
export const ease = (value: number): number => value * value * (3 - 2 * value);

/** 0 sobre o conteúdo e 1 a partir de `distance` pixels dele: os triângulos quase somem atrás do texto. */
export function clearance(boxes: readonly Box[], x: number, y: number, distance: number): number {
  let nearest = distance;
  for (const [left, top, right, bottom] of boxes) {
    const gap = Math.hypot(Math.max(left - x, 0, x - right), Math.max(top - y, 0, y - bottom));
    if (gap < nearest) nearest = gap;
  }
  return nearest / distance;
}

/** Lado dos quadros do mapa de folga e distância, em px, em que o desenho já aparece por inteiro. */
const MAP_STEP = 10;
const CLEARANCE = 40;

/** `clearance` calculada uma vez para a seção toda: estes desenhos a consultam milhares de vezes por quadro. */
export function clearanceMap(
  width: number,
  height: number,
  boxes: readonly Box[],
): (x: number, y: number) => number {
  const columns = Math.ceil(width / MAP_STEP) + 1;
  const rows = Math.ceil(height / MAP_STEP) + 1;
  const map = new Float32Array(columns * rows);
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      map[row * columns + column] = clearance(boxes, column * MAP_STEP, row * MAP_STEP, CLEARANCE);
    }
  }
  const cell = (value: number, last: number) =>
    Math.min(last, Math.max(0, Math.round(value / MAP_STEP)));
  return (x, y) => map[cell(y, rows - 1) * columns + cell(x, columns - 1)];
}

/** Um em cada quatro triângulos é vazado; os demais alternam os três tons do tema. */
function toneClass(index: number): string {
  return `sb-${index % 4 === 3 ? 'outline' : TONES[index % 3]}`;
}

function trianglePath(x: number, y: number, radius: number, tilt: number): string {
  const points = [0, 1, 2].map((corner) => {
    const angle = tilt + (corner * TURN) / 3;
    return `${(x + radius * Math.cos(angle)).toFixed(1)} ${(y + radius * Math.sin(angle)).toFixed(1)}`;
  });
  return `M${points.join('L')}Z`;
}

export function triangle(
  x: number,
  y: number,
  radius: number,
  tilt: number,
  index: number,
  opacity: number,
  extra: { className?: string; style?: string } = {},
): string {
  const className = extra.className ? ` ${extra.className}` : '';
  const style = extra.style ? ` style="${extra.style}"` : '';
  return `<path d="${trianglePath(x, y, radius, tilt)}" class="${toneClass(index)}${className}" opacity="${opacity.toFixed(2)}"${style}/>`;
}

/** Grupo animado por uma classe, com duração e atraso próprios (em segundos). */
export function animatedGroup(className: string, duration: number, delay: number, content: string, vars = ''): string {
  return `<g class="${className}" style="--d:${duration.toFixed(2)}s;--l:${delay.toFixed(2)}s;${vars}">${content}</g>`;
}

export function isFree(boxes: readonly Box[], x: number, y: number, margin: number): boolean {
  return !boxes.some(
    ([left, top, right, bottom]) =>
      x > left - margin && x < right + margin && y > top - margin && y < bottom + margin,
  );
}

/**
 * Mede textos, cards, botões e imagens da seção, já na posição final da animação de surgimento e sem o
 * deslocamento da transição entre as seções (`.is-measuring`, em styles.scss). `within` limita a medição à
 * parte da seção com esse seletor.
 */
export function measureContent(section: Element, origin: DOMRect, within?: string): Box[] {
  const root = within ? section.querySelector(within) : section;
  if (!root) return [];
  section.classList.add('is-measuring');
  const offsets = new Map<Element, DOMMatrix>();
  const toBox = (rect: DOMRect, element: Element): Box => {
    const reveal = element.closest('.reveal');
    if (reveal && !offsets.has(reveal)) {
      offsets.set(reveal, new DOMMatrix(getComputedStyle(reveal).transform));
    }
    const offset = reveal ? offsets.get(reveal)! : { e: 0, f: 0 };
    const x = origin.left + offset.e;
    const y = origin.top + offset.f;
    return [rect.left - x, rect.top - y, rect.right - x, rect.bottom - y];
  };

  const boxes: Box[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const parent = node.parentElement;
    if (!node.textContent?.trim() || !parent || parent.closest('.visually-hidden')) continue;
    range.selectNodeContents(node);
    for (const rect of range.getClientRects()) if (rect.width) boxes.push(toBox(rect, parent));
  }
  for (const element of root.querySelectorAll('article, button, img')) {
    const rect = element.getBoundingClientRect();
    if (rect.width) boxes.push(toBox(rect, element));
  }
  section.classList.remove('is-measuring');
  return boxes;
}
