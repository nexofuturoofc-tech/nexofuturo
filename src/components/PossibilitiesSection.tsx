import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  Cpu,
  MessageSquare,
  ShoppingBag,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { GENERATED_IMAGES } from '../constants/branding';
import type { SiteCmsTexts } from '../types/cms';
import { AnimatedText } from './AnimatedText';
import {
  MagneticButton,
  ScrollDrawLine,
  ScrollRevealBlock,
  TiltCard,
} from './MotionPrimitives';

interface PossibilitiesSectionProps {
  cmsTexts?: SiteCmsTexts;
  onDiscussIdeaWithNix: (ideaPrompt: string) => void;
  onStartQuoteWithType: (siteType: string) => void;
}

interface PossibilityOption {
  id: string;
  label: string;
  siteType: string;
  headline: string;
  explanation: string;
  highlights: string[];
  image: string;
  nixPrompt: string;
  icon: typeof BookOpen;
}

const POSSIBILITIES: PossibilityOption[] = [
  {
    id: 'recipes',
    label: 'Meu próprio livro de receitas.',
    siteType: 'Site pessoal',
    headline: 'Um caderno culinário digital só seu — organizado, fotográfico e acessível no celular.',
    explanation:
      'Guarde receitas de família, filtre por categorias, marque ingredientes já separados, ajuste porções e decida se o acervo será público ou privado com acesso protegido.',
    highlights: ['Fotos em alta resolução', 'Busca por ingrediente', 'Categorias personalizadas'],
    image: GENERATED_IMAGES.recipesFood,
    nixPrompt:
      'Quero criar meu próprio livro de receitas digital com fotos, categorias e busca inteligente. Como podemos estruturar isso?',
    icon: BookOpen,
  },
  {
    id: 'company',
    label: 'Site para minha empresa.',
    siteType: 'Site empresarial',
    headline: 'Presença institucional que transmite autoridade imediata ao cliente.',
    explanation:
      'Apresente seus serviços, diferenciais, histórico e canais de atendimento em uma estrutura rápida, responsiva e desenhada para gerar novos negócios.',
    highlights: ['Páginas institucionais', 'Captação de contatos', 'Edição administrativa'],
    image: GENERATED_IMAGES.corporateOffice,
    nixPrompt:
      'Quero criar um site profissional para a minha empresa. Quais informações e páginas vocês recomendam?',
    icon: Building2,
  },
  {
    id: 'store',
    label: 'Minha loja virtual.',
    siteType: 'Loja virtual',
    headline: 'Experiência de compra moderna para valorizar cada produto.',
    explanation:
      'Catálogo estruturado com variações de tamanho ou cor, sacola inteligente, controle de pedidos e fluxo de compra fluido em qualquer tela.',
    highlights: ['Vitrine filtrável', 'Carrinho ao vivo', 'Gestão de catálogo'],
    image: GENERATED_IMAGES.ecommerceLuxury,
    nixPrompt:
      'Quero lançar minha loja virtual com catálogo moderno e carrinho fácil de usar no celular.',
    icon: ShoppingBag,
  },
  {
    id: 'championship',
    label: 'Meu campeonato.',
    siteType: 'Site esportivo',
    headline: 'Portal oficial para ligas, torneios e inscrições de equipes.',
    explanation:
      'Divulgue tabelas de classificação, artilharia, calendário de confrontos e formulários de inscrição com atualização prática para organizadores e atletas.',
    highlights: ['Tabela classificatória', 'Inscrição de times', 'Resultados por rodada'],
    image: GENERATED_IMAGES.heroArchitecture,
    nixPrompt:
      'Quero criar um site esportivo para gerenciar meu campeonato com tabela, rodadas e inscrições.',
    icon: Trophy,
  },
  {
    id: 'portfolio',
    label: 'Meu portfólio.',
    siteType: 'Portfólio profissional',
    headline: 'Uma galeria editorial sob medida para destacar suas obras e projetos.',
    explanation:
      'Ideal para arquitetos, fotógrafos, designers, engenheiros e profissionais autônomos que querem exibir trabalhos com refinamento e captação direta.',
    highlights: ['Estudos de caso visuais', 'Bio profissional', 'Contato rápido'],
    image: GENERATED_IMAGES.personalEditorial,
    nixPrompt:
      'Quero montar um portfólio profissional marcante para apresentar meus trabalhos e atrair clientes.',
    icon: Award,
  },
  {
    id: 'system',
    label: 'Meu sistema personalizado.',
    siteType: 'Sistema personalizado',
    headline: 'Software web exclusivo construído em torno da sua rotina ou empresa.',
    explanation:
      'Dashboards, agendamentos, áreas restritas por perfil de usuário, bancos de dados em tempo real e automações integradas para substituir planilhas dispersas.',
    highlights: ['Painéis e gráficos', 'Login seguro', 'Regras sob medida'],
    image: GENERATED_IMAGES.customSystems,
    nixPrompt:
      'Preciso de um sistema personalizado com login, banco de dados e painel administrativo sob medida.',
    icon: Cpu,
  },
  {
    id: 'different',
    label: 'Uma ideia completamente diferente.',
    siteType: 'Projeto personalizado',
    headline: 'Se ainda não existe pronto, nós projetamos e programamos do zero.',
    explanation:
      'Projetos interativos em 3D, experiências criativas inéditas, hubs familiares ou ferramentas autorais: conte como imagina e nós desenhamos a arquitetura ideal.',
    highlights: ['Concepção colaborativa', 'Design exclusivo', 'Tecnologia sob medida'],
    image: GENERATED_IMAGES.sculptural3d,
    nixPrompt:
      'Tenho uma ideia diferente de projeto digital e quero estruturar as possibilidades com a Nix!',
    icon: Sparkles,
  },
];

export function PossibilitiesSection({
  cmsTexts,
  onDiscussIdeaWithNix,
  onStartQuoteWithType,
}: PossibilitiesSectionProps) {
  const [selectedId, setSelectedId] = useState<string>(POSSIBILITIES[0].id);
  const prefersReducedMotion = useReducedMotion();

  const current = POSSIBILITIES.find((p) => p.id === selectedId) || POSSIBILITIES[0];
  const eyebrow = cmsTexts?.possibilitiesEyebrow?.trim() || 'Imagine as Possibilidades';
  const title = cmsTexts?.possibilitiesTitle?.trim() || 'E se a sua ideia se tornasse realidade?';
  const subtitle =
    cmsTexts?.possibilitiesSubtitle?.trim() ||
    'Selecione abaixo o que mais se aproxima do que você imagina construir e veja como podemos transformar essa ideia em software.';

  return (
    <section
      id="possibilidades"
      className="relative overflow-hidden bg-transparent py-24 sm:py-32"
    >
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <ScrollRevealBlock direction="left">
            <p className="nexo-cms-accent text-xs font-semibold uppercase tracking-[0.22em]">
              {eyebrow}
            </p>
          </ScrollRevealBlock>
          <AnimatedText
            as="h2"
            mode="letter"
            text={title}
            highlightWords={['realidade']}
            className="font-display mt-4 text-balance text-3xl font-bold leading-[1.06] tracking-tight text-[#080808] dark:text-white sm:text-5xl"
          />
          <ScrollRevealBlock delay={0.1}>
            <p className="mt-4 text-base leading-relaxed text-neutral-700 dark:text-neutral-300">
              {subtitle}
            </p>
          </ScrollRevealBlock>
        </div>

        <ScrollDrawLine accent className="mt-10" />

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* Interactive Selector List */}
          <div className="flex flex-col gap-2.5 lg:col-span-5">
            {POSSIBILITIES.map((option, idx) => {
              const Icon = option.icon;
              const active = option.id === selectedId;
              return (
                <ScrollRevealBlock key={option.id} direction="left" delay={idx * 0.035}>
                  <motion.button
                    type="button"
                    whileHover={prefersReducedMotion ? undefined : { x: 4 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.99 }}
                    onClick={() => setSelectedId(option.id)}
                    className={`group flex w-full items-center justify-between gap-4 rounded-2xl border px-5 py-4 text-left transition-all duration-200 ${
                      active
                        ? 'border-[#FF6900] bg-[#FF6900] text-white shadow-[0_16px_40px_-14px_rgba(255,105,0,0.75)]'
                        : 'border-black/10 bg-white/84 text-[#080808] hover:border-[#FF6900]/55 dark:border-white/10 dark:bg-[#141416]/86 dark:text-neutral-200 dark:hover:text-white'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-110 ${
                          active
                            ? 'bg-white/20 text-white'
                            : 'bg-[#FF6900]/15 text-[#FF6900]'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <span className="font-display truncate text-sm font-semibold sm:text-base">
                        {option.label}
                      </span>
                    </div>
                    <ArrowRight
                      className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                        active ? 'translate-x-0.5 text-white' : 'text-neutral-400 group-hover:translate-x-1'
                      }`}
                    />
                  </motion.button>
                </ScrollRevealBlock>
              );
            })}
          </div>

          {/* Dynamic Visual Preview Stage */}
          <ScrollRevealBlock direction="scale" className="lg:col-span-7">
            <TiltCard intensity={3.5} className="h-full">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 18, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
                  transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                  className="group flex h-full flex-col overflow-hidden rounded-3xl border border-black/10 bg-white/88 shadow-2xl dark:border-white/15 dark:bg-[#121214]/88"
                >
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0a0a0a]">
                    <img
                      src={current.image}
                      alt={`Visual demonstrativo: ${current.label}`}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d0d0d] via-[#0d0d0d]/35 to-transparent" />
                    <div className="absolute inset-x-6 bottom-5">
                      <span className="text-xs font-semibold uppercase tracking-widest text-[#FF6900]">
                        Possibilidade Interativa · Demonstração
                      </span>
                      <h3 className="font-display mt-1 text-xl font-bold text-white sm:text-2xl">
                        {current.headline}
                      </h3>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
                    <div>
                      <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-300 sm:text-base">
                        {current.explanation}
                      </p>
                      <p className="mt-5 border-t border-black/10 pt-4 text-xs font-medium text-neutral-500 dark:border-white/10 dark:text-neutral-400">
                        {current.highlights.join(' · ')}
                      </p>
                    </div>

                    <div className="mt-7 flex flex-wrap items-center gap-3">
                      <MagneticButton
                        onClick={() => onDiscussIdeaWithNix(current.nixPrompt)}
                        className="inline-flex min-h-12 items-center gap-2.5 rounded-2xl bg-[#FF6900] px-6 py-3 text-sm font-semibold text-white shadow-[0_14px_34px_-10px_rgba(255,105,0,0.8)] transition-colors hover:bg-[#e55e00]"
                      >
                        <MessageSquare className="h-4 w-4" />
                        <span>Conversar com a Nix sobre essa ideia</span>
                      </MagneticButton>

                      <button
                        type="button"
                        onClick={() => onStartQuoteWithType(current.siteType)}
                        className="inline-flex min-h-12 items-center gap-2 rounded-2xl border border-black/15 bg-black/[0.04] px-5 py-3 text-sm font-semibold text-[#080808] transition-colors hover:border-[#FF6900] dark:border-white/15 dark:bg-white/[0.05] dark:text-white"
                      >
                        <span>Ir para o orçamento</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </TiltCard>
          </ScrollRevealBlock>
        </div>
      </div>
    </section>
  );
}
