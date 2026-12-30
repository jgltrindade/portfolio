/** Formas de mostrar os projetos; o `id` é o valor na URL. O carrossel é a do site, as outras estão em teste. */
export const PROJECTS_LAYOUTS = [
  { id: 'carrossel', name: { pt: 'Carrossel', en: 'Carousel' } },
  { id: 'persianas', name: { pt: 'Persianas', en: 'Blinds' } },
  { id: 'baralho', name: { pt: 'Baralho', en: 'Card deck' } },
  { id: 'sintonia', name: { pt: 'Sintonia', en: 'Radio tuner' } },
] as const;

export type ProjectsLayout = (typeof PROJECTS_LAYOUTS)[number]['id'];
