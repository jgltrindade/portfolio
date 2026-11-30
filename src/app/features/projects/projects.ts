import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LanguageService } from '../../core/services/language.service';
import { projects } from '../../data/portfolio-content';
import { ProjectCard } from '../../shared/components/project-card/project-card';
import { SectionHeading } from '../../shared/components/section-heading/section-heading';
import { Reveal } from '../../shared/directives/reveal';

@Component({
  selector: 'app-projects',
  imports: [SectionHeading, ProjectCard, Reveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    @use 'mixins' as *;

    .grid {
      display: grid;
      gap: var(--space-5);

      @include md {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

    }

    // Quantidade ímpar em 2 colunas: o último card ocupa a largura toda para não deixar uma coluna vazia.
    @include md {
      .grid > li:last-child:nth-child(odd) {
        grid-column: 1 / -1;
      }
    }

    // Desktop: 3 colunas só quando a quantidade é múltipla de 3; caso contrário, mantém 2 (ex.: 4 cards em 2×2).
    @include lg {
      .grid--thirds {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }

      .grid--thirds > li:last-child:nth-child(odd) {
        grid-column: auto;
      }
    }
  `,
  template: `
    @let t = i18n.t();
    <section id="projects" class="section" aria-labelledby="projects-title">
      <div class="container">
        <app-section-heading
          appReveal
          index="03"
          [label]="t.projects.label"
          [title]="t.projects.title"
          headingId="projects-title"
        >
          {{ t.projects.intro }}
        </app-section-heading>

        <ul class="grid" [class.grid--thirds]="projects.length % 3 === 0" role="list">
          @for (project of projects; track project.id) {
            <li [appReveal]="$index"><app-project-card [project]="project" /></li>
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
