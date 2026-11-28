import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { OrbitPlanetIcon, RocketIcon, StackedLayersIcon } from '../components/AtlasIcons';
import { ATLAS_EASE, AtlasRevealBlock, AtlasWordReveal } from '../components/AtlasMotion';
import type { ProcessStep } from '../data/atlasData';

gsap.registerPlugin(ScrollTrigger);

interface ProcessSectionProps {
  steps: ProcessStep[];
}

export function ProcessSection({ steps }: ProcessSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>('[data-process-card-inner]');
      cards.forEach((card) => {
        gsap.from(card, {
          y: 45,
          opacity: 0,
          scale: 0.98,
          duration: 0.75,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: card,
            start: 'top 92%',
            once: true,
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const renderIcon = (step: ProcessStep) => {
    const iconColor = step.highlighted ? 'text-white' : 'text-[#FF3D00]';
    if (step.icon === 'planet') return <OrbitPlanetIcon className={`w-13 h-13 ${iconColor}`} />;
    if (step.icon === 'layers') return <StackedLayersIcon className={`w-12 h-12 ${iconColor}`} />;
    return <RocketIcon className={`w-12 h-12 ${iconColor}`} />;
  };

  return (
    <section
      id="process"
      ref={sectionRef}
      className="py-24 lg:py-32 bg-[#0C0E12] border-t border-white/[0.06]"
    >
      <div className="atlas-container">
        {/* Header Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-14 lg:mb-16">
          <div className="lg:col-span-7 space-y-4">
            <AtlasRevealBlock y={20} duration={0.6} ease={ATLAS_EASE}>
              <span className="atlas-kicker block">[OUR PROCESS]</span>
            </AtlasRevealBlock>
            <AtlasWordReveal
              as="h2"
              lines={['Our proven', 'growth process']}
              className="font-display text-[clamp(2.5rem,5vw,4.35rem)] font-normal leading-[1.03] tracking-[-0.05em] text-white text-balance"
            />
          </div>
          <AtlasRevealBlock delay={0.1} className="lg:col-span-4 lg:col-start-9">
            <p className="text-[15px] leading-[1.6] text-white/65 max-w-[300px]">
              A streamlined approach designed to turn ideas into measurable digital growth.
            </p>
          </AtlasRevealBlock>
        </div>

        {/* Sticky Staggered 3-Column Stage: cards enter diagonally and lock into one aligned 3-card row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-7 items-stretch">
          {steps.map((step, idx) => {
            const columnTrackOffset =
              idx === 0
                ? 'lg:pt-0 lg:pb-[180px]'
                : idx === 1
                  ? 'lg:pt-[520px] lg:pb-[180px]'
                  : 'lg:pt-[1040px] lg:pb-[180px]';

            return (
              <div
                key={step.id}
                data-process-column
                className={`relative ${columnTrackOffset}`}
              >
                <div
                  data-process-card
                  className="lg:sticky lg:top-[clamp(130px,24vh,240px)]"
                >
                  <div
                    data-process-card-inner
                    className={`h-[400px] sm:h-[430px] lg:h-[450px] p-8 sm:p-10 flex flex-col justify-between transition-colors duration-300 ${
                      step.highlighted
                        ? 'bg-[#FF3D00] text-white'
                        : 'bg-[#101216] text-white border border-white/[0.05] hover:border-white/[0.12]'
                    }`}
                  >
                    <div className="space-y-6">
                      <div>{renderIcon(step)}</div>
                      <h3 className="font-display text-2xl sm:text-[28px] font-medium leading-[1.15] tracking-[-0.03em] text-white">
                        {step.title}
                      </h3>
                    </div>

                    <p
                      className={`text-[15px] leading-[1.6] ${
                        step.highlighted ? 'text-white/95' : 'text-white/80'
                      }`}
                    >
                      {step.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
