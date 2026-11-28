import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PillButton } from '../components/PillButton';
import { ABOUT_IMAGE } from '../data/atlasData';
import { computeWordOpacity } from '../utils/atlasLogic';

gsap.registerPlugin(ScrollTrigger);

interface AboutSectionProps {
  onOpenContact: (defaultPlan?: string) => void;
}

const ABOUT_STATEMENT =
  'We blend SEO, marketing, design & technology to create digital solutions that drive business growth.';

const STATEMENT_WORDS = ABOUT_STATEMENT.split(' ');

export function AboutSection({ onOpenContact }: AboutSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const statementRef = useRef<HTMLHeadingElement>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const applyWordOpacities = (progress: number) => {
      for (let idx = 0; idx < STATEMENT_WORDS.length; idx++) {
        const el = wordRefs.current[idx];
        if (el) {
          el.style.opacity = String(
            computeWordOpacity(idx, STATEMENT_WORDS.length, progress, 0.22)
          );
        }
      }
    };

    if (prefersReducedMotion) {
      applyWordOpacities(1);
      return;
    }

    applyWordOpacities(0);

    const ctx = gsap.context(() => {
      gsap.from('.about-reveal', {
        y: 26,
        opacity: 0,
        duration: 0.85,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
          once: true,
        },
      });

      if (statementRef.current) {
        ScrollTrigger.create({
          trigger: statementRef.current,
          start: 'top 86%',
          end: 'bottom 42%',
          scrub: true,
          onUpdate: (self) => {
            applyWordOpacities(self.progress);
          },
        });
      }

      if (imageRef.current) {
        const mm = gsap.matchMedia();
        mm.add('(min-width: 768px)', () => {
          gsap.fromTo(
            imageRef.current,
            { scale: 1.09, yPercent: -4 },
            {
              scale: 1,
              yPercent: 4,
              ease: 'none',
              scrollTrigger: {
                trigger: imageRef.current,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.4,
              },
            }
          );
        });
        mm.add('(max-width: 767px)', () => {
          gsap.from(imageRef.current, {
            scale: 1.05,
            opacity: 0.85,
            duration: 0.85,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: imageRef.current,
              start: 'top 88%',
              once: true,
            },
          });
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="py-20 lg:py-28 bg-[#0A0A0D]"
    >
      <div className="atlas-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10">
          {/* Left Column: Kicker at top, description & CTA anchored cleanly below */}
          <div className="lg:col-span-4 flex flex-col justify-between gap-12">
            <div className="pt-2 about-reveal">
              <span className="atlas-kicker">[ABOUT FITSCALEZ]</span>
            </div>

            <div className="space-y-6 max-w-[290px] lg:pb-4 about-reveal">
              <p className="text-[14px] leading-[1.65] text-white/75">
                We believe great digital experiences should do more than look good — they should
                drive results. We combine data-driven SEO, strategic marketing, web design to help
                businesses grow.
              </p>
              <PillButton
                label="Book a call"
                variant="orange"
                onClick={() => onOpenContact()}
              />
            </div>
          </div>

          {/* Right Column: Scroll-scrubbed statement + Monochrome Studio Photo */}
          <div className="lg:col-span-8 space-y-12 lg:space-y-14">
            <h2
              ref={statementRef}
              className="font-display text-[clamp(2rem,3.6vw,3.3rem)] font-medium leading-[1.13] tracking-[-0.03em] lg:indent-28 text-left max-w-[780px]"
            >
              {STATEMENT_WORDS.map((word, idx) => (
                <React.Fragment key={`${word}-${idx}`}>
                  <span
                    ref={(el) => {
                      wordRefs.current[idx] = el;
                    }}
                    className="inline text-white will-change-[opacity]"
                  >
                    {word}
                  </span>
                  {idx < STATEMENT_WORDS.length - 1 ? ' ' : ''}
                </React.Fragment>
              ))}
            </h2>

            <div className="relative w-full aspect-[16/10] overflow-hidden rounded-sm bg-[#121216]">
              <img
                ref={imageRef}
                src={ABOUT_IMAGE}
                alt="Fitscalez creative team collaborating in a sunlit loft studio"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover grayscale contrast-110 will-change-transform"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
