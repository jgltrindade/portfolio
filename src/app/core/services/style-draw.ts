import { MESH_HOVERS, MeshHoverVariant } from '../../models/mesh-hover.model';
import {
  BackdropSlot,
  CHRISTMAS_BACKDROP,
  GIANT_BACKDROPS,
  SECTION_BACKDROPS,
  SectionBackdropVariant,
  SectionBackdrops,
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

/** Os fundos do sorteio comum, em ordem aleatória. O Natal fica de fora: entra só por `christmasSlot`. */
export function shuffledBackdrops(): SectionBackdropVariant[] {
  return shuffle(SECTION_BACKDROPS.map(({ id }) => id).filter((id) => id !== 'none' && id !== CHRISTMAS_BACKDROP));
}

/** Em dezembro, a seção sorteada para o Natal; `null` no resto do ano. */
export function christmasSlot(today = new Date()): BackdropSlot | null {
  return isChristmasSeason(today) ? (Math.floor(Math.random() * 3) as BackdropSlot) : null;
}

/**
 * Completa as seções sem fundo fixo (`null`) com os fundos de `order`, na ordem: nenhum repete um
 * fundo que já está na página, e um dos gigantes só entra se ainda não houver nenhum.
 * Com a mesma `order`, trocar o fundo de uma seção só muda outra se as duas passarem a coincidir.
 *
 * Com `christmas`, o Natal entra nessa seção (ou na próxima sem fundo fixo), a não ser que já esteja na página.
 */
export function drawBackdrops(
  fixed: readonly (SectionBackdropVariant | null)[] = [null, null, null],
  order: readonly SectionBackdropVariant[] = shuffledBackdrops(),
  christmas: BackdropSlot | null = christmasSlot(),
): SectionBackdrops {
  const slots = [...fixed];
  if (christmas !== null && !slots.includes(CHRISTMAS_BACKDROP)) {
    const free = [0, 1, 2].map((step) => (christmas + step) % 3).find((slot) => slots[slot] === null);
    if (free !== undefined) slots[free] = CHRISTMAS_BACKDROP;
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
