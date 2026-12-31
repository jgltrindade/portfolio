import { Localized } from './localized.model';

/** Cores da marca de um projeto: fundo, texto e destaque (contraste de pelo menos 4,5:1 com o fundo). */
export interface BrandColors {
  background: string;
  ink: string;
  accent: string;
}

/** Trecho de código copiado do repositório, sem alterações. */
export interface CodeSample {
  /** Commit de onde o trecho saiu: o link continua certo mesmo que o arquivo mude depois. */
  commit: string;
  file: string;
  firstLine: number;
  /** O que o trecho faz, em uma frase. */
  note: Localized;
  lines: string[];
}

/** Números lidos do repositório, com a data da leitura. */
export interface RepositoryFacts {
  /** ISO, ex.: `2026-12-31`. */
  checkedOn: string;
  tests: number;
  /** Em %, da maior para a menor, somando 100. */
  languages: [name: string, percent: number][];
}

/** O que só as versões em teste da seção de projetos usam. Tudo tem um padrão: um projeto novo funciona sem isto. */
export interface ProjectExtras {
  /** O projeto em uma frase curta. */
  tagline: Localized;
  cover: {
    /** Lado da capa em que está o nome do projeto. */
    text: 'left' | 'right';
    /** `object-position` que enquadra a ilustração da capa em um recorte estreito. */
    picture: string;
  };
  brand: { dark: BrandColors; light: BrandColors };
  code?: CodeSample;
  repository?: RepositoryFacts;
}
