import { useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { GENERATED_IMAGES } from '../constants/branding';
import { useCmsAppearance } from '../lib/CmsAppearanceContext';
import { hexToRgbTuple, sanitizeHexColor } from '../lib/cmsTheme';
import { ResolvedImage } from './ResolvedImage';

interface CinematicBackgroundProps {
  theme: 'dark' | 'light';
  customBgImage?: string;
}

const SECTION_IDS = [
  'inicio',
  'sobre',
  'servicos',
  'possibilidades',
  'portfolio',
  'orcamento',
  'rodape',
] as const;

const DEFAULT_STOPS = [0, 0.14, 0.3, 0.56, 0.72, 0.86, 0.96];

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(0.0001, edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Computes smooth crossfade weights (sum === 1.0) across the 7 distinct wallpapers
 * without changing background colors, avoiding abrupt cuts or dark intermediate screens.
 */
function computeLayerWeights(progress: number, stops: number[]): number[] {
  const weights = [0, 0, 0, 0, 0, 0, 0];
  const p = Math.max(0, Math.min(1, progress));
  const last = stops.length - 1;

  if (p <= stops[0]) {
    weights[0] = 1;
    return weights;
  }
  if (p >= stops[last]) {
    weights[last] = 1;
    return weights;
  }

  for (let i = 0; i < last; i++) {
    const start = stops[i];
    const end = stops[i + 1];
    if (p >= start && p <= end) {
      const span = Math.max(0.0001, end - start);
      const rawT = (p - start) / span;
      const mix = smoothstep(0.28, 0.94, rawT);
      weights[i] = 1 - mix;
      weights[i + 1] = mix;
      return weights;
    }
  }

  weights[0] = 1;
  return weights;
}

export function CinematicBackground({ theme, customBgImage }: CinematicBackgroundProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const appearance = useCmsAppearance();
  const [isMobile, setIsMobile] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);

  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const stopsRef = useRef<number[]>(DEFAULT_STOPS);
  const rafScheduledRef = useRef(false);

  const isDark = theme === 'dark';
  const accentHex = sanitizeHexColor(appearance.primaryColor, '#FF6900');
  const accentRgb = hexToRgbTuple(accentHex);
  const bgOpacity = Math.min(1.5, Math.max(0.15, Number(appearance.backgroundOpacity ?? 1)));
  const bgStyle = appearance.backgroundStyle || 'cinematic';
  const bgAnimEnabled = Boolean(appearance.enableBgAnimations) && !prefersReducedMotion;

  useEffect(() => {
    const updateViewport = () => setIsMobile(window.innerWidth < 768);
    updateViewport();

    const applyWeights = () => {
      rafScheduledRef.current = false;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      const weights = computeLayerWeights(progress, stopsRef.current);

      for (let i = 0; i < SECTION_IDS.length; i++) {
        const el = layerRefs.current[i];
        if (!el) continue;
        const w = weights[i];
        const active = w > 0.015;
        el.style.opacity = active ? w.toFixed(3) : '0';
        el.style.visibility = active ? 'visible' : 'hidden';
        el.dataset.active = active ? 'true' : 'false';
      }
    };

    const measureStops = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const getStop = (id: string, fallback: number, offsetBias: number) => {
        const el = document.getElementById(id);
        if (!el) return fallback;
        const top = el.getBoundingClientRect().top + window.scrollY + offsetBias;
        return Math.max(0, Math.min(0.99, top / maxScroll));
      };

      const nextStops = [
        0,
        Math.max(0.06, getStop('sobre', DEFAULT_STOPS[1], -window.innerHeight * 0.25)),
        Math.max(0.14, getStop('servicos', DEFAULT_STOPS[2], -window.innerHeight * 0.22)),
        Math.max(0.28, getStop('possibilidades', DEFAULT_STOPS[3], -window.innerHeight * 0.22)),
        Math.max(0.45, getStop('portfolio', DEFAULT_STOPS[4], -window.innerHeight * 0.22)),
        Math.max(0.62, getStop('orcamento', DEFAULT_STOPS[5], -window.innerHeight * 0.2)),
        Math.max(0.78, Math.min(0.98, getStop('rodape', DEFAULT_STOPS[6], -window.innerHeight * 0.35))),
      ];

      for (let i = 1; i < nextStops.length; i++) {
        if (nextStops[i] <= nextStops[i - 1] + 0.03) {
          nextStops[i] = Math.min(0.99, nextStops[i - 1] + 0.035);
        }
      }

      stopsRef.current = nextStops;
      applyWeights();
    };

    const handleScroll = () => {
      if (rafScheduledRef.current) return;
      rafScheduledRef.current = true;
      window.requestAnimationFrame(applyWeights);
    };

    const handleVisibility = () => {
      setTabHidden(document.hidden);
    };

    const initTimer = window.setTimeout(measureStops, 120);
    applyWeights();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measureStops) : null;
    resizeObserver?.observe(document.body);

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', updateViewport, { passive: true });
    window.addEventListener('resize', measureStops, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearTimeout(initTimer);
      resizeObserver?.disconnect();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', updateViewport);
      window.removeEventListener('resize', measureStops);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const lineStrokeMuted = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(8,8,8,0.1)';
  const graphiteFill = isDark ? 'rgba(24,24,28,0.85)' : 'rgba(218,221,230,0.75)';
  const graphiteFillSoft = isDark ? 'rgba(34,34,40,0.55)' : 'rgba(206,210,222,0.55)';

  return (
    <div
      aria-hidden="true"
      data-nexo-bg-root="true"
      data-tab-hidden={tabHidden ? 'true' : 'false'}
      data-bg-anim={bgAnimEnabled ? 'true' : 'false'}
      data-reduced-motion={prefersReducedMotion ? 'true' : 'false'}
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden transition-colors duration-300"
    >
      {/* Consistent Foundation Backdrop (changes ONLY via manual Light/Dark theme switch) */}
      <div
        className={`absolute inset-0 ${
          isDark ? 'bg-[#080808]' : 'bg-[#F4F5F8]'
        }`}
      />

      {customBgImage?.trim() && (
        <div
          className="absolute inset-0"
          style={{ opacity: Number((0.18 * bgOpacity).toFixed(3)) }}
        >
          <ResolvedImage
            src={customBgImage}
            alt=""
            className={`h-full w-full object-cover ${
              isDark ? 'mix-blend-lighten' : 'mix-blend-multiply'
            }`}
          />
        </div>
      )}

      {bgStyle !== 'cinematic' ? (
        <div className="absolute inset-0 overflow-hidden" style={{ opacity: bgOpacity }}>
          <div
            className="nexo-anim nexo-anim-breathe absolute -right-24 -top-24 h-[560px] w-[560px] rounded-full"
            style={{
              background:
                bgStyle === 'minimal_dark'
                  ? `radial-gradient(circle, rgba(${accentRgb},0.22) 0%, rgba(${accentRgb},0.05) 45%, transparent 72%)`
                  : isDark
                    ? 'radial-gradient(circle, rgba(255,255,255,0.08) 0%, transparent 70%)'
                    : 'radial-gradient(circle, rgba(8,8,8,0.06) 0%, transparent 70%)',
            }}
          />
          {bgStyle === 'minimal_dark' && (
            <div
              className="nexo-anim nexo-anim-float-b absolute -bottom-32 -left-24 h-[480px] w-[480px] rounded-full"
              style={{
                background: `radial-gradient(circle, rgba(${accentRgb},0.14) 0%, transparent 72%)`,
              }}
            />
          )}
        </div>
      ) : (
        <div className="absolute inset-0" style={{ opacity: bgOpacity }}>
          {/* 1. PÁGINA INICIAL — Ondas abstratas pretas e laranjas */}
          <div
            ref={(el) => {
              layerRefs.current[0] = el;
            }}
            data-nexo-bg-layer="true"
            data-active="true"
            style={{ opacity: 1, visibility: 'visible' }}
            className="absolute inset-0 overflow-hidden"
          >
            <img
              src={GENERATED_IMAGES.bgLiquidMetal}
              alt=""
              decoding="async"
              className={`absolute inset-0 h-full w-full object-cover object-center ${
                isDark ? 'opacity-[0.14] mix-blend-lighten' : 'opacity-[0.07] mix-blend-multiply'
              }`}
            />

            {/* Soft accent top-right studio lighting */}
            <div
              className={`nexo-anim nexo-anim-breathe absolute -right-24 -top-24 rounded-full ${
                isMobile ? 'h-[320px] w-[320px]' : 'h-[580px] w-[580px]'
              }`}
              style={{
                background: isDark
                  ? `radial-gradient(circle, rgba(${accentRgb},0.22) 0%, rgba(${accentRgb},0.05) 45%, transparent 72%)`
                  : `radial-gradient(circle, rgba(${accentRgb},0.16) 0%, rgba(${accentRgb},0.04) 45%, transparent 72%)`,
              }}
            />

        {/* Animated Abstract Black & Orange Waves */}
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          className="nexo-anim nexo-anim-wave-a absolute -inset-x-[6%] bottom-0 h-[82%] w-[112%]"
        >
          <defs>
            <linearGradient id="heroOrangeWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FF6900" stopOpacity="0" />
              <stop offset="35%" stopColor="#FF6900" stopOpacity={isDark ? '0.32' : '0.24'} />
              <stop offset="70%" stopColor="#ff9447" stopOpacity={isDark ? '0.24' : '0.18'} />
              <stop offset="100%" stopColor="#FF6900" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="heroStrokeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FF6900" stopOpacity="0" />
              <stop offset="45%" stopColor="#FF6900" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.2" />
            </linearGradient>
          </defs>
          <path
            d="M0,490 C280,360 540,610 860,460 C1120,340 1300,450 1440,390 L1440,900 L0,900 Z"
            fill={graphiteFill}
          />
          <path
            d="M0,560 C310,440 620,670 980,500 C1190,400 1340,490 1440,440 L1440,900 L0,900 Z"
            fill="url(#heroOrangeWaveGrad)"
          />
          <path
            d="M0,560 C310,440 620,670 980,500 C1190,400 1340,490 1440,440"
            fill="none"
            stroke="url(#heroStrokeGrad)"
            strokeWidth="2"
          />
        </svg>

        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          className="nexo-anim nexo-anim-wave-b absolute -inset-x-[6%] bottom-0 h-[68%] w-[112%]"
        >
          <path
            d="M0,620 C360,520 680,740 1040,590 C1250,500 1360,560 1440,530 L1440,900 L0,900 Z"
            fill={isDark ? 'rgba(8,8,8,0.82)' : 'rgba(244,245,248,0.72)'}
          />
          <path
            d="M0,620 C360,520 680,740 1040,590 C1250,500 1360,560 1440,530"
            fill="none"
            stroke={isDark ? 'rgba(255,105,0,0.45)' : 'rgba(255,105,0,0.38)'}
            strokeWidth="1.5"
          />
        </svg>
      </div>

      {/* 2. SOBRE A EMPRESA — Linhas luminosas curvas em movimento */}
      <div
        ref={(el) => {
          layerRefs.current[1] = el;
        }}
        data-nexo-bg-layer="true"
        data-active="false"
        style={{ opacity: 0, visibility: 'hidden' }}
        className="absolute inset-0 overflow-hidden"
      >
        <div
          className="nexo-anim nexo-anim-breathe absolute left-[10%] top-[18%] h-[420px] w-[420px] rounded-full"
          style={{
            background: isDark
              ? 'radial-gradient(circle, rgba(255,105,0,0.14) 0%, transparent 70%)'
              : 'radial-gradient(circle, rgba(255,105,0,0.11) 0%, transparent 70%)',
          }}
        />
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          className="nexo-anim nexo-anim-curve absolute -inset-[5%] h-[110%] w-[110%]"
        >
          <defs>
            <linearGradient id="aboutGlowLineA" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FF6900" stopOpacity="0" />
              <stop offset="40%" stopColor="#FF6900" stopOpacity="0.85" />
              <stop offset="75%" stopColor="#ffb380" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#FF6900" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M-80,220 C260,110 560,390 920,250 C1180,150 1360,230 1520,170"
            fill="none"
            stroke="url(#aboutGlowLineA)"
            strokeWidth="2.2"
            strokeDasharray="180 180"
            className="nexo-anim nexo-anim-dash"
          />
          <path
            d="M-80,410 C280,290 610,560 980,410 C1220,310 1380,380 1520,330"
            fill="none"
            stroke={lineStrokeMuted}
            strokeWidth="1.5"
          />
          <path
            d="M-80,580 C340,460 660,720 1060,560 C1260,480 1400,530 1520,490"
            fill="none"
            stroke="url(#aboutGlowLineA)"
            strokeWidth="2"
            strokeDasharray="140 220"
            className="nexo-anim nexo-anim-dash"
          />
          <path
            d="M-80,730 C320,620 710,820 1120,680 C1300,620 1420,660 1520,640"
            fill="none"
            stroke={lineStrokeMuted}
            strokeWidth="1.2"
          />
        </svg>
      </div>

      {/* 3. SERVIÇOS — Formas fluidas e abstratas */}
      <div
        ref={(el) => {
          layerRefs.current[2] = el;
        }}
        data-nexo-bg-layer="true"
        data-active="false"
        style={{ opacity: 0, visibility: 'hidden' }}
        className="absolute inset-0 overflow-hidden"
      >
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          className="nexo-anim nexo-anim-float-a absolute -left-[8%] -top-[6%] h-[112%] w-[116%]"
        >
          <defs>
            <radialGradient id="svcFluidOrange" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FF6900" stopOpacity={isDark ? '0.26' : '0.2'} />
              <stop offset="65%" stopColor="#FF6900" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#FF6900" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path
            d="M220,240 C360,120 620,160 680,330 C740,500 540,680 350,640 C160,600 80,360 220,240 Z"
            fill="url(#svcFluidOrange)"
            stroke={isDark ? 'rgba(255,105,0,0.28)' : 'rgba(255,105,0,0.22)'}
            strokeWidth="1.5"
          />
          <path
            d="M880,140 C1060,80 1280,180 1290,360 C1300,540 1100,650 930,580 C760,510 700,200 880,140 Z"
            fill={graphiteFillSoft}
            stroke={lineStrokeMuted}
            strokeWidth="1.5"
          />
        </svg>

        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          className="nexo-anim nexo-anim-float-b absolute -inset-[4%] h-[108%] w-[108%]"
        >
          <ellipse
            cx="720"
            cy="520"
            rx="420"
            ry="220"
            fill="none"
            stroke={isDark ? 'rgba(255,105,0,0.22)' : 'rgba(255,105,0,0.18)'}
            strokeWidth="1.6"
          />
          <ellipse
            cx="740"
            cy="500"
            rx="300"
            ry="150"
            fill={isDark ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.35)'}
            stroke={lineStrokeMuted}
            strokeWidth="1.2"
          />
        </svg>
      </div>

      {/* 4. POSSIBILIDADES — Linhas tecnológicas minimalistas */}
      <div
        ref={(el) => {
          layerRefs.current[3] = el;
        }}
        data-nexo-bg-layer="true"
        data-active="false"
        style={{ opacity: 0, visibility: 'hidden' }}
        className="absolute inset-0 overflow-hidden"
      >
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          className="nexo-anim nexo-anim-curve absolute inset-0 h-full w-full"
        >
          <defs>
            <linearGradient id="techLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FF6900" stopOpacity="0" />
              <stop offset="50%" stopColor="#FF6900" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#FF6900" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Clean architectural circuit/blueprint lines */}
          <polyline
            points="0,180 420,180 510,270 1040,270 1120,190 1440,190"
            fill="none"
            stroke={lineStrokeMuted}
            strokeWidth="1.2"
          />
          <polyline
            points="0,180 420,180 510,270 1040,270 1120,190 1440,190"
            fill="none"
            stroke="url(#techLineGrad)"
            strokeWidth="2"
            strokeDasharray="160 200"
            className="nexo-anim nexo-anim-dash"
          />

          <polyline
            points="0,470 290,470 360,400 880,400 960,480 1440,480"
            fill="none"
            stroke={lineStrokeMuted}
            strokeWidth="1.2"
          />
          <polyline
            points="0,680 540,680 620,600 1160,600 1240,670 1440,670"
            fill="none"
            stroke="url(#techLineGrad)"
            strokeWidth="1.8"
            strokeDasharray="120 240"
            className="nexo-anim nexo-anim-dash"
          />

          <circle cx="510" cy="270" r="4" fill="#FF6900" opacity="0.75" />
          <circle cx="1040" cy="270" r="4" fill="#FF6900" opacity="0.75" />
          <circle cx="360" cy="400" r="3.5" fill={isDark ? '#ffffff' : '#181818'} opacity="0.45" />
          <circle cx="620" cy="600" r="4" fill="#FF6900" opacity="0.7" />
        </svg>
      </div>

      {/* 5. PORTFÓLIO — Curvas elegantes com iluminação discreta */}
      <div
        ref={(el) => {
          layerRefs.current[4] = el;
        }}
        data-nexo-bg-layer="true"
        data-active="false"
        style={{ opacity: 0, visibility: 'hidden' }}
        className="absolute inset-0 overflow-hidden"
      >
        <div
          className="nexo-anim nexo-anim-breathe absolute left-1/2 top-0 h-[440px] w-[780px] -translate-x-1/2"
          style={{
            background: isDark
              ? 'radial-gradient(ellipse at 50% 0%, rgba(255,255,255,0.09) 0%, rgba(255,105,0,0.08) 42%, transparent 74%)'
              : 'radial-gradient(ellipse at 50% 0%, rgba(255,255,255,0.85) 0%, rgba(255,105,0,0.08) 46%, transparent 76%)',
          }}
        />
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          className="nexo-anim nexo-anim-wave-a absolute -inset-[4%] h-[108%] w-[108%]"
        >
          <path
            d="M-60,820 Q380,140 720,420 T1500,120"
            fill="none"
            stroke={lineStrokeMuted}
            strokeWidth="1.5"
          />
          <path
            d="M-60,860 Q420,220 760,480 T1500,200"
            fill="none"
            stroke={isDark ? 'rgba(255,105,0,0.34)' : 'rgba(255,105,0,0.28)'}
            strokeWidth="1.8"
          />
          <path
            d="M-60,180 Q460,520 840,340 T1500,760"
            fill="none"
            stroke={lineStrokeMuted}
            strokeWidth="1.3"
          />
        </svg>
      </div>

      {/* 6. ORÇAMENTO — Fundo escuro/sofisticado com ondas suaves */}
      <div
        ref={(el) => {
          layerRefs.current[5] = el;
        }}
        data-nexo-bg-layer="true"
        data-active="false"
        style={{ opacity: 0, visibility: 'hidden' }}
        className="absolute inset-0 overflow-hidden"
      >
        <div
          className="nexo-anim nexo-anim-breathe absolute left-1/2 top-[52%] h-[520px] w-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            background: isDark
              ? 'radial-gradient(circle, rgba(255,105,0,0.2) 0%, rgba(255,105,0,0.04) 50%, transparent 74%)'
              : 'radial-gradient(circle, rgba(255,105,0,0.14) 0%, rgba(255,105,0,0.03) 50%, transparent 74%)',
          }}
        />
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          className="nexo-anim nexo-anim-wave-b absolute -inset-x-[6%] bottom-0 h-[72%] w-[112%]"
        >
          <path
            d="M0,520 C340,470 720,610 1080,530 C1260,490 1370,515 1440,500 L1440,900 L0,900 Z"
            fill={graphiteFillSoft}
          />
          <path
            d="M0,520 C340,470 720,610 1080,530 C1260,490 1370,515 1440,500"
            fill="none"
            stroke={isDark ? 'rgba(255,105,0,0.42)' : 'rgba(255,105,0,0.34)'}
            strokeWidth="1.6"
          />
          <path
            d="M0,650 C380,600 760,710 1120,640 C1280,610 1380,630 1440,620"
            fill="none"
            stroke={lineStrokeMuted}
            strokeWidth="1.3"
          />
        </svg>
      </div>

      {/* 7. RODAPÉ — Fundo preto com linhas laranjas minimalistas */}
      <div
        ref={(el) => {
          layerRefs.current[6] = el;
        }}
        data-nexo-bg-layer="true"
        data-active="false"
        style={{ opacity: 0, visibility: 'hidden' }}
        className="absolute inset-0 overflow-hidden bg-[#060607]"
      >
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          className="nexo-anim nexo-anim-curve absolute inset-0 h-full w-full"
        >
          <defs>
            <linearGradient id="footerMinimalLine" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FF6900" stopOpacity="0.1" />
              <stop offset="55%" stopColor="#FF6900" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#FF6900" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M1440,260 C1040,340 620,470 240,630"
            fill="none"
            stroke="url(#footerMinimalLine)"
            strokeWidth="1.6"
            strokeDasharray="160 200"
            className="nexo-anim nexo-anim-dash"
          />
          <path
            d="M1440,540 C1020,540 640,590 240,645"
            fill="none"
            stroke="rgba(255,105,0,0.32)"
            strokeWidth="1.2"
          />
          <path
            d="M0,430 C110,500 170,570 235,640"
            fill="none"
            stroke="url(#footerMinimalLine)"
            strokeWidth="1.5"
          />
        </svg>
      </div>
        </div>
      )}

      {/* Ultra-light Architectural Grid Texture */}
      <div className={`bg-nexo-grid absolute inset-0 ${isMobile ? 'opacity-25' : 'opacity-35'}`} />
    </div>
  );
}
