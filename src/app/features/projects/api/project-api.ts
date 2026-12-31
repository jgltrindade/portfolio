import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { LanguageService } from '../../../core/services/language.service';
import { codeSamplesOf } from '../../../data/code-samples';
import { extrasOf } from '../../../data/project-extras';
import { Project } from '../../../models/project.model';
import { clamp } from '../shared/circular';
import { startDrag } from '../shared/drag';
import { REDUCED_MOTION, mediaQuery } from '../shared/media';
import { ProjectLinks } from '../shared/project-links';
import { ProjectNav } from '../shared/project-nav';
import { ProjectSelection } from '../shared/selection';
import { jsonLines } from './json-lines';
import { REQUESTS, Request, responseTo } from './responses';

/** Tempo (ms) do aviso de que a resposta foi copiada. */
const COPIED_MS = 1600;
const SWIPE_PX = 40;
/** Digitação da resposta: letras por milissegundo e duração mínima e máxima (ms). */
const TYPING_SPEED = 0.8;
const TYPING_MS = [450, 1100] as const;
/** Pausa ao fim de cada linha, em letras. */
const LINE_PAUSE = 8;

/**
 * API: cada projeto é a resposta de um pedido. O endereço escolhe o projeto, os botões escolhem o que pedir e o JSON
 * é montado com os dados do portfólio (responses.ts), ao lado da capa, e aparece como se fosse digitado.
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

  private readonly response = computed(() => {
    const project = this.projects()[this.active()];
    return responseTo(this.request(), {
      project,
      extras: extrasOf(project),
      sample: codeSamplesOf(project)[0],
      name: this.i18n.text(project.name),
      lang: this.i18n.lang(),
      t: this.i18n.t().projects,
      urlOf: (path) => new URL(path, this.document.baseURI).href,
    });
  });
  protected readonly lines = computed(() => {
    let letters = 0;
    return jsonLines(this.response()).map((line) => {
      const typedFrom = letters;
      const textFrom = typedFrom + line.key.length;
      letters = textFrom + line.text.length + LINE_PAUSE;
      return { ...line, typedFrom, textFrom, typedTo: letters };
    });
  });

  private readonly body = viewChild.required<ElementRef<HTMLElement>>('body');
  private readonly reducedMotion = mediaQuery(REDUCED_MOTION);
  private readonly animated = computed(() => !!this.window.IntersectionObserver && !this.reducedMotion());
  /** A resposta já apareceu na tela: a primeira só começa a ser digitada aí. */
  private readonly seen = signal(false);
  /** Letras já digitadas da resposta. O resto está na página, invisível: a altura e os links não mudam. */
  protected readonly typed = linkedSignal({
    source: this.lines,
    computation: () => (this.animated() ? 0 : Infinity),
  });
  private frame = 0;

  private readonly copyState = signal<'copy' | 'copied' | 'copyFailed'>('copy');
  protected readonly copyLabel = computed(() => this.i18n.t().projects.preview.api[this.copyState()]);
  private copyTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    const destroyRef = inject(DestroyRef);
    destroyRef.onDestroy(() => {
      clearTimeout(this.copyTimer);
      this.window.cancelAnimationFrame?.(this.frame);
    });
    effect(() => {
      const lines = this.lines();
      if (!this.animated() || !this.seen()) return;
      untracked(() => this.type(lines.at(-1)!.typedTo));
    });
    afterNextRender(() => {
      if (!this.window.IntersectionObserver) return;
      const observer = new this.window.IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        this.seen.set(true);
        observer.disconnect();
      });
      observer.observe(this.body().nativeElement);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  protected ask(request: Request): void {
    this.request.set(request);
  }

  private type(length: number): void {
    this.window.cancelAnimationFrame(this.frame);
    this.body().nativeElement.scrollTop = 0;
    const duration = clamp(length / TYPING_SPEED, ...TYPING_MS);
    const start = this.window.performance.now();
    const tick = (now: number) => {
      const progress = (now - start) / duration;
      this.typed.set(progress < 1 ? Math.max(0, progress) * length : Infinity);
      if (progress < 1) this.frame = this.window.requestAnimationFrame(tick);
    };
    this.frame = this.window.requestAnimationFrame(tick);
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
