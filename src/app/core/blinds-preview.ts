/** Persianas no lugar do carrossel de projetos, enquanto estão em teste: só com `?projetos=persianas` na URL. */
export function isBlindsPreview(document: Document): boolean {
  return new URLSearchParams(document.location?.search ?? '').get('projetos') === 'persianas';
}
