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
  availability: 'employed',

  // 'photo' ou 'typographic'. Também é possível comparar via URL: ?hero=typographic
  heroVariant: 'photo',

  // Fundo de triângulos das seções Sobre, Projetos e Formação. 'random' sorteia um diferente para
  // cada seção a cada visita, com no máximo um entre M, N e O. Para fixar o mesmo em todas:
  //   A 'arc' · B 'scatter' · C 'stream' · D 'sparks' · E 'tide' · F 'flock'
  //   G 'constellation' · H 'bunting' · I 'comets' · J 'helix' · K 'kaleidoscope' · L 'tumble'
  //   M 'whale' · N 'black-hole' · O 'jellyfish' (ocupam a seção inteira)
  //   P 'christmas' · Q 'gift' · R 'sleigh' (Natal: fora do sorteio comum; em dezembro, um deles,
  //   também sorteado, sempre aparece em uma das seções sorteadas)
  //   'none' (sem fundo)
  // Também é possível comparar via URL: ?backdrop=E
  sectionBackdrop: 'random',

  // Reação da malha ao mouse e, no celular, ao toque (topo, Experiência, Tecnologias e Contato).
  // 'random' sorteia um efeito a cada visita, igual em todas as seções. Para fixar:
  //   'glow' (luz) · 'lift' (os triângulos se elevam) · 'sink' (afundam) · 'wave' (onda) ·
  //   'fabric' (tecido elástico) · 'pulse' (sinais pelas linhas) · 'flip' (os triângulos viram) ·
  //   'shatter' (a malha se solta em fragmentos) · 'detail' (triângulos menores) ·
  //   'snake' (jogo da cobrinha) · 'life' (Jogo da Vida) · 'city' (prédios) · 'none' (sem efeito)
  // Também é possível comparar via URL: ?mesh=lift
  meshHover: 'random',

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
    id: 'primebras',
    company: 'Primebras',
    role: { pt: 'Analista de Desenvolvimento de Produtos Jr.', en: 'Junior Product Development Analyst' },
    start: { year: 2026, month: 12 },
    end: null,
    description: {
      pt: 'Programação e testes de fechaduras inteligentes no ambiente de desenvolvimento da Tuya, com TypeScript, React e desenvolvimento assistido por IA. Gestão de TI no ambiente Microsoft.',
      en: 'Program and test smart locks in the Tuya development environment, using TypeScript, React and AI-assisted development. Manage IT in the Microsoft environment.',
    },
    technologies: [
      'TypeScript',
      'React',
      'Tuya',
      { pt: 'Desenvolvimento assistido por IA', en: 'AI-assisted development' },
      { pt: 'Testes de produto', en: 'Product testing' },
      { pt: 'Gestão de TI', en: 'IT management' },
      'Microsoft',
    ],
  },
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
    // Capturas do repositório (docs/screenshots/03-painel-clinica.png, 04-agenda-semana.png e 18-atendimento-prontuario-audio.png; tema "Papel & Tinta"), com dados fictícios de demonstração.
    // Capa: docs/capa/capa.png do repositório, ajustada para 16:10.
    images: [
      {
        src: 'projects/psicosaas-capa.webp',
        caption: { pt: 'Capa', en: 'Cover' },
        alt: {
          pt: 'Capa do PsicoSaaS: mesa com notebook, caderno e óculos ao lado do nome do projeto',
          en: 'PsicoSaaS cover: a desk with a laptop, notebook and glasses next to the project name',
        },
      },
      {
        src: 'projects/psicosaas-1.webp',
        caption: { pt: 'Painel da clínica', en: 'Clinic dashboard' },
        alt: {
          pt: 'Painel da clínica no PsicoSaaS com os atendimentos do dia e pacientes que precisam de atenção',
          en: 'PsicoSaaS clinic dashboard with the day’s appointments and patients needing attention',
        },
      },
      {
        src: 'projects/psicosaas-2.webp',
        caption: { pt: 'Agenda semanal', en: 'Weekly calendar' },
        alt: {
          pt: 'Agenda semanal do PsicoSaaS com consultas de demonstração',
          en: 'PsicoSaaS weekly calendar with demo appointments',
        },
      },
      {
        src: 'projects/psicosaas-3.webp',
        caption: { pt: 'Prontuário com áudio', en: 'Records with audio' },
        alt: {
          pt: 'Registro de atendimento no PsicoSaaS com prontuário e gravação de áudio',
          en: 'PsicoSaaS session record with clinical notes and audio recording',
        },
      },
    ],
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
    // Capturas do repositório (docs/screenshots/02-dashboard.png, 04-gastos-por-nota.png e 10-historico-de-precos.png), com dados fictícios de demonstração.
    images: [
      {
        src: 'projects/mercado-no-controle-1.webp',
        caption: { pt: 'Dashboard', en: 'Dashboard' },
        alt: {
          pt: 'Dashboard do Mercado no Controle com gastos mensais e indicadores',
          en: 'Mercado no Controle dashboard with monthly spending and metrics',
        },
      },
      {
        src: 'projects/mercado-no-controle-2.webp',
        caption: { pt: 'Gastos por nota', en: 'Spending per receipt' },
        alt: {
          pt: 'Gráfico de gastos por nota fiscal no Mercado no Controle, agrupados por semana',
          en: 'Mercado no Controle chart of spending per receipt, grouped by week',
        },
      },
      {
        src: 'projects/mercado-no-controle-3.webp',
        caption: { pt: 'Histórico de preços', en: 'Price history' },
        alt: {
          pt: 'Histórico de preços de um produto no Mercado no Controle, comparando supermercados',
          en: 'Mercado no Controle price history of a product, comparing supermarkets',
        },
      },
    ],
    name: 'Mercado no Controle',
    category: {
      pt: 'Aplicação de gestão de compras',
      en: 'Grocery management app',
    },
    // docs/STATUS_DESENVOLVIMENTO.md: todas as fases (1 a 7) concluídas, executado localmente.
    status: 'mvp-completed',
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
    // Capturas do repositório (docs/portfolio/telas/desktop/02-dashboard.png, 07-leads-funil.png e 21-relatorio-financeiro.png), com dados fictícios de demonstração.
    // Capa: docs/portfolio/capa-marca.png do repositório, ajustada para 16:10.
    images: [
      {
        src: 'projects/altum-morada-capa.webp',
        caption: { pt: 'Capa', en: 'Cover' },
        alt: {
          pt: 'Capa do Altum Morada: prédio residencial ao entardecer ao lado do nome do projeto',
          en: 'Altum Morada cover: a residential building at dusk next to the project name',
        },
      },
      {
        src: 'projects/altum-morada-1.webp',
        caption: { pt: 'Dashboard', en: 'Dashboard' },
        alt: {
          pt: 'Dashboard do Altum Morada com alertas, financeiro do mês e indicadores de locações',
          en: 'Altum Morada dashboard with alerts, monthly finances and rental metrics',
        },
      },
      {
        src: 'projects/altum-morada-2.webp',
        caption: { pt: 'Funil de leads', en: 'Lead pipeline' },
        alt: {
          pt: 'Funil de leads do Altum Morada organizado em colunas por etapa',
          en: 'Altum Morada lead pipeline organized in columns by stage',
        },
      },
      {
        src: 'projects/altum-morada-3.webp',
        caption: { pt: 'Relatório financeiro', en: 'Financial report' },
        alt: {
          pt: 'Relatório financeiro do Altum Morada com totais do período e tabela mensal',
          en: 'Altum Morada financial report with period totals and a monthly table',
        },
      },
    ],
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
    // Capturas do repositório (docs/images/mapa-resultados.png, painel-empresa.png e painel-candidato.png; identidade visual "Orla"), com dados fictícios de demonstração.
    // Capa: docs/images/capa.png do repositório, ajustada para 16:10.
    images: [
      {
        src: 'projects/vagaaqui-capa.webp',
        caption: { pt: 'Capa', en: 'Cover' },
        alt: {
          pt: 'Capa do VagaAqui: mapa com alfinetes, bússola e lupa ao lado do nome do projeto',
          en: 'VagaAqui cover: a map with pins, a compass and a magnifying glass next to the project name',
        },
      },
      {
        src: 'projects/vagaaqui-1.webp',
        caption: { pt: 'Mapa de vagas', en: 'Openings map' },
        alt: {
          pt: 'Mapa do VagaAqui com vagas dentro do raio de busca',
          en: 'VagaAqui map showing openings within the search radius',
        },
      },
      {
        src: 'projects/vagaaqui-2.webp',
        caption: { pt: 'Painel da empresa', en: 'Company dashboard' },
        alt: {
          pt: 'Painel da empresa no VagaAqui com vagas, candidaturas e próximos passos',
          en: 'VagaAqui company dashboard with openings, applications and next steps',
        },
      },
      {
        src: 'projects/vagaaqui-3.webp',
        caption: { pt: 'Painel do candidato', en: 'Candidate dashboard' },
        alt: {
          pt: 'Painel do candidato no VagaAqui com perfil e últimas candidaturas',
          en: 'VagaAqui candidate dashboard with profile and latest applications',
        },
      },
    ],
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
  {
    id: 'fornohub',
    // Capturas da demonstração publicada (modo sem servidor, dados fictícios do seed): início da loja,
    // montagem de pizza no cardápio e fila de pedidos da operação.
    // Capa: docs/cover/cover.png do repositório, ajustada para 16:10.
    images: [
      {
        src: 'projects/fornohub-capa.webp',
        caption: { pt: 'Capa', en: 'Cover' },
        alt: {
          pt: 'Capa do FornoHub: pizza saindo do forno e comanda de pedido ao lado do nome do projeto',
          en: 'FornoHub cover: a pizza fresh from the oven and an order ticket next to the project name',
        },
      },
      {
        src: 'projects/fornohub-1.webp',
        caption: { pt: 'Loja online', en: 'Online store' },
        alt: {
          pt: 'Página inicial do FornoHub com a escolha entre entrega e retirada',
          en: 'FornoHub home page with the choice between delivery and pickup',
        },
      },
      {
        src: 'projects/fornohub-2.webp',
        caption: { pt: 'Montar pizza', en: 'Pizza builder' },
        alt: {
          pt: 'Montagem de pizza no FornoHub com escolha de tamanho e de até três sabores',
          en: 'FornoHub pizza builder with size selection and up to three flavors',
        },
      },
      {
        src: 'projects/fornohub-3.webp',
        caption: { pt: 'Fila de pedidos', en: 'Order queue' },
        alt: {
          pt: 'Fila de pedidos da operação do FornoHub em colunas por status',
          en: 'FornoHub operations order queue in columns by status',
        },
      },
    ],
    name: 'FornoHub',
    category: {
      pt: 'Pedidos online / pizzaria com várias unidades',
      en: 'Online ordering / multi-location pizzeria',
    },
    // README do repositório: MVP com demonstração publicada no GitHub Pages (backend simulado no navegador).
    status: 'mvp-completed',
    description: {
      pt: 'Sistema de pedidos e gestão para uma pizzaria com matriz e filiais: catálogo central, com preço, disponibilidade, horários e área de entrega definidos por unidade, e acompanhamento dos pedidos em tempo real.',
      en: 'An ordering and management system for a pizzeria with a main store and branches: a central catalog with prices, availability, hours and delivery areas set per location, plus real-time order tracking.',
    },
    highlights: [
      {
        // Funcionalidades conferidas no README do repositório.
        kind: 'implemented',
        items: {
          pt: [
            'Loja com entrega ou retirada, unidades elegíveis pelo CEP e montagem de pizza com até três sabores (vale o preço do mais caro)',
            'Carrinho vinculado à unidade, cupons e promoções validados no backend e checkout idempotente',
            'Fila Kanban por unidade e acompanhamento do pedido em tempo real com SignalR',
            'Pagamentos por gateway simulado com webhook assinado (HMAC) e idempotente',
            'Permissões por perfil e unidade, JWT com refresh token rotativo e auditoria; testes de unidade e de integração',
          ],
          en: [
            'Store with delivery or pickup, eligible locations by postal code and a pizza builder with up to three flavors (priced by the most expensive one)',
            'Location-bound cart, coupons and promotions validated on the backend, and idempotent checkout',
            'Per-location Kanban queue and real-time order tracking with SignalR',
            'Payments through a simulated gateway with signed (HMAC), idempotent webhooks',
            'Role- and location-based permissions, JWT with rotating refresh tokens and auditing; unit and integration tests',
          ],
        },
      },
    ],
    technologies: [
      'C# / .NET 10',
      'ASP.NET Core',
      'EF Core',
      'SQL Server',
      'SignalR',
      'Angular',
      'TypeScript',
      'xUnit',
    ],
    repositoryUrl: 'https://github.com/jgltrindade/FornoHub',
    demoUrl: 'https://jgltrindade.github.io/FornoHub/',
  },
  {
    id: 'irrigaton',
    // Capa e capturas: docs/portfolio/galeria do repositório, tiradas da demonstração (dados fictícios).
    images: [
      {
        src: 'projects/irrigaton-capa.webp',
        caption: { pt: 'Capa', en: 'Cover' },
        alt: {
          pt: 'Capa do IrrigaTON: cubos de terra com plantações, um deles sendo regado, ao lado do nome do projeto',
          en: 'IrrigaTON cover: soil cubes with crops, one of them being watered, next to the project name',
        },
      },
      {
        src: 'projects/irrigaton-1.webp',
        caption: { pt: 'Solos da fazenda', en: 'Farm plots' },
        alt: {
          pt: 'Painel do IrrigaTON com os solos das estufas, dois deles sendo regados, e a lista do que precisa de atenção',
          en: 'IrrigaTON dashboard with the greenhouse plots, two of them being watered, and the list of what needs attention',
        },
      },
      {
        src: 'projects/irrigaton-2.webp',
        caption: { pt: 'Página de um solo', en: 'Plot page' },
        alt: {
          pt: 'Estufa do tomate sendo regada no IrrigaTON, com os gráficos de umidade e de pH dos últimos 30 minutos',
          en: 'Tomato greenhouse being watered in IrrigaTON, with moisture and pH charts for the last 30 minutes',
        },
      },
      {
        src: 'projects/irrigaton-3.webp',
        caption: { pt: 'No celular', en: 'On mobile' },
        alt: {
          pt: 'IrrigaTON em três telas de celular: os avisos da fazenda, a página inicial com os solos e a previsão de chuva',
          en: 'IrrigaTON on three phone screens: the farm alerts, the home page with the plots, and the rain forecast',
        },
      },
    ],
    name: 'IrrigaTON',
    category: {
      pt: 'Irrigação inteligente / IoT',
      en: 'Smart irrigation / IoT',
    },
    // README do repositório: todos os itens do Status concluídos, com sensores e irrigadores simulados.
    // A demonstração no GitHub Pages usa uma fazenda simulada no navegador no lugar da API.
    status: 'mvp-completed',
    description: {
      pt: 'Sistema de irrigação para uma fazenda: sensores de umidade e de pH, simulados, enviam leituras por MQTT, e a API cruza a umidade de cada solo com a previsão do tempo para decidir quando e quanto regar. O painel mostra tudo em tempo real.',
      en: 'An irrigation system for a farm: simulated moisture and pH sensors send readings over MQTT, and the API combines each plot’s moisture with the weather forecast to decide when and how much to water. The dashboard shows everything in real time.',
    },
    highlights: [
      {
        // Funcionalidades conferidas no README do repositório.
        kind: 'implemented',
        items: {
          pt: [
            'Rega automática pela umidade média do solo e pela previsão de chuva (Open-Meteo), com limite diário por solo',
            'Comandos de rega por MQTT, com confirmação do aparelho',
            'Painel em tempo real com Server-Sent Events, histórico de umidade e de pH e consumo de água por solo e setor',
            'Limites de umidade e de pH próprios de cada solo, com culturas prontas, e regas agendadas por solo ou setor',
            'Broker com uma senha por aparelho, que só publica nos próprios tópicos, e testes automatizados nos pull requests',
          ],
          en: [
            'Automatic watering based on average soil moisture and the rain forecast (Open-Meteo), with a daily limit per plot',
            'Watering commands over MQTT, confirmed by the device',
            'Real-time dashboard with Server-Sent Events, moisture and pH history, and water usage by plot and sector',
            'Moisture and pH limits for each plot, with crop presets, and scheduled watering by plot or sector',
            'Broker with one password per device, which can only publish to its own topics, and automated tests on pull requests',
          ],
        },
      },
    ],
    technologies: [
      'C# / .NET 10',
      'ASP.NET Core',
      'EF Core',
      'MySQL',
      'MQTT (Mosquitto)',
      'Angular',
      'Docker',
      'xUnit',
    ],
    repositoryUrl: 'https://github.com/jgltrindade/irrigaTON',
    demoUrl: 'https://jgltrindade.github.io/irrigaTON/',
  },
  {
    id: 'nad',
    // Capa: portfolio/00-capa.jpg. Capturas: portfolio/capturas/desktop-01-inicio, 02-oficina e 03-pranchas.
    images: [
      {
        src: 'projects/nad-capa.webp',
        caption: { pt: 'Capa', en: 'Cover' },
        alt: {
          pt: 'Capa do site da NAD: desenho em arame de uma prancha de surf ao lado do título Pranchas feitas à mão para a sua onda',
          en: 'NAD website cover: wireframe drawing of a surfboard next to the headline, in Portuguese, Boards handmade for your wave',
        },
      },
      {
        src: 'projects/nad-1.webp',
        caption: { pt: 'Página inicial', en: 'Home page' },
        alt: {
          pt: 'Topo do site da NAD com foto de um surfista na onda e botão de orçamento pelo WhatsApp',
          en: 'Top of the NAD website with a photo of a surfer on a wave and a WhatsApp quote button',
        },
      },
      {
        src: 'projects/nad-2.webp',
        caption: { pt: 'A oficina', en: 'The workshop' },
        alt: {
          pt: 'Seção A oficina do site da NAD com a história da marca e foto aérea de uma praia de Florianópolis',
          en: 'Workshop section of the NAD website with the brand story and an aerial photo of a Florianópolis beach',
        },
      },
      {
        src: 'projects/nad-3.webp',
        caption: { pt: 'Prancha em 3D', en: '3D surfboard' },
        alt: {
          pt: 'Seção do site da NAD com os tipos de prancha e uma prancha em 3D que pode ser girada',
          en: 'NAD website section with the board types and a 3D surfboard that can be rotated',
        },
      },
    ],
    name: 'NAD',
    category: {
      pt: 'Site institucional / pranchas artesanais',
      en: 'Business website / handcrafted surfboards',
    },
    // Publicado no GitHub Pages (README do repositório).
    status: 'completed-deployed',
    description: {
      pt: 'Site de uma página para a NAD, que fabrica pranchas de surf e stand up paddle artesanais em Florianópolis. Apresenta a oficina e os tipos de prancha e leva o visitante a pedir um orçamento pelo WhatsApp.',
      en: 'A one-page website for NAD, a maker of handcrafted surfboards and stand up paddle boards in Florianópolis, Brazil. It presents the workshop and the board types and leads visitors to request a quote on WhatsApp.',
    },
    highlights: [
      {
        // Conferidas no README e no código do repositório.
        kind: 'implemented',
        items: {
          pt: [
            'Prancha em 3D desenhada em SVG, que gira com arraste ou pelas setas do teclado',
            'Ondas animadas entre as seções, calculadas em JavaScript e ativas só quando visíveis na tela',
            'Layout responsivo, com fotos em WebP em mais de um tamanho',
            'Animações reduzidas para quem ativa "reduzir movimento" no sistema',
            'Dados estruturados (schema.org) e imagem de compartilhamento para buscadores e redes sociais',
          ],
          en: [
            '3D surfboard drawn in SVG that rotates by dragging or with the arrow keys',
            'Animated waves between sections, computed in JavaScript and active only while on screen',
            'Responsive layout with WebP photos in multiple sizes',
            'Reduced animations for visitors who enable "reduce motion" on their system',
            'Structured data (schema.org) and a sharing image for search engines and social networks',
          ],
        },
      },
    ],
    technologies: ['HTML', 'CSS', 'JavaScript', 'SVG', 'GitHub Pages'],
    repositoryUrl: 'https://github.com/jgltrindade/NAD',
    demoUrl: 'https://jgltrindade.github.io/NAD/',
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
