import type { CompanySettings, PortfolioProject, ServiceItem } from '../types/nexo';

export const OFFICIAL_LOGO_URL = '/assets/nexo-logo-transparent.png';

export const GENERATED_IMAGES = {
  heroArchitecture: '/src/assets/images/hero_nexo_architecture_1796220890669.jpg',
  corporateWeb: '/src/assets/images/service_corporate_web_1796220891198.jpg',
  ecommerceStore: '/src/assets/images/service_ecommerce_store_1796220892274.jpg',
  spatial3d: '/src/assets/images/service_spatial_3d_1796220891079.jpg',
  personalEditorial: '/src/assets/images/service_personal_editorial_1796220891876.jpg',
  customSystems: '/src/assets/images/service_custom_systems_1796220892426.jpg',
  bgLiquidMetal: '/src/assets/images/bg_liquid_metal_orange_1796257781346.jpg',
  heroDevices: '/src/assets/images/hero_devices_showcase_1796257782631.jpg',
  recipesFood: '/src/assets/images/personal_recipes_food_1796257782435.jpg',
  ecommerceLuxury: '/src/assets/images/ecommerce_luxury_product_1796257783640.jpg',
  corporateOffice: '/src/assets/images/corporate_architecture_office_1796257784813.jpg',
  sculptural3d: '/src/assets/images/sculptural_3d_ribbon_1796257784821.jpg',
} as const;

export const ADMIN_BOOTSTRAP_EMAIL = 'nexofuturoofc@gmail.com';

export const DEFAULT_COMPANY_SETTINGS: CompanySettings = {
  id: 'main',
  companyName: 'Nexo Futuro',
  slogan: 'NEXO FUTURO — Conectando empresas ao futuro digital.',
  subSlogan: 'Sua ideia. Nossa tecnologia. Seu futuro.',
  aboutTitle: 'Soluções digitais sob medida para empresas e ideias pessoais.',
  aboutDescription:
    'A Nexo Futuro é uma empresa dedicada à criação de sites, sistemas e experiências digitais personalizadas. Não atendemos apenas grandes negócios: acreditamos que qualquer ideia pode ganhar vida na web. Uma pessoa pode querer guardar suas receitas em um ambiente exclusivo, organizar sua rotina, manter um diário digital ou apresentar seus trabalhos. Uma empresa pode precisar de um site institucional de alto nível, uma loja virtual completa, um sistema de atendimento, um painel administrativo ou uma experiência interativa que impressione seus clientes. Independentemente do tamanho da sua ideia, nós a transformamos em realidade.',
  whatsappNumber: '',
  commercialPhone: '',
  instagramHandle: '',
  contactEmail: '',
  businessHours: '',
  privacyPolicyText: `POLÍTICA DE PRIVACIDADE — NEXO FUTURO

1. Coleta de Dados
Coletamos apenas as informações fornecidas voluntariamente por você nos formulários de solicitação de orçamento ou contato (nome, empresa opcional, e-mail, WhatsApp, descrição do projeto e referências visuais).

2. Finalidade do Uso
Os dados enviados são utilizados exclusivamente pela equipe da Nexo Futuro para analisar o escopo do seu projeto, preparar propostas técnicas e entrar em contato pelos canais informados.

3. Armazenamento e Segurança
Todas as solicitações, mensagens e registros de clientes são armazenados em banco de dados seguro com controle de acesso restrito exclusivamente à administração autorizada da Nexo Futuro. Nenhum visitante tem acesso a dados de terceiros.

4. Direitos do Titular
Você pode solicitar a atualização ou exclusão de suas informações a qualquer momento através dos nossos canais oficiais de atendimento cadastrados no site.`,
  clientCountLabel: '',
  ratingLabel: '',
};

export const DEFAULT_SERVICES: Omit<ServiceItem, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'sites-empresariais',
    title: 'Sites empresariais',
    category: 'Corporativo',
    description:
      'Presença institucional sólida com arquitetura rápida, posicionamento claro e páginas projetadas para gerar confiança e conversões reais.',
    highlights: ['Arquitetura responsiva', 'Otimização para buscas', 'Painel de conteúdo'],
    imageKey: GENERATED_IMAGES.corporateWeb,
    order: 1,
    active: true,
  },
  {
    id: 'sites-pessoais',
    title: 'Sites pessoais',
    category: 'Autoral & Rotina',
    description:
      'Espaços digitais exclusivos para guardar suas receitas, organizar sua rotina, criar um diário privado ou publicar seus projetos pessoais.',
    highlights: ['Acervos de receitas', 'Organizadores e diários', 'Visual sob medida'],
    imageKey: GENERATED_IMAGES.personalEditorial,
    order: 2,
    active: true,
  },
  {
    id: 'lojas-virtuais',
    title: 'Lojas virtuais',
    category: 'E-commerce',
    description:
      'Vitrines digitais completas com navegação fluida, carrinho inteligente, gestão de catálogo e foco em conversão no celular e computador.',
    highlights: ['Catálogo inteligente', 'Checkout simplificado', 'Gestão de pedidos'],
    imageKey: GENERATED_IMAGES.ecommerceStore,
    order: 3,
    active: true,
  },
  {
    id: 'sistemas-personalizados',
    title: 'Sistemas personalizados',
    category: 'Engenharia Web',
    description:
      'Painéis administrativos, sistemas de atendimento, fluxos operacionais e plataformas internas desenvolvidas exatamente para a sua regra de negócio.',
    highlights: ['Controle de permissões', 'Banco de dados seguro', 'Indicadores em tempo real'],
    imageKey: GENERATED_IMAGES.customSystems,
    order: 4,
    active: true,
  },
  {
    id: 'sites-esportivos',
    title: 'Sites esportivos',
    category: 'Esportes & Ligas',
    description:
      'Portais para campeonatos, ligas, clubes e torneios com tabelas classificatórias, chaveamentos, calendários e perfis de equipes.',
    highlights: ['Tabelas dinâmicas', 'Resultados e artilharia', 'Inscrição de times'],
    imageKey: 'svg:sports',
    order: 5,
    active: true,
  },
  {
    id: 'plataformas-educacionais',
    title: 'Plataformas educacionais',
    category: 'Educação & Cursos',
    description:
      'Ambientes digitais de aprendizagem com trilhas de módulos, materiais organizados, acompanhamento de progresso e áreas exclusivas de alunos.',
    highlights: ['Trilhas estruturadas', 'Área do aluno', 'Materiais interativos'],
    imageKey: 'svg:education',
    order: 6,
    active: true,
  },
  {
    id: 'portfolios-profissionais',
    title: 'Portfólios profissionais',
    category: 'Carreira & Estúdios',
    description:
      'Apresentações elegantes para arquitetos, designers, fotógrafos, consultores e especialistas exibirem suas obras com autoridade.',
    highlights: ['Galerias curadas', 'Estudos de caso', 'Contato direto'],
    imageKey: 'svg:portfolio',
    order: 7,
    active: true,
  },
  {
    id: 'sites-interativos-3d',
    title: 'Sites interativos e experiências em 3D',
    category: 'Experiências Imersivas',
    description:
      'Interfaces com profundidade espacial, microinterações precisas e elementos tridimensionais leves que elevam o impacto da sua marca.',
    highlights: ['Profundidade espacial', 'Animações fluidas', 'Alta performance'],
    imageKey: GENERATED_IMAGES.spatial3d,
    order: 8,
    active: true,
  },
  {
    id: 'projetos-personalizados',
    title: 'Projetos personalizados',
    category: 'Sob Medida',
    description:
      'Tem uma ideia fora do padrão? Desenhamos e programamos soluções inéditas a partir do zero para transformar sua visão em software.',
    highlights: ['Escopo exclusivo', 'Arquitetura escalável', 'Suporte dedicado'],
    imageKey: GENERATED_IMAGES.heroArchitecture,
    order: 9,
    active: true,
  },
];

export const DEFAULT_PORTFOLIO_PROJECTS: Omit<PortfolioProject, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'demo-restaurante-brasa-nobre',
    title: 'Brasa Nobre — Experiência Gastronômica',
    category: 'Restaurantes',
    description:
      'Demonstração interativa de site para restaurante autoral com cardápio filtrável por categoria, notas do chef e reserva de mesa instantânea.',
    isDemo: true,
    demoType: 'restaurant',
    liveUrl: '',
    imageKey: GENERATED_IMAGES.ecommerceStore,
    technologies: ['Cardápio Digital', 'Reserva Online', 'Design Editorial'],
    featured: true,
  },
  {
    id: 'demo-empresa-vertice-engenharia',
    title: 'Vértice Arquitetura & Corporativo',
    category: 'Empresarial',
    description:
      'Demonstração interativa de portal institucional corporativo com navegação por frentes de atuação, transparência técnica e captação de leads.',
    isDemo: true,
    demoType: 'corporate',
    liveUrl: '',
    imageKey: GENERATED_IMAGES.corporateWeb,
    technologies: ['Institucional', 'Alta Performance', 'Conversão B2B'],
    featured: true,
  },
  {
    id: 'demo-campeonato-copa-metropolitana',
    title: 'Copa Metropolitana — Portal de Campeonato',
    category: 'Esportivo',
    description:
      'Demonstração interativa de site esportivo com tabela de classificação em tempo real, filtro de rodadas e estatísticas de confronto.',
    isDemo: true,
    demoType: 'championship',
    liveUrl: '',
    imageKey: 'svg:sports',
    technologies: ['Tabela Ao Vivo', 'Jogos & Rodadas', 'Dados Tabulares'],
    featured: true,
  },
  {
    id: 'demo-receitas-caderno-culinario',
    title: 'Caderno Culinário — Acervo Pessoal de Receitas',
    category: 'Pessoal',
    description:
      'Demonstração interativa de site pessoal criado para organizar receitas de família com checklist de ingredientes e ajuste automático de porções.',
    isDemo: true,
    demoType: 'recipes',
    liveUrl: '',
    imageKey: GENERATED_IMAGES.personalEditorial,
    technologies: ['Acervo Pessoal', 'Checklist Interativo', 'Cálculo de Porções'],
    featured: true,
  },
  {
    id: 'demo-loja-monolith-studio',
    title: 'Monolith Essentials — Loja Virtual Conceito',
    category: 'E-commerce',
    description:
      'Demonstração interativa de loja virtual com seleção de acabamentos, vitrine minimalista e carrinho lateral funcional em tempo real.',
    isDemo: true,
    demoType: 'ecommerce',
    liveUrl: '',
    imageKey: GENERATED_IMAGES.spatial3d,
    technologies: ['Catálogo Dinâmico', 'Carrinho Ao Vivo', 'Checkout UI'],
    featured: true,
  },
  {
    id: 'demo-sistema-nexo-ops',
    title: 'Nexo Ops — Painel Administrativo Modular',
    category: 'Sistemas',
    description:
      'Demonstração interativa de sistema personalizado de gestão operacional com filtros de status, busca instantânea e controle de solicitações.',
    isDemo: true,
    demoType: 'admin_system',
    liveUrl: '',
    imageKey: GENERATED_IMAGES.customSystems,
    technologies: ['Dashboard SaaS', 'Filtros Dinâmicos', 'Gestão Segura'],
    featured: true,
  },
];

export const QUOTE_SITE_TYPES = [
  'Site empresarial',
  'Site pessoal',
  'Loja virtual',
  'Sistema personalizado',
  'Site esportivo',
  'Plataforma educacional',
  'Portfólio profissional',
  'Site interativo e experiência em 3D',
  'Projeto personalizado',
  'Ainda não sei exatamente o que quero',
] as const;

export const QUOTE_SUGGESTED_FEATURES = [
  'Design exclusivo e responsivo',
  'Painel administrativo para editar conteúdos',
  'Integração com WhatsApp',
  'Formulário avançado de contato',
  'Área de login / usuários',
  'Catálogo de produtos ou serviços',
  'Pagamentos online / carrinho',
  'Animações e elementos 3D',
  'Otimização para Google (SEO)',
  'Assistente virtual ou automações',
] as const;

export const REAL_PROJECT_CATEGORIES = [
  'Site empresarial',
  'Site pessoal',
  'Loja virtual',
  'Plataforma esportiva',
  'Sistema personalizado',
  'Landing page',
  'Portfólio',
  'Outros',
] as const;

export const CONTACT_SUBJECTS = [
  'Criação de site',
  'Solicitação de orçamento',
  'Suporte',
  'Parceria',
  'Outros assuntos',
] as const;

export const CONTACT_STATUS_LABELS = {
  nao_lida: 'Não lida',
  lida: 'Lida',
  respondida: 'Respondida',
} as const;
