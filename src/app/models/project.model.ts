import { LocalizableText, Localized } from './localized.model';

export type ProjectStatus =
  | 'planning'
  | 'in-development'
  | 'mvp-completed'
  | 'completed'
  | 'completed-deployed';

/**
 * Tipo de lista exibida no card:
 * - `implemented`: funcionalidades verificadas na aplicação.
 * - `scope`: escopo definido (ex.: enunciado de um desafio).
 * - `planned`: ideias ainda não implementadas.
 */
export type ProjectHighlightKind = 'implemented' | 'scope' | 'planned';

export interface ProjectHighlights {
  kind: ProjectHighlightKind;
  items: Localized<string[]>;
}

export interface ProjectImage {
  /** Caminho relativo a `public/`, ex.: `projects/psicosaas-1.webp` (proporção 16:10). */
  src: string;
  /** Nome curto da tela, exibido como legenda da galeria (ex.: "Agenda semanal"). */
  caption: Localized;
  alt: Localized;
}

export interface Project {
  id: string;
  /** Galeria do card (recomendado: capa, se houver, e 3 telas). Vazia: o card aparece sem a área de mídia. */
  images: ProjectImage[];
  name: LocalizableText;
  /** Contexto opcional, como o cliente ou a empresa do desafio. */
  context?: string;
  category: Localized;
  status: ProjectStatus;
  description: Localized;
  highlights: ProjectHighlights[];
  /** Deixe vazio até confirmar a stack real; a lista é ocultada quando vazia. */
  technologies: string[];
  /** Deixe vazio para ocultar o link. Nunca use URLs fictícias. */
  repositoryUrl: string;
  /** Deixe vazio para ocultar o link. Nunca use URLs fictícias. */
  demoUrl: string;
}
