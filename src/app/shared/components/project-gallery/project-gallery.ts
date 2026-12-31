import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  afterNextRender,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { LanguageService } from '../../../core/services/language.service';
import { ProjectImage } from '../../../models/project.model';
import { Icon } from '../icon/icon';

/** Distância mínima (px) de um deslize horizontal para trocar de imagem no toque. */
const SWIPE_PX = 40;
/** Tempo (ms) de cada imagem na troca automática. */
const AUTOPLAY_MS = 5000;

/**
 * Galeria de imagens do card de projeto: setas sobre a imagem (visíveis no hover/foco no desktop,
 * sempre visíveis no toque), indicadores, contador e legenda.
 * Setas do teclado e deslizes sobre a imagem trocam a tela sem trocar de projeto.
 *
 * Com `autoplay`, a imagem do projeto ativo troca sozinha enquanto está na tela. Espera com o mouse em cima
 * ou o foco do teclado dentro, e não roda para quem prefere menos movimento.
 *
 * Classes no elemento: `is-fill` encaixa a galeria em um card sem padding, com a altura que ele definir;
 * `is-full` ocupa toda a área do pai (as variáveis `--cover-position`, `--gallery-middle` e `--gallery-end` ajustam o
 * enquadramento da capa e a posição dos controles); `is-clean` deixa só os indicadores e as setas (a legenda continua
 * para leitores de tela).
 */
@Component({
  selector: 'app-project-gallery',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './project-gallery.scss',
  host: {
    role: 'group',
    '[attr.aria-label]': 'i18n.t().projects.gallery.label',
    '(keydown.arrowleft)': 'step(-1, $event)',
    '(keydown.arrowright)': 'step(1, $event)',
    '(pointerenter)': 'hovered.set($event.pointerType === "mouse")',
    '(pointerleave)': 'hovered.set(false)',
    '(focusin)': 'onFocusIn($event)',
    '(focusout)': 'focused.set(false)',
  },
  template: `
    @let lang = i18n.lang();
    @let g = i18n.t().projects.gallery;
    @let list = images();
    @let n = list.length;
    <figure class="gallery">
      <div class="gallery__frame" (pointerdown)="onPointerDown($event)" (pointerup)="onPointerUp($event)">
        <div class="gallery__track" [style.transform]="'translateX(' + -100 * index() + '%)'">
          @for (image of list; track image.src; let i = $index) {
            <!-- Na troca automática, a próxima imagem já vem carregada. -->
            <img
              [attr.loading]="playing() && i === (index() + 1) % n ? 'eager' : 'lazy'"
              [src]="image.src"
              [alt]="image.alt[lang]"
              [attr.aria-hidden]="i !== index() ? 'true' : null"
              width="960"
              height="600"
              decoding="async"
              draggable="false"
            />
          }
        </div>

        <!-- Selo projetado pelo card (status do projeto), no canto superior esquerdo. -->
        <ng-content select="[galleryBadge]" />

        @if (n > 1) {
          <span class="gallery__count" aria-hidden="true">{{ index() + 1 }} / {{ n }}</span>
          <button type="button" class="gallery__nav gallery__nav--prev" [attr.aria-label]="g.prev" (click)="step(-1)">
            <app-icon name="chevron-left" />
          </button>
          <button type="button" class="gallery__nav gallery__nav--next" [attr.aria-label]="g.next" (click)="step(1)">
            <app-icon name="chevron-right" />
          </button>
          <div class="gallery__dots">
            @for (image of list; track image.src; let i = $index) {
              <button
                type="button"
                [attr.aria-label]="g.image + ' ' + (i + 1) + ' ' + g.of + ' ' + n + ': ' + image.caption[lang]"
                [attr.aria-current]="i === index() ? 'true' : null"
                (click)="index.set(i)"
              ></button>
            }
          </div>
        }
      </div>

      @if (list[index()]; as current) {
        <figcaption class="gallery__caption" [attr.aria-live]="playing() ? 'off' : 'polite'">
          <strong>{{ current.caption[lang] }}</strong>
          @if (n > 1) {
            <span class="mono-label">{{ index() + 1 }} {{ g.of }} {{ n }}</span>
          }
        </figcaption>
      }
    </figure>
  `,
})
export class ProjectGallery {
  protected readonly i18n = inject(LanguageService);

  readonly images = input.required<ProjectImage[]>();
  /** Quando o card deixa de ser o ativo, a galeria volta à primeira imagem. */
  readonly active = input(true);
  /** Troca a imagem sozinha a cada 5 s. */
  readonly autoplay = input(false, { transform: booleanAttribute });

  /** Imagem na tela. Volta à primeira quando a galeria passa a mostrar outro projeto. */
  readonly index = linkedSignal({ source: this.images, computation: () => 0 });
  protected readonly hovered = signal(false);
  protected readonly focused = signal(false);
  private readonly onScreen = signal(false);
  protected readonly playing = computed(
    () =>
      this.autoplay() &&
      this.active() &&
      this.images().length > 1 &&
      this.onScreen() &&
      !this.hovered() &&
      !this.focused(),
  );

  private readonly window = inject(DOCUMENT).defaultView;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private pointerStartX: number | null = null;

  constructor() {
    effect(() => {
      if (!this.active()) this.index.set(0);
    });

    // Cada troca, automática ou não, recomeça a contagem.
    effect((onCleanup) => {
      this.index();
      if (!this.playing()) return;
      const timer = setTimeout(() => this.step(1), AUTOPLAY_MS);
      onCleanup(() => clearTimeout(timer));
    });

    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      if (this.autoplay()) this.watchScreen(destroyRef);
    });
  }

  protected step(delta: number, event?: Event): void {
    // Não deixa a seta do teclado chegar ao carrossel (que trocaria de projeto).
    event?.stopPropagation();
    const n = this.images().length;
    if (n < 2) return;
    this.index.update((i) => (((i + delta) % n) + n) % n);
  }

  /** Só o foco do teclado pausa: um clique ou toque nas setas também deixa o foco nelas. */
  protected onFocusIn(event: FocusEvent): void {
    this.focused.set((event.target as HTMLElement).matches(':focus-visible'));
  }

  protected onPointerDown(event: PointerEvent): void {
    event.stopPropagation();
    this.pointerStartX = event.clientX;
  }

  protected onPointerUp(event: PointerEvent): void {
    event.stopPropagation();
    if (this.pointerStartX === null) return;
    const dx = event.clientX - this.pointerStartX;
    this.pointerStartX = null;
    if (Math.abs(dx) >= SWIPE_PX) this.step(dx < 0 ? 1 : -1);
  }

  private watchScreen(destroyRef: DestroyRef): void {
    const window = this.window as (Window & typeof globalThis) | null;
    if (!window?.IntersectionObserver || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new window.IntersectionObserver(
      (entries) => this.onScreen.set(entries[entries.length - 1].isIntersecting),
      { threshold: 0.5 },
    );
    observer.observe(this.host);
    destroyRef.onDestroy(() => observer.disconnect());
  }
}
