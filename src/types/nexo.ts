export type QuoteStatus =
  | 'novo'
  | 'em_analise'
  | 'orcamento_enviado'
  | 'aprovado'
  | 'concluido'
  | 'arquivado';

export type ClientStatus = 'lead' | 'ativo' | 'concluido' | 'arquivado';

export type RealProjectCategory =
  | 'Site empresarial'
  | 'Site pessoal'
  | 'Loja virtual'
  | 'Plataforma esportiva'
  | 'Sistema personalizado'
  | 'Landing page'
  | 'Portfólio'
  | 'Outros';

export type RealProjectStatus = 'rascunho' | 'publicado';

export type ContactMessageStatus = 'nao_lida' | 'lida' | 'respondida';

export type ContactSubject =
  | 'Criação de site'
  | 'Solicitação de orçamento'
  | 'Suporte'
  | 'Parceria'
  | 'Outros assuntos';

export interface CompanySettings {
  id?: string;
  companyName: string;
  slogan: string;
  subSlogan: string;
  aboutTitle: string;
  aboutDescription: string;
  whatsappNumber: string;
  commercialPhone?: string;
  instagramHandle: string;
  contactEmail: string;
  businessHours: string;
  privacyPolicyText: string;
  clientCountLabel: string;
  ratingLabel: string;
  updatedAt?: unknown;
}

export interface ServiceItem {
  id: string;
  title: string;
  category: string;
  description: string;
  highlights: string[];
  imageKey: string;
  order: number;
  active: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PortfolioProject {
  id: string;
  title: string;
  category: string;
  description: string;
  isDemo: boolean;
  demoType:
    | 'restaurant'
    | 'corporate'
    | 'championship'
    | 'recipes'
    | 'ecommerce'
    | 'admin_system'
    | 'external';
  liveUrl: string;
  imageKey: string;
  technologies: string[];
  featured: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface RealProject {
  id: string;
  title: string;
  clientName: string;
  authorizeClientName: boolean;
  category: RealProjectCategory | string;
  summary: string;
  fullDescription: string;
  liveUrl: string;
  coverImage: string;
  coverAlt: string;
  galleryUrls: string[];
  galleryAlts: string[];
  features: string[];
  technologies: string[];
  completionDate: string;
  order: number;
  featured: boolean;
  status: RealProjectStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MediaAsset {
  id: string;
  dataUrl: string;
  altText: string;
  contentType: string;
  sizeBytes: number;
  published: boolean;
  projectId: string;
  uploadedBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ContactMessage {
  id: string;
  protocol: string;
  name: string;
  email: string;
  whatsapp: string;
  subject: string;
  message: string;
  status: ContactMessageStatus;
  archived: boolean;
  adminNotes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface QuoteRequest {
  id: string;
  name: string;
  company: string;
  email: string;
  whatsapp: string;
  siteType: string;
  projectGoal: string;
  description: string;
  features: string[];
  deadline: string;
  budgetRange: string;
  referenceImages: string[];
  status: QuoteStatus;
  adminNotes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ClientRecord {
  id: string;
  name: string;
  company: string;
  email: string;
  whatsapp: string;
  projectTitle: string;
  status: ClientStatus;
  notes: string;
  sourceQuoteId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface QuoteDraft {
  siteType?: string;
  projectGoal?: string;
  description?: string;
  features?: string[];
  deadline?: string;
  budgetRange?: string;
}

export type PublicPageView =
  | 'home'
  | 'projetos'
  | 'projeto-detalhe'
  | 'contato'
  | 'admin';
