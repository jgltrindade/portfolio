import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { LanguageService } from '../../../core/services/language.service';
import { Project } from '../../../models/project.model';
import { Icon } from '../../../shared/components/icon/icon';

/** Setas e um triângulo para cada projeto, para trocar de projeto nas versões em teste. */
@Component({
  selector: 'app-project-nav',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './project-nav.scss',
  host: { role: 'group', '[attr.aria-label]': 'i18n.t().projects.preview.choose' },
  template: `
    @let c = i18n.t().projects.carousel;
    <button type="button" class="arrow" [attr.aria-label]="c.prev" (click)="step.emit(-1)">
      <app-icon name="chevron-left" />
    </button>
    <span class="marks">
      @for (project of projects(); track project.id; let i = $index) {
        <button
          type="button"
          [attr.aria-label]="c.goTo + ': ' + i18n.text(project.name)"
          [attr.aria-current]="i === active() ? 'true' : null"
          (click)="choose.emit(i)"
        ></button>
      }
    </span>
    <button type="button" class="arrow" [attr.aria-label]="c.next" (click)="step.emit(1)">
      <app-icon name="chevron-right" />
    </button>
  `,
})
export class ProjectNav {
  protected readonly i18n = inject(LanguageService);

  readonly projects = input.required<Project[]>();
  readonly active = input.required<number>();
  /** Projeto anterior (-1) ou próximo (1). */
  readonly step = output<number>();
  readonly choose = output<number>();
}
