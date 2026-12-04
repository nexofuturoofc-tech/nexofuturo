import {
  Archive,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BarChart3,
  Briefcase,
  Check,
  CheckCircle2,
  ExternalLink,
  Eye,
  FileText,
  FolderKanban,
  Globe,
  Loader2,
  LogOut,
  Mail,
  MessageCircle,
  MessageSquare,
  Paintbrush,
  Phone,
  Plus,
  RefreshCw,
  Save,
  Search,
  Settings,
  Star,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CONTACT_STATUS_LABELS,
  GENERATED_IMAGES,
  REAL_PROJECT_CATEGORIES,
} from '../constants/branding';
import {
  adminDeleteClient,
  adminDeleteContactMessage,
  adminDeletePortfolioProject,
  adminDeleteQuote,
  adminDeleteRealProject,
  adminDeleteService,
  adminFetchClients,
  adminFetchContactMessages,
  adminFetchQuotes,
  adminFetchRealProjects,
  adminSaveClient,
  adminSaveCompanySettings,
  adminSavePortfolioProject,
  adminSaveRealProject,
  adminSaveService,
  adminUpdateContactMessage,
  adminUpdateQuote,
  fetchCompanySettings,
  fetchPublicPortfolio,
  fetchPublicServices,
  seedInitialCatalogIfEmpty,
} from '../lib/firebase';
import { sanitizeHttpUrl } from '../lib/media';
import type {
  ClientRecord,
  ClientStatus,
  CompanySettings,
  ContactMessage,
  ContactMessageStatus,
  PortfolioProject,
  QuoteRequest,
  QuoteStatus,
  RealProject,
  RealProjectStatus,
  ServiceItem,
} from '../types/nexo';
import { AdminCmsEditor } from './AdminCmsEditor';
import { ImageUploader, type GalleryItemDraft } from './ImageUploader';
import { OfficialLogo } from './OfficialLogo';
import { ResolvedImage } from './ResolvedImage';

interface AdminDashboardProps {
  adminEmail: string;
  onBackToSite: () => void;
  onSignOut: () => Promise<void>;
  onPublicDataUpdated: () => void;
}

type AdminTab =
  | 'overview'
  | 'cms_editor'
  | 'real_projects'
  | 'quotes'
  | 'contact_messages'
  | 'contact_settings'
  | 'general_settings'
  | 'clients'
  | 'catalog';

const QUOTE_STATUS_LABELS: Record<QuoteStatus, string> = {
  novo: 'Novo',
  em_analise: 'Em análise',
  orcamento_enviado: 'Orçamento enviado',
  aprovado: 'Aprovado',
  concluido: 'Concluído',
  arquivado: 'Arquivado',
};

const CLIENT_STATUS_LABELS: Record<ClientStatus, string> = {
  lead: 'Lead',
  ativo: 'Ativo',
  concluido: 'Concluído',
  arquivado: 'Arquivado',
};

interface RealProjectFormState {
  id?: string;
  title: string;
  clientName: string;
  authorizeClientName: boolean;
  category: string;
  summary: string;
  fullDescription: string;
  liveUrl: string;
  coverImage: string;
  coverAlt: string;
  gallery: GalleryItemDraft[];
  features: string[];
  technologies: string[];
  completionDate: string;
  order: number;
  featured: boolean;
  status: RealProjectStatus;
}

function toWhatsappLink(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  return `https://wa.me/${digits}`;
}

export function AdminDashboard({
  adminEmail,
  onBackToSite,
  onSignOut,
  onPublicDataUpdated,
}: AdminDashboardProps) {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  // Collections
  const [realProjects, setRealProjects] = useState<RealProject[]>([]);
  const [quotes, setQuotes] = useState<QuoteRequest[]>([]);
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>([]);
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [portfolio, setPortfolio] = useState<PortfolioProject[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [settings, setSettings] = useState<CompanySettings | null>(null);

  // Confirm delete dialog
  const [confirmDelete, setConfirmDelete] = useState<{
    title: string;
    description: string;
    onConfirm: () => Promise<void>;
  } | null>(null);

  // Zoom image modal for inspection
  const [zoomImageUrl, setZoomImageUrl] = useState<string | null>(null);

  // Real projects state
  const [editingRealProject, setEditingRealProject] = useState<RealProjectFormState | null>(null);
  const [newFeatureInput, setNewFeatureInput] = useState('');
  const [newTechInput, setNewTechInput] = useState('');
  const [previewRealProject, setPreviewRealProject] = useState<RealProjectFormState | null>(null);

  // Quotes state
  const [quoteSearch, setQuoteSearch] = useState('');
  const [quoteStatusFilter, setQuoteStatusFilter] = useState<string>('todos');
  const [selectedQuote, setSelectedQuote] = useState<QuoteRequest | null>(null);
  const [quoteNotesDraft, setQuoteNotesDraft] = useState('');
  const [quoteStatusDraft, setQuoteStatusDraft] = useState<QuoteStatus>('novo');

  // Contact messages state
  const [msgFilter, setMsgFilter] = useState<string>('ativos');
  const [selectedMsg, setSelectedMsg] = useState<ContactMessage | null>(null);
  const [msgStatusDraft, setMsgStatusDraft] = useState<ContactMessageStatus>('lida');
  const [msgNotesDraft, setMsgNotesDraft] = useState('');
  const [msgArchivedDraft, setMsgArchivedDraft] = useState(false);

  // Client, Demo & Service editors
  const [editingClient, setEditingClient] = useState<Partial<ClientRecord> | null>(null);
  const [editingDemoProject, setEditingDemoProject] = useState<Partial<PortfolioProject> | null>(null);
  const [editingService, setEditingService] = useState<Partial<ServiceItem> | null>(null);

  const loadAllAdminData = useCallback(async () => {
    setLoading(true);
    try {
      await seedInitialCatalogIfEmpty();
      const [rpData, qData, cmData, cData, pData, sData, cfgData] = await Promise.all([
        adminFetchRealProjects(),
        adminFetchQuotes(),
        adminFetchContactMessages(),
        adminFetchClients(),
        fetchPublicPortfolio(),
        fetchPublicServices(),
        fetchCompanySettings(),
      ]);
      setRealProjects(rpData);
      setQuotes(qData);
      setContactMessages(cmData);
      setClients(cData);
      setPortfolio(pData);
      setServices(sData);
      setSettings(cfgData);
      onPublicDataUpdated();
    } catch (err) {
      console.error(err);
      setFeedback('Erro ao carregar registros administrativos do Firestore.');
    } finally {
      setLoading(false);
    }
  }, [onPublicDataUpdated]);

  useEffect(() => {
    void loadAllAdminData();
  }, [loadAllAdminData]);

  const showToast = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 4000);
  };

  // Real statistics computed strictly from Firestore
  const stats = useMemo(() => {
    const publishedRealProjects = realProjects.filter((p) => p.status === 'publicado').length;
    const newQuotes = quotes.filter((q) => q.status === 'novo').length;
    const unreadMessages = contactMessages.filter(
      (m) => !m.archived && m.status === 'nao_lida'
    ).length;

    const byType: Record<string, number> = {};
    for (const q of quotes) {
      byType[q.siteType] = (byType[q.siteType] || 0) + 1;
    }

    return {
      publishedRealProjects,
      totalRealProjects: realProjects.length,
      newQuotes,
      totalQuotes: quotes.length,
      unreadMessages,
      activeClients: clients.filter((c) => c.status !== 'arquivado').length,
      activeServicesCount: services.filter((s) => s.active).length,
      demosCount: portfolio.length,
      byType: Object.entries(byType).sort((a, b) => b[1] - a[1]),
    };
  }, [realProjects, quotes, contactMessages, clients, services, portfolio]);

  // --- Real Projects Actions ---
  const openNewRealProjectForm = () => {
    setNewFeatureInput('');
    setNewTechInput('');
    setEditingRealProject({
      title: '',
      clientName: '',
      authorizeClientName: false,
      category: REAL_PROJECT_CATEGORIES[0],
      summary: '',
      fullDescription: '',
      liveUrl: '',
      coverImage: '',
      coverAlt: '',
      gallery: [],
      features: [],
      technologies: [],
      completionDate: '',
      order: realProjects.length + 1,
      featured: true,
      status: 'rascunho',
    });
  };

  const openEditRealProjectForm = (p: RealProject) => {
    setNewFeatureInput('');
    setNewTechInput('');
    const gallery: GalleryItemDraft[] = (p.galleryUrls || []).map((url, idx) => ({
      url,
      alt: (p.galleryAlts && p.galleryAlts[idx]) || '',
    }));
    if (gallery.length === 0 && p.coverImage) {
      gallery.push({ url: p.coverImage, alt: p.coverAlt || '' });
    }
    setEditingRealProject({
      id: p.id,
      title: p.title,
      clientName: p.clientName || '',
      authorizeClientName: Boolean(p.authorizeClientName),
      category: p.category || REAL_PROJECT_CATEGORIES[0],
      summary: p.summary || '',
      fullDescription: p.fullDescription || '',
      liveUrl: p.liveUrl || '',
      coverImage: p.coverImage || '',
      coverAlt: p.coverAlt || '',
      gallery,
      features: [...(p.features || [])],
      technologies: [...(p.technologies || [])],
      completionDate: p.completionDate || '',
      order: Number(p.order) || 1,
      featured: Boolean(p.featured),
      status: p.status || 'rascunho',
    });
  };

  const handleSaveRealProject = async () => {
    if (!editingRealProject) return;
    if (!editingRealProject.title.trim() || !editingRealProject.summary.trim()) {
      showToast('Informe ao menos o título e o resumo do projeto.');
      return;
    }

    const coverUrl = editingRealProject.coverImage || editingRealProject.gallery[0]?.url || '';
    const coverAltText = editingRealProject.coverAlt || editingRealProject.gallery[0]?.alt || '';

    setSaving(true);
    try {
      await adminSaveRealProject(
        {
          title: editingRealProject.title,
          clientName: editingRealProject.clientName,
          authorizeClientName: editingRealProject.authorizeClientName,
          category: editingRealProject.category,
          summary: editingRealProject.summary,
          fullDescription: editingRealProject.fullDescription || editingRealProject.summary,
          liveUrl: editingRealProject.liveUrl,
          coverImage: coverUrl,
          coverAlt: coverAltText,
          galleryUrls: editingRealProject.gallery.map((g) => g.url),
          galleryAlts: editingRealProject.gallery.map((g) => g.alt),
          features: editingRealProject.features,
          technologies: editingRealProject.technologies,
          completionDate: editingRealProject.completionDate,
          order: editingRealProject.order,
          featured: editingRealProject.featured,
          status: editingRealProject.status,
        },
        editingRealProject.id
      );
      setEditingRealProject(null);
      await loadAllAdminData();
      showToast(
        editingRealProject.status === 'publicado'
          ? 'Projeto publicado com sucesso no site!'
          : 'Rascunho do projeto salvo com segurança.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleRealProjectStatus = async (p: RealProject) => {
    const nextStatus: RealProjectStatus = p.status === 'publicado' ? 'rascunho' : 'publicado';
    setSaving(true);
    try {
      await adminSaveRealProject({ ...p, status: nextStatus }, p.id);
      await loadAllAdminData();
      showToast(
        nextStatus === 'publicado'
          ? `"${p.title}" publicado na vitrine pública.`
          : `"${p.title}" movido para rascunho.`
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleRealProjectFeatured = async (p: RealProject) => {
    setSaving(true);
    try {
      await adminSaveRealProject({ ...p, featured: !p.featured }, p.id);
      await loadAllAdminData();
      showToast(!p.featured ? 'Projeto marcado como destaque na Home.' : 'Destaque removido.');
    } finally {
      setSaving(false);
    }
  };

  const handleSwapRealProjectOrder = async (index: number, delta: -1 | 1) => {
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= realProjects.length) return;
    const a = realProjects[index];
    const b = realProjects[targetIdx];
    const orderA = b.order ?? targetIdx + 1;
    const orderB = a.order ?? index + 1;
    setSaving(true);
    try {
      await Promise.all([
        adminSaveRealProject({ ...a, order: orderA === orderB ? targetIdx + 1 : orderA }, a.id),
        adminSaveRealProject({ ...b, order: orderA === orderB ? index + 1 : orderB }, b.id),
      ]);
      await loadAllAdminData();
    } finally {
      setSaving(false);
    }
  };


  // --- Quotes Actions ---
  const filteredQuotes = useMemo(() => {
    return quotes.filter((q) => {
      const matchesStatus =
        quoteStatusFilter === 'todos' ? q.status !== 'arquivado' : q.status === quoteStatusFilter;
      const needle = quoteSearch.trim().toLowerCase();
      const matchesSearch =
        !needle ||
        q.name.toLowerCase().includes(needle) ||
        q.company.toLowerCase().includes(needle) ||
        q.siteType.toLowerCase().includes(needle) ||
        q.email.toLowerCase().includes(needle);
      return matchesStatus && matchesSearch;
    });
  }, [quotes, quoteSearch, quoteStatusFilter]);

  const handleSaveQuoteUpdate = async () => {
    if (!selectedQuote) return;
    setSaving(true);
    try {
      await adminUpdateQuote(selectedQuote.id, quoteStatusDraft, quoteNotesDraft);
      setQuotes((prev) =>
        prev.map((q) =>
          q.id === selectedQuote.id
            ? { ...q, status: quoteStatusDraft, adminNotes: quoteNotesDraft }
            : q
        )
      );
      setSelectedQuote((prev) =>
        prev ? { ...prev, status: quoteStatusDraft, adminNotes: quoteNotesDraft } : null
      );
      showToast('Solicitação atualizada com sucesso.');
    } finally {
      setSaving(false);
    }
  };

  const handleConvertQuoteToClient = async (q: QuoteRequest) => {
    setSaving(true);
    try {
      await adminSaveClient({
        name: q.name,
        company: q.company,
        email: q.email,
        whatsapp: q.whatsapp,
        projectTitle: q.siteType,
        status: 'ativo',
        notes: q.projectGoal,
        sourceQuoteId: q.id,
      });
      await loadAllAdminData();
      showToast(`${q.name} adicionado à lista de clientes.`);
    } finally {
      setSaving(false);
    }
  };

  // --- Contact Messages Actions ---
  const filteredMessages = useMemo(() => {
    return contactMessages.filter((m) => {
      if (msgFilter === 'arquivadas') return m.archived;
      if (msgFilter === 'ativos') return !m.archived;
      return !m.archived && m.status === msgFilter;
    });
  }, [contactMessages, msgFilter]);

  const handleSaveContactMsg = async (overrideStatus?: ContactMessageStatus, overrideArchived?: boolean) => {
    if (!selectedMsg) return;
    const nextStatus = overrideStatus ?? msgStatusDraft;
    const nextArchived = overrideArchived ?? msgArchivedDraft;
    setSaving(true);
    try {
      await adminUpdateContactMessage(selectedMsg.id, {
        status: nextStatus,
        archived: nextArchived,
        adminNotes: msgNotesDraft,
      });
      setMsgStatusDraft(nextStatus);
      setMsgArchivedDraft(nextArchived);
      await loadAllAdminData();
      setSelectedMsg((prev) =>
        prev
          ? { ...prev, status: nextStatus, archived: nextArchived, adminNotes: msgNotesDraft }
          : null
      );
      showToast('Mensagem atualizada.');
    } finally {
      setSaving(false);
    }
  };

  // --- Clients, Demos, Services, Settings ---
  const handleSaveClientForm = async () => {
    if (!editingClient?.name || !editingClient?.email || !editingClient?.whatsapp) {
      showToast('Preencha nome, e-mail e WhatsApp do cliente.');
      return;
    }
    setSaving(true);
    try {
      await adminSaveClient(
        {
          name: editingClient.name,
          company: editingClient.company || '',
          email: editingClient.email,
          whatsapp: editingClient.whatsapp,
          projectTitle: editingClient.projectTitle || '',
          status: (editingClient.status as ClientStatus) || 'ativo',
          notes: editingClient.notes || '',
          sourceQuoteId: editingClient.sourceQuoteId || '',
        },
        editingClient.id
      );
      setEditingClient(null);
      await loadAllAdminData();
      showToast('Cliente salvo com sucesso.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveDemoProjectForm = async () => {
    if (!editingDemoProject?.title || !editingDemoProject?.category || !editingDemoProject?.description) {
      showToast('Preencha título, categoria e descrição.');
      return;
    }
    setSaving(true);
    try {
      await adminSavePortfolioProject(
        {
          title: editingDemoProject.title,
          category: editingDemoProject.category,
          description: editingDemoProject.description,
          isDemo: editingDemoProject.isDemo !== false,
          demoType: editingDemoProject.demoType || 'external',
          liveUrl: editingDemoProject.liveUrl || '',
          imageKey: editingDemoProject.imageKey || GENERATED_IMAGES.corporateWeb,
          technologies: editingDemoProject.technologies || ['Web Moderna'],
          featured: Boolean(editingDemoProject.featured),
        },
        editingDemoProject.id
      );
      setEditingDemoProject(null);
      await loadAllAdminData();
      showToast('Demonstração salva.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveServiceForm = async () => {
    if (!editingService?.title || !editingService?.category || !editingService?.description) {
      showToast('Preencha título, categoria e descrição do serviço.');
      return;
    }
    setSaving(true);
    try {
      await adminSaveService(
        {
          title: editingService.title,
          category: editingService.category,
          description: editingService.description,
          highlights: editingService.highlights || [],
          imageKey: editingService.imageKey || GENERATED_IMAGES.corporateWeb,
          order: Number(editingService.order) || services.length + 1,
          active: editingService.active !== false,
        },
        editingService.id
      );
      setEditingService(null);
      await loadAllAdminData();
      showToast('Serviço salvo no catálogo.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSettings = async () => {
    if (!settings) return;
    setSaving(true);
    try {
      await adminSaveCompanySettings(settings);
      onPublicDataUpdated();
      showToast('Configurações salvas e aplicadas ao site.');
    } finally {
      setSaving(false);
    }
  };

  const sidebarGroups: {
    groupLabel: string;
    items: { id: AdminTab; label: string; icon: typeof BarChart3; badge?: number }[];
  }[] = [
    {
      groupLabel: 'Gestão Principal',
      items: [
        { id: 'overview', label: 'Visão geral', icon: BarChart3 },
        { id: 'cms_editor', label: 'Atualizar site', icon: Paintbrush },
        {
          id: 'real_projects',
          label: 'Projetos realizados',
          icon: FolderKanban,
          badge: stats.publishedRealProjects,
        },
        {
          id: 'quotes',
          label: 'Solicitações de orçamento',
          icon: FileText,
          badge: stats.newQuotes || undefined,
        },
        {
          id: 'contact_messages',
          label: 'Mensagens de contato',
          icon: MessageSquare,
          badge: stats.unreadMessages || undefined,
        },
        { id: 'contact_settings', label: 'Configurações de contato', icon: Phone },
        { id: 'general_settings', label: 'Configurações gerais', icon: Settings },
      ],
    },
    {
      groupLabel: 'CRM & Catálogo Base',
      items: [
        { id: 'clients', label: 'Clientes (CRM)', icon: Users },
        { id: 'catalog', label: 'Serviços & Demos', icon: Briefcase },
      ],
    },
  ];

  const tabTitles: Record<AdminTab, string> = {
    overview: 'Visão geral da plataforma',
    cms_editor: 'Atualizar site da Nexo Futuro',
    real_projects: 'Projetos realizados (Portfólio oficial)',
    quotes: 'Solicitações de orçamento',
    contact_messages: 'Mensagens recebidas pelo Contato',
    contact_settings: 'Configurações de contato público',
    general_settings: 'Configurações gerais e institucionais',
    clients: 'Clientes cadastrados (CRM)',
    catalog: 'Serviços e Demonstrações da Home',
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#080808] text-white lg:flex-row">
      {/* Sidebar */}
      <aside className="flex w-full flex-col border-b border-white/10 bg-[#101012] lg:w-72 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <OfficialLogo alwaysDarkSurface imgClassName="h-10" />
          <span className="rounded-md bg-[#FF6900]/15 px-2 py-0.5 text-[11px] font-semibold text-[#FF6900]">
            Admin
          </span>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto p-3.5">
          {sidebarGroups.map((group) => (
            <div key={group.groupLabel}>
              <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                {group.groupLabel}
              </p>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTab(item.id)}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-medium transition-colors ${
                        active
                          ? 'bg-[#FF6900] text-white'
                          : 'text-neutral-300 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {typeof item.badge === 'number' && (
                        <span
                          className={`shrink-0 rounded-md px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold ${
                            active
                              ? 'bg-black/25 text-white'
                              : 'bg-white/10 text-[#FF6900]'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/10 p-4 text-xs">
          <p className="truncate text-neutral-400">{adminEmail}</p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={onBackToSite}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-[#080808] py-2 text-neutral-200 hover:border-[#FF6900]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Ver site</span>
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-[#080808] px-3 py-2 text-neutral-300 hover:border-red-500/50 hover:text-red-300"
              title="Sair"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-5 sm:p-8">
        <div className={tab === 'cms_editor' ? 'mx-auto max-w-[1440px]' : 'mx-auto max-w-6xl'}>
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <h1 className="font-display text-2xl font-bold text-white">{tabTitles[tab]}</h1>
              <p className="mt-1 text-xs text-neutral-400">
                Gerenciamento seguro em tempo real · Nexo Futuro 4.0
              </p>
            </div>

            <button
              type="button"
              onClick={() => void loadAllAdminData()}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#181818] px-4 py-2 text-xs font-semibold text-white hover:border-[#FF6900]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Atualizar dados</span>
            </button>
          </div>

          {feedback && (
            <div className="mt-5 flex items-center gap-2 rounded-xl border border-[#FF6900]/40 bg-[#FF6900]/15 px-4 py-3 text-sm text-white">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#FF6900]" />
              <span>{feedback}</span>
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-24 text-neutral-400">
              <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#FF6900]" />
              <span>Carregando dados administrativos...</span>
            </div>
          ) : (
            <div className="mt-6">
              {/* 1. OVERVIEW */}
              {tab === 'overview' && (
                <div className="space-y-8">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {[
                      {
                        label: 'Projetos realizados publicados',
                        value: stats.publishedRealProjects,
                        sub: `${stats.totalRealProjects} cadastrados no total`,
                        targetTab: 'real_projects' as AdminTab,
                      },
                      {
                        label: 'Orçamentos recebidos',
                        value: stats.newQuotes,
                        sub: `${stats.totalQuotes} solicitações registradas`,
                        targetTab: 'quotes' as AdminTab,
                      },
                      {
                        label: 'Mensagens não lidas',
                        value: stats.unreadMessages,
                        sub: `${contactMessages.length} mensagens recebidas`,
                        targetTab: 'contact_messages' as AdminTab,
                      },
                      {
                        label: 'Clientes ativos',
                        value: stats.activeClients,
                        sub: `${stats.activeServicesCount} serviços visíveis no site`,
                        targetTab: 'clients' as AdminTab,
                      },
                    ].map((card) => (
                      <button
                        key={card.label}
                        type="button"
                        onClick={() => setTab(card.targetTab)}
                        className="rounded-2xl border border-white/10 bg-[#181818] p-5 text-left transition-colors hover:border-[#FF6900]/60"
                      >
                        <p className="text-xs text-neutral-400">{card.label}</p>
                        <p className="font-mono-tabular mt-2 text-3xl font-bold text-white">
                          {card.value}
                        </p>
                        <p className="mt-1.5 text-[11px] text-[#FF6900]">{card.sub}</p>
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <div className="rounded-2xl border border-white/10 bg-[#181818] p-6">
                      <h2 className="font-display text-base font-semibold text-white">
                        Ações rápidas
                      </h2>
                      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <button
                          type="button"
                          onClick={() => setTab('cms_editor')}
                          className="flex items-center gap-2 rounded-xl bg-[#FF6900] px-4 py-3 text-xs font-semibold text-white hover:bg-[#e55e00]"
                        >
                          <Paintbrush className="h-4 w-4" />
                          <span>Atualizar site (Editor Visual)</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setTab('real_projects');
                            openNewRealProjectForm();
                          }}
                          className="flex items-center gap-2 rounded-xl border border-white/15 bg-[#0e0e10] px-4 py-3 text-xs font-semibold text-white hover:border-[#FF6900]"
                        >
                          <Plus className="h-4 w-4 text-[#FF6900]" />
                          <span>Novo projeto realizado</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setTab('contact_messages')}
                          className="flex items-center gap-2 rounded-xl border border-white/15 bg-[#0e0e10] px-4 py-3 text-xs font-semibold text-white hover:border-[#FF6900]"
                        >
                          <MessageSquare className="h-4 w-4 text-[#FF6900]" />
                          <span>Mensagens ({stats.unreadMessages} novas)</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setTab('contact_settings')}
                          className="flex items-center gap-2 rounded-xl border border-white/15 bg-[#0e0e10] px-4 py-3 text-xs font-semibold text-white hover:border-[#FF6900]"
                        >
                          <Phone className="h-4 w-4 text-[#FF6900]" />
                          <span>Editar canais de contato</span>
                        </button>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-[#181818] p-6">
                      <h2 className="font-display text-base font-semibold text-white">
                        Demanda de Orçamentos por Categoria
                      </h2>
                      {stats.byType.length === 0 ? (
                        <p className="mt-4 text-sm text-neutral-400">
                          Nenhum orçamento registrado até o momento.
                        </p>
                      ) : (
                        <div className="mt-4 space-y-3">
                          {stats.byType.map(([type, count]) => (
                            <div key={type} className="flex items-center justify-between text-sm">
                              <span className="text-neutral-200">{type}</span>
                              <span className="font-mono-tabular font-semibold text-[#FF6900]">
                                {count}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* 2. REAL PROJECTS */}
              {tab === 'real_projects' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap gap-3 text-xs text-neutral-300">
                      <span className="rounded-xl border border-white/10 bg-[#181818] px-3 py-1.5">
                        Publicados:{' '}
                        <strong className="text-emerald-400">{stats.publishedRealProjects}</strong>
                      </span>
                      <span className="rounded-xl border border-white/10 bg-[#181818] px-3 py-1.5">
                        Rascunhos:{' '}
                        <strong className="text-amber-400">
                          {stats.totalRealProjects - stats.publishedRealProjects}
                        </strong>
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={openNewRealProjectForm}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#FF6900] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#e55e00]"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Novo projeto</span>
                    </button>
                  </div>

                  {/* Create/Edit Real Project Form */}
                  {editingRealProject && (
                    <div className="space-y-5 rounded-2xl border border-[#FF6900]/45 bg-[#181818] p-6">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                        <h2 className="font-display text-lg font-bold text-white">
                          {editingRealProject.id ? 'Editar Projeto Realizado' : 'Cadastrar Novo Projeto'}
                        </h2>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setPreviewRealProject(editingRealProject)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#0e0e10] px-3.5 py-2 text-xs font-semibold text-white hover:border-[#FF6900]"
                          >
                            <Eye className="h-3.5 w-3.5 text-[#FF6900]" />
                            <span>Pré-visualizar</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingRealProject(null)}
                            className="rounded-lg p-1.5 text-neutral-400 hover:text-white"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <div className="sm:col-span-2">
                          <label className="mb-1 block text-xs text-neutral-400">
                            Nome do projeto *
                          </label>
                          <input
                            type="text"
                            value={editingRealProject.title}
                            onChange={(e) =>
                              setEditingRealProject({ ...editingRealProject, title: e.target.value })
                            }
                            placeholder="Ex.: Portal Clínica Horizonte"
                            className="w-full rounded-xl border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#FF6900] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs text-neutral-400">Categoria *</label>
                          <select
                            value={editingRealProject.category}
                            onChange={(e) =>
                              setEditingRealProject({
                                ...editingRealProject,
                                category: e.target.value,
                              })
                            }
                            className="w-full rounded-xl border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#FF6900] focus:outline-none"
                          >
                            {REAL_PROJECT_CATEGORIES.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="mb-1 block text-xs text-neutral-400">
                            Cliente (opcional)
                          </label>
                          <input
                            type="text"
                            value={editingRealProject.clientName}
                            onChange={(e) =>
                              setEditingRealProject({
                                ...editingRealProject,
                                clientName: e.target.value,
                              })
                            }
                            placeholder="Nome da empresa ou pessoa"
                            className="w-full rounded-xl border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#FF6900] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs text-neutral-400">
                            Data de conclusão
                          </label>
                          <input
                            type="text"
                            value={editingRealProject.completionDate}
                            onChange={(e) =>
                              setEditingRealProject({
                                ...editingRealProject,
                                completionDate: e.target.value,
                              })
                            }
                            placeholder="Ex.: Março de 2026"
                            className="w-full rounded-xl border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#FF6900] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs text-neutral-400">
                            Link do site publicado (opcional)
                          </label>
                          <input
                            type="url"
                            value={editingRealProject.liveUrl}
                            onChange={(e) =>
                              setEditingRealProject({
                                ...editingRealProject,
                                liveUrl: e.target.value,
                              })
                            }
                            placeholder="https://projeto.com.br"
                            className="w-full rounded-xl border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#FF6900] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs text-neutral-400">
                          Descrição curta (exibida nos cards) *
                        </label>
                        <textarea
                          rows={2}
                          value={editingRealProject.summary}
                          onChange={(e) =>
                            setEditingRealProject({
                              ...editingRealProject,
                              summary: e.target.value,
                            })
                          }
                          placeholder="Resumo claro do objetivo e impacto do projeto..."
                          className="w-full rounded-xl border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#FF6900] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-xs text-neutral-400">
                          Descrição completa (página de detalhes do projeto)
                        </label>
                        <textarea
                          rows={4}
                          value={editingRealProject.fullDescription}
                          onChange={(e) =>
                            setEditingRealProject({
                              ...editingRealProject,
                              fullDescription: e.target.value,
                            })
                          }
                          placeholder="Explique a necessidade do cliente, arquitetura criada e resultados obtidos..."
                          className="w-full rounded-xl border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#FF6900] focus:outline-none"
                        />
                      </div>

                      {/* Persistent ImageUploader */}
                      <ImageUploader
                        projectId={editingRealProject.id}
                        published={editingRealProject.status === 'publicado'}
                        coverImage={editingRealProject.coverImage}
                        coverAlt={editingRealProject.coverAlt}
                        gallery={editingRealProject.gallery}
                        onChange={({ coverImage, coverAlt, gallery }) =>
                          setEditingRealProject((prev) =>
                            prev ? { ...prev, coverImage, coverAlt, gallery } : null
                          )
                        }
                      />

                      {/* Features & Technologies Tag Editors */}
                      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                        <div className="space-y-2.5 rounded-2xl border border-white/10 bg-[#101012] p-4">
                          <label className="block text-xs font-semibold text-neutral-300">
                            Funcionalidades implementadas
                          </label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={newFeatureInput}
                              onChange={(e) => setNewFeatureInput(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  const v = newFeatureInput.trim();
                                  if (v) {
                                    setEditingRealProject({
                                      ...editingRealProject,
                                      features: [...editingRealProject.features, v],
                                    });
                                    setNewFeatureInput('');
                                  }
                                }
                              }}
                              placeholder="Ex.: Agendamento online"
                              className="flex-1 rounded-xl border border-white/15 bg-[#080808] px-3 py-2 text-xs text-white"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const v = newFeatureInput.trim();
                                if (!v) return;
                                setEditingRealProject({
                                  ...editingRealProject,
                                  features: [...editingRealProject.features, v],
                                });
                                setNewFeatureInput('');
                              }}
                              className="rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-[#FF6900]"
                            >
                              Adicionar
                            </button>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {editingRealProject.features.map((feat, idx) => (
                              <span
                                key={`${feat}-${idx}`}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#181818] px-2.5 py-1 text-xs text-neutral-200"
                              >
                                {feat}
                                <button
                                  type="button"
                                  onClick={() =>
                                    setEditingRealProject({
                                      ...editingRealProject,
                                      features: editingRealProject.features.filter(
                                        (_, i) => i !== idx
                                      ),
                                    })
                                  }
                                  className="text-neutral-400 hover:text-red-400"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-2.5 rounded-2xl border border-white/10 bg-[#101012] p-4">
                          <label className="block text-xs font-semibold text-neutral-300">
                            Tecnologias utilizadas
                          </label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={newTechInput}
                              onChange={(e) => setNewTechInput(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  const v = newTechInput.trim();
                                  if (v) {
                                    setEditingRealProject({
                                      ...editingRealProject,
                                      technologies: [...editingRealProject.technologies, v],
                                    });
                                    setNewTechInput('');
                                  }
                                }
                              }}
                              placeholder="Ex.: React, TypeScript, Firebase"
                              className="flex-1 rounded-xl border border-white/15 bg-[#080808] px-3 py-2 text-xs text-white"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const v = newTechInput.trim();
                                if (!v) return;
                                setEditingRealProject({
                                  ...editingRealProject,
                                  technologies: [...editingRealProject.technologies, v],
                                });
                                setNewTechInput('');
                              }}
                              className="rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-[#FF6900]"
                            >
                              Adicionar
                            </button>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {editingRealProject.technologies.map((tech, idx) => (
                              <span
                                key={`${tech}-${idx}`}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#181818] px-2.5 py-1 text-xs text-neutral-200"
                              >
                                {tech}
                                <button
                                  type="button"
                                  onClick={() =>
                                    setEditingRealProject({
                                      ...editingRealProject,
                                      technologies: editingRealProject.technologies.filter(
                                        (_, i) => i !== idx
                                      ),
                                    })
                                  }
                                  className="text-neutral-400 hover:text-red-400"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Publication, Visibility & Client Authorization */}
                      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-white/10 bg-[#101012] p-4 sm:grid-cols-3">
                        <div>
                          <label className="mb-1 block text-xs text-neutral-400">
                            Status de publicação
                          </label>
                          <select
                            value={editingRealProject.status}
                            onChange={(e) =>
                              setEditingRealProject({
                                ...editingRealProject,
                                status: e.target.value as RealProjectStatus,
                              })
                            }
                            className="w-full rounded-xl border border-white/15 bg-[#080808] px-3 py-2 text-xs text-white"
                          >
                            <option value="rascunho">Rascunho (oculto no site)</option>
                            <option value="publicado">Publicado (visível no site)</option>
                          </select>
                        </div>

                        <div>
                          <label className="mb-1 block text-xs text-neutral-400">
                            Ordem de exibição
                          </label>
                          <input
                            type="number"
                            min={1}
                            value={editingRealProject.order}
                            onChange={(e) =>
                              setEditingRealProject({
                                ...editingRealProject,
                                order: Number(e.target.value) || 1,
                              })
                            }
                            className="w-full rounded-xl border border-white/15 bg-[#080808] px-3 py-2 text-xs text-white"
                          />
                        </div>

                        <div className="flex flex-col justify-center gap-2 text-xs text-neutral-300">
                          <label className="inline-flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={editingRealProject.featured}
                              onChange={(e) =>
                                setEditingRealProject({
                                  ...editingRealProject,
                                  featured: e.target.checked,
                                })
                              }
                            />
                            <span>Destacar na página inicial</span>
                          </label>
                          <label className="inline-flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={editingRealProject.authorizeClientName}
                              onChange={(e) =>
                                setEditingRealProject({
                                  ...editingRealProject,
                                  authorizeClientName: e.target.checked,
                                })
                              }
                            />
                            <span>Autorizo exibir nome do cliente</span>
                          </label>
                        </div>
                      </div>

                      <div className="flex flex-wrap justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setEditingRealProject(null)}
                          className="rounded-xl border border-white/15 px-4 py-2.5 text-xs text-neutral-300"
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => void handleSaveRealProject()}
                          className="inline-flex items-center gap-2 rounded-xl bg-[#FF6900] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#e55e00]"
                        >
                          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                          <span>Salvar projeto</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Real Projects List */}
                  {realProjects.length === 0 ? (
                    <div className="rounded-2xl border border-white/10 bg-[#181818] p-10 text-center text-sm text-neutral-400">
                      Nenhum projeto real cadastrado ainda. Clique em <strong>+ Novo projeto</strong>{' '}
                      para publicar o primeiro case da Nexo Futuro.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {realProjects.map((proj, idx) => {
                        const safeLive = sanitizeHttpUrl(proj.liveUrl);
                        return (
                          <div
                            key={proj.id}
                            className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#181818] p-4 sm:flex-row sm:items-center"
                          >
                            <div className="flex items-center gap-4 min-w-0">
                              <div className="h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#0d0d10]">
                                {proj.coverImage ? (
                                  <ResolvedImage
                                    src={proj.coverImage}
                                    alt={proj.coverAlt || proj.title}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <div className="flex h-full w-full items-center justify-center text-neutral-600">
                                    <Globe className="h-5 w-5" />
                                  </div>
                                )}
                              </div>

                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                                  <span
                                    className={`rounded-md px-2 py-0.5 font-semibold ${
                                      proj.status === 'publicado'
                                        ? 'bg-emerald-500/15 text-emerald-400'
                                        : 'bg-amber-500/15 text-amber-400'
                                    }`}
                                  >
                                    {proj.status === 'publicado' ? 'Publicado' : 'Rascunho'}
                                  </span>
                                  {proj.featured && (
                                    <span className="inline-flex items-center gap-1 rounded-md bg-[#FF6900]/15 px-2 py-0.5 font-semibold text-[#FF6900]">
                                      <Star className="h-3 w-3 fill-current" />
                                      Destaque Home
                                    </span>
                                  )}
                                  <span className="text-neutral-400">{proj.category}</span>
                                </div>
                                <h3 className="font-display mt-1 truncate text-base font-bold text-white">
                                  {proj.title}
                                </h3>
                                <p className="mt-0.5 line-clamp-1 text-xs text-neutral-400">
                                  {proj.summary}
                                </p>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5 shrink-0 text-xs">
                              <button
                                type="button"
                                disabled={idx === 0 || saving}
                                onClick={() => void handleSwapRealProjectOrder(idx, -1)}
                                className="rounded-lg border border-white/10 p-2 text-neutral-300 hover:border-[#FF6900] disabled:opacity-30"
                                title="Mover para cima"
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === realProjects.length - 1 || saving}
                                onClick={() => void handleSwapRealProjectOrder(idx, 1)}
                                className="rounded-lg border border-white/10 p-2 text-neutral-300 hover:border-[#FF6900] disabled:opacity-30"
                                title="Mover para baixo"
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={saving}
                                onClick={() => void handleToggleRealProjectFeatured(proj)}
                                className={`rounded-lg border px-2.5 py-1.5 ${
                                  proj.featured
                                    ? 'border-[#FF6900]/50 text-[#FF6900]'
                                    : 'border-white/10 text-neutral-400 hover:text-white'
                                }`}
                                title="Alternar destaque na Home"
                              >
                                <Star className={`h-3.5 w-3.5 ${proj.featured ? 'fill-current' : ''}`} />
                              </button>
                              <button
                                type="button"
                                disabled={saving}
                                onClick={() => void handleToggleRealProjectStatus(proj)}
                                className="rounded-lg border border-white/15 bg-[#0e0e10] px-3 py-1.5 font-medium text-white hover:border-[#FF6900]"
                              >
                                {proj.status === 'publicado' ? 'Despublicar' : 'Publicar'}
                              </button>
                              {safeLive && (
                                <a
                                  href={safeLive}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="rounded-lg border border-white/10 p-2 text-neutral-300 hover:border-[#FF6900] hover:text-[#FF6900]"
                                  title="Abrir URL publicada"
                                >
                                  <ExternalLink className="h-3.5 w-3.5" />
                                </a>
                              )}
                              <button
                                type="button"
                                onClick={() => openEditRealProjectForm(proj)}
                                className="rounded-lg border border-white/15 bg-[#0e0e10] px-3 py-1.5 text-neutral-200 hover:border-[#FF6900]"
                              >
                                Editar
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmDelete({
                                    title: `Excluir "${proj.title}"?`,
                                    description:
                                      'Este projeto será removido permanentemente do portfólio administrativo e público.',
                                    onConfirm: async () => {
                                      await adminDeleteRealProject(proj.id);
                                      await loadAllAdminData();
                                      showToast('Projeto excluído.');
                                    },
                                  })
                                }
                                className="rounded-lg border border-red-500/30 p-2 text-red-400 hover:bg-red-500/15"
                                title="Excluir projeto"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* 2. VISUAL SITE CMS EDITOR */}
              {tab === 'cms_editor' && (
                <AdminCmsEditor
                  adminEmail={adminEmail}
                  onPublicDataUpdated={onPublicDataUpdated}
                />
              )}

              {/* 3. QUOTES */}
              {tab === 'quotes' && (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="space-y-4 lg:col-span-6">
                    <div className="flex flex-wrap gap-3">
                      <div className="relative min-w-[180px] flex-1">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                        <input
                          type="text"
                          value={quoteSearch}
                          onChange={(e) => setQuoteSearch(e.target.value)}
                          placeholder="Buscar por nome, empresa ou tipo..."
                          className="w-full rounded-xl border border-white/10 bg-[#181818] py-2.5 pl-9 pr-4 text-xs text-white focus:border-[#FF6900] focus:outline-none"
                        />
                      </div>
                      <select
                        value={quoteStatusFilter}
                        onChange={(e) => setQuoteStatusFilter(e.target.value)}
                        className="rounded-xl border border-white/10 bg-[#181818] px-3.5 py-2.5 text-xs text-white focus:border-[#FF6900] focus:outline-none"
                      >
                        <option value="todos">Ativos (sem arquivados)</option>
                        {Object.entries(QUOTE_STATUS_LABELS).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v}
                          </option>
                        ))}
                      </select>
                    </div>

                    {filteredQuotes.length === 0 ? (
                      <div className="rounded-2xl border border-white/10 bg-[#181818] p-8 text-center text-sm text-neutral-400">
                        Nenhuma solicitação encontrada para este filtro.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {filteredQuotes.map((q) => (
                          <button
                            key={q.id}
                            type="button"
                            onClick={() => {
                              setSelectedQuote(q);
                              setQuoteStatusDraft(q.status);
                              setQuoteNotesDraft(q.adminNotes || '');
                            }}
                            className={`w-full rounded-2xl border p-4 text-left transition-colors ${
                              selectedQuote?.id === q.id
                                ? 'border-[#FF6900] bg-[#1c1c20]'
                                : 'border-white/10 bg-[#181818] hover:border-white/25'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-3">
                              <span className="font-semibold text-white">
                                {q.name} {q.company ? `· ${q.company}` : ''}
                              </span>
                              <span className="text-xs font-medium text-[#FF6900]">
                                {QUOTE_STATUS_LABELS[q.status]}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-neutral-300">{q.siteType}</p>
                            <p className="mt-1 line-clamp-2 text-xs text-neutral-400">
                              {q.projectGoal}
                            </p>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-6">
                    {selectedQuote ? (
                      <div className="space-y-5 rounded-2xl border border-white/10 bg-[#181818] p-6">
                        <div className="flex items-start justify-between gap-2 border-b border-white/10 pb-4">
                          <div>
                            <h3 className="font-display text-lg font-bold text-white">
                              {selectedQuote.name}
                            </h3>
                            <p className="text-xs text-neutral-400">
                              {selectedQuote.email} · {selectedQuote.whatsapp}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedQuote(null)}
                            className="p-1 text-neutral-400 hover:text-white"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="flex flex-wrap gap-2 text-xs">
                          {toWhatsappLink(selectedQuote.whatsapp) && (
                            <a
                              href={toWhatsappLink(selectedQuote.whatsapp)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-1.5 font-semibold text-emerald-300 hover:bg-emerald-500/20"
                            >
                              <MessageCircle className="h-3.5 w-3.5" />
                              <span>WhatsApp</span>
                            </a>
                          )}
                          {selectedQuote.email && (
                            <a
                              href={`mailto:${selectedQuote.email}`}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#0e0e10] px-3 py-1.5 font-semibold text-neutral-200 hover:border-[#FF6900]"
                            >
                              <Mail className="h-3.5 w-3.5 text-[#FF6900]" />
                              <span>Enviar e-mail</span>
                            </a>
                          )}
                        </div>

                        <div className="space-y-2.5 text-xs">
                          <p>
                            <span className="text-neutral-400">Empresa:</span>{' '}
                            <span className="text-white">
                              {selectedQuote.company || 'Projeto pessoal'}
                            </span>
                          </p>
                          <p>
                            <span className="text-neutral-400">Tipo:</span>{' '}
                            <span className="text-[#FF6900]">{selectedQuote.siteType}</span>
                          </p>
                          <p>
                            <span className="text-neutral-400">Objetivo:</span>{' '}
                            <span className="text-white">{selectedQuote.projectGoal}</span>
                          </p>
                          <p>
                            <span className="text-neutral-400">Prazo:</span>{' '}
                            <span className="text-white">{selectedQuote.deadline}</span>
                          </p>
                          {selectedQuote.budgetRange && (
                            <p>
                              <span className="text-neutral-400">Orçamento informado:</span>{' '}
                              <span className="text-white">{selectedQuote.budgetRange}</span>
                            </p>
                          )}
                          <div>
                            <p className="text-neutral-400">Descrição:</p>
                            <p className="mt-1 whitespace-pre-wrap rounded-xl bg-[#080808] p-3 text-neutral-200">
                              {selectedQuote.description}
                            </p>
                          </div>
                          {selectedQuote.features?.length > 0 && (
                            <p>
                              <span className="text-neutral-400">Funcionalidades:</span>{' '}
                              <span className="text-neutral-200">
                                {selectedQuote.features.join(' · ')}
                              </span>
                            </p>
                          )}
                          {selectedQuote.referenceImages?.length > 0 && (
                            <div>
                              <p className="mb-2 text-neutral-400">Imagens de referência:</p>
                              <div className="flex flex-wrap gap-2">
                                {selectedQuote.referenceImages.map((img, i) => (
                                  <button
                                    key={i}
                                    type="button"
                                    onClick={() => setZoomImageUrl(img)}
                                    className="overflow-hidden rounded-lg border border-white/10 hover:border-[#FF6900]"
                                  >
                                    <img
                                      src={img}
                                      alt={`Ref ${i + 1}`}
                                      className="h-20 w-24 object-cover"
                                    />
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="space-y-3 border-t border-white/10 pt-4">
                          <div>
                            <label className="block text-xs text-neutral-400">Status</label>
                            <select
                              value={quoteStatusDraft}
                              onChange={(e) => setQuoteStatusDraft(e.target.value as QuoteStatus)}
                              className="mt-1 w-full rounded-xl border border-white/15 bg-[#080808] px-3 py-2 text-xs text-white"
                            >
                              {Object.entries(QUOTE_STATUS_LABELS).map(([k, v]) => (
                                <option key={k} value={k}>
                                  {v}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs text-neutral-400">
                              Anotações internas
                            </label>
                            <textarea
                              rows={3}
                              value={quoteNotesDraft}
                              onChange={(e) => setQuoteNotesDraft(e.target.value)}
                              className="mt-1 w-full rounded-xl border border-white/15 bg-[#080808] px-3 py-2 text-xs text-white"
                            />
                          </div>

                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => void handleSaveQuoteUpdate()}
                              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#FF6900] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#e55e00]"
                            >
                              <Save className="h-3.5 w-3.5" />
                              <span>Salvar</span>
                            </button>
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => void handleConvertQuoteToClient(selectedQuote)}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#080808] px-3.5 py-2.5 text-xs font-medium text-white hover:border-[#FF6900]"
                            >
                              <UserPlus className="h-3.5 w-3.5" />
                              <span>Virar Cliente</span>
                            </button>
                            <button
                              type="button"
                              disabled={saving}
                              onClick={async () => {
                                await adminUpdateQuote(
                                  selectedQuote.id,
                                  'arquivado',
                                  quoteNotesDraft
                                );
                                await loadAllAdminData();
                                setSelectedQuote(null);
                                showToast('Solicitação arquivada.');
                              }}
                              className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-[#080808] px-3 py-2.5 text-xs text-neutral-300 hover:text-white"
                              title="Arquivar"
                            >
                              <Archive className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() =>
                                setConfirmDelete({
                                  title: `Excluir orçamento de ${selectedQuote.name}?`,
                                  description: 'Esta solicitação será removida permanentemente.',
                                  onConfirm: async () => {
                                    await adminDeleteQuote(selectedQuote.id);
                                    setSelectedQuote(null);
                                    await loadAllAdminData();
                                    showToast('Solicitação excluída permanentemente.');
                                  },
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-xl border border-red-500/30 bg-[#080808] px-3 py-2.5 text-xs text-red-400 hover:bg-red-500/15"
                              title="Excluir"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-white/10 bg-[#181818] p-8 text-center text-xs text-neutral-400">
                        Selecione uma solicitação ao lado para visualizar todos os detalhes e
                        alterar o status.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 5. CONTACT MESSAGES */}
              {tab === 'contact_messages' && (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="space-y-4 lg:col-span-6">
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { id: 'ativos', label: 'Ativas' },
                        { id: 'nao_lida', label: 'Não lidas' },
                        { id: 'lida', label: 'Lidas' },
                        { id: 'respondida', label: 'Respondidas' },
                        { id: 'arquivadas', label: 'Arquivadas' },
                      ].map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setMsgFilter(f.id)}
                          className={`rounded-xl px-3.5 py-2 text-xs font-semibold ${
                            msgFilter === f.id
                              ? 'bg-[#FF6900] text-white'
                              : 'border border-white/10 bg-[#181818] text-neutral-300 hover:border-white/25'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>

                    {filteredMessages.length === 0 ? (
                      <div className="rounded-2xl border border-white/10 bg-[#181818] p-8 text-center text-xs text-neutral-400">
                        Nenhuma mensagem encontrada neste filtro.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {filteredMessages.map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => {
                              setSelectedMsg(m);
                              setMsgStatusDraft(m.status);
                              setMsgNotesDraft(m.adminNotes || '');
                              setMsgArchivedDraft(Boolean(m.archived));
                            }}
                            className={`w-full rounded-2xl border p-4 text-left transition-colors ${
                              selectedMsg?.id === m.id
                                ? 'border-[#FF6900] bg-[#1c1c20]'
                                : 'border-white/10 bg-[#181818] hover:border-white/25'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono-tabular text-[11px] text-neutral-400">
                                {m.protocol}
                              </span>
                              <span
                                className={`text-xs font-semibold ${
                                  m.status === 'nao_lida'
                                    ? 'text-[#FF6900]'
                                    : m.status === 'respondida'
                                      ? 'text-emerald-400'
                                      : 'text-neutral-400'
                                }`}
                              >
                                {CONTACT_STATUS_LABELS[m.status]}
                              </span>
                            </div>
                            <p className="mt-1 font-semibold text-white">{m.name}</p>
                            <p className="text-xs text-[#FF6900]">{m.subject}</p>
                            <p className="mt-1 line-clamp-2 text-xs text-neutral-400">
                              {m.message}
                            </p>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-6">
                    {selectedMsg ? (
                      <div className="space-y-5 rounded-2xl border border-white/10 bg-[#181818] p-6">
                        <div className="flex items-start justify-between gap-2 border-b border-white/10 pb-4">
                          <div>
                            <span className="font-mono-tabular text-xs font-semibold text-[#FF6900]">
                              {selectedMsg.protocol}
                            </span>
                            <h3 className="font-display mt-0.5 text-lg font-bold text-white">
                              {selectedMsg.name}
                            </h3>
                            <p className="text-xs text-neutral-300">{selectedMsg.subject}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedMsg(null)}
                            className="p-1 text-neutral-400 hover:text-white"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="flex flex-wrap gap-2 text-xs">
                          {toWhatsappLink(selectedMsg.whatsapp) && (
                            <a
                              href={toWhatsappLink(selectedMsg.whatsapp)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-1.5 font-semibold text-emerald-300"
                            >
                              <MessageCircle className="h-3.5 w-3.5" />
                              <span>WhatsApp: {selectedMsg.whatsapp}</span>
                            </a>
                          )}
                          {selectedMsg.email && (
                            <a
                              href={`mailto:${selectedMsg.email}`}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#0e0e10] px-3 py-1.5 font-semibold text-neutral-200 hover:border-[#FF6900]"
                            >
                              <Mail className="h-3.5 w-3.5 text-[#FF6900]" />
                              <span>{selectedMsg.email}</span>
                            </a>
                          )}
                        </div>

                        <div>
                          <p className="text-xs text-neutral-400">Mensagem recebida:</p>
                          <p className="mt-1 whitespace-pre-wrap rounded-xl bg-[#080808] p-4 text-sm leading-relaxed text-neutral-200">
                            {selectedMsg.message}
                          </p>
                        </div>

                        <div className="space-y-3 border-t border-white/10 pt-4">
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                              <label className="block text-xs text-neutral-400">Status</label>
                              <select
                                value={msgStatusDraft}
                                onChange={(e) =>
                                  setMsgStatusDraft(e.target.value as ContactMessageStatus)
                                }
                                className="mt-1 w-full rounded-xl border border-white/15 bg-[#080808] px-3 py-2 text-xs text-white"
                              >
                                {Object.entries(CONTACT_STATUS_LABELS).map(([k, v]) => (
                                  <option key={k} value={k}>
                                    {v}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div className="flex items-end pb-2">
                              <label className="inline-flex items-center gap-2 text-xs text-neutral-300">
                                <input
                                  type="checkbox"
                                  checked={msgArchivedDraft}
                                  onChange={(e) => setMsgArchivedDraft(e.target.checked)}
                                />
                                <span>Arquivar mensagem</span>
                              </label>
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs text-neutral-400">
                              Observações internas
                            </label>
                            <textarea
                              rows={3}
                              value={msgNotesDraft}
                              onChange={(e) => setMsgNotesDraft(e.target.value)}
                              className="mt-1 w-full rounded-xl border border-white/15 bg-[#080808] px-3 py-2 text-xs text-white"
                            />
                          </div>

                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => void handleSaveContactMsg()}
                              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#FF6900] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#e55e00]"
                            >
                              <Save className="h-3.5 w-3.5" />
                              <span>Salvar</span>
                            </button>
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => void handleSaveContactMsg('respondida')}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-semibold text-emerald-300"
                            >
                              <Check className="h-3.5 w-3.5" />
                              <span>Marcar respondida</span>
                            </button>
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() =>
                                setConfirmDelete({
                                  title: `Excluir mensagem de ${selectedMsg.name}?`,
                                  description: 'Esta mensagem será removida permanentemente.',
                                  onConfirm: async () => {
                                    await adminDeleteContactMessage(selectedMsg.id);
                                    setSelectedMsg(null);
                                    await loadAllAdminData();
                                    showToast('Mensagem excluída.');
                                  },
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-xl border border-red-500/30 bg-[#080808] px-3 py-2.5 text-xs text-red-400 hover:bg-red-500/15"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-white/10 bg-[#181818] p-8 text-center text-xs text-neutral-400">
                        Selecione uma mensagem ao lado para ler, responder, arquivar ou registrar
                        observações.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 6. CONTACT SETTINGS */}
              {tab === 'contact_settings' && settings && (
                <div className="space-y-5 rounded-2xl border border-white/10 bg-[#181818] p-6">
                  <div>
                    <h2 className="font-display text-lg font-bold text-white">
                      Canais exibidos publicamente na página Contato, Rodapé e Nix
                    </h2>
                    <p className="mt-1 text-xs text-neutral-400">
                      Deixe em branco qualquer canal que você não desejar exibir publicamente.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs text-neutral-400">
                        WhatsApp oficial (também controla o botão flutuante)
                      </label>
                      <input
                        type="text"
                        placeholder="Ex.: +55 11 99999-9999"
                        value={settings.whatsappNumber}
                        onChange={(e) =>
                          setSettings({ ...settings, whatsappNumber: e.target.value })
                        }
                        className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-neutral-400">
                        Telefone comercial (opcional)
                      </label>
                      <input
                        type="text"
                        placeholder="Ex.: (11) 3000-0000"
                        value={settings.commercialPhone || ''}
                        onChange={(e) =>
                          setSettings({ ...settings, commercialPhone: e.target.value })
                        }
                        className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-neutral-400">
                        Instagram (@usuario ou URL completa)
                      </label>
                      <input
                        type="text"
                        placeholder="Ex.: @nexofuturo"
                        value={settings.instagramHandle}
                        onChange={(e) =>
                          setSettings({ ...settings, instagramHandle: e.target.value })
                        }
                        className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-neutral-400">E-mail de contato</label>
                      <input
                        type="email"
                        placeholder="contato@suaempresa.com"
                        value={settings.contactEmail}
                        onChange={(e) =>
                          setSettings({ ...settings, contactEmail: e.target.value })
                        }
                        className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs text-neutral-400">
                        Horário de atendimento (opcional)
                      </label>
                      <input
                        type="text"
                        placeholder="Ex.: Segunda a sexta, das 09h às 18h"
                        value={settings.businessHours}
                        onChange={(e) =>
                          setSettings({ ...settings, businessHours: e.target.value })
                        }
                        className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void handleSaveSettings()}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#FF6900] px-6 py-3 text-sm font-semibold text-white hover:bg-[#e55e00]"
                    >
                      <Check className="h-4 w-4" />
                      <span>Salvar canais de contato</span>
                    </button>
                  </div>
                </div>
              )}

              {/* 7. GENERAL SETTINGS */}
              {tab === 'general_settings' && settings && (
                <div className="space-y-5 rounded-2xl border border-white/10 bg-[#181818] p-6">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs text-neutral-400">Nome da empresa</label>
                      <input
                        type="text"
                        value={settings.companyName}
                        onChange={(e) =>
                          setSettings({ ...settings, companyName: e.target.value })
                        }
                        className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-neutral-400">Slogan oficial</label>
                      <input
                        type="text"
                        value={settings.slogan}
                        onChange={(e) => setSettings({ ...settings, slogan: e.target.value })}
                        className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-neutral-400">Frase complementar</label>
                      <input
                        type="text"
                        value={settings.subSlogan}
                        onChange={(e) => setSettings({ ...settings, subSlogan: e.target.value })}
                        className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-neutral-400">
                        Marco real de clientes (opcional)
                      </label>
                      <input
                        type="text"
                        value={settings.clientCountLabel}
                        onChange={(e) =>
                          setSettings({ ...settings, clientCountLabel: e.target.value })
                        }
                        className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-neutral-400">Título Sobre Nós</label>
                    <input
                      type="text"
                      value={settings.aboutTitle}
                      onChange={(e) => setSettings({ ...settings, aboutTitle: e.target.value })}
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-neutral-400">
                      Texto institucional Sobre Nós
                    </label>
                    <textarea
                      rows={4}
                      value={settings.aboutDescription}
                      onChange={(e) =>
                        setSettings({ ...settings, aboutDescription: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-neutral-400">Política de Privacidade</label>
                    <textarea
                      rows={5}
                      value={settings.privacyPolicyText}
                      onChange={(e) =>
                        setSettings({ ...settings, privacyPolicyText: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void handleSaveSettings()}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#FF6900] px-6 py-3 text-sm font-semibold text-white hover:bg-[#e55e00]"
                    >
                      <Check className="h-4 w-4" />
                      <span>Salvar configurações gerais</span>
                    </button>
                  </div>
                </div>
              )}

              {/* 8. CLIENTS (CRM) */}
              {tab === 'clients' && (
                <div className="space-y-6">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        setEditingClient({
                          name: '',
                          company: '',
                          email: '',
                          whatsapp: '',
                          projectTitle: '',
                          status: 'ativo',
                          notes: '',
                          sourceQuoteId: '',
                        })
                      }
                      className="inline-flex items-center gap-2 rounded-xl bg-[#FF6900] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#e55e00]"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Novo Cliente</span>
                    </button>
                  </div>

                  {editingClient && (
                    <div className="space-y-4 rounded-2xl border border-[#FF6900]/40 bg-[#181818] p-6">
                      <h3 className="font-display text-base font-semibold text-white">
                        {editingClient.id ? 'Editar Cliente' : 'Cadastrar Cliente'}
                      </h3>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <input
                          type="text"
                          placeholder="Nome *"
                          value={editingClient.name || ''}
                          onChange={(e) =>
                            setEditingClient({ ...editingClient, name: e.target.value })
                          }
                          className="rounded-xl border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white"
                        />
                        <input
                          type="text"
                          placeholder="Empresa"
                          value={editingClient.company || ''}
                          onChange={(e) =>
                            setEditingClient({ ...editingClient, company: e.target.value })
                          }
                          className="rounded-xl border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white"
                        />
                        <input
                          type="email"
                          placeholder="E-mail *"
                          value={editingClient.email || ''}
                          onChange={(e) =>
                            setEditingClient({ ...editingClient, email: e.target.value })
                          }
                          className="rounded-xl border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white"
                        />
                        <input
                          type="text"
                          placeholder="WhatsApp *"
                          value={editingClient.whatsapp || ''}
                          onChange={(e) =>
                            setEditingClient({ ...editingClient, whatsapp: e.target.value })
                          }
                          className="rounded-xl border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white"
                        />
                        <input
                          type="text"
                          placeholder="Projeto contratado"
                          value={editingClient.projectTitle || ''}
                          onChange={(e) =>
                            setEditingClient({ ...editingClient, projectTitle: e.target.value })
                          }
                          className="rounded-xl border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white"
                        />
                        <select
                          value={editingClient.status || 'ativo'}
                          onChange={(e) =>
                            setEditingClient({
                              ...editingClient,
                              status: e.target.value as ClientStatus,
                            })
                          }
                          className="rounded-xl border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white"
                        >
                          {Object.entries(CLIENT_STATUS_LABELS).map(([k, v]) => (
                            <option key={k} value={k}>
                              {v}
                            </option>
                          ))}
                        </select>
                      </div>
                      <textarea
                        rows={3}
                        placeholder="Observações..."
                        value={editingClient.notes || ''}
                        onChange={(e) =>
                          setEditingClient({ ...editingClient, notes: e.target.value })
                        }
                        className="w-full rounded-xl border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingClient(null)}
                          className="rounded-xl border border-white/15 px-4 py-2 text-xs text-neutral-300"
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => void handleSaveClientForm()}
                          className="rounded-xl bg-[#FF6900] px-5 py-2 text-xs font-semibold text-white"
                        >
                          Salvar Cliente
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#181818]">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-white/10 text-xs text-neutral-400">
                        <tr>
                          <th className="p-4">Cliente</th>
                          <th className="p-4">Contato</th>
                          <th className="p-4">Projeto</th>
                          <th className="p-4">Status</th>
                          <th className="p-4 text-right">Ações</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5 text-xs">
                        {clients.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="p-8 text-center text-neutral-400">
                              Nenhum cliente cadastrado ainda.
                            </td>
                          </tr>
                        ) : (
                          clients.map((c) => (
                            <tr key={c.id}>
                              <td className="p-4 font-medium text-white">
                                {c.name}
                                {c.company && (
                                  <span className="block text-neutral-400">{c.company}</span>
                                )}
                              </td>
                              <td className="p-4 text-neutral-300">
                                {c.email}
                                <span className="block text-neutral-400">{c.whatsapp}</span>
                              </td>
                              <td className="p-4 text-neutral-200">{c.projectTitle || '—'}</td>
                              <td className="p-4 text-[#FF6900]">
                                {CLIENT_STATUS_LABELS[c.status]}
                              </td>
                              <td className="space-x-2 p-4 text-right">
                                <button
                                  type="button"
                                  onClick={() => setEditingClient(c)}
                                  className="text-neutral-300 hover:text-white"
                                >
                                  Editar
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmDelete({
                                      title: `Excluir cliente ${c.name}?`,
                                      description: 'Este registro de cliente será removido.',
                                      onConfirm: async () => {
                                        await adminDeleteClient(c.id);
                                        setClients((prev) => prev.filter((item) => item.id !== c.id));
                                        showToast('Cliente removido.');
                                      },
                                    })
                                  }
                                  className="text-red-400 hover:text-red-300"
                                >
                                  Excluir
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* 9. SERVICES & INTERACTIVE DEMOS CATALOG */}
              {tab === 'catalog' && (
                <div className="space-y-10">
                  {/* Services sub-block */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="font-display text-lg font-bold text-white">
                        Soluções &amp; Serviços ({services.length})
                      </h2>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingService({
                            title: '',
                            category: 'Personalizado',
                            description: '',
                            highlights: ['Arquitetura moderna'],
                            imageKey: GENERATED_IMAGES.corporateWeb,
                            order: services.length + 1,
                            active: true,
                          })
                        }
                        className="inline-flex items-center gap-2 rounded-xl bg-[#FF6900] px-4 py-2 text-xs font-semibold text-white hover:bg-[#e55e00]"
                      >
                        <Plus className="h-4 w-4" />
                        <span>Novo Serviço</span>
                      </button>
                    </div>

                    {editingService && (
                      <div className="space-y-4 rounded-2xl border border-[#FF6900]/40 bg-[#181818] p-6">
                        <h3 className="font-display text-base font-semibold text-white">
                          {editingService.id ? 'Editar Serviço' : 'Novo Serviço'}
                        </h3>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                          <input
                            type="text"
                            placeholder="Título *"
                            value={editingService.title || ''}
                            onChange={(e) =>
                              setEditingService({ ...editingService, title: e.target.value })
                            }
                            className="rounded-xl border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white"
                          />
                          <input
                            type="text"
                            placeholder="Categoria *"
                            value={editingService.category || ''}
                            onChange={(e) =>
                              setEditingService({ ...editingService, category: e.target.value })
                            }
                            className="rounded-xl border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white"
                          />
                          <input
                            type="number"
                            placeholder="Ordem"
                            value={editingService.order || 1}
                            onChange={(e) =>
                              setEditingService({
                                ...editingService,
                                order: Number(e.target.value) || 1,
                              })
                            }
                            className="rounded-xl border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white"
                          />
                        </div>
                        <textarea
                          rows={3}
                          placeholder="Descrição *"
                          value={editingService.description || ''}
                          onChange={(e) =>
                            setEditingService({ ...editingService, description: e.target.value })
                          }
                          className="w-full rounded-xl border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white"
                        />
                        <label className="inline-flex items-center gap-2 text-xs text-neutral-300">
                          <input
                            type="checkbox"
                            checked={editingService.active !== false}
                            onChange={(e) =>
                              setEditingService({ ...editingService, active: e.target.checked })
                            }
                          />
                          <span>Serviço ativo e visível no site</span>
                        </label>
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingService(null)}
                            className="rounded-xl border border-white/15 px-4 py-2 text-xs text-neutral-300"
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => void handleSaveServiceForm()}
                            className="rounded-xl bg-[#FF6900] px-5 py-2 text-xs font-semibold text-white"
                          >
                            Salvar Serviço
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="space-y-3">
                      {services.map((svc) => (
                        <div
                          key={svc.id}
                          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#181818] p-4"
                        >
                          <div>
                            <div className="flex items-center gap-2 text-xs">
                              <span className="font-mono-tabular text-[#FF6900]">#{svc.order}</span>
                              <span className="text-neutral-400">{svc.category}</span>
                              <span>·</span>
                              <span className={svc.active ? 'text-emerald-400' : 'text-neutral-500'}>
                                {svc.active ? 'Ativo' : 'Oculto'}
                              </span>
                            </div>
                            <h4 className="font-display mt-1 text-base font-semibold text-white">
                              {svc.title}
                            </h4>
                            <p className="mt-1 max-w-2xl text-xs text-neutral-300">
                              {svc.description}
                            </p>
                          </div>
                          <div className="flex items-center gap-3 text-xs">
                            <button
                              type="button"
                              onClick={() => setEditingService(svc)}
                              className="text-neutral-300 hover:text-white"
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDelete({
                                  title: `Excluir serviço "${svc.title}"?`,
                                  description: 'Ele deixará de aparecer no catálogo público.',
                                  onConfirm: async () => {
                                    await adminDeleteService(svc.id);
                                    await loadAllAdminData();
                                    showToast('Serviço excluído.');
                                  },
                                })
                              }
                              className="text-red-400 hover:text-red-300"
                            >
                              Excluir
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Interactive Demos sub-block */}
                  <div className="space-y-4 border-t border-white/10 pt-8">
                    <div className="flex items-center justify-between">
                      <h2 className="font-display text-lg font-bold text-white">
                        Demonstrações Interativas ({portfolio.length})
                      </h2>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingDemoProject({
                            title: '',
                            category: 'Empresarial',
                            description: '',
                            isDemo: true,
                            demoType: 'external',
                            liveUrl: '',
                            imageKey: GENERATED_IMAGES.corporateWeb,
                            technologies: ['Web Moderna'],
                            featured: true,
                          })
                        }
                        className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#181818] px-4 py-2 text-xs font-semibold text-white hover:border-[#FF6900]"
                      >
                        <Plus className="h-4 w-4 text-[#FF6900]" />
                        <span>Nova Demonstração</span>
                      </button>
                    </div>

                    {editingDemoProject && (
                      <div className="space-y-4 rounded-2xl border border-[#FF6900]/40 bg-[#181818] p-6">
                        <h3 className="font-display text-base font-semibold text-white">
                          {editingDemoProject.id ? 'Editar Demonstração' : 'Nova Demonstração'}
                        </h3>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <input
                            type="text"
                            placeholder="Título *"
                            value={editingDemoProject.title || ''}
                            onChange={(e) =>
                              setEditingDemoProject({ ...editingDemoProject, title: e.target.value })
                            }
                            className="rounded-xl border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white"
                          />
                          <input
                            type="text"
                            placeholder="Categoria *"
                            value={editingDemoProject.category || ''}
                            onChange={(e) =>
                              setEditingDemoProject({
                                ...editingDemoProject,
                                category: e.target.value,
                              })
                            }
                            className="rounded-xl border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white"
                          />
                        </div>
                        <textarea
                          rows={3}
                          placeholder="Descrição *"
                          value={editingDemoProject.description || ''}
                          onChange={(e) =>
                            setEditingDemoProject({
                              ...editingDemoProject,
                              description: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingDemoProject(null)}
                            className="rounded-xl border border-white/15 px-4 py-2 text-xs text-neutral-300"
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => void handleSaveDemoProjectForm()}
                            className="rounded-xl bg-[#FF6900] px-5 py-2 text-xs font-semibold text-white"
                          >
                            Salvar Demonstração
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {portfolio.map((p) => (
                        <div
                          key={p.id}
                          className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#181818] p-5"
                        >
                          <div>
                            <p className="text-xs text-[#FF6900]">
                              Demonstração · {p.category}
                            </p>
                            <h4 className="font-display mt-1 text-base font-semibold text-white">
                              {p.title}
                            </h4>
                            <p className="mt-2 text-xs text-neutral-300">{p.description}</p>
                          </div>
                          <div className="mt-4 flex justify-end gap-3 border-t border-white/10 pt-3 text-xs">
                            <button
                              type="button"
                              onClick={() => setEditingDemoProject(p)}
                              className="text-neutral-300 hover:text-white"
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDelete({
                                  title: `Excluir "${p.title}"?`,
                                  description: 'Esta demonstração será removida do catálogo.',
                                  onConfirm: async () => {
                                    await adminDeletePortfolioProject(p.id);
                                    await loadAllAdminData();
                                    showToast('Demonstração removida.');
                                  },
                                })
                              }
                              className="text-red-400 hover:text-red-300"
                            >
                              Excluir
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Live Preview Modal for Real Project Before Publishing */}
      {previewRealProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Pré-visualização do projeto"
        >
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-white/15 bg-[#121215] p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#FF6900]">
                  Pré-visualização pública · {previewRealProject.category}
                </span>
                <h3 className="font-display mt-1 text-2xl font-bold text-white">
                  {previewRealProject.title || 'Sem título'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewRealProject(null)}
                className="rounded-xl border border-white/15 p-2 text-neutral-300 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {(previewRealProject.coverImage || previewRealProject.gallery[0]?.url) && (
              <div className="mt-5 aspect-[16/9] overflow-hidden rounded-2xl border border-white/10 bg-[#080808]">
                <ResolvedImage
                  src={previewRealProject.coverImage || previewRealProject.gallery[0].url}
                  alt={previewRealProject.coverAlt || previewRealProject.title}
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            <div className="mt-5 space-y-4 text-sm text-neutral-300">
              {previewRealProject.authorizeClientName && previewRealProject.clientName && (
                <p>
                  <strong className="text-white">Cliente:</strong> {previewRealProject.clientName}
                </p>
              )}
              {previewRealProject.completionDate && (
                <p>
                  <strong className="text-white">Conclusão:</strong>{' '}
                  {previewRealProject.completionDate}
                </p>
              )}
              <p className="whitespace-pre-wrap leading-relaxed">
                {previewRealProject.fullDescription || previewRealProject.summary}
              </p>

              {previewRealProject.features.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                    Funcionalidades
                  </p>
                  <ul className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {previewRealProject.features.map((f) => (
                      <li key={f} className="text-xs text-neutral-200">
                        • {f}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {previewRealProject.technologies.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {previewRealProject.technologies.map((t) => (
                    <span
                      key={t}
                      className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs text-neutral-200"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Dialog Modal */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#161619] p-6 shadow-2xl">
            <h3 className="font-display text-lg font-bold text-white">{confirmDelete.title}</h3>
            <p className="mt-2 text-xs leading-relaxed text-neutral-300">
              {confirmDelete.description}
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-neutral-300 hover:text-white"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={async () => {
                  const action = confirmDelete.onConfirm;
                  setConfirmDelete(null);
                  setSaving(true);
                  try {
                    await action();
                  } finally {
                    setSaving(false);
                  }
                }}
                className="rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500"
              >
                Confirmar exclusão
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Zoom Inspection Modal */}
      {zoomImageUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
          onClick={() => setZoomImageUrl(null)}
        >
          <button
            type="button"
            onClick={() => setZoomImageUrl(null)}
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-[#FF6900]"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={zoomImageUrl}
            alt="Ampliação de anexo"
            className="max-h-[88vh] max-w-full rounded-xl object-contain"
          />
        </div>
      )}
    </div>
  );
}
