import { Project } from '../models/project.model';
import { ProjectExtras } from '../models/project-extras.model';

// Complemento de portfolio-content.ts, usado só pelas versões em teste da seção de projetos (nem é baixado com o
// carrossel). A chave é o `id` do projeto; o que faltar usa o padrão de `extrasOf`.
//
// `repository`: linguagens informadas pelo GitHub (sem as que não chegam a 1%) e testes contados no código, na data em
// `checkedOn`.
const EXTRAS: Record<string, Partial<ProjectExtras>> = {
  psicosaas: {
    tagline: {
      pt: 'Agenda e prontuário para clínicas de psicologia.',
      en: 'Scheduling and clinical records for psychology practices.',
    },
    cover: { text: 'right', picture: '4% 50%' },
    brand: {
      dark: { background: '#18211d', ink: '#f1ebdf', accent: '#dc9068' },
      light: { background: '#efe9dc', ink: '#1c2621', accent: '#a0452a' },
    },
    repository: {
      checkedOn: '2026-12-31',
      tests: 341,
      languages: [
        ['C#', 56],
        ['TypeScript', 31],
        ['HTML', 7],
        ['CSS', 5],
        ['PowerShell', 1],
      ],
    },
  },
  'altum-morada': {
    tagline: {
      pt: 'Venda, locação e clientes de uma imobiliária.',
      en: 'Sales, rentals and clients of a real-estate agency.',
    },
    cover: { text: 'left', picture: '93% 50%' },
    brand: {
      dark: { background: '#10264a', ink: '#eaf1fb', accent: '#8db8f2' },
      light: { background: '#e1eaf7', ink: '#12294d', accent: '#1f4f99' },
    },
    repository: {
      checkedOn: '2026-12-31',
      tests: 237,
      languages: [
        ['C#', 49],
        ['TypeScript', 46],
        ['JavaScript', 4],
        ['Scripts', 1],
      ],
    },
  },
  vagaaqui: {
    tagline: {
      pt: 'Vagas de emprego perto de você, no mapa.',
      en: 'Job openings near you, on a map.',
    },
    cover: { text: 'left', picture: '88% 50%' },
    brand: {
      dark: { background: '#0b3a37', ink: '#eaf7f4', accent: '#74d3c5' },
      light: { background: '#dcefeb', ink: '#12302d', accent: '#0b645d' },
    },
    repository: {
      checkedOn: '2026-12-31',
      tests: 271,
      languages: [
        ['TypeScript', 48],
        ['C#', 48],
        ['CSS', 3],
        ['HTML', 1],
      ],
    },
  },
  fornohub: {
    tagline: {
      pt: 'Pedidos online para uma pizzaria com filiais.',
      en: 'Online ordering for a pizzeria with several locations.',
    },
    cover: { text: 'left', picture: '100% 50%' },
    brand: {
      dark: { background: '#210e07', ink: '#fcefe6', accent: '#ff7f45' },
      light: { background: '#fbe3d5', ink: '#2b120a', accent: '#a93408' },
    },
    repository: {
      checkedOn: '2026-12-31',
      tests: 77,
      languages: [
        ['C#', 50],
        ['TypeScript', 49],
        ['CSS', 1],
      ],
    },
  },
  irrigaton: {
    tagline: {
      pt: 'Rega automática de uma fazenda simulada.',
      en: 'Automatic watering for a simulated farm.',
    },
    cover: { text: 'left', picture: '76% 50%' },
    brand: {
      dark: { background: '#0b3c96', ink: '#f0f6ff', accent: '#abd1ff' },
      light: { background: '#dce9fd', ink: '#0e2140', accent: '#1353b8' },
    },
    repository: {
      checkedOn: '2026-12-31',
      tests: 333,
      languages: [
        ['TypeScript', 57],
        ['C#', 31],
        ['CSS', 6],
        ['HTML', 6],
      ],
    },
  },
  nad: {
    tagline: {
      pt: 'Site de uma oficina de pranchas artesanais.',
      en: 'Website for a handcrafted surfboard workshop.',
    },
    cover: { text: 'left', picture: '81% 50%' },
    brand: {
      dark: { background: '#062f3e', ink: '#e9f6f6', accent: '#ff8a6e' },
      light: { background: '#d9eaed', ink: '#072a38', accent: '#a83a24' },
    },
    repository: {
      checkedOn: '2026-12-31',
      tests: 0,
      languages: [
        ['HTML', 90],
        ['CSS', 5],
        ['JavaScript', 5],
      ],
    },
  },
};

/** Cores do próprio site, para um projeto sem marca definida. */
const SITE_BRAND: ProjectExtras['brand'] = {
  dark: { background: '#2b2124', ink: '#f5eeef', accent: '#e57a8d' },
  light: { background: '#efe7e8', ink: '#231a1c', accent: '#8a1c35' },
};

export function extrasOf(project: Project): ProjectExtras {
  return {
    tagline: project.category,
    cover: { text: 'left', picture: '100% 50%' },
    brand: SITE_BRAND,
    ...EXTRAS[project.id],
  };
}

/**
 * Filtros da Grade viva, na ordem em que aparecem: o começo do nome de uma tecnologia. Os que não servem para
 * nenhum projeto, ou que servem para todos, ficam de fora sozinhos.
 */
export const PROJECT_FILTERS = [
  'Angular',
  'React',
  'TypeScript',
  'JavaScript',
  'MySQL',
  'SQL Server',
  'SignalR',
  'MQTT',
  'Docker',
];
