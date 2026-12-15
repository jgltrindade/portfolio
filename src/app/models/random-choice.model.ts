/** Opção que sorteia o estilo a cada carregamento da página. */
export const RANDOM = { id: 'random', name: { pt: 'Aleatório', en: 'Random' } } as const;

export type RandomChoice = typeof RANDOM.id;
