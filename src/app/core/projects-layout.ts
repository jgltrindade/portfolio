/** Formas de mostrar os projetos. O carrossel é a do site; as outras estão em teste. */
export type ProjectsLayout = 'carousel' | 'blinds' | 'deck' | 'tuner';

const LAYOUTS: Record<string, ProjectsLayout> = {
  persianas: 'blinds',
  baralho: 'deck',
  sintonia: 'tuner',
};

/** Lê a forma escolhida na URL (ex.: `?projetos=baralho`). Sem o parâmetro, vale o carrossel. */
export function readProjectsLayout(document: Document): ProjectsLayout {
  const name = new URLSearchParams(document.location?.search ?? '').get('projetos') ?? '';
  return Object.hasOwn(LAYOUTS, name) ? LAYOUTS[name] : 'carousel';
}
