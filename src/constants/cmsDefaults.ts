import type {
  CmsFontChoice,
  HomeSectionConfig,
  NixTone,
  SiteCmsConfig,
} from '../types/cms';
import { DEFAULT_COMPANY_SETTINGS, GENERATED_IMAGES, OFFICIAL_LOGO_URL } from './branding';

export const CMS_FONT_OPTIONS: { value: CmsFontChoice; label: string; styleSample: string }[] = [
  { value: 'Outfit', label: 'Outfit (Padrão Editorial)', styleSample: 'Geométrica e moderna' },
  { value: 'Plus Jakarta Sans', label: 'Plus Jakarta Sans', styleSample: 'Limpa e versátil' },
  { value: 'Space Grotesk', label: 'Space Grotesk', styleSample: 'Tecnológica e marcante' },
  { value: 'Sora', label: 'Sora', styleSample: 'Futurista e equilibrada' },
  { value: 'Inter', label: 'Inter', styleSample: 'Corporativa e legível' },
  { value: 'Poppins', label: 'Poppins', styleSample: 'Amigável e suave' },
];

export const NIX_TONE_OPTIONS: { value: NixTone; label: string; description: string }[] = [
  {
    value: 'profissional_acolhedor',
    label: 'Profissional & Acolhedor (Padrão)',
    description: 'Educada, criativa, natural e receptiva tanto a empresas quanto ideias pessoais.',
  },
  {
    value: 'consultivo_tecnico',
    label: 'Consultivo & Técnico',
    description: 'Mais detalhista sobre arquitetura web, performance, banco de dados e integrações.',
  },
  {
    value: 'objetivo_direto',
    label: 'Objetivo & Direto',
    description: 'Respostas curtas, práticas e focadas em agilidade para fechar escopo e orçamento.',
  },
  {
    value: 'criativo_inspirador',
    label: 'Criativo & Inspirador',
    description: 'Sugere ideias inovadoras de design, interatividade e experiência do usuário.',
  },
];

export const DEFAULT_HOME_SECTIONS: HomeSectionConfig[] = [
  {
    id: 'hero',
    label: 'Início / Apresentação',
    visible: true,
    order: 1,
    isCustom: false,
    template: 'builtin',
    eyebrow: '',
    title: '',
    subtitle: '',
    body: '',
    imageUrl: '',
    ctaLabel: '',
    ctaUrl: '',
    badge: '',
  },
  {
    id: 'sobre',
    label: 'Sobre a empresa',
    visible: true,
    order: 2,
    isCustom: false,
    template: 'builtin',
    eyebrow: '',
    title: '',
    subtitle: '',
    body: '',
    imageUrl: '',
    ctaLabel: '',
    ctaUrl: '',
    badge: '',
  },
  {
    id: 'servicos',
    label: 'Soluções sob medida',
    visible: true,
    order: 3,
    isCustom: false,
    template: 'builtin',
    eyebrow: '',
    title: '',
    subtitle: '',
    body: '',
    imageUrl: '',
    ctaLabel: '',
    ctaUrl: '',
    badge: '',
  },
  {
    id: 'possibilidades',
    label: 'Imagine as possibilidades',
    visible: true,
    order: 4,
    isCustom: false,
    template: 'builtin',
    eyebrow: '',
    title: '',
    subtitle: '',
    body: '',
    imageUrl: '',
    ctaLabel: '',
    ctaUrl: '',
    badge: '',
  },
  {
    id: 'projetos-reais',
    label: 'Portfólio oficial',
    visible: true,
    order: 5,
    isCustom: false,
    template: 'builtin',
    eyebrow: '',
    title: '',
    subtitle: '',
    body: '',
    imageUrl: '',
    ctaLabel: '',
    ctaUrl: '',
    badge: '',
  },
  {
    id: 'portfolio',
    label: 'Demonstrações interativas',
    visible: true,
    order: 6,
    isCustom: false,
    template: 'builtin',
    eyebrow: '',
    title: '',
    subtitle: '',
    body: '',
    imageUrl: '',
    ctaLabel: '',
    ctaUrl: '',
    badge: '',
  },
  {
    id: 'orcamento',
    label: 'Solicitação de orçamento',
    visible: true,
    order: 7,
    isCustom: false,
    template: 'builtin',
    eyebrow: '',
    title: '',
    subtitle: '',
    body: '',
    imageUrl: '',
    ctaLabel: '',
    ctaUrl: '',
    badge: '',
  },
];

export const DEFAULT_CMS_CONFIG: Omit<SiteCmsConfig, 'updatedAt'> = {
  version: 1,
  updatedBy: '',
  texts: {
    navbarCtaText: 'Solicitar orçamento',
    heroHeadline: 'O futuro começa com a sua ideia.',
    heroHighlightWords: 'futuro',
    heroSideTitle: 'Não criamos apenas sites. Transformamos ideias em experiências digitais.',
    heroSideHighlight: 'experiências digitais.',
    heroSideSubtitle:
      'Para empresas, profissionais e pessoas que desejam transformar qualquer ideia em realidade.',
    heroPrimaryCta: 'Transformar minha ideia',
    heroSecondaryCta: 'Explorar possibilidades',
    aboutEyebrow: 'Sobre a Nexo Futuro',
    aboutTitle: DEFAULT_COMPANY_SETTINGS.aboutTitle,
    aboutDescription: DEFAULT_COMPANY_SETTINGS.aboutDescription,
    aboutBannerEyebrow: 'Da ideia simples à plataforma complexa',
    aboutCtaText: 'Conversar sobre o seu projeto',
    servicesEyebrow: 'Soluções Sob Medida',
    servicesTitle: 'Cada projeto ganha sua própria arquitetura visual.',
    servicesSubtitle:
      'Explore vitrines interativas demonstrativas do que construímos para empresas, criadores e projetos pessoais.',
    possibilitiesEyebrow: 'Imagine as Possibilidades',
    possibilitiesTitle: 'E se a sua ideia se tornasse realidade?',
    possibilitiesSubtitle:
      'Selecione abaixo o que mais se aproxima do que você imagina construir e veja como podemos transformar essa ideia em software.',
    realProjectsEyebrow: 'Portfólio Oficial',
    realProjectsTitle: 'Projetos que ganharam vida.',
    realProjectsSubtitle:
      'Conheça sites, sistemas e plataformas reais entregues pela Nexo Futuro — publicados diretamente após validação técnica e autorização.',
    demosEyebrow: 'Demonstrações',
    demosTitle: 'Demonstrações interativas para experimentar.',
    demosSubtitle:
      'Explore protótipos navegáveis criados pela Nexo Futuro para testar formatos e experiências em diferentes telas antes de iniciar o seu projeto.',
    quoteEyebrow: 'Solicitação de Orçamento',
    quoteTitle: 'Conte-nos sobre a sua ideia.',
    quoteSubtitle:
      'Preencha as etapas abaixo para que nossa equipe analise seu projeto. Se preferir, converse primeiro com a Nix para organizar suas ideias.',
    quoteCtaButton: 'Enviar solicitação',
    projectsPageEyebrow: 'Nossos Projetos',
    projectsPageTitle: 'Projetos reais desenvolvidos pela Nexo Futuro.',
    projectsPageSubtitle:
      'Esta vitrine apresenta exclusivamente soluções reais publicadas para nossos clientes, separadas das nossas demonstrações interativas logo abaixo.',
    contactPageEyebrow: 'Contato Oficial',
    contactPageTitle: 'Converse diretamente com a Nexo Futuro.',
    contactPageSubtitle:
      'Utilize nossos canais oficiais cadastrados pela administração, fale instantaneamente com a assistente Nix ou envie sua mensagem pelo formulário abaixo.',
    footerRightsText: 'Desenvolvido com tecnologia própria Nexo Futuro.',
  },
  images: {
    logoUrl: OFFICIAL_LOGO_URL,
    logoAlt: 'Nexo Futuro',
    heroBackdropImage: GENERATED_IMAGES.heroDevices,
    heroDesktopImage: GENERATED_IMAGES.corporateOffice,
    heroLaptopImage: GENERATED_IMAGES.ecommerceLuxury,
    heroMobileImage: GENERATED_IMAGES.recipesFood,
    aboutImage: GENERATED_IMAGES.corporateOffice,
    backgroundCustomImage: '',
  },
  appearance: {
    primaryColor: '#FF6900',
    secondaryColor: '#181818',
    buttonColor: '#FF6900',
    textColorDark: '#FFFFFF',
    textColorLight: '#080808',
    headingFont: 'Outfit',
    bodyFont: 'Plus Jakarta Sans',
    headingScale: 1,
    cardRadius: 'rounded',
    glowIntensity: 1,
    backgroundOpacity: 1,
    backgroundStyle: 'cinematic',
    animationSpeed: 'normal',
    animationIntensity: 'balanced',
    enableBgAnimations: true,
    enableTextAnimations: true,
    enableHoverTilt: true,
    enableCursorGlow: true,
  },
  sections: DEFAULT_HOME_SECTIONS.map((s) => ({ ...s })),
  nix: {
    welcomeMessage:
      'Olá! Eu sou a Nix, assistente virtual da Nexo Futuro. Toda grande criação começa com uma ideia. Qual é a sua?',
    welcomeBubbleText:
      'Olá! Quer transformar sua ideia em um site ou sistema? Posso orientar você agora.',
    companyInfo:
      'A Nexo Futuro desenvolve sites empresariais, sites pessoais, lojas virtuais, portais esportivos e sistemas web sob medida ("Sua ideia. Nossa tecnologia. Seu futuro.").',
    servicesSummary:
      'Sites empresariais, sites pessoais (como caderno de receitas e diários), lojas virtuais, sistemas personalizados com painel administrativo, portais esportivos, plataformas educacionais, portfólios profissionais e experiências interativas.',
    authorizedCommercialInfo:
      'Os valores e prazos variam conforme escopo, funcionalidades e integrações desejadas; cada pedido é analisado individualmente pela equipe após o envio do formulário de orçamento.',
    tone: 'profissional_acolhedor',
    starterPrompts: [
      'Quero criar um site para minha empresa.',
      'Tenho uma ideia de site pessoal.',
      'Quero conhecer os projetos realizados.',
      'Quero solicitar um orçamento.',
      'Quero falar com a equipe.',
    ],
  },
};

export function cloneDefaultCmsConfig(): Omit<SiteCmsConfig, 'updatedAt'> {
  return JSON.parse(JSON.stringify(DEFAULT_CMS_CONFIG)) as Omit<SiteCmsConfig, 'updatedAt'>;
}

export function mergeWithDefaultCms(raw: Partial<SiteCmsConfig> | null | undefined): SiteCmsConfig {
  const base = cloneDefaultCmsConfig();
  if (!raw || typeof raw !== 'object') return base;

  const sectionsMap = new Map<string, HomeSectionConfig>();
  base.sections.forEach((s) => sectionsMap.set(s.id, { ...s }));

  const mergedSections: HomeSectionConfig[] = [];
  if (Array.isArray(raw.sections) && raw.sections.length > 0) {
    for (const item of raw.sections) {
      if (!item || typeof item !== 'object' || typeof item.id !== 'string') continue;
      const fallback = sectionsMap.get(item.id);
      if (fallback) {
        mergedSections.push({
          ...fallback,
          visible: typeof item.visible === 'boolean' ? item.visible : fallback.visible,
          order: typeof item.order === 'number' ? item.order : fallback.order,
          label: typeof item.label === 'string' && item.label.trim() ? item.label : fallback.label,
        });
        sectionsMap.delete(item.id);
      } else if (item.isCustom) {
        mergedSections.push({
          id: item.id,
          label: typeof item.label === 'string' ? item.label : 'Seção personalizada',
          visible: item.visible !== false,
          order: typeof item.order === 'number' ? item.order : 99,
          isCustom: true,
          template: item.template || 'banner',
          eyebrow: typeof item.eyebrow === 'string' ? item.eyebrow : '',
          title: typeof item.title === 'string' ? item.title : '',
          subtitle: typeof item.subtitle === 'string' ? item.subtitle : '',
          body: typeof item.body === 'string' ? item.body : '',
          imageUrl: typeof item.imageUrl === 'string' ? item.imageUrl : '',
          ctaLabel: typeof item.ctaLabel === 'string' ? item.ctaLabel : '',
          ctaUrl: typeof item.ctaUrl === 'string' ? item.ctaUrl : '',
          badge: typeof item.badge === 'string' ? item.badge : '',
        });
      }
    }
    // Ensure any built-in section missing from old saved config gets appended cleanly
    sectionsMap.forEach((missing) => mergedSections.push(missing));
    mergedSections.sort((a, b) => a.order - b.order);
  } else {
    mergedSections.push(...base.sections);
  }

  return {
    version: typeof raw.version === 'number' ? raw.version : base.version,
    updatedBy: typeof raw.updatedBy === 'string' ? raw.updatedBy : base.updatedBy,
    updatedAt: raw.updatedAt,
    texts: { ...base.texts, ...(raw.texts || {}) },
    images: { ...base.images, ...(raw.images || {}) },
    appearance: { ...base.appearance, ...(raw.appearance || {}) },
    sections: mergedSections,
    nix: {
      ...base.nix,
      ...(raw.nix || {}),
      starterPrompts:
        Array.isArray(raw.nix?.starterPrompts) && raw.nix.starterPrompts.length > 0
          ? raw.nix.starterPrompts.slice(0, 5)
          : base.nix.starterPrompts,
    },
  };
}
