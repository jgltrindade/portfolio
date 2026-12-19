import { RandomChoice } from './random-choice.model';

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
  { id: 'christmas', letter: 'P', name: { pt: 'Natal: pinheiro', en: 'Christmas: tree' } },
  { id: 'gift', letter: 'Q', name: { pt: 'Natal: presente', en: 'Christmas: gift' } },
  { id: 'baubles', letter: 'R', name: { pt: 'Natal: enfeites', en: 'Christmas: baubles' } },
  { id: 'none', letter: '0', name: { pt: 'Sem fundo', en: 'No background' } },
] as const;

export type SectionBackdropVariant = (typeof SECTION_BACKDROPS)[number]['id'];
export type SectionBackdropChoice = SectionBackdropVariant | RandomChoice;

/** Fundos que ocupam a seção inteira: o sorteio põe no máximo um deles na página. */
export const GIANT_BACKDROPS: readonly SectionBackdropVariant[] = ['whale', 'black-hole', 'jellyfish'];

/**
 * Fundos natalinos: ficam fora do sorteio comum. Em dezembro, o sorteio sempre põe um deles, também
 * sorteado, em uma das seções, e nunca mais de um na página; no resto do ano, só aparecem se forem
 * escolhidos (painel de estilos ou URL).
 */
export const CHRISTMAS_BACKDROPS: readonly SectionBackdropVariant[] = ['christmas', 'gift', 'baubles'];
export const isChristmasBackdrop = (id: SectionBackdropVariant | null): boolean =>
  id !== null && CHRISTMAS_BACKDROPS.includes(id);
export const isChristmasSeason = (today: Date): boolean => today.getMonth() === 11;

/** Posição da seção na página: 0 = Sobre, 1 = Projetos, 2 = Formação. Varia o lado e o desenho. */
export type BackdropSlot = 0 | 1 | 2;

/** As seções com fundo, na ordem de `BackdropSlot`; também o sufixo do parâmetro na URL (`?backdrop-about=`). */
export const BACKDROP_SECTIONS = ['about', 'projects', 'education'] as const;

/** A escolha de cada seção, fixa ou aleatória, na ordem de `BackdropSlot`. */
export type SectionBackdropChoices = readonly [
  about: SectionBackdropChoice,
  projects: SectionBackdropChoice,
  education: SectionBackdropChoice,
];

/** O fundo de cada seção, na ordem de `BackdropSlot`. */
export type SectionBackdrops = readonly [
  about: SectionBackdropVariant,
  projects: SectionBackdropVariant,
  education: SectionBackdropVariant,
];
