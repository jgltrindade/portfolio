import { ChangeDetectionStrategy, Component, DOCUMENT, computed, inject } from '@angular/core';
import { HeroVariantService } from '../../../core/services/hero-variant.service';
import { LanguageService } from '../../../core/services/language.service';
import { MeshHoverService } from '../../../core/services/mesh-hover.service';
import { ProjectsLayoutService } from '../../../core/services/projects-layout.service';
import { SectionBackdropService } from '../../../core/services/section-backdrop.service';
import { HERO_VARIANTS, HeroVariant } from '../../../models/hero-variant.model';
import { MESH_HOVERS, MeshHoverChoice } from '../../../models/mesh-hover.model';
import { PROJECTS_LAYOUTS, ProjectsLayout } from '../../../models/projects-layout.model';
import { RANDOM } from '../../../models/random-choice.model';
import {
  BACKDROP_SECTIONS,
  BackdropSlot,
  SECTION_BACKDROPS,
  SectionBackdropChoice,
} from '../../../models/section-backdrop.model';

/**
 * Painel para experimentar os estilos do site (malha, fundo de cada seção, foto e seção de projetos), exibido com
 * `?dev=true` na URL e em `ng serve`. As escolhas vão para a URL: valem ao recarregar e podem ser compartilhadas.
 */
@Component({
  selector: 'app-style-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './style-panel.scss',
  host: { '[class.is-raised]': 'raised()' },
  template: `
    @let t = i18n.t().stylePanel;
    @let lang = i18n.lang();
    <details [open]="startsOpen">
      <summary>{{ t.title }}</summary>
      <div class="options">
        <label for="style-mesh">{{ t.mesh }}</label>
        <span class="select">
          <select id="style-mesh" #mesh (change)="chooseMesh(mesh.value)">
            @for (option of meshOptions; track option.id) {
              <option [value]="option.id" [selected]="option.id === meshHover.choice()">{{ option.name[lang] }}</option>
            }
          </select>
        </span>

        <p class="group" id="style-backdrop">{{ t.backdrop }}</p>
        @for (section of sections; track section; let slot = $index) {
          <label class="sub" [id]="'style-backdrop-' + section + '-label'" [for]="'style-backdrop-' + section">
            {{ t.sections[section] }}
          </label>
          <span class="select">
            <select
              #backdropSelect
              [id]="'style-backdrop-' + section"
              [attr.aria-labelledby]="'style-backdrop style-backdrop-' + section + '-label'"
              (change)="chooseBackdrop($any(slot), backdropSelect.value)"
            >
              @for (option of backdropOptions; track option.id) {
                <option [value]="option.id" [selected]="option.id === backdrop.choices()[slot]">
                  {{ option.name[lang] }}
                </option>
              }
            </select>
          </span>
        }

        <label for="style-hero">{{ t.hero }}</label>
        <span class="select">
          <select id="style-hero" #photo (change)="chooseHero(photo.value)">
            @for (option of heroOptions; track option.id) {
              <option [value]="option.id" [selected]="option.id === hero.variant()">{{ option.name[lang] }}</option>
            }
          </select>
        </span>

        <label for="style-projects-layout">{{ t.projectsLayout }}</label>
        <span class="select">
          <select id="style-projects-layout" #layout (change)="chooseProjectsLayout(layout.value)">
            @for (option of projectsLayoutOptions; track option.id) {
              <option [value]="option.id" [selected]="option.id === projectsLayout()">{{ option.name[lang] }}</option>
            }
          </select>
        </span>
      </div>
    </details>
  `,
})
export class StylePanel {
  private readonly window = inject(DOCUMENT).defaultView;
  protected readonly i18n = inject(LanguageService);

  protected readonly meshHover = inject(MeshHoverService);
  protected readonly meshOptions = [RANDOM, ...MESH_HOVERS];
  protected readonly backdrop = inject(SectionBackdropService);
  protected readonly backdropOptions = [RANDOM, ...SECTION_BACKDROPS];
  protected readonly sections = BACKDROP_SECTIONS;
  protected readonly hero = inject(HeroVariantService);
  protected readonly heroOptions = HERO_VARIANTS;
  protected readonly projectsLayout = inject(ProjectsLayoutService).layout;
  protected readonly projectsLayoutOptions = PROJECTS_LAYOUTS;

  /** Acima da serra das Persianas, que no celular fica presa à base da tela. */
  protected readonly raised = computed(() => this.projectsLayout() === 'persianas');

  /** No celular e nas versões em teste dos projetos começa recolhido, para não cobrir o conteúdo. */
  protected readonly startsOpen =
    this.projectsLayout() === 'carrossel' && !!this.window?.matchMedia?.('(min-width: 48rem)').matches;

  protected chooseMesh(id: string): void {
    this.meshHover.choice.set(id as MeshHoverChoice);
    this.saveInUrl('mesh', id);
  }

  protected chooseBackdrop(slot: BackdropSlot, id: string): void {
    this.backdrop.choose(slot, id as SectionBackdropChoice);
    this.saveInUrl(`backdrop-${BACKDROP_SECTIONS[slot]}`, id);
  }

  protected chooseHero(id: string): void {
    this.hero.variant.set(id as HeroVariant);
    this.saveInUrl('hero', id);
  }

  protected chooseProjectsLayout(id: string): void {
    this.projectsLayout.set(id as ProjectsLayout);
    this.saveInUrl('projetos', id);
  }

  private saveInUrl(name: string, value: string): void {
    if (!this.window) return;
    const url = new URL(this.window.location.href);
    url.searchParams.set(name, value);
    this.window.history.replaceState(this.window.history.state, '', url);
  }
}
