import React, { useEffect, useRef } from 'react';
import { Star } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PillButton } from '../components/PillButton';
import { ATLAS_EASE, AtlasLineReveal, AtlasRevealBlock } from '../components/AtlasMotion';
import { REVIEW_AVATARS, TEAM_BANNER_IMAGE } from '../data/atlasData';

gsap.registerPlugin(ScrollTrigger);

interface TeamBannerProps {
  onOpenContact: (defaultPlan?: string) => void;
}

export function TeamBanner({ onOpenContact }: TeamBannerProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !imgRef.current || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(min-width: 768px)', () => {
        gsap.fromTo(
          imgRef.current,
          { scale: 1.1, yPercent: -7 },
          {
            scale: 1.0,
            yPercent: 7,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.4,
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Fitscalez culture"
      className="relative w-full min-h-[540px] sm:min-h-[640px] lg:min-h-[720px] overflow-hidden flex flex-col justify-between bg-[#111114]"
    >
      <img
        ref={imgRef}
        src={TEAM_BANNER_IMAGE}
        alt="Fitscalez creative strategists, designers, and engineers smiling in the studio"
        referrerPolicy="no-referrer"
        loading="lazy"
        className="absolute inset-0 w-full h-full object-cover object-center grayscale contrast-105 will-change-transform"
      />

      {/* Measured contrast scrim for crisp readability across entire photo */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/25"
      />

      {/* Top-Left Social Proof */}
      <div className="relative z-10 atlas-container pt-10 sm:pt-14">
        <AtlasRevealBlock y={20} duration={0.6} ease={ATLAS_EASE}>
          <div className="inline-flex items-center gap-3">
            <div className="flex items-center -space-x-2.5">
              {REVIEW_AVATARS.map((src, idx) => (
                <img
                  key={src}
                  src={src}
                  alt={`Client portrait ${idx + 1}`}
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-full object-cover grayscale border-2 border-black/60"
                />
              ))}
            </div>
            <div className="leading-tight">
              <div className="flex items-center gap-1 text-sm font-semibold text-white tabular-nums">
                <span>4.9</span>
                <Star className="w-3.5 h-3.5 fill-white text-white" aria-hidden="true" />
              </div>
              <div className="text-[11px] text-white/80">155 Reviews</div>
            </div>
          </div>
        </AtlasRevealBlock>
      </div>

      {/* Bottom Split Copy & CTA */}
      <div className="relative z-10 atlas-container pb-12 sm:pb-16 pt-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="max-w-[540px] space-y-5">
            <AtlasLineReveal
              as="h2"
              lines={['Our team of', 'talented fellows']}
              stagger={0.15}
              className="font-display text-[clamp(2.5rem,5.2vw,4.5rem)] font-medium leading-[1.04] tracking-[-0.04em] text-white"
            />
            <AtlasLineReveal
              as="p"
              startDelay={0.1}
              stagger={0.12}
              lines={[
                'Fitscalez is a team of strategists, designers, developers, and marketers helping businesses grow through impactful digital experiences.',
              ]}
              className="text-sm sm:text-[15px] leading-relaxed text-white/85 max-w-[430px]"
            />
          </div>

          <AtlasRevealBlock y={20} duration={0.6} delay={0.18} ease={ATLAS_EASE} className="shrink-0">
            <PillButton
              label="Let's talk"
              variant="orange"
              size="md"
              onClick={() => onOpenContact()}
            />
          </AtlasRevealBlock>
        </div>
      </div>
    </section>
  );
}
