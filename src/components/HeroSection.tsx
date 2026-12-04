import { ArrowDownRight, ArrowRight } from 'lucide-react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { useRef, useState, type MouseEvent } from 'react';
import { GENERATED_IMAGES } from '../constants/branding';
import { highlightWordsList } from '../lib/cmsTheme';
import type { SiteCmsImages, SiteCmsTexts } from '../types/cms';
import type { CompanySettings } from '../types/nexo';
import { AnimatedText } from './AnimatedText';
import { MagneticButton, ScrollDrawLine, ScrollRevealBlock } from './MotionPrimitives';
import { OfficialLogo } from './OfficialLogo';
import { ResolvedImage } from './ResolvedImage';

interface HeroSectionProps {
  settings: CompanySettings;
  cmsTexts?: SiteCmsTexts;
  cmsImages?: SiteCmsImages;
  splashVisible?: boolean;
  onStartQuote: () => void;
  onExplorePossibilities: () => void;
}

export function HeroSection({
  settings,
  cmsTexts,
  cmsImages,
  splashVisible = false,
  onStartQuote,
  onExplorePossibilities,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [mouseTilt, setMouseTilt] = useState({ rx: 0, ry: 0 });

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  // Scroll-driven depth transitions for 3D devices
  const desktopY = useTransform(scrollYProgress, [0, 1], [0, 68]);
  const laptopY = useTransform(scrollYProgress, [0, 1], [0, -44]);
  const mobileY = useTransform(scrollYProgress, [0, 1], [0, -64]);
  const stageScale = useTransform(scrollYProgress, [0, 0.9], [1, 0.94]);
  const stageOpacity = useTransform(scrollYProgress, [0, 0.95], [1, 0.35]);

  const handleStageMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || window.matchMedia('(pointer: coarse)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setMouseTilt({
      rx: Number((-ny * 7).toFixed(2)),
      ry: Number((nx * 9).toFixed(2)),
    });
  };

  const resetStageTilt = () => setMouseTilt({ rx: 0, ry: 0 });

  const heroHeadline = cmsTexts?.heroHeadline?.trim() || 'O futuro começa com a sua ideia.';
  const heroHighlightWords = highlightWordsList(cmsTexts?.heroHighlightWords ?? 'futuro');
  const heroSideTitle =
    cmsTexts?.heroSideTitle?.trim() ||
    'Não criamos apenas sites. Transformamos ideias em experiências digitais.';
  const heroSideHighlight = cmsTexts?.heroSideHighlight?.trim() || 'experiências digitais.';
  const heroSideSubtitle =
    cmsTexts?.heroSideSubtitle?.trim() ||
    'Para empresas, profissionais e pessoas que desejam transformar qualquer ideia em realidade.';
  const heroPrimaryCta = cmsTexts?.heroPrimaryCta?.trim() || 'Transformar minha ideia';
  const heroSecondaryCta = cmsTexts?.heroSecondaryCta?.trim() || 'Explorar possibilidades';

  const sideHighlightIdx = heroSideHighlight
    ? heroSideTitle.toLowerCase().indexOf(heroSideHighlight.toLowerCase())
    : -1;

  return (
    <section
      ref={sectionRef}
      id="inicio"
      className="relative flex min-h-[calc(100vh-5rem)] flex-col justify-between overflow-hidden bg-transparent pt-10 pb-20 sm:pt-14 sm:pb-28"
    >
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Editorial Center-Left Opening Header */}
        <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <ScrollRevealBlock direction="up" className="mb-6 flex flex-wrap items-center gap-4">
              <OfficialLogo
                src={cmsImages?.logoUrl}
                alt={cmsImages?.logoAlt}
                className="transition-transform duration-300 hover:scale-[1.03]"
                imgClassName="h-12 sm:h-14"
              />
              <span className="text-xs font-medium tracking-wider text-neutral-600 dark:text-neutral-400">
                {settings.subSlogan}
              </span>
            </ScrollRevealBlock>

            <AnimatedText
              as="h1"
              mode="letter"
              active={!splashVisible}
              text={heroHeadline}
              highlightWords={heroHighlightWords}
              className="font-display text-balance text-4xl font-extrabold leading-[1.03] tracking-tight text-[#080808] dark:text-white sm:text-6xl lg:text-[4.65rem]"
            />

            <ScrollDrawLine accent className="mt-6 max-w-md" />
          </div>

          <ScrollRevealBlock
            direction="right"
            delay={0.1}
            className="lg:col-span-4 lg:pb-2"
          >
            <p className="font-display text-xl font-semibold leading-snug text-[#080808] dark:text-white sm:text-2xl">
              {sideHighlightIdx >= 0 ? (
                <>
                  {heroSideTitle.slice(0, sideHighlightIdx)}
                  <span className="nexo-cms-accent transition-all duration-200 hover:[text-shadow:0_0_20px_rgba(255,105,0,0.55)]">
                    {heroSideTitle.slice(sideHighlightIdx, sideHighlightIdx + heroSideHighlight.length)}
                  </span>
                  {heroSideTitle.slice(sideHighlightIdx + heroSideHighlight.length)}
                </>
              ) : (
                heroSideTitle
              )}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300 sm:text-base">
              {heroSideSubtitle}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <MagneticButton
                onClick={onStartQuote}
                className="nexo-cms-btn group inline-flex min-h-12 items-center gap-2.5 whitespace-nowrap rounded-2xl px-6 py-3.5 text-sm font-semibold text-white transition-all"
              >
                <span>{heroPrimaryCta}</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </MagneticButton>

              <MagneticButton
                onClick={onExplorePossibilities}
                className="group inline-flex min-h-12 items-center gap-2 whitespace-nowrap rounded-2xl border border-black/15 bg-white/88 px-5 py-3.5 text-sm font-semibold text-[#080808] transition-all hover:border-[#FF6900]/70 dark:border-white/15 dark:bg-[#161618]/88 dark:text-white"
              >
                <span>{heroSecondaryCta}</span>
                <ArrowDownRight className="h-4 w-4 text-[#FF6900] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </MagneticButton>
            </div>
          </ScrollRevealBlock>
        </div>

        {/* Realistic 3D Multi-Device Hardware Composition Stage */}
        <motion.div
          style={
            prefersReducedMotion
              ? undefined
              : { scale: stageScale, opacity: stageOpacity, perspective: '1400px' }
          }
          initial={prefersReducedMotion ? false : { opacity: 0, y: 40, scale: 0.96 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: false, amount: 0.1 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          onMouseMove={handleStageMouseMove}
          onMouseLeave={resetStageTilt}
          className="relative mt-12 sm:mt-16"
        >
          <div
            style={{
              transform: `rotateX(${mouseTilt.rx}deg) rotateY(${mouseTilt.ry}deg)`,
              transformStyle: 'preserve-3d',
              transition: 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            className="relative mx-auto overflow-hidden rounded-[2rem] border border-black/15 bg-[#0c0c0c] shadow-[0_40px_120px_-28px_rgba(0,0,0,0.85)] dark:border-white/15"
          >
            {/* Studio Key Light Top Rim */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[1.5px] bg-gradient-to-r from-transparent via-[#FF6900]/85 to-transparent"
            />

            {/* Studio Multi-Device Base Visual */}
            <div className="relative aspect-[16/9] min-h-[320px] w-full overflow-hidden sm:min-h-[460px] lg:min-h-[540px]">
              <ResolvedImage
                src={cmsImages?.heroBackdropImage?.trim() || GENERATED_IMAGES.heroDevices}
                alt="Computador, notebook e celular em estúdio 3D exibindo projetos digitais da Nexo Futuro"
                loading="eager"
                className="h-full w-full object-cover object-center opacity-85"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/35 to-transparent" />

              {/* Layered Interactive 3D Floating Screens */}
              <div className="absolute inset-0 flex items-center justify-center p-4 sm:p-10">
                <div className="relative grid w-full max-w-5xl grid-cols-1 items-end gap-5 lg:grid-cols-12">
                  {/* Smartphone 3D Mockup (left foreground) */}
                  <motion.div
                    style={prefersReducedMotion ? undefined : { y: mobileY }}
                    className="hidden lg:block lg:col-span-3"
                  >
                    <div className="mx-auto w-[195px] overflow-hidden rounded-[28px] border-[4px] border-neutral-700/90 bg-[#0a0a0a] shadow-[0_30px_70px_rgba(0,0,0,0.95)] ring-1 ring-white/15">
                      <div className="flex justify-center bg-[#0f0f0f] py-2">
                        <span className="h-1.5 w-12 rounded-full bg-neutral-700" />
                      </div>
                      <div className="relative aspect-[9/14] overflow-hidden">
                        <ResolvedImage
                          src={cmsImages?.heroMobileImage?.trim() || GENERATED_IMAGES.recipesFood}
                          alt="Exemplo mobile de livro digital de receitas"
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                        <div className="absolute inset-x-3 bottom-3">
                          <span className="text-[10px] font-semibold text-[#FF6900]">
                            Projeto Pessoal · Demo
                          </span>
                          <p className="font-display mt-0.5 text-sm font-bold text-white">
                            Caderno de Receitas
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>

                  {/* Studio Desktop Display Mockup (center dominant) */}
                  <motion.div
                    style={prefersReducedMotion ? undefined : { y: desktopY }}
                    className="lg:col-span-6"
                  >
                    <div className="overflow-hidden rounded-2xl border-[3px] border-neutral-600/80 bg-[#0b0b0b] shadow-[0_36px_90px_rgba(0,0,0,0.95)] ring-1 ring-white/15">
                      <div className="flex items-center justify-between border-b border-white/10 bg-[#141414] px-3.5 py-2">
                        <div className="flex items-center gap-1.5">
                          <span className="h-2 w-2 rounded-full bg-neutral-600" />
                          <span className="h-2 w-2 rounded-full bg-neutral-600" />
                          <span className="h-2 w-2 rounded-full bg-[#FF6900]" />
                        </div>
                        <span className="font-mono-tabular text-[10px] text-neutral-400">
                          plataforma-corporativa.demo
                        </span>
                        <span className="w-6" aria-hidden="true" />
                      </div>
                      <div className="relative aspect-[16/10] overflow-hidden">
                        <ResolvedImage
                          src={cmsImages?.heroDesktopImage?.trim() || GENERATED_IMAGES.corporateOffice}
                          alt="Demonstração em monitor desktop de portal empresarial"
                          loading="eager"
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/25 to-transparent" />
                        <div className="absolute inset-x-5 bottom-4 flex items-end justify-between gap-4">
                          <div>
                            <span className="text-[11px] font-semibold text-[#FF6900]">
                              Arquitetura Corporativa · Demo
                            </span>
                            <p className="font-display text-lg font-bold text-white sm:text-xl">
                              Presença Digital Sob Medida
                            </p>
                          </div>
                          <OfficialLogo
                            src={cmsImages?.logoUrl}
                            alt={cmsImages?.logoAlt}
                            alwaysDarkSurface
                            imgClassName="h-6"
                          />
                        </div>
                      </div>
                    </div>
                    {/* Sleek Aluminum Monitor Neck */}
                    <div className="mx-auto hidden h-5 w-16 bg-gradient-to-b from-neutral-500 to-neutral-800 sm:block" />
                    <div className="mx-auto hidden h-1.5 w-36 rounded-full bg-gradient-to-r from-neutral-700 via-neutral-400 to-neutral-700 sm:block" />
                  </motion.div>

                  {/* Sleek Dark Laptop Mockup (right foreground) */}
                  <motion.div
                    style={prefersReducedMotion ? undefined : { y: laptopY }}
                    className="hidden md:block lg:col-span-3"
                  >
                    <div className="overflow-hidden rounded-t-xl border-[2px] border-neutral-600/80 bg-[#0b0b0b] shadow-2xl ring-1 ring-white/10">
                      <div className="relative aspect-[16/11] overflow-hidden">
                        <ResolvedImage
                          src={cmsImages?.heroLaptopImage?.trim() || GENERATED_IMAGES.ecommerceLuxury}
                          alt="Demonstração em notebook de loja virtual moderna"
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                        <div className="absolute inset-x-3 bottom-3">
                          <span className="text-[10px] font-semibold text-[#FF6900]">
                            E-commerce · Demo
                          </span>
                          <p className="font-display text-sm font-bold text-white">
                            Vitrine &amp; Catálogo
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="h-2.5 w-full rounded-b-lg bg-gradient-to-b from-neutral-500 to-neutral-800" />
                  </motion.div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Cinematic Horizon Transition */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/[0.04] to-transparent dark:from-white/[0.03]"
      />
    </section>
  );
}
