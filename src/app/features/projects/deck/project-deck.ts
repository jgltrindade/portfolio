import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  computed,
  inject,
  input,
  linkedSignal,
  signal,
  viewChildren,
} from '@angular/core';
import { LanguageService } from '../../../core/services/language.service';
import { Project } from '../../../models/project.model';
import { clamp, noise, shortestStep, wrap } from '../shared/circular';
import { startDrag } from '../shared/drag';
import { ProjectNav } from '../shared/project-nav';
import { ProjectSheet } from '../shared/project-sheet';

/** Distância (px) ou velocidade (px/ms) a partir da qual a carta solta é jogada, e não volta ao monte. */
const THROW_PX = 90;
const THROW_SPEED = 0.5;
/** Voo de uma carta entre o topo e o fundo do monte (ms) e o instante em que ela troca de lado, por fora. */
const FLIGHT_MS = 720;
const FLIGHT_TURN = 0.45;
/** Intervalo (ms) entre as cartas ao saltar para um projeto distante. */
const STEP_MS = 130;
/** Quantas cartas aparecem por baixo da primeira. */
const VISIBLE_DEPTH = 4;

/**
 * Baralho: os projetos formam um monte de cartas. A de cima pode ser jogada para qualquer lado e vai para o
 * fundo; virada, mostra as outras telas do projeto. O texto fica ao lado (no celular, embaixo).
 *
 * Navegação: arraste, setas, triângulos e teclado (← →). Virar: clique na carta ou o botão "Ver as telas".
 */
@Component({
  selector: 'app-project-deck',
  imports: [ProjectNav, ProjectSheet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './project-deck.scss',
  host: {
    '(keydown.arrowleft)': 'step(-1)',
    '(keydown.arrowright)': 'step(1)',
  },
  template: `
    @let t = i18n.t().projects.preview;
    @let lang = i18n.lang();
    <div class="deck" role="region" [attr.aria-label]="t.label">
      <div class="deck__table">
        <div class="pile" [class.is-dragging]="dragged()" (pointerdown)="onPointerDown($event)" (click)="flip()">
          @for (project of projects(); track project.id; let i = $index) {
            @let isTop = depthOf(i) === 0;
            <div
              #card
              class="card"
              [class.is-top]="isTop"
              [class.is-flipped]="isTop && flipped()"
              [style.z-index]="projects().length - depthOf(i)"
              [style.transform]="poseOf(i)"
              [attr.inert]="isTop ? null : ''"
            >
              <div class="card__body">
                <div class="card__front" [attr.aria-hidden]="isTop && flipped() ? 'true' : null">
                  @if (project.images[0]; as cover) {
                    <img
                      [src]="cover.src"
                      [alt]="cover.alt[lang]"
                      width="960"
                      height="600"
                      loading="lazy"
                      decoding="async"
                      draggable="false"
                    />
                  }
                </div>
                <div class="card__back" [attr.aria-hidden]="isTop && flipped() ? null : 'true'">
                  @if (prepared().has(i)) {
                    @for (image of project.images.slice(1); track image.src) {
                      <img
                        [src]="image.src"
                        [alt]="image.alt[lang]"
                        width="960"
                        height="600"
                        loading="lazy"
                        decoding="async"
                        draggable="false"
                      />
                    }
                  }
                </div>
              </div>
            </div>
          }
        </div>

        <div class="deck__controls">
          <app-project-nav [projects]="projects()" [active]="active()" (step)="step($event)" (choose)="choose($event)" />
          <button type="button" class="btn btn--small" [disabled]="!hasScreens()" (click)="flip()">
            {{ flipped() ? t.showCover : t.showScreens }}
          </button>
        </div>
      </div>

      <div class="deck__sheets" [class.is-changing]="interacted()">
        @for (project of projects(); track project.id; let i = $index) {
          <app-project-sheet [project]="project" [active]="i === active()" />
        }
      </div>

      <p class="visually-hidden" aria-live="polite">{{ announcement() }}</p>
    </div>
  `,
})
export class ProjectDeck {
  protected readonly i18n = inject(LanguageService);

  readonly projects = input.required<Project[]>();

  private readonly window = inject(DOCUMENT).defaultView!;
  private readonly cards = viewChildren<ElementRef<HTMLElement>>('card');

  /** Projeto escolhido e carta no topo, sem dar a volta (depois do último, a conta continua): em um salto, o topo vem atrás. */
  private readonly target = signal(0);
  private readonly top = signal(0);
  protected readonly active = computed(() => wrap(this.target(), this.projects().length));
  private readonly topCard = computed(() => wrap(this.top(), this.projects().length));

  /** Cartas com o verso pronto: a do topo, a próxima e as que já passaram por lá. */
  protected readonly prepared = linkedSignal<number, ReadonlySet<number>>({
    source: this.topCard,
    computation: (card, previous) =>
      new Set([...(previous?.value ?? []), card, wrap(card + 1, this.projects().length)]),
  });

  protected readonly flipped = signal(false);
  protected readonly hasScreens = computed(() => this.projects()[this.active()].images.length > 1);
  /** Deslocamento da carta do topo enquanto é arrastada. */
  protected readonly dragged = signal<{ x: number; y: number } | null>(null);

  /** Anunciado aos leitores de tela só depois de uma troca (não no carregamento). */
  protected readonly interacted = signal(false);
  protected readonly announcement = computed(() => {
    if (!this.interacted()) return '';
    const list = this.projects();
    const { of } = this.i18n.t().projects.carousel;
    return `${this.active() + 1} ${of} ${list.length}: ${this.i18n.text(list[this.active()].name)}`;
  });

  private stepTimer = 0;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.window.clearTimeout(this.stepTimer));
  }

  /** Posição da carta no monte: 0 é a do topo. */
  protected depthOf(index: number): number {
    return wrap(index - this.top(), this.projects().length);
  }

  /** Cada carta tem a sua inclinação: o monte parece feito à mão, mas é sempre o mesmo. */
  protected poseOf(index: number): string {
    const depth = clamp(this.depthOf(index), 0, VISIBLE_DEPTH);
    if (depth) {
      const side = noise(index) > 0.5 ? 1 : -1;
      const angle = (noise(index + 9) - 0.5) * 11;
      return `translate(${depth * side * 9}px, ${depth * -10}px) rotate(${angle.toFixed(2)}deg)`;
    }
    const { x, y } = this.dragged() ?? { x: 0, y: 0 };
    return `translate(${x}px, ${y * 0.35}px) rotate(${x / 22}deg)`;
  }

  protected step(delta: number, side = Math.sign(delta)): void {
    this.moveTo(this.target() + delta, side);
  }

  protected choose(index: number): void {
    this.moveTo(this.target() + shortestStep(this.active(), index, this.projects().length));
  }

  protected flip(): void {
    if (this.hasScreens() && this.target() === this.top()) this.flipped.update((flipped) => !flipped);
  }

  protected onPointerDown(event: PointerEvent): void {
    if (this.projects().length < 2) return;
    startDrag(this.window, event, {
      move: (x, y) => this.dragged.set({ x, y }),
      end: (x, speed) => {
        if (Math.abs(x) > THROW_PX || Math.abs(speed) > THROW_SPEED) this.step(1, Math.sign(x || speed));
        this.dragged.set(null);
      },
    });
  }

  /** `side`: por onde a carta passa, -1 (esquerda) ou 1 (direita). */
  private moveTo(target: number, side = 1): void {
    if (target === this.target()) return;
    this.window.clearTimeout(this.stepTimer);
    this.target.set(target);
    this.interacted.set(true);
    this.flipped.set(false);
    if (this.canAnimate()) this.stepPile(side);
    else this.top.set(target);
  }

  /** Move uma carta por vez, alternando os lados, até chegar à do projeto escolhido. */
  private stepPile(side: number): void {
    const remaining = this.target() - this.top();
    if (!remaining) return;
    const forward = remaining > 0;
    const card = this.cards()[wrap(forward ? this.top() : this.top() - 1, this.projects().length)].nativeElement;
    this.fly(card, side, forward);
    this.top.update((top) => top + Math.sign(remaining));
    this.stepTimer = this.window.setTimeout(() => this.stepPile(-side), STEP_MS);
  }

  /** A carta sai por um lado e entra por baixo do monte (ou por cima, ao voltar), sem atravessar as outras. */
  private fly(card: HTMLElement, side: number, toBottom: boolean): void {
    const timing = { duration: FLIGHT_MS };
    // Sem o último quadro, a animação termina na posição que a carta tiver no monte.
    card.animate(
      [
        { transform: getComputedStyle(card).transform, easing: 'cubic-bezier(0.3, 0.6, 0.4, 1)' },
        {
          transform: `translate(${side * 108}%, -4%) rotate(${side * 14}deg)`,
          offset: FLIGHT_TURN,
          easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
        },
      ],
      timing,
    );
    const zIndex = toBottom ? this.projects().length + 1 : 0;
    card.animate([{ zIndex }, { zIndex, offset: FLIGHT_TURN, easing: 'step-start' }], timing);
  }

  private canAnimate(): boolean {
    return (
      typeof this.cards()[0]?.nativeElement.animate === 'function' &&
      !this.window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    );
  }
}
