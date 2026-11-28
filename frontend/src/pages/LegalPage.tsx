import React from 'react';
import { ModernHeroSection } from '../components/ui/modren-and-stunning-hero-section';
import { FinalCta } from '../sections/FinalCta';
import { PRIVACY_SECTIONS, TERMS_SECTIONS } from '../data/legalData';

interface LegalPageProps {
  type: 'privacy' | 'terms';
  onOpenContact: (defaultPlan?: string) => void;
}

export function LegalPage({ type, onOpenContact }: LegalPageProps) {
  const isPrivacy = type === 'privacy';
  const sections = isPrivacy ? PRIVACY_SECTIONS : TERMS_SECTIONS;

  return (
    <div data-testid={`${type}-page`} className="bg-[#0C0E12]">
      <ModernHeroSection
        titleTop={isPrivacy ? 'Privacy' : 'Terms of'}
        titleAccent={isPrivacy ? 'Policy.' : 'Service.'}
        subtitle={
          isPrivacy
            ? 'How Fitscalez collects, uses, and protects your personal and project information.'
            : 'Terms governing web development, SEO, and digital marketing engagements with Fitscalez.'
        }
        onOpenContact={onOpenContact}
        showComposer={false}
        compact
      />

      <section className="py-16 lg:py-24 bg-[#0A0A0D]">
        <div className="atlas-container max-w-[960px] space-y-6">
          {sections.map((sec) => (
            <article
              key={sec.heading}
              className="bg-[#111318] border border-white/[0.06] hover:border-[#FF3D00]/45 transition-colors p-6 sm:p-8 space-y-4"
            >
              <h2 className="font-display text-xl sm:text-2xl font-medium tracking-[-0.02em] text-white">
                {sec.heading}
              </h2>
              {sec.paragraphs.map((p, idx) => (
                <p key={idx} className="text-sm sm:text-[15px] leading-[1.7] text-white/75">
                  {p}
                </p>
              ))}
              {sec.bullets.length > 0 && (
                <ul className="space-y-2 pt-1 text-sm text-white/75">
                  {sec.bullets.map((b, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="text-[#FF3D00] mt-1">•</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div>
      </section>

      <FinalCta onOpenContact={onOpenContact} />
    </div>
  );
}
