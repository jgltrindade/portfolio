import { RandomChoice } from './random-choice.model';

/** Reação da malha de fundo à passagem do mouse ou, no celular, ao toque. */
export const MESH_HOVERS = [
  { id: 'glow', name: { pt: 'Luz', en: 'Light' } },
  { id: 'lift', name: { pt: 'Elevar', en: 'Raise' } },
  { id: 'sink', name: { pt: 'Afundar', en: 'Sink' } },
  { id: 'wave', name: { pt: 'Onda', en: 'Wave' } },
  { id: 'fabric', name: { pt: 'Tecido', en: 'Fabric' } },
  { id: 'pulse', name: { pt: 'Pulso', en: 'Pulse' } },
  { id: 'flip', name: { pt: 'Virada', en: 'Flip' } },
  { id: 'shatter', name: { pt: 'Fragmentos', en: 'Shards' } },
  { id: 'detail', name: { pt: 'Detalhe', en: 'Detail' } },
  { id: 'snake', name: { pt: 'Cobrinha', en: 'Snake' } },
  { id: 'life', name: { pt: 'Vida', en: 'Life' } },
  { id: 'city', name: { pt: 'Cidade', en: 'City' } },
  { id: 'none', name: { pt: 'Sem efeito', en: 'No effect' } },
] as const;

export type MeshHoverVariant = (typeof MESH_HOVERS)[number]['id'];
export type MeshHoverChoice = MeshHoverVariant | RandomChoice;
