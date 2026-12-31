import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { LanguageService } from '../../../core/services/language.service';
import { SectionBackdropService } from '../../../core/services/section-backdrop.service';
import { ThemeService } from '../../../core/services/theme.service';
import { BackdropSlot } from '../../../models/section-backdrop.model';
import type { Paint } from './canvas-scenes';
import { measureContent } from './geometry';
import { Painter } from './painter';
import type { Frame, Scene } from './scenes';

/** Instante mostrado com "reduzir movimento", em milissegundos. */
const STILL_TIME = 20_000;
const MAX_PIXEL_RATIO = 2;

/**
 * Fundo decorativo de triângulos das seções sem malha. Uso: primeiro filho de uma
 * `<section class="section backdrop-host">`. O desenho vem do `SectionBackdropService`.
 *
 * Os desenhos (scenes.ts) são carregados sob demanda, refeitos quando a seção muda de tamanho
 * ou de idioma e pausados fora da tela.
 */
@Component({
  selector: 'app-section-backdrop',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // As formas são criadas fora do template: os estilos usam o prefixo sb- no lugar do escopo.
  encapsulation: ViewEncapsulation.None,
  host: { 'aria-hidden': 'true', class: 'is-paused' },
  styleUrl: './section-backdrop.scss',
  template: `
    <svg #svg focusable="false"></svg>
    <canvas #canvas width="0" height="0"></canvas>
  `,
})
export class SectionBackdrop {
  readonly slot = input.required<BackdropSlot>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly window = inject(DOCUMENT).defaultView;
  private readonly backdrop = inject(SectionBackdropService);
  private readonly variant = computed(() => this.backdrop.variants()[this.slot()]);
  private readonly i18n = inject(LanguageService);
  private readonly theme = inject(ThemeService).theme;
  private readonly svg = viewChild.required<ElementRef<SVGSVGElement>>('svg');
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  private drawTimer?: ReturnType<typeof setTimeout>;
  private drawId = 0;
  private frame?: Frame;
  /** Presente só nos desenhos em canvas. */
  private painter?: Painter;
  private frameId = 0;
  private visible = false;

  constructor() {
    // Sem as APIs de medição (ex.: testes em jsdom) a seção fica apenas sem o fundo.
    if (!this.window?.ResizeObserver || !this.window.IntersectionObserver) return;

    afterRenderEffect(() => {
      this.variant();
      this.i18n.lang();
      this.scheduleDraw();
    });
    afterRenderEffect(() => {
      this.theme();
      this.painter?.readTheme();
      this.paintNow();
    });

    const resize = new ResizeObserver(() => this.scheduleDraw());
    const intersection = new IntersectionObserver((entries) => {
      this.visible = entries[entries.length - 1].isIntersecting;
      this.host.classList.toggle('is-paused', !this.visible);
      this.updateLoop();
    });
    afterNextRender(() => {
      resize.observe(this.host);
      intersection.observe(this.host);
    });

    inject(DestroyRef).onDestroy(() => {
      resize.disconnect();
      intersection.disconnect();
      clearTimeout(this.drawTimer);
      this.drawId++;
      this.clear();
    });
  }

  private scheduleDraw(): void {
    clearTimeout(this.drawTimer);
    this.drawTimer = setTimeout(() => void this.draw(), 150);
  }

  private async draw(): Promise<void> {
    const id = ++this.drawId;
    const variant = this.variant();
    if (variant === 'none') {
      this.clear();
      return;
    }

    // É só decoração: se o arquivo não carregar, a seção segue sem fundo.
    const scenes = await import('./scenes').catch(() => null);
    if (!scenes || id !== this.drawId) return;

    const rect = this.host.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    this.clear();
    const scene: Scene = scenes.SCENES[variant]({
      width: rect.width,
      height: rect.height,
      slot: this.slot(),
      content: (within) => measureContent(this.host.parentElement!, rect, within),
    });
    if ('paint' in scene) {
      this.prepareCanvas(scene.paint, rect);
    } else {
      const svg = this.svg().nativeElement;
      svg.setAttribute('viewBox', `0 0 ${rect.width} ${rect.height}`);
      svg.innerHTML = scene.markup;
      this.frame = scene.createFrame?.(svg);
    }
    this.updateLoop();
  }

  private prepareCanvas(paint: Paint, { width, height }: DOMRect): void {
    const canvas = this.canvas().nativeElement;
    const context = canvas.getContext('2d');
    if (!context) return;
    const ratio = Math.min(MAX_PIXEL_RATIO, this.window!.devicePixelRatio);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.scale(ratio, ratio);
    const painter = new Painter(context);
    this.painter = painter;
    this.frame = (time) => {
      context.clearRect(0, 0, width, height);
      paint(painter, time);
    };
    this.paintNow();
  }

  /** O canvas precisa de um quadro mesmo sem animação: ao ser criado e quando o tema muda. */
  private paintNow(): void {
    if (this.painter) this.frame?.(this.prefersReducedMotion() ? STILL_TIME : performance.now());
  }

  private clear(): void {
    cancelAnimationFrame(this.frameId);
    this.frameId = 0;
    this.frame = undefined;
    this.painter = undefined;
    this.svg().nativeElement.replaceChildren();
    const canvas = this.canvas().nativeElement;
    canvas.width = canvas.height = 0; // apaga o desenho e libera a memória
  }

  private updateLoop(): void {
    cancelAnimationFrame(this.frameId);
    this.frameId = 0;
    if (!this.visible || !this.frame || this.prefersReducedMotion()) return;
    const tick = (time: number) => {
      this.frame?.(time);
      this.frameId = requestAnimationFrame(tick);
    };
    this.frameId = requestAnimationFrame(tick);
  }

  private prefersReducedMotion(): boolean {
    return !!this.window?.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  }
}
