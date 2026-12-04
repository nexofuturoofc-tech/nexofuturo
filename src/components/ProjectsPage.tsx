import { ArrowLeft, Calendar, ExternalLink, Eye, Layers, Search, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import { REAL_PROJECT_CATEGORIES } from '../constants/branding';
import { sanitizeHttpUrl } from '../lib/media';
import type { SiteCmsTexts } from '../types/cms';
import type { PortfolioProject, PublicPageView, RealProject } from '../types/nexo';
import { AnimatedText } from './AnimatedText';
import { ScrollDrawLine, ScrollRevealBlock, TiltCard } from './MotionPrimitives';
import { PortfolioSection } from './PortfolioSection';
import { ResolvedImage } from './ResolvedImage';

interface ProjectsPageProps {
  realProjects: RealProject[];
  demoProjects: PortfolioProject[];
  cmsTexts?: SiteCmsTexts;
  onOpenProject: (projectId: string) => void;
  onRequestSimilar: (siteType: string) => void;
  onNavigateView: (view: PublicPageView, sectionId?: string) => void;
}

export function ProjectsPage({
  realProjects,
  demoProjects,
  cmsTexts,
  onOpenProject,
  onRequestSimilar,
  onNavigateView,
}: ProjectsPageProps) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todos');

  const publishedProjects = useMemo(
    () => realProjects.filter((p) => p.status === 'publicado'),
    [realProjects]
  );

  const availableCategories = useMemo(() => {
    const used = new Set(publishedProjects.map((p) => p.category));
    const ordered = REAL_PROJECT_CATEGORIES.filter((cat) => used.has(cat));
    publishedProjects.forEach((p) => {
      if (!ordered.includes(p.category as (typeof REAL_PROJECT_CATEGORIES)[number])) {
        ordered.push(p.category as (typeof REAL_PROJECT_CATEGORIES)[number]);
      }
    });
    return ['Todos', ...Array.from(new Set(ordered))];
  }, [publishedProjects]);

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return publishedProjects.filter((project) => {
      const matchesCat =
        selectedCategory === 'Todos' || project.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        project.title.toLowerCase().includes(q) ||
        project.summary.toLowerCase().includes(q) ||
        project.category.toLowerCase().includes(q) ||
        project.technologies.some((t) => t.toLowerCase().includes(q)) ||
        project.features.some((f) => f.toLowerCase().includes(q))
      );
    });
  }, [publishedProjects, search, selectedCategory]);

  return (
    <div className="relative z-10 pb-12 pt-10 sm:pt-14">
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onNavigateView('home')}
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-neutral-500 transition-colors hover:text-[#FF6900] dark:text-neutral-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Voltar para Início</span>
        </button>

        <div className="mt-6 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="nexo-cms-accent text-xs font-semibold uppercase tracking-[0.22em]">
              {cmsTexts?.projectsPageEyebrow?.trim() || 'Nossos Projetos'}
            </p>
            <AnimatedText
              as="h1"
              mode="letter"
              text={
                cmsTexts?.projectsPageTitle?.trim() ||
                'Projetos reais desenvolvidos pela Nexo Futuro.'
              }
              highlightWords={['reais']}
              className="font-display mt-3 text-balance text-3xl font-bold leading-[1.06] tracking-tight text-[#080808] dark:text-white sm:text-5xl"
            />
            <p className="mt-4 text-base leading-relaxed text-neutral-700 dark:text-neutral-300">
              {cmsTexts?.projectsPageSubtitle?.trim() ||
                'Esta vitrine apresenta exclusivamente soluções reais publicadas para nossos clientes, separadas das nossas demonstrações interativas logo abaixo.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href="#portfolio"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-black/15 bg-white/85 px-4 py-2.5 text-xs font-semibold text-[#080808] transition-colors hover:border-[#FF6900] hover:text-[#FF6900] dark:border-white/15 dark:bg-[#141416]/90 dark:text-white"
            >
              Ver Demonstrações
            </a>
            <button
              type="button"
              onClick={() => onNavigateView('home', 'orcamento')}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#FF6900] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#e55e00]"
            >
              Solicitar orçamento
            </button>
          </div>
        </div>

        {/* Search & Category Filter */}
        <div className="mt-10 flex flex-col gap-4 rounded-2xl border border-black/10 bg-white/85 p-4 backdrop-blur-xl dark:border-white/10 dark:bg-[#141416]/85 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 md:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por projeto, tecnologia ou recurso..."
              className="w-full rounded-xl border border-black/10 bg-white px-10 py-2.5 text-sm text-[#080808] placeholder:text-neutral-400 focus:border-[#FF6900] focus:outline-none dark:border-white/10 dark:bg-[#0e0e10] dark:text-white"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {availableCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                  selectedCategory === cat
                    ? 'bg-[#FF6900] text-white'
                    : 'text-neutral-600 hover:bg-black/5 hover:text-[#080808] dark:text-neutral-300 dark:hover:bg-white/5 dark:hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <ScrollDrawLine className="mt-8" />

        {filteredProjects.length === 0 ? (
          <ScrollRevealBlock className="mt-10">
            <div className="rounded-3xl border border-black/10 bg-white/85 p-10 text-center backdrop-blur-xl dark:border-white/10 dark:bg-[#141416]/85">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FF6900]/15 text-[#FF6900]">
                <Sparkles className="h-6 w-6" />
              </div>
              <h2 className="font-display mt-4 text-xl font-bold text-[#080808] dark:text-white">
                {publishedProjects.length === 0
                  ? 'Nenhum projeto real publicado no momento'
                  : 'Nenhum projeto encontrado para esse filtro'}
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                {publishedProjects.length === 0
                  ? 'A equipe da Nexo Futuro publica aqui apenas entregas reais autorizadas. Enquanto isso, explore nossas demonstrações interativas logo abaixo ou converse com a Nix.'
                  : 'Tente limpar a busca ou selecionar outra categoria para visualizar mais projetos.'}
              </p>
              {publishedProjects.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setSelectedCategory('Todos');
                  }}
                  className="mt-5 inline-flex items-center rounded-xl bg-[#FF6900] px-4 py-2 text-xs font-semibold text-white hover:bg-[#e55e00]"
                >
                  Mostrar todos os projetos
                </button>
              )}
            </div>
          </ScrollRevealBlock>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project, idx) => {
              const safeLiveUrl = sanitizeHttpUrl(project.liveUrl);
              return (
                <ScrollRevealBlock key={project.id} delay={(idx % 3) * 0.05}>
                  <TiltCard intensity={4} className="h-full">
                    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-black/10 bg-white/88 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#FF6900]/65 hover:shadow-[0_26px_70px_-24px_rgba(255,105,0,0.28)] dark:border-white/10 dark:bg-[#141416]/88 dark:hover:border-[#FF6900]/65">
                      <button
                        type="button"
                        onClick={() => onOpenProject(project.id)}
                        className="relative aspect-[16/10] w-full overflow-hidden border-b border-black/10 bg-[#0d0d10] text-left dark:border-white/10"
                      >
                        {project.coverImage ? (
                          <ResolvedImage
                            src={project.coverImage}
                            alt={project.coverAlt || project.title}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#181818] to-[#080808] text-neutral-500">
                            <Layers className="h-10 w-10 text-[#FF6900]/60" />
                          </div>
                        )}
                      </button>

                      {project.galleryUrls.length > 0 && (
                        <div className="flex items-center gap-1.5 border-b border-black/10 bg-black/[0.02] px-4 py-2 dark:border-white/10 dark:bg-white/[0.02]">
                          {project.galleryUrls.slice(0, 4).map((url, gIdx) => (
                            <div
                              key={`${project.id}-gal-${gIdx}`}
                              className="h-8 w-12 overflow-hidden rounded-md border border-black/10 bg-[#0d0d10] dark:border-white/10"
                            >
                              <ResolvedImage
                                src={url}
                                alt={project.galleryAlts[gIdx] || `${project.title} foto ${gIdx + 1}`}
                                className="h-full w-full object-cover"
                              />
                            </div>
                          ))}
                          {project.galleryUrls.length > 4 && (
                            <span className="ml-auto text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                              +{project.galleryUrls.length - 4} imagens
                            </span>
                          )}
                        </div>
                      )}

                      <div className="flex flex-1 flex-col p-6">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-[#FF6900]">{project.category}</span>
                          {project.completionDate && (
                            <span className="inline-flex items-center gap-1 text-neutral-500 dark:text-neutral-400">
                              <Calendar className="h-3 w-3 text-[#FF6900]" />
                              {project.completionDate}
                            </span>
                          )}
                        </div>

                        <h2 className="font-display mt-2 text-xl font-bold tracking-tight text-[#080808] transition-colors group-hover:text-[#FF6900] dark:text-white">
                          {project.title}
                        </h2>

                        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                          {project.summary}
                        </p>

                        {(project.features.length > 0 || project.technologies.length > 0) && (
                          <div className="mt-4 space-y-1.5 border-t border-black/10 pt-3 text-xs text-neutral-500 dark:border-white/10 dark:text-neutral-400">
                            {project.features.length > 0 && (
                              <p className="truncate">
                                <span className="font-semibold text-neutral-700 dark:text-neutral-200">
                                  Recursos:
                                </span>{' '}
                                {project.features.slice(0, 3).join(' · ')}
                              </p>
                            )}
                            {project.technologies.length > 0 && (
                              <p className="truncate">
                                <span className="font-semibold text-neutral-700 dark:text-neutral-200">
                                  Stack:
                                </span>{' '}
                                {project.technologies.slice(0, 4).join(' · ')}
                              </p>
                            )}
                          </div>
                        )}

                        <div className="mt-5 flex flex-wrap gap-2.5">
                          <button
                            type="button"
                            onClick={() => onOpenProject(project.id)}
                            className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#080808] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#FF6900] dark:border dark:border-white/15"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>Ver detalhes</span>
                          </button>

                          {safeLiveUrl && (
                            <a
                              href={safeLiveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-black/15 bg-white px-4 py-2 text-xs font-semibold text-[#080808] transition-colors hover:border-[#FF6900] hover:text-[#FF6900] dark:border-white/15 dark:bg-[#181818] dark:text-white"
                            >
                              <span>Visitar site</span>
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    </article>
                  </TiltCard>
                </ScrollRevealBlock>
              );
            })}
          </div>
        )}
      </section>

      {/* Clearly Separated Interactive Demonstrations Section */}
      <div className="mt-14 border-t border-black/10 pt-6 dark:border-white/10">
        <PortfolioSection
          projects={demoProjects}
          cmsTexts={cmsTexts}
          onRequestSimilar={onRequestSimilar}
        />
      </div>
    </div>
  );
}
