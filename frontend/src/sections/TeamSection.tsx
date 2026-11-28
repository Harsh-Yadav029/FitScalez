import React from 'react';
import { SocialIcon } from '../components/AtlasIcons';
import { ATLAS_EASE, AtlasRevealBlock, AtlasWordReveal } from '../components/AtlasMotion';
import type { TeamMember } from '../data/atlasData';

interface TeamSectionProps {
  members: TeamMember[];
  onOpenContact: (defaultPlan?: string) => void;
}

export function TeamSection({ members, onOpenContact }: TeamSectionProps) {
  // Duplicate array once for seamless infinite CSS marquee matching live site
  const marqueeMembers = [...members, ...members];

  return (
    <section
      id="team"
      className="py-24 lg:py-32 bg-[#0A0A0D] border-t border-white/[0.06] overflow-hidden"
    >
      <div className="atlas-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-14 lg:mb-16">
          <div className="lg:col-span-7 space-y-4">
            <AtlasRevealBlock y={20} duration={0.6} ease={ATLAS_EASE}>
              <span className="atlas-kicker block">[OUR TEAM]</span>
            </AtlasRevealBlock>
            <AtlasWordReveal
              as="h2"
              lines={['Meet our', 'expert team']}
              className="font-display text-[clamp(2.5rem,5vw,4.35rem)] font-medium leading-[1.06] tracking-[-0.04em] text-white"
            />
          </div>
          <AtlasRevealBlock delay={0.1} className="lg:col-span-4 lg:col-start-9">
            <p className="text-sm leading-relaxed text-white/65 max-w-[300px]">
              Top specialists in SEO, marketing, design &amp; development to help businesses grow.
            </p>
          </AtlasRevealBlock>
        </div>
      </div>

      {/* Continuous Horizontal Marquee Track with Alternating Editorial Cadence */}
      <div className="relative w-full overflow-hidden">
        {/* Subtle left/right dark edge fade */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-14 sm:w-28 z-10 bg-gradient-to-r from-[#0A0A0D] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-14 sm:w-28 z-10 bg-gradient-to-l from-[#0A0A0D] to-transparent"
        />

        <div className="animate-atlas-marquee gap-6 px-3 py-2 items-start">
          {marqueeMembers.map((member, idx) => (
            <article
              key={`${member.id}-${idx}`}
              className={`w-[290px] sm:w-[340px] shrink-0 bg-[#111114] border border-white/[0.08] p-3.5 transition-colors duration-300 hover:border-[#FF3D00]/40 ${
                member.staggerOffset ? 'mt-7' : 'mt-0'
              }`}
            >
              <div className="relative aspect-[4/4.3] w-full overflow-hidden bg-gradient-to-b from-[#1A0808] to-[#111114] border border-white/[0.04]">
                {member.image ? (
                  <img
                    src={member.image}
                    alt={`${member.name}, ${member.role}`}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="w-full h-full object-cover object-top transition-transform duration-700 hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs font-mono tracking-widest uppercase text-white/25">
                    Photo Coming Soon
                  </div>
                )}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#111114] via-[#111114]/35 to-transparent"
                />
              </div>

              <div className="pt-4 pb-1 px-1 flex items-end justify-between gap-4">
                <div>
                  <h3 className="font-display text-base font-medium text-white tracking-[-0.015em]">
                    {member.name}
                  </h3>
                  <p className="text-xs text-white/55 mt-0.5">{member.role}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenContact()}
                  aria-label={`Connect with ${member.name}`}
                  className="w-8 h-8 rounded bg-white/[0.04] border border-white/[0.08] inline-flex items-center justify-center text-white/75 hover:text-white hover:border-[#FF3D00]/60 transition-colors cursor-pointer shrink-0"
                >
                  <SocialIcon type={member.socialType} className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
