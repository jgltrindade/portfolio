import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  input,
  signal,
  untracked,
  viewChild,
  viewChildren,
} from '@angular/core';
import { HEADER_BOTTOM_PX } from '../../../core/layout';
import { LanguageService } from '../../../core/services/language.service';
import { Project } from '../../../models/project.model';
import { BlindCard } from './blind-card';
import { BladeState, BlindTips, TipsStyle } from './blind-tips';

/** Distância mínima (px) de um deslize horizontal para trocar de projeto no toque. */
const SWIPE_PX = 45;
/** Acima disso as lâminas ficam mais finas e, no celular, a serra rola de lado. */
const MANY_PROJECTS = 8;
/** Mesmo limite do mixin `below-md`. */
const PHONE_QUERY = '(max-width: 47.98rem)';

const DESKTOP_TIPS: TipsStyle = {
  rows: 6,
  headroom: 46,
  colorShade: [
    [0, 'rgb(35 8 15 / 0.92)'],
    [1, 'rgb(35 8 15 / 0.25)'],
  ],
};
// Celular: a lâmina é baixa e o nome ocupa quase toda ela.
const PHONE_TIPS: TipsStyle = {
  rows: 4,
  headroom: 24,
  colorShade: [
    [0, 'rgb(35 8 15 / 0.95)'],
    [0.45, 'rgb(35 8 15 / 0.95)'],
    [0.72, 'rgb(35 8 15 / 0.7)'],
    [1, 'rgb(35 8 15 / 0)'],
  ],
};

/**
 * Persianas: o projeto aberto e, ao redor dele, uma lâmina para cada um dos outros, com a ponta se desfazendo
 * em triângulos (blind-tips.ts). As alturas caem conforme a distância do aberto e formam uma serra, por onde
 * o fundo da seção aparece.
 *
 * No celular, as lâminas ficam embaixo do card, presas à base da tela enquanto a seção está visível.
 * A altura da seção não muda ao trocar de projeto: o fundo animado não precisa ser refeito.
 *
 * Navegação: clique ou toque nas lâminas, teclado (← →) e deslize sobre o card.
 */
@Component({
  selector: 'app-project-blinds',
  imports: [BlindCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './project-blinds.scss',
  host: {
    '(keydown.arrowleft)': 'go(active() - 1)',
    '(keydown.arrowright)': 'go(active() + 1)',
  },
  template: `
    @let b = i18n.t().projects.preview;
    <div
      class="blinds"
      role="region"
      [class.blinds--many]="projects().length > manyProjects"
      [style.--count]="projects().length"
      [attr.aria-label]="b.label"
    >
      <div
        #cards
        class="blinds__cards"
        [class.is-back]="backwards()"
        [class.is-changing]="interacted()"
        (pointerdown)="onPointerDown($event)"
        (pointerup)="onPointerUp($event)"
        (pointercancel)="swipeStart = null"
      >
        @for (project of shownProjects(); track project.id) {
          @let isActive = project === projects()[active()];
          <app-blind-card
            animate.leave="is-leaving"
            [class.is-active]="isActive"
            [style.--index]="projects().indexOf(project)"
            [project]="project"
            [active]="isActive"
            [attr.inert]="isActive ? null : ''"
          />
        }
      </div>

      <div #row class="blinds__row" role="group" [attr.aria-label]="b.choose">
        <div #track class="blinds__track">
          @for (project of projects(); track project.id; let i = $index) {
            <button
              type="button"
              class="blade"
              [class.is-active]="i === active()"
              [class.is-after]="i > active()"
              [style.--index]="i"
              [style.height.%]="heightOf(i)"
              [attr.aria-current]="i === active() ? 'true' : null"
              [attr.inert]="i === active() && !phone() ? '' : null"
              (click)="go(i)"
              (pointerenter)="onHover(i, $event)"
              (pointerleave)="tips?.hover(i, false)"
            >
              <canvas #canvas aria-hidden="true" width="0" height="0"></canvas>
              <span class="blade__name">{{ i18n.text(project.name) }}</span>
            </button>
          }
        </div>
      </div>

      <p class="visually-hidden" aria-live="polite">{{ announcement() }}</p>
    </div>
  `,
})
export class ProjectBlinds {
  protected readonly i18n = inject(LanguageService);
  protected readonly manyProjects = MANY_PROJECTS;

  readonly projects = input.required<Project[]>();

  private readonly document = inject(DOCUMENT);
  private readonly window = this.document.defaultView;
  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly cards = viewChild.required<ElementRef<HTMLElement>>('cards');
  private readonly row = viewChild.required<ElementRef<HTMLElement>>('row');
  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  private readonly canvases = viewChildren<ElementRef<HTMLCanvasElement>>('canvas');

  protected readonly active = signal(0);
  protected readonly phone = signal(false);
  /** No celular todos os cards ocupam o mesmo espaço: o mais alto define a altura da seção. */
  protected readonly shownProjects = computed(() =>
    this.phone() ? this.projects() : [this.projects()[this.active()]],
  );

  /** Anunciado aos leitores de tela só depois de uma troca (não no carregamento). */
  protected readonly interacted = signal(false);
  protected readonly announcement = computed(() => {
    if (!this.interacted()) return '';
    const list = this.projects();
    const { of } = this.i18n.t().projects.carousel;
    return `${this.active() + 1} ${of} ${list.length}: ${this.i18n.text(list[this.active()].name)}`;
  });

  /** Sentido da última troca: define de que lado o card novo se abre e o anterior se fecha. */
  protected readonly backwards = signal(false);

  protected tips?: BlindTips;
  protected swipeStart: number | null = null;

  constructor() {
    const media = this.window?.matchMedia?.(PHONE_QUERY);
    if (media) {
      this.phone.set(media.matches);
      const update = () => this.phone.set(media.matches);
      media.addEventListener('change', update);
      inject(DestroyRef).onDestroy(() => media.removeEventListener('change', update));
    }
    this.setUpTips();
  }

  protected go(index: number): void {
    const next = Math.max(0, Math.min(this.projects().length - 1, index));
    if (next === this.active()) return;
    const hadFocus = this.host.contains(this.document.activeElement);
    this.backwards.set(next < this.active());
    this.active.set(next);
    this.interacted.set(true);
    afterNextRender(() => this.afterChange(hadFocus), { injector: this.injector });
  }

  /** Altura da lâmina, em % da maior: quanto mais longe do projeto aberto, mais baixa. */
  protected heightOf(index: number): number {
    const distance = Math.abs(index - this.active());
    if (!distance) return 100;
    return this.phone() ? Math.max(86, 98 - distance * 3) : Math.max(46, 97 - distance * 9);
  }

  protected onHover(index: number, event: PointerEvent): void {
    if (event.pointerType === 'mouse') this.tips?.hover(index, true);
  }

  protected onPointerDown(event: PointerEvent): void {
    this.swipeStart = event.pointerType === 'mouse' ? null : event.clientX;
  }

  protected onPointerUp(event: PointerEvent): void {
    if (this.swipeStart === null) return;
    const dx = event.clientX - this.swipeStart;
    this.swipeStart = null;
    if (Math.abs(dx) >= SWIPE_PX) this.go(this.active() + (dx < 0 ? 1 : -1));
  }

  private afterChange(hadFocus: boolean): void {
    const cards = this.cards().nativeElement;
    if (this.phone()) {
      // As lâminas estão sempre à mão: se o começo do card já passou, volta até ele.
      if (cards.getBoundingClientRect().top < HEADER_BOTTOM_PX) cards.scrollIntoView({ block: 'start' });
      this.centerActiveBlade();
    }
    // A lâmina clicada (computador) ou o card anterior saiu: o foco segue para o projeto aberto.
    const focused = this.document.activeElement;
    if (hadFocus && !(this.phone() && focused?.classList.contains('blade'))) {
      const { id } = this.projects()[this.active()];
      this.document.getElementById(`project-${id}`)?.focus({ preventScroll: true });
    }
  }

  /** Com muitos projetos, a serra do celular rola de lado. */
  private centerActiveBlade(): void {
    const track = this.track().nativeElement;
    if (track.scrollWidth <= track.clientWidth) return;
    const blade = track.children[this.active()] as HTMLElement;
    track.scrollTo({ left: blade.offsetLeft + (blade.offsetWidth - track.clientWidth) / 2, behavior: 'smooth' });
  }

  private setUpTips(): void {
    // Sem as APIs de medição (ex.: testes em jsdom) as lâminas ficam lisas.
    const window = this.window as (Window & typeof globalThis) | null;
    if (!window?.ResizeObserver || !window.IntersectionObserver) return;

    const resize = new window.ResizeObserver(() => this.mountTips());
    afterNextRender(() => {
      this.tips = new BlindTips(window, this.row().nativeElement);
      resize.observe(this.track().nativeElement);
    });
    afterRenderEffect(() => {
      this.phone();
      this.projects();
      this.mountTips();
    });
    afterRenderEffect(() => {
      this.active();
      untracked(() => this.tips?.update(this.bladeStates()));
    });
    inject(DestroyRef).onDestroy(() => {
      resize.disconnect();
      this.tips?.destroy();
    });
  }

  private mountTips(): void {
    untracked(() => {
      const states = this.bladeStates();
      const maxHeight = this.maxBladeHeight();
      this.tips?.mount(
        this.canvases().map(({ nativeElement: canvas }, i) => ({
          ...states[i],
          canvas,
          width: canvas.parentElement!.offsetWidth,
          maxHeight,
          image: this.projects()[i].images[0]?.src ?? '',
          seed: i + 1,
        })),
        this.phone() ? PHONE_TIPS : DESKTOP_TIPS,
      );
    });
  }

  private bladeStates(): BladeState[] {
    const maxHeight = this.maxBladeHeight();
    return this.projects().map((_, i) => ({
      height: (maxHeight * this.heightOf(i)) / 100,
      whole: i === this.active(),
      before: i < this.active(),
    }));
  }

  private maxBladeHeight(): number {
    const track = this.track().nativeElement;
    return track.clientHeight - parseFloat(getComputedStyle(track).paddingTop);
  }
}
