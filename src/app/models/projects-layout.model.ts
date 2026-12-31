/** Formas de mostrar os projetos; o `id` é o valor na URL. O carrossel é a do site, as outras estão em teste. */
export const PROJECTS_LAYOUTS = [
  { id: 'carrossel', name: { pt: 'Carrossel', en: 'Carousel' } },
  { id: 'persianas', name: { pt: 'Persianas', en: 'Blinds' } },
  { id: 'baralho', name: { pt: 'Baralho', en: 'Card deck' } },
  { id: 'sintonia', name: { pt: 'Sintonia', en: 'Radio tuner' } },
  { id: 'codigo', name: { pt: 'Código', en: 'Code' } },
  { id: 'marca', name: { pt: 'Marca', en: 'Brand' } },
  { id: 'grade', name: { pt: 'Grade viva', en: 'Living grid' } },
  { id: 'api', name: { pt: 'API', en: 'API' } },
  { id: 'detalhe', name: { pt: 'Detalhe', en: 'Close-up' } },
  { id: 'legenda', name: { pt: 'Uma legenda', en: 'One caption' } },
] as const;

export type ProjectsLayout = (typeof PROJECTS_LAYOUTS)[number]['id'];
