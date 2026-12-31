import { Lang } from '../../../models/localized.model';
import { ProjectExtras } from '../../../models/project-extras.model';
import { Project } from '../../../models/project.model';
import { UiText } from '../../../core/i18n/ui-text';
import { Json } from './json-lines';

export const REQUESTS = ['project', 'highlights', 'code', 'screens'] as const;
export type Request = (typeof REQUESTS)[number];

interface Context {
  project: Project;
  extras: ProjectExtras;
  name: string;
  lang: Lang;
  t: UiText['projects'];
  /** Endereço completo de um arquivo do site. */
  urlOf: (path: string) => string;
}

/** Resposta de cada pedido, montada com os dados do portfólio. Campos sem informação ficam de fora. */
export function responseTo(request: Request, { project, extras, name, lang, t, urlOf }: Context): Json {
  const { keys } = t.preview.api;
  switch (request) {
    case 'project':
      return {
        [keys.name]: name,
        [keys.category]: project.category[lang],
        [keys.description]: project.description[lang],
        [keys.status]: t.status[project.status],
        [keys.technologies]: project.technologies,
        [keys.online]: !!project.demoUrl,
        ...(project.demoUrl && { [keys.demo]: project.demoUrl }),
        ...(project.repositoryUrl && { [keys.repository]: project.repositoryUrl }),
      };
    case 'highlights':
      return {
        [keys.project]: name,
        [keys.highlights]: project.highlights.flatMap((group) => group.items[lang]),
      };
    case 'code': {
      const { code, repository } = extras;
      return {
        [keys.project]: name,
        ...(repository && {
          [keys.languages]: Object.fromEntries(repository.languages.map(([label, percent]) => [label, `${percent}%`])),
          ...(repository.tests && { [keys.tests]: repository.tests }),
          [keys.checkedOn]: repository.checkedOn,
        }),
        ...(code && {
          [keys.sample]: {
            [keys.file]: code.file,
            [keys.line]: code.firstLine,
            [keys.does]: code.note[lang],
            [keys.link]: `${project.repositoryUrl}/blob/${code.commit}/${encodeURI(code.file)}#L${code.firstLine}`,
          },
        }),
      };
    }
    case 'screens':
      return {
        [keys.project]: name,
        [keys.screens]: project.images.map((image) => ({
          [keys.caption]: image.caption[lang],
          [keys.image]: urlOf(image.src),
        })),
      };
  }
}
