import { Localized } from './localized.model';

/** `typographic`: hero sem foto. `photo`: hero com fotografia profissional. */
export type HeroVariant = 'typographic' | 'photo';

/**
 * `open`: exibe "Aberto a novas oportunidades".
 * `employed`: exibe "Analista de Desenvolvimento de Produtos Jr.".
 * `hidden`: não exibe nenhum estado.
 */
export type Availability = 'open' | 'employed' | 'hidden';

export interface Profile {
  fullName: string;
  /** Versão curta do nome, usada no cabeçalho em telas pequenas. */
  shortName: string;
  role: Localized;
  location: Localized;
  email: string;
  linkedinUrl: string;
  githubUrl: string;
  availability: Availability;
  heroVariant: HeroVariant;
  photo: {
    /** Caminho relativo a `public/`, ex.: `images/joao-gabriel.webp`. Vazio = sem foto. */
    src: string;
    alt: Localized;
  };
}

export interface Education {
  id: string;
  level: Localized;
  name: Localized;
  status: Localized;
  /** Vazio = oculto. Não preencher sem confirmação. */
  institution: string;
}

export interface SpokenLanguage {
  name: Localized;
  level: Localized;
}

export interface Skills {
  focus: string[];
  complementary: string[];
}
