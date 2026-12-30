import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal } from '@angular/core';
import { LanguageService } from '../../../core/services/language.service';
import { Project } from '../../../models/project.model';
import { Icon } from '../../../shared/components/icon/icon';
import { ProjectGallery } from '../../../shared/components/project-gallery/project-gallery';
import { SkillTag } from '../../../shared/components/skill-tag/skill-tag';

type Tab = 'summary' | 'highlights';

/** Card aberto das Persianas: galeria, links e, em duas abas, o resumo com a stack e o que foi feito. */
@Component({
  selector: 'app-blind-card',
  imports: [Icon, ProjectGallery, SkillTag],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './blind-card.html',
  styleUrl: './blind-card.scss',
})
export class BlindCard {
  protected readonly i18n = inject(LanguageService);

  readonly project = input.required<Project>();
  /** `false` nos cards escondidos do celular: voltam ao resumo. */
  readonly active = input(true);

  protected readonly tab = signal<Tab>('summary');
  protected readonly headingId = computed(() => `project-${this.project().id}`);

  constructor() {
    effect(() => {
      if (!this.active()) this.tab.set('summary');
    });
  }
}
