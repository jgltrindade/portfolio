/** Fundo de triângulos das seções sem malha (Sobre, Projetos e Formação). */
export const SECTION_BACKDROPS = [
  { id: 'arc', letter: 'A', name: 'Arco' },
  { id: 'scatter', letter: 'B', name: 'Soltos' },
  { id: 'stream', letter: 'C', name: 'Corrente' },
  { id: 'sparks', letter: 'D', name: 'Faíscas' },
  { id: 'mosaic', letter: 'E', name: 'Mosaico' },
  { id: 'compass', letter: 'F', name: 'Bússola' },
  { id: 'constellation', letter: 'G', name: 'Constelação' },
  { id: 'echo', letter: 'H', name: 'Eco' },
  { id: 'assembly', letter: 'I', name: 'Montagem' },
  { id: 'none', letter: '0', name: 'Sem fundo' },
] as const;

export type SectionBackdropVariant = (typeof SECTION_BACKDROPS)[number]['id'];

/** Posição da seção na página: 0 = Sobre, 1 = Projetos, 2 = Formação. Varia o lado e o desenho. */
export type BackdropSlot = 0 | 1 | 2;
