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
  /** Caminho relativo a `public/`, ex.: `projects/psicosaas.webp` (proporção 16:10). */
  src: string;
  alt: Localized;
  /** `true` quando não é uma captura real do projeto: o card mostra o selo "Imagem ilustrativa". */
  illustrative?: boolean;
}

export interface Project {
  id: string;
  /** Opcional: sem imagem, o card aparece sem a área de mídia. */
  image?: ProjectImage;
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
