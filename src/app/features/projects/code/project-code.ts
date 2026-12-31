import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  afterNextRender,
  afterRenderEffect,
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
import { Project } from '../../../models/project.model';
import { Icon } from '../../../shared/components/icon/icon';
import { ProjectGallery } from '../../../shared/components/project-gallery/project-gallery';
import { SkillTag } from '../../../shared/components/skill-tag/skill-tag';
import { clamp } from '../shared/circular';
import { startDrag } from '../shared/drag';
import { highlight } from '../shared/highlight';
import { REDUCED_MOTION, mediaQuery } from '../shared/media';
import { ProjectDetails } from '../shared/project-details';
import { ProjectLinks } from '../shared/project-links';
import { ProjectNav } from '../shared/project-nav';
import { ProjectSelection } from '../shared/selection';
import { Spring } from '../shared/spring';
import { edgeTriangles } from './edge';

/** Mesmo limite do mixin `lg`: até aí, o código fica embaixo da capa; depois, do lado direito. */
const STACKED = '(max-width: 63.98rem)';
/** Posição de descanso do painel no computador, em fração da largura. Mesmo valor em project-code.scss. */
const HOME = 0.55;
/** Fora da área visível, com folga para os triângulos da beira. */
const AWAY = 1.06;
/** Tempo (ms) que o painel leva para sair antes de voltar com o código do outro projeto. */
const SWAP_MS = 330;
/** Até onde o painel pode ser puxado, em fração da área: sobra sempre um pouco da imagem. */
const PULL_LIMIT = 0.28;
const STACKED_PULL_LIMIT = 0.02;
/** O que sempre continua visível do painel, para dar para puxar de volta (px). */
const PANEL_MIN_PX = 50;
/** Quanto o impulso do gesto leva o painel adiante (ms de movimento). */
const THROW_MS = 110;
/** Passo das setas do teclado, em fração do painel. */
const KEY_STEP = 0.08;
const SWIPE_PX = 40;

/**
 * Código: a capa do projeto e, na frente dela, um trecho de código do repositório. A beira do painel se desfaz em
 * triângulos (edge.ts) e pode ser arrastada para ver mais do código ou mais da imagem. O painel para de abrir quando
 * o código já aparece inteiro. Cada vez que um projeto é aberto, o trecho é outro (code-samples.ts).
 */
@Component({
  selector: 'app-project-code',
  imports: [Icon, ProjectDetails, ProjectGallery, ProjectLinks, ProjectNav, SkillTag],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './project-code.scss',
  templateUrl: './project-code.html',
  host: {
    '(keydown.arrowleft)': 'selection.step(-1)',
    '(keydown.arrowright)': 'selection.step(1)',
  },
})
export class ProjectCode {
  protected readonly i18n = inject(LanguageService);

  readonly projects = input.required<Project[]>();

  private readonly window = inject(DOCUMENT).defaultView as Window & typeof globalThis;
  private readonly reducedMotion = mediaQuery(REDUCED_MOTION);
  private readonly box = viewChild.required<ElementRef<HTMLElement>>('box');
  private readonly handle = viewChild.required<ElementRef<HTMLElement>>('handle');
  private readonly body = viewChild.required<ElementRef<HTMLElement>>('body');
  private readonly ruler = viewChild<ElementRef<HTMLElement>>('ruler');

  protected readonly stacked = mediaQuery(STACKED);
  protected readonly edge = computed(() => edgeTriangles(this.stacked()));
  protected readonly details = signal<Project | null>(null);

  protected readonly selection = new ProjectSelection(this.projects);
  protected readonly active = this.selection.active;
  /** Projeto do texto: troca enquanto o painel está fora da área visível. */
  protected readonly shown = signal(0);

  /** A vez de cada projeto: anda quando ele é aberto e define o trecho. A primeira é sorteada a cada visita. */
  private readonly turns = linkedSignal<number, number[]>({
    source: this.shown,
    computation: (index, previous) => {
      const turns = previous?.value ?? untracked(this.projects).map(() => Math.floor(Math.random() * 60));
      return turns.map((turn, i) => (i === index ? turn + 1 : turn));
    },
  });
  protected readonly code = computed(() => {
    const samples = codeSamplesOf(this.projects()[this.shown()]);
    return samples[this.turns()[this.shown()] % samples.length];
  });
  protected readonly lines = computed(() => {
    const code = this.code();
    return (code?.lines ?? []).map((line, i) => ({
      number: code.firstLine + i,
      indent: line.length - line.trimStart().length,
      tokens: highlight(line.trimStart()),
    }));
  });
  protected readonly digits = computed(() => String(this.lines().at(-1)?.number ?? '').length);
  protected readonly longestLine = computed(() => Math.max(0, ...(this.code()?.lines ?? []).map(({ length }) => length)));
  protected readonly fileName = computed(() => this.code()?.file.split('/').at(-1));

  private limit = PULL_LIMIT;

  private readonly animated = computed(() => !this.reducedMotion() && !!this.window.ResizeObserver);
  private readonly spring = new Spring(
    this.window,
    (position, velocity) => this.place(position, velocity),
    () => this.animated(),
    HOME,
  );

  constructor() {
    effect((onCleanup) => {
      const active = this.active();
      if (!untracked(this.selection.changed)) return;
      if (!untracked(this.animated)) {
        this.shown.set(active);
        return;
      }
      this.spring.release(AWAY);
      const timer = setTimeout(() => {
        this.shown.set(active);
        this.spring.release(this.home());
      }, SWAP_MS);
      onCleanup(() => clearTimeout(timer));
    });

    // Cada trecho tem o seu limite.
    afterRenderEffect(() => {
      this.code();
      this.i18n.lang();
      this.limit = this.pullLimit();
    });

    const destroyRef = inject(DestroyRef);
    destroyRef.onDestroy(() => this.spring.stop());
    afterNextRender(() => {
      this.goHome();
      if (!this.window.ResizeObserver) return;
      const resize = new this.window.ResizeObserver(() => this.goHome());
      resize.observe(this.box().nativeElement);
      destroyRef.onDestroy(() => resize.disconnect());
    });
  }

  protected onHandleDown(down: PointerEvent): void {
    if (down.button) return;
    const handle = this.handle().nativeElement;
    handle.setPointerCapture?.(down.pointerId);
    const from = this.spring.position;
    this.limit = this.pullLimit();
    const along = (event: PointerEvent) => (this.stacked() ? event.clientY : event.clientX);
    let position = from;
    let velocity = 0;
    let lastTime = down.timeStamp;

    const move = (event: PointerEvent) => {
      const next = this.within(from + (along(event) - along(down)) / this.length());
      const elapsed = event.timeStamp - lastTime;
      if (elapsed > 0) velocity = velocity * 0.4 + (0.6 * (next - position)) / elapsed;
      position = next;
      lastTime = event.timeStamp;
      this.spring.hold(position);
    };
    const up = () => {
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', up);
      handle.removeEventListener('pointercancel', up);
      this.spring.release(this.within(position + velocity * THROW_MS));
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', up);
    handle.addEventListener('pointercancel', up);
  }

  protected onHandleKey(event: KeyboardEvent): void {
    const steps: Record<string, number> = { ArrowLeft: 1, ArrowUp: 1, ArrowRight: -1, ArrowDown: -1 };
    const home = event.key === 'Home' ? AWAY : event.key === 'End' ? 0 : null;
    const step = steps[event.key];
    if (!step && home === null) return;
    event.preventDefault();
    // Aqui as setas movem o painel; no resto da seção, trocam de projeto.
    event.stopPropagation();
    this.spring.release(this.within(home ?? this.spring.position - step * KEY_STEP));
  }

  protected onSwipe(event: PointerEvent): void {
    startDrag(this.window, event, {
      move: () => undefined,
      end: (dx) => {
        if (Math.abs(dx) >= SWIPE_PX) this.selection.step(dx < 0 ? 1 : -1);
      },
    });
  }

  private place(position: number, velocity: number): void {
    const { style } = this.box().nativeElement;
    style.setProperty('--position', position.toFixed(4));
    style.setProperty('--trail', `${clamp(-velocity * 26, -46, 46).toFixed(1)}px`);
    const shown = clamp((1 - position) / (1 - this.limit));
    this.handle().nativeElement.setAttribute('aria-valuenow', String(Math.round(shown * 100)));
  }

  private goHome(): void {
    this.limit = this.pullLimit();
    this.spring.position = this.home();
    this.spring.release(this.home());
  }

  /** Posição de descanso. Com o código embaixo, a capa aparece inteira. */
  private home(): number {
    const { clientWidth, clientHeight } = this.box().nativeElement;
    if (!this.stacked() || !clientHeight) return HOME;
    return clientWidth / 1.6 / clientHeight;
  }

  private length(): number {
    const { clientWidth, clientHeight } = this.box().nativeElement;
    return (this.stacked() ? clientHeight : clientWidth) || 1;
  }

  private within(position: number): number {
    return clamp(position, this.limit, 1 - PANEL_MIN_PX / this.length());
  }

  /**
   * Até onde dá para puxar o painel: o bastante para o código aparecer inteiro (no computador, sem quebrar linhas), e
   * nunca menos que a posição de descanso. Além disso só sobraria painel vazio.
   */
  private pullLimit(): number {
    const { nativeElement: body } = this.body();
    const last = body.lastElementChild as HTMLElement;
    const needed = this.stacked()
      ? last.offsetTop + last.offsetHeight + parseFloat(getComputedStyle(body).paddingBottom)
      : (this.ruler()?.nativeElement.offsetWidth ?? 0);
    const lowest = this.stacked() ? STACKED_PULL_LIMIT : PULL_LIMIT;
    // Sem medidas (ex.: testes em jsdom), vale o limite geral.
    return needed ? clamp(1 - needed / this.length(), lowest, this.home()) : lowest;
  }
}
