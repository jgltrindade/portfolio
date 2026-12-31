/** Divide `count` itens, na ordem, em fileiras de até `max`, do tamanho mais parecido possível (as maiores antes). */
export function splitRows(count: number, max: number): number[][] {
  const rows = Math.ceil(count / max);
  const items = Array.from({ length: count }, (_, i) => i);
  return Array.from({ length: rows }, (_, row) => {
    const size = Math.ceil((count - row) / rows);
    return items.splice(0, size);
  });
}
