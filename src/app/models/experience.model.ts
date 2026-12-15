import { LocalizableText, Localized } from './localized.model';

export interface YearMonth {
  year: number;
  /** 1 = janeiro, 12 = dezembro. */
  month: number;
}

export interface Experience {
  id: string;
  company: string;
  role: Localized;
  start: YearMonth;
  /** `null` indica posição atual. */
  end: YearMonth | null;
  /** Opcional: sem descrição, o parágrafo não aparece. */
  description?: Localized;
  /** Vazia: a lista de tags não aparece. */
  technologies: LocalizableText[];
}
