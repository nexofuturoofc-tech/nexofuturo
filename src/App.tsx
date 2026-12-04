/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { onAuthStateChanged, type User } from 'firebase/auth';
import { MotionConfig } from 'motion/react';
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { AdminLoginView } from './components/AdminLoginView';
import { CinematicBackground } from './components/CinematicBackground';
import { ContactPage } from './components/ContactPage';
import { CustomCmsSection } from './components/CustomCmsSections';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { InteractiveCursor } from './components/InteractiveCursor';
import { Navbar } from './components/Navbar';
import { NexoAssistant } from './components/NexoAssistant';
import { PortfolioSection } from './components/PortfolioSection';
import { PossibilitiesSection } from './components/PossibilitiesSection';
import { PrivacyModal } from './components/PrivacyModal';
import { ProjectDetailPage } from './components/ProjectDetailPage';
import { ProjectsPage } from './components/ProjectsPage';
import { QuoteFormSection } from './components/QuoteFormSection';
import { RealProjectsHomeSection } from './components/RealProjectsHomeSection';
import { ServicesSection } from './components/ServicesSection';
import { SplashLoader } from './components/SplashLoader';
import {
  DEFAULT_COMPANY_SETTINGS,
  DEFAULT_PORTFOLIO_PROJECTS,
  DEFAULT_SERVICES,
} from './constants/branding';
import { cloneDefaultCmsConfig, mergeWithDefaultCms } from './constants/cmsDefaults';
import { CmsAppearanceProvider } from './lib/CmsAppearanceContext';
import { buildCmsRootStyle } from './lib/cmsTheme';
import {
  auth,
  checkAdminAccess,
  fetchCompanySettings,
  fetchPublishedCms,
  fetchPublicPortfolio,
  fetchPublicRealProjects,
  fetchPublicServices,
  preloadPublishedMediaAssets,
  signOutAdmin,
  testConnection,
} from './lib/firebase';
import type { SiteCmsConfig } from './types/cms';
import type {
  CompanySettings,
  PortfolioProject,
  PublicPageView,
  QuoteDraft,
  RealProject,
  ServiceItem,
} from './types/nexo';

// On-demand lazy loading for AdminDashboard to keep public bundle lean and fast
const AdminDashboard = lazy(() =>
  import('./components/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);

const THEME_STORAGE_KEY = 'nexo_futuro_theme';

function getInitialTheme(): 'dark' | 'light' {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage access failures in private/restricted browsers
  }
  return 'dark';
}

function isPreviewModeParam(): boolean {
  try {
    return new URLSearchParams(window.location.search).get('cmsPreview') === '1';
  } catch {
    return false;
  }
}

function NexoFuturoApp() {
  const isCmsPreview = useMemo(() => isPreviewModeParam(), []);
  const [showSplash, setShowSplash] = useState(!isCmsPreview);
  const [view, setView] = useState<PublicPageView>('home');
  const [selectedRealProjectId, setSelectedRealProjectId] = useState<string | null>(null);
  const [theme, setTheme] = useState<'dark' | 'light'>(getInitialTheme);

  const [settings, setSettings] = useState<CompanySettings>(DEFAULT_COMPANY_SETTINGS);
  const [services, setServices] = useState<ServiceItem[]>(() =>
    DEFAULT_SERVICES.map((s) => ({ ...s }))
  );
  const [portfolio, setPortfolio] = useState<PortfolioProject[]>(() =>
    DEFAULT_PORTFOLIO_PROJECTS.map((p) => ({ ...p }))
  );
  const [realProjects, setRealProjects] = useState<RealProject[]>([]);
  const [publishedCms, setPublishedCms] = useState<SiteCmsConfig>(() => cloneDefaultCmsConfig());
  const [previewCms, setPreviewCms] = useState<SiteCmsConfig | null>(null);

  const [preselectedSiteType, setPreselectedSiteType] = useState<string | undefined>(undefined);
  const [aiDraft, setAiDraft] = useState<QuoteDraft | null>(null);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [externalNixPrompt, setExternalNixPrompt] = useState<{
    id: number;
    text: string;
  } | null>(null);
  const [privacyOpen, setPrivacyOpen] = useState(false);

  // Auth state
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const activeCms = isCmsPreview && previewCms ? previewCms : publishedCms;

  useEffect(() => {
    const root = document.documentElement;
    const useDark = view === 'admin' || theme === 'dark';
    root.classList.toggle('dark', useDark);

    if (!isCmsPreview) {
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, theme);
      } catch {
        // Ignore storage errors
      }
    }
  }, [isCmsPreview, theme, view]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const loadPublicData = useCallback(async () => {
    try {
      const [cfg, svcs, proj, real, cms] = await Promise.all([
        fetchCompanySettings(),
        fetchPublicServices(),
        fetchPublicPortfolio(),
        fetchPublicRealProjects(),
        fetchPublishedCms(),
        preloadPublishedMediaAssets().catch(() => {}),
      ]);
      setSettings(cfg);
      setServices(svcs);
      setPortfolio(proj);
      setRealProjects(real);
      setPublishedCms(cms);
    } catch (err) {
      console.error('Erro ao carregar dados públicos:', err);
    }
  }, []);

  useEffect(() => {
    const timer = isCmsPreview ? undefined : setTimeout(() => setShowSplash(false), 950);
    testConnection();
    loadPublicData();

    const unsub = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user);
      if (user) {
        const authorized = await checkAdminAccess(user);
        setIsAdmin(authorized);
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });

    return () => {
      if (timer) clearTimeout(timer);
      unsub();
    };
  }, [isCmsPreview, loadPublicData]);

  // Isolated iframe real-time CMS preview sync (origin-checked)
  useEffect(() => {
    if (!isCmsPreview) return;

    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data as {
        type?: string;
        cms?: Partial<SiteCmsConfig>;
        theme?: 'dark' | 'light';
        previewView?: PublicPageView;
      } | null;

      if (!data || data.type !== 'NEXO_CMS_PREVIEW_SYNC') return;

      if (data.cms) {
        setPreviewCms(mergeWithDefaultCms(data.cms));
      }
      if (data.theme === 'dark' || data.theme === 'light') {
        setTheme(data.theme);
      }
      if (
        data.previewView === 'home' ||
        data.previewView === 'projetos' ||
        data.previewView === 'contato'
      ) {
        setView(data.previewView);
      }
    };

    window.addEventListener('message', handleMessage);
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: 'NEXO_CMS_PREVIEW_READY' }, window.location.origin);
    }

    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, [isCmsPreview]);

  const navigateView = useCallback((nextView: PublicPageView, sectionId?: string) => {
    setView(nextView);
    if (nextView !== 'projeto-detalhe') {
      setSelectedRealProjectId(null);
    }
    setTimeout(() => {
      if (nextView === 'home' && sectionId) {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 60);
  }, []);

  const openProjectDetail = useCallback((projectId: string) => {
    setSelectedRealProjectId(projectId);
    setView('projeto-detalhe');
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 50);
  }, []);

  const handleSelectServiceForQuote = (siteType: string) => {
    setPreselectedSiteType(siteType);
    navigateView('home', 'orcamento');
  };

  const handleApplyQuoteDraft = (draft: QuoteDraft) => {
    setAiDraft(draft);
    navigateView('home', 'orcamento');
  };

  const handleDiscussIdeaWithNix = (ideaPrompt: string) => {
    setAssistantOpen(true);
    setExternalNixPrompt({ id: Date.now(), text: ideaPrompt });
  };

  if (view === 'admin' && !isCmsPreview) {
    if (!authReady) {
      return <SplashLoader visible={true} />;
    }
    if (!authUser || !isAdmin) {
      return (
        <AdminLoginView
          unauthorizedEmail={authUser && !isAdmin ? authUser.email : null}
          onBackToSite={() => navigateView('home')}
          onSignOut={signOutAdmin}
        />
      );
    }
    return (
      <Suspense fallback={<SplashLoader visible={true} />}>
        <AdminDashboard
          adminEmail={authUser.email || 'Administrador'}
          onBackToSite={() => navigateView('home')}
          onSignOut={signOutAdmin}
          onPublicDataUpdated={loadPublicData}
        />
      </Suspense>
    );
  }

  const activeRealProject =
    selectedRealProjectId
      ? realProjects.find((p) => p.id === selectedRealProjectId) || null
      : null;

  const sortedVisibleHomeSections = [...activeCms.sections]
    .filter((s) => s.visible !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  const cmsRootStyle = buildCmsRootStyle(activeCms.appearance, theme);

  return (
    <CmsAppearanceProvider value={activeCms.appearance}>
      <div style={cmsRootStyle} className="relative min-h-screen">
        <CinematicBackground
          theme={theme}
          customBgImage={activeCms.images.backgroundCustomImage}
        />
        <InteractiveCursor theme={theme} />
        {!isCmsPreview && <SplashLoader visible={showSplash} />}

        <div className="relative z-10">
          <Navbar
            theme={theme}
            activeView={view}
            logoUrl={activeCms.images.logoUrl}
            logoAlt={activeCms.images.logoAlt}
            ctaText={activeCms.texts.navbarCtaText}
            onToggleTheme={toggleTheme}
            onNavigateView={navigateView}
            onOpenAdmin={() => {
              if (!isCmsPreview) navigateView('admin');
            }}
          />

          <main>
            {view === 'home' &&
              sortedVisibleHomeSections.map((section) => {
                if (section.isCustom) {
                  return (
                    <CustomCmsSection
                      key={section.id}
                      section={section}
                      onNavigateView={navigateView}
                    />
                  );
                }

                switch (section.id) {
                  case 'hero':
                    return (
                      <HeroSection
                        key={section.id}
                        settings={settings}
                        cmsTexts={activeCms.texts}
                        cmsImages={activeCms.images}
                        splashVisible={showSplash}
                        onStartQuote={() => navigateView('home', 'orcamento')}
                        onExplorePossibilities={() => navigateView('home', 'possibilidades')}
                      />
                    );
                  case 'sobre':
                    return (
                      <AboutSection
                        key={section.id}
                        settings={settings}
                        cmsTexts={activeCms.texts}
                        cmsImages={activeCms.images}
                        onStartQuote={() => navigateView('home', 'orcamento')}
                      />
                    );
                  case 'servicos':
                    return (
                      <ServicesSection
                        key={section.id}
                        services={services}
                        cmsTexts={activeCms.texts}
                        onSelectServiceForQuote={handleSelectServiceForQuote}
                      />
                    );
                  case 'possibilidades':
                    return (
                      <PossibilitiesSection
                        key={section.id}
                        cmsTexts={activeCms.texts}
                        onDiscussIdeaWithNix={handleDiscussIdeaWithNix}
                        onStartQuoteWithType={handleSelectServiceForQuote}
                      />
                    );
                  case 'projetos-reais':
                    return (
                      <RealProjectsHomeSection
                        key={section.id}
                        projects={realProjects}
                        cmsTexts={activeCms.texts}
                        onOpenProject={openProjectDetail}
                        onNavigateView={navigateView}
                      />
                    );
                  case 'portfolio':
                    return (
                      <PortfolioSection
                        key={section.id}
                        projects={portfolio}
                        cmsTexts={activeCms.texts}
                        onRequestSimilar={handleSelectServiceForQuote}
                      />
                    );
                  case 'orcamento':
                    return (
                      <QuoteFormSection
                        key={section.id}
                        cmsTexts={activeCms.texts}
                        preselectedSiteType={preselectedSiteType}
                        aiDraft={aiDraft}
                        onClearAiDraft={() => setAiDraft(null)}
                        onOpenAssistant={() => setAssistantOpen(true)}
                      />
                    );
                  default:
                    return null;
                }
              })}

            {view === 'projetos' && (
              <ProjectsPage
                realProjects={realProjects}
                demoProjects={portfolio}
                cmsTexts={activeCms.texts}
                onOpenProject={openProjectDetail}
                onRequestSimilar={handleSelectServiceForQuote}
                onNavigateView={navigateView}
              />
            )}

            {view === 'projeto-detalhe' && (
              <ProjectDetailPage
                project={activeRealProject}
                onBackToProjects={() => navigateView('projetos')}
                onRequestSimilar={handleSelectServiceForQuote}
                onNavigateView={navigateView}
              />
            )}

            {view === 'contato' && (
              <ContactPage
                settings={settings}
                cmsTexts={activeCms.texts}
                onNavigateView={navigateView}
                onOpenAssistant={() => setAssistantOpen(true)}
              />
            )}
          </main>

          <Footer
            settings={settings}
            logoUrl={activeCms.images.logoUrl}
            logoAlt={activeCms.images.logoAlt}
            rightsText={activeCms.texts.footerRightsText}
            onNavigateView={navigateView}
            onOpenPrivacy={() => setPrivacyOpen(true)}
            onOpenAdmin={() => {
              if (!isCmsPreview) navigateView('admin');
            }}
          />
        </div>

        <FloatingWhatsApp whatsappNumber={settings.whatsappNumber} />

        <NexoAssistant
          open={assistantOpen}
          onToggle={() => setAssistantOpen((prev) => !prev)}
          services={services}
          realProjects={realProjects}
          settings={settings}
          nixConfig={activeCms.nix}
          onApplyQuoteDraft={handleApplyQuoteDraft}
          onNavigateView={navigateView}
          externalPromptRequest={externalNixPrompt}
          onConsumeExternalPrompt={() => setExternalNixPrompt(null)}
        />

        <PrivacyModal
          open={privacyOpen}
          onClose={() => setPrivacyOpen(false)}
          policyText={settings.privacyPolicyText}
        />
      </div>
    </CmsAppearanceProvider>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <NexoFuturoApp />
      </MotionConfig>
    </ErrorBoundary>
  );
}
