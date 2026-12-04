import {
  ArrowUpRight,
  Award,
  BarChart3,
  BookOpen,
  Building2,
  Check,
  ChefHat,
  Cpu,
  GraduationCap,
  Layers,
  Plus,
  ShoppingBag,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useState, type MouseEvent } from 'react';
import { GENERATED_IMAGES } from '../constants/branding';
import type { SiteCmsTexts } from '../types/cms';
import type { ServiceItem } from '../types/nexo';
import { AnimatedText } from './AnimatedText';
import {
  MagneticButton,
  ScrollDrawLine,
  ScrollRevealBlock,
  TiltCard,
} from './MotionPrimitives';

interface ServicesSectionProps {
  services: ServiceItem[];
  cmsTexts?: SiteCmsTexts;
  onSelectServiceForQuote: (serviceTitle: string) => void;
}

/** 01. Sites Empresariais — Realistic Laptop Mockup */
function CorporateLaptopShowcase() {
  const [tab, setTab] = useState<'visao' | 'estrutura' | 'contato'>('visao');

  return (
    <div className="flex flex-col items-center">
      <div className="w-full overflow-hidden rounded-t-2xl border-[3px] border-neutral-700/80 bg-[#0b0b0b] shadow-[0_32px_90px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/15">
        <div className="flex items-center justify-between border-b border-white/10 bg-[#141414] px-4 py-2">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-neutral-600" />
            <span className="h-2 w-2 rounded-full bg-neutral-600" />
            <span className="h-2 w-2 rounded-full bg-[#FF6900]" />
          </div>
          <span className="font-mono-tabular text-[10px] text-neutral-400">
            demonstracao-empresarial.nexo
          </span>
          <span className="text-[10px] font-semibold text-[#FF6900]">Demo</span>
        </div>

        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0a0a0a]">
          <img
            src={GENERATED_IMAGES.corporateOffice}
            alt="Exemplo demonstrativo de site empresarial em notebook"
            loading="lazy"
            className="h-full w-full object-cover opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/60 to-[#080808]/40" />

          <div className="absolute inset-0 flex flex-col justify-between p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-display text-sm font-bold tracking-tight text-white">
                HORIZONTE CORP · DEMO
              </span>
              <div className="flex gap-1.5 rounded-lg bg-black/60 p-1 backdrop-blur-md">
                {(['visao', 'estrutura', 'contato'] as const).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTab(key)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      tab === key ? 'bg-[#FF6900] text-white' : 'text-neutral-300 hover:text-white'
                    }`}
                  >
                    {key === 'visao' ? 'Visão' : key === 'estrutura' ? 'Serviços' : 'Atendimento'}
                  </button>
                ))}
              </div>
            </div>

            <div className="max-w-md rounded-2xl border border-white/15 bg-black/70 p-4 backdrop-blur-xl">
              {tab === 'visao' && (
                <>
                  <p className="text-[11px] font-semibold text-[#FF6900]">Apresentação Institucional</p>
                  <p className="font-display mt-1 text-base font-bold text-white sm:text-lg">
                    Autoridade visual e clareza comercial desde o primeiro acesso.
                  </p>
                </>
              )}
              {tab === 'estrutura' && (
                <>
                  <p className="text-[11px] font-semibold text-[#FF6900]">Páginas &amp; Catálogo</p>
                  <p className="mt-1 text-xs leading-relaxed text-neutral-200">
                    Apresentação de serviços, equipe técnica, perguntas frequentes e captação de
                    contatos integrada ao painel administrativo.
                  </p>
                </>
              )}
              {tab === 'contato' && (
                <>
                  <p className="text-[11px] font-semibold text-[#FF6900]">Conversão Direta</p>
                  <p className="mt-1 text-xs leading-relaxed text-neutral-200">
                    Formulário validado, botão direto para WhatsApp e mapa ou canais públicos
                    configuráveis em tempo real.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
      {/* Metallic Laptop Deck Base */}
      <div className="h-3 w-[104%] rounded-b-xl border-x border-b border-white/15 bg-gradient-to-b from-neutral-500 via-neutral-700 to-neutral-900 shadow-xl">
        <div className="mx-auto h-1.5 w-20 rounded-b-md bg-neutral-950" />
      </div>
    </div>
  );
}

/** 02. Sites Pessoais — Smartphone Digital Recipe Book Showcase */
function PersonalRecipesPhoneShowcase() {
  const [cat, setCat] = useState<'Massas' | 'Pães' | 'Doces'>('Massas');

  const recipes = {
    Massas: {
      title: 'Tagliatelle com Tomate Assado & Manjericão',
      prep: '35 min · Caderno Pessoal',
      steps: ['Massa fresca artesanal', 'Tomates cereja confitados', 'Manjericão e azeite extravirgem'],
    },
    Pães: {
      title: 'Pão de Fermentação Natural na Panela',
      prep: 'Fermentação 14h · Acervo de Família',
      steps: ['Farinha tipo 00 e levain ativo', 'Dobras a cada 40 minutos', 'Crosta dourada crocante'],
    },
    Doces: {
      title: 'Torta Tostada de Chocolate 70%',
      prep: '40 min · Favorita da Casa',
      steps: ['Base amanteigada de cacau', 'Ganache meio amarga', 'Flor de sal na finalização'],
    },
  };

  const current = recipes[cat];

  return (
    <div className="flex justify-center py-2">
      <div className="relative w-full max-w-[290px] overflow-hidden rounded-[36px] border-[5px] border-neutral-700/90 bg-[#0b0b0b] shadow-[0_32px_80px_-15px_rgba(0,0,0,0.9)] ring-1 ring-white/20">
        {/* Speaker Notch */}
        <div className="flex items-center justify-center bg-[#121212] py-2.5">
          <span className="h-1.5 w-14 rounded-full bg-neutral-700" />
        </div>

        {/* Food Photography Banner */}
        <div className="relative aspect-[4/3] overflow-hidden">
          <img
            src={GENERATED_IMAGES.recipesFood}
            alt="Fotografia editorial de prato caseiro no livro digital de receitas"
            loading="lazy"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b0b0b] via-black/25 to-transparent" />
          <div className="absolute inset-x-4 bottom-3 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#FF6900]">
              <ChefHat className="h-3.5 w-3.5" />
              <span>Livro de Receitas · Demo</span>
            </span>
          </div>
        </div>

        <div className="space-y-3.5 p-4">
          {/* Categories */}
          <div className="flex gap-1.5 rounded-xl bg-[#161616] p-1">
            {(['Massas', 'Pães', 'Doces'] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={`flex-1 rounded-lg py-1.5 text-[11px] font-semibold transition-colors ${
                  cat === c ? 'bg-[#FF6900] text-white' : 'text-neutral-400 hover:text-white'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <div>
            <p className="text-[11px] text-[#FF6900]">{current.prep}</p>
            <h4 className="font-display mt-0.5 text-sm font-bold text-white leading-snug">
              {current.title}
            </h4>
          </div>

          <ul className="space-y-1.5 border-t border-white/10 pt-3">
            {current.steps.map((step) => (
              <li key={step} className="flex items-center gap-2 text-xs text-neutral-300">
                <Check className="h-3.5 w-3.5 shrink-0 text-[#FF6900]" />
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/** 03. Lojas Virtuais — Interactive Storefront Demo */
function EcommerceShowcase() {
  const [finish, setFinish] = useState<'Cobre Escovado' | 'Grafite Fosco'>('Cobre Escovado');
  const [cartCount, setCartCount] = useState(1);

  return (
    <div className="overflow-hidden rounded-3xl border border-black/10 bg-[#0d0d0d] shadow-2xl dark:border-white/15">
      <div className="flex items-center justify-between border-b border-white/10 bg-[#141414] px-5 py-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-white">
          <ShoppingBag className="h-4 w-4 text-[#FF6900]" />
          <span>Vitrine Conceito · Demonstração</span>
        </div>
        <span className="font-mono-tabular rounded-lg bg-[#FF6900]/20 px-2.5 py-1 text-[11px] font-semibold text-[#FF6900]">
          Sacola ({cartCount})
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12">
        <div className="relative aspect-[4/3] sm:col-span-6 sm:aspect-auto">
          <img
            src={GENERATED_IMAGES.ecommerceLuxury}
            alt="Produtos conceituais em vitrine de loja virtual"
            loading="lazy"
            className="h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent to-[#0d0d0d]/70 hidden sm:block" />
        </div>

        <div className="flex flex-col justify-between p-5 sm:col-span-6 sm:p-6">
          <div>
            <p className="text-[11px] font-semibold text-[#FF6900]">Produto Demonstrativo</p>
            <h4 className="font-display mt-1 text-lg font-bold text-white">
              Série Acústica Studio
            </h4>
            <p className="mt-1.5 text-xs leading-relaxed text-neutral-400">
              Exemplo visual de catálogo com seleção de acabamento, variação em tempo real e fluxo
              de compra otimizado.
            </p>

            <div className="mt-4">
              <p className="text-[11px] text-neutral-400">Acabamento selecionado</p>
              <div className="mt-2 flex gap-2">
                {(['Cobre Escovado', 'Grafite Fosco'] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setFinish(opt)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      finish === opt
                        ? 'border-[#FF6900] bg-[#FF6900]/20 text-white'
                        : 'border-white/10 bg-[#181818] text-neutral-400 hover:text-white'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setCartCount((c) => c + 1)}
            className="mt-6 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#FF6900] px-4 py-2 text-xs font-semibold text-white hover:bg-[#e55e00] transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Simular adição ({finish})</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/** 04. Sistemas Personalizados — Interactive Admin Dashboard Demo */
function CustomSystemDashboardShowcase() {
  const [period, setPeriod] = useState<'Semana' | 'Mês'>('Semana');

  const bars =
    period === 'Semana' ? [42, 68, 54, 88, 76, 94, 62] : [58, 72, 64, 90, 84, 78, 96];

  return (
    <div className="overflow-hidden rounded-3xl border border-black/10 bg-[#0d0d0d] p-5 shadow-2xl dark:border-white/15 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FF6900]/20 text-[#FF6900]">
            <BarChart3 className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-semibold text-white">Painel Operacional · Demonstração</p>
            <p className="text-[11px] text-neutral-400">Indicadores ilustrativos do módulo</p>
          </div>
        </div>

        <div className="flex gap-1 rounded-lg bg-[#161616] p-1">
          {(['Semana', 'Mês'] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPeriod(p)}
              className={`rounded-md px-3 py-1 text-[11px] font-semibold transition-colors ${
                period === p ? 'bg-[#FF6900] text-white' : 'text-neutral-400 hover:text-white'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Visual Bar Chart */}
      <div className="mt-5 grid h-36 grid-cols-7 items-end gap-2.5 rounded-2xl border border-white/10 bg-[#121212] p-4">
        {bars.map((val, idx) => (
          <div key={idx} className="flex h-full flex-col items-center justify-end gap-1.5">
            <div
              style={{ height: `${val}%` }}
              className={`w-full rounded-t-md transition-all duration-300 ${
                idx === bars.length - 1 || idx === 3
                  ? 'bg-gradient-to-t from-[#FF6900]/70 to-[#FF6900]'
                  : 'bg-white/15'
              }`}
            />
            <span className="font-mono-tabular text-[10px] text-neutral-500">D{idx + 1}</span>
          </div>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3 text-center">
        {[
          { label: 'Fluxo Ativo', val: 'Em tempo real' },
          { label: 'Permissões', val: 'Multiperfil' },
          { label: 'Registros', val: 'Banco seguro' },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-white/10 bg-[#141414] px-2.5 py-2.5"
          >
            <p className="text-[10px] text-neutral-400">{item.label}</p>
            <p className="mt-0.5 text-xs font-semibold text-white">{item.val}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/** 05. Sites Esportivos — Championship Platform Demo */
function SportsChampionshipShowcase() {
  const [view, setView] = useState<'tabela' | 'jogos'>('tabela');

  return (
    <div className="overflow-hidden rounded-3xl border border-black/10 bg-[#0d0d0d] p-5 shadow-2xl dark:border-white/15 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FF6900]/20 text-[#FF6900]">
            <Trophy className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-semibold text-white">Copa Nexo · Demonstração Fictícia</p>
            <p className="text-[11px] text-neutral-400">Tabela, inscrições e placares</p>
          </div>
        </div>

        <div className="flex gap-1 rounded-lg bg-[#161616] p-1">
          <button
            type="button"
            onClick={() => setView('tabela')}
            className={`rounded-md px-3 py-1 text-[11px] font-semibold transition-colors ${
              view === 'tabela' ? 'bg-[#FF6900] text-white' : 'text-neutral-400 hover:text-white'
            }`}
          >
            Classificação
          </button>
          <button
            type="button"
            onClick={() => setView('jogos')}
            className={`rounded-md px-3 py-1 text-[11px] font-semibold transition-colors ${
              view === 'jogos' ? 'bg-[#FF6900] text-white' : 'text-neutral-400 hover:text-white'
            }`}
          >
            Rodada
          </button>
        </div>
      </div>

      {view === 'tabela' ? (
        <div className="mt-4 space-y-2 font-mono-tabular text-xs">
          {[
            { pos: '01', team: 'Atlético Horizonte (Demo)', pts: '24 PTS', sg: '+14' },
            { pos: '02', team: 'Real Vértice (Demo)', pts: '21 PTS', sg: '+9' },
            { pos: '03', team: 'União Metropolitana (Demo)', pts: '18 PTS', sg: '+6' },
            { pos: '04', team: 'Estrela Sul (Demo)', pts: '15 PTS', sg: '+2' },
          ].map((row, idx) => (
            <div
              key={row.pos}
              className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 ${
                idx === 0
                  ? 'border-[#FF6900]/45 bg-[#FF6900]/10 text-white'
                  : 'border-white/10 bg-[#141414] text-neutral-300'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-[#FF6900]">{row.pos}</span>
                <span>{row.team}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-neutral-500">SG {row.sg}</span>
                <span className="font-semibold text-white">{row.pts}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-4 space-y-2.5 text-xs">
          {[
            { home: 'Atlético Horizonte', score: '3 × 1', away: 'Estrela Sul', status: 'Encerrado' },
            { home: 'Real Vértice', score: '2 × 2', away: 'União Metropolitana', status: 'Encerrado' },
            { home: 'Nova Liga FC', score: 'Domingo · 16h', away: 'Inscrições Abertas', status: 'Próximo' },
          ].map((match) => (
            <div
              key={match.home}
              className="flex items-center justify-between rounded-xl border border-white/10 bg-[#141414] px-3.5 py-3 text-neutral-200"
            >
              <span>{match.home}</span>
              <span className="font-mono-tabular font-bold text-[#FF6900]">{match.score}</span>
              <span>{match.away}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** 06. Experiências Premium — 3D Interactive Kinetic Stage */
function Premium3DShowcase() {
  const prefersReducedMotion = useReducedMotion();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || window.matchMedia('(pointer: coarse)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-y * 12).toFixed(2)),
      ry: Number((x * 14).toFixed(2)),
    });
  };

  return (
    <div
      style={{ perspective: '1000px' }}
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      className="relative"
    >
      <div
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className="relative aspect-[16/11] overflow-hidden rounded-3xl border border-black/15 bg-[#080808] shadow-2xl dark:border-white/15"
      >
        <img
          src={GENERATED_IMAGES.sculptural3d}
          alt="Escultura tridimensional metálica representando experiências digitais premium"
          loading="lazy"
          className="h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-transparent" />
        <div className="absolute inset-x-5 bottom-5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold text-[#FF6900]">Profundidade &amp; Movimento</p>
            <p className="font-display text-base font-bold text-white">
              Mova o cursor para explorar a profundidade 3D
            </p>
          </div>
          <Layers className="h-5 w-5 text-[#FF6900]" />
        </div>
      </div>
    </div>
  );
}

export function ServicesSection({
  services,
  cmsTexts,
  onSelectServiceForQuote,
}: ServicesSectionProps) {
  const activeServices = services.filter((s) => s.active !== false);
  const servicesEyebrow = cmsTexts?.servicesEyebrow?.trim() || 'Soluções Sob Medida';
  const servicesTitle =
    cmsTexts?.servicesTitle?.trim() || 'Cada projeto ganha sua própria arquitetura visual.';
  const servicesSubtitle =
    cmsTexts?.servicesSubtitle?.trim() ||
    'Explore vitrines interativas demonstrativas do que construímos para empresas, criadores e projetos pessoais.';

  const featuredShowcases = [
    {
      match: 'Sites empresariais',
      badge: '01 · Sites Empresariais',
      title: 'Presença corporativa com estética de produto global.',
      description:
        'Sites institucionais, páginas comerciais e apresentações profissionais projetadas em alta resolução para posicionar empresas com autoridade desde o primeiro segundo.',
      Visual: CorporateLaptopShowcase,
      reverse: false,
    },
    {
      match: 'Sites pessoais',
      badge: '02 · Sites Pessoais',
      title: 'Seu livro digital de receitas, diário ou projeto autoral.',
      description:
        'Espaços exclusivos para pessoas que desejam guardar receitas culinárias com fotos, organizar estudos, manter diários privados ou transformar hobbies em algo único na web.',
      Visual: PersonalRecipesPhoneShowcase,
      reverse: true,
    },
    {
      match: 'Lojas virtuais',
      badge: '03 · Lojas Virtuais',
      title: 'Comércio digital fluido pensado para converter.',
      description:
        'Vitrines modernas com variações de produto, carrinho em tempo real, organização por categorias e experiência veloz tanto no celular quanto no computador.',
      Visual: EcommerceShowcase,
      reverse: false,
    },
    {
      match: 'Sistemas personalizados',
      badge: '04 · Sistemas Personalizados',
      title: 'Painéis administrativos, dashboards e automação sob medida.',
      description:
        'Sistemas internos, áreas de clientes, controle de cadastros, reservas e gráficos operacionais desenhados exatamente para a lógica do seu negócio.',
      Visual: CustomSystemDashboardShowcase,
      reverse: true,
    },
    {
      match: 'Sites esportivos',
      badge: '05 · Sites Esportivos',
      title: 'Portais para campeonatos, inscrições e tabelas ao vivo.',
      description:
        'Estruturas completas para ligas e torneios com rodadas, resultados, classificação automática e gestão de atletas e equipes.',
      Visual: SportsChampionshipShowcase,
      reverse: false,
    },
    {
      match: 'Sites interativos e experiências em 3D',
      badge: '06 · Experiências Premium',
      title: 'Animações cinematográficas e interfaces em 3D.',
      description:
        'Sites com profundidade espacial, transições coreografadas durante a rolagem e identidade visual exclusiva para lançamentos e marcas memoráveis.',
      Visual: Premium3DShowcase,
      reverse: true,
    },
  ];

  // Remaining services (e.g., Plataformas educacionais, Portfólios profissionais, Projetos personalizados, or admin-added services)
  const featuredTitles = new Set(featuredShowcases.map((f) => f.match.toLowerCase()));
  const additionalServices = activeServices.filter(
    (s) => !featuredTitles.has(s.title.toLowerCase())
  );

  return (
    <section
      id="servicos"
      className="relative overflow-hidden bg-transparent py-24 sm:py-32"
    >
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <ScrollRevealBlock direction="left">
            <p className="inline-block rounded-lg border border-black/15 bg-white/82 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-[#080808] dark:border-white/20 dark:bg-black/68 dark:text-[#FFE4CC]">
              {servicesEyebrow}
            </p>
          </ScrollRevealBlock>
          <AnimatedText
            as="h2"
            mode="letter"
            text={servicesTitle}
            className="font-display mt-4 text-balance text-3xl font-bold leading-[1.08] tracking-tight text-[#080808] drop-shadow-[0_2px_18px_rgba(255,255,255,0.2)] dark:text-white dark:drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)] sm:text-5xl"
          />
          <ScrollRevealBlock delay={0.1}>
            <p className="mt-4 text-base leading-relaxed text-neutral-900 dark:text-white/90">
              {servicesSubtitle}
            </p>
          </ScrollRevealBlock>
        </div>

        <ScrollDrawLine className="mt-10" />

        {/* Large Interactive Showcase Stages */}
        <div className="mt-14 space-y-20 sm:space-y-28">
          {featuredShowcases.map((stage) => {
            const matchedService = activeServices.find(
              (s) => s.title.toLowerCase() === stage.match.toLowerCase()
            );
            const targetTitle = matchedService?.title || stage.match;
            const VisualComponent = stage.Visual;

            return (
              <div
                key={stage.badge}
                className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14"
              >
                <ScrollRevealBlock
                  direction={stage.reverse ? 'right' : 'left'}
                  className={`lg:col-span-5 ${stage.reverse ? 'lg:order-2' : 'lg:order-1'}`}
                >
                  <div className="rounded-3xl border border-black/10 bg-white/86 p-7 shadow-xl dark:border-white/15 dark:bg-[#0d0d0f]/86 sm:p-8">
                    <p className="font-mono-tabular text-xs font-semibold uppercase tracking-widest text-[#FF6900]">
                      {stage.badge}
                    </p>
                    <AnimatedText
                      as="h3"
                      mode="word"
                      text={stage.title}
                      className="font-display mt-3 text-balance text-2xl font-bold tracking-tight text-[#080808] dark:text-white sm:text-4xl"
                    />
                    <p className="mt-4 text-base leading-relaxed text-neutral-700 dark:text-neutral-200">
                      {matchedService?.description || stage.description}
                    </p>

                    {matchedService?.highlights && matchedService.highlights.length > 0 && (
                      <p className="mt-5 border-t border-black/10 pt-4 text-xs font-medium text-neutral-600 dark:border-white/10 dark:text-neutral-300">
                        {matchedService.highlights.join(' · ')}
                      </p>
                    )}

                    <MagneticButton
                      onClick={() => onSelectServiceForQuote(targetTitle)}
                      className="group mt-7 inline-flex min-h-11 items-center gap-2 rounded-2xl bg-[#FF6900] px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_30px_-10px_rgba(255,105,0,0.75)] transition-colors hover:bg-[#e55e00]"
                    >
                      <span>Solicitar orçamento</span>
                      <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </MagneticButton>
                  </div>
                </ScrollRevealBlock>

                <ScrollRevealBlock
                  direction={stage.reverse ? 'left' : 'right'}
                  delay={0.08}
                  className={`lg:col-span-7 ${stage.reverse ? 'lg:order-1' : 'lg:order-2'}`}
                >
                  <TiltCard intensity={3.5}>
                    <VisualComponent />
                  </TiltCard>
                </ScrollRevealBlock>
              </div>
            );
          })}
        </div>

        {/* Additional & Custom Capabilities Row (Educação, Portfólios, Projetos Personalizados, Admin additions) */}
        {additionalServices.length > 0 && (
          <div className="mt-24 pt-12">
            <ScrollDrawLine className="mb-12" />
            <ScrollRevealBlock>
              <p className="inline-block rounded-lg border border-black/15 bg-white/82 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#080808] dark:border-white/20 dark:bg-black/68 dark:text-[#FFE4CC]">
                Mais Especialidades
              </p>
              <AnimatedText
                as="h3"
                mode="word"
                text="Outras frentes sob medida disponíveis"
                className="font-display mt-3 text-2xl font-bold text-[#080808] dark:text-white sm:text-3xl"
              />
            </ScrollRevealBlock>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {additionalServices.map((svc, idx) => {
                const lower = svc.title.toLowerCase();
                const Icon = lower.includes('educa')
                  ? GraduationCap
                  : lower.includes('portf')
                    ? Award
                    : lower.includes('sistema')
                      ? Cpu
                      : lower.includes('pesso')
                        ? BookOpen
                        : lower.includes('empres')
                          ? Building2
                          : Sparkles;
                return (
                  <ScrollRevealBlock key={svc.id} delay={idx * 0.07} direction="scale">
                    <TiltCard intensity={4.5} className="h-full">
                      <div className="group flex h-full flex-col justify-between rounded-3xl border border-black/10 bg-white/88 p-7 transition-all duration-300 hover:-translate-y-1 hover:border-[#FF6900]/70 dark:border-white/15 dark:bg-[#0e0e10]/88">
                        <div>
                          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FF6900]/15 text-[#FF6900] transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                            <Icon className="h-5 w-5" />
                          </div>
                          <p className="mt-4 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                            {svc.category}
                          </p>
                          <h4 className="font-display mt-1 text-xl font-bold text-[#080808] transition-colors duration-200 group-hover:text-[#FF6900] dark:text-white">
                            {svc.title}
                          </h4>
                          <p className="mt-2.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                            {svc.description}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onSelectServiceForQuote(svc.title)}
                          className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-black/10 bg-[#080808] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:border-[#FF6900] hover:bg-[#FF6900] dark:border-white/15"
                        >
                          <span>Solicitar orçamento</span>
                          <ArrowUpRight className="h-4 w-4" />
                        </button>
                      </div>
                    </TiltCard>
                  </ScrollRevealBlock>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
