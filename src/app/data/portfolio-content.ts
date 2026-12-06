// Conteúdo do portfólio — fonte única dos dados exibidos no site.
//
// Regras de integridade:
// - Não inventar datas, cargos, métricas, links, tecnologias ou status.
// - Campos vazios ('' ou []) são ocultados automaticamente no site.
// - Revise status, stacks e links dos projetos antes de cada publicação.

import { Experience } from '../models/experience.model';
import { Education, Profile, Skills, SpokenLanguage } from '../models/profile.model';
import { Project } from '../models/project.model';

export const profile: Profile = {
  fullName: 'João Gabriel Lopes Trindade',
  shortName: 'João Gabriel',
  role: {
    pt: 'Desenvolvedor Full Stack',
    en: 'Full Stack Developer',
  },
  location: {
    pt: 'Santa Catarina, Brasil',
    en: 'Santa Catarina, Brazil',
  },
  email: 'jgltrindade@gmail.com',
  linkedinUrl: 'https://www.linkedin.com/in/jgltrindade',
  githubUrl: 'https://github.com/jgltrindade',
  // Telefone intencionalmente omitido do site.

  // Edite conforme sua situação: 'open' | 'employed' | 'hidden'.
  availability: 'open',

  // 'photo' ou 'typographic'. Também é possível comparar via URL: ?hero=typographic
  heroVariant: 'photo',
  photo: {
    // Caminho relativo a public/. WebP 960×1200 (4:5).
    src: 'images/joao-gabriel.webp',
    alt: {
      pt: 'Fotografia profissional de João Gabriel Lopes Trindade',
      en: 'Professional photo of João Gabriel Lopes Trindade',
    },
  },
};

// Ordem cronológica inversa.
export const experiences: Experience[] = [
  {
    id: 'sensus',
    company: 'SENSUS Software',
    role: { pt: 'Programador Full Stack Jr.', en: 'Junior Full Stack Developer' },
    start: { year: 2025, month: 7 },
    end: { year: 2026, month: 6 },
    description: {
      pt: 'Desenvolvimento de novas funcionalidades para produtos voltados ao chão de fábrica, incluindo soluções relacionadas a estoque e manufatura.',
      en: 'Developed new features for shop-floor software products, including inventory and manufacturing solutions.',
    },
    technologies: ['C#', '.NET', 'Vue.js', 'REST APIs', 'Dapper', 'SQL Server', 'Git'],
  },
  {
    id: 'procel',
    company: 'Procel Software',
    role: { pt: 'Auxiliar de Suporte de TI', en: 'IT Support Assistant' },
    start: { year: 2024, month: 5 },
    end: { year: 2025, month: 7 },
    description: {
      pt: 'Atendimento de suporte técnico de primeiro nível, manutenção, atualização e instalação do sistema ERP.',
      en: 'Provided first-level technical support and handled maintenance, updates and installation of the ERP system.',
    },
    technologies: [
      'ERP',
      { pt: 'Suporte N1', en: 'Tier 1 support' },
      { pt: 'Atendimento', en: 'Customer service' },
    ],
  },
  {
    id: 'ceon',
    company: 'Ceon Tecnologia / Martinelli Labs',
    role: { pt: 'Programador Full Stack Jr.', en: 'Junior Full Stack Developer' },
    start: { year: 2021, month: 11 },
    end: { year: 2024, month: 1 },
    description: {
      pt: 'Implementação de layouts e funcionalidades, correção de bugs e desenvolvimento/manutenção de plataformas web utilizando Yii2. Criação de automações em C# com Selenium para coleta de notas fiscais online.',
      en: 'Implemented layouts and features, fixed bugs, and built and maintained web platforms with Yii2. Created C# automations with Selenium to collect electronic invoices online.',
    },
    technologies: ['PHP', 'Yii2', 'C#', 'Selenium', 'JavaScript', 'CSS', 'SQL'],
  },
];

export const projects: Project[] = [
  {
    id: 'psicosaas',
    // Captura do repositório (docs/screenshots/04-agenda-semana.png), com dados fictícios de demonstração.
    image: {
      src: 'projects/psicosaas.webp',
      alt: {
        pt: 'Agenda semanal do PsicoSaaS com consultas de demonstração',
        en: 'PsicoSaaS weekly calendar with demo appointments',
      },
    },
    name: 'PsicoSaaS',
    category: {
      pt: 'Plataforma SaaS / gestão de consultórios',
      en: 'SaaS platform / practice management',
    },
    // README do repositório: "MVP concluído (Fases 0 a 7)", executado localmente.
    status: 'mvp-completed',
    description: {
      pt: 'Plataforma para apoiar a organização da rotina de consultórios e profissionais de psicologia: pacientes, agenda, prontuário, cobranças e equipe em um só lugar.',
      en: 'A platform designed to support the daily operations of psychology practices: patients, scheduling, clinical records, billing and staff in one place.',
    },
    highlights: [
      {
        // Funcionalidades conferidas no README e no plano de implementação do repositório.
        kind: 'implemented',
        items: {
          pt: [
            'Multi-organização com isolamento de dados e permissões por papel (proprietário, recepção, financeiro e psicólogo)',
            'Agenda diária, semanal e mensal com bloqueio de horários sobrepostos',
            'Prontuário e áudio de sessões criptografados; registros finalizados são imutáveis e corrigidos por adendos',
            'Financeiro com cobranças, pagamentos parciais e lembretes de cobrança por WhatsApp',
            'Autenticação com JWT de curta duração, refresh token em cookie HttpOnly e auditoria de acessos',
          ],
          en: [
            'Multi-organization setup with data isolation and role-based permissions (owner, front desk, finance and psychologist)',
            'Daily, weekly and monthly calendar that blocks overlapping appointments',
            'Encrypted clinical records and session audio; finalized records are immutable and corrected through addenda',
            'Billing with charges, partial payments and WhatsApp payment reminders',
            'Authentication with short-lived JWTs, HttpOnly refresh-token cookies and access auditing',
          ],
        },
      },
    ],
    technologies: [
      'C# / .NET 10',
      'ASP.NET Core',
      'EF Core',
      'MySQL',
      'Angular',
      'Angular Material',
      'xUnit',
    ],
    repositoryUrl: 'https://github.com/jgltrindade/PsicoSaaS',
    demoUrl: '',
  },
  {
    id: 'mercado-no-controle',
    // Captura do repositório (docs/screenshots/02-dashboard.png), com dados fictícios.
    image: {
      src: 'projects/mercado-no-controle.webp',
      alt: {
        pt: 'Dashboard do Mercado no Controle com gastos mensais e indicadores',
        en: 'Mercado no Controle dashboard with monthly spending and metrics',
      },
    },
    name: 'Mercado no Controle',
    context: 'Smart Grocery',
    category: {
      pt: 'Aplicação de gestão de compras',
      en: 'Grocery management app',
    },
    // docs/STATUS_DESENVOLVIMENTO.md: todas as fases (1 a 7) concluídas, executado localmente.
    status: 'completed',
    description: {
      pt: 'Aplicação web pessoal para controle de despesas de supermercado e acompanhamento histórico de preços, com leitura de notas fiscais assistida por IA.',
      en: 'A personal web app for tracking grocery spending and price history over time, with AI-assisted receipt reading.',
    },
    highlights: [
      {
        // Funcionalidades conferidas no README e em docs/STATUS_DESENVOLVIMENTO.md.
        kind: 'implemented',
        items: {
          pt: [
            'Leitura de notas fiscais com IA (Claude), com conferência antes de registrar a compra',
            'Histórico de preços normalizados por kg, litro ou unidade e comparação entre supermercados',
            'Dashboard com indicadores e relatórios exportáveis em CSV, Excel e PDF',
            'Cadastros com validação de CNPJ e código de barras (GTIN)',
            'Login com sessão protegida, backup completo e exportação dos dados',
          ],
          en: [
            'AI receipt reading (Claude), with a review step before the purchase is recorded',
            'Price history normalized per kg, liter or unit, with comparison across supermarkets',
            'Dashboard with key metrics and reports exportable to CSV, Excel and PDF',
            'Store and product records with CNPJ and barcode (GTIN) validation',
            'Login with protected sessions, full backup and data export',
          ],
        },
      },
    ],
    technologies: [
      'C# / .NET 10',
      'ASP.NET Core',
      'EF Core',
      'SQLite',
      'Angular',
      'Angular Material',
      'Apache ECharts',
      'Claude API',
    ],
    repositoryUrl: 'https://github.com/jgltrindade/MercadoNoControle',
    demoUrl: '',
  },
  {
    id: 'altum-morada',
    // Captura do repositório (docs/portfolio/telas/desktop/02-dashboard.png), com dados fictícios de demonstração.
    image: {
      src: 'projects/altum-morada.webp',
      alt: {
        pt: 'Dashboard do Altum Morada com alertas, financeiro do mês e indicadores de locações',
        en: 'Altum Morada dashboard with alerts, monthly finances and rental metrics',
      },
    },
    name: 'Altum Morada',
    category: {
      pt: 'Sistema de gestão imobiliária',
      en: 'Real-estate management system',
    },
    // README do repositório: "MVP concluído — Fase 8 (Validação) encerrada", implantação local pendente.
    status: 'mvp-completed',
    description: {
      pt: 'Sistema de gestão imobiliária para compra, venda e locação: imóveis e ofertas, proprietários, clientes, leads, negociações e contratos de locação, executado em servidor local e acessado pela rede da empresa.',
      en: 'Real-estate management system for sales and rentals: properties and listings, owners, clients, leads, negotiations and lease contracts, running on a local server and accessed over the company network.',
    },
    highlights: [
      {
        // Funcionalidades conferidas no README do repositório.
        kind: 'implemented',
        items: {
          pt: [
            'Imóveis e ofertas de venda e locação independentes, com galeria, características e proprietários com participação percentual',
            'CRM de leads em Kanban com roleta round-robin por presença confirmada via QR Code',
            'Locações com contratos, garantias, cobranças por competência, reajustes e repasses a proprietários',
            'Dashboard, relatórios financeiros e comerciais, documentos com download autorizado e auditoria',
            'Implantação com Docker Compose e Nginx (HTTPS), com backup e restauração testados',
          ],
          en: [
            'Properties and independent sale and rental listings, with gallery, features and owners with percentage shares',
            'Kanban lead CRM with round-robin assignment based on QR-code check-in',
            'Rentals with contracts, guarantees, monthly billing, rent adjustments and owner payouts',
            'Dashboard, financial and sales reports, authorized document downloads and audit trail',
            'Deployment with Docker Compose and Nginx (HTTPS), with tested backup and restore',
          ],
        },
      },
    ],
    technologies: ['C# / .NET 10', 'ASP.NET Core', 'EF Core', 'MySQL', 'React', 'TypeScript', 'Tailwind CSS', 'Docker'],
    repositoryUrl: 'https://github.com/jgltrindade/AltumMorada',
    demoUrl: '',
  },
  {
    id: 'vagaaqui',
    // Captura do repositório (docs/images/mapa-resultados.png), com vagas de exemplo.
    image: {
      src: 'projects/vagaaqui.webp',
      alt: {
        pt: 'Mapa do VagaAqui com vagas dentro do raio de busca',
        en: 'VagaAqui map showing openings within the search radius',
      },
    },
    name: 'VagaAqui',
    category: {
      pt: 'Plataforma de vagas / busca geográfica',
      en: 'Job board / geographic search',
    },
    // README do repositório: "MVP concluído", executado localmente.
    status: 'mvp-completed',
    description: {
      pt: 'Plataforma web de vagas de emprego presenciais com busca geográfica: o candidato informa um endereço, usa a localização atual ou clica no mapa e vê as oportunidades dentro do raio escolhido, das mais próximas às mais distantes.',
      en: 'A web platform for on-site job openings with geographic search: candidates enter an address, use their current location or click the map to see openings within the chosen radius, from nearest to farthest.',
    },
    highlights: [
      {
        // Funcionalidades conferidas no README do repositório.
        kind: 'implemented',
        items: {
          pt: [
            'Busca de vagas no mapa com raio de 1 a 50 km, lista e marcadores sincronizados',
            'Geocodificação de endereços pela API (Nominatim), com cache e limite de requisições',
            'Perfil do candidato com currículo em PDF, candidaturas e acompanhamento do processo seletivo',
            'Vagas com ciclo de vida (rascunho, publicada, pausada e encerrada) e painel de indicadores para empresas',
            'Cenário de aceite de ponta a ponta verificado por teste automatizado',
          ],
          en: [
            'Map-based job search within a 1–50 km radius, with synced list and markers',
            'Address geocoding through the API (Nominatim), with caching and rate limiting',
            'Candidate profiles with PDF résumé, applications and hiring-process tracking',
            'Job postings with a full lifecycle (draft, published, paused and closed) and an employer dashboard',
            'End-to-end acceptance scenario verified by an automated test',
          ],
        },
      },
    ],
    technologies: [
      'C# / .NET 10',
      'ASP.NET Core',
      'EF Core',
      'MySQL',
      'Angular',
      'Angular Material',
      'Leaflet',
      'xUnit',
    ],
    repositoryUrl: 'https://github.com/jgltrindade/VagaAqui',
    demoUrl: '',
  },
];

export const skills: Skills = {
  focus: ['C#', '.NET', 'ASP.NET Core', 'Angular', 'TypeScript', 'SQL', 'REST APIs', 'Git / GitHub'],
  complementary: [
    'Vue.js',
    'PHP',
    'Yii2',
    'JavaScript',
    'CSS',
    'Bootstrap',
    'React',
    'Quasar',
    'Selenium',
    'Xamarin',
    'Unity',
    'MVC',
    'MVVM',
  ],
};

export const education: Education[] = [
  {
    id: 'ads',
    level: { pt: 'Tecnólogo', en: 'Associate degree' },
    name: {
      pt: 'Análise e Desenvolvimento de Sistemas',
      en: 'Systems Analysis and Development',
    },
    status: { pt: 'Conclusão prevista: 2026', en: 'Expected completion: 2026' },
    institution: 'SENAC',
  },
  {
    id: 'tecnico-jogos',
    level: { pt: 'Técnico', en: 'Technical course' },
    name: { pt: 'Programação de Jogos Digitais', en: 'Digital Game Programming' },
    status: { pt: 'Concluído', en: 'Completed' },
    institution: 'SENAI',
  },
];

export const spokenLanguages: SpokenLanguage[] = [
  { name: { pt: 'Inglês', en: 'English' }, level: { pt: 'Avançado', en: 'Advanced' } },
];
