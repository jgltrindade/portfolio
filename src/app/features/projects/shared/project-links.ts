import { ChangeDetectionStrategy, Component, booleanAttribute, inject, input, output } from '@angular/core';
import { LanguageService } from '../../../core/services/language.service';
import { Project } from '../../../models/project.model';
import { Icon } from '../../../shared/components/icon/icon';

/** Links de um projeto. Com `single`, só o principal: a aplicação ou, se não estiver no ar, o código. */
@Component({
  selector: 'app-project-links',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--space-2);
    }

    .more {
      min-height: 2.5rem;
      padding: 0 var(--space-2);
      border: 0;
      background: none;
      font-size: var(--fs-sm);
      font-weight: 600;
      text-decoration: underline;
      text-decoration-color: var(--color-border-strong);
      text-underline-offset: 0.3em;
      cursor: pointer;

      &:hover {
        color: var(--color-accent);
        text-decoration-color: currentColor;
      }
    }
  `,
  template: `
    @let t = i18n.t();
    @let p = project();
    @if (p.demoUrl) {
      <a class="btn btn--primary btn--small" [href]="p.demoUrl" target="_blank" rel="noopener noreferrer">
        {{ t.projects.demo }}
        <span class="visually-hidden">{{ t.a11y.opensInNewTab }}</span>
        <app-icon name="external" />
      </a>
    }
    @if (p.repositoryUrl && !(single() && p.demoUrl)) {
      <a
        class="btn btn--small"
        [class.btn--primary]="single()"
        [href]="p.repositoryUrl"
        target="_blank"
        rel="noopener noreferrer"
      >
        <app-icon name="github" />
        {{ single() ? t.projects.preview.viewCode : t.projects.repository }}
        <span class="visually-hidden">{{ t.a11y.opensInNewTab }}</span>
      </a>
    }
    @if (more()) {
      <button type="button" class="more" (click)="details.emit()">
        {{ t.projects.preview.details }}
        <span class="visually-hidden">: {{ i18n.text(p.name) }}</span>
      </button>
    }
  `,
})
export class ProjectLinks {
  protected readonly i18n = inject(LanguageService);

  readonly project = input.required<Project>();
  readonly single = input(false, { transform: booleanAttribute });
  /** Mostra o botão "Detalhes", que abre o painel de project-details.ts. */
  readonly more = input(false, { transform: booleanAttribute });
  readonly details = output<void>();
}
