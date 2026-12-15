import { DOCUMENT, DestroyRef, Directive, ElementRef, afterRenderEffect, inject } from '@angular/core';
import { MeshHoverService } from '../../../core/services/mesh-hover.service';
import { MeshHoverVariant } from '../../../models/mesh-hover.model';
import { DetailEffect } from './detail-effect';
import { FabricEffect } from './fabric-effect';
import { FlipEffect } from './flip-effect';
import { GlowEffect } from './glow-effect';
import { MeshEffect, Point } from './mesh-effect';
import { PulseEffect } from './pulse-effect';
import { ReliefEffect } from './relief-effect';
import { ShatterEffect } from './shatter-effect';
import { WaveEffect } from './wave-effect';

const EFFECTS: Record<Exclude<MeshHoverVariant, 'none'>, (layer: HTMLElement) => MeshEffect> = {
  glow: (layer) => new GlowEffect(layer),
  lift: (layer) => new ReliefEffect(layer, 'lift'),
  sink: (layer) => new ReliefEffect(layer, 'sink'),
  wave: (layer) => new WaveEffect(layer),
  fabric: (layer) => new FabricEffect(layer),
  pulse: (layer) => new PulseEffect(layer),
  flip: (layer) => new FlipEffect(layer),
  shatter: (layer) => new ShatterEffect(layer),
  detail: (layer) => new DetailEffect(layer),
};
/** Maior intervalo entre quadros considerado, para o movimento não saltar depois de uma pausa. */
const MAX_ELAPSED = 0.05;

/**
 * Faz a malha de fundo (`.mesh-bg`) reagir ao mouse, com o efeito de `profile.meshHover`.
 *
 * Cria uma camada do tamanho da malha (`.mesh-hover`, em styles.scss) e redesenha só um trecho
 * em torno do mouse, apenas enquanto há movimento. Não faz nada em telas sem mouse.
 */
@Directive({ selector: '[appMeshHover]' })
export class MeshHover {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly document = inject(DOCUMENT);
  private readonly window = this.document.defaultView;
  private readonly settings = inject(MeshHoverService);

  private layer?: HTMLElement;
  private effect?: MeshEffect;
  /** Mouse na janela; `null` fora da seção. */
  private pointer: Point | null = null;
  private frameId = 0;
  /** Momento do último quadro; 0 quando a animação está parada. */
  private lastFrame = 0;
  private listeners?: AbortController;

  constructor() {
    if (!this.window?.matchMedia?.('(hover: hover) and (pointer: fine)').matches) return;

    afterRenderEffect(() => {
      this.settings.variant();
      this.reset();
      this.listen();
    });
    inject(DestroyRef).onDestroy(() => this.reset());
  }

  private listen(): void {
    const variant = this.settings.variant();
    if (variant === 'none') return;
    this.listeners = new AbortController();
    const options = { signal: this.listeners.signal, passive: true };
    this.host.addEventListener('pointermove', (event) => this.onMove(event, variant), options);
    this.host.addEventListener('pointerdown', (event) => this.onPress(event), options);
    this.host.addEventListener('pointerleave', () => this.onLeave(), options);
    // Ao rolar, a seção se move sob o mouse parado.
    this.window!.addEventListener('scroll', () => this.pointer && this.requestFrame(), options);
  }

  private onMove(event: PointerEvent, variant: keyof typeof EFFECTS): void {
    if (event.pointerType !== 'mouse') return;
    this.effect ??= this.createEffect(variant);
    if (!this.pointer) this.effect.enter();
    this.pointer = { x: event.clientX, y: event.clientY };
    this.requestFrame();
  }

  private onPress(event: PointerEvent): void {
    if (event.pointerType !== 'mouse' || !this.layer || !this.effect?.press) return;
    const { left, top } = this.layer.getBoundingClientRect();
    this.effect.press({ x: event.clientX - left, y: event.clientY - top });
    this.requestFrame();
  }

  private onLeave(): void {
    this.pointer = null;
    this.requestFrame();
  }

  private createEffect(variant: keyof typeof EFFECTS): MeshEffect {
    this.layer = this.document.createElement('div');
    this.layer.className = 'mesh-hover';
    this.layer.setAttribute('aria-hidden', 'true');
    this.host.prepend(this.layer);
    return EFFECTS[variant](this.layer);
  }

  private requestFrame(): void {
    this.frameId ||= requestAnimationFrame((now) => {
      this.frameId = 0;
      if (!this.effect || !this.layer) return;
      const { left, top, width, height } = this.layer.getBoundingClientRect();
      const viewTop = Math.min(height, Math.max(0, -top));
      const viewBottom = Math.max(viewTop, Math.min(height, this.window!.innerHeight - top));
      const moving = this.effect.draw({
        pointer: this.pointer && { x: this.pointer.x - left, y: this.pointer.y - top },
        width,
        height,
        view: { top: viewTop, height: viewBottom - viewTop },
        elapsed: this.lastFrame ? Math.min(MAX_ELAPSED, (now - this.lastFrame) / 1000) : 1 / 60,
        reducedMotion: this.window!.matchMedia('(prefers-reduced-motion: reduce)').matches,
      });
      this.lastFrame = moving ? now : 0;
      if (moving) this.requestFrame();
    });
  }

  private reset(): void {
    this.listeners?.abort();
    cancelAnimationFrame(this.frameId);
    this.frameId = 0;
    this.lastFrame = 0;
    this.pointer = null;
    this.layer?.remove();
    this.layer = undefined;
    this.effect = undefined;
  }
}
