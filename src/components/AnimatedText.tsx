import { motion, useInView, useReducedMotion } from 'motion/react';
import { useMemo, useRef } from 'react';
import { useCmsAppearance } from '../lib/CmsAppearanceContext';

interface AnimatedTextProps {
  text: string;
  highlightWords?: string[];
  /** Legacy alias for single highlighted word */
  highlightWord?: string;
  mode?: 'letter' | 'word';
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p';
  className?: string;
  /** Allows coordinating hero reveal with splash loader exit */
  active?: boolean;
  /** Enable luminous orange hover highlight on individual words */
  interactiveWords?: boolean;
}

interface ParsedWord {
  raw: string;
  isHighlighted: boolean;
  chars: string[];
}

export function AnimatedText({
  text,
  highlightWords,
  highlightWord,
  mode = 'letter',
  as = 'h2',
  className = '',
  active = true,
  interactiveWords = true,
}: AnimatedTextProps) {
  const containerRef = useRef<HTMLHeadingElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const appearance = useCmsAppearance();
  const animationsDisabled = Boolean(prefersReducedMotion) || !appearance.enableTextAnimations;
  const speedScale =
    appearance.animationSpeed === 'slow' ? 1.4 : appearance.animationSpeed === 'fast' ? 0.65 : 1;

  // Bidirectional scroll visibility: replays smoothly on both scroll down & scroll up, never hiding while in view
  const isInView = useInView(containerRef, {
    once: false,
    amount: 0.02,
  });

  const hasIntersectionObserver = typeof IntersectionObserver !== 'undefined';
  const shouldReveal = animationsDisabled || !hasIntersectionObserver || (active && isInView);

  const normalizedTargets = useMemo(() => {
    const list = [...(highlightWords || [])];
    if (highlightWord) list.push(highlightWord);
    return new Set(
      list
        .map((w) =>
          w
            .trim()
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
        )
        .filter(Boolean)
    );
  }, [highlightWords, highlightWord]);

  const parsedWords: ParsedWord[] = useMemo(() => {
    return text.split(/\s+/).filter(Boolean).map((raw) => {
      const clean = raw
        .replace(/[.,!?;:()"""'']/g, '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

      const isHighlighted = normalizedTargets.has(clean);
      const displayWord = isHighlighted ? raw.toUpperCase() : raw;
      return {
        raw: displayWord,
        isHighlighted,
        chars: Array.from(displayWord),
      };
    });
  }, [text, normalizedTargets]);

  const totalUnits = useMemo(() => {
    if (mode === 'word') return parsedWords.length;
    return parsedWords.reduce((acc, w) => acc + w.chars.length, 0);
  }, [mode, parsedWords]);

  // Keep total stagger tight so longer headlines still feel crisp and responsive
  const stepDelay =
    (mode === 'letter' ? Math.min(0.022, 0.55 / Math.max(totalUnits, 1)) : 0.048) * speedScale;

  let runningIndex = 0;

  const content = (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline">
        {parsedWords.map((wordObj, wIdx) => {
          if (mode === 'word') {
            const delayIn = Math.min(wIdx * stepDelay, 0.45);
            const delayOut = Math.min((parsedWords.length - 1 - wIdx) * 0.018, 0.2);

            return (
              <span
                key={`${wordObj.raw}-${wIdx}`}
                className={`mr-[0.26em] inline-block overflow-hidden pt-[0.06em] -mt-[0.06em] pb-[0.14em] -mb-[0.14em] align-bottom transition-colors duration-200 ${
                  interactiveWords && !wordObj.isHighlighted
                    ? 'hover:text-[#FF6900] hover:[text-shadow:0_0_24px_rgba(255,105,0,0.45)]'
                    : ''
                }`}
              >
                <motion.span
                  initial={
                    prefersReducedMotion
                      ? false
                      : { y: '115%', opacity: 0 }
                  }
                  animate={
                    shouldReveal
                      ? {
                          y: '0%',
                          opacity: 1,
                          transition: {
                            duration: 0.56,
                            delay: delayIn,
                            ease: [0.16, 1, 0.3, 1],
                          },
                        }
                      : {
                          y: '115%',
                          opacity: 0,
                          transition: {
                            duration: 0.34,
                            delay: delayOut,
                            ease: [0.4, 0, 1, 1],
                          },
                        }
                  }
                  className={`inline-block will-change-transform ${
                    wordObj.isHighlighted
                      ? 'bg-gradient-to-r from-[#FF6900] via-[#ff9248] to-[#FF6900] bg-clip-text font-extrabold text-transparent drop-shadow-[0_0_20px_rgba(255,105,0,0.35)]'
                      : ''
                  }`}
                >
                  {wordObj.raw}
                </motion.span>
              </span>
            );
          }

          // Letter-by-letter masked reveal grouped inside whitespace-nowrap word wrappers
          return (
            <span
              key={`${wordObj.raw}-${wIdx}`}
              className={`mr-[0.27em] inline-block whitespace-nowrap align-bottom transition-all duration-200 ${
                interactiveWords && !wordObj.isHighlighted
                  ? 'hover:text-[#FF6900] hover:[text-shadow:0_0_26px_rgba(255,105,0,0.5)]'
                  : ''
              }`}
            >
              {wordObj.chars.map((char, cIdx) => {
                const currentIdx = runningIndex++;
                const delayIn = Math.min(currentIdx * stepDelay, 0.62);
                const delayOut = Math.min((totalUnits - 1 - currentIdx) * 0.008, 0.22);

                return (
                  <span
                    key={`${wIdx}-${cIdx}-${char}`}
                    className="inline-block overflow-hidden pt-[0.06em] -mt-[0.06em] pb-[0.14em] -mb-[0.14em] align-bottom"
                  >
                    <motion.span
                      initial={
                        prefersReducedMotion
                          ? false
                          : { y: '118%', opacity: 0 }
                      }
                      animate={
                        shouldReveal
                          ? {
                              y: '0%',
                              opacity: 1,
                              transition: {
                                duration: 0.5,
                                delay: delayIn,
                                ease: [0.16, 1, 0.3, 1],
                              },
                            }
                          : {
                              y: '118%',
                              opacity: 0,
                              transition: {
                                duration: 0.3,
                                delay: delayOut,
                                ease: [0.4, 0, 1, 1],
                              },
                            }
                      }
                      className={`inline-block will-change-transform ${
                        wordObj.isHighlighted
                          ? 'bg-gradient-to-b from-[#ff9e59] via-[#FF6900] to-[#d94d00] bg-clip-text font-extrabold text-transparent drop-shadow-[0_0_22px_rgba(255,105,0,0.42)]'
                          : ''
                      }`}
                    >
                      {char}
                    </motion.span>
                  </span>
                );
              })}
            </span>
          );
        })}
      </span>
    </>
  );

  if (as === 'h1') {
    return (
      <h1 ref={containerRef} className={className}>
        {content}
      </h1>
    );
  }
  if (as === 'h3') {
    return (
      <h3 ref={containerRef} className={className}>
        {content}
      </h3>
    );
  }
  if (as === 'h4') {
    return (
      <h4 ref={containerRef} className={className}>
        {content}
      </h4>
    );
  }
  if (as === 'p') {
    return (
      <p ref={containerRef} className={className}>
        {content}
      </p>
    );
  }
  return (
    <h2 ref={containerRef} className={className}>
      {content}
    </h2>
  );
}
