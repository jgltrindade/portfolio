import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { LanguageService } from '../../../core/services/language.service';
import { PROJECT_FILTERS, extrasOf } from '../../../data/project-extras';
import { Project } from '../../../models/project.model';
import { SkillTag } from '../../../shared/components/skill-tag/skill-tag';
import { PHONE, mediaQuery } from '../shared/media';
import { ProjectDetails } from '../shared/project-details';
import { ProjectLinks } from '../shared/project-links';
import { ProjectSelection } from '../shared/selection';
import { splitRows } from './rows';

const usesTechnology = (project: Project, name: string) =>
  project.technologies.some((technology) => technology.startsWith(name));

/**
 * Grade viva: um mosaico com as capas de todos os projetos. O escolhido cresce e mostra a capa inteira e o resumo;
 * os outros encolhem em volta e mostram só a ilustração da capa, com o nome. Os filtros deixam na grade os projetos
 * de uma tecnologia.
 */
@Component({
  selector: 'app-project-grid',
  imports: [ProjectDetails, ProjectLinks, SkillTag],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './project-grid.scss',
  templateUrl: './project-grid.html',
  host: {
    '(keydown.arrowleft)': 'step(-1)',
    '(keydown.arrowright)': 'step(1)',
  },
})
export class ProjectGrid {
  protected readonly i18n = inject(LanguageService);

  readonly projects = input.required<Project[]>();

  protected readonly phone = mediaQuery(PHONE);
  protected readonly details = signal<Project | null>(null);
  protected readonly selection = new ProjectSelection(this.projects);
  protected readonly active = this.selection.active;
  protected readonly extras = computed(() => this.projects().map(extrasOf));

  /** Tecnologia escolhida. Vazio: todos os projetos. */
  protected readonly filter = signal('');
  protected readonly filters = computed(() =>
    PROJECT_FILTERS.filter((name) => {
      const { length } = this.projects().filter((project) => usesTechnology(project, name));
      return length > 0 && length < this.projects().length;
    }),
  );
  protected readonly matches = computed(() =>
    this.projects().map((project) => !this.filter() || usesTechnology(project, this.filter())),
  );

  protected readonly rows = computed(() =>
    splitRows(this.projects().length, this.phone() ? 2 : 4).map((items) => ({
      items,
      isOpen: items.includes(this.active()),
      visible: items.filter((i) => this.matches()[i]).length,
    })),
  );

  protected step(delta: number): void {
    this.selection.step(delta, (index) => this.matches()[index]);
  }

  protected filterBy(name: string): void {
    this.filter.set(name);
    if (!this.matches()[this.active()]) this.selection.choose(this.matches().indexOf(true));
  }
}
