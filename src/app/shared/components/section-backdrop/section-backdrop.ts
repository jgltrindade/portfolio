import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  afterRenderEffect,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { LanguageService } from '../../../core/services/language.service';
import { SectionBackdropService } from '../../../core/services/section-backdrop.service';
import { BackdropSlot } from '../../../models/section-backdrop.model';
import { measureContent } from './geometry';
import type { Frame } from './scenes';

/**
 * Fundo decorativo de triângulos das seções sem malha. Uso: primeiro filho de uma
 * `<section class="section backdrop-host">`. O desenho vem de `profile.sectionBackdrop`.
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
  template: `<svg #svg focusable="false"></svg>`,
})
export class SectionBackdrop {
  readonly slot = input.required<BackdropSlot>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly window = inject(DOCUMENT).defaultView;
  private readonly backdrop = inject(SectionBackdropService);
  private readonly i18n = inject(LanguageService);
  private readonly svg = viewChild.required<ElementRef<SVGSVGElement>>('svg');

  private drawTimer?: ReturnType<typeof setTimeout>;
  private drawId = 0;
  private frame?: Frame;
  private frameId = 0;
  private visible = false;
  private pointer: { x: number; y: number } | null = null;
  private pointerListeners?: AbortController;

  constructor() {
    // Sem as APIs de medição (ex.: testes em jsdom) a seção fica apenas sem o fundo.
    if (!this.window?.ResizeObserver || !this.window.IntersectionObserver) return;

    afterRenderEffect(() => {
      this.backdrop.variant();
      this.i18n.lang();
      this.scheduleDraw();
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
    const variant = this.backdrop.variant();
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
    const svg = this.svg().nativeElement;
    const scene = scenes.SCENES[variant]({
      width: rect.width,
      height: rect.height,
      slot: this.slot(),
      content: () => measureContent(this.host.parentElement!, rect),
    });
    svg.setAttribute('viewBox', `0 0 ${rect.width} ${rect.height}`);
    svg.innerHTML = scene.markup;
    this.frame = scene.createFrame?.(svg);
    if (!this.frame) return;

    if (variant === 'compass') this.trackPointer();
    if (this.prefersReducedMotion()) this.runFrame(0);
    else this.updateLoop();
  }

  private clear(): void {
    cancelAnimationFrame(this.frameId);
    this.frameId = 0;
    this.frame = undefined;
    this.pointerListeners?.abort();
    this.svg().nativeElement.replaceChildren();
  }

  private updateLoop(): void {
    cancelAnimationFrame(this.frameId);
    this.frameId = 0;
    if (!this.visible || !this.frame || this.prefersReducedMotion()) return;
    const tick = (time: number) => {
      this.runFrame(time);
      this.frameId = requestAnimationFrame(tick);
    };
    this.frameId = requestAnimationFrame(tick);
  }

  private runFrame(time: number): void {
    this.frame?.({
      time,
      rect: this.host.getBoundingClientRect(),
      viewportHeight: this.window!.innerHeight,
      pointer: this.pointer,
      reducedMotion: this.prefersReducedMotion(),
    });
  }

  private trackPointer(): void {
    this.pointerListeners = new AbortController();
    const options = { signal: this.pointerListeners.signal, passive: true };
    this.window!.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType === 'mouse') this.pointer = { x: event.clientX, y: event.clientY };
      },
      options,
    );
    this.host.ownerDocument.documentElement.addEventListener('pointerleave', () => (this.pointer = null), options);
  }

  private prefersReducedMotion(): boolean {
    return !!this.window?.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  }
}
