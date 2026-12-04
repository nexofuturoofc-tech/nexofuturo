export type CmsFontChoice =
  | 'Outfit'
  | 'Plus Jakarta Sans'
  | 'Space Grotesk'
  | 'Sora'
  | 'Inter'
  | 'Poppins';

export type CmsCardRadius = 'sharp' | 'rounded' | 'pill';
export type CmsAnimationSpeed = 'slow' | 'normal' | 'fast';
export type CmsAnimationIntensity = 'subtle' | 'balanced' | 'expressive';
export type CmsBackgroundStyle = 'cinematic' | 'minimal_dark' | 'editorial_clean';

export type NixTone =
  | 'profissional_acolhedor'
  | 'consultivo_tecnico'
  | 'objetivo_direto'
  | 'criativo_inspirador';

export type BuiltInHomeSectionId =
  | 'hero'
  | 'sobre'
  | 'servicos'
  | 'possibilidades'
  | 'projetos-reais'
  | 'portfolio'
  | 'orcamento';

export type CustomSectionTemplate = 'banner' | 'comunicado' | 'novidade' | 'cta';

export interface HomeSectionConfig {
  id: string;
  label: string;
  visible: boolean;
  order: number;
  isCustom: boolean;
  template: CustomSectionTemplate | 'builtin';
  eyebrow: string;
  title: string;
  subtitle: string;
  body: string;
  imageUrl: string;
  ctaLabel: string;
  ctaUrl: string;
  badge: string;
}

export interface SiteCmsTexts {
  navbarCtaText: string;
  heroHeadline: string;
  heroHighlightWords: string;
  heroSideTitle: string;
  heroSideHighlight: string;
  heroSideSubtitle: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  aboutEyebrow: string;
  aboutTitle: string;
  aboutDescription: string;
  aboutBannerEyebrow: string;
  aboutCtaText: string;
  servicesEyebrow: string;
  servicesTitle: string;
  servicesSubtitle: string;
  possibilitiesEyebrow: string;
  possibilitiesTitle: string;
  possibilitiesSubtitle: string;
  realProjectsEyebrow: string;
  realProjectsTitle: string;
  realProjectsSubtitle: string;
  demosEyebrow: string;
  demosTitle: string;
  demosSubtitle: string;
  quoteEyebrow: string;
  quoteTitle: string;
  quoteSubtitle: string;
  quoteCtaButton: string;
  projectsPageEyebrow: string;
  projectsPageTitle: string;
  projectsPageSubtitle: string;
  contactPageEyebrow: string;
  contactPageTitle: string;
  contactPageSubtitle: string;
  footerRightsText: string;
}

export interface SiteCmsImages {
  logoUrl: string;
  logoAlt: string;
  heroBackdropImage: string;
  heroDesktopImage: string;
  heroLaptopImage: string;
  heroMobileImage: string;
  aboutImage: string;
  backgroundCustomImage: string;
}

export interface SiteCmsAppearance {
  primaryColor: string;
  secondaryColor: string;
  buttonColor: string;
  textColorDark: string;
  textColorLight: string;
  headingFont: CmsFontChoice;
  bodyFont: CmsFontChoice;
  headingScale: number;
  cardRadius: CmsCardRadius;
  glowIntensity: number;
  backgroundOpacity: number;
  backgroundStyle: CmsBackgroundStyle;
  animationSpeed: CmsAnimationSpeed;
  animationIntensity: CmsAnimationIntensity;
  enableBgAnimations: boolean;
  enableTextAnimations: boolean;
  enableHoverTilt: boolean;
  enableCursorGlow: boolean;
}

export interface SiteCmsNixConfig {
  welcomeMessage: string;
  welcomeBubbleText: string;
  companyInfo: string;
  servicesSummary: string;
  authorizedCommercialInfo: string;
  tone: NixTone;
  starterPrompts: string[];
}

export interface SiteCmsConfig {
  version: number;
  updatedBy: string;
  updatedAt?: unknown;
  texts: SiteCmsTexts;
  images: SiteCmsImages;
  appearance: SiteCmsAppearance;
  sections: HomeSectionConfig[];
  nix: SiteCmsNixConfig;
}

export interface SiteCmsVersionRecord {
  id: string;
  versionNumber: number;
  description: string;
  adminEmail: string;
  config: Omit<SiteCmsConfig, 'updatedAt'>;
  createdAt?: unknown;
}
