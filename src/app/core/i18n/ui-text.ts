import { Lang } from '../../models/localized.model';

const PT = {
  meta: {
    title: 'João Gabriel Lopes Trindade | Desenvolvedor Full Stack',
    description:
      'Portfólio de João Gabriel Lopes Trindade, desenvolvedor Full Stack com experiência em aplicações web, sistemas de gestão e automações, com foco atual em C#/.NET e Angular.',
    locale: 'pt_BR',
  },
  a11y: {
    skipToContent: 'Pular para o conteúdo',
    home: 'Início — João Gabriel',
    mainNav: 'Navegação principal',
    openMenu: 'Abrir menu',
    closeMenu: 'Fechar menu',
    language: 'Idioma',
    switchToPt: 'Mudar idioma para português',
    switchToEn: 'Mudar idioma para inglês',
    themeToLight: 'Ativar tema claro',
    themeToDark: 'Ativar tema escuro',
    opensInNewTab: '(abre em nova aba)',
    socialLinks: 'Redes profissionais',
    backToTop: 'Voltar ao topo',
  },
  nav: {
    about: 'Sobre',
    experience: 'Experiência',
    projects: 'Projetos',
    contact: 'Contato',
  },
  hero: {
    eyebrow: 'Desenvolvedor de software',
    headline: 'Construindo soluções com código e propósito.',
    summary:
      'Desenvolvedor Full Stack com experiência na construção e manutenção de aplicações web, sistemas de gestão e automações. Atuei em soluções para ambientes industriais, plataformas web e sistemas ERP. Atualmente direciono minha evolução técnica para o ecossistema C#/.NET e Angular, com interesse em construir aplicações bem estruturadas, úteis e sustentáveis.',
    ctaProjects: 'Ver projetos',
    ctaContact: 'Entre em contato',
    location: 'Localização',
    availability: {
      open: 'Aberto a novas oportunidades',
      employed: 'Analista de Desenvolvimento de Produtos Jr.',
    },
    photoPlaceholder: 'Espaço para fotografia profissional',
    photoPlaceholderHint: 'Defina profile.photo.src em portfolio-content.ts',
  },
  about: {
    label: 'Sobre',
    title: 'Tecnologia aplicada a problemas reais.',
    body: 'Minha trajetória passa pelo desenvolvimento de sistemas web, suporte a ERP, automações e soluções para operações industriais. Gosto de entender o problema antes de escolher a tecnologia e de construir software que seja útil, claro e sustentável.',
    factsLabel: 'Resumo',
    factFocus: 'Foco atual',
    factFocusValue: 'C#/.NET e Angular',
    factBase: 'Base',
    factLanguages: 'Idiomas',
  },
  experience: {
    label: 'Experiência',
    title: 'Trajetória profissional.',
    present: 'Atual',
    technologies: 'Tecnologias e competências',
  },
  projects: {
    label: 'Projetos',
    title: 'Projetos em destaque.',
    intro:
      'Sete projetos, do problema à aplicação funcionando. Cada card indica o estado real do projeto.',
    stack: 'Stack',
    repository: 'Repositório',
    demo: 'Ver aplicação',
    expand: 'Ver detalhes',
    gallery: {
      label: 'Imagens do projeto',
      prev: 'Imagem anterior',
      next: 'Próxima imagem',
      image: 'Imagem',
      of: 'de',
    },
    carousel: {
      label: 'Carrossel de projetos',
      roledescription: 'carrossel',
      slide: 'projeto',
      of: 'de',
      prev: 'Projeto anterior',
      next: 'Próximo projeto',
      goTo: 'Ir para o projeto',
    },
    collapse: 'Ocultar detalhes',
    status: {
      planning: 'Em planejamento',
      'in-development': 'Em desenvolvimento',
      'mvp-completed': 'MVP concluído',
      completed: 'Concluído',
      'completed-deployed': 'Concluído e publicado',
    },
    highlights: {
      implemented: 'Destaques',
      scope: 'Escopo do desafio',
      planned: 'Em planejamento',
    },
  },
  skills: {
    label: 'Tecnologias',
    title: 'Ferramentas de trabalho.',
    focusTitle: 'Foco atual',
    focusText: 'Tecnologias em que concentro minha evolução profissional.',
    complementaryTitle: 'Experiência complementar',
    complementaryText:
      'Tecnologias e padrões com que já trabalhei em funções, estudos e projetos anteriores.',
  },
  education: {
    label: 'Formação',
    title: 'Formação acadêmica.',
    languagesTitle: 'Idiomas',
  },
  contact: {
    label: 'Contato',
    title: 'Vamos conversar?',
    text: 'Para oportunidades, projetos ou uma conversa sobre tecnologia, envie um e-mail ou me encontre nas redes abaixo.',
    emailLabel: 'E-mail',
  },
  footer: {
    builtWith: 'Desenvolvido com Angular.',
    backToTop: 'Voltar ao topo',
  },
  stylePanel: {
    title: 'Estilos',
    mesh: 'Malha',
    backdrop: 'Fundo',
    sections: { about: 'Sobre', projects: 'Projetos', education: 'Formação' },
    hero: 'Foto de perfil',
  },
};

export type UiText = typeof PT;

const EN: UiText = {
  meta: {
    title: 'João Gabriel Lopes Trindade | Full Stack Developer',
    description:
      'Portfolio of João Gabriel Lopes Trindade, a Full Stack Developer experienced in web applications, business systems and automations, currently focused on C#/.NET and Angular.',
    locale: 'en_US',
  },
  a11y: {
    skipToContent: 'Skip to content',
    home: 'Home — João Gabriel',
    mainNav: 'Main navigation',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    language: 'Language',
    switchToPt: 'Switch language to Portuguese',
    switchToEn: 'Switch language to English',
    themeToLight: 'Switch to light theme',
    themeToDark: 'Switch to dark theme',
    opensInNewTab: '(opens in a new tab)',
    socialLinks: 'Professional profiles',
    backToTop: 'Back to top',
  },
  nav: {
    about: 'About',
    experience: 'Experience',
    projects: 'Projects',
    contact: 'Contact',
  },
  hero: {
    eyebrow: 'Software developer',
    headline: 'Building solutions with code and purpose.',
    summary:
      'Full Stack Developer experienced in building and maintaining web applications, business systems and automations. My background includes industrial software, web platforms and ERP systems. I am currently focusing my technical growth on the C#/.NET and Angular ecosystem, with an interest in building useful, well-structured and maintainable applications.',
    ctaProjects: 'View projects',
    ctaContact: 'Get in touch',
    location: 'Location',
    availability: {
      open: 'Open to new opportunities',
      employed: 'Junior Product Development Analyst',
    },
    photoPlaceholder: 'Space for a professional photo',
    photoPlaceholderHint: 'Set profile.photo.src in portfolio-content.ts',
  },
  about: {
    label: 'About',
    title: 'Technology applied to real problems.',
    body: 'My path spans web systems development, ERP support, automations and solutions for industrial operations. I like to understand the problem before choosing the technology, and to build software that is useful, clear and maintainable.',
    factsLabel: 'Summary',
    factFocus: 'Current focus',
    factFocusValue: 'C#/.NET and Angular',
    factBase: 'Based in',
    factLanguages: 'Languages',
  },
  experience: {
    label: 'Experience',
    title: 'Professional journey.',
    present: 'Present',
    technologies: 'Technologies and skills',
  },
  projects: {
    label: 'Projects',
    title: 'Featured projects.',
    intro:
      'Seven projects, from the problem to a working application. Each card shows the actual state of the project.',
    stack: 'Stack',
    repository: 'Repository',
    demo: 'View app',
    expand: 'Show details',
    gallery: {
      label: 'Project screenshots',
      prev: 'Previous image',
      next: 'Next image',
      image: 'Image',
      of: 'of',
    },
    carousel: {
      label: 'Projects carousel',
      roledescription: 'carousel',
      slide: 'project',
      of: 'of',
      prev: 'Previous project',
      next: 'Next project',
      goTo: 'Go to project',
    },
    collapse: 'Hide details',
    status: {
      planning: 'Planning',
      'in-development': 'In development',
      'mvp-completed': 'MVP completed',
      completed: 'Completed',
      'completed-deployed': 'Completed and deployed',
    },
    highlights: {
      implemented: 'Highlights',
      scope: 'Challenge scope',
      planned: 'Planned',
    },
  },
  skills: {
    label: 'Technologies',
    title: 'Tools of the trade.',
    focusTitle: 'Current focus',
    focusText: 'Technologies I am concentrating my professional growth on.',
    complementaryTitle: 'Complementary experience',
    complementaryText:
      'Technologies and patterns I have worked with in previous roles, studies and projects.',
  },
  education: {
    label: 'Education',
    title: 'Academic background.',
    languagesTitle: 'Languages',
  },
  contact: {
    label: 'Contact',
    title: 'Let’s talk.',
    text: 'For opportunities, projects or a conversation about technology, send me an email or find me on the profiles below.',
    emailLabel: 'Email',
  },
  footer: {
    builtWith: 'Built with Angular.',
    backToTop: 'Back to top',
  },
  stylePanel: {
    title: 'Styles',
    mesh: 'Mesh',
    backdrop: 'Background',
    sections: { about: 'About', projects: 'Projects', education: 'Education' },
    hero: 'Profile photo',
  },
};

export const UI_TEXT: Record<Lang, UiText> = { pt: PT, en: EN };
