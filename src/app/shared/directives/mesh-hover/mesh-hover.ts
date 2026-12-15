import { DOCUMENT, DestroyRef, Directive, ElementRef, afterRenderEffect, inject } from '@angular/core';
import { MeshHoverService } from '../../../core/services/mesh-hover.service';
import { GlowEffect } from './glow-effect';
import { MeshEffect, Point } from './mesh-effect';
import { ReliefEffect } from './relief-effect';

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
    if (this.settings.variant() === 'none') return;
    this.listeners = new AbortController();
    const options = { signal: this.listeners.signal, passive: true };
    this.host.addEventListener('pointermove', (event) => this.onMove(event), options);
    this.host.addEventListener('pointerleave', () => this.onLeave(), options);
    // Ao rolar, a seção se move sob o mouse parado.
    this.window!.addEventListener('scroll', () => this.pointer && this.requestFrame(), options);
  }

  private onMove(event: PointerEvent): void {
    if (event.pointerType !== 'mouse') return;
    this.effect ??= this.createEffect();
    if (!this.pointer) this.effect.enter();
    this.pointer = { x: event.clientX, y: event.clientY };
    this.requestFrame();
  }

  private onLeave(): void {
    this.pointer = null;
    this.requestFrame();
  }

  private createEffect(): MeshEffect {
    this.layer = this.document.createElement('div');
    this.layer.className = 'mesh-hover';
    this.layer.setAttribute('aria-hidden', 'true');
    this.host.prepend(this.layer);
    const variant = this.settings.variant();
    return variant === 'lift' || variant === 'sink'
      ? new ReliefEffect(this.layer, variant)
      : new GlowEffect(this.layer);
  }

  private requestFrame(): void {
    this.frameId ||= requestAnimationFrame(() => {
      this.frameId = 0;
      if (!this.effect || !this.layer) return;
      const { left, top, width, height } = this.layer.getBoundingClientRect();
      const moving = this.effect.draw({
        pointer: this.pointer && { x: this.pointer.x - left, y: this.pointer.y - top },
        width,
        height,
        reducedMotion: this.window!.matchMedia('(prefers-reduced-motion: reduce)').matches,
      });
      if (moving) this.requestFrame();
    });
  }

  private reset(): void {
    this.listeners?.abort();
    cancelAnimationFrame(this.frameId);
    this.frameId = 0;
    this.pointer = null;
    this.layer?.remove();
    this.layer = undefined;
    this.effect = undefined;
  }
}
