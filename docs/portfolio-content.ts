// Conteúdo inicial do portfólio.
// Revise os status dos projetos, a formação e os links antes da publicação.

export interface ExperienceItem {
  company: string;
  role: string;
  period: string;
  description: { pt: string; en: string };
  technologies: string[];
}

export interface PortfolioProject {
  id: string;
  name: string;
  category: { pt: string; en: string };
  status: { pt: string; en: string };
  description: { pt: string; en: string };
  technologies: string[];
  repositoryUrl?: string;
  demoUrl?: string;
  note?: { pt: string; en: string };
}

export const profile = {
  fullName: 'João Gabriel Lopes Trindade',
  headline: {
    pt: 'Desenvolvedor Full Stack',
    en: 'Full Stack Developer'
  },
  location: 'Santa Catarina, Brasil',
  email: 'jgltrindade@gmail.com',
  linkedinUrl: 'https://www.linkedin.com/in/jgltrindade',
  githubUrl: 'https://github.com/jgltrindade',
  phone: '', // Não exibir por padrão.
  education: [
    {
      name: 'Análise e Desenvolvimento de Sistemas',
      level: 'Tecnólogo',
      status: 'Em conclusão — previsão: 2026',
      institution: 'SENAC'
    },
    {
      name: 'Programação de Jogos Digitais',
      level: 'Técnico',
      status: 'Concluído',
      institution: 'SENAI'
    }
  ],
  languages: [{ name: 'Inglês', level: 'Avançado' }]
};

export const experiences: ExperienceItem[] = [
  {
    company: 'SENSUS Software',
    role: 'Programador Full Stack Jr.',
    period: 'Julho/2025 – Junho/2026',
    description: {
      pt: 'Desenvolvimento de novas funcionalidades para produtos voltados ao chão de fábrica, incluindo soluções relacionadas a estoque e manufatura.',
      en: 'Developed features for shop-floor software products, including inventory and manufacturing solutions.'
    },
    technologies: ['C#', '.NET', 'Vue.js', 'SQL', 'REST APIs', 'Git']
  },
  {
    company: 'Procel Software',
    role: 'Auxiliar de Suporte de TI',
    period: 'Maio/2024 – Julho/2025',
    description: {
      pt: 'Atendimento de suporte técnico de primeiro nível, manutenção, atualização e instalação do sistema ERP.',
      en: 'Provided first-level technical support and maintained, updated and installed ERP software.'
    },
    technologies: ['ERP', 'Suporte N1']
  },
  {
    company: 'Ceon Tecnologia / Martinelli Labs',
    role: 'Programador Full Stack Jr.',
    period: 'Novembro/2021 – Janeiro/2024',
    description: {
      pt: 'Implementação de layouts e funcionalidades, correção de bugs e desenvolvimento/manutenção de plataformas web com Yii2. Criação de automações em C# com Selenium para coleta de notas fiscais online.',
      en: 'Implemented layouts and features, fixed bugs and developed/maintained Yii2 web platforms. Built C# and Selenium automations to collect online invoices.'
    },
    technologies: ['PHP', 'Yii2', 'C#', 'Selenium', 'JavaScript', 'SQL']
  }
];

export const skills = {
  focus: ['C#', '.NET', 'ASP.NET Core', 'Angular', 'TypeScript', 'SQL', 'REST APIs', 'Git', 'GitHub'],
  complementary: ['Vue.js', 'PHP', 'Yii2', 'JavaScript', 'Bootstrap', 'React', 'Quasar', 'Selenium', 'Xamarin', 'Unity', 'MVC', 'MVVM']
};

export const projects: PortfolioProject[] = [
  {
    id: 'psicosaas',
    name: 'PsicoSaaS',
    category: { pt: 'Plataforma SaaS / gestão', en: 'SaaS / Practice Management' },
    status: { pt: 'Em desenvolvimento — confirmar', en: 'In development — confirm' },
    description: {
      pt: 'Plataforma para apoiar a organização da rotina de consultórios e profissionais de psicologia.',
      en: 'A platform designed to support the daily operations of psychology practices.'
    },
    technologies: [], // Preencher com a stack real após conferir o repositório.
    repositoryUrl: '',
    demoUrl: ''
  },
  {
    id: 'mercado-no-controle',
    name: 'Mercado no Controle',
    category: { pt: 'Gestão de compras', en: 'Grocery Management' },
    status: { pt: 'Em desenvolvimento — confirmar', en: 'In development — confirm' },
    description: {
      pt: 'Projeto pessoal voltado à organização de compras e informações de produtos. A ideia inclui comparação de preços e leitura de notas fiscais com apoio de IA; destacar somente recursos já implementados.',
      en: 'A personal project focused on organizing grocery purchases and product information. The concept includes price comparison and AI-assisted invoice reading; only highlight features that are implemented.'
    },
    technologies: [], // Preencher com a stack real após conferir o repositório.
    repositoryUrl: '',
    demoUrl: ''
  },
  {
    id: 'san-remo-crm',
    name: 'CRM e Roleta de Leads — San Remo Imóveis',
    category: { pt: 'Desafio técnico Full Stack', en: 'Full Stack Technical Challenge' },
    status: { pt: 'Concluído e publicado', en: 'Completed and deployed' },
    description: {
      pt: 'CRM imobiliário desenvolvido e publicado como entrega de um desafio técnico para a San Remo Imóveis. A solução foi concebida para organizar leads, acompanhar o funil comercial e apoiar a distribuição entre corretores, com controle de presença por QR Code.',
      en: 'Real-estate CRM built and deployed as the deliverable for a technical challenge by San Remo Imóveis. The solution was designed to organize leads, track the sales pipeline and support broker assignment, with QR-code attendance control.'
    },
    technologies: ['React', 'TypeScript', 'Supabase', 'Vercel', 'GitHub', 'Claude Code'],
    repositoryUrl: '', // Inserir URL pública do repositório quando disponível.
    demoUrl: '', // Inserir URL da aplicação publicada quando disponível.
    note: {
      pt: 'Projeto concluído e publicado. Adicione os links públicos do repositório e da demonstração para permitir que visitantes avaliem a aplicação.',
      en: 'Project completed and deployed. Add the public repository and live demo URLs so visitors can explore the application.'
    }
  }
];
