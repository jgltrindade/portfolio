import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterRenderEffect,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { LanguageService } from '../../../core/services/language.service';
import { Project } from '../../../models/project.model';
import { Icon } from '../../../shared/components/icon/icon';
import { ProjectGallery } from '../../../shared/components/project-gallery/project-gallery';
import { SkillTag } from '../../../shared/components/skill-tag/skill-tag';
import { ProjectLinks } from './project-links';

/**
 * Painel com tudo sobre um projeto, para as versões que mostram pouco texto: do lado direito no computador e
 * subindo da base da tela no celular. Abre quando recebe um projeto; o navegador cuida do foco e da tecla Esc.
 */
@Component({
  selector: 'app-project-details',
  imports: [Icon, ProjectGallery, ProjectLinks, SkillTag],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './project-details.scss',
  // As setas do teclado, aqui, não trocam o projeto da seção.
  host: { '(keydown)': '$event.stopPropagation()' },
  template: `
    @let t = i18n.t();
    @let lang = i18n.lang();
    <dialog #dialog aria-labelledby="project-details-title" (close)="closed.emit()" (click)="onClick($event)">
      @if (project(); as p) {
        <div class="panel">
          <header>
            <h3 id="project-details-title">{{ i18n.text(p.name) }}</h3>
            <button type="button" class="close" [attr.aria-label]="t.projects.preview.closeDetails" (click)="close()">
              <app-icon name="close" />
            </button>
          </header>
          <p class="category">{{ p.category[lang] }}</p>
          @if (p.images.length) {
            <div class="screens">
              <app-project-gallery class="is-full is-clean" autoplay [images]="p.images" />
            </div>
          }
          <app-project-links [project]="p" />
          <p class="description">{{ p.description[lang] }}</p>

          <h4>{{ t.projects.preview.highlights }}</h4>
          <ul class="highlights" role="list">
            @for (group of p.highlights; track group.kind) {
              @for (item of group.items[lang]; track item) {
                <li>{{ item }}</li>
              }
            }
          </ul>

          @if (p.technologies.length) {
            <h4>{{ t.projects.stack }}</h4>
            <ul class="tags" role="list">
              @for (tech of p.technologies; track tech) {
                <li><app-skill-tag>{{ tech }}</app-skill-tag></li>
              }
            </ul>
          }
          <p class="status">{{ t.projects.status[p.status] }}</p>
        </div>
      }
    </dialog>
  `,
})
export class ProjectDetails {
  protected readonly i18n = inject(LanguageService);

  readonly project = input.required<Project | null>();
  readonly closed = output<void>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    afterRenderEffect(() => {
      const dialog = this.dialog().nativeElement;
      if (this.project() && !dialog.open) dialog.showModal();
    });
  }

  protected close(): void {
    this.dialog().nativeElement.close();
  }

  /** Um clique fora do painel chega como um clique no próprio `<dialog>`. */
  protected onClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.close();
  }
}
