import { BackdropSlot } from '../../../models/section-backdrop.model';
import { Box } from './geometry';

/** O que um desenho sabe sobre a seção em que aparece. */
export interface SceneContext {
  width: number;
  height: number;
  slot: BackdropSlot;
  /** Áreas com conteúdo, de toda a seção ou só da parte com o seletor; chamada só pelos desenhos que desviam dele. */
  content: (within?: string) => Box[];
}

const COMPACT_WIDTH = 768;
export const isCompact = (context: SceneContext): boolean => context.width < COMPACT_WIDTH;
export const seedFor = (slot: BackdropSlot): number => 77 + slot * 14;
