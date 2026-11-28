import { YearMonth } from '../../models/experience.model';
import { Lang } from '../../models/localized.model';

const LOCALE: Record<Lang, string> = { pt: 'pt-BR', en: 'en-US' };

/** "Julho/2025" (pt) ou "July 2025" (en). */
export function formatYearMonth(value: YearMonth, lang: Lang): string {
  const date = new Date(Date.UTC(value.year, value.month - 1, 1));
  const month = new Intl.DateTimeFormat(LOCALE[lang], { month: 'long', timeZone: 'UTC' }).format(date);
  const capitalized = month.charAt(0).toLocaleUpperCase(LOCALE[lang]) + month.slice(1);
  return lang === 'pt' ? `${capitalized}/${value.year}` : `${capitalized} ${value.year}`;
}

/** Valor para o atributo `datetime` de `<time>`, ex.: "2025-07". */
export function isoYearMonth(value: YearMonth): string {
  return `${value.year}-${String(value.month).padStart(2, '0')}`;
}
