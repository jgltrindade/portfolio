import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LanguageService } from '../../core/services/language.service';
import { projects } from '../../data/portfolio-content';
import { SectionBackdrop } from '../../shared/components/section-backdrop/section-backdrop';
import { SectionCrest } from '../../shared/components/section-crest/section-crest';
import { SectionHeading } from '../../shared/components/section-heading/section-heading';
import { Reveal } from '../../shared/directives/reveal';
import { ProjectCarousel } from './project-carousel';

@Component({
  selector: 'app-projects',
  imports: [SectionBackdrop, SectionCrest, SectionHeading, ProjectCarousel, Reveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    // Os cards laterais do carrossel passam um pouco das margens do conteúdo: sem rolagem lateral.
    :host {
      display: block;
      overflow-x: clip;
    }
  `,
  template: `
    @let t = i18n.t();
    <section id="projects" class="section backdrop-host" aria-labelledby="projects-title">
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
          {{ t.projects.intro }}
        </app-section-heading>

        <app-project-carousel [projects]="projects" [appReveal]="1" />
      </div>
    </section>
  `,
})
export class Projects {
  protected readonly i18n = inject(LanguageService);
  protected readonly projects = projects;
}
