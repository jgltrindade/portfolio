export type Lang = 'pt' | 'en';

export const LANGS: readonly Lang[] = ['pt', 'en'];

/** Valor traduzido para cada idioma suportado. */
export type Localized<T = string> = Record<Lang, T>;

/** Texto que pode ser igual em todos os idiomas (nomes próprios, tecnologias) ou traduzido. */
export type LocalizableText = string | Localized;

export function resolveText(value: LocalizableText, lang: Lang): string {
  return typeof value === 'string' ? value : value[lang];
}
