import React from 'react';
import { ShaderBackdrop } from '../components/ShaderBackdrop';
import { PillButton } from '../components/PillButton';
import { ATLAS_EASE, AtlasRevealBlock, AtlasWordReveal } from '../components/AtlasMotion';
import { DISCIPLINES } from '../data/atlasData';

interface FinalCtaProps {
  onOpenContact: (defaultPlan?: string) => void;
}

export function FinalCta({ onOpenContact }: FinalCtaProps) {
  return (
    <section
      aria-label="Start a project"
      className="relative min-h-[560px] sm:min-h-[620px] lg:min-h-[675px] pt-10 flex flex-col justify-between overflow-hidden bg-[#060608] border-t border-white/[0.06]"
    >
      {/* Three.js diagonal scarlet-crimson grainy volumetric curtain shader */}
      <ShaderBackdrop variant="cta" />

      <div className="relative z-10 atlas-container flex-1 flex flex-col items-center justify-center text-center py-16 sm:py-20">
        <AtlasWordReveal
          as="h2"
          lines={['Transform Your Digital', 'Presence Today']}
          className="font-display text-[clamp(2.55rem,5.4vw,5rem)] font-medium leading-[1.06] tracking-[-0.045em] text-white max-w-[820px] text-balance mb-10"
        />

        <AtlasRevealBlock y={20} duration={0.6} delay={0.3} ease={ATLAS_EASE} className="w-full max-w-[368px]">
          <PillButton
            label="Get started"
            variant="orange"
            fullWidth
            size="lg"
            onClick={() => onOpenContact()}
          />
        </AtlasRevealBlock>
      </div>

      {/* Bottom Discipline Ticker Row matching reference */}
      <AtlasRevealBlock y={14} duration={0.6} delay={0.36} ease={ATLAS_EASE} className="relative z-10 atlas-container pb-7 sm:pb-8">
        <div className="flex flex-wrap items-center justify-between gap-y-2 gap-x-4 text-[11px] sm:text-[12.5px] font-medium tracking-[0.04em] uppercase text-white/90">
          {DISCIPLINES.map((discipline, idx) => (
            <React.Fragment key={discipline}>
              <span>{discipline}</span>
              {idx < DISCIPLINES.length - 1 && (
                <span aria-hidden="true" className="hidden sm:inline text-white/75 text-[10px]">
                  •
                </span>
              )}
            </React.Fragment>
          ))}
        </div>
      </AtlasRevealBlock>
    </section>
  );
}
