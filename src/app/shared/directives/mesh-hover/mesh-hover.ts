import { DOCUMENT, DestroyRef, Directive, ElementRef, afterRenderEffect, inject } from '@angular/core';
import { MeshHoverService } from '../../../core/services/mesh-hover.service';
import { ThemeService } from '../../../core/services/theme.service';
import { MeshHoverVariant } from '../../../models/mesh-hover.model';
import { CityEffect } from './city-effect';
import { DetailEffect } from './detail-effect';
import { FabricEffect } from './fabric-effect';
import { FlipEffect } from './flip-effect';
import { GlowEffect } from './glow-effect';
import { LifeEffect } from './life-effect';
import { MeshEffect, Point } from './mesh-effect';
import { PulseEffect } from './pulse-effect';
import { ReliefEffect } from './relief-effect';
import { ShatterEffect } from './shatter-effect';
import { SnakeEffect } from './snake-effect';
import { followTouch } from './touch-pointer';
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
  snake: (layer) => new SnakeEffect(layer),
  life: (layer) => new LifeEffect(layer),
  city: (layer) => new CityEffect(layer),
};
/** Maior intervalo entre quadros considerado, para o movimento não saltar depois de uma pausa. */
const MAX_ELAPSED = 0.05;

/**
 * Faz a malha de fundo (`.mesh-bg`) reagir ao mouse ou, no celular, ao toque, com o efeito do `MeshHoverService`.
 *
 * Cria uma camada do tamanho da malha (`.mesh-hover`, em styles.scss) e redesenha só um trecho
 * em torno do ponto, apenas enquanto há movimento.
 */
@Directive({ selector: '[appMeshHover]' })
export class MeshHover {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly document = inject(DOCUMENT);
  private readonly window = this.document.defaultView;
  private readonly settings = inject(MeshHoverService);
  private readonly theme = inject(ThemeService).theme;

  private layer?: HTMLElement;
  private effect?: MeshEffect;
  /** Mouse (ou dedo) na janela; `null` fora da seção. */
  private pointer: Point | null = null;
  private frameId = 0;
  /** Momento do último quadro; 0 quando a animação está parada. */
  private lastFrame = 0;
  private listeners?: AbortController;

  constructor() {
    if (!this.window?.matchMedia) return;

    afterRenderEffect(() => {
      this.settings.variant();
      this.reset();
      this.listen();
    });
    // Uma animação em andamento passa a usar as cores do tema novo.
    afterRenderEffect(() => {
      this.theme();
      if (!this.effect?.readTheme) return;
      this.effect.readTheme();
      this.requestFrame();
    });
    inject(DestroyRef).onDestroy(() => this.reset());
  }

  private listen(): void {
    const variant = this.settings.variant();
    if (variant === 'none') return;
    this.listeners = new AbortController();
    const options = { signal: this.listeners.signal, passive: true };
    const isMouse = (event: PointerEvent) => event.pointerType === 'mouse';
    const toPoint = (event: PointerEvent) => ({ x: event.clientX, y: event.clientY });
    this.host.addEventListener('pointermove', (e) => isMouse(e) && this.move(toPoint(e), variant), options);
    this.host.addEventListener('pointerdown', (e) => isMouse(e) && this.press(toPoint(e)), options);
    this.host.addEventListener('pointerleave', (e) => isMouse(e) && this.leave(), options);

    const matches = (query: string) => this.window!.matchMedia(query).matches;
    followTouch(
      this.window!,
      this.host,
      {
        move: (point) => this.move(point, variant),
        press: (point) => this.press(point),
        leave: () => this.leave(),
      },
      this.listeners.signal,
      !matches('(hover: hover) and (pointer: fine)') && !matches('(prefers-reduced-motion: reduce)'),
    );
    // Ao rolar, a seção se move sob o mouse parado.
    this.window!.addEventListener('scroll', () => this.pointer && this.requestFrame(), options);
  }

  private move(point: Point, variant: keyof typeof EFFECTS): void {
    this.effect ??= this.createEffect(variant);
    if (!this.pointer) this.effect.enter();
    this.pointer = point;
    this.requestFrame();
  }

  private press({ x, y }: Point): void {
    if (!this.layer || !this.effect?.press) return;
    const { left, top } = this.layer.getBoundingClientRect();
    this.effect.press({ x: x - left, y: y - top });
    this.requestFrame();
  }

  private leave(): void {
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
