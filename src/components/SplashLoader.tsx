import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { GENERATED_IMAGES } from '../constants/branding';
import { OfficialLogo } from './OfficialLogo';

interface SplashLoaderProps {
  visible: boolean;
}

export function SplashLoader({ visible }: SplashLoaderProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="nexo-splash"
          initial={{ opacity: 1 }}
          exit={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, scale: 1.03, filter: 'blur(8px)' }
          }
          transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#080808]"
          aria-label="Carregando Nexo Futuro"
          role="status"
        >
          {/* Subtle liquid-metal studio backdrop */}
          <img
            src={GENERATED_IMAGES.bgLiquidMetal}
            alt=""
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25"
          />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,105,0,0.16)_0%,rgba(8,8,8,0.92)_68%)]" />

          <div className="relative flex flex-col items-center">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="relative px-2 py-2"
            >
              <OfficialLogo alwaysDarkSurface imgClassName="h-20 sm:h-24" />
            </motion.div>

            <div className="mt-7 h-[2px] w-44 overflow-hidden rounded-full bg-white/10">
              <motion.div
                initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                className="h-full w-full origin-left bg-gradient-to-r from-[#FF6900] via-[#ff9d57] to-[#FF6900]"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
