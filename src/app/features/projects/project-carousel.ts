import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { LanguageService } from '../../core/services/language.service';
import { Project } from '../../models/project.model';
import { Icon } from '../../shared/components/icon/icon';
import { ProjectCard } from '../../shared/components/project-card/project-card';

/** Distância mínima (px) de um deslize horizontal para trocar de projeto no toque. */
const SWIPE_PX = 50;

/**
 * Carrossel de projetos: o card ativo fica no centro, maior; os vizinhos aparecem menores
 * e esmaecidos dos lados. É circular (o último leva ao primeiro).
 *
 * Navegação: setas, indicadores, teclado (← →), clique num card lateral e deslize no toque.
 * Só o card ativo é interativo e lido por leitores de tela (os demais ficam `inert`).
 */
@Component({
  selector: 'app-project-carousel',
  imports: [ProjectCard, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './project-carousel.scss',
  template: `
    @let t = i18n.t();
    @let c = t.projects.carousel;
    <div
      class="carousel"
      role="region"
      aria-roledescription="{{ c.roledescription }}"
      [attr.aria-label]="c.label"
      (keydown.arrowleft)="prev()"
      (keydown.arrowright)="next()"
    >
      <!-- Navegação antes dos cards: fica sempre no mesmo lugar, qualquer que seja a altura do card. -->
      <div class="carousel__controls">
        <button type="button" class="carousel__arrow carousel__arrow--prev" [attr.aria-label]="c.prev" (click)="prev()">
          <app-icon name="chevron-left" />
        </button>

        <div class="carousel__dots">
          @for (project of projects(); track project.id; let i = $index) {
            <button
              type="button"
              class="carousel__dot"
              [attr.aria-label]="c.goTo + ': ' + i18n.text(project.name)"
              [attr.aria-current]="i === active() ? 'true' : null"
              (click)="go(i)"
            ></button>
          }
        </div>

        <button type="button" class="carousel__arrow carousel__arrow--next" [attr.aria-label]="c.next" (click)="next()">
          <app-icon name="chevron-right" />
        </button>
      </div>

      <div class="carousel__stage" (pointerdown)="onPointerDown($event)" (pointerup)="onPointerUp($event)">
        @for (project of projects(); track project.id; let i = $index) {
          @let o = offset(i);
          <div
            class="carousel__slide"
            role="group"
            aria-roledescription="{{ c.slide }}"
            [attr.aria-label]="i + 1 + ' ' + c.of + ' ' + projects().length + ': ' + i18n.text(project.name)"
            [attr.data-position]="o === 0 ? 'active' : o === -1 ? 'prev' : o === 1 ? 'next' : 'hidden'"
            (click)="onSlideClick(i)"
          >
            <app-project-card [project]="project" [active]="o === 0" [attr.inert]="o !== 0 ? '' : null" />
          </div>
        }
      </div>

      <p class="visually-hidden" aria-live="polite">{{ announcement() }}</p>
    </div>
  `,
})
export class ProjectCarousel {
  protected readonly i18n = inject(LanguageService);

  readonly projects = input.required<Project[]>();

  protected readonly active = signal(0);
  /** Anunciado aos leitores de tela só depois de uma troca (não no carregamento). */
  private readonly interacted = signal(false);
  protected readonly announcement = computed(() => {
    if (!this.interacted()) return '';
    const list = this.projects();
    const c = this.i18n.t().projects.carousel;
    const current = list[this.active()];
    return current ? `${this.active() + 1} ${c.of} ${list.length}: ${this.i18n.text(current.name)}` : '';
  });

  private pointerStartX: number | null = null;

  /** Posição relativa ao ativo, no menor caminho do círculo: 0 = centro, -1/1 = lados, demais = escondidos. */
  protected offset(index: number): number {
    const n = this.projects().length;
    let d = (((index - this.active()) % n) + n) % n;
    if (d > n / 2) d -= n;
    return d;
  }

  protected go(index: number): void {
    const n = this.projects().length;
    this.active.set(((index % n) + n) % n);
    this.interacted.set(true);
  }

  /**
   * Clique num card lateral: traz ele para o centro. Precisa ser um método sem retorno: se a expressão
   * do template resultasse em `false`, o Angular cancelaria o clique e os links do card não abririam.
   */
  protected onSlideClick(index: number): void {
    if (index !== this.active()) this.go(index);
  }

  protected prev(): void {
    this.go(this.active() - 1);
  }

  protected next(): void {
    this.go(this.active() + 1);
  }

  protected onPointerDown(event: PointerEvent): void {
    this.pointerStartX = event.pointerType === 'mouse' ? null : event.clientX;
  }

  protected onPointerUp(event: PointerEvent): void {
    if (this.pointerStartX === null) return;
    const dx = event.clientX - this.pointerStartX;
    this.pointerStartX = null;
    if (Math.abs(dx) < SWIPE_PX) return;
    if (dx < 0) this.next();
    else this.prev();
  }
}
