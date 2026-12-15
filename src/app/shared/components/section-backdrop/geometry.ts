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

/** Um em cada quatro triângulos é vazado; os demais alternam os três tons do tema. */
export function toneClass(index: number): string {
  return `sb-${index % 4 === 3 ? 'outline' : TONES[index % 3]}`;
}

export function trianglePath(x: number, y: number, radius: number, tilt: number): string {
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

/** Mede textos, cards, botões e imagens da seção, já na posição final da animação de surgimento. */
export function measureContent(section: Element, origin: DOMRect): Box[] {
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
  const walker = document.createTreeWalker(section, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const parent = node.parentElement;
    if (!node.textContent?.trim() || !parent || parent.closest('.visually-hidden')) continue;
    range.selectNodeContents(node);
    for (const rect of range.getClientRects()) if (rect.width) boxes.push(toBox(rect, parent));
  }
  for (const element of section.querySelectorAll('article, button, img')) {
    const rect = element.getBoundingClientRect();
    if (rect.width) boxes.push(toBox(rect, element));
  }
  return boxes;
}
