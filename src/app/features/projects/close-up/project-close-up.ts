import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  input,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { LanguageService } from '../../../core/services/language.service';
import { extrasOf } from '../../../data/project-extras';
import { Project } from '../../../models/project.model';
import { clamp } from '../shared/circular';
import { startDrag } from '../shared/drag';
import { REDUCED_MOTION, mediaQuery } from '../shared/media';
import { ProjectDetails } from '../shared/project-details';
import { ProjectLinks } from '../shared/project-links';
import { ProjectNav } from '../shared/project-nav';
import { NONE, ProjectSelection } from '../shared/selection';

/** Um pouco mais que a abertura do card (project-close-up.scss), em ms. */
const FOLLOW_MS = 540;
/** Telas em que a fileira começa pelo meio, com sobra igual dos dois lados. */
const WIDE = '(min-width: 96rem)';

/**
 * Detalhe: uma fileira com um pedaço da ilustração da capa de cada projeto. O escolhido se abre, mostra a capa
 * inteira e uma frase; o resto fica no painel de detalhes. Nas telas grandes, a fileira começa centralizada.
 */
@Component({
  selector: 'app-project-close-up',
  imports: [ProjectDetails, ProjectLinks, ProjectNav],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './project-close-up.scss',
  templateUrl: './project-close-up.html',
  host: {
    '(keydown.arrowleft)': 'selection.step(-1)',
    '(keydown.arrowright)': 'selection.step(1)',
  },
})
export class ProjectCloseUp {
  protected readonly i18n = inject(LanguageService);

  readonly projects = input.required<Project[]>();

  private readonly window = inject(DOCUMENT).defaultView as Window & typeof globalThis;
  private readonly reducedMotion = mediaQuery(REDUCED_MOTION);
  private readonly wide = mediaQuery(WIDE);
  private readonly strip = viewChild.required<ElementRef<HTMLElement>>('strip');

  protected readonly details = signal<Project | null>(null);
  protected readonly selection = new ProjectSelection(this.projects, NONE);
  protected readonly active = this.selection.active;
  protected readonly extras = computed(() => this.projects().map(extrasOf));

  private frame = 0;

  constructor() {
    afterRenderEffect(() => {
      const index = this.active();
      if (index !== NONE) this.follow(this.strip().nativeElement.children[index] as HTMLElement);
      // Ao fechar, a fileira volta ao meio.
      else if (untracked(() => this.selection.changed() && this.wide())) this.follow();
    });
    const destroyRef = inject(DestroyRef);
    destroyRef.onDestroy(() => this.stopFollowing());
    if (!this.window.ResizeObserver) return;
    const resize = new this.window.ResizeObserver(() => {
      if (this.active() === NONE && this.wide()) this.strip().nativeElement.scrollLeft = this.middleOf();
    });
    afterNextRender(() => resize.observe(this.strip().nativeElement));
    destroyRef.onDestroy(() => resize.disconnect());
  }

  /** Um clique no projeto aberto fecha. */
  protected toggle(index: number): void {
    this.selection.choose(index === this.active() ? NONE : index);
  }

  /** O toque já rola a fileira; com o mouse, dá para puxar. */
  protected onPointerDown(event: PointerEvent): void {
    this.stopFollowing();
    if (event.pointerType !== 'mouse') return;
    const strip = this.strip().nativeElement;
    const from = strip.scrollLeft;
    startDrag(this.window, event, {
      move: (dx) => (strip.scrollLeft = from - dx),
      end: () => undefined,
    });
  }

  protected stopFollowing(): void {
    this.window.cancelAnimationFrame?.(this.frame);
  }

  /** Rolagem que deixa no meio da tela o card ou, sem ele, a fileira inteira. */
  private middleOf(card?: HTMLElement): number {
    const { children, clientWidth } = this.strip().nativeElement;
    const first = card ?? (children[0] as HTMLElement);
    const last = card ?? (children[children.length - 1] as HTMLElement);
    return (first.offsetLeft + last.offsetLeft + last.offsetWidth - clientWidth) / 2;
  }

  /** Mantém o card, ou a fileira, no meio enquanto um cresce e o outro encolhe. */
  private follow(card?: HTMLElement): void {
    this.stopFollowing();
    if (!this.window.ResizeObserver) return;
    const strip = this.strip().nativeElement;
    const from = strip.scrollLeft;
    const start = this.window.performance.now();
    const tick = (now: number) => {
      const progress = this.reducedMotion() ? 1 : clamp((now - start) / FOLLOW_MS);
      strip.scrollLeft = from + (this.middleOf(card) - from) * (1 - (1 - progress) ** 3);
      if (progress < 1) this.frame = this.window.requestAnimationFrame(tick);
    };
    this.frame = this.window.requestAnimationFrame(tick);
  }
}
