/** Fundo de triângulos das seções sem malha (Sobre, Projetos e Formação). */
export const SECTION_BACKDROPS = [
  { id: 'arc', letter: 'A', name: { pt: 'Arco', en: 'Arc' } },
  { id: 'scatter', letter: 'B', name: { pt: 'Soltos', en: 'Scattered' } },
  { id: 'stream', letter: 'C', name: { pt: 'Corrente', en: 'Stream' } },
  { id: 'sparks', letter: 'D', name: { pt: 'Faíscas', en: 'Sparks' } },
  { id: 'mosaic', letter: 'E', name: { pt: 'Mosaico', en: 'Mosaic' } },
  { id: 'compass', letter: 'F', name: { pt: 'Bússola', en: 'Compass' } },
  { id: 'constellation', letter: 'G', name: { pt: 'Constelação', en: 'Constellation' } },
  { id: 'echo', letter: 'H', name: { pt: 'Eco', en: 'Echo' } },
  { id: 'assembly', letter: 'I', name: { pt: 'Montagem', en: 'Assembly' } },
  { id: 'none', letter: '0', name: { pt: 'Sem fundo', en: 'No background' } },
] as const;

export type SectionBackdropVariant = (typeof SECTION_BACKDROPS)[number]['id'];

/** Posição da seção na página: 0 = Sobre, 1 = Projetos, 2 = Formação. Varia o lado e o desenho. */
export type BackdropSlot = 0 | 1 | 2;
