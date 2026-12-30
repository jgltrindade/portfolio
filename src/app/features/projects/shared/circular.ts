/** Posição dentro de uma lista em círculo: aceita qualquer inteiro, inclusive negativo. */
export const wrap = (value: number, length: number): number => ((value % length) + length) % length;

/** Passo mais curto, em círculo, para ir de `from` até o item `index`. */
export function shortestStep(from: number, index: number, length: number): number {
  const step = wrap(index - from, length);
  return step > length / 2 ? step - length : step;
}

/** Número entre 0 e 1 que parece aleatório, mas é sempre o mesmo para a mesma semente. */
export function noise(seed: number): number {
  const value = Math.sin(seed * 127.1 + 3.7) * 43758.5453;
  return value - Math.floor(value);
}

export const clamp = (value: number, min = 0, max = 1): number => Math.min(max, Math.max(min, value));
