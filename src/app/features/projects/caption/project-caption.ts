import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, input, signal } from '@angular/core';
import { LanguageService } from '../../../core/services/language.service';
import { extrasOf } from '../../../data/project-extras';
import { Project } from '../../../models/project.model';
import { ProjectDetails } from '../shared/project-details';
import { ProjectLinks } from '../shared/project-links';
import { NONE, ProjectSelection } from '../shared/selection';

/** Espera (ms) para o mouse poder passar por cima de outras capas a caminho dos botões. */
const HOVER_MS = 130;

/**
 * Uma legenda: todas as capas em uma grade e um só texto, que muda conforme a capa. Passar o mouse mostra a legenda;
 * um clique ou toque abre os detalhes do projeto.
 */
@Component({
  selector: 'app-project-caption',
  imports: [ProjectDetails, ProjectLinks],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './project-caption.scss',
  templateUrl: './project-caption.html',
  host: {
    '(keydown.arrowleft)': 'selection.step(-1)',
    '(keydown.arrowright)': 'selection.step(1)',
  },
})
export class ProjectCaption {
  protected readonly i18n = inject(LanguageService);
  protected readonly none = NONE;

  readonly projects = input.required<Project[]>();

  protected readonly details = signal<Project | null>(null);
  protected readonly selection = new ProjectSelection(this.projects, NONE);
  protected readonly active = this.selection.active;
  protected readonly extras = computed(() => this.projects().map(extrasOf));
  /** No celular, o texto fica entre as capas, perto de todas: logo depois da primeira fileira completa. */
  protected readonly tilesBeforeCaption = computed(() => (this.projects().length % 2 ? 3 : 2));

  private hoverTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.cancelHover());
  }

  /** Células que sobram na última fileira, onde entra o texto. Sem sobra, ele ocupa uma fileira só dele. */
  protected freeCells(columns: number): number {
    return columns - (this.projects().length % columns);
  }

  protected open(index: number): void {
    this.cancelHover();
    this.selection.choose(index);
    this.details.set(this.projects()[index]);
  }

  protected onHover(index: number, event: PointerEvent): void {
    this.cancelHover();
    if (event.pointerType !== 'mouse') return;
    if (this.active() === NONE) this.selection.choose(index);
    else this.hoverTimer = setTimeout(() => this.selection.choose(index), HOVER_MS);
  }

  protected cancelHover(): void {
    clearTimeout(this.hoverTimer);
  }
}
