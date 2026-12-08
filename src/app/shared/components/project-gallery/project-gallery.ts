import { ChangeDetectionStrategy, Component, effect, inject, input, signal } from '@angular/core';
import { LanguageService } from '../../../core/services/language.service';
import { ProjectImage } from '../../../models/project.model';
import { Icon } from '../icon/icon';

/** Distância mínima (px) de um deslize horizontal para trocar de imagem no toque. */
const SWIPE_PX = 40;

/**
 * Galeria de imagens do card de projeto: setas sobre a imagem (visíveis no hover/foco no desktop,
 * sempre visíveis no toque), indicadores, contador e legenda.
 * Setas do teclado e deslizes sobre a imagem trocam a tela sem trocar o projeto do carrossel.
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
            <img
              [src]="image.src"
              [alt]="image.alt[lang]"
              [attr.aria-hidden]="i !== index() ? 'true' : null"
              width="960"
              height="600"
              loading="lazy"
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
        <figcaption class="gallery__caption" aria-live="polite">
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
  /** Quando o card deixa de ser o ativo no carrossel, a galeria volta à primeira imagem. */
  readonly active = input(true);

  protected readonly index = signal(0);
  private pointerStartX: number | null = null;

  constructor() {
    effect(() => {
      if (!this.active()) this.index.set(0);
    });
  }

  protected step(delta: number, event?: Event): void {
    // Não deixa a seta do teclado chegar ao carrossel (que trocaria de projeto).
    event?.stopPropagation();
    const n = this.images().length;
    if (n < 2) return;
    this.index.update((i) => (((i + delta) % n) + n) % n);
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
}
