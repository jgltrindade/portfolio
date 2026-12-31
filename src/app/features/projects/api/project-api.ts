import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { LanguageService } from '../../../core/services/language.service';
import { extrasOf } from '../../../data/project-extras';
import { Project } from '../../../models/project.model';
import { startDrag } from '../shared/drag';
import { ProjectLinks } from '../shared/project-links';
import { ProjectNav } from '../shared/project-nav';
import { ProjectSelection } from '../shared/selection';
import { jsonLines } from './json-lines';
import { REQUESTS, Request, responseTo } from './responses';

/** Tempo (ms) do aviso de que a resposta foi copiada. */
const COPIED_MS = 1600;
const SWIPE_PX = 40;

/**
 * API: cada projeto é a resposta de um pedido. O endereço escolhe o projeto, os botões escolhem o que pedir e o JSON
 * é montado com os dados do portfólio (responses.ts), ao lado da capa.
 */
@Component({
  selector: 'app-project-api',
  imports: [ProjectLinks, ProjectNav],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './project-api.scss',
  templateUrl: './project-api.html',
  host: {
    '(keydown.arrowleft)': 'onArrow($event, -1)',
    '(keydown.arrowright)': 'onArrow($event, 1)',
  },
})
export class ProjectApi {
  protected readonly i18n = inject(LanguageService);

  readonly projects = input.required<Project[]>();

  private readonly document = inject(DOCUMENT);
  private readonly window = this.document.defaultView as Window & typeof globalThis;

  protected readonly requests = REQUESTS;
  protected readonly request = signal<Request>('project');
  protected readonly selection = new ProjectSelection(this.projects);
  protected readonly active = this.selection.active;
  private readonly asked = signal(false);
  /** Só depois de uma troca as linhas entram uma a uma. */
  protected readonly interacted = computed(() => this.asked() || this.selection.changed());

  private readonly response = computed(() => {
    const project = this.projects()[this.active()];
    return responseTo(this.request(), {
      project,
      extras: extrasOf(project),
      name: this.i18n.text(project.name),
      lang: this.i18n.lang(),
      t: this.i18n.t().projects,
      urlOf: (path) => new URL(path, this.document.baseURI).href,
    });
  });
  protected readonly lines = computed(() => jsonLines(this.response()));

  private readonly copyState = signal<'copy' | 'copied' | 'copyFailed'>('copy');
  protected readonly copyLabel = computed(() => this.i18n.t().projects.preview.api[this.copyState()]);
  private copyTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.copyTimer));
  }

  protected ask(request: Request): void {
    this.request.set(request);
    this.asked.set(true);
  }

  protected async copy(): Promise<void> {
    try {
      await this.window.navigator.clipboard.writeText(JSON.stringify(this.response(), null, 2));
      this.copyState.set('copied');
    } catch {
      this.copyState.set('copyFailed');
    }
    clearTimeout(this.copyTimer);
    this.copyTimer = setTimeout(() => this.copyState.set('copy'), COPIED_MS);
  }

  /** No seletor de projeto, as setas do teclado já trocam a opção. */
  protected onArrow(event: Event, delta: number): void {
    if (!(event.target as HTMLElement).closest('select')) this.selection.step(delta);
  }

  protected onSwipe(event: PointerEvent): void {
    if (event.pointerType === 'mouse') return;
    startDrag(this.window, event, {
      move: () => undefined,
      end: (dx) => {
        if (Math.abs(dx) >= SWIPE_PX) this.selection.step(dx < 0 ? 1 : -1);
      },
    });
  }
}
