import { DOCUMENT, DestroyRef, Signal, inject, signal } from '@angular/core';

/** Mesmo limite do mixin `below-md`. */
export const PHONE = '(max-width: 47.98rem)';
export const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

/** Acompanha uma media query. Sem `matchMedia` (ex.: testes em jsdom), é sempre `false`. */
export function mediaQuery(query: string): Signal<boolean> {
  const media = inject(DOCUMENT).defaultView?.matchMedia?.(query);
  const matches = signal(!!media?.matches);
  if (media) {
    const update = () => matches.set(media.matches);
    media.addEventListener('change', update);
    inject(DestroyRef).onDestroy(() => media.removeEventListener('change', update));
  }
  return matches.asReadonly();
}
