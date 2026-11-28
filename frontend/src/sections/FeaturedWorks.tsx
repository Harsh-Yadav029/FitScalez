import React, { useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PillButton } from '../components/PillButton';
import { AtlasWordReveal } from '../components/AtlasMotion';
import type { ProjectItem } from '../data/atlasData';

gsap.registerPlugin(ScrollTrigger);

interface FeaturedWorksProps {
  projects: ProjectItem[];
  onSelectProject: (project: ProjectItem) => void;
  onOpenAllWorks: () => void;
}

function ProjectCard({
  project,
  onSelect,
}: {
  project: ProjectItem;
  onSelect: (project: ProjectItem) => void;
}) {
  return (
    <article data-work-card className="group will-change-transform">
      <button
        type="button"
        onClick={() => onSelect(project)}
        aria-label={`View project case study: ${project.title}`}
        className="w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3D00] rounded-sm"
      >
        <div
          data-work-frame
          className="relative aspect-[1/1.02] w-full overflow-hidden bg-[#13151A] border border-white/[0.06]"
        >
          {/* Separate parallax wrapper so GSAP scroll scrub never conflicts with CSS hover zoom */}
          <div data-work-parallax className="w-full h-full will-change-transform">
            <img
              src={project.image}
              alt={project.title}
              referrerPolicy="no-referrer"
              decoding="async"
              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          </div>

          {/* Top-left frosted metric badges matching live atlasdesign.framer.ai */}
          <div className="absolute inset-x-0 top-0 p-4 flex flex-wrap gap-2 bg-gradient-to-b from-black/50 via-black/15 to-transparent">
            {project.metrics.map((metric) => (
              <span
                key={metric}
                className="px-3 py-1 text-[11.5px] font-medium text-white/95 bg-black/45 backdrop-blur-sm border border-white/15 tracking-tight"
              >
                {metric}
              </span>
            ))}
          </div>
        </div>

        <div className="pt-4 flex items-end justify-between gap-4">
          <div>
            <div className="text-xs text-white/55 mb-1">{project.category}</div>
            <h3 className="font-display text-lg sm:text-xl font-medium tracking-[-0.02em] text-white group-hover:text-[#FF3D00] transition-colors">
              {project.title}
            </h3>
          </div>
          <span
            aria-hidden="true"
            className="w-9 h-9 inline-flex items-center justify-center text-[#FF3D00] transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 shrink-0"
          >
            <ArrowUpRight className="w-5 h-5" />
          </span>
        </div>
      </button>
    </article>
  );
}

export function FeaturedWorks({
  projects,
  onSelectProject,
  onOpenAllWorks,
}: FeaturedWorksProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const titleWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // 1. Weighted kicker entrance anchored to stationary header row (stagger: 0.15s)
      if (headerRef.current) {
        const headerItems = headerRef.current.querySelectorAll<HTMLElement>('[data-work-header-item]');
        if (headerItems.length) {
          gsap
            .timeline({
              scrollTrigger: {
                trigger: headerRef.current,
                start: 'top 86%',
                once: true,
              },
            })
            .fromTo(
              headerItems,
              { y: 30, opacity: 0, force3D: true },
              {
                y: 0,
                opacity: 1,
                duration: 0.9,
                stagger: 0.15,
                ease: 'power3.out',
                force3D: true,
              }
            );
        }
      }

      // 2. Responsive weighted scroll-scrubbed drift on "Featured Works" title wrapper
      if (titleWrapRef.current) {
        mm.add('(min-width: 1024px)', () => {
          gsap
            .timeline({
              scrollTrigger: {
                trigger: sectionRef.current,
                start: 'top 22%',
                end: 'top -42%',
                scrub: 1.5,
                invalidateOnRefresh: true,
              },
            })
            .fromTo(
              titleWrapRef.current,
              { opacity: 1, y: 0, scale: 1, force3D: true },
              {
                opacity: 0.14,
                y: 150,
                scale: 0.95,
                ease: 'none',
                force3D: true,
              }
            );
        });

        mm.add('(max-width: 1023px)', () => {
          gsap
            .timeline({
              scrollTrigger: {
                trigger: sectionRef.current,
                start: 'top 26%',
                end: 'top -28%',
                scrub: 1.5,
                invalidateOnRefresh: true,
              },
            })
            .fromTo(
              titleWrapRef.current,
              { opacity: 1, y: 0, force3D: true },
              {
                opacity: 0.28,
                y: 28,
                ease: 'none',
                force3D: true,
              }
            );
        });
      }

      // 3. Row-anchored staggered project card entrance timelines (stagger: 0.15s)
      gsap.utils.toArray<HTMLElement>('[data-work-row]').forEach((row) => {
        const cards = row.querySelectorAll<HTMLElement>('[data-work-card]');
        if (!cards.length) return;

        gsap
          .timeline({
            scrollTrigger: {
              trigger: row,
              start: 'top 86%',
              once: true,
            },
          })
          .fromTo(
            cards,
            { y: 50, opacity: 0, scale: 0.98, force3D: true },
            {
              y: 0,
              opacity: 1,
              scale: 1,
              duration: 0.95,
              stagger: 0.15,
              ease: 'power3.out',
              force3D: true,
              overwrite: 'auto',
            }
          );
      });

      // 4. Desktop/tablet right-card vertical scroll parallax offset matching live __framer__transformTargets
      mm.add('(min-width: 1280px)', () => {
        gsap.utils.toArray<HTMLElement>('[data-work-offset]').forEach((col) => {
          gsap.fromTo(
            col,
            { y: 110, force3D: true },
            {
              y: 0,
              ease: 'none',
              force3D: true,
              scrollTrigger: {
                trigger: col,
                start: 'top bottom',
                end: 'center center',
                scrub: 1.5,
                invalidateOnRefresh: true,
              },
            }
          );
        });
      });

      // 5. Weighted scrubbed image scale & vertical parallax timelines (scrub: 1.5)
      gsap.utils.toArray<HTMLElement>('[data-work-frame]').forEach((frame) => {
        const media = frame.querySelector<HTMLElement>('[data-work-parallax]');
        if (!media) return;

        gsap
          .timeline({
            scrollTrigger: {
              trigger: frame,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.5,
              invalidateOnRefresh: true,
            },
          })
          .fromTo(
            media,
            { scale: 1.15, yPercent: -5, force3D: true },
            {
              scale: 1.0,
              yPercent: 5,
              ease: 'none',
              force3D: true,
            }
          );
      });

      // 6. Weighted bottom CTA reveal
      const ctaEl = sectionRef.current?.querySelector('[data-work-cta]');
      if (ctaEl) {
        gsap
          .timeline({
            scrollTrigger: {
              trigger: ctaEl,
              start: 'top 92%',
              once: true,
            },
          })
          .fromTo(
            ctaEl,
            { y: 28, opacity: 0, force3D: true },
            {
              y: 0,
              opacity: 1,
              duration: 0.9,
              ease: 'power3.out',
              force3D: true,
            }
          );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const [p1, p2, p3, p4, p5, p6] = projects;

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="py-24 lg:py-32 bg-[#0A0A0D]"
    >
      <div className="atlas-container">
        {/* Header Row matching Video 00:14–00:17 */}
        <div
          ref={headerRef}
          className="grid grid-cols-1 lg:grid-cols-12 items-start gap-6 mb-10 lg:mb-12 lg:sticky lg:top-28 z-0 pointer-events-none"
        >
          <div data-work-header-item className="lg:col-span-4 pt-2">
            <span className="atlas-kicker">[OUR WORK]</span>
          </div>
          <div className="lg:col-span-4 lg:text-center">
            <div ref={titleWrapRef} className="will-change-transform">
              <AtlasWordReveal
                as="h2"
                lines={['Featured', 'Works']}
                className="font-display text-[clamp(2.8rem,5.4vw,4.8rem)] font-medium leading-[1.02] tracking-[-0.04em] text-white"
              />
            </div>
          </div>
        </div>

        {/* Staggered Asymmetric 3-Row Editorial Masonry Grid */}
        <div className="relative z-10 space-y-16 lg:space-y-24">
          {/* Row 1: Outer Left (cols 1-4) + Outer Right (cols 9-12) framing center space */}
          <div
            data-work-row
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-8 items-start"
          >
            {p1 && (
              <div className="lg:col-span-4">
                <ProjectCard project={p1} onSelect={onSelectProject} />
              </div>
            )}
            {p2 && (
              <div data-work-offset className="lg:col-span-4 lg:col-start-9 will-change-transform">
                <ProjectCard project={p2} onSelect={onSelectProject} />
              </div>
            )}
          </div>

          {/* Row 2: Shifted Right (cols 5-8 & cols 9-12) */}
          <div
            data-work-row
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-8 items-start"
          >
            {p3 && (
              <div className="lg:col-span-4 lg:col-start-5">
                <ProjectCard project={p3} onSelect={onSelectProject} />
              </div>
            )}
            {p4 && (
              <div data-work-offset className="lg:col-span-4 lg:col-start-9 will-change-transform">
                <ProjectCard project={p4} onSelect={onSelectProject} />
              </div>
            )}
          </div>

          {/* Row 3: Shifted Left (cols 1-4 & cols 5-8) */}
          <div
            data-work-row
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-8 items-start"
          >
            {p5 && (
              <div className="lg:col-span-4">
                <ProjectCard project={p5} onSelect={onSelectProject} />
              </div>
            )}
            {p6 && (
              <div data-work-offset className="lg:col-span-4 lg:col-start-5 will-change-transform">
                <ProjectCard project={p6} onSelect={onSelectProject} />
              </div>
            )}
          </div>
        </div>

        {/* Bottom-Right White CTA */}
        <div data-work-cta className="mt-14 lg:mt-16 flex justify-end">
          <PillButton
            label="See all works"
            variant="white"
            size="md"
            onClick={onOpenAllWorks}
          />
        </div>
      </div>
    </section>
  );
}
