/** Apresentação do topo: com a foto de perfil ou só com texto. */
export const HERO_VARIANTS = [
  { id: 'photo', name: { pt: 'Com foto', en: 'With photo' } },
  { id: 'typographic', name: { pt: 'Sem foto', en: 'Without photo' } },
] as const;

export type HeroVariant = (typeof HERO_VARIANTS)[number]['id'];
