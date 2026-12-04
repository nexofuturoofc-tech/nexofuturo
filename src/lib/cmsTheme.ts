import type { CSSProperties } from 'react';
import type { CmsCardRadius, CmsFontChoice, SiteCmsAppearance } from '../types/cms';

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

export function sanitizeHexColor(raw: string | undefined, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  return HEX_COLOR_RE.test(trimmed) ? trimmed : fallback;
}

export function hexToRgbTuple(hex: string): string {
  const clean = sanitizeHexColor(hex, '#FF6900').slice(1);
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `${r}, ${g}, ${b}`;
}

export function resolveSafeCmsLink(raw: string): {
  type: 'none' | 'section' | 'route' | 'external';
  target: string;
} {
  const trimmed = (raw || '').trim();
  if (!trimmed) return { type: 'none', target: '' };

  if (trimmed.startsWith('#')) {
    const cleanId = trimmed.slice(1).replace(/[^a-zA-Z0-9_-]/g, '');
    return cleanId ? { type: 'section', target: cleanId } : { type: 'none', target: '' };
  }

  if (trimmed === '/projetos' || trimmed === 'projetos') {
    return { type: 'route', target: 'projetos' };
  }
  if (trimmed === '/contato' || trimmed === 'contato') {
    return { type: 'route', target: 'contato' };
  }
  if (trimmed === '/orcamento' || trimmed === 'orcamento') {
    return { type: 'section', target: 'orcamento' };
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:') {
      return { type: 'external', target: parsed.toString() };
    }
  } catch {
    // Reject invalid or unsafe protocols (e.g. javascript:, data:)
  }

  return { type: 'none', target: '' };
}

function getFontStack(font: CmsFontChoice): string {
  return `'${font}', 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif`;
}

function getRadiusPx(preset: CmsCardRadius): string {
  if (preset === 'sharp') return '12px';
  if (preset === 'pill') return '32px';
  return '24px';
}

function getSpeedFactor(speed: SiteCmsAppearance['animationSpeed']): number {
  if (speed === 'slow') return 1.5;
  if (speed === 'fast') return 0.65;
  return 1;
}

export function buildCmsRootStyle(
  appearance: SiteCmsAppearance,
  theme: 'dark' | 'light'
): CSSProperties {
  const primary = sanitizeHexColor(appearance.primaryColor, '#FF6900');
  const secondary = sanitizeHexColor(appearance.secondaryColor, '#181818');
  const button = sanitizeHexColor(appearance.buttonColor, primary);
  const textDark = sanitizeHexColor(appearance.textColorDark, '#FFFFFF');
  const textLight = sanitizeHexColor(appearance.textColorLight, '#080808');
  const activeText = theme === 'dark' ? textDark : textLight;
  const speed = getSpeedFactor(appearance.animationSpeed);
  const headingScale = Math.min(1.25, Math.max(0.85, Number(appearance.headingScale) || 1));
  const glow = Math.min(2, Math.max(0, Number(appearance.glowIntensity ?? 1)));
  const bgOpacity = Math.min(1.5, Math.max(0.15, Number(appearance.backgroundOpacity ?? 1)));

  return {
    '--nexo-orange': primary,
    '--nexo-primary-rgb': hexToRgbTuple(primary),
    '--nexo-secondary': secondary,
    '--nexo-btn': button,
    '--nexo-btn-rgb': hexToRgbTuple(button),
    '--nexo-text-active': activeText,
    '--nexo-font-heading': getFontStack(appearance.headingFont || 'Outfit'),
    '--nexo-font-body': getFontStack(appearance.bodyFont || 'Plus Jakarta Sans'),
    '--nexo-heading-scale': String(headingScale),
    '--nexo-card-radius': getRadiusPx(appearance.cardRadius || 'rounded'),
    '--nexo-anim-speed': String(speed),
    '--nexo-glow-intensity': String(glow),
    '--nexo-bg-opacity': String(bgOpacity),
    color: activeText,
    fontFamily: getFontStack(appearance.bodyFont || 'Plus Jakarta Sans'),
  } as CSSProperties;
}

export function highlightWordsList(raw: string): string[] {
  return (raw || '')
    .split(',')
    .map((w) => w.trim())
    .filter(Boolean);
}
