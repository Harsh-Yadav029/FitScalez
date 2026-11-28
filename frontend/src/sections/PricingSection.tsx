import React from 'react';
import { StackedLayersIcon, TargetIcon } from '../components/AtlasIcons';
import { PillButton } from '../components/PillButton';
import { ATLAS_EASE, AtlasRevealBlock, AtlasWordReveal } from '../components/AtlasMotion';
import type { PricingPlan } from '../data/atlasData';

interface PricingSectionProps {
  plans: PricingPlan[];
  onSelectPlan: (planName: string) => void;
}

export function PricingSection({ plans, onSelectPlan }: PricingSectionProps) {
  return (
    <section
      id="pricing"
      className="py-16 lg:py-22 bg-[#0A0A0D]"
    >
      <div className="atlas-container">
        {/* Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start mb-10 lg:mb-12">
          <AtlasRevealBlock y={20} duration={0.6} ease={ATLAS_EASE} className="lg:col-span-4 pt-2">
            <span className="atlas-kicker">[OUR PRICING]</span>
          </AtlasRevealBlock>
          <div className="lg:col-span-8">
            <AtlasWordReveal
              as="h2"
              lines={['Flexible plans', 'for all stages']}
              className="font-display text-[clamp(2.4rem,4.6vw,4rem)] font-medium leading-[1.06] tracking-[-0.04em] text-white"
            />
          </div>
        </div>

        {/* Asymmetric 4-col Starter + 8-col Growth Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {plans.map((plan, idx) => {
            const isGrowth = Boolean(plan.twoColumnFeatures);
            const leftFeatures = isGrowth ? plan.features.slice(0, 6) : plan.features;
            const rightFeatures = isGrowth ? plan.features.slice(6) : [];
            return (
              <AtlasRevealBlock
                key={plan.id}
                delay={idx * 0.12}
                className={isGrowth ? 'lg:col-span-8' : 'lg:col-span-4'}
              >
                <div className="h-full bg-[#111114] border border-white/[0.06] p-7 sm:p-8 flex flex-col justify-between">
                  <div>
                    {/* Icon + Popular Badge */}
                    <div className="flex items-start justify-between gap-4 mb-5">
                      <div className="text-white">
                        {plan.icon === 'target' ? (
                          <TargetIcon className="w-8 h-8" />
                        ) : (
                          <StackedLayersIcon className="w-8 h-8" />
                        )}
                      </div>
                      {plan.popular && (
                        <span className="px-4 py-1 rounded-full bg-white text-[#0A0A0D] text-xs font-semibold tracking-tight">
                          Popular
                        </span>
                      )}
                    </div>

                    {/* Plan Title & Subtitle (matching 2-line heights for exact price baseline alignment) */}
                    <h3 className="font-display text-2xl sm:text-[26px] font-medium tracking-[-0.025em] text-white mb-2">
                      {plan.name}
                    </h3>
                    <p
                      className={`text-sm text-white/60 leading-relaxed min-h-[44px] mb-6 ${
                        isGrowth ? 'max-w-[330px]' : 'max-w-[200px]'
                      }`}
                    >
                      {plan.subtitle}
                    </p>

                    {/* Price */}
                    <div className="flex items-baseline gap-2 mb-6">
                      <span className="font-display text-4xl sm:text-[40px] font-semibold tracking-[-0.03em] text-white tabular-nums">
                        {plan.price}
                      </span>
                      <span className="text-sm text-white/55">{plan.cadence}</span>
                    </div>

                    <div className="w-full h-px bg-white/[0.08] mb-6" />

                    {/* Features List: exact 6+4 vertical columns on Growth */}
                    {isGrowth ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-3 mb-8">
                        <ul className="space-y-3 text-sm text-white/80">
                          {leftFeatures.map((feature) => (
                            <li key={feature} className="flex items-start gap-2.5">
                              <span
                                aria-hidden="true"
                                className="text-white/55 mt-0.5 text-xs leading-5"
                              >
                                •
                              </span>
                              <span>{feature}</span>
                            </li>
                          ))}
                        </ul>
                        <ul className="space-y-3 text-sm text-white/80">
                          {rightFeatures.map((feature) => (
                            <li key={feature} className="flex items-start gap-2.5">
                              <span
                                aria-hidden="true"
                                className="text-white/55 mt-0.5 text-xs leading-5"
                              >
                                •
                              </span>
                              <span>{feature}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : (
                      <ul className="space-y-3 text-sm text-white/80 mb-8">
                        {leftFeatures.map((feature) => (
                          <li key={feature} className="flex items-start gap-2.5">
                            <span
                              aria-hidden="true"
                              className="text-white/55 mt-0.5 text-xs leading-5"
                            >
                              •
                            </span>
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <PillButton
                    label="Get started"
                    variant={plan.ctaVariant}
                    fullWidth
                    size="lg"
                    onClick={() => onSelectPlan(plan.name)}
                    ariaLabel={`Get started with the ${plan.name} plan`}
                  />
                </div>
              </AtlasRevealBlock>
            );
          })}
        </div>
      </div>
    </section>
  );
}
