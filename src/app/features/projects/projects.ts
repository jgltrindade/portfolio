import { ChangeDetectionStrategy, Component, DOCUMENT, inject } from '@angular/core';
import { isBlindsPreview } from '../../core/blinds-preview';
import { LanguageService } from '../../core/services/language.service';
import { projects } from '../../data/portfolio-content';
import { SectionBackdrop } from '../../shared/components/section-backdrop/section-backdrop';
import { SectionCrest } from '../../shared/components/section-crest/section-crest';
import { SectionHeading } from '../../shared/components/section-heading/section-heading';
import { Reveal } from '../../shared/directives/reveal';
import { ProjectBlinds } from './blinds/project-blinds';
import { ProjectCarousel } from './project-carousel';

@Component({
  selector: 'app-projects',
  imports: [SectionBackdrop, SectionCrest, SectionHeading, ProjectBlinds, ProjectCarousel, Reveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    // Os cards laterais do carrossel passam um pouco das margens do conteúdo: sem rolagem lateral.
    :host {
      display: block;
      overflow-x: clip;
    }

    // Persianas no celular: a serra termina junto com a seção.
    @media (max-width: 47.98rem) {
      .has-blinds {
        padding-bottom: 0;
      }
    }

    .blinds-placeholder {
      min-height: 45rem;
    }
  `,
  template: `
    @let t = i18n.t();
    <section
      id="projects"
      class="section backdrop-host"
      [class.has-blinds]="blinds"
      aria-labelledby="projects-title"
    >
      <app-section-crest [seed]="3" />
      <app-section-backdrop [slot]="1" />
      <div class="container">
        <app-section-heading
          appReveal
          index="03"
          [label]="t.projects.label"
          [title]="t.projects.title"
          headingId="projects-title"
        >
          {{ blinds ? t.projects.blinds.intro : t.projects.intro }}
        </app-section-heading>

        @if (blinds) {
          <!-- Em teste: carregado só por quem abre com ?projetos=persianas. -->
          @defer (on immediate) {
            <app-project-blinds [projects]="projects" />
          } @placeholder {
            <div class="blinds-placeholder"></div>
          }
        } @else {
          <app-project-carousel [projects]="projects" [appReveal]="1" />
        }
      </div>
    </section>
  `,
})
export class Projects {
  protected readonly i18n = inject(LanguageService);
  protected readonly projects = projects;

  protected readonly blinds = isBlindsPreview(inject(DOCUMENT));
}
