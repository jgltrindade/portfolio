import { MESH_HOVERS, MeshHoverVariant } from '../../models/mesh-hover.model';
import {
  GIANT_BACKDROPS,
  SECTION_BACKDROPS,
  SectionBackdropVariant,
  SectionBackdrops,
} from '../../models/section-backdrop.model';

/** Copia a lista em ordem aleatória (Fisher–Yates). */
function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Os fundos que o sorteio pode usar, em ordem aleatória. */
export function shuffledBackdrops(): SectionBackdropVariant[] {
  return shuffle(SECTION_BACKDROPS.map(({ id }) => id).filter((id) => id !== 'none'));
}

/**
 * Completa as seções sem fundo fixo (`null`) com os fundos de `order`, na ordem: nenhum repete um
 * fundo que já está na página, e um dos gigantes só entra se ainda não houver nenhum.
 * Com a mesma `order`, trocar o fundo de uma seção só muda outra se as duas passarem a coincidir.
 */
export function drawBackdrops(
  fixed: readonly (SectionBackdropVariant | null)[] = [null, null, null],
  order: readonly SectionBackdropVariant[] = shuffledBackdrops(),
): SectionBackdrops {
  const used = new Set(fixed.filter((id) => id !== null));
  const isGiant = (id: SectionBackdropVariant) => GIANT_BACKDROPS.includes(id);
  let hasGiant = [...used].some(isGiant);
  const pick = (id: SectionBackdropVariant | null): SectionBackdropVariant => {
    if (id) return id;
    const next = order.find((option) => !used.has(option) && !(hasGiant && isGiant(option)))!;
    used.add(next);
    hasGiant ||= isGiant(next);
    return next;
  };
  return [pick(fixed[0]), pick(fixed[1]), pick(fixed[2])];
}

/** Sorteia o efeito da malha, o mesmo para todas as seções. */
export function drawMeshHover(): MeshHoverVariant {
  return shuffle(MESH_HOVERS.map(({ id }) => id).filter((id) => id !== 'none'))[0];
}
