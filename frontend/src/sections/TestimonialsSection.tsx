import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { PillButton } from '../components/PillButton';
import { ATLAS_EASE, AtlasRevealBlock, AtlasWordReveal } from '../components/AtlasMotion';
import type { TestimonialItem } from '../data/atlasData';
import { getVisibleWindow, wrapIndex } from '../utils/atlasLogic';

interface TestimonialsSectionProps {
  testimonials: TestimonialItem[];
  onSeeWork: () => void;
}

export function TestimonialsSection({
  testimonials,
  onSeeWork,
}: TestimonialsSectionProps) {
  const [startIndex, setStartIndex] = useState(1);
  const [direction, setDirection] = useState<1 | -1>(1);
  const prefersReducedMotion = useReducedMotion();

  const visibleTestimonials = getVisibleWindow(testimonials, startIndex, 2);

  const handlePrev = () => {
    setDirection(-1);
    setStartIndex((idx) => wrapIndex(idx, -1, testimonials.length));
  };

  const handleNext = () => {
    setDirection(1);
    setStartIndex((idx) => wrapIndex(idx, 1, testimonials.length));
  };

  return (
    <section
      id="testimonials"
      className="py-24 lg:py-32 bg-[#0A0A0D] border-t border-white/[0.06]"
    >
      <div className="atlas-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10">
          {/* Left Column: Kicker + Verified Ratings + CTA */}
          <AtlasRevealBlock className="lg:col-span-4">
            <div className="h-full flex flex-col justify-between gap-12">
              <div>
                <span className="atlas-kicker">[TESTIMONIALS]</span>
              </div>

              <div className="space-y-8 max-w-[260px]">
                {/* Reviews.io Rating Block */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1" aria-label="4.9 out of 5 stars">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className="w-3.5 h-3.5 fill-amber-400 text-amber-400"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <div className="text-xs font-medium text-white/90 tabular-nums">
                    4.9/5 (1k+ Reviews)
                  </div>
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <span
                      aria-hidden="true"
                      className="w-4 h-4 rounded-full bg-white/10 inline-flex items-center justify-center text-[10px]"
                    >
                      ★
                    </span>
                    <span>Reviews.io</span>
                  </div>
                </div>

                <div className="w-full h-px bg-white/10" />

                {/* Trustpilot Rating Block */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1" aria-label="4.8 out of 5 stars">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className="w-3.5 h-3.5 fill-emerald-400 text-emerald-400"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <div className="text-xs font-medium text-white/90 tabular-nums">
                    4.8/5 (121+ Reviews)
                  </div>
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-white">
                    <Star className="w-4 h-4 fill-emerald-400 text-emerald-400" aria-hidden="true" />
                    <span>Trustpilot</span>
                  </div>
                </div>

                <div className="pt-2">
                  <PillButton
                    label="See our work"
                    variant="orange"
                    onClick={onSeeWork}
                  />
                </div>
              </div>
            </div>
          </AtlasRevealBlock>

          {/* Right Column: Display Heading + Carousel Controls + 2 Quote Cards */}
          <div className="lg:col-span-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
              <AtlasWordReveal
                as="h2"
                lines={['Trusted by top', 'brands worldwide']}
                className="font-display text-[clamp(2.4rem,4.8vw,4.15rem)] font-medium leading-[1.06] tracking-[-0.04em] text-white"
              />

              <AtlasRevealBlock y={20} duration={0.6} delay={0.12} ease={ATLAS_EASE} className="shrink-0">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous testimonials"
                    className="w-9 h-9 rounded bg-[#141418] border border-white/10 inline-flex items-center justify-center text-white/80 hover:text-white hover:border-[#FF3D00]/60 transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next testimonials"
                    className="w-9 h-9 rounded bg-[#141418] border border-white/10 inline-flex items-center justify-center text-white/80 hover:text-white hover:border-[#FF3D00]/60 transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </AtlasRevealBlock>
            </div>

            <AtlasRevealBlock delay={0.08}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <AnimatePresence mode="popLayout" initial={false}>
                  {visibleTestimonials.map((item) => (
                    <motion.article
                      key={item.id}
                      layout={!prefersReducedMotion}
                      initial={prefersReducedMotion ? false : { opacity: 0, x: direction * 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: direction * -24 }}
                      transition={{ duration: prefersReducedMotion ? 0.08 : 0.4, ease: ATLAS_EASE }}
                      className="bg-[#111114] border border-white/[0.06] p-8 sm:p-9 min-h-[360px] flex flex-col justify-between"
                    >
                    <div>
                      {/* Outlined geometric double-quote mark matching Screenshot 14 */}
                      <div aria-hidden="true" className="mb-10 text-[#FF3D00]">
                        <svg viewBox="0 0 36 26" fill="none" className="w-8 h-6">
                          <path
                            d="M14 2H4a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h7v2.5c0 3-1.8 5-5.5 6.2M32 2H22a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h7v2.5c0 3-1.8 5-5.5 6.2"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                      <blockquote className="text-[15px] leading-[1.6] text-white/95 font-normal">
                        {item.quote}
                      </blockquote>
                    </div>

                    <div className="pt-8 mt-6 flex items-center justify-between gap-4">
                      <div>
                        <div className="font-display text-sm font-medium text-white">
                          {item.author}
                        </div>
                        <div className="text-xs text-white/50 mt-0.5">{item.role}</div>
                      </div>
                      <img
                        src={item.avatar}
                        alt={item.author}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="w-10 h-10 rounded-full object-cover border border-white/15 shrink-0"
                      />
                    </div>
                  </motion.article>
                ))}
              </AnimatePresence>
            </div>
            </AtlasRevealBlock>
          </div>
        </div>
      </div>
    </section>
  );
}
