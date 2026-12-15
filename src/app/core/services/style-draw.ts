import { MESH_HOVERS, MeshHoverVariant } from '../../models/mesh-hover.model';
import {
  GIANT_BACKDROPS,
  SECTION_BACKDROPS,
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

/** Sorteia um fundo diferente para cada seção, com no máximo um dos gigantes na página. */
export function drawBackdrops(): SectionBackdrops {
  const shuffled = shuffle(SECTION_BACKDROPS.map(({ id }) => id).filter((id) => id !== 'none'));
  const giant = shuffled.find((id) => GIANT_BACKDROPS.includes(id));
  const [about, projects, education] = shuffled.filter(
    (id) => id === giant || !GIANT_BACKDROPS.includes(id),
  );
  return [about, projects, education];
}

/** Sorteia o efeito da malha, o mesmo para todas as seções. */
export function drawMeshHover(): MeshHoverVariant {
  return shuffle(MESH_HOVERS.map(({ id }) => id).filter((id) => id !== 'none'))[0];
}
