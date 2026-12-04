import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { useCmsAppearance } from '../lib/CmsAppearanceContext';
import { AnimatedText } from './AnimatedText';

export { AnimatedText };

interface MaskedTitleProps {
  text: string;
  highlightWord?: string;
  highlightWords?: string[];
  className?: string;
  as?: 'h1' | 'h2' | 'h3' | 'h4';
  mode?: 'letter' | 'word';
  active?: boolean;
}

/**
 * Backward-compatible wrapper routing to AnimatedText letter/word cinematic reveal
 */
export function MaskedTitle({
  text,
  highlightWord,
  highlightWords,
  className = '',
  as = 'h2',
  mode = 'letter',
  active = true,
}: MaskedTitleProps) {
  return (
    <AnimatedText
      text={text}
      highlightWord={highlightWord}
      highlightWords={highlightWords}
      className={className}
      as={as}
      mode={mode}
      active={active}
    />
  );
}

/**
 * Bidirectional scroll-linked container that animates cleanly on both entry and exit
 */
export function ScrollRevealBlock({
  children,
  className = '',
  direction = 'up',
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  direction?: 'up' | 'left' | 'right' | 'scale';
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const appearance = useCmsAppearance();
  const isInView = useInView(ref, { once: false, amount: 0.08 });
  const skipMotion = Boolean(prefersReducedMotion) || !appearance.enableTextAnimations;
  const speedScale =
    appearance.animationSpeed === 'slow' ? 1.4 : appearance.animationSpeed === 'fast' ? 0.65 : 1;

  const hiddenState =
    direction === 'left'
      ? { opacity: 0, x: -32, y: 0, scale: 1 }
      : direction === 'right'
        ? { opacity: 0, x: 32, y: 0, scale: 1 }
        : direction === 'scale'
          ? { opacity: 0, x: 0, y: 22, scale: 0.95 }
          : { opacity: 0, x: 0, y: 26, scale: 1 };

  return (
    <motion.div
      ref={ref}
      initial={skipMotion ? false : hiddenState}
      animate={
        skipMotion || isInView
          ? {
              opacity: 1,
              x: 0,
              y: 0,
              scale: 1,
              transition: { duration: 0.62 * speedScale, delay, ease: [0.16, 1, 0.3, 1] },
            }
          : {
              ...hiddenState,
              transition: { duration: 0.38 * speedScale, delay: 0, ease: [0.4, 0, 1, 1] },
            }
      }
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Decorative line that draws itself horizontally based on scroll progress
 */
export function ScrollDrawLine({
  className = '',
  accent = false,
}: {
  className?: string;
  accent?: boolean;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 92%', 'end 35%'],
  });
  const smoothScale = useSpring(
    useTransform(scrollYProgress, [0, 1], [0.06, 1]),
    { stiffness: 140, damping: 24 }
  );

  return (
    <div ref={ref} aria-hidden="true" className={`relative h-px w-full overflow-hidden ${className}`}>
      <div className="absolute inset-0 bg-black/10 dark:bg-white/10" />
      <motion.div
        style={prefersReducedMotion ? { scaleX: 1 } : { scaleX: smoothScale }}
        className={`h-full w-full origin-left ${
          accent
            ? 'bg-gradient-to-r from-[#FF6900] via-[#ff9d57] to-transparent'
            : 'bg-gradient-to-r from-[#FF6900]/80 via-black/30 to-transparent dark:via-white/30'
        }`}
      />
    </div>
  );
}

/**
 * Tactile magnetic CTA button with smooth GPU spring
 */
export function MagneticButton({
  children,
  onClick,
  className,
  type = 'button',
  disabled = false,
}: {
  children: ReactNode;
  onClick?: () => void;
  className: string;
  type?: 'button' | 'submit';
  disabled?: boolean;
}) {
  const prefersReducedMotion = useReducedMotion();
  const ref = useRef<HTMLButtonElement | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 280, damping: 20 });
  const springY = useSpring(y, { stiffness: 280, damping: 20 });

  const handleMove = (e: MouseEvent<HTMLButtonElement>) => {
    if (disabled || prefersReducedMotion || window.matchMedia('(pointer: coarse)').matches) return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    x.set((e.clientX - (rect.left + rect.width / 2)) * 0.2);
    y.set((e.clientY - (rect.top + rect.height / 2)) * 0.2);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={disabled}
      onClick={onClick}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={prefersReducedMotion ? undefined : { x: springX, y: springY }}
      whileHover={prefersReducedMotion || disabled ? undefined : { scale: 1.02 }}
      whileTap={prefersReducedMotion || disabled ? undefined : { scale: 0.97 }}
      className={className}
    >
      {children}
    </motion.button>
  );
}

/**
 * Subtle 3D interactive tilt container for showcase cards & panels
 */
export function TiltCard({
  children,
  className = '',
  intensity = 5,
}: {
  children: ReactNode;
  className?: string;
  intensity?: number;
}) {
  const prefersReducedMotion = useReducedMotion();
  const appearance = useCmsAppearance();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const tiltDisabled = Boolean(prefersReducedMotion) || !appearance.enableHoverTilt;
  const effectiveIntensity =
    appearance.animationIntensity === 'subtle'
      ? intensity * 0.55
      : appearance.animationIntensity === 'expressive'
        ? intensity * 1.45
        : intensity;

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    if (tiltDisabled || window.matchMedia('(pointer: coarse)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-ny * effectiveIntensity).toFixed(2)),
      ry: Number((nx * effectiveIntensity).toFixed(2)),
    });
  };

  return (
    <div
      style={{ perspective: '1100px' }}
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      className={className}
    >
      <div
        style={{
          transform: tiltDisabled
            ? undefined
            : `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
          transformStyle: 'preserve-3d',
        }}
        className="h-full w-full"
      >
        {children}
      </div>
    </div>
  );
}
