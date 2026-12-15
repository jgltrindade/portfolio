/** Reação da malha de fundo à passagem do mouse. */
export const MESH_HOVERS = [
  { id: 'glow', name: 'Luz' },
  { id: 'lift', name: 'Elevar' },
  { id: 'sink', name: 'Afundar' },
  { id: 'none', name: 'Sem efeito' },
] as const;

export type MeshHoverVariant = (typeof MESH_HOVERS)[number]['id'];
