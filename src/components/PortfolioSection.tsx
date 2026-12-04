import { Laptop, Monitor, Play, Smartphone } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { lazy, Suspense, useMemo, useState } from 'react';
import type { SiteCmsTexts } from '../types/cms';
import type { PortfolioProject } from '../types/nexo';
import { AnimatedText } from './AnimatedText';
import { ScrollDrawLine, ScrollRevealBlock, TiltCard } from './MotionPrimitives';
import { ServiceVisual } from './ServiceVisual';

const PortfolioDemoModal = lazy(() =>
  import('./PortfolioDemoModal').then((m) => ({ default: m.PortfolioDemoModal }))
);

interface PortfolioSectionProps {
  projects: PortfolioProject[];
  cmsTexts?: SiteCmsTexts;
  onRequestSimilar: (siteType: string) => void;
}

type MockupDevice = 'desktop' | 'laptop' | 'mobile';

function resolveDeviceType(project: PortfolioProject, index: number): MockupDevice {
  if (project.demoType === 'recipes' || project.demoType === 'championship') return 'mobile';
  if (project.demoType === 'ecommerce' || project.demoType === 'admin_system') return 'laptop';
  if (project.demoType === 'restaurant' || project.demoType === 'corporate') return 'desktop';
  const cycle: MockupDevice[] = ['desktop', 'laptop', 'mobile'];
  return cycle[index % cycle.length];
}

function DeviceMockupStage({
  project,
  device,
}: {
  project: PortfolioProject;
  device: MockupDevice;
}) {
  if (device === 'mobile') {
    return (
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#161616] via-[#101010] to-[#080808] px-4 py-4">
        <div className="absolute right-5 top-5 h-3/4 w-3/4 overflow-hidden rounded-xl border border-white/10 opacity-45 blur-[0.4px] transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-0.5">
          <ServiceVisual imageKey={project.imageKey} title={project.title} />
        </div>

        <div className="relative z-10 flex h-[92%] w-[144px] flex-col overflow-hidden rounded-[22px] border-[3px] border-neutral-700/80 bg-[#080808] shadow-[0_22px_55px_rgba(0,0,0,0.9)] transition-transform duration-500 group-hover:-translate-y-1.5 group-hover:scale-[1.03]">
          <div className="flex items-center justify-center bg-[#0d0d0d] py-1.5">
            <span className="h-1.5 w-10 rounded-full bg-neutral-700" />
          </div>
          <div className="relative flex-1 overflow-hidden">
            <ServiceVisual imageKey={project.imageKey} title={project.title} />
          </div>
          <div className="flex items-center justify-center bg-[#0d0d0d] py-1.5">
            <span className="h-1 w-9 rounded-full bg-white/30" />
          </div>
        </div>
      </div>
    );
  }

  if (device === 'laptop') {
    return (
      <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#161616] via-[#101010] to-[#080808] px-5 pt-5 pb-3">
        <div className="relative flex w-full max-w-[340px] flex-1 flex-col overflow-hidden rounded-t-xl border-[2px] border-neutral-700/75 bg-[#080808] shadow-2xl transition-transform duration-500 group-hover:-translate-y-1">
          <div className="flex h-3.5 items-center justify-center border-b border-white/10 bg-[#121212]">
            <span className="h-1 w-1 rounded-full bg-neutral-600" />
          </div>
          <div className="relative flex-1 overflow-hidden">
            <ServiceVisual imageKey={project.imageKey} title={project.title} />
          </div>
        </div>
        <div className="h-2.5 w-[96%] max-w-[366px] rounded-b-lg border-x border-b border-white/15 bg-gradient-to-b from-neutral-600 to-neutral-900 shadow-lg">
          <div className="mx-auto h-1 w-12 rounded-b-sm bg-neutral-950/80" />
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#161616] via-[#101010] to-[#080808] px-4 pt-4 pb-3">
      <div className="relative flex h-full w-full flex-col overflow-hidden rounded-xl border border-white/15 bg-[#080808] shadow-2xl transition-transform duration-500 group-hover:-translate-y-1">
        <div className="flex items-center justify-between border-b border-white/10 bg-[#131313] px-3 py-1.5">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-neutral-600" />
            <span className="h-2 w-2 rounded-full bg-neutral-600" />
            <span className="h-2 w-2 rounded-full bg-[#FF6900]/85" />
          </div>
          <span className="truncate rounded-md bg-black/50 px-2.5 py-0.5 font-mono-tabular text-[10px] text-neutral-400">
            nexo.demo/{project.category.toLowerCase().replace(/\s+/g, '-')}
          </span>
          <span className="w-6" aria-hidden="true" />
        </div>
        <div className="relative flex-1 overflow-hidden">
          <ServiceVisual imageKey={project.imageKey} title={project.title} />
        </div>
      </div>
    </div>
  );
}

export function PortfolioSection({
  projects,
  cmsTexts,
  onRequestSimilar,
}: PortfolioSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [activeDemo, setActiveDemo] = useState<PortfolioProject | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category)));
    return ['Todos', ...unique];
  }, [projects]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'Todos') return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [projects, selectedCategory]);

  const deviceLabels: Record<MockupDevice, { icon: typeof Monitor; label: string }> = {
    desktop: { icon: Monitor, label: 'Desktop' },
    laptop: { icon: Laptop, label: 'Notebook' },
    mobile: { icon: Smartphone, label: 'Mobile & Web' },
  };

  const demosEyebrow = cmsTexts?.demosEyebrow?.trim() || 'Demonstrações';
  const demosTitle = cmsTexts?.demosTitle?.trim() || 'Demonstrações interativas para experimentar.';
  const demosSubtitle =
    cmsTexts?.demosSubtitle?.trim() ||
    'Explore protótipos navegáveis criados pela Nexo Futuro para testar formatos e experiências em diferentes telas antes de iniciar o seu projeto.';

  return (
    <section
      id="portfolio"
      className="relative overflow-hidden bg-transparent py-24 sm:py-32"
    >
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <ScrollRevealBlock direction="left">
              <p className="nexo-cms-accent text-xs font-semibold uppercase tracking-[0.22em]">
                {demosEyebrow}
              </p>
            </ScrollRevealBlock>
            <AnimatedText
              as="h2"
              mode="letter"
              text={demosTitle}
              highlightWords={['experimentar']}
              className="font-display mt-4 text-balance text-3xl font-bold leading-[1.08] tracking-tight text-[#080808] dark:text-white sm:text-5xl"
            />
            <ScrollRevealBlock delay={0.08}>
              <p className="mt-4 text-base leading-relaxed text-neutral-700 dark:text-neutral-300">
                {demosSubtitle}
              </p>
            </ScrollRevealBlock>
          </div>

          <ScrollRevealBlock
            direction="right"
            className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-black/10 bg-white/86 p-1.5 dark:border-white/10 dark:bg-[#141416]/86"
          >
            <div role="tablist" aria-label="Filtrar projetos por categoria" className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition-all duration-200 ${
                    selectedCategory === cat
                      ? 'bg-[#FF6900] text-white shadow-sm'
                      : 'text-neutral-600 hover:bg-black/5 hover:text-[#080808] dark:text-neutral-300 dark:hover:bg-white/5 dark:hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </ScrollRevealBlock>
        </div>

        <ScrollDrawLine className="mt-10" />

        <motion.div layout className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((project, index) => {
              const device = resolveDeviceType(project, index);
              const DeviceIcon = deviceLabels[device].icon;
              return (
                <motion.div
                  key={project.id}
                  layout
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 28, scale: 0.96 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
                  viewport={{ once: false, amount: 0.08 }}
                  transition={{
                    duration: 0.48,
                    delay: (index % 3) * 0.06,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <TiltCard intensity={4.5} className="h-full">
                    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-black/10 bg-white/86 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#FF6900]/60 hover:shadow-[0_26px_70px_-24px_rgba(255,105,0,0.28)] dark:border-white/10 dark:bg-[#141416]/86 dark:hover:border-[#FF6900]/60">
                      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-black/10 dark:border-white/10">
                        <DeviceMockupStage project={project} device={device} />
                      </div>

                      <div className="flex flex-1 flex-col p-6">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-[#FF6900]">
                              {project.isDemo ? 'Demonstração Interativa' : 'Projeto Publicado'}
                            </span>
                            <span aria-hidden="true" className="text-neutral-400 dark:text-neutral-600">
                              ·
                            </span>
                            <span className="text-neutral-500 dark:text-neutral-400">
                              {project.category}
                            </span>
                          </div>
                          <span className="inline-flex items-center gap-1 text-[11px] text-neutral-500 dark:text-neutral-400">
                            <DeviceIcon className="h-3.5 w-3.5 text-[#FF6900] transition-transform duration-200 group-hover:scale-110" />
                            <span>{deviceLabels[device].label}</span>
                          </span>
                        </div>

                        <h3 className="font-display mt-2.5 text-xl font-bold tracking-tight text-[#080808] transition-colors duration-200 group-hover:text-[#FF6900] dark:text-white">
                          {project.title}
                        </h3>

                        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                          {project.description}
                        </p>

                        {project.technologies && project.technologies.length > 0 && (
                          <p className="mt-4 border-t border-black/10 pt-3 text-xs text-neutral-500 dark:border-white/10 dark:text-neutral-400">
                            {project.technologies.join(' · ')}
                          </p>
                        )}

                        <button
                          type="button"
                          onClick={() => setActiveDemo(project)}
                          className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-black/10 bg-[#080808] px-4 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:border-[#FF6900] hover:bg-[#FF6900] active:scale-[0.98] dark:border-white/15"
                        >
                          <Play className="h-4 w-4" />
                          <span>
                            {project.isDemo ? 'Testar demonstração interativa' : 'Visualizar detalhes'}
                          </span>
                        </button>
                      </div>
                    </article>
                  </TiltCard>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>

      {activeDemo && (
        <Suspense fallback={null}>
          <PortfolioDemoModal
            project={activeDemo}
            onClose={() => setActiveDemo(null)}
            onRequestSimilar={onRequestSimilar}
          />
        </Suspense>
      )}
    </section>
  );
}
