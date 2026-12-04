import { ArrowUpRight } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { GENERATED_IMAGES } from '../constants/branding';
import type { SiteCmsImages, SiteCmsTexts } from '../types/cms';
import type { CompanySettings } from '../types/nexo';
import { AnimatedText } from './AnimatedText';
import { ScrollDrawLine, ScrollRevealBlock, TiltCard } from './MotionPrimitives';
import { ResolvedImage } from './ResolvedImage';

interface AboutSectionProps {
  settings: CompanySettings;
  cmsTexts?: SiteCmsTexts;
  cmsImages?: SiteCmsImages;
  onStartQuote: () => void;
}

export function AboutSection({
  settings,
  cmsTexts,
  cmsImages,
  onStartQuote,
}: AboutSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const mediaParallax = useTransform(scrollYProgress, [0, 1], [-28, 28]);

  const pillars = [
    {
      index: '01',
      title: 'Ideias Pessoais Ganham Forma',
      description:
        'Um livro digital para guardar receitas da família, um diário reservado, um organizador de rotina, um álbum de lembranças ou um portfólio autoral — qualquer ideia pessoal merece engenharia cuidadosa.',
    },
    {
      index: '02',
      title: 'Estruturas Empresariais Completas',
      description:
        'Sites institucionais de alta autoridade, lojas virtuais, painéis administrativos, sistemas de reservas e fluxos automatizados construídos para escalar negócios reais.',
    },
    {
      index: '03',
      title: 'Design Cinematográfico + Código Limpo',
      description:
        'Unimos estética de produto de ponta, tipografia precisa, interações tridimensionais e arquitetura segura para que o resultado funcione perfeitamente em celulares e computadores.',
    },
  ];

  const aboutEyebrow = cmsTexts?.aboutEyebrow?.trim() || 'Sobre a Nexo Futuro';
  const aboutTitle = cmsTexts?.aboutTitle?.trim() || settings.aboutTitle;
  const aboutDescription = cmsTexts?.aboutDescription?.trim() || settings.aboutDescription;
  const aboutBannerEyebrow =
    cmsTexts?.aboutBannerEyebrow?.trim() || 'Da ideia simples à plataforma complexa';
  const aboutCtaText = cmsTexts?.aboutCtaText?.trim() || 'Conversar sobre o seu projeto';
  const aboutImg = cmsImages?.aboutImage?.trim() || GENERATED_IMAGES.corporateOffice;

  return (
    <section
      ref={sectionRef}
      id="sobre"
      className="relative overflow-hidden bg-transparent py-24 sm:py-32"
    >
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Wide Editorial Intro */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <ScrollRevealBlock direction="left">
              <p className="nexo-cms-accent text-xs font-semibold uppercase tracking-[0.22em]">
                {aboutEyebrow}
              </p>
            </ScrollRevealBlock>
            <AnimatedText
              as="h2"
              mode="letter"
              text={aboutTitle}
              highlightWords={['ideia', 'realidade']}
              className="font-display mt-4 text-balance text-3xl font-bold leading-[1.08] tracking-tight text-[#080808] dark:text-white sm:text-5xl"
            />
          </div>

          <ScrollRevealBlock direction="right" delay={0.1} className="lg:col-span-5">
            <p className="text-base leading-relaxed text-neutral-700 dark:text-neutral-300">
              {aboutDescription}
            </p>
            <button
              type="button"
              onClick={onStartQuote}
              className="nexo-cms-accent group mt-6 inline-flex items-center gap-2 text-sm font-semibold transition-transform duration-200 hover:translate-x-1"
            >
              <span>{aboutCtaText}</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </button>
          </ScrollRevealBlock>
        </div>

        <ScrollDrawLine className="mt-12" />

        {/* Asymmetric Visual Composition + Numbered Editorial Pillars */}
        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
          <ScrollRevealBlock direction="scale" className="lg:col-span-6">
            <TiltCard intensity={4} className="h-full">
              <div className="nexo-cms-card group relative h-full min-h-[340px] overflow-hidden border border-black/10 bg-[#0d0d0d] shadow-2xl dark:border-white/15">
                <motion.div
                  style={prefersReducedMotion ? undefined : { y: mediaParallax }}
                  className="-mt-[6%] h-[112%] w-full"
                >
                  <ResolvedImage
                    src={aboutImg}
                    alt="Estúdio arquitetônico contemporâneo representando projetos Nexo Futuro"
                    loading="lazy"
                    className="h-full w-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-105"
                  />
                </motion.div>
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/25 to-transparent" />
                <div className="absolute inset-x-6 bottom-6 flex items-end justify-between gap-4">
                  <div>
                    <p className="nexo-cms-accent text-xs font-semibold uppercase tracking-widest">
                      {aboutBannerEyebrow}
                    </p>
                    <p className="font-display mt-1 text-xl font-bold text-white sm:text-2xl">
                      {settings.subSlogan}
                    </p>
                  </div>
                </div>
              </div>
            </TiltCard>
          </ScrollRevealBlock>

          <div className="flex flex-col justify-between gap-5 lg:col-span-6">
            {pillars.map((pillar, idx) => (
              <ScrollRevealBlock key={pillar.index} direction="right" delay={idx * 0.08}>
                <TiltCard intensity={4}>
                  <div className="group rounded-3xl border border-black/10 bg-white/86 p-7 transition-all duration-300 hover:border-[#FF6900]/55 hover:shadow-[0_20px_60px_-24px_rgba(255,105,0,0.28)] dark:border-white/10 dark:bg-[#141416]/86">
                    <div className="flex items-start gap-5">
                      <span className="font-mono-tabular text-sm font-bold text-[#FF6900] transition-transform duration-200 group-hover:scale-110">
                        {pillar.index}.
                      </span>
                      <div>
                        <h3 className="font-display text-xl font-bold text-[#080808] transition-colors duration-200 group-hover:text-[#FF6900] dark:text-white">
                          {pillar.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                          {pillar.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </TiltCard>
              </ScrollRevealBlock>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
