import {
  ArrowDown,
  ArrowUp,
  Bot,
  CheckCircle2,
  Eye,
  EyeOff,
  History,
  Image as ImageIcon,
  Layers,
  Loader2,
  Maximize2,
  Monitor,
  Moon,
  Paintbrush,
  Plus,
  RotateCcw,
  Save,
  Send,
  Smartphone,
  Sparkles,
  Sun,
  Tablet,
  Trash2,
  Type,
  Upload,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CMS_FONT_OPTIONS,
  NIX_TONE_OPTIONS,
  cloneDefaultCmsConfig,
  mergeWithDefaultCms,
} from '../constants/cmsDefaults';
import { compressImageFile } from '../lib/media';
import {
  adminDeleteCmsVersion,
  adminDiscardDraftCms,
  adminFetchCmsVersions,
  adminFetchDraftCms,
  adminPublishCms,
  adminSaveDraftCms,
  adminUploadMediaAsset,
} from '../lib/firebase';
import type {
  CmsAnimationIntensity,
  CmsAnimationSpeed,
  CmsBackgroundStyle,
  CmsCardRadius,
  CmsFontChoice,
  CustomSectionTemplate,
  HomeSectionConfig,
  NixTone,
  SiteCmsConfig,
  SiteCmsImages,
  SiteCmsTexts,
  SiteCmsVersionRecord,
} from '../types/cms';
import type { PublicPageView } from '../types/nexo';
import { ResolvedImage } from './ResolvedImage';

interface AdminCmsEditorProps {
  adminEmail: string;
  onPublicDataUpdated: () => Promise<void> | void;
}

type EditorSubTab = 'textos' | 'imagens' | 'aparencia' | 'secoes' | 'nix' | 'versoes';
type PreviewDevice = 'desktop' | 'tablet' | 'mobile';
type PreviewPage = Extract<PublicPageView, 'home' | 'projetos' | 'contato'>;

interface ImageSlotConfig {
  key: keyof Omit<SiteCmsImages, 'logoAlt'>;
  label: string;
  hint: string;
  allowClear?: boolean;
}

const IMAGE_SLOTS: ImageSlotConfig[] = [
  {
    key: 'logoUrl',
    label: 'Logotipo Oficial (Cabeçalho e Rodapé)',
    hint: 'Preferencialmente PNG/WebP com fundo transparente.',
  },
  {
    key: 'heroBackdropImage',
    label: 'Imagem de Destaque da Apresentação (Hero)',
    hint: 'Fundo visual da vitrine principal de dispositivos na Home.',
  },
  {
    key: 'heroDesktopImage',
    label: 'Tela Desktop do Hero',
    hint: 'Imagem exibida na moldura principal de computador na Home.',
  },
  {
    key: 'heroLaptopImage',
    label: 'Tela Notebook do Hero',
    hint: 'Imagem exibida na moldura secundária de notebook na Home.',
  },
  {
    key: 'heroMobileImage',
    label: 'Tela Celular do Hero',
    hint: 'Imagem exibida na moldura vertical de smartphone na Home.',
  },
  {
    key: 'aboutImage',
    label: 'Imagem da Seção Sobre Nós',
    hint: 'Fotografia ou composição institucional exibida ao lado do texto Sobre.',
  },
  {
    key: 'backgroundCustomImage',
    label: 'Textura / Papel de Parede de Fundo (Opcional)',
    hint: 'Sobreposição sutil aplicada atrás das seções públicas. Deixe vazio para usar apenas o fundo cinematográfico padrão.',
    allowClear: true,
  },
];

const APPEARANCE_PRESETS: {
  id: string;
  name: string;
  description: string;
  patch: Partial<SiteCmsConfig['appearance']>;
}[] = [
  {
    id: 'nexo_original',
    name: 'Nexo Original',
    description: 'Laranja vibrante (#FF6900), preto profundo e animações equilibradas.',
    patch: {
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
  },
  {
    id: 'grafite_editorial',
    name: 'Grafite Editorial',
    description: 'Tipografia Space Grotesk, bordas suaves e brilho discreto.',
    patch: {
      primaryColor: '#FF7A1A',
      secondaryColor: '#141416',
      buttonColor: '#FF6900',
      headingFont: 'Space Grotesk',
      bodyFont: 'Inter',
      cardRadius: 'sharp',
      glowIntensity: 0.7,
      backgroundStyle: 'minimal_dark',
      animationIntensity: 'subtle',
    },
  },
  {
    id: 'futuro_expressivo',
    name: 'Futuro Expressivo',
    description: 'Tipografia Sora, cantos arredondados e presença luminosa reforçada.',
    patch: {
      primaryColor: '#FF5500',
      secondaryColor: '#1B1816',
      buttonColor: '#FF6900',
      headingFont: 'Sora',
      bodyFont: 'Poppins',
      cardRadius: 'pill',
      glowIntensity: 1.35,
      backgroundStyle: 'cinematic',
      animationIntensity: 'expressive',
    },
  },
];

const CUSTOM_TEMPLATE_LABELS: { value: CustomSectionTemplate; label: string; desc: string }[] = [
  { value: 'banner', label: 'Banner Editorial', desc: 'Bloco visual amplo com imagem lateral e CTA.' },
  { value: 'comunicado', label: 'Comunicado / Aviso', desc: 'Faixa limpa para avisos importantes.' },
  { value: 'novidade', label: 'Novidade / Lançamento', desc: 'Cartão destacado para novos serviços ou cases.' },
  { value: 'cta', label: 'Chamada de Ação (CTA)', desc: 'Seção centralizada focada em conversão.' },
];

function formatVersionDate(raw: unknown): string {
  try {
    const maybeTs = raw as { toDate?: () => Date } | undefined;
    const date = maybeTs?.toDate ? maybeTs.toDate() : raw instanceof Date ? raw : null;
    if (!date) return 'Recente';
    return new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'short',
      timeStyle: 'short',
    }).format(date);
  } catch {
    return 'Recente';
  }
}

export function AdminCmsEditor({ adminEmail, onPublicDataUpdated }: AdminCmsEditorProps) {
  const [subTab, setSubTab] = useState<EditorSubTab>('textos');
  const [loading, setLoading] = useState(true);
  const [savingDraft, setSavingDraft] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [discarding, setDiscarding] = useState(false);
  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);

  const [draftConfig, setDraftConfig] = useState<SiteCmsConfig>(() => cloneDefaultCmsConfig());
  const [hasUnpublishedDraft, setHasUnpublishedDraft] = useState(false);
  const [publishedVersion, setPublishedVersion] = useState(0);
  const [dirty, setDirty] = useState(false);
  const [versions, setVersions] = useState<SiteCmsVersionRecord[]>([]);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Live preview state
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const modalIframeRef = useRef<HTMLIFrameElement | null>(null);
  const [previewDevice, setPreviewDevice] = useState<PreviewDevice>('desktop');
  const [previewTheme, setPreviewTheme] = useState<'dark' | 'light'>('dark');
  const [previewPage, setPreviewPage] = useState<PreviewPage>('home');
  const [previewExpanded, setPreviewExpanded] = useState(false);

  // Modals
  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [publishDescription, setPublishDescription] = useState('');
  const [discardModalOpen, setDiscardModalOpen] = useState(false);
  const [confirmActionModal, setConfirmActionModal] = useState<{
    title: string;
    description: string;
    confirmLabel: string;
    danger?: boolean;
    onConfirm: () => Promise<void>;
  } | null>(null);

  // Custom section editor state
  const [editingCustomSection, setEditingCustomSection] = useState<HomeSectionConfig | null>(null);
  const [newStarterPrompt, setNewStarterPrompt] = useState('');

  const showToast = useCallback((text: string, type: 'ok' | 'err' = 'ok') => {
    setToast({ text, type });
    setTimeout(() => {
      setToast((curr) => (curr?.text === text ? null : curr));
    }, 4500);
  }, []);

  const loadEditorData = useCallback(async () => {
    setLoading(true);
    try {
      const [draftInfo, verList] = await Promise.all([
        adminFetchDraftCms(),
        adminFetchCmsVersions(),
      ]);
      setDraftConfig(draftInfo.config);
      setHasUnpublishedDraft(draftInfo.hasUnpublishedDraft);
      setPublishedVersion(draftInfo.publishedVersion);
      setVersions(verList);
      setDirty(false);
    } catch (err) {
      console.error('Erro ao carregar editor do site:', err);
      showToast('Não foi possível carregar os dados do editor.', 'err');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadEditorData();
  }, [loadEditorData]);

  // Push live state to preview iframes
  const syncIframe = useCallback(
    (frame: HTMLIFrameElement | null) => {
      if (!frame?.contentWindow) return;
      frame.contentWindow.postMessage(
        {
          type: 'NEXO_CMS_PREVIEW_SYNC',
          cms: draftConfig,
          theme: previewTheme,
          previewView: previewPage,
        },
        window.location.origin
      );
    },
    [draftConfig, previewPage, previewTheme]
  );

  useEffect(() => {
    syncIframe(iframeRef.current);
    if (previewExpanded) {
      syncIframe(modalIframeRef.current);
    }
  }, [previewExpanded, syncIframe]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data as { type?: string } | null;
      if (data?.type === 'NEXO_CMS_PREVIEW_READY') {
        syncIframe(iframeRef.current);
        if (previewExpanded) {
          syncIframe(modalIframeRef.current);
        }
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [previewExpanded, syncIframe]);

  // Helpers to update nested CMS draft cleanly
  const updateText = <K extends keyof SiteCmsTexts>(key: K, value: SiteCmsTexts[K]) => {
    setDraftConfig((prev) => ({
      ...prev,
      texts: { ...prev.texts, [key]: value },
    }));
    setDirty(true);
  };

  const updateImage = <K extends keyof SiteCmsImages>(key: K, value: SiteCmsImages[K]) => {
    setDraftConfig((prev) => ({
      ...prev,
      images: { ...prev.images, [key]: value },
    }));
    setDirty(true);
  };

  const updateAppearance = <K extends keyof SiteCmsConfig['appearance']>(
    key: K,
    value: SiteCmsConfig['appearance'][K]
  ) => {
    setDraftConfig((prev) => ({
      ...prev,
      appearance: { ...prev.appearance, [key]: value },
    }));
    setDirty(true);
  };

  const updateNix = <K extends keyof SiteCmsConfig['nix']>(
    key: K,
    value: SiteCmsConfig['nix'][K]
  ) => {
    setDraftConfig((prev) => ({
      ...prev,
      nix: { ...prev.nix, [key]: value },
    }));
    setDirty(true);
  };

  // Upload image helper -> media://<assetId>
  const handleUploadImageForSlot = async (
    file: File,
    slotKey: string,
    onDone: (mediaUri: string) => void
  ) => {
    setUploadingSlot(slotKey);
    try {
      const compressed = await compressImageFile(file, {
        maxDimension: slotKey === 'logoUrl' ? 960 : 1440,
        maxOutputBytes: 340000,
      });
      const uri = await adminUploadMediaAsset({
        dataUrl: compressed.dataUrl,
        altText: `CMS ${slotKey}`,
        contentType: compressed.contentType,
        sizeBytes: compressed.sizeBytes,
        published: false,
        projectId: 'site_cms',
      });
      onDone(uri);
      showToast('Imagem enviada com segurança para o rascunho.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Falha ao enviar imagem.';
      showToast(msg, 'err');
    } finally {
      setUploadingSlot(null);
    }
  };

  // Save draft / Publish / Discard
  const handleSaveDraft = async () => {
    setSavingDraft(true);
    try {
      const saved = await adminSaveDraftCms(draftConfig, adminEmail);
      setDraftConfig(saved);
      setHasUnpublishedDraft(true);
      setDirty(false);
      showToast('Rascunho salvo! O site público continua intacto até você publicar.');
    } catch (err) {
      console.error(err);
      showToast('Erro ao salvar rascunho no banco de dados.', 'err');
    } finally {
      setSavingDraft(false);
    }
  };

  const handleConfirmPublish = async () => {
    setPublishing(true);
    try {
      const published = await adminPublishCms(draftConfig, adminEmail, publishDescription);
      setDraftConfig(published);
      setPublishedVersion(published.version);
      setHasUnpublishedDraft(false);
      setDirty(false);
      setPublishModalOpen(false);
      setPublishDescription('');
      const verList = await adminFetchCmsVersions();
      setVersions(verList);
      await onPublicDataUpdated();
      showToast(`Alterações publicadas ao vivo (v${published.version})!`);
    } catch (err) {
      console.error(err);
      showToast('Erro ao publicar alterações.', 'err');
    } finally {
      setPublishing(false);
    }
  };

  const handleConfirmDiscard = async () => {
    setDiscarding(true);
    try {
      const live = await adminDiscardDraftCms();
      setDraftConfig(live);
      setHasUnpublishedDraft(false);
      setDirty(false);
      setDiscardModalOpen(false);
      showToast('Rascunho descartado. Editor restaurado para a versão publicada.');
    } catch (err) {
      console.error(err);
      showToast('Erro ao descartar rascunho.', 'err');
    } finally {
      setDiscarding(false);
    }
  };

  // Section reordering & custom sections
  const sortedSections = useMemo(
    () => [...draftConfig.sections].sort((a, b) => a.order - b.order),
    [draftConfig.sections]
  );

  const handleMoveSection = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= sortedSections.length) return;
    const copy = [...sortedSections];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    const reordered = copy.map((sec, idx) => ({ ...sec, order: idx + 1 }));
    setDraftConfig((prev) => ({ ...prev, sections: reordered }));
    setDirty(true);
  };

  const handleToggleSectionVisible = (id: string) => {
    setDraftConfig((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => (s.id === id ? { ...s, visible: !s.visible } : s)),
    }));
    setDirty(true);
  };

  const openNewCustomSection = () => {
    setEditingCustomSection({
      id: `custom_${Date.now()}`,
      label: 'Nova seção',
      visible: true,
      order: sortedSections.length + 1,
      isCustom: true,
      template: 'banner',
      eyebrow: 'Novidade Nexo Futuro',
      title: 'Sua próxima experiência digital começa aqui',
      subtitle: 'Apresente lançamentos, avisos especiais ou ofertas personalizadas direto na Home.',
      body: '',
      imageUrl: '',
      ctaLabel: 'Solicitar orçamento',
      ctaUrl: '#orcamento',
      badge: 'Destaque',
    });
  };

  const handleSaveCustomSection = () => {
    if (!editingCustomSection) return;
    if (!editingCustomSection.title.trim() && !editingCustomSection.label.trim()) {
      showToast('Informe ao menos um título ou rótulo para a seção.', 'err');
      return;
    }
    const cleanLabel =
      editingCustomSection.label.trim() || editingCustomSection.title.trim().slice(0, 40);
    const sectionToSave: HomeSectionConfig = {
      ...editingCustomSection,
      label: cleanLabel,
      isCustom: true,
    };

    setDraftConfig((prev) => {
      const exists = prev.sections.some((s) => s.id === sectionToSave.id);
      const nextSections = exists
        ? prev.sections.map((s) => (s.id === sectionToSave.id ? sectionToSave : s))
        : [...prev.sections, sectionToSave];
      return {
        ...prev,
        sections: nextSections.map((s, idx) => ({ ...s, order: idx + 1 })),
      };
    });
    setEditingCustomSection(null);
    setDirty(true);
    showToast('Seção personalizada adicionada ao rascunho.');
  };

  const handleRemoveCustomSection = (id: string) => {
    setDraftConfig((prev) => ({
      ...prev,
      sections: prev.sections
        .filter((s) => s.id !== id)
        .map((s, idx) => ({ ...s, order: idx + 1 })),
    }));
    setDirty(true);
  };

  const previewFrameWidthClass =
    previewDevice === 'mobile'
      ? 'w-[390px] max-w-full'
      : previewDevice === 'tablet'
        ? 'w-[768px] max-w-full'
        : 'w-full';

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-2xl border border-white/10 bg-[#141417] py-24 text-sm text-neutral-300">
        <Loader2 className="mr-2.5 h-5 w-5 animate-spin text-[#FF6900]" />
        <span>Carregando editor visual administrativo...</span>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Sticky Top Action Bar */}
      <div className="rounded-2xl border border-white/10 bg-[#141417] p-4 shadow-xl">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-display text-lg font-bold text-white">
                Editor Visual Nexo Futuro
              </h2>
              {dirty ? (
                <span className="rounded-md bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                  Alterações não salvas
                </span>
              ) : hasUnpublishedDraft ? (
                <span className="rounded-md bg-[#FF6900]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#FF6900]">
                  Rascunho salvo (aguardando publicação)
                </span>
              ) : (
                <span className="rounded-md bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                  Sincronizado ao vivo · v{Math.max(1, publishedVersion)}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-neutral-400">
              Edite textos, logo, imagens, paleta, fontes, animações, seções e comportamento da Nix em tempo real antes de publicar.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={savingDraft || publishing}
              onClick={() => void handleSaveDraft()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#0e0e11] px-3.5 py-2 text-xs font-semibold text-white hover:border-[#FF6900] disabled:opacity-50"
            >
              {savingDraft ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#FF6900]" />
              ) : (
                <Save className="h-3.5 w-3.5 text-[#FF6900]" />
              )}
              <span>Salvar rascunho</span>
            </button>

            <button
              type="button"
              onClick={() => setPreviewExpanded(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#0e0e11] px-3.5 py-2 text-xs font-semibold text-neutral-200 hover:border-[#FF6900]"
            >
              <Eye className="h-3.5 w-3.5 text-[#FF6900]" />
              <span>Visualizar alterações</span>
            </button>

            {(dirty || hasUnpublishedDraft) && (
              <button
                type="button"
                disabled={discarding || publishing}
                onClick={() => setDiscardModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/30 bg-[#0e0e11] px-3.5 py-2 text-xs font-semibold text-red-300 hover:bg-red-500/15 disabled:opacity-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Descartar alterações</span>
              </button>
            )}

            <button
              type="button"
              disabled={publishing || savingDraft}
              onClick={() => setPublishModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF6900] px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-[#FF6900]/20 hover:bg-[#e55e00] disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Publicar alterações</span>
            </button>
          </div>
        </div>

        {toast && (
          <div
            className={`mt-3 flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
              toast.type === 'err'
                ? 'border-red-500/40 bg-red-500/10 text-red-200'
                : 'border-[#FF6900]/40 bg-[#FF6900]/15 text-white'
            }`}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#FF6900]" />
            <span>{toast.text}</span>
          </div>
        )}
      </div>

      {/* Split Screen Studio: Controls Left / Live Preview Right */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* LEFT COLUMN: Controls */}
        <div className="space-y-4 xl:col-span-5">
          {/* Sub-tab bar */}
          <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-white/10 bg-[#141417] p-1.5 sm:grid-cols-6 xl:grid-cols-3">
            {[
              { id: 'textos' as EditorSubTab, label: 'Textos', icon: Type },
              { id: 'imagens' as EditorSubTab, label: 'Imagens & Logo', icon: ImageIcon },
              { id: 'aparencia' as EditorSubTab, label: 'Aparência', icon: Paintbrush },
              { id: 'secoes' as EditorSubTab, label: 'Seções', icon: Layers },
              { id: 'nix' as EditorSubTab, label: 'Nix IA', icon: Bot },
              { id: 'versoes' as EditorSubTab, label: 'Versões', icon: History },
            ].map((item) => {
              const Icon = item.icon;
              const active = subTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSubTab(item.id)}
                  className={`flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-semibold transition-colors ${
                    active
                      ? 'bg-[#FF6900] text-white'
                      : 'text-neutral-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="space-y-5 rounded-2xl border border-white/10 bg-[#141417] p-5 xl:max-h-[74vh] xl:overflow-y-auto">
            {/* SUB-TAB 1: TEXTOS */}
            {subTab === 'textos' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div>
                    <h3 className="font-display text-sm font-bold text-white">
                      Textos das Páginas Públicas
                    </h3>
                    <p className="text-[11px] text-neutral-400">
                      Alterações refletem imediatamente na prévia ao lado.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const def = cloneDefaultCmsConfig();
                      setDraftConfig((prev) => ({ ...prev, texts: def.texts }));
                      setDirty(true);
                      showToast('Textos restaurados para o padrão no rascunho.');
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1.5 text-[11px] text-neutral-300 hover:border-[#FF6900] hover:text-white"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Padrão</span>
                  </button>
                </div>

                {/* Group: Hero */}
                <div className="space-y-3 rounded-xl border border-white/10 bg-[#0d0d10] p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#FF6900]">
                    1. Apresentação Inicial (Hero)
                  </p>
                  <TextField
                    label="Título principal (Hero)"
                    value={draftConfig.texts.heroHeadline}
                    onChange={(v) => updateText('heroHeadline', v)}
                  />
                  <TextField
                    label="Palavras iluminadas em laranja (separadas por vírgula)"
                    value={draftConfig.texts.heroHighlightWords}
                    onChange={(v) => updateText('heroHighlightWords', v)}
                  />
                  <TextField
                    label="Subtítulo lateral (Chamada principal)"
                    value={draftConfig.texts.heroSideTitle}
                    onChange={(v) => updateText('heroSideTitle', v)}
                  />
                  <TextField
                    label="Destaque final do subtítulo"
                    value={draftConfig.texts.heroSideHighlight}
                    onChange={(v) => updateText('heroSideHighlight', v)}
                  />
                  <TextAreaField
                    label="Texto de apoio do Hero"
                    rows={2}
                    value={draftConfig.texts.heroSideSubtitle}
                    onChange={(v) => updateText('heroSideSubtitle', v)}
                  />
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <TextField
                      label="Botão primário (Hero)"
                      value={draftConfig.texts.heroPrimaryCta}
                      onChange={(v) => updateText('heroPrimaryCta', v)}
                    />
                    <TextField
                      label="Botão secundário (Hero)"
                      value={draftConfig.texts.heroSecondaryCta}
                      onChange={(v) => updateText('heroSecondaryCta', v)}
                    />
                  </div>
                </div>

                {/* Group: Cabeçalho e Rodapé */}
                <div className="space-y-3 rounded-xl border border-white/10 bg-[#0d0d10] p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#FF6900]">
                    2. Cabeçalho e Rodapé
                  </p>
                  <TextField
                    label="Botão principal do menu superior"
                    value={draftConfig.texts.navbarCtaText}
                    onChange={(v) => updateText('navbarCtaText', v)}
                  />
                  <TextField
                    label="Frase de direitos/assinatura no rodapé"
                    value={draftConfig.texts.footerRightsText}
                    onChange={(v) => updateText('footerRightsText', v)}
                  />
                </div>

                {/* Group: Sobre */}
                <div className="space-y-3 rounded-xl border border-white/10 bg-[#0d0d10] p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#FF6900]">
                    3. Sobre a Empresa
                  </p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <TextField
                      label="Selo superior (Sobre)"
                      value={draftConfig.texts.aboutEyebrow}
                      onChange={(v) => updateText('aboutEyebrow', v)}
                    />
                    <TextField
                      label="Legenda da imagem Sobre"
                      value={draftConfig.texts.aboutBannerEyebrow}
                      onChange={(v) => updateText('aboutBannerEyebrow', v)}
                    />
                  </div>
                  <TextField
                    label="Título Sobre Nós"
                    value={draftConfig.texts.aboutTitle}
                    onChange={(v) => updateText('aboutTitle', v)}
                  />
                  <TextAreaField
                    label="Descrição institucional Sobre Nós"
                    rows={4}
                    value={draftConfig.texts.aboutDescription}
                    onChange={(v) => updateText('aboutDescription', v)}
                  />
                  <TextField
                    label="Botão CTA da seção Sobre"
                    value={draftConfig.texts.aboutCtaText}
                    onChange={(v) => updateText('aboutCtaText', v)}
                  />
                </div>

                {/* Group: Soluções e Possibilidades */}
                <div className="space-y-3 rounded-xl border border-white/10 bg-[#0d0d10] p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#FF6900]">
                    4. Soluções &amp; Possibilidades
                  </p>
                  <TextField
                    label="Selo (Soluções)"
                    value={draftConfig.texts.servicesEyebrow}
                    onChange={(v) => updateText('servicesEyebrow', v)}
                  />
                  <TextField
                    label="Título (Soluções)"
                    value={draftConfig.texts.servicesTitle}
                    onChange={(v) => updateText('servicesTitle', v)}
                  />
                  <TextAreaField
                    label="Subtítulo (Soluções)"
                    rows={2}
                    value={draftConfig.texts.servicesSubtitle}
                    onChange={(v) => updateText('servicesSubtitle', v)}
                  />
                  <hr className="border-white/10" />
                  <TextField
                    label="Selo (Imagine as Possibilidades)"
                    value={draftConfig.texts.possibilitiesEyebrow}
                    onChange={(v) => updateText('possibilitiesEyebrow', v)}
                  />
                  <TextField
                    label="Título (Imagine as Possibilidades)"
                    value={draftConfig.texts.possibilitiesTitle}
                    onChange={(v) => updateText('possibilitiesTitle', v)}
                  />
                  <TextAreaField
                    label="Subtítulo (Imagine as Possibilidades)"
                    rows={2}
                    value={draftConfig.texts.possibilitiesSubtitle}
                    onChange={(v) => updateText('possibilitiesSubtitle', v)}
                  />
                </div>

                {/* Group: Portfólio, Demonstrações & Orçamento */}
                <div className="space-y-3 rounded-xl border border-white/10 bg-[#0d0d10] p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#FF6900]">
                    5. Portfólio, Demos e Orçamento
                  </p>
                  <TextField
                    label="Selo (Portfólio Oficial Home)"
                    value={draftConfig.texts.realProjectsEyebrow}
                    onChange={(v) => updateText('realProjectsEyebrow', v)}
                  />
                  <TextField
                    label="Título (Portfólio Oficial Home)"
                    value={draftConfig.texts.realProjectsTitle}
                    onChange={(v) => updateText('realProjectsTitle', v)}
                  />
                  <TextAreaField
                    label="Subtítulo (Portfólio Oficial Home)"
                    rows={2}
                    value={draftConfig.texts.realProjectsSubtitle}
                    onChange={(v) => updateText('realProjectsSubtitle', v)}
                  />
                  <hr className="border-white/10" />
                  <TextField
                    label="Selo (Demonstrações)"
                    value={draftConfig.texts.demosEyebrow}
                    onChange={(v) => updateText('demosEyebrow', v)}
                  />
                  <TextField
                    label="Título (Demonstrações)"
                    value={draftConfig.texts.demosTitle}
                    onChange={(v) => updateText('demosTitle', v)}
                  />
                  <TextAreaField
                    label="Subtítulo (Demonstrações)"
                    rows={2}
                    value={draftConfig.texts.demosSubtitle}
                    onChange={(v) => updateText('demosSubtitle', v)}
                  />
                  <hr className="border-white/10" />
                  <TextField
                    label="Selo (Orçamento)"
                    value={draftConfig.texts.quoteEyebrow}
                    onChange={(v) => updateText('quoteEyebrow', v)}
                  />
                  <TextField
                    label="Título (Orçamento)"
                    value={draftConfig.texts.quoteTitle}
                    onChange={(v) => updateText('quoteTitle', v)}
                  />
                  <TextAreaField
                    label="Subtítulo (Orçamento)"
                    rows={2}
                    value={draftConfig.texts.quoteSubtitle}
                    onChange={(v) => updateText('quoteSubtitle', v)}
                  />
                  <TextField
                    label="Botão final do formulário de orçamento"
                    value={draftConfig.texts.quoteCtaButton}
                    onChange={(v) => updateText('quoteCtaButton', v)}
                  />
                </div>

                {/* Group: Páginas Projetos & Contato */}
                <div className="space-y-3 rounded-xl border border-white/10 bg-[#0d0d10] p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#FF6900]">
                    6. Páginas Projetos e Contato
                  </p>
                  <TextField
                    label="Selo (Página Projetos)"
                    value={draftConfig.texts.projectsPageEyebrow}
                    onChange={(v) => updateText('projectsPageEyebrow', v)}
                  />
                  <TextField
                    label="Título (Página Projetos)"
                    value={draftConfig.texts.projectsPageTitle}
                    onChange={(v) => updateText('projectsPageTitle', v)}
                  />
                  <TextAreaField
                    label="Subtítulo (Página Projetos)"
                    rows={2}
                    value={draftConfig.texts.projectsPageSubtitle}
                    onChange={(v) => updateText('projectsPageSubtitle', v)}
                  />
                  <hr className="border-white/10" />
                  <TextField
                    label="Selo (Página Contato)"
                    value={draftConfig.texts.contactPageEyebrow}
                    onChange={(v) => updateText('contactPageEyebrow', v)}
                  />
                  <TextField
                    label="Título (Página Contato)"
                    value={draftConfig.texts.contactPageTitle}
                    onChange={(v) => updateText('contactPageTitle', v)}
                  />
                  <TextAreaField
                    label="Subtítulo (Página Contato)"
                    rows={2}
                    value={draftConfig.texts.contactPageSubtitle}
                    onChange={(v) => updateText('contactPageSubtitle', v)}
                  />
                </div>
              </div>
            )}

            {/* SUB-TAB 2: IMAGENS & LOGO */}
            {subTab === 'imagens' && (
              <div className="space-y-5">
                <div className="border-b border-white/10 pb-3">
                  <h3 className="font-display text-sm font-bold text-white">
                    Logotipo e Imagens do Site
                  </h3>
                  <p className="text-[11px] text-neutral-400">
                    Envie novas imagens (PNG, JPG ou WebP) diretamente para o banco ou informe uma URL HTTPS.
                  </p>
                </div>

                {IMAGE_SLOTS.map((slot) => {
                  const val = draftConfig.images[slot.key];
                  const isUploading = uploadingSlot === slot.key;
                  return (
                    <div
                      key={slot.key}
                      className="space-y-3 rounded-xl border border-white/10 bg-[#0d0d10] p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-semibold text-white">{slot.label}</p>
                          <p className="text-[11px] text-neutral-400">{slot.hint}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const def = cloneDefaultCmsConfig();
                            updateImage(slot.key, slot.allowClear ? '' : def.images[slot.key]);
                          }}
                          className="shrink-0 rounded-lg border border-white/10 px-2.5 py-1 text-[10px] text-neutral-300 hover:border-[#FF6900] hover:text-white"
                        >
                          {slot.allowClear ? 'Remover' : 'Restaurar'}
                        </button>
                      </div>

                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <div className="flex h-20 w-32 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#18181c] p-1">
                          {val ? (
                            <ResolvedImage
                              src={val}
                              alt={slot.label}
                              className="h-full w-full rounded-lg object-contain"
                            />
                          ) : (
                            <span className="text-[10px] text-neutral-500">Nenhuma</span>
                          )}
                        </div>

                        <div className="flex-1 space-y-2">
                          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-[#FF6900]">
                            {isUploading ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Upload className="h-3.5 w-3.5" />
                            )}
                            <span>{isUploading ? 'Enviando...' : 'Enviar do dispositivo'}</span>
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp"
                              className="hidden"
                              disabled={isUploading}
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  void handleUploadImageForSlot(file, slot.key, (uri) =>
                                    updateImage(slot.key, uri)
                                  );
                                }
                                e.target.value = '';
                              }}
                            />
                          </label>

                          <input
                            type="text"
                            value={val}
                            onChange={(e) => updateImage(slot.key, e.target.value)}
                            placeholder="https://... ou media://..."
                            className="w-full rounded-xl border border-white/10 bg-[#16161a] px-3 py-1.5 text-[11px] text-neutral-200 focus:border-[#FF6900] focus:outline-none"
                          />
                        </div>
                      </div>

                      {slot.key === 'logoUrl' && (
                        <TextField
                          label="Texto alternativo da Logo (acessibilidade)"
                          value={draftConfig.images.logoAlt}
                          onChange={(v) => updateImage('logoAlt', v)}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* SUB-TAB 3: APARÊNCIA & ANIMAÇÕES */}
            {subTab === 'aparencia' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div>
                    <h3 className="font-display text-sm font-bold text-white">
                      Identidade Visual, Fontes &amp; Animações
                    </h3>
                    <p className="text-[11px] text-neutral-400">
                      Teste presets prontos ou personalize cada detalhe da experiência.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const def = cloneDefaultCmsConfig();
                      setDraftConfig((prev) => ({ ...prev, appearance: def.appearance }));
                      setDirty(true);
                      showToast('Estilo visual restaurado para o padrão.');
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1.5 text-[11px] text-neutral-300 hover:border-[#FF6900] hover:text-white"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Padrão</span>
                  </button>
                </div>

                {/* Curated Presets */}
                <div className="space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                    Estilos rápidos
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 xl:grid-cols-1">
                    {APPEARANCE_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setDraftConfig((prev) => ({
                            ...prev,
                            appearance: { ...prev.appearance, ...preset.patch },
                          }));
                          setDirty(true);
                        }}
                        className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-[#0d0d10] p-3 text-left transition-colors hover:border-[#FF6900]"
                      >
                        <div>
                          <p className="flex items-center gap-1.5 text-xs font-semibold text-white">
                            <Sparkles className="h-3.5 w-3.5 text-[#FF6900]" />
                            <span>{preset.name}</span>
                          </p>
                          <p className="mt-0.5 text-[11px] text-neutral-400">
                            {preset.description}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Colors */}
                <div className="space-y-3 rounded-xl border border-white/10 bg-[#0d0d10] p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#FF6900]">
                    Paleta de Cores
                  </p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <ColorField
                      label="Cor principal / Destaque"
                      value={draftConfig.appearance.primaryColor}
                      onChange={(v) => updateAppearance('primaryColor', v)}
                    />
                    <ColorField
                      label="Cor dos botões principais"
                      value={draftConfig.appearance.buttonColor}
                      onChange={(v) => updateAppearance('buttonColor', v)}
                    />
                    <ColorField
                      label="Superfície secundária"
                      value={draftConfig.appearance.secondaryColor}
                      onChange={(v) => updateAppearance('secondaryColor', v)}
                    />
                    <ColorField
                      label="Texto (Modo Escuro)"
                      value={draftConfig.appearance.textColorDark}
                      onChange={(v) => updateAppearance('textColorDark', v)}
                    />
                    <ColorField
                      label="Texto (Modo Claro)"
                      value={draftConfig.appearance.textColorLight}
                      onChange={(v) => updateAppearance('textColorLight', v)}
                    />
                  </div>
                </div>

                {/* Typography & Shapes */}
                <div className="space-y-3 rounded-xl border border-white/10 bg-[#0d0d10] p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#FF6900]">
                    Tipografia e Formas
                  </p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[11px] text-neutral-400">
                        Fonte dos Títulos
                      </label>
                      <select
                        value={draftConfig.appearance.headingFont}
                        onChange={(e) =>
                          updateAppearance('headingFont', e.target.value as CmsFontChoice)
                        }
                        className="w-full rounded-xl border border-white/15 bg-[#16161a] px-3 py-2 text-xs text-white"
                      >
                        {CMS_FONT_OPTIONS.map((f) => (
                          <option key={f.value} value={f.value}>
                            {f.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-neutral-400">
                        Fonte do Corpo de Texto
                      </label>
                      <select
                        value={draftConfig.appearance.bodyFont}
                        onChange={(e) =>
                          updateAppearance('bodyFont', e.target.value as CmsFontChoice)
                        }
                        className="w-full rounded-xl border border-white/15 bg-[#16161a] px-3 py-2 text-xs text-white"
                      >
                        {CMS_FONT_OPTIONS.map((f) => (
                          <option key={f.value} value={f.value}>
                            {f.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px]">
                      <span className="text-neutral-400">Tamanho dos títulos</span>
                      <span className="font-mono-tabular text-[#FF6900]">
                        {Math.round(draftConfig.appearance.headingScale * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.85}
                      max={1.25}
                      step={0.05}
                      value={draftConfig.appearance.headingScale}
                      onChange={(e) =>
                        updateAppearance('headingScale', Number(e.target.value))
                      }
                      className="mt-1.5 w-full accent-[#FF6900]"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[11px] text-neutral-400">
                      Arredondamento dos cards e blocos
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          { value: 'sharp', label: 'Preciso (12px)' },
                          { value: 'rounded', label: 'Equilibrado (24px)' },
                          { value: 'pill', label: 'Suave (32px)' },
                        ] as { value: CmsCardRadius; label: string }[]
                      ).map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => updateAppearance('cardRadius', opt.value)}
                          className={`rounded-xl border px-2.5 py-2 text-[11px] font-semibold transition-colors ${
                            draftConfig.appearance.cardRadius === opt.value
                              ? 'border-[#FF6900] bg-[#FF6900]/15 text-white'
                              : 'border-white/10 bg-[#16161a] text-neutral-400 hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Background & Motion */}
                <div className="space-y-3 rounded-xl border border-white/10 bg-[#0d0d10] p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#FF6900]">
                    Fundo, Iluminação e Movimentos
                  </p>

                  <div>
                    <label className="mb-1 block text-[11px] text-neutral-400">
                      Estilo do fundo global
                    </label>
                    <select
                      value={draftConfig.appearance.backgroundStyle}
                      onChange={(e) =>
                        updateAppearance(
                          'backgroundStyle',
                          e.target.value as CmsBackgroundStyle
                        )
                      }
                      className="w-full rounded-xl border border-white/15 bg-[#16161a] px-3 py-2 text-xs text-white"
                    >
                      <option value="cinematic">Cinematográfico Nexo (Padrão)</option>
                      <option value="minimal_dark">Minimalista Sutil</option>
                      <option value="editorial_clean">Editorial Limpo</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <div className="flex justify-between text-[11px]">
                        <span className="text-neutral-400">Intensidade do fundo</span>
                        <span className="font-mono-tabular text-[#FF6900]">
                          {Math.round(draftConfig.appearance.backgroundOpacity * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0.2}
                        max={1.4}
                        step={0.05}
                        value={draftConfig.appearance.backgroundOpacity}
                        onChange={(e) =>
                          updateAppearance('backgroundOpacity', Number(e.target.value))
                        }
                        className="mt-1.5 w-full accent-[#FF6900]"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[11px]">
                        <span className="text-neutral-400">Brilho &amp; Glow</span>
                        <span className="font-mono-tabular text-[#FF6900]">
                          {Math.round(draftConfig.appearance.glowIntensity * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={1.8}
                        step={0.1}
                        value={draftConfig.appearance.glowIntensity}
                        onChange={(e) =>
                          updateAppearance('glowIntensity', Number(e.target.value))
                        }
                        className="mt-1.5 w-full accent-[#FF6900]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[11px] text-neutral-400">
                        Velocidade das animações
                      </label>
                      <select
                        value={draftConfig.appearance.animationSpeed}
                        onChange={(e) =>
                          updateAppearance(
                            'animationSpeed',
                            e.target.value as CmsAnimationSpeed
                          )
                        }
                        className="w-full rounded-xl border border-white/15 bg-[#16161a] px-3 py-2 text-xs text-white"
                      >
                        <option value="slow">Suave / Lenta</option>
                        <option value="normal">Equilibrada (Padrão)</option>
                        <option value="fast">Ágil / Rápida</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-neutral-400">
                        Amplitude de movimento
                      </label>
                      <select
                        value={draftConfig.appearance.animationIntensity}
                        onChange={(e) =>
                          updateAppearance(
                            'animationIntensity',
                            e.target.value as CmsAnimationIntensity
                          )
                        }
                        className="w-full rounded-xl border border-white/15 bg-[#16161a] px-3 py-2 text-xs text-white"
                      >
                        <option value="subtle">Discreta</option>
                        <option value="balanced">Equilibrada (Padrão)</option>
                        <option value="expressive">Expressiva</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2 pt-1 text-xs text-neutral-200 sm:grid-cols-2">
                    {(
                      [
                        { key: 'enableBgAnimations', label: 'Animar fundo global' },
                        { key: 'enableTextAnimations', label: 'Animação de letras/títulos' },
                        { key: 'enableHoverTilt', label: 'Inclinação 3D nos cards' },
                        { key: 'enableCursorGlow', label: 'Luz interativa no cursor' },
                      ] as const
                    ).map((toggle) => (
                      <label
                        key={toggle.key}
                        className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-[#16161a] px-3 py-2"
                      >
                        <span>{toggle.label}</span>
                        <input
                          type="checkbox"
                          checked={draftConfig.appearance[toggle.key]}
                          onChange={(e) => updateAppearance(toggle.key, e.target.checked)}
                          className="h-4 w-4 accent-[#FF6900]"
                        />
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* SUB-TAB 4: SEÇÕES */}
            {subTab === 'secoes' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div>
                    <h3 className="font-display text-sm font-bold text-white">
                      Ordem e Seções da Página Inicial
                    </h3>
                    <p className="text-[11px] text-neutral-400">
                      Reordene, oculte ou crie banners e comunicados extras sem alterar código.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openNewCustomSection}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF6900] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#e55e00]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Nova seção</span>
                  </button>
                </div>

                {editingCustomSection && (
                  <div className="space-y-3 rounded-xl border border-[#FF6900]/45 bg-[#0d0d10] p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-white">
                        {draftConfig.sections.some((s) => s.id === editingCustomSection.id)
                          ? 'Editar seção personalizada'
                          : 'Adicionar seção personalizada'}
                      </p>
                      <button
                        type="button"
                        onClick={() => setEditingCustomSection(null)}
                        className="text-neutral-400 hover:text-white"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-[11px] text-neutral-400">Modelo</label>
                        <select
                          value={editingCustomSection.template}
                          onChange={(e) =>
                            setEditingCustomSection({
                              ...editingCustomSection,
                              template: e.target.value as CustomSectionTemplate,
                            })
                          }
                          className="w-full rounded-xl border border-white/15 bg-[#16161a] px-3 py-2 text-xs text-white"
                        >
                          {CUSTOM_TEMPLATE_LABELS.map((t) => (
                            <option key={t.value} value={t.value}>
                              {t.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <TextField
                        label="Nome interno no editor"
                        value={editingCustomSection.label}
                        onChange={(v) =>
                          setEditingCustomSection({ ...editingCustomSection, label: v })
                        }
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <TextField
                        label="Etiqueta superior (Eyebrow)"
                        value={editingCustomSection.eyebrow}
                        onChange={(v) =>
                          setEditingCustomSection({ ...editingCustomSection, eyebrow: v })
                        }
                      />
                      <TextField
                        label="Selo / Badge (opcional)"
                        value={editingCustomSection.badge}
                        onChange={(v) =>
                          setEditingCustomSection({ ...editingCustomSection, badge: v })
                        }
                      />
                    </div>

                    <TextField
                      label="Título da seção *"
                      value={editingCustomSection.title}
                      onChange={(v) =>
                        setEditingCustomSection({ ...editingCustomSection, title: v })
                      }
                    />
                    <TextAreaField
                      label="Subtítulo"
                      rows={2}
                      value={editingCustomSection.subtitle}
                      onChange={(v) =>
                        setEditingCustomSection({ ...editingCustomSection, subtitle: v })
                      }
                    />
                    <TextAreaField
                      label="Texto complementar (opcional)"
                      rows={2}
                      value={editingCustomSection.body}
                      onChange={(v) =>
                        setEditingCustomSection({ ...editingCustomSection, body: v })
                      }
                    />

                    {/* Custom Section Image Upload */}
                    <div className="space-y-2 rounded-xl border border-white/10 bg-[#141417] p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-neutral-300">
                          Imagem da seção (opcional)
                        </span>
                        {editingCustomSection.imageUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              setEditingCustomSection({ ...editingCustomSection, imageUrl: '' })
                            }
                            className="text-[11px] text-red-300 hover:text-red-200"
                          >
                            Remover
                          </button>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#FF6900]">
                          {uploadingSlot === 'custom_sec' ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Upload className="h-3.5 w-3.5" />
                          )}
                          <span>Enviar imagem</span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                void handleUploadImageForSlot(file, 'custom_sec', (uri) =>
                                  setEditingCustomSection((curr) =>
                                    curr ? { ...curr, imageUrl: uri } : null
                                  )
                                );
                              }
                              e.target.value = '';
                            }}
                          />
                        </label>
                        <input
                          type="text"
                          value={editingCustomSection.imageUrl}
                          onChange={(e) =>
                            setEditingCustomSection({
                              ...editingCustomSection,
                              imageUrl: e.target.value,
                            })
                          }
                          placeholder="https://... ou media://..."
                          className="min-w-[160px] flex-1 rounded-lg border border-white/10 bg-[#0d0d10] px-2.5 py-1.5 text-[11px] text-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <TextField
                        label="Texto do botão (opcional)"
                        value={editingCustomSection.ctaLabel}
                        onChange={(v) =>
                          setEditingCustomSection({ ...editingCustomSection, ctaLabel: v })
                        }
                      />
                      <div>
                        <TextField
                          label="Link do botão (#orcamento, /projetos, https://...)"
                          value={editingCustomSection.ctaUrl}
                          onChange={(v) =>
                            setEditingCustomSection({ ...editingCustomSection, ctaUrl: v })
                          }
                        />
                        <div className="mt-1 flex flex-wrap gap-1">
                          {['#orcamento', '/projetos', '/contato'].map((shortcut) => (
                            <button
                              key={shortcut}
                              type="button"
                              onClick={() =>
                                setEditingCustomSection({
                                  ...editingCustomSection,
                                  ctaUrl: shortcut,
                                })
                              }
                              className="rounded border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] text-neutral-300 hover:border-[#FF6900]"
                            >
                              {shortcut}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setEditingCustomSection(null)}
                        className="rounded-xl border border-white/15 px-3 py-1.5 text-xs text-neutral-300"
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveCustomSection}
                        className="rounded-xl bg-[#FF6900] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#e55e00]"
                      >
                        Aplicar no rascunho
                      </button>
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  {sortedSections.map((sec, idx) => (
                    <div
                      key={sec.id}
                      className={`flex items-center justify-between gap-2 rounded-xl border p-3 ${
                        sec.visible
                          ? 'border-white/10 bg-[#0d0d10]'
                          : 'border-white/5 bg-[#0a0a0c] opacity-65'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono-tabular text-[11px] text-[#FF6900]">
                            #{idx + 1}
                          </span>
                          <p className="truncate text-xs font-semibold text-white">
                            {sec.label || sec.title}
                          </p>
                          {sec.isCustom && (
                            <span className="rounded bg-[#FF6900]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#FF6900]">
                              Extra
                            </span>
                          )}
                        </div>
                        {!sec.visible && (
                          <p className="mt-0.5 text-[10px] text-neutral-500">
                            Oculta na página inicial
                          </p>
                        )}
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMoveSection(idx, -1)}
                          className="rounded-lg border border-white/10 p-1.5 text-neutral-300 hover:border-[#FF6900] disabled:opacity-25"
                          title="Mover para cima"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === sortedSections.length - 1}
                          onClick={() => handleMoveSection(idx, 1)}
                          className="rounded-lg border border-white/10 p-1.5 text-neutral-300 hover:border-[#FF6900] disabled:opacity-25"
                          title="Mover para baixo"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleSectionVisible(sec.id)}
                          className={`rounded-lg border p-1.5 ${
                            sec.visible
                              ? 'border-white/10 text-emerald-400 hover:border-[#FF6900]'
                              : 'border-white/10 text-neutral-500 hover:text-white'
                          }`}
                          title={sec.visible ? 'Ocultar seção' : 'Exibir seção'}
                        >
                          {sec.visible ? (
                            <Eye className="h-3.5 w-3.5" />
                          ) : (
                            <EyeOff className="h-3.5 w-3.5" />
                          )}
                        </button>
                        {sec.isCustom && (
                          <>
                            <button
                              type="button"
                              onClick={() => setEditingCustomSection({ ...sec })}
                              className="rounded-lg border border-white/10 px-2 py-1 text-[11px] text-neutral-200 hover:border-[#FF6900]"
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveCustomSection(sec.id)}
                              className="rounded-lg border border-red-500/25 p-1.5 text-red-400 hover:bg-red-500/15"
                              title="Remover seção personalizada"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SUB-TAB 5: NIX IA */}
            {subTab === 'nix' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div>
                    <h3 className="font-display text-sm font-bold text-white">
                      Personalização da Assistente Nix
                    </h3>
                    <p className="text-[11px] text-neutral-400">
                      Chaves e integração do servidor continuam protegidas automaticamente.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const def = cloneDefaultCmsConfig();
                      setDraftConfig((prev) => ({ ...prev, nix: def.nix }));
                      setDirty(true);
                      showToast('Configurações da Nix restauradas para o padrão.');
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1.5 text-[11px] text-neutral-300 hover:border-[#FF6900] hover:text-white"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Padrão</span>
                  </button>
                </div>

                <TextAreaField
                  label="Mensagem inicial de boas-vindas (dentro do chat)"
                  rows={3}
                  value={draftConfig.nix.welcomeMessage}
                  onChange={(v) => updateNix('welcomeMessage', v)}
                />

                <TextAreaField
                  label="Balão flutuante de convite (junto ao botão da Nix)"
                  rows={2}
                  value={draftConfig.nix.welcomeBubbleText}
                  onChange={(v) => updateNix('welcomeBubbleText', v)}
                />

                <div>
                  <label className="mb-1 block text-[11px] text-neutral-400">
                    Estilo de comunicação da Nix
                  </label>
                  <select
                    value={draftConfig.nix.tone}
                    onChange={(e) => updateNix('tone', e.target.value as NixTone)}
                    className="w-full rounded-xl border border-white/15 bg-[#0d0d10] px-3 py-2 text-xs text-white"
                  >
                    {NIX_TONE_OPTIONS.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <TextAreaField
                  label="Apresentação institucional da empresa para a Nix"
                  rows={3}
                  value={draftConfig.nix.companyInfo}
                  onChange={(v) => updateNix('companyInfo', v)}
                />

                <TextAreaField
                  label="Resumo dos serviços que a Nix explica aos clientes"
                  rows={3}
                  value={draftConfig.nix.servicesSummary}
                  onChange={(v) => updateNix('servicesSummary', v)}
                />

                <TextAreaField
                  label="Informações comerciais autorizadas (prazos, forma de orçamento)"
                  rows={3}
                  value={draftConfig.nix.authorizedCommercialInfo}
                  onChange={(v) => updateNix('authorizedCommercialInfo', v)}
                />

                {/* Starter Prompts */}
                <div className="space-y-2 rounded-xl border border-white/10 bg-[#0d0d10] p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-white">
                      Sugestões iniciais clicáveis ({draftConfig.nix.starterPrompts.length}/5)
                    </p>
                  </div>

                  {draftConfig.nix.starterPrompts.map((prompt, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={prompt}
                        onChange={(e) => {
                          const next = [...draftConfig.nix.starterPrompts];
                          next[idx] = e.target.value;
                          updateNix('starterPrompts', next);
                        }}
                        className="flex-1 rounded-xl border border-white/10 bg-[#16161a] px-3 py-1.5 text-xs text-white"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateNix(
                            'starterPrompts',
                            draftConfig.nix.starterPrompts.filter((_, i) => i !== idx)
                          )
                        }
                        className="rounded-lg border border-red-500/25 p-1.5 text-red-400 hover:bg-red-500/15"
                        title="Remover sugestão"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}

                  {draftConfig.nix.starterPrompts.length < 5 && (
                    <div className="flex gap-2 pt-1">
                      <input
                        type="text"
                        value={newStarterPrompt}
                        onChange={(e) => setNewStarterPrompt(e.target.value)}
                        placeholder="Adicionar nova sugestão rápida..."
                        className="flex-1 rounded-xl border border-white/10 bg-[#16161a] px-3 py-1.5 text-xs text-white"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const v = newStarterPrompt.trim();
                          if (!v) return;
                          updateNix('starterPrompts', [
                            ...draftConfig.nix.starterPrompts,
                            v,
                          ]);
                          setNewStarterPrompt('');
                        }}
                        className="rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#FF6900]"
                      >
                        Adicionar
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* SUB-TAB 6: HISTÓRICO DE VERSÕES */}
            {subTab === 'versoes' && (
              <div className="space-y-4">
                <div className="border-b border-white/10 pb-3">
                  <h3 className="font-display text-sm font-bold text-white">
                    Histórico de Versões Publicadas
                  </h3>
                  <p className="text-[11px] text-neutral-400">
                    Cada publicação cria um ponto de restauração imutável para voltar facilmente a qualquer versão anterior.
                  </p>
                </div>

                {versions.length === 0 ? (
                  <div className="rounded-xl border border-white/10 bg-[#0d0d10] p-6 text-center text-xs text-neutral-400">
                    Nenhuma publicação personalizada registrada ainda. Clique em{' '}
                    <strong className="text-white">Publicar alterações</strong> para criar a primeira versão.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {versions.map((ver) => (
                      <div
                        key={ver.id}
                        className="space-y-2.5 rounded-xl border border-white/10 bg-[#0d0d10] p-3.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="rounded-md bg-[#FF6900]/15 px-2 py-0.5 font-mono-tabular text-[11px] font-bold text-[#FF6900]">
                              v{ver.versionNumber}
                            </span>
                            <span className="text-[11px] text-neutral-400">
                              {formatVersionDate(ver.createdAt)}
                            </span>
                          </div>
                          <span className="truncate text-[11px] text-neutral-500">
                            {ver.adminEmail}
                          </span>
                        </div>

                        <p className="text-xs text-neutral-200">
                          {ver.description || 'Atualização publicada'}
                        </p>

                        <div className="flex flex-wrap gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setDraftConfig(mergeWithDefaultCms(ver.config));
                              setDirty(true);
                              showToast(
                                `Versão v${ver.versionNumber} carregada no rascunho para visualização.`
                              );
                            }}
                            className="rounded-lg border border-white/15 bg-[#16161a] px-2.5 py-1.5 text-[11px] font-semibold text-neutral-200 hover:border-[#FF6900]"
                          >
                            Carregar no rascunho
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setConfirmActionModal({
                                title: `Republicar versão v${ver.versionNumber}?`,
                                description:
                                  'O site público exibirá exatamente a configuração visual e os textos desta versão.',
                                confirmLabel: 'Republicar agora',
                                onConfirm: async () => {
                                  const pub = await adminPublishCms(
                                    mergeWithDefaultCms(ver.config),
                                    adminEmail,
                                    `Restauração da versão v${ver.versionNumber}`
                                  );
                                  setDraftConfig(pub);
                                  setPublishedVersion(pub.version);
                                  setHasUnpublishedDraft(false);
                                  setDirty(false);
                                  const nextList = await adminFetchCmsVersions();
                                  setVersions(nextList);
                                  await onPublicDataUpdated();
                                  showToast(
                                    `Versão restaurada e publicada ao vivo (v${pub.version})!`
                                  );
                                },
                              })
                            }
                            className="rounded-lg bg-[#FF6900]/20 px-2.5 py-1.5 text-[11px] font-semibold text-[#FF6900] hover:bg-[#FF6900] hover:text-white"
                          >
                            Republicar esta versão
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setConfirmActionModal({
                                title: `Remover registro v${ver.versionNumber}?`,
                                description:
                                  'Isso remove apenas este item do histórico, sem afetar o site atual.',
                                confirmLabel: 'Excluir registro',
                                danger: true,
                                onConfirm: async () => {
                                  await adminDeleteCmsVersion(ver.id);
                                  setVersions((curr) => curr.filter((x) => x.id !== ver.id));
                                  showToast('Registro de versão removido.');
                                },
                              })
                            }
                            className="ml-auto rounded-lg border border-red-500/25 px-2 py-1 text-[11px] text-red-400 hover:bg-red-500/15"
                            title="Remover do histórico"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Live Isolated Preview */}
        <div className="xl:col-span-7">
          <div className="rounded-2xl border border-white/10 bg-[#141417] p-3.5 xl:sticky xl:top-4">
            {/* Preview Toolbar */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
              {/* Viewport switcher */}
              <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#0d0d10] p-1">
                {(
                  [
                    { id: 'desktop', icon: Monitor, label: 'Desktop' },
                    { id: 'tablet', icon: Tablet, label: 'Tablet' },
                    { id: 'mobile', icon: Smartphone, label: 'Celular' },
                  ] as const
                ).map((dev) => {
                  const Icon = dev.icon;
                  return (
                    <button
                      key={dev.id}
                      type="button"
                      onClick={() => setPreviewDevice(dev.id)}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        previewDevice === dev.id
                          ? 'bg-[#FF6900] text-white'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">{dev.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Page switcher */}
              <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#0d0d10] p-1">
                {(
                  [
                    { id: 'home', label: 'Início' },
                    { id: 'projetos', label: 'Projetos' },
                    { id: 'contato', label: 'Contato' },
                  ] as const
                ).map((pg) => (
                  <button
                    key={pg.id}
                    type="button"
                    onClick={() => setPreviewPage(pg.id)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      previewPage === pg.id
                        ? 'bg-white/15 text-white'
                        : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    {pg.label}
                  </button>
                ))}
              </div>

              {/* Theme & Maximize */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setPreviewTheme((t) => (t === 'dark' ? 'light' : 'dark'))
                  }
                  className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-[#0d0d10] px-2.5 py-1.5 text-[11px] font-semibold text-neutral-200 hover:border-[#FF6900]"
                  title="Alternar modo claro/escuro na prévia"
                >
                  {previewTheme === 'dark' ? (
                    <Moon className="h-3.5 w-3.5 text-[#FF6900]" />
                  ) : (
                    <Sun className="h-3.5 w-3.5 text-[#FF6900]" />
                  )}
                  <span>{previewTheme === 'dark' ? 'Escuro' : 'Claro'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPreviewExpanded(true)}
                  className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-[#0d0d10] px-2.5 py-1.5 text-[11px] font-semibold text-neutral-200 hover:border-[#FF6900]"
                  title="Ampliar pré-visualização"
                >
                  <Maximize2 className="h-3.5 w-3.5 text-[#FF6900]" />
                </button>
              </div>
            </div>

            {/* Iframe Container */}
            <div className="flex justify-center overflow-hidden rounded-xl border border-white/10 bg-[#080808]">
              <iframe
                ref={iframeRef}
                src="/?cmsPreview=1"
                title="Prévia ao vivo do site Nexo Futuro"
                onLoad={() => syncIframe(iframeRef.current)}
                className={`h-[68vh] min-h-[520px] bg-[#080808] transition-all duration-300 ${previewFrameWidthClass}`}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Expanded Preview Modal */}
      {previewExpanded && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-black/90 p-3 backdrop-blur-md sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label="Pré-visualização completa do rascunho"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/15 bg-[#141417] px-4 py-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-white">
                Pré-visualização do Rascunho
              </span>
              <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#0d0d10] p-0.5">
                {(['home', 'projetos', 'contato'] as const).map((pg) => (
                  <button
                    key={pg}
                    type="button"
                    onClick={() => setPreviewPage(pg)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-semibold capitalize ${
                      previewPage === pg
                        ? 'bg-[#FF6900] text-white'
                        : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    {pg === 'home' ? 'Início' : pg}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() =>
                  setPreviewTheme((t) => (t === 'dark' ? 'light' : 'dark'))
                }
                className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#0d0d10] px-2.5 py-1 text-[11px] font-semibold text-neutral-200"
              >
                {previewTheme === 'dark' ? (
                  <Moon className="h-3.5 w-3.5 text-[#FF6900]" />
                ) : (
                  <Sun className="h-3.5 w-3.5 text-[#FF6900]" />
                )}
                <span>{previewTheme === 'dark' ? 'Modo escuro' : 'Modo claro'}</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setPreviewExpanded(false);
                  setPublishModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF6900] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#e55e00]"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Publicar agora</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewExpanded(false)}
                className="rounded-xl border border-white/15 p-2 text-neutral-300 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-hidden rounded-2xl border border-white/15 bg-[#080808]">
            <iframe
              ref={modalIframeRef}
              src="/?cmsPreview=1"
              title="Pré-visualização em tela cheia"
              onLoad={() => syncIframe(modalIframeRef.current)}
              className="h-full w-full bg-[#080808]"
            />
          </div>
        </div>
      )}

      {/* Publish Confirmation Modal */}
      {publishModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md space-y-4 rounded-2xl border border-white/15 bg-[#161619] p-6 shadow-2xl">
            <h3 className="font-display text-lg font-bold text-white">
              Publicar alterações no site?
            </h3>
            <p className="text-xs leading-relaxed text-neutral-300">
              Todas as mudanças de textos, imagens, visual, seções e comportamento da Nix serão aplicadas imediatamente ao site público e salvas no histórico como{' '}
              <strong className="text-[#FF6900]">v{publishedVersion + 1}</strong>.
            </p>
            <div>
              <label className="mb-1 block text-xs text-neutral-400">
                Resumo desta atualização (opcional)
              </label>
              <input
                type="text"
                value={publishDescription}
                onChange={(e) => setPublishDescription(e.target.value)}
                placeholder="Ex.: Novo texto da apresentação e atualização de cores"
                className="w-full rounded-xl border border-white/15 bg-[#0d0d10] px-3.5 py-2 text-xs text-white focus:border-[#FF6900] focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={publishing}
                onClick={() => setPublishModalOpen(false)}
                className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-neutral-300 hover:text-white"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={publishing}
                onClick={() => void handleConfirmPublish()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF6900] px-5 py-2 text-xs font-semibold text-white hover:bg-[#e55e00]"
              >
                {publishing ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Send className="h-3.5 w-3.5" />
                )}
                <span>Confirmar publicação</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Discard Confirmation Modal */}
      {discardModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md space-y-4 rounded-2xl border border-white/15 bg-[#161619] p-6 shadow-2xl">
            <h3 className="font-display text-lg font-bold text-white">
              Descartar alterações do rascunho?
            </h3>
            <p className="text-xs leading-relaxed text-neutral-300">
              Todas as modificações não publicadas serão descartadas e o editor voltará exatamente para a versão atualmente publicada no site.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={discarding}
                onClick={() => setDiscardModalOpen(false)}
                className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-neutral-300 hover:text-white"
              >
                Voltar
              </button>
              <button
                type="button"
                disabled={discarding}
                onClick={() => void handleConfirmDiscard()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500"
              >
                {discarding && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>Descartar rascunho</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Version Action Confirmation Modal */}
      {confirmActionModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md space-y-4 rounded-2xl border border-white/15 bg-[#161619] p-6 shadow-2xl">
            <h3 className="font-display text-lg font-bold text-white">
              {confirmActionModal.title}
            </h3>
            <p className="text-xs leading-relaxed text-neutral-300">
              {confirmActionModal.description}
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmActionModal(null)}
                className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-neutral-300 hover:text-white"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={async () => {
                  const fn = confirmActionModal.onConfirm;
                  setConfirmActionModal(null);
                  await fn();
                }}
                className={`rounded-xl px-4 py-2 text-xs font-semibold text-white ${
                  confirmActionModal.danger
                    ? 'bg-red-600 hover:bg-red-500'
                    : 'bg-[#FF6900] hover:bg-[#e55e00]'
                }`}
              >
                {confirmActionModal.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function TextField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <div>
      <label className="mb-1 block text-[11px] text-neutral-400">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-white/10 bg-[#16161a] px-3 py-2 text-xs text-white focus:border-[#FF6900] focus:outline-none"
      />
    </div>
  );
}

function TextAreaField({
  label,
  value,
  rows,
  onChange,
}: {
  label: string;
  value: string;
  rows: number;
  onChange: (val: string) => void;
}) {
  return (
    <div>
      <label className="mb-1 block text-[11px] text-neutral-400">{label}</label>
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-white/10 bg-[#16161a] px-3 py-2 text-xs leading-relaxed text-white focus:border-[#FF6900] focus:outline-none"
      />
    </div>
  );
}

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <div>
      <label className="mb-1 block text-[11px] text-neutral-400">{label}</label>
      <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#16161a] px-2.5 py-1.5">
        <input
          type="color"
          value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : '#FF6900'}
          onChange={(e) => onChange(e.target.value)}
          className="h-6 w-8 cursor-pointer rounded border-0 bg-transparent p-0"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          maxLength={7}
          className="w-full bg-transparent font-mono-tabular text-xs text-white focus:outline-none"
        />
      </div>
    </div>
  );
}
