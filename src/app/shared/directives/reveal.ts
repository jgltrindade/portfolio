import { DOCUMENT, DestroyRef, Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';

/** Atraso entre itens de um mesmo grupo (s) e posição máxima considerada. */
const STAGGER_S = 0.08;
const MAX_STAGGER = 4;

/**
 * Faz o elemento surgir (sobe e aparece) quando entra na tela.
 *
 * Uso: `<li [appReveal]="$index">` — o número escalona itens de um mesmo grupo.
 * Não anima o que já está visível ao carregar, nem quando o usuário pede menos movimento
 * (prefers-reduced-motion) ou o navegador não tem IntersectionObserver.
 * Estilos em styles.scss (.reveal / .is-revealed).
 */
@Directive({ selector: '[appReveal]' })
export class Reveal {
  /** Posição do item no grupo (0, 1, 2…); vazio = 0. */
  readonly appReveal = input<number | ''>('');

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const document = inject(DOCUMENT);
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const win = document.defaultView;
      if (!win?.IntersectionObserver) return;
      if (win.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
      // Já visível ao carregar: fica como está, sem piscar.
      if (element.getBoundingClientRect().top < win.innerHeight) return;

      const index = Math.min(Number(this.appReveal()) || 0, MAX_STAGGER);
      element.style.setProperty('--reveal-delay', `${index * STAGGER_S}s`);
      element.classList.add('reveal');

      const observer = new win.IntersectionObserver(
        (entries) => {
          // Com o navegador ocupado, "fora da tela" e "na tela" chegam juntos: ler só o primeiro esconderia o item.
          if (!entries.some((entry) => entry.isIntersecting)) return;
          element.classList.add('is-revealed');
          observer.disconnect();
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
      );
      observer.observe(element);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
