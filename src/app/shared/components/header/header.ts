import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import { LanguageService } from '../../../core/services/language.service';
import { ThemeService } from '../../../core/services/theme.service';
import { Icon } from '../icon/icon';
import { HeaderBrand } from './header-brand';
import { LangSwitch } from './lang-switch';

type NavKey = 'about' | 'experience' | 'projects' | 'contact';

/** Rolagem (px) a partir da qual o header deixa de ser a barra cheia e vira a bolha flutuante. */
const FLOATING_SCROLL_PX = 24;

@Component({
  selector: 'app-header',
  imports: [Icon, HeaderBrand, LangSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './header.html',
  styleUrl: './header.scss',
  host: {
    '[class.is-floating]': 'floating()',
    '(document:keydown.escape)': 'closeMenu()',
  },
})
export class Header {
  protected readonly i18n = inject(LanguageService);
  protected readonly themeService = inject(ThemeService);
  private readonly document = inject(DOCUMENT);

  protected readonly navKeys: readonly NavKey[] = ['about', 'experience', 'projects', 'contact'];
  protected readonly menuOpen = signal(false);
  /** Seção em leitura, destacada como a aba selecionada. */
  protected readonly activeSection = signal<NavKey | null>(null);
  /** `false` no topo da página (barra cheia); `true` após rolar um pouco (bolha flutuante). */
  protected readonly floating = signal(false);

  protected readonly themeLabel = computed(() =>
    this.themeService.theme() === 'dark'
      ? this.i18n.t().a11y.themeToLight
      : this.i18n.t().a11y.themeToDark,
  );

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const observer = this.observeSections();
      if (observer) destroyRef.onDestroy(() => observer.disconnect());

      const stopTracking = this.trackScroll();
      if (stopTracking) destroyRef.onDestroy(stopTracking);
    });
  }

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
  }

  /**
   * Acompanha a rolagem para alternar entre barra cheia (topo) e bolha flutuante.
   * O listener é passivo e o signal só muda (e só renderiza) quando o estado troca.
   */
  private trackScroll(): (() => void) | undefined {
    const win = this.document.defaultView;
    if (!win) return undefined;

    const update = () => this.floating.set(win.scrollY > FLOATING_SCROLL_PX);
    update();
    win.addEventListener('scroll', update, { passive: true });
    return () => win.removeEventListener('scroll', update);
  }

  /**
   * Marca como ativa a seção que cruza uma faixa estreita no meio da tela.
   * Fora das seções do menu (topo, tecnologias, formação), nenhuma aba fica ativa.
   */
  private observeSections(): IntersectionObserver | undefined {
    const Observer = this.document.defaultView?.IntersectionObserver;
    if (!Observer) return undefined;

    const inBand = new Map<string, boolean>();
    const observer = new Observer(
      (entries) => {
        for (const entry of entries) inBand.set(entry.target.id, entry.isIntersecting);
        this.activeSection.set(this.navKeys.find((key) => inBand.get(key)) ?? null);
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );

    for (const key of this.navKeys) {
      const section = this.document.getElementById(key);
      if (section) observer.observe(section);
    }
    return observer;
  }
}
