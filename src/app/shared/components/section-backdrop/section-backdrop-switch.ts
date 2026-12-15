import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MeshHoverService } from '../../../core/services/mesh-hover.service';
import { SectionBackdropService } from '../../../core/services/section-backdrop.service';
import { MESH_HOVERS, MeshHoverVariant } from '../../../models/mesh-hover.model';
import { SECTION_BACKDROPS, SectionBackdropVariant } from '../../../models/section-backdrop.model';

/** Alternador do fundo das seções e do efeito da malha — exibido somente em `ng serve` (isDevMode), para comparar as versões. */
@Component({
  selector: 'app-section-backdrop-switch',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host {
      position: fixed;
      left: var(--space-4);
      bottom: var(--space-4);
      z-index: 40;
      display: flex;
      gap: var(--space-4);
      padding: var(--space-2) var(--space-2) var(--space-2) var(--space-4);
      border: var(--border-width) solid var(--color-border-strong);
      border-radius: var(--radius-pill);
      background: var(--color-surface);
      font-size: var(--fs-xs);
    }

    // No celular, fica acima do alternador do hero.
    @media (max-width: 47.99rem) {
      :host {
        bottom: calc(var(--space-4) + 4rem);
      }
    }

    label {
      display: flex;
      align-items: center;
      gap: var(--space-2);
    }

    select {
      min-height: 2rem;
      padding: 0 var(--space-3);
      border: 0;
      border-radius: var(--radius-pill);
      background: var(--color-accent-fill);
      color: var(--color-accent-contrast);
      font: inherit;
      cursor: pointer;
    }
  `,
  template: `
    <label>
      <span class="mono-label">Fundo</span>
      <select #select (change)="choose(select.value)">
        @for (option of options; track option.id) {
          <option [value]="option.id" [selected]="option.id === backdrop.variant()">
            {{ option.letter }} · {{ option.name }}
          </option>
        }
      </select>
    </label>
    <label>
      <span class="mono-label">Malha</span>
      <select #mesh (change)="chooseMesh(mesh.value)">
        @for (option of meshOptions; track option.id) {
          <option [value]="option.id" [selected]="option.id === meshHover.variant()">{{ option.name }}</option>
        }
      </select>
    </label>
  `,
})
export class SectionBackdropSwitch {
  protected readonly backdrop = inject(SectionBackdropService);
  protected readonly options = SECTION_BACKDROPS;
  protected readonly meshHover = inject(MeshHoverService);
  protected readonly meshOptions = MESH_HOVERS;

  protected choose(id: string): void {
    this.backdrop.variant.set(id as SectionBackdropVariant);
  }

  protected chooseMesh(id: string): void {
    this.meshHover.variant.set(id as MeshHoverVariant);
  }
}
