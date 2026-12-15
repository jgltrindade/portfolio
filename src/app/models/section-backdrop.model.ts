/** Fundo de triângulos das seções sem malha (Sobre, Projetos e Formação). */
export const SECTION_BACKDROPS = [
  { id: 'arc', letter: 'A', name: { pt: 'Arco', en: 'Arc' } },
  { id: 'scatter', letter: 'B', name: { pt: 'Soltos', en: 'Scattered' } },
  { id: 'stream', letter: 'C', name: { pt: 'Corrente', en: 'Stream' } },
  { id: 'sparks', letter: 'D', name: { pt: 'Faíscas', en: 'Sparks' } },
  { id: 'tide', letter: 'E', name: { pt: 'Maré', en: 'Tide' } },
  { id: 'flock', letter: 'F', name: { pt: 'Revoada', en: 'Flock' } },
  { id: 'constellation', letter: 'G', name: { pt: 'Constelação', en: 'Constellation' } },
  { id: 'bunting', letter: 'H', name: { pt: 'Bandeirinhas', en: 'Bunting' } },
  { id: 'comets', letter: 'I', name: { pt: 'Cometas', en: 'Comets' } },
  { id: 'helix', letter: 'J', name: { pt: 'Hélice', en: 'Helix' } },
  { id: 'kaleidoscope', letter: 'K', name: { pt: 'Caleidoscópio', en: 'Kaleidoscope' } },
  { id: 'tumble', letter: 'L', name: { pt: 'Cambalhota', en: 'Tumble' } },
  { id: 'whale', letter: 'M', name: { pt: 'Baleia', en: 'Whale' } },
  { id: 'black-hole', letter: 'N', name: { pt: 'Buraco negro', en: 'Black hole' } },
  { id: 'jellyfish', letter: 'O', name: { pt: 'Águas-vivas', en: 'Jellyfish' } },
  { id: 'none', letter: '0', name: { pt: 'Sem fundo', en: 'No background' } },
] as const;

export type SectionBackdropVariant = (typeof SECTION_BACKDROPS)[number]['id'];

/** Posição da seção na página: 0 = Sobre, 1 = Projetos, 2 = Formação. Varia o lado e o desenho. */
export type BackdropSlot = 0 | 1 | 2;
