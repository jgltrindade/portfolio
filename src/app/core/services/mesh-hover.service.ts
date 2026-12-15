import { DOCUMENT, Injectable, computed, inject, signal } from '@angular/core';
import { profile } from '../../data/portfolio-content';
import { MESH_HOVERS, MeshHoverChoice, MeshHoverVariant } from '../../models/mesh-hover.model';
import { RANDOM } from '../../models/random-choice.model';
import { drawMeshHover } from './style-draw';

/**
 * Efeito do mouse sobre a malha, igual em todas as seções: sorteado ou fixo. O padrão vem de
 * `profile.meshHover` e pode ser sobrescrito pela URL (ex.: `?mesh=fabric`).
 */
@Injectable({ providedIn: 'root' })
export class MeshHoverService {
  private readonly document = inject(DOCUMENT);

  readonly choice = signal<MeshHoverChoice>(this.initialChoice());

  /** O computed guarda o resultado: só há novo sorteio quando a página recarrega ou a escolha muda. */
  readonly variant = computed<MeshHoverVariant>(() => {
    const choice = this.choice();
    return choice === 'random' ? drawMeshHover() : choice;
  });

  private initialChoice(): MeshHoverChoice {
    const param = new URLSearchParams(this.document.location?.search ?? '').get('mesh');
    if (param === RANDOM.id) return param;
    return MESH_HOVERS.find(({ id }) => id === param)?.id ?? profile.meshHover;
  }
}
