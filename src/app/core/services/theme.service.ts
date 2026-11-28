import { DOCUMENT, DestroyRef, Injectable, effect, inject, signal } from '@angular/core';
import { readStorage, writeStorage } from './storage';

export type Theme = 'dark' | 'light';

const STORAGE_KEY = 'jg-portfolio:theme';
/** Mantenha em sincronia com os tokens `--color-bg` em styles.scss e com o script de index.html. */
const THEME_COLOR: Record<Theme, string> = { dark: '#171213', light: '#F7F3F3' };

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly media = this.document.defaultView?.matchMedia?.('(prefers-color-scheme: light)');
  private hasStoredPreference = false;

  readonly theme = signal<Theme>(this.initialTheme());

  constructor() {
    effect(() => this.apply(this.theme()));

    // Sem preferência salva, acompanha mudanças do sistema operacional.
    const onSystemChange = (event: MediaQueryListEvent) => {
      if (!this.hasStoredPreference) this.theme.set(event.matches ? 'light' : 'dark');
    };
    this.media?.addEventListener('change', onSystemChange);
    inject(DestroyRef).onDestroy(() => this.media?.removeEventListener('change', onSystemChange));
  }

  toggle(): void {
    this.theme.update((current) => (current === 'dark' ? 'light' : 'dark'));
    this.hasStoredPreference = true;
    writeStorage(STORAGE_KEY, this.theme());
  }

  private initialTheme(): Theme {
    const stored = readStorage(STORAGE_KEY);
    if (stored === 'dark' || stored === 'light') {
      this.hasStoredPreference = true;
      return stored;
    }
    return this.media?.matches ? 'light' : 'dark';
  }

  private apply(theme: Theme): void {
    const root = this.document.documentElement;
    root.dataset['theme'] = theme;
    root.style.colorScheme = theme;
    this.document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', THEME_COLOR[theme]);
  }
}
