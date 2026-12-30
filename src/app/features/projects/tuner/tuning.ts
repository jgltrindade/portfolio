/** Situação do rádio em uma posição do mostrador (0 é a primeira estação, 0.5 é o meio até a segunda). */
export interface Tuning {
  /** Estações dos dois lados da agulha, sem dar a volta na lista. */
  from: number;
  to: number;
  /** Quanto já andou de `from` até `to`, de 0 a 1. */
  mix: number;
  /** Chiado, de 0 (sintonizado) a 1. */
  noise: number;
}

/** Tão perto da estação que já não há chiado. */
const TUNED = 0.004;

export function tuningAt(position: number): Tuning {
  const nearest = Math.round(position);
  if (Math.abs(position - nearest) < TUNED) return { from: nearest, to: nearest + 1, mix: 0, noise: 0 };
  const from = Math.floor(position);
  const mix = position - from;
  return { from, to: from + 1, mix, noise: Math.min(1, Math.sin(Math.PI * mix) * 1.25) };
}

/** Densidade de pixels dos canvas: acima de 2 custa mais e não aparece. */
const MAX_PIXEL_RATIO = 2;

/** Ajusta o canvas ao tamanho dele na página e devolve o contexto, em pixels de CSS. */
export function fitCanvas(
  canvas: HTMLCanvasElement,
  window: Window,
): { context: CanvasRenderingContext2D; width: number; height: number } | null {
  const context = canvas.getContext('2d');
  if (!context) return null;
  const { clientWidth: width, clientHeight: height } = canvas;
  const ratio = Math.min(MAX_PIXEL_RATIO, window.devicePixelRatio);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { context, width, height };
}

/** Triângulo com a base embaixo (ou a ponta, com `height` negativo), somado ao caminho atual. */
export function addTriangle(context: CanvasPath, x: number, base: number, width: number, height: number): void {
  context.moveTo(x - width / 2, base);
  context.lineTo(x + width / 2, base);
  context.lineTo(x, base - height);
  context.closePath();
}
