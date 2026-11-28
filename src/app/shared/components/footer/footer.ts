import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LanguageService } from '../../../core/services/language.service';
import { profile } from '../../../data/portfolio-content';
import { Icon } from '../icon/icon';

@Component({
  selector: 'app-footer',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host {
      display: block;
      border-top: var(--border-width) solid var(--color-border);
    }

    .footer {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-3) var(--space-6);
      padding-block: var(--space-6);
      color: var(--color-muted);
      font-size: var(--fs-sm);
    }

    .footer p {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-1) var(--space-3);
    }

    .top {
      color: var(--color-muted);
      font-size: var(--fs-sm);
      --icon-size: 1rem;
    }
  `,
  template: `
    @let t = i18n.t();
    <footer class="container footer">
      <p>
        <span>© {{ year }} {{ name }}</span>
        <span>{{ t.footer.builtWith }}</span>
      </p>
      <a class="text-link top" href="#top">
        {{ t.footer.backToTop }}
        <app-icon name="arrow-up" />
      </a>
    </footer>
  `,
})
export class Footer {
  protected readonly i18n = inject(LanguageService);
  protected readonly year = new Date().getFullYear();
  protected readonly name = profile.fullName;
}
