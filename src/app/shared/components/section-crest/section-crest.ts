import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  afterNextRender,
  afterRenderEffect,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { ThemeService } from '../../../core/services/theme.service';
import { Painter } from '../section-backdrop/painter';
import { Crest, createCrest } from './crest-scene';

const MAX_PIXEL_RATIO = 2;
/** Parte da janela que a seção sobe, desde a base, até a crista ficar completa. */
const TRAVEL = 0.7;
/** Rapidez com que a crista alcança a rolagem, por segundo: suaviza os saltos da roda do mouse. */
const FOLLOW = 10;

/**
 * Transição entre as seções: uma crista de triângulos que cresce conforme a rolagem, sempre para dentro
 * da seção com malha. Numa seção sem malha, ela sobe sobre a seção anterior (que tem malha); numa seção
 * com malha (`.mesh-bg`), ela desce do topo da própria seção. Uso: primeiro filho de uma
 * `<section class="section">`. O resto da transição (a seção que sai afunda e escurece) fica em styles.scss.
 *
 * Só desenha enquanto está na tela e a rolagem avança; não aparece com "reduzir movimento".
 */
@Component({
  selector: 'app-section-crest',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
  styles: `
    // A base cobre também a linha que abre a seção: ela só aparece entre as montanhas.
    :host {
      position: absolute;
      bottom: 100%;
      left: 0;
      width: 100%;
      pointer-events: none;
    }

    canvas {
      display: block;
      width: 100%;
    }

    // Numa seção com malha, a crista desce da linha de abertura para dentro dela, de ponta-cabeça.
    :host-context(.mesh-bg) {
      top: calc(-1 * var(--border-width));
      bottom: auto;

      canvas {
        transform: scaleY(-1);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      :host {
        display: none;
      }
    }
  `,
  template: `<canvas #canvas width="0" height="0"></canvas>`,
})
export class SectionCrest {
  /** Muda o relevo; alterna também o lado de onde a crista começa a crescer. */
  readonly seed = input.required<number>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly window = inject(DOCUMENT).defaultView;
  private readonly theme = inject(ThemeService).theme;
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  private crest?: Crest;
  private painter?: Painter;
  /**
   * Seção de cima, quando a crista desce para dentro desta (seção com malha): os dentes são dela e
   * escurecem junto com ela. Sem isso, ficariam na cor da seção de baixo.
   */
  private upper: Element | null = null;
  private width = 0;
  private progress = 0;
  private visible = false;
  private frameId = 0;
  /** Momento do último quadro; 0 quando a animação está parada. */
  private lastFrame = 0;

  constructor() {
    const win = this.window;
    // Sem as APIs de medição (ex.: testes em jsdom) as seções ficam só com a linha.
    if (!win?.ResizeObserver || !win.IntersectionObserver) return;

    afterRenderEffect(() => {
      this.theme();
      this.painter?.readTheme();
      this.paint();
    });

    // Observa a seção, e não a crista, que muda de altura ao ser redesenhada.
    const resize = new ResizeObserver(() => this.resize(this.host.clientWidth));
    const intersection = new IntersectionObserver((entries) => {
      this.visible = entries[entries.length - 1].isIntersecting;
      if (!this.visible) return;
      // Ao chegar por baixo (ou por um link) já entra no ponto certo, sem correr atrás da rolagem.
      this.progress = this.target();
      this.paint();
    });
    const listeners = new AbortController();
    afterNextRender(() => {
      this.upper = this.findUpper();
      resize.observe(this.host.parentElement!);
      intersection.observe(this.host);
      win.addEventListener('scroll', () => this.requestFrame(), {
        passive: true,
        signal: listeners.signal,
      });
    });

    inject(DestroyRef).onDestroy(() => {
      resize.disconnect();
      intersection.disconnect();
      listeners.abort();
      cancelAnimationFrame(this.frameId);
    });
  }

  /** A seção que vem antes desta na página: o topo (app-hero) ou a `.section` do componente anterior. */
  private findUpper(): Element | null {
    const section = this.host.parentElement!;
    if (!section.classList.contains('mesh-bg')) return null;
    const previous = section.parentElement?.previousElementSibling;
    return previous?.matches('app-hero, .section')
      ? previous
      : (previous?.querySelector('.section') ?? null);
  }

  /** Quanto a sombra de styles.scss (`section-dim`) já escureceu a seção de cima, de 0 a 1. */
  private upperShade(): number {
    if (!this.upper) return 0;
    const shadow = getComputedStyle(this.upper, '::after');
    // Sem animações de rolagem a sombra não existe, e a opacidade lida seria a padrão (1).
    if (shadow.content === 'none' || shadow.content === 'normal') return 0;
    return Number(shadow.opacity) || 0;
  }

  /** Avanço pela posição da linha que abre a seção, a mesma com a crista para cima ou para baixo. */
  private target(): number {
    const { top } = this.host.parentElement!.getBoundingClientRect();
    const { innerHeight } = this.window!;
    return Math.min(1, Math.max(0, (innerHeight - top) / (innerHeight * TRAVEL)));
  }

  private resize(width: number): void {
    if (!width || width === this.width) return;
    this.width = width;
    const inward = !!this.host.parentElement?.classList.contains('mesh-bg');
    this.crest = createCrest(width, this.seed(), inward);
    const canvas = this.canvas().nativeElement;
    const context = canvas.getContext('2d');
    if (!context) return;
    const ratio = Math.min(MAX_PIXEL_RATIO, this.window!.devicePixelRatio);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(this.crest.height * ratio);
    canvas.style.height = `${this.crest.height}px`;
    context.scale(ratio, ratio);
    this.painter = new Painter(context);
    this.progress = this.target();
    this.paint();
  }

  private requestFrame(): void {
    if (!this.visible) return;
    this.frameId ||= requestAnimationFrame((now) => {
      this.frameId = 0;
      const elapsed = this.lastFrame ? Math.min(0.05, (now - this.lastFrame) / 1000) : 1 / 60;
      const target = this.target();
      const distance = target - this.progress;
      const settled = Math.abs(distance) < 0.002;
      if (distance) {
        this.progress = settled
          ? target
          : this.progress + distance * (1 - Math.exp(-FOLLOW * elapsed));
      }
      // A sombra segue a rolagem sem atraso: muda mesmo quando a crista já está completa.
      if (distance || this.upperShade() !== this.painter?.groundShade) this.paint();
      this.lastFrame = settled ? 0 : now;
      if (!settled) this.requestFrame();
    });
  }

  private paint(): void {
    if (!this.painter || !this.crest) return;
    this.painter.groundShade = this.upperShade();
    this.painter.context.clearRect(0, 0, this.width, this.crest.height);
    this.crest.paint(this.painter, this.progress);
  }
}
