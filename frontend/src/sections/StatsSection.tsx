import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { StatItem } from '../data/atlasData';
import { formatStatValue } from '../utils/atlasLogic';

gsap.registerPlugin(ScrollTrigger);

interface StatsSectionProps {
  stats: StatItem[];
  onOpenContact: (defaultPlan?: string) => void;
}

export function StatsSection({ stats, onOpenContact }: StatsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const numberRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pillRefs = useRef<(HTMLDivElement | null)[]>([]);
  const quickXRefs = useRef<Array<((v: number) => void) | null>>([]);
  const quickYRefs = useRef<Array<((v: number) => void) | null>>([]);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const updateNumbers = (val: number) => {
      stats.forEach((stat, idx) => {
        const el = numberRefs.current[idx];
        if (el) {
          el.textContent = formatStatValue(stat.target, val, stat.suffix);
        }
      });
    };

    // Initialize GPU-composited quickTo setters for the floating cursor pills
    stats.forEach((_, idx) => {
      const pill = pillRefs.current[idx];
      if (!pill) return;
      quickXRefs.current[idx] = gsap.quickTo(pill, 'x', {
        duration: 0.22,
        ease: 'power3.out',
      });
      quickYRefs.current[idx] = gsap.quickTo(pill, 'y', {
        duration: 0.22,
        ease: 'power3.out',
      });
    });

    if (prefersReducedMotion) {
      updateNumbers(1);
      return;
    }

    updateNumbers(0);
    const proxy = { val: 0 };

    const ctx = gsap.context(() => {
      gsap.from('.stat-card', {
        y: 28,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 84%',
          once: true,
        },
      });

      gsap.to(proxy, {
        val: 1,
        duration: 1.45,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 82%',
          once: true,
        },
        onUpdate: () => {
          updateNumbers(proxy.val);
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [stats]);

  const moveCursorPill = (idx: number, e: React.MouseEvent<HTMLButtonElement>, instant = false) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const pill = pillRefs.current[idx];
    if (!pill) return;

    if (instant) {
      gsap.set(pill, { x, y });
    } else {
      quickXRefs.current[idx]?.(x);
      quickYRefs.current[idx]?.(y);
    }
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Agency impact metrics"
      className="py-10 lg:py-14 bg-[#0A0A0D]"
    >
      <div className="atlas-container">
        <div className="grid grid-cols-1 md:grid-cols-3 border border-white/[0.06] bg-[#0F0F13]">
          {stats.map((stat, idx) => {
            const isHovered = hoveredId === stat.id;
            return (
              <button
                key={stat.id}
                type="button"
                onClick={() => onOpenContact()}
                onMouseEnter={(e) => {
                  setHoveredId(stat.id);
                  moveCursorPill(idx, e, true);
                }}
                onMouseMove={(e) => moveCursorPill(idx, e, false)}
                onMouseLeave={() => setHoveredId(null)}
                aria-label={`${stat.target}${stat.suffix} — ${stat.description} Click to get started.`}
                className={`stat-card relative text-left p-8 sm:p-10 lg:p-12 min-h-[250px] lg:min-h-[280px] flex flex-col justify-between overflow-hidden transition-colors duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FF3D00] ${
                  idx < stats.length - 1 ? 'border-b md:border-b-0 md:border-r border-white/[0.06]' : ''
                } ${isHovered ? 'bg-[#FF3D00]' : 'bg-[#0F0F13]'}`}
              >
                <div
                  ref={(el) => {
                    numberRefs.current[idx] = el;
                  }}
                  className="font-display text-[clamp(3.2rem,5.2vw,4.75rem)] font-medium tracking-[-0.04em] leading-none text-white tabular-nums"
                >
                  {formatStatValue(stat.target, 1, stat.suffix)}
                </div>

                <p
                  className={`text-sm leading-relaxed max-w-[280px] mt-10 transition-colors duration-300 ${
                    isHovered ? 'text-white/95' : 'text-white/70'
                  }`}
                >
                  {stat.description}
                </p>

                {/* Floating white "Get started" GPU-composited cursor follower pill */}
                <div
                  ref={(el) => {
                    pillRefs.current[idx] = el;
                  }}
                  aria-hidden="true"
                  className={`pointer-events-none hidden md:inline-flex items-center absolute top-0 left-0 z-20 -translate-x-1/2 -translate-y-1/2 will-change-transform transition-opacity duration-200 ${
                    isHovered ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <span className="w-8 h-8 rounded-full bg-white text-[#0A0A0D] inline-flex items-center justify-center shadow-lg">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                  <span className="h-8 px-4 rounded-full bg-white text-[#0A0A0D] text-xs font-semibold inline-flex items-center shadow-lg whitespace-nowrap">
                    Get started
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
