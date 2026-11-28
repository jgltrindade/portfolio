import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { LanguageService } from '../../../core/services/language.service';
import { Project } from '../../../models/project.model';
import { Icon } from '../icon/icon';
import { SkillTag } from '../skill-tag/skill-tag';

@Component({
  selector: 'app-project-card',
  imports: [Icon, SkillTag],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './project-card.html',
  styleUrl: './project-card.scss',
})
export class ProjectCard {
  protected readonly i18n = inject(LanguageService);

  readonly project = input.required<Project>();

  protected readonly headingId = computed(() => `project-${this.project().id}`);
  protected readonly hasLinks = computed(
    () => !!this.project().repositoryUrl || !!this.project().demoUrl,
  );
}
