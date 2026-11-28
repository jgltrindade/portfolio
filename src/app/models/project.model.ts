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

export interface Project {
  id: string;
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
