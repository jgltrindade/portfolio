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
import { LANGS } from '../../../models/localized.model';
import { Icon } from '../icon/icon';
import { HeaderBrand } from './header-brand';

type NavKey = 'about' | 'experience' | 'projects' | 'contact';

@Component({
  selector: 'app-header',
  imports: [Icon, HeaderBrand],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './header.html',
  styleUrl: './header.scss',
  host: {
    '(document:keydown.escape)': 'closeMenu()',
  },
})
export class Header {
  protected readonly i18n = inject(LanguageService);
  protected readonly themeService = inject(ThemeService);
  private readonly document = inject(DOCUMENT);

  protected readonly langs = LANGS;
  protected readonly navKeys: readonly NavKey[] = ['about', 'experience', 'projects', 'contact'];
  protected readonly menuOpen = signal(false);
  /** Seção em leitura, destacada como a aba selecionada. */
  protected readonly activeSection = signal<NavKey | null>(null);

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
    });
  }

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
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
