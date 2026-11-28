import React from 'react';
import { motion, useReducedMotion, type Variants } from 'motion/react';

/**
 * Exact easing and spring curves extracted from live atlasdesign.framer.ai:
 * - ATLAS_EASE: smooth appear curve [0.12, 0.23, 0.5, 1] (duration: 0.6s)
 * - ATLAS_EXPO: editorial scroll-in curve [0.22, 1, 0.36, 1] (duration: 0.7s, y: 50 -> 0)
 * - ATLAS_WORD_SPRING: word-by-word spring { type: 'spring', bounce: 0, duration: 1.0 }
 * - ATLAS_TICKER_SPRING: logo bar entrance spring { type: 'spring', bounce: 0.2, duration: 1.3 }
 */
export const ATLAS_EASE = [0.12, 0.23, 0.5, 1] as const;
export const ATLAS_EXPO = [0.22, 1, 0.36, 1] as const;

export const ATLAS_WORD_SPRING = {
  type: 'spring' as const,
  bounce: 0,
  duration: 1,
};

export const ATLAS_TICKER_SPRING = {
  type: 'spring' as const,
  bounce: 0.2,
  duration: 1.3,
};

interface AtlasWordRevealProps {
  /** Single string or explicit multi-line array of strings */
  lines: string | string[];
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'div';
  trigger?: 'mount' | 'inView';
  startDelay?: number;
  stagger?: number;
  className?: string;
  ariaLabel?: string;
}

/**
 * Exact replica of atlasdesign.framer.ai's `td` / `md` word-by-word spring text reveal:
 * initial: { opacity: 0.001, y: 5 } -> visible: { opacity: 1, y: 0 }
 * spring: { type: 'spring', bounce: 0, duration: 1 }, stagger: 0.075s, startDelay: 0.2s.
 * Observes the untransformed heading element (`amount: 0.1`) so IntersectionObserver always fires.
 */
export function AtlasWordReveal({
  lines,
  as = 'h2',
  trigger = 'inView',
  startDelay = 0.2,
  stagger = 0.075,
  className = '',
  ariaLabel,
}: AtlasWordRevealProps) {
  const prefersReducedMotion = useReducedMotion();
  const normalizedLines = Array.isArray(lines) ? lines : [lines];
  const fullText = ariaLabel ?? normalizedLines.join(' ');

  const containerVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        delayChildren: prefersReducedMotion ? 0 : startDelay,
        staggerChildren: prefersReducedMotion ? 0 : stagger,
      },
    },
  };

  const wordVariants: Variants = {
    hidden: { opacity: 0.001, y: 5 },
    visible: {
      opacity: 1,
      y: 0,
      transition: prefersReducedMotion ? { duration: 0 } : ATLAS_WORD_SPRING,
    },
  };

  const MotionTag = motion[as];

  return (
    <MotionTag
      aria-label={fullText}
      variants={containerVariants}
      initial={prefersReducedMotion ? 'visible' : 'hidden'}
      animate={trigger === 'mount' ? 'visible' : undefined}
      whileInView={trigger === 'inView' ? 'visible' : undefined}
      viewport={trigger === 'inView' ? { once: true, amount: 0.1 } : undefined}
      className={className}
    >
      {normalizedLines.map((line, lineIdx) => {
        const words = line.trim().split(/\s+/);
        return (
          <React.Fragment key={`${line}-${lineIdx}`}>
            {words.map((word, wordIdx) => (
              <React.Fragment key={`${word}-${lineIdx}-${wordIdx}`}>
                <motion.span
                  variants={wordVariants}
                  className="inline-block will-change-[transform,opacity]"
                >
                  {word}
                </motion.span>
                {wordIdx < words.length - 1 ? ' ' : ''}
              </React.Fragment>
            ))}
            {lineIdx < normalizedLines.length - 1 && <br />}
          </React.Fragment>
        );
      })}
    </MotionTag>
  );
}

interface AtlasLineRevealProps {
  lines: string[];
  as?: 'h2' | 'h3' | 'p' | 'div';
  startDelay?: number;
  stagger?: number;
  className?: string;
}

/**
 * Exact replica of atlasdesign.framer.ai's `Ed` / `Dd` line reveal (TeamBanner):
 * initial: { opacity: 0.001, y: 20 } -> visible: { opacity: 1, y: 0 }
 * duration: 0.6s, ease: [0.12, 0.23, 0.5, 1], stagger: 0.15s.
 */
export function AtlasLineReveal({
  lines,
  as = 'h2',
  startDelay = 0,
  stagger = 0.15,
  className = '',
}: AtlasLineRevealProps) {
  const prefersReducedMotion = useReducedMotion();

  const containerVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        delayChildren: prefersReducedMotion ? 0 : startDelay,
        staggerChildren: prefersReducedMotion ? 0 : stagger,
      },
    },
  };

  const lineVariants: Variants = {
    hidden: { opacity: 0.001, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: prefersReducedMotion
        ? { duration: 0 }
        : { duration: 0.6, ease: ATLAS_EASE },
    },
  };

  const MotionTag = motion[as];

  return (
    <MotionTag
      variants={containerVariants}
      initial={prefersReducedMotion ? 'visible' : 'hidden'}
      whileInView="visible"
      viewport={{ once: true, amount: 0.1 }}
      className={className}
    >
      {lines.map((line, idx) => (
        <motion.span
          key={`${line}-${idx}`}
          variants={lineVariants}
          className="block will-change-[transform,opacity]"
        >
          {line}
        </motion.span>
      ))}
    </MotionTag>
  );
}

interface AtlasRevealBlockProps {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  duration?: number;
  ease?: readonly [number, number, number, number];
  className?: string;
}

/**
 * Exact replica of atlasdesign.framer.ai's `bd` / `xd` scroll-in block reveal:
 * initial: { opacity: 0, y: 50 } -> whileInView: { opacity: 1, y: 0 }
 * duration: 0.7s, ease: [0.22, 1, 0.36, 1].
 * Wraps the animated content inside an untransformed observer parent so `whileInView`
 * always triggers reliably regardless of y-offset.
 */
export function AtlasRevealBlock({
  children,
  delay = 0,
  y = 50,
  duration = 0.7,
  ease = ATLAS_EXPO,
  className = '',
}: AtlasRevealBlockProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? 'visible' : 'hidden'}
      whileInView="visible"
      viewport={{ once: true, amount: 0.1 }}
      className={className}
    >
      <motion.div
        variants={{
          hidden: { opacity: 0, y },
          visible: {
            opacity: 1,
            y: 0,
            transition: prefersReducedMotion
              ? { duration: 0 }
              : { duration, delay, ease },
          },
        }}
        className="h-full"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
