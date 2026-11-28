import React, { useEffect, useState } from 'react';
import {
  Building2,
  Compass,
  GraduationCap,
  HeartPulse,
  Landmark,
  Leaf,
  Store,
  Zap,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ATLAS_EASE, ATLAS_TICKER_SPRING } from '../components/AtlasMotion';

const CLIENT_SLOTS = [
  [
    { name: 'Walk The Plan', icon: Compass },
    { name: 'QuickShop Delhi', icon: Store },
  ],
  [
    { name: 'House of Symmetry', icon: Landmark },
    { name: 'MedCare Solutions', icon: HeartPulse },
  ],
  [
    { name: 'TechStartup India', icon: Zap },
    { name: 'BuildRight Infra', icon: Building2 },
  ],
  [
    { name: 'GreenLeaf Organics', icon: Leaf },
    { name: 'EduPrime Academy', icon: GraduationCap },
  ],
] as const;

export function LogoBar() {
  const [activeSet, setActiveSet] = useState<0 | 1>(0);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) return;

    const interval = window.setInterval(() => {
      setActiveSet((prev) => (prev === 0 ? 1 : 0));
    }, 3000);

    return () => window.clearInterval(interval);
  }, [prefersReducedMotion]);

  return (
    <section
      aria-label="Trusted by growing businesses across India"
      className="bg-[#0C0C10] border-b border-white/[0.06]"
    >
      <div className="atlas-container px-0 sm:px-6 lg:px-12">
        <motion.div
          initial={prefersReducedMotion ? 'visible' : 'hidden'}
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          className="grid grid-cols-2 lg:grid-cols-4 border-x border-white/[0.06]"
        >
          {CLIENT_SLOTS.map((pair, idx) => {
            const current = pair[activeSet];
            const Icon = current.icon;
            return (
              <div
                key={idx}
                className="h-[116px] sm:h-[132px] flex items-center justify-center border-b lg:border-b-0 border-r border-white/[0.06] last:border-r-0 odd:border-r px-6 overflow-hidden"
              >
                <motion.div
                  variants={{
                    hidden: { opacity: 0, y: 30 },
                    visible: {
                      opacity: 1,
                      y: 0,
                      transition: prefersReducedMotion
                        ? { duration: 0 }
                        : { ...ATLAS_TICKER_SPRING, delay: 0.2 + idx * 0.06 },
                    },
                  }}
                  className="flex items-center justify-center"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={`${idx}-${current.name}`}
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -16 }}
                      transition={
                        prefersReducedMotion
                          ? { duration: 0.05 }
                          : {
                              duration: 0.5,
                              delay: idx * 0.06,
                              ease: ATLAS_EASE,
                            }
                      }
                      className="inline-flex items-center gap-2.5 text-white/85"
                    >
                      <Icon className="w-5 h-5 text-white/75 shrink-0" />
                      <span className="font-display text-base sm:text-lg font-medium tracking-[-0.02em] whitespace-nowrap">
                        {current.name}
                      </span>
                    </motion.div>
                  </AnimatePresence>
                </motion.div>
              </div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
