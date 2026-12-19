import { MESH_HOVERS, MeshHoverVariant } from '../../models/mesh-hover.model';
import {
  BackdropSlot,
  CHRISTMAS_BACKDROPS,
  GIANT_BACKDROPS,
  SECTION_BACKDROPS,
  SectionBackdropVariant,
  SectionBackdrops,
  isChristmasBackdrop,
  isChristmasSeason,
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

/** Os fundos do sorteio comum, em ordem aleatória. Os de Natal ficam de fora: entram só por `drawChristmas`. */
export function shuffledBackdrops(): SectionBackdropVariant[] {
  return shuffle(SECTION_BACKDROPS.map(({ id }) => id).filter((id) => id !== 'none' && !isChristmasBackdrop(id)));
}

/** O fundo de Natal da visita e a seção dele. */
export interface ChristmasDraw {
  slot: BackdropSlot;
  variant: SectionBackdropVariant;
}

/** Em dezembro, sorteia um dos fundos de Natal e a seção que o recebe; `null` no resto do ano. */
export function drawChristmas(today = new Date()): ChristmasDraw | null {
  if (!isChristmasSeason(today)) return null;
  return {
    slot: Math.floor(Math.random() * 3) as BackdropSlot,
    variant: shuffle(CHRISTMAS_BACKDROPS)[0],
  };
}

/**
 * Completa as seções sem fundo fixo (`null`) com os fundos de `order`, na ordem: nenhum repete um
 * fundo que já está na página, e um dos gigantes só entra se ainda não houver nenhum.
 * Com a mesma `order`, trocar o fundo de uma seção só muda outra se as duas passarem a coincidir.
 *
 * Com `christmas`, o fundo de Natal sorteado entra nessa seção (ou na próxima sem fundo fixo), a não
 * ser que a página já tenha um fundo de Natal escolhido.
 */
export function drawBackdrops(
  fixed: readonly (SectionBackdropVariant | null)[] = [null, null, null],
  order: readonly SectionBackdropVariant[] = shuffledBackdrops(),
  christmas: ChristmasDraw | null = drawChristmas(),
): SectionBackdrops {
  const slots = [...fixed];
  if (christmas !== null && !slots.some(isChristmasBackdrop)) {
    const free = [0, 1, 2].map((step) => (christmas.slot + step) % 3).find((slot) => slots[slot] === null);
    if (free !== undefined) slots[free] = christmas.variant;
  }
  const used = new Set(slots.filter((id) => id !== null));
  const isGiant = (id: SectionBackdropVariant) => GIANT_BACKDROPS.includes(id);
  let hasGiant = [...used].some(isGiant);
  const pick = (id: SectionBackdropVariant | null): SectionBackdropVariant => {
    if (id) return id;
    const next = order.find((option) => !used.has(option) && !(hasGiant && isGiant(option)))!;
    used.add(next);
    hasGiant ||= isGiant(next);
    return next;
  };
  return [pick(slots[0]), pick(slots[1]), pick(slots[2])];
}

/** Sorteia o efeito da malha, o mesmo para todas as seções. */
export function drawMeshHover(): MeshHoverVariant {
  return shuffle(MESH_HOVERS.map(({ id }) => id).filter((id) => id !== 'none'))[0];
}
