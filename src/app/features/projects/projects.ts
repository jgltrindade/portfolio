import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LanguageService } from '../../core/services/language.service';
import { ProjectsLayoutService } from '../../core/services/projects-layout.service';
import { projects } from '../../data/portfolio-content';
import { SectionBackdrop } from '../../shared/components/section-backdrop/section-backdrop';
import { SectionCrest } from '../../shared/components/section-crest/section-crest';
import { SectionHeading } from '../../shared/components/section-heading/section-heading';
import { Reveal } from '../../shared/directives/reveal';
import { ProjectApi } from './api/project-api';
import { ProjectBlinds } from './blinds/project-blinds';
import { ProjectBrand } from './brand/project-brand';
import { ProjectCaption } from './caption/project-caption';
import { ProjectCloseUp } from './close-up/project-close-up';
import { ProjectCode } from './code/project-code';
import { ProjectDeck } from './deck/project-deck';
import { ProjectGrid } from './grid/project-grid';
import { ProjectCarousel } from './project-carousel';
import { ProjectTuner } from './tuner/project-tuner';

@Component({
  selector: 'app-projects',
  imports: [
    SectionBackdrop,
    SectionCrest,
    SectionHeading,
    ProjectApi,
    ProjectBlinds,
    ProjectBrand,
    ProjectCaption,
    ProjectCarousel,
    ProjectCloseUp,
    ProjectCode,
    ProjectDeck,
    ProjectGrid,
    ProjectTuner,
    Reveal,
  ],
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

    .placeholder {
      min-height: 45rem;
    }
  `,
  template: `
    @let t = i18n.t();
    <section
      id="projects"
      class="section backdrop-host"
      [class.has-blinds]="layout() === 'persianas'"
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
          {{ layout() === 'carrossel' ? t.projects.intro : t.projects.preview.intro }}
          @if (layout() === 'persianas') {
            {{ t.projects.preview.blindsHint }}
          }
        </app-section-heading>

        <!-- Em teste: cada versão é carregada só quando é escolhida (ProjectsLayoutService). -->
        @switch (layout()) {
          @case ('persianas') {
            @defer (on immediate) {
              <app-project-blinds [projects]="projects" />
            } @placeholder {
              <div class="placeholder"></div>
            }
          }
          @case ('baralho') {
            @defer (on immediate) {
              <app-project-deck [projects]="projects" />
            } @placeholder {
              <div class="placeholder"></div>
            }
          }
          @case ('sintonia') {
            @defer (on immediate) {
              <app-project-tuner [projects]="projects" />
            } @placeholder {
              <div class="placeholder"></div>
            }
          }
          @case ('codigo') {
            @defer (on immediate) {
              <app-project-code [projects]="projects" />
            } @placeholder {
              <div class="placeholder"></div>
            }
          }
          @case ('marca') {
            @defer (on immediate) {
              <app-project-brand [projects]="projects" />
            } @placeholder {
              <div class="placeholder"></div>
            }
          }
          @case ('grade') {
            @defer (on immediate) {
              <app-project-grid [projects]="projects" />
            } @placeholder {
              <div class="placeholder"></div>
            }
          }
          @case ('api') {
            @defer (on immediate) {
              <app-project-api [projects]="projects" />
            } @placeholder {
              <div class="placeholder"></div>
            }
          }
          @case ('detalhe') {
            @defer (on immediate) {
              <app-project-close-up [projects]="projects" />
            } @placeholder {
              <div class="placeholder"></div>
            }
          }
          @case ('legenda') {
            @defer (on immediate) {
              <app-project-caption [projects]="projects" />
            } @placeholder {
              <div class="placeholder"></div>
            }
          }
          @default {
            <app-project-carousel [projects]="projects" [appReveal]="1" />
          }
        }
      </div>
    </section>
  `,
})
export class Projects {
  protected readonly i18n = inject(LanguageService);
  protected readonly projects = projects;
  protected readonly layout = inject(ProjectsLayoutService).layout;
}
