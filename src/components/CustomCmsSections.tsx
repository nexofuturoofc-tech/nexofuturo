import { ArrowRight } from 'lucide-react';
import type { HomeSectionConfig } from '../types/cms';
import type { PublicPageView } from '../types/nexo';
import { resolveSafeCmsLink } from '../lib/cmsTheme';
import { AnimatedText, ScrollRevealBlock, TiltCard } from './MotionPrimitives';
import { ResolvedImage } from './ResolvedImage';

interface CustomCmsSectionsProps {
  section: HomeSectionConfig;
  onNavigateView: (view: PublicPageView, sectionId?: string) => void;
}

export function CustomCmsSection({ section, onNavigateView }: CustomCmsSectionsProps) {
  const safeLink = resolveSafeCmsLink(section.ctaUrl);

  const handleCta = () => {
    if (safeLink.type === 'route') {
      onNavigateView(safeLink.target as PublicPageView);
      return;
    }
    if (safeLink.type === 'section') {
      onNavigateView('home', safeLink.target);
    }
  };

  const renderAction = () => {
    if (!section.ctaLabel.trim() || safeLink.type === 'none') return null;

    if (safeLink.type === 'external') {
      return (
        <a
          href={safeLink.target}
          target="_blank"
          rel="noopener noreferrer"
          className="nexo-cms-btn inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5"
        >
          <span>{section.ctaLabel}</span>
          <ArrowRight className="h-4 w-4" />
        </a>
      );
    }

    return (
      <button
        type="button"
        onClick={handleCta}
        className="nexo-cms-btn inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5"
      >
        <span>{section.ctaLabel}</span>
        <ArrowRight className="h-4 w-4" />
      </button>
    );
  };

  const isCtaTemplate = section.template === 'cta';
  const isComunicado = section.template === 'comunicado';
  const hasImage = Boolean(section.imageUrl.trim());

  return (
    <section
      id={section.id}
      className="relative z-10 bg-transparent py-16 sm:py-22"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollRevealBlock direction="up">
          <TiltCard intensity={3}>
            <div
              className={`nexo-cms-card overflow-hidden border backdrop-blur-xl transition-all ${
                isCtaTemplate
                  ? 'border-[#FF6900]/40 bg-gradient-to-br from-[#141418]/96 via-[#101014]/96 to-[#1d120a]/95 text-white shadow-[0_32px_90px_-30px_rgba(255,105,0,0.45)]'
                  : isComunicado
                    ? 'border-black/15 bg-white/90 text-[#080808] shadow-xl dark:border-white/15 dark:bg-[#141416]/90 dark:text-white'
                    : 'border-black/10 bg-white/86 text-[#080808] shadow-2xl dark:border-white/12 dark:bg-[#121215]/88 dark:text-white'
              }`}
            >
              <div
                className={`grid grid-cols-1 items-center gap-8 p-7 sm:p-10 lg:p-12 ${
                  hasImage ? 'lg:grid-cols-12' : ''
                }`}
              >
                <div className={hasImage ? 'lg:col-span-7' : 'max-w-4xl'}>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {section.eyebrow.trim() && (
                      <p className="nexo-cms-accent text-xs font-semibold uppercase tracking-[0.22em]">
                        {section.eyebrow}
                      </p>
                    )}
                    {section.badge.trim() && (
                      <span className="rounded-lg border border-[#FF6900]/40 bg-[#FF6900]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#FF6900]">
                        {section.badge}
                      </span>
                    )}
                  </div>

                  {section.title.trim() && (
                    <AnimatedText
                      text={section.title}
                      mode="word"
                      as="h2"
                      className="font-display mt-3 text-3xl font-bold tracking-tight sm:text-4xl"
                    />
                  )}

                  {section.subtitle.trim() && (
                    <p
                      className={`mt-3 text-base leading-relaxed sm:text-lg ${
                        isCtaTemplate
                          ? 'text-neutral-200'
                          : 'text-neutral-600 dark:text-neutral-300'
                      }`}
                    >
                      {section.subtitle}
                    </p>
                  )}

                  {section.body.trim() && (
                    <p
                      className={`mt-4 whitespace-pre-line text-sm leading-relaxed ${
                        isCtaTemplate
                          ? 'text-neutral-300'
                          : 'text-neutral-600 dark:text-neutral-400'
                      }`}
                    >
                      {section.body}
                    </p>
                  )}

                  {section.ctaLabel.trim() && safeLink.type !== 'none' && (
                    <div className="mt-7">{renderAction()}</div>
                  )}
                </div>

                {hasImage && (
                  <div className="lg:col-span-5">
                    <div className="nexo-cms-card overflow-hidden border border-white/15 bg-black/20 shadow-lg">
                      <ResolvedImage
                        src={section.imageUrl}
                        alt={section.title || section.label}
                        className="aspect-[16/10] w-full object-cover"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </TiltCard>
        </ScrollRevealBlock>
      </div>
    </section>
  );
}
