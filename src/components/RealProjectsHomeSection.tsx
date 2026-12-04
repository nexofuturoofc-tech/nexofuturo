import { ArrowRight, Calendar, ExternalLink, Eye, Layers, Sparkles } from 'lucide-react';
import { sanitizeHttpUrl } from '../lib/media';
import type { SiteCmsTexts } from '../types/cms';
import type { PublicPageView, RealProject } from '../types/nexo';
import { AnimatedText } from './AnimatedText';
import { ScrollDrawLine, ScrollRevealBlock, TiltCard } from './MotionPrimitives';
import { ResolvedImage } from './ResolvedImage';

interface RealProjectsHomeSectionProps {
  projects: RealProject[];
  cmsTexts?: SiteCmsTexts;
  onOpenProject: (projectId: string) => void;
  onNavigateView: (view: PublicPageView, sectionId?: string) => void;
}

export function RealProjectsHomeSection({
  projects,
  cmsTexts,
  onOpenProject,
  onNavigateView,
}: RealProjectsHomeSectionProps) {
  const published = projects.filter((p) => p.status === 'publicado');
  const featuredList = published.filter((p) => p.featured);
  const displayProjects = (featuredList.length > 0 ? featuredList : published).slice(0, 6);
  const eyebrow = cmsTexts?.realProjectsEyebrow?.trim() || 'Portfólio Oficial';
  const title = cmsTexts?.realProjectsTitle?.trim() || 'Projetos que ganharam vida.';
  const subtitle =
    cmsTexts?.realProjectsSubtitle?.trim() ||
    'Conheça sites, sistemas e plataformas reais entregues pela Nexo Futuro — publicados diretamente após validação técnica e autorização.';

  return (
    <section
      id="projetos-reais"
      className="relative overflow-hidden bg-transparent py-20 sm:py-28"
    >
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <ScrollRevealBlock direction="left">
              <p className="nexo-cms-accent text-xs font-semibold uppercase tracking-[0.22em]">
                {eyebrow}
              </p>
            </ScrollRevealBlock>
            <AnimatedText
              as="h2"
              mode="letter"
              text={title}
              highlightWords={['vida']}
              className="font-display mt-4 text-balance text-3xl font-bold leading-[1.08] tracking-tight text-[#080808] dark:text-white sm:text-5xl"
            />
            <ScrollRevealBlock delay={0.08}>
              <p className="mt-4 text-base leading-relaxed text-neutral-700 dark:text-neutral-300">
                {subtitle}
              </p>
            </ScrollRevealBlock>
          </div>

          <ScrollRevealBlock direction="right" className="shrink-0">
            <button
              type="button"
              onClick={() => onNavigateView('projetos')}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-black/15 bg-white/85 px-5 py-3 text-sm font-semibold text-[#080808] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FF6900] hover:text-[#FF6900] dark:border-white/15 dark:bg-[#141416]/90 dark:text-white dark:hover:border-[#FF6900]"
            >
              <span>Ver todos os projetos</span>
              <ArrowRight className="h-4 w-4 text-[#FF6900]" />
            </button>
          </ScrollRevealBlock>
        </div>

        <ScrollDrawLine className="mt-10" />

        {displayProjects.length === 0 ? (
          <ScrollRevealBlock delay={0.1} className="mt-10">
            <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-black/10 bg-white/84 p-8 backdrop-blur-xl dark:border-white/10 dark:bg-[#141416]/86 sm:flex-row sm:items-center sm:p-10">
              <div className="max-w-xl">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#FF6900]">
                  <Sparkles className="h-4 w-4" />
                  <span>Vitrine de Projetos Reais</span>
                </div>
                <h3 className="font-display mt-2 text-xl font-bold text-[#080808] dark:text-white sm:text-2xl">
                  Nossos próximos projetos publicados aparecerão aqui automaticamente.
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                  Enquanto nossa curadoria atualiza novas entregas autorizadas, explore nossas
                  demonstrações interativas ou solicite um orçamento sob medida para sua ideia.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => onNavigateView('projetos')}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#FF6900] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#e55e00]"
                >
                  <span>Explorar Nossos projetos</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </ScrollRevealBlock>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {displayProjects.map((project, idx) => {
              const safeLiveUrl = sanitizeHttpUrl(project.liveUrl);
              return (
                <ScrollRevealBlock key={project.id} delay={(idx % 3) * 0.06}>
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

                      {/* Small Gallery Preview Strip if extra images exist */}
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

                        <h3 className="font-display mt-2 text-xl font-bold tracking-tight text-[#080808] transition-colors group-hover:text-[#FF6900] dark:text-white">
                          {project.title}
                        </h3>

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
      </div>
    </section>
  );
}
