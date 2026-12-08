import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { HEADER_BOTTOM_PX } from '../../../core/layout';
import { LanguageService } from '../../../core/services/language.service';
import { Project } from '../../../models/project.model';
import { Icon } from '../icon/icon';
import { ProjectGallery } from '../project-gallery/project-gallery';
import { SkillTag } from '../skill-tag/skill-tag';

/**
 * Card de projeto.
 * No celular (abaixo de 768px) começa recolhido, mostrando até a descrição e os links; o botão
 * "Ver detalhes" exibe destaques e stack. A partir de 768px tudo fica sempre visível
 * e o botão não aparece (ver project-card.scss).
 */
@Component({
  selector: 'app-project-card',
  imports: [Icon, SkillTag, ProjectGallery, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './project-card.html',
  styleUrl: './project-card.scss',
})
export class ProjectCard {
  protected readonly i18n = inject(LanguageService);

  readonly project = input.required<Project>();
  /** `false` quando o card está nas laterais do carrossel (a galeria volta à primeira imagem). */
  readonly active = input(true);

  private readonly injector = inject(Injector);
  protected readonly expanded = signal(false);
  private readonly card = viewChild.required<ElementRef<HTMLElement>>('card');

  protected readonly headingId = computed(() => `project-${this.project().id}`);
  protected readonly detailsId = computed(() => `project-${this.project().id}-details`);
  protected readonly hasLinks = computed(
    () => !!this.project().repositoryUrl || !!this.project().demoUrl,
  );

  protected toggle(): void {
    const collapsing = this.expanded();
    this.expanded.set(!collapsing);

    // Ao recolher um card longo, o topo dele pode ter ficado sob o cabeçalho: traz de volta à vista
    // depois que o card encolhe (scroll-padding-top em styles.scss desconta o cabeçalho fixo).
    if (collapsing) {
      afterNextRender(
        () => {
          const card = this.card().nativeElement;
          if (card.getBoundingClientRect().top < HEADER_BOTTOM_PX) card.scrollIntoView({ block: 'start' });
        },
        { injector: this.injector },
      );
    }
  }
}
