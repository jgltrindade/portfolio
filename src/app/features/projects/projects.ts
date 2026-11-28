import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LanguageService } from '../../core/services/language.service';
import { projects } from '../../data/portfolio-content';
import { ProjectCard } from '../../shared/components/project-card/project-card';
import { SectionHeading } from '../../shared/components/section-heading/section-heading';

@Component({
  selector: 'app-projects',
  imports: [SectionHeading, ProjectCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    @use 'mixins' as *;

    .grid {
      display: grid;
      gap: var(--space-5);

      @include md {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

      @include lg {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
    }

    // Tablet: o terceiro card ocupa a largura toda para não deixar uma coluna vazia.
    @include md {
      .grid > li:last-child:nth-child(odd) {
        grid-column: 1 / -1;
      }
    }

    @include lg {
      .grid > li:last-child:nth-child(odd) {
        grid-column: auto;
      }
    }
  `,
  template: `
    @let t = i18n.t();
    <section id="projects" class="section" aria-labelledby="projects-title">
      <div class="container">
        <app-section-heading
          index="03"
          [label]="t.projects.label"
          [title]="t.projects.title"
          headingId="projects-title"
        >
          {{ t.projects.intro }}
        </app-section-heading>

        <ul class="grid" role="list">
          @for (project of projects; track project.id) {
            <li><app-project-card [project]="project" /></li>
          }
        </ul>
      </div>
    </section>
  `,
})
export class Projects {
  protected readonly i18n = inject(LanguageService);
  protected readonly projects = projects;
}
