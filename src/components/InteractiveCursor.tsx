import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { useEffect, useState } from 'react';
import { useCmsAppearance } from '../lib/CmsAppearanceContext';
import { hexToRgbTuple, sanitizeHexColor } from '../lib/cmsTheme';

interface InteractiveCursorProps {
  theme: 'dark' | 'light';
}

export function InteractiveCursor({ theme }: InteractiveCursorProps) {
  const prefersReducedMotion = useReducedMotion();
  const appearance = useCmsAppearance();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);

  const mouseX = useMotionValue(-400);
  const mouseY = useMotionValue(-400);

  const smoothX = useSpring(mouseX, { stiffness: 220, damping: 28, mass: 0.5 });
  const smoothY = useSpring(mouseY, { stiffness: 220, damping: 28, mass: 0.5 });

  useEffect(() => {
    if (prefersReducedMotion || !appearance.enableCursorGlow) {
      setEnabled(false);
      return;
    }

    const media = window.matchMedia('(hover: hover) and (pointer: fine)');
    const updateDeviceCapability = () => {
      setEnabled(media.matches && window.innerWidth >= 768);
    };

    updateDeviceCapability();
    media.addEventListener('change', updateDeviceCapability);
    window.addEventListener('resize', updateDeviceCapability, { passive: true });

    return () => {
      media.removeEventListener('change', updateDeviceCapability);
      window.removeEventListener('resize', updateDeviceCapability);
    };
  }, [appearance.enableCursorGlow, prefersReducedMotion]);

  useEffect(() => {
    if (!enabled) return;

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      if (!visible) setVisible(true);
    };

    const handleMouseLeave = () => {
      setVisible(false);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [enabled, mouseX, mouseY, visible]);

  if (!enabled) return null;

  const rgb = hexToRgbTuple(sanitizeHexColor(appearance.primaryColor, '#FF6900'));
  const glow = Math.min(2, Math.max(0.1, Number(appearance.glowIntensity ?? 1)));
  const alphaInner = (theme === 'dark' ? 0.13 : 0.1) * glow;
  const alphaOuter = (theme === 'dark' ? 0.04 : 0.03) * glow;

  return (
    <motion.div
      aria-hidden="true"
      style={{
        x: smoothX,
        y: smoothY,
        translateX: '-50%',
        translateY: '-50%',
      }}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.25 }}
      className="pointer-events-none fixed left-0 top-0 z-10 h-[420px] w-[420px] rounded-full"
    >
      <div
        className="h-full w-full rounded-full"
        style={{
          background: `radial-gradient(circle, rgba(${rgb},${alphaInner.toFixed(3)}) 0%, rgba(${rgb},${alphaOuter.toFixed(3)}) 42%, transparent 70%)`,
        }}
      />
    </motion.div>
  );
}
