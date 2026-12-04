import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Layers,
  Maximize2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { sanitizeHttpUrl } from '../lib/media';
import type { PublicPageView, RealProject } from '../types/nexo';
import { AnimatedText } from './AnimatedText';
import { ScrollDrawLine } from './MotionPrimitives';
import { ResolvedImage } from './ResolvedImage';

interface ProjectDetailPageProps {
  project: RealProject | null;
  onBackToProjects: () => void;
  onRequestSimilar: (siteType: string) => void;
  onNavigateView: (view: PublicPageView, sectionId?: string) => void;
}

export function ProjectDetailPage({
  project,
  onBackToProjects,
  onRequestSimilar,
  onNavigateView,
}: ProjectDetailPageProps) {
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const slides = useMemo(() => {
    if (!project) return [];
    const list: { src: string; alt: string }[] = [];
    if (project.coverImage) {
      list.push({
        src: project.coverImage,
        alt: project.coverAlt || project.title,
      });
    }
    project.galleryUrls.forEach((url, idx) => {
      if (url && !list.some((item) => item.src === url)) {
        list.push({
          src: url,
          alt: project.galleryAlts[idx] || `${project.title} — imagem ${idx + 1}`,
        });
      }
    });
    return list;
  }, [project]);

  useEffect(() => {
    setActiveSlideIndex(0);
    setLightboxOpen(false);
  }, [project?.id]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight' && slides.length > 1) {
        setActiveSlideIndex((i) => (i + 1) % slides.length);
      }
      if (e.key === 'ArrowLeft' && slides.length > 1) {
        setActiveSlideIndex((i) => (i - 1 + slides.length) % slides.length);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxOpen, slides.length]);

  if (!project || project.status !== 'publicado') {
    return (
      <section className="relative z-10 mx-auto max-w-4xl px-4 py-24 text-center sm:px-6 lg:px-8">
        <h1 className="font-display text-2xl font-bold text-[#080808] dark:text-white">
          Projeto não encontrado ou ainda não publicado
        </h1>
        <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-300">
          O projeto selecionado pode ter sido arquivado ou atualizado pela administração.
        </p>
        <button
          type="button"
          onClick={onBackToProjects}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#FF6900] px-5 py-3 text-sm font-semibold text-white hover:bg-[#e55e00]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Voltar para Nossos projetos</span>
        </button>
      </section>
    );
  }

  const safeLiveUrl = sanitizeHttpUrl(project.liveUrl);
  const currentSlide = slides[activeSlideIndex] || slides[0];
  const paragraphs = (project.fullDescription || project.summary)
    .split('\n')
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <article className="relative z-10 pb-24 pt-10 sm:pt-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Top Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToProjects}
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-neutral-500 transition-colors hover:text-[#FF6900] dark:text-neutral-400"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Voltar para Nossos projetos</span>
          </button>

          <span className="text-xs font-semibold uppercase tracking-wider text-[#FF6900]">
            {project.category}
          </span>
        </div>

        {/* Title & Summary */}
        <div className="mt-6">
          <AnimatedText
            as="h1"
            mode="word"
            text={project.title}
            className="font-display text-balance text-3xl font-bold leading-[1.08] tracking-tight text-[#080808] dark:text-white sm:text-5xl"
          />

          <div className="mt-4 flex flex-wrap items-center gap-5 text-sm text-neutral-600 dark:text-neutral-300">
            {project.authorizeClientName && project.clientName && (
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="h-4 w-4 text-[#FF6900]" />
                <span>Cliente: <strong className="text-[#080808] dark:text-white">{project.clientName}</strong></span>
              </span>
            )}
            {project.completionDate && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-[#FF6900]" />
                <span>Conclusão: <strong className="text-[#080808] dark:text-white">{project.completionDate}</strong></span>
              </span>
            )}
          </div>
        </div>

        <ScrollDrawLine className="mt-8" />

        {/* Interactive Gallery Stage */}
        {slides.length > 0 ? (
          <div className="mt-10 space-y-4">
            <div className="group relative aspect-[16/9] w-full overflow-hidden rounded-3xl border border-black/15 bg-[#0d0d10] shadow-2xl dark:border-white/15">
              <ResolvedImage
                src={currentSlide.src}
                alt={currentSlide.alt}
                className="h-full w-full object-cover"
              />

              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-black/75 px-3 py-2 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:bg-[#FF6900]"
                aria-label="Ampliar imagem do projeto"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                <span>Ampliar</span>
              </button>

              {slides.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveSlideIndex((i) => (i - 1 + slides.length) % slides.length)
                    }
                    className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white backdrop-blur-md transition-colors hover:bg-[#FF6900]"
                    aria-label="Imagem anterior"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSlideIndex((i) => (i + 1) % slides.length)}
                    className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white backdrop-blur-md transition-colors hover:bg-[#FF6900]"
                    aria-label="Próxima imagem"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {slides.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {slides.map((slide, idx) => (
                  <button
                    key={`${slide.src}-${idx}`}
                    type="button"
                    onClick={() => setActiveSlideIndex(idx)}
                    className={`relative h-20 w-32 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                      activeSlideIndex === idx
                        ? 'border-[#FF6900] shadow-md'
                        : 'border-black/15 opacity-70 hover:opacity-100 dark:border-white/15'
                    }`}
                  >
                    <ResolvedImage
                      src={slide.src}
                      alt={slide.alt}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="mt-10 flex h-56 items-center justify-center rounded-3xl border border-black/10 bg-[#111114] text-neutral-500 dark:border-white/10">
            <Layers className="h-12 w-12 text-[#FF6900]/50" />
          </div>
        )}

        {/* Details Grid */}
        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-3xl border border-black/10 bg-white/88 p-6 backdrop-blur-xl dark:border-white/10 dark:bg-[#141416]/88 sm:p-8">
              <h2 className="font-display text-xl font-bold text-[#080808] dark:text-white">
                Sobre o projeto
              </h2>
              <div className="mt-4 space-y-4 text-base leading-relaxed text-neutral-700 dark:text-neutral-300">
                {paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </div>

            {project.features.length > 0 && (
              <div className="rounded-3xl border border-black/10 bg-white/88 p-6 backdrop-blur-xl dark:border-white/10 dark:bg-[#141416]/88 sm:p-8">
                <h2 className="font-display text-xl font-bold text-[#080808] dark:text-white">
                  Principais funcionalidades implementadas
                </h2>
                <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {project.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2.5 text-sm text-neutral-700 dark:text-neutral-300"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6900]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Action Sidebar */}
          <div className="space-y-6 lg:col-span-5">
            {project.technologies.length > 0 && (
              <div className="rounded-3xl border border-black/10 bg-white/88 p-6 backdrop-blur-xl dark:border-white/10 dark:bg-[#141416]/88">
                <h3 className="font-display text-sm font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                  Tecnologias utilizadas
                </h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-xl border border-black/10 bg-black/[0.04] px-3 py-1.5 text-xs font-semibold text-[#080808] dark:border-white/10 dark:bg-white/[0.06] dark:text-neutral-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-3xl border border-[#FF6900]/35 bg-[#121215]/95 p-6 text-white shadow-xl sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#FF6900]">
                Gostou desta solução?
              </p>
              <h3 className="font-display mt-2 text-xl font-bold">
                Quer um projeto com esse nível para sua ideia ou empresa?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-300">
                Desenvolvemos do zero sob medida para os seus objetivos ou evoluímos uma estrutura
                existente.
              </p>

              <div className="mt-6 flex flex-col gap-3">
                {safeLiveUrl && (
                  <a
                    href={safeLiveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition-colors hover:border-[#FF6900] hover:bg-white/15"
                  >
                    <span>Visitar site oficial</span>
                    <ExternalLink className="h-4 w-4 text-[#FF6900]" />
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => onRequestSimilar(project.category)}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#FF6900] px-5 py-3 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-[#e55e00]"
                >
                  <span>Solicitar projeto semelhante</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigateView('contato')}
                  className="inline-flex min-h-10 items-center justify-center rounded-xl text-xs font-semibold text-neutral-300 underline-offset-4 transition-colors hover:text-[#FF6900] hover:underline"
                >
                  Falar diretamente com nossa equipe
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Zoom Lightbox Modal */}
      {lightboxOpen && currentSlide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Visualização ampliada da galeria"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-[#FF6900]"
            aria-label="Fechar zoom"
          >
            <X className="h-5 w-5" />
          </button>

          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setActiveSlideIndex((i) => (i - 1 + slides.length) % slides.length)
                }
                className="absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white hover:bg-[#FF6900]"
                aria-label="Foto anterior"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => setActiveSlideIndex((i) => (i + 1) % slides.length)}
                className="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white hover:bg-[#FF6900]"
                aria-label="Próxima foto"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <div className="max-h-[86vh] max-w-6xl overflow-hidden rounded-2xl border border-white/15 bg-[#080808]">
            <ResolvedImage
              src={currentSlide.src}
              alt={currentSlide.alt}
              className="max-h-[80vh] w-auto object-contain"
            />
            <div className="flex items-center justify-between border-t border-white/10 px-4 py-2.5 text-xs text-neutral-300">
              <span className="truncate">{currentSlide.alt}</span>
              <span className="shrink-0 font-mono-tabular text-neutral-400">
                {activeSlideIndex + 1} / {slides.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
