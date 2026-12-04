import { Menu, Moon, Sun, X } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { useEffect, useState } from 'react';
import type { PublicPageView } from '../types/nexo';
import { OfficialLogo } from './OfficialLogo';

interface NavbarProps {
  theme: 'dark' | 'light';
  activeView: PublicPageView;
  logoUrl?: string;
  logoAlt?: string;
  ctaText?: string;
  onToggleTheme: () => void;
  onNavigateView: (view: PublicPageView, sectionId?: string) => void;
  onOpenAdmin: () => void;
}

export function Navbar({
  theme,
  activeView,
  logoUrl,
  logoAlt,
  ctaText,
  onToggleTheme,
  onNavigateView,
  onOpenAdmin,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const effectiveCta = ctaText?.trim() || 'Solicitar orçamento';

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNav = (view: PublicPageView, sectionId?: string) => {
    setMobileOpen(false);
    onNavigateView(view, sectionId);
  };

  const navItems: {
    key: string;
    label: string;
    view: PublicPageView;
    sectionId?: string;
    isActive?: boolean;
  }[] = [
    { key: 'inicio', label: 'Início', view: 'home', sectionId: 'inicio', isActive: activeView === 'home' },
    { key: 'sobre', label: 'Sobre', view: 'home', sectionId: 'sobre' },
    { key: 'servicos', label: 'Soluções', view: 'home', sectionId: 'servicos' },
    {
      key: 'projetos',
      label: 'Projetos',
      view: 'projetos',
      isActive: activeView === 'projetos' || activeView === 'projeto-detalhe',
    },
    {
      key: 'contato',
      label: 'Contato',
      view: 'contato',
      isActive: activeView === 'contato',
    },
  ];

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6 lg:px-8">
      <div
        className={`relative mx-auto flex max-w-7xl items-center justify-between gap-4 rounded-2xl border px-4 py-2 transition-all duration-300 sm:gap-5 sm:px-6 ${
          scrolled
            ? 'border-black/10 bg-white/92 shadow-[0_20px_50px_-24px_rgba(8,8,8,0.22)] backdrop-blur-xl dark:border-white/15 dark:bg-[#101012]/92 dark:shadow-[0_20px_50px_-18px_rgba(0,0,0,0.95)]'
            : 'border-black/10 bg-white/84 backdrop-blur-xl dark:border-white/12 dark:bg-[#0d0d10]/84'
        }`}
      >
        {/* Precision Top Scroll Indicator */}
        {!prefersReducedMotion && (
          <motion.div
            aria-hidden="true"
            style={{ scaleX }}
            className="pointer-events-none absolute inset-x-4 top-0 h-[2px] origin-left rounded-full bg-gradient-to-r from-[#FF6900] via-[#ff9248] to-[#FF6900]"
          />
        )}

        {/* Zone 1: Transparent Official Nexo Futuro Logo directly over header */}
        <a
          href="#inicio"
          onClick={(e) => {
            e.preventDefault();
            handleNav('home', 'inicio');
          }}
          className="shrink-0 whitespace-nowrap transition-transform duration-200 hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6900]"
          aria-label="Nexo Futuro — Página inicial"
        >
          <OfficialLogo src={logoUrl} alt={logoAlt} imgClassName="h-11 sm:h-12" />
        </a>

        {/* Zone 2: Updated Minimalist Main Menu */}
        <nav
          className="hidden items-center gap-5 text-[13.5px] font-medium text-neutral-600 dark:text-neutral-300 xl:gap-6 lg:flex"
          aria-label="Navegação principal"
        >
          {navItems.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => handleNav(item.view, item.sectionId)}
              className={`relative shrink-0 whitespace-nowrap py-1 transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-[1.5px] after:bg-[#FF6900] after:transition-transform after:duration-200 ${
                item.isActive
                  ? 'font-semibold text-[#080808] after:scale-x-100 dark:text-white'
                  : 'after:scale-x-0 hover:text-[#080808] hover:after:scale-x-100 dark:hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={onOpenAdmin}
            className="shrink-0 whitespace-nowrap py-1 text-neutral-400 transition-colors hover:text-[#FF6900]"
          >
            Admin
          </button>
        </nav>

        {/* Zone 3: Theme Switch & Highlighted Quote CTA */}
        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-black/10 bg-black/[0.04] text-[#080808] transition-all duration-200 hover:border-[#FF6900]/60 hover:text-[#FF6900] dark:border-white/10 dark:bg-white/[0.06] dark:text-neutral-200 dark:hover:border-[#FF6900]/60"
            aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
            title={theme === 'dark' ? 'Alternar para modo claro' : 'Alternar para modo escuro'}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => handleNav('home', 'orcamento')}
            className="nexo-cms-btn hidden shrink-0 items-center justify-center whitespace-nowrap rounded-xl px-5 py-2.5 text-xs font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 sm:inline-flex"
          >
            {effectiveCta}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-black/10 bg-black/[0.04] text-[#080808] dark:border-white/10 dark:bg-[#181818] dark:text-white lg:hidden"
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Menu Sheet */}
      {mobileOpen && (
        <div className="mx-auto mt-2 max-w-7xl rounded-2xl border border-black/10 bg-white/96 p-4 shadow-2xl backdrop-blur-xl dark:border-white/15 dark:bg-[#101012]/96 lg:hidden">
          <nav className="flex flex-col gap-1.5" aria-label="Menu móvel">
            {navItems.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => handleNav(item.view, item.sectionId)}
                className={`flex min-h-11 items-center rounded-xl px-3.5 py-2 text-left text-base font-medium transition-colors ${
                  item.isActive
                    ? 'bg-[#FF6900]/12 font-semibold text-[#FF6900]'
                    : 'text-neutral-700 hover:bg-black/5 hover:text-[#080808] dark:text-neutral-200 dark:hover:bg-white/5 dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAdmin();
              }}
              className="flex min-h-11 items-center rounded-xl px-3.5 py-2 text-left text-base font-medium text-neutral-500 hover:bg-black/5 hover:text-[#FF6900] dark:text-neutral-400 dark:hover:bg-white/5"
            >
              Painel Administrativo
            </button>
            <button
              type="button"
              onClick={() => handleNav('home', 'orcamento')}
              className="nexo-cms-btn mt-2 flex min-h-11 items-center justify-center rounded-xl px-4 py-3 text-sm font-semibold text-white"
            >
              {effectiveCta}
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
