import { ChangeDetectionStrategy, Component, DOCUMENT, inject } from '@angular/core';
import { HeroVariantService } from '../../../core/services/hero-variant.service';
import { LanguageService } from '../../../core/services/language.service';
import { MeshHoverService } from '../../../core/services/mesh-hover.service';
import { SectionBackdropService } from '../../../core/services/section-backdrop.service';
import { HERO_VARIANTS, HeroVariant } from '../../../models/hero-variant.model';
import { MESH_HOVERS, MeshHoverChoice } from '../../../models/mesh-hover.model';
import { RANDOM } from '../../../models/random-choice.model';
import { SECTION_BACKDROPS, SectionBackdropChoice } from '../../../models/section-backdrop.model';

/**
 * Painel para experimentar os estilos do site (malha, fundo e foto), exibido com `?dev=true` na URL
 * e em `ng serve`. As escolhas vão para a URL: valem ao recarregar e podem ser compartilhadas.
 */
@Component({
  selector: 'app-style-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './style-panel.scss',
  template: `
    @let t = i18n.t().stylePanel;
    @let lang = i18n.lang();
    <details [open]="startsOpen">
      <summary>{{ t.title }}</summary>
      <div class="options">
        <label for="style-mesh">{{ t.mesh }}</label>
        <select id="style-mesh" #mesh (change)="chooseMesh(mesh.value)">
          @for (option of meshOptions; track option.id) {
            <option [value]="option.id" [selected]="option.id === meshHover.choice()">{{ option.name[lang] }}</option>
          }
        </select>

        <label for="style-backdrop">{{ t.backdrop }}</label>
        <select id="style-backdrop" #sections (change)="chooseBackdrop(sections.value)">
          @for (option of backdropOptions; track option.id) {
            <option [value]="option.id" [selected]="option.id === backdrop.choice()">{{ option.name[lang] }}</option>
          }
        </select>

        <label for="style-hero">{{ t.hero }}</label>
        <select id="style-hero" #photo (change)="chooseHero(photo.value)">
          @for (option of heroOptions; track option.id) {
            <option [value]="option.id" [selected]="option.id === hero.variant()">{{ option.name[lang] }}</option>
          }
        </select>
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
  protected readonly hero = inject(HeroVariantService);
  protected readonly heroOptions = HERO_VARIANTS;

  /** No celular começa recolhido, para não cobrir o conteúdo. */
  protected readonly startsOpen = !!this.window?.matchMedia?.('(min-width: 48rem)').matches;

  protected chooseMesh(id: string): void {
    this.meshHover.choice.set(id as MeshHoverChoice);
    this.saveInUrl('mesh', id);
  }

  protected chooseBackdrop(id: string): void {
    this.backdrop.choice.set(id as SectionBackdropChoice);
    this.saveInUrl('backdrop', id);
  }

  protected chooseHero(id: string): void {
    this.hero.variant.set(id as HeroVariant);
    this.saveInUrl('hero', id);
  }

  private saveInUrl(name: string, value: string): void {
    if (!this.window) return;
    const url = new URL(this.window.location.href);
    url.searchParams.set(name, value);
    this.window.history.replaceState(this.window.history.state, '', url);
  }
}
