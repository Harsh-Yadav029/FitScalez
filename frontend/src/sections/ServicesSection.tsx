import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ATLAS_EASE, ATLAS_EXPO, AtlasRevealBlock } from '../components/AtlasMotion';
import type { ServiceItem } from '../data/atlasData';

gsap.registerPlugin(ScrollTrigger);

interface ServicesSectionProps {
  services: ServiceItem[];
}

export function ServicesSection({ services }: ServicesSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const prefersReducedMotion = useReducedMotion();

  const activeService = services[activeIndex] ?? services[0];

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        itemRefs.current.forEach((el, idx) => {
          if (!el) return;
          ScrollTrigger.create({
            trigger: el,
            start: 'top 36%',
            end: 'bottom 28%',
            onEnter: () => setActiveIndex(idx),
            onEnterBack: () => setActiveIndex(idx),
          });
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [services.length]);

  return (
    <section
      id="services"
      ref={sectionRef}
      className="py-24 lg:py-32 bg-[#0A0A0D] border-t border-white/[0.06]"
    >
      <div className="atlas-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-0">
          {/* Sticky Left Preview Column */}
          <div className="lg:col-span-4 lg:pr-12 lg:border-r border-white/[0.06]">
            <div className="lg:sticky lg:top-28">
              <AtlasRevealBlock y={40} className="space-y-6">
                <div className="space-y-6">
                  <div className="aspect-[4/3] w-full max-w-[340px] overflow-hidden bg-[#141418] border border-white/[0.06]">
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={activeService.id}
                        src={activeService.image}
                        alt={activeService.title}
                        referrerPolicy="no-referrer"
                        initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.05 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
                        transition={{
                          duration: prefersReducedMotion ? 0.08 : 0.42,
                          ease: ATLAS_EASE,
                        }}
                        className="w-full h-full object-cover"
                      />
                    </AnimatePresence>
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeService.id}
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
                      transition={{
                        duration: prefersReducedMotion ? 0.08 : 0.32,
                        ease: ATLAS_EASE,
                      }}
                      className="space-y-4 max-w-[340px]"
                    >
                      <div className="text-xs font-medium text-white/55">
                        {activeService.shortLabel}
                      </div>
                      <p className="font-display text-[17px] leading-[1.45] font-medium text-white">
                        {activeService.description}
                      </p>
                      <div className="pt-2 flex flex-wrap gap-2">
                        {activeService.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-3 py-1.5 rounded-full text-[11px] font-medium text-white/80 bg-[#141418] border border-white/[0.08]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </AtlasRevealBlock>
            </div>
          </div>

          {/* Right Interactive Monumental Service List */}
          <div className="lg:col-span-8 lg:pl-14 xl:pl-20">
            <AtlasRevealBlock y={20} duration={0.6} ease={ATLAS_EASE} className="mb-12">
              <span className="atlas-kicker">[OUR SERVICES]</span>
            </AtlasRevealBlock>

            <motion.div
              initial={prefersReducedMotion ? 'visible' : 'hidden'}
              whileInView="visible"
              viewport={{ once: true, amount: 0.1 }}
              variants={{
                hidden: {},
                visible: {
                  transition: { staggerChildren: prefersReducedMotion ? 0 : 0.08 },
                },
              }}
              className="flex flex-col space-y-6 lg:space-y-8"
              role="tablist"
              aria-label="Studio services"
            >
              {services.map((service, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <motion.button
                    key={service.id}
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    variants={{
                      hidden: { opacity: 0, y: 36 },
                      visible: {
                        opacity: 1,
                        y: 0,
                        transition: prefersReducedMotion
                          ? { duration: 0 }
                          : { duration: 0.7, ease: ATLAS_EXPO },
                      },
                    }}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveIndex(idx)}
                    onMouseEnter={() => setActiveIndex(idx)}
                    className="group flex items-start gap-4 sm:gap-6 text-left cursor-pointer py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3D00] rounded"
                  >
                    <span
                      className={`font-display text-sm sm:text-base font-medium mt-2 sm:mt-3 tabular-nums transition-colors duration-300 ${
                        isActive ? 'text-white' : 'text-white/25 group-hover:text-white/55'
                      }`}
                    >
                      {service.indexLabel}
                    </span>
                    <span
                      className={`font-display text-[clamp(2.4rem,5.8vw,5.2rem)] font-medium leading-[1.03] tracking-[-0.04em] transition-colors duration-300 ${
                        isActive ? 'text-white' : 'text-[#2C2C32] group-hover:text-white/60'
                      }`}
                    >
                      {service.title}
                    </span>
                  </motion.button>
                );
              })}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
