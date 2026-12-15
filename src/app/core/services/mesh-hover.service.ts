import { DOCUMENT, Injectable, inject, signal } from '@angular/core';
import { profile } from '../../data/portfolio-content';
import { MESH_HOVERS, MeshHoverVariant } from '../../models/mesh-hover.model';

/**
 * Efeito do mouse sobre a malha. O padrão vem de `profile.meshHover` e pode ser
 * sobrescrito pela URL (`?mesh=glow`, `?mesh=lift` ou `?mesh=sink`).
 */
@Injectable({ providedIn: 'root' })
export class MeshHoverService {
  private readonly document = inject(DOCUMENT);

  readonly variant = signal<MeshHoverVariant>(this.initialVariant());

  private initialVariant(): MeshHoverVariant {
    const param = new URLSearchParams(this.document.location?.search ?? '').get('mesh');
    return MESH_HOVERS.find(({ id }) => id === param)?.id ?? profile.meshHover;
  }
}
