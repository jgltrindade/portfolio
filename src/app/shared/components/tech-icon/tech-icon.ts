import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TECH_ICONS, TECH_ICON_BY_NAME, TechIconDef } from './tech-icons';

/**
 * Ícone monocromático de uma tecnologia, a partir do nome exibido (ex.: "C#", "Angular").
 * Decorativo (aria-hidden): o nome da tecnologia é o texto ao lado.
 * Tecnologias sem ícone não renderizam nada.
 */
@Component({
  selector: 'app-tech-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true', '[class.is-empty]': '!icon()' },
  styles: `
    :host {
      display: inline-flex;
      flex-shrink: 0;
      width: 1.05em;
      height: 1.05em;
      margin-right: 0.5em;
      opacity: 0.9;
    }

    :host(.is-empty) {
      display: none;
    }

    svg {
      width: 100%;
      height: 100%;
    }
  `,
  template: `
    @if (icon(); as def) {
      <svg
        [attr.viewBox]="def.viewBox"
        [attr.fill]="def.stroke ? 'none' : 'currentColor'"
        [attr.stroke]="def.stroke ? 'currentColor' : null"
        [attr.stroke-width]="def.stroke ? 2 : null"
        stroke-linecap="round"
        stroke-linejoin="round"
        focusable="false"
      >
        @for (d of def.paths; track $index) {
          <path [attr.d]="d" />
        }
      </svg>
    }
  `,
})
export class TechIcon {
  /** Nome da tecnologia como aparece no site. */
  readonly name = input.required<string>();

  protected readonly icon = computed<TechIconDef | null>(() => {
    const key = TECH_ICON_BY_NAME[this.name()];
    return key ? TECH_ICONS[key] : null;
  });
}
