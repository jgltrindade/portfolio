import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LanguageService } from '../../../core/services/language.service';
import { LANGS } from '../../../models/localized.model';

/** Seletor de idioma PT/EN em formato segmentado, usado no header. */
@Component({
  selector: 'app-lang-switch',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'group', '[attr.aria-label]': 'i18n.t().a11y.language' },
  styles: `
    @use 'mixins' as *;

    :host {
      display: inline-flex;
      padding: 3px;
      border-radius: var(--radius-pill);
      background: var(--glass-active);
    }

    button {
      min-width: 2.5rem;
      min-height: 2rem;
      padding: 0 var(--space-2);
      border: 0;
      border-radius: var(--radius-pill);
      background: transparent;
      color: var(--color-muted);
      font-family: var(--font-mono);
      font-size: var(--fs-xs);
      cursor: pointer;
      transition:
        background-color var(--dur-fast) var(--ease),
        color var(--dur-fast) var(--ease);

      &:hover {
        color: var(--color-text);
      }

      &.is-active {
        background: var(--color-text);
        color: var(--color-bg);
      }

      @include below-md {
        min-width: 2.25rem;
      }
    }
  `,
  template: `
    @let t = i18n.t();
    @for (code of langs; track code) {
      <button
        type="button"
        [class.is-active]="i18n.lang() === code"
        [attr.aria-pressed]="i18n.lang() === code"
        [attr.aria-label]="code === 'pt' ? t.a11y.switchToPt : t.a11y.switchToEn"
        [attr.lang]="code === 'pt' ? 'pt-BR' : 'en'"
        (click)="i18n.set(code)"
      >
        {{ code.toUpperCase() }}
      </button>
    }
  `,
})
export class LangSwitch {
  protected readonly i18n = inject(LanguageService);
  protected readonly langs = LANGS;
}
