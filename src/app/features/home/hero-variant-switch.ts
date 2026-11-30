import { ChangeDetectionStrategy, Component, inject, model } from '@angular/core';
import { LanguageService } from '../../core/services/language.service';
import { HeroVariant } from '../../models/profile.model';

/** Alternador de variante do hero — exibido somente em `ng serve` (isDevMode), para comparar as versões. */
@Component({
  selector: 'app-hero-variant-switch',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'group', '[attr.aria-label]': 'i18n.t().hero.variantSwitch' },
  styles: `
    :host {
      position: fixed;
      right: var(--space-4);
      bottom: var(--space-4);
      z-index: 40;
      display: flex;
      align-items: center;
      gap: var(--space-2);
      padding: var(--space-2) var(--space-2) var(--space-2) var(--space-4);
      border: var(--border-width) solid var(--color-border-strong);
      border-radius: var(--radius-pill);
      background: var(--color-surface);
      font-size: var(--fs-xs);
    }

    button {
      min-height: 2rem;
      padding: 0 var(--space-3);
      border: 0;
      border-radius: var(--radius-pill);
      background: transparent;
      cursor: pointer;
    }

    button[aria-pressed='true'] {
      background: var(--color-accent-fill);
      color: var(--color-accent-contrast);
    }
  `,
  template: `
    @let t = i18n.t();
    <span class="mono-label">Hero</span>
    <button
      type="button"
      [attr.aria-pressed]="variant() === 'typographic'"
      (click)="variant.set('typographic')"
    >
      {{ t.hero.variantTypographic }}
    </button>
    <button type="button" [attr.aria-pressed]="variant() === 'photo'" (click)="variant.set('photo')">
      {{ t.hero.variantPhoto }}
    </button>
  `,
})
export class HeroVariantSwitch {
  protected readonly i18n = inject(LanguageService);
  readonly variant = model.required<HeroVariant>();
}
