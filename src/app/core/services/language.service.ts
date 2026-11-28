import { DOCUMENT, Injectable, computed, effect, inject, signal } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { Lang, LocalizableText, resolveText } from '../../models/localized.model';
import { UI_TEXT } from '../i18n/ui-text';
import { readStorage, writeStorage } from './storage';

const STORAGE_KEY = 'jg-portfolio:lang';
const HTML_LANG: Record<Lang, string> = { pt: 'pt-BR', en: 'en' };

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly document = inject(DOCUMENT);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);

  readonly lang = signal<Lang>(this.initialLang());
  /** Textos de interface do idioma ativo. */
  readonly t = computed(() => UI_TEXT[this.lang()]);
  /** Locale BCP 47 do idioma ativo (para datas e `lang`). */
  readonly locale = computed(() => HTML_LANG[this.lang()]);

  constructor() {
    effect(() => {
      const lang = this.lang();
      const { meta } = this.t();
      this.document.documentElement.lang = HTML_LANG[lang];
      this.title.setTitle(meta.title);
      this.meta.updateTag({ name: 'description', content: meta.description });
      this.meta.updateTag({ property: 'og:title', content: meta.title });
      this.meta.updateTag({ property: 'og:description', content: meta.description });
      this.meta.updateTag({ property: 'og:locale', content: meta.locale });
    });
  }

  set(lang: Lang): void {
    this.lang.set(lang);
    writeStorage(STORAGE_KEY, lang);
  }

  text(value: LocalizableText): string {
    return resolveText(value, this.lang());
  }

  private initialLang(): Lang {
    const stored = readStorage(STORAGE_KEY);
    return stored === 'en' || stored === 'pt' ? stored : 'pt';
  }
}
